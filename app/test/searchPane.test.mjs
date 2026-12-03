import assert from "node:assert/strict";
import { execFileSync } from "node:child_process";
import { createRequire } from "node:module";
import { existsSync } from "node:fs";
import fsp from "node:fs/promises";
import os from "node:os";
import path from "node:path";
import test from "node:test";
import { fileURLToPath } from "node:url";
import { chromium } from "playwright-core";
import { createServer } from "vite";

const require = createRequire(import.meta.url);
const { titleOf } = require("../electron/noteTitle.cjs");

const appRoot = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const artifacts = "/opt/cursor/artifacts";

function chromePath() {
  const candidates = [
    process.env.CHROME_PATH,
    "/usr/local/bin/google-chrome",
    "/usr/bin/google-chrome",
    "/usr/bin/google-chrome-stable",
    "/usr/bin/chromium",
    "/usr/bin/chromium-browser",
  ].filter(Boolean);
  for (const candidate of candidates) {
    if (!existsSync(candidate)) continue;
    try {
      execFileSync(candidate, ["--version"], { stdio: "ignore" });
      return candidate;
    } catch {
      /* try the next one */
    }
  }
  throw new Error("Chrome is not installed");
}

function escapeRegExp(value) {
  return value.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
}

async function writeRel(root, rel, text) {
  const full = path.join(root, ...rel.split("/"));
  await fsp.mkdir(path.dirname(full), { recursive: true });
  await fsp.writeFile(full, text, "utf8");
}

async function listFiles(root) {
  const out = [];
  async function walk(dir) {
    const entries = await fsp.readdir(dir, { withFileTypes: true });
    entries.sort((a, b) => a.name.localeCompare(b.name));
    for (const entry of entries) {
      if (entry.name.startsWith(".")) continue;
      const full = path.join(dir, entry.name);
      const relPath = path.relative(root, full).split(path.sep).join("/");
      if (entry.isDirectory()) {
        out.push({ relPath, name: entry.name, isDir: true });
        await walk(full);
      } else if (entry.isFile()) {
        const stat = await fsp.stat(full);
        out.push({ relPath, name: entry.name, isDir: false, size: stat.size, mtime: stat.mtimeMs });
      }
    }
  }
  await walk(root);
  return out;
}

async function readNote(root, relPath) {
  return fsp.readFile(path.join(root, ...relPath.split("/")), "utf8");
}

async function searchVault(root, query, opts = {}) {
  const q = String(query || "").trim();
  const caseSensitive = Boolean(opts.caseSensitive);
  const regex = Boolean(opts.regex);
  if (!q) return [];
  let needle;
  try {
    needle = regex
      ? new RegExp(q, caseSensitive ? "" : "i")
      : new RegExp(escapeRegExp(q), caseSensitive ? "" : "i");
  } catch {
    return [{ error: "Invalid regular expression" }];
  }
  const results = [];
  for (const entry of await listFiles(root)) {
    if (entry.isDir || !entry.name.endsWith(".md")) continue;
    const content = await readNote(root, entry.relPath);
    const nameMatch = needle.test(entry.name);
    const contentMatch = needle.test(content);
    if (!nameMatch && !contentMatch) continue;
    let snippet = "";
    const first = content.search(needle);
    if (first >= 0) {
      snippet = content.slice(Math.max(0, first - 60), first + 120).replace(/\n+/g, " ");
    }
    results.push({
      relPath: entry.relPath,
      title: titleOf(content, entry.name),
      snippet,
      nameMatch,
      mtime: entry.mtime,
    });
  }
  return results;
}

async function waitFor(label, fn, timeoutMs = 8000) {
  const start = Date.now();
  let last;
  while (Date.now() - start < timeoutMs) {
    try {
      const value = await fn();
      if (value) return value;
      last = value;
    } catch (error) {
      last = error;
    }
    await new Promise((resolve) => setTimeout(resolve, 50));
  }
  throw new Error(`Timed out waiting for ${label}: ${last}`);
}

test("vault search pane", { timeout: 120_000 }, async () => {
  const root = await fsp.mkdtemp(path.join(os.tmpdir(), "locus-search-"));
  await writeRel(root, "Welcome.md", "# Welcome\n\nA quiet start.\n");
  await writeRel(root, "Other.md", "# Kelp notes\n\nThe other note mentions kelp beds.\n");
  const settings = { theme: "dark", favorites: [], recentVaults: [root] };
  let active = null;

  const server = await createServer({
    configFile: path.join(appRoot, "vite.config.ts"),
    server: { host: "127.0.0.1", port: 5211, strictPort: false },
    logLevel: "error",
  });
  await server.listen();
  const url = server.resolvedUrls?.local?.[0];
  assert.ok(url, "vite did not report a local url");

  const browser = await chromium.launch({
    executablePath: chromePath(),
    headless: true,
    args: ["--no-sandbox", "--disable-dev-shm-usage"],
  });
  const page = await browser.newPage({ viewport: { width: 1400, height: 900 } });
  const pageErrors = [];
  page.on("pageerror", (error) => pageErrors.push(String(error)));

  try {
    await page.exposeFunction("__locus", async (op, payload) => {
      if (op === "settings.get") {
        return settings[payload.key] === undefined ? payload.fallback : settings[payload.key];
      }
      if (op === "settings.set") {
        settings[payload.key] = payload.value;
        return true;
      }
      if (op === "vault.recent") return settings.recentVaults;
      if (op === "vault.open") {
        active = payload.path;
        const files = await listFiles(active);
        return { path: active, count: files.filter((file) => !file.isDir).length };
      }
      if (op === "vault.close") {
        active = null;
        return true;
      }
      if (op === "vault.removeRecent") {
        settings.recentVaults = settings.recentVaults.filter((item) => item !== payload.path);
        return true;
      }
      if (!active) throw new Error("No active vault");
      if (op === "fs.list") return listFiles(active);
      if (op === "fs.read") {
        try {
          return await readNote(active, payload.relPath);
        } catch {
          return null;
        }
      }
      if (op === "fs.write") return true;
      if (op === "search.notes") return searchVault(active, payload.query, payload.opts);
      throw new Error(`Unknown op ${op}`);
    });

    await page.addInitScript(() => {
      const call = (op, payload) => window.__locus(op, payload ?? {});
      window.locus = {
        settings: {
          get: (key, fallback) => call("settings.get", { key, fallback }),
          set: (key, value) => call("settings.set", { key, value }),
        },
        vault: {
          recent: () => call("vault.recent"),
          pickFolder: () => call("vault.pickFolder"),
          create: (parent, name) => call("vault.create", { parent, name }),
          open: (folder) => call("vault.open", { path: folder }),
          close: () => call("vault.close"),
          removeRecent: (folder) => call("vault.removeRecent", { path: folder }),
        },
        fs: {
          list: () => call("fs.list"),
          read: (relPath) => call("fs.read", { relPath }),
          write: (relPath, content) => call("fs.write", { relPath, content }),
          createNote: (relPath, content) => call("fs.createNote", { relPath, content }),
          createFolder: (relPath) => call("fs.createFolder", { relPath }),
          rename: (oldRel, newRel) => call("fs.rename", { relPath: oldRel, newRel }),
          trash: (relPath) => call("fs.trash", { relPath }),
          reveal: (relPath) => call("fs.reveal", { relPath }),
        },
        search: {
          notes: (query, opts) => call("search.notes", { query, opts }),
        },
        on: {
          fsChanged: () => () => {},
          themeToggle: () => () => {},
        },
      };
    });

    await page.goto(url);
    await page.getByRole("button", { name: root, exact: true }).click();
    await page.locator(".cm-content").waitFor();

    await page.keyboard.press("Control+KeyP");
    const palette = page.getByRole("dialog", { name: "Command palette" });
    await palette.getByPlaceholder("Type a command or note name…").fill("Search in vault");
    await palette.getByText("Search in vault", { exact: true }).waitFor();
    await palette.getByText("Ctrl+Shift+F", { exact: true }).waitFor();
    await page.keyboard.press("Enter");

    const search = page.getByRole("search", { name: "Vault search" }).getByLabel("Search notes");
    await search.waitFor();
    await page.getByText("Type to search notes in this vault.").waitFor();
    assert.equal(await page.getByRole("alert").count(), 0, "empty query shows an alert");
    assert.equal(await page.getByText("No notes match that search.").count(), 0);
    await waitFor("search field focused", async () => {
      const focused = await search.evaluate((el) => el === document.activeElement && getComputedStyle(el).boxShadow !== "none");
      return focused ? "focused" : "";
    });

    await page.keyboard.press("Tab");
    const toggleFocus = await page.evaluate(() => {
      const el = document.activeElement;
      if (!(el instanceof HTMLElement)) return null;
      const style = getComputedStyle(el);
      return { text: el.textContent, outline: style.outlineStyle, width: style.outlineWidth };
    });
    assert.equal(toggleFocus && toggleFocus.text, "Case sensitive");
    assert.equal(toggleFocus && toggleFocus.outline, "solid");
    assert.notEqual(toggleFocus && toggleFocus.width, "0px");

    await search.fill("kelp");
    const result = page.getByRole("button", { name: /Other\.md/ });
    await result.waitFor();
    const resultText = await result.innerText();
    assert.match(resultText, /Kelp notes/);
    assert.match(resultText, /Other\.md/);
    assert.match(resultText, /kelp beds/);
    await fsp.mkdir(artifacts, { recursive: true });
    await page.screenshot({ path: path.join(artifacts, "vault-search.png") });

    await search.fill("KELP");
    await page.getByRole("button", { name: "Case sensitive", exact: true }).click();
    await page.getByText("No notes match that search.").waitFor();
    assert.equal(await page.getByRole("alert").count(), 0, "case-sensitive miss shows an alert");
    assert.equal(await page.getByRole("button", { name: /Other\.md/ }).count(), 0);
    await page.getByRole("button", { name: "Case sensitive", exact: true }).click();
    await page.getByRole("button", { name: /Other\.md/ }).waitFor();

    await page.getByRole("button", { name: /Other\.md/ }).click();
    await waitFor("opened the matching note", async () => {
      const text = await page.locator(".cm-content").innerText();
      return text.includes("kelp beds") && text.includes("Kelp notes") ? text : "";
    });

    await page.getByRole("button", { name: "Regex", exact: true }).click();
    await search.fill("[");
    await page.getByRole("alert").waitFor();
    assert.match(await page.getByRole("alert").innerText(), /Invalid regular expression/);
    assert.equal(await page.getByRole("button", { name: /Other\.md/ }).count(), 0);
    assert.equal(await page.getByText("Type to search notes in this vault.").count(), 0);

    await search.fill("   ");
    await page.getByText("Type to search notes in this vault.").waitFor();
    assert.equal(await page.getByRole("alert").count(), 0, "blank query shows an alert");

    await page.getByRole("button", { name: "Close search", exact: true }).click();
    await waitFor("search pane closed", async () => (await search.count()) === 0 ? "closed" : "");
    await page.keyboard.press("Control+Shift+KeyF");
    await search.waitFor();
    await page.getByText("Type to search notes in this vault.").waitFor();

    assert.deepEqual(pageErrors, []);
  } finally {
    await browser.close();
    await server.close();
    await fsp.rm(root, { recursive: true, force: true });
  }
});
