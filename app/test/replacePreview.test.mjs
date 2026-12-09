import assert from "node:assert/strict";
import { execFileSync } from "node:child_process";
import { existsSync } from "node:fs";
import fsp from "node:fs/promises";
import os from "node:os";
import path from "node:path";
import test from "node:test";
import { fileURLToPath } from "node:url";
import { chromium } from "playwright-core";
import { createServer } from "vite";

const appRoot = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const find = "[[documentation]]";
const replacement = "#documentation";

function chromePath() {
  const candidates = [
    process.env.CHROME_PATH,
    "/usr/bin/google-chrome",
    "/usr/bin/google-chrome-stable",
    "/usr/bin/chromium",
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

async function writeRel(root, rel, text) {
  const full = path.join(root, ...rel.split("/"));
  await fsp.mkdir(path.dirname(full), { recursive: true });
  await fsp.writeFile(full, text, "utf8");
}

async function listFiles(root) {
  const names = (await fsp.readdir(root)).filter((name) => name.endsWith(".md")).sort();
  const out = [];
  for (const name of names) {
    const stat = await fsp.stat(path.join(root, name));
    out.push({ relPath: name, name, isDir: false, size: stat.size, mtime: stat.mtimeMs });
  }
  return out;
}

test("replace preview writes nothing until confirm and updates the open note", { timeout: 120_000 }, async () => {
  const root = await fsp.mkdtemp(path.join(os.tmpdir(), "locus-replace-ui-"));
  const welcome = `# Welcome\n\nSee ${find} in the open note.\n`;
  const other = `# Other\n\nSee ${find} here too.\n`;
  await writeRel(root, "Welcome.md", welcome);
  await writeRel(root, "Other.md", other);
  const settings = { theme: "dark", favorites: [], recentVaults: [root] };
  let active = null;
  let applyCalls = 0;

  const server = await createServer({
    configFile: path.join(appRoot, "vite.config.ts"),
    server: { host: "127.0.0.1", strictPort: false },
    logLevel: "error",
  });
  await server.listen();
  const url = server.resolvedUrls?.local?.[0];
  assert.ok(url);

  const browser = await chromium.launch({
    executablePath: chromePath(),
    headless: true,
    args: ["--no-sandbox", "--disable-dev-shm-usage"],
  });
  const page = await browser.newPage({ viewport: { width: 1400, height: 900 } });

  try {
    await page.exposeFunction("__locus", async (op, payload) => {
      if (op === "settings.get") return settings[payload.key] === undefined ? payload.fallback : settings[payload.key];
      if (op === "settings.set") {
        settings[payload.key] = payload.value;
        return true;
      }
      if (op === "vault.recent") return settings.recentVaults;
      if (op === "vault.open") {
        active = payload.path;
        const files = await listFiles(active);
        return { path: active, count: files.length };
      }
      if (op === "vault.close") {
        active = null;
        return true;
      }
      if (op === "fs.list") return listFiles(active);
      if (op === "fs.read") return fsp.readFile(path.join(active, payload.relPath), "utf8");
      if (op === "fs.write") {
        await fsp.writeFile(path.join(active, payload.relPath), payload.content, "utf8");
        return true;
      }
      if (op === "search.files") {
        const files = await listFiles(active);
        const needle = String(payload.query ?? "").toLowerCase();
        return files.filter((file) => !needle || file.name.toLowerCase().includes(needle));
      }
      if (op === "replace.preview") {
        const files = await listFiles(active);
        const hits = [];
        for (const file of files) {
          const body = await fsp.readFile(path.join(active, file.relPath), "utf8");
          if (!body.includes(payload.find)) continue;
          hits.push({
            relPath: file.relPath,
            title: file.name.replace(/\.md$/, ""),
            snippet: body.slice(body.indexOf(payload.find) - 20, body.indexOf(payload.find) + payload.find.length + 20),
            count: body.split(payload.find).length - 1,
          });
        }
        return hits;
      }
      if (op === "replace.apply") {
        applyCalls += 1;
        const written = [];
        for (const relPath of payload.paths) {
          const full = path.join(active, relPath);
          const body = await fsp.readFile(full, "utf8");
          if (!body.includes(payload.find)) continue;
          const content = body.split(payload.find).join(payload.replace);
          await fsp.writeFile(full, content, "utf8");
          written.push({ relPath, content });
        }
        return written;
      }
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
          pickFolder: () => Promise.resolve(null),
          create: () => Promise.reject(new Error("unused")),
          open: (folder) => call("vault.open", { path: folder }),
          close: () => call("vault.close"),
          removeRecent: () => Promise.resolve(true),
        },
        fs: {
          list: () => call("fs.list"),
          read: (relPath) => call("fs.read", { relPath }),
          write: (relPath, content) => call("fs.write", { relPath, content }),
          createNote: () => Promise.resolve(true),
          createFolder: () => Promise.resolve(true),
          rename: () => Promise.resolve({ rewritten: 0 }),
          trash: () => Promise.resolve(true),
          reveal: () => Promise.resolve(true),
        },
        search: {
          notes: () => Promise.resolve([]),
          files: (query) => call("search.files", { query }),
        },
        replace: {
          preview: (findText) => call("replace.preview", { find: findText }),
          apply: (findText, replaceText, paths) =>
            call("replace.apply", { find: findText, replace: replaceText, paths }),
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
    assert.match(await page.locator(".cm-content").innerText(), /\[\[documentation\]\]/);

    async function openReplace() {
      await page.keyboard.press("Control+KeyP");
      const palette = page.getByRole("dialog", { name: "Command palette" });
      const field = palette.getByPlaceholder("Type a command or note name…");
      await field.waitFor();
      await page.waitForFunction(() => {
        const input = document.querySelector('input[placeholder="Type a command or note name…"]');
        return input instanceof HTMLInputElement && input.value === "";
      });
      await field.fill("Replace in vault");
      await palette.getByText("Replace in vault", { exact: true }).waitFor();
      await page.keyboard.press("Enter");
      await page.getByRole("dialog", { name: "Replace in vault" }).waitFor();
    }

    const dialog = page.getByRole("dialog", { name: "Replace in vault" });

    async function fillReplace() {
      await openReplace();
      await page.waitForFunction(() => document.activeElement?.id === "replace-find");
      await dialog.locator("#replace-find").fill(find);
      await dialog.locator("#replace-with").fill(replacement);
    }

    await fillReplace();
    await dialog.getByRole("button", { name: "Preview", exact: true }).click();
    await dialog.getByText("Welcome.md", { exact: true }).waitFor();
    await dialog.getByText("Other.md", { exact: true }).waitFor();
    assert.equal(await fsp.readFile(path.join(root, "Welcome.md"), "utf8"), welcome);
    assert.equal(await fsp.readFile(path.join(root, "Other.md"), "utf8"), other);

    await dialog.getByRole("button", { name: "Cancel", exact: true }).click();
    await dialog.waitFor({ state: "hidden" });
    assert.equal(applyCalls, 0);
    assert.equal(await fsp.readFile(path.join(root, "Welcome.md"), "utf8"), welcome);
    assert.match(await page.locator(".cm-content").innerText(), /\[\[documentation\]\]/);

    await fillReplace();
    await dialog.getByRole("button", { name: "Preview", exact: true }).click();
    await dialog.getByText("Welcome.md", { exact: true }).waitFor();
    await dialog.getByRole("button", { name: "Replace", exact: true }).click();
    await dialog.waitFor({ state: "hidden" });
    assert.equal(applyCalls, 1);
    assert.equal(
      await fsp.readFile(path.join(root, "Welcome.md"), "utf8"),
      `# Welcome\n\nSee ${replacement} in the open note.\n`,
    );
    assert.equal(
      await fsp.readFile(path.join(root, "Other.md"), "utf8"),
      `# Other\n\nSee ${replacement} here too.\n`,
    );
    await page.locator(".cm-content").getByText(replacement).waitFor();
  } finally {
    await browser.close();
    await server.close();
    await fsp.rm(root, { recursive: true, force: true });
  }
});
