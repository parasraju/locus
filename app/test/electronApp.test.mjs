import assert from "node:assert/strict";
import { spawn } from "node:child_process";
import { existsSync } from "node:fs";
import fsp from "node:fs/promises";
import os from "node:os";
import path from "node:path";
import test from "node:test";
import { fileURLToPath } from "node:url";
import { chromium } from "playwright-core";

const appRoot = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const electron = path.join(appRoot, "node_modules", "electron", "dist", "electron");
const distIndex = path.join(appRoot, "dist", "index.html");

async function waitFor(label, fn, timeoutMs = 15000) {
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

async function waitForJson(url, timeoutMs) {
  const start = Date.now();
  while (Date.now() - start < timeoutMs) {
    try {
      const response = await fetch(url);
      if (response.ok) return;
    } catch {
      /* electron is still booting */
    }
    await new Promise((resolve) => setTimeout(resolve, 100));
  }
  throw new Error(`Timed out waiting for ${url}`);
}

test("electron app: save and search go through the preload", {
  skip: process.env.LOCUS_ELECTRON_TEST === "1" ? false : "run npm run test:electron after npm run build",
  timeout: 180_000,
}, async () => {
  assert.ok(existsSync(distIndex), "dist/index.html is missing. From app/, run npm run build first.");
  assert.ok(existsSync(electron), "the Electron binary is missing. From app/, run npm ci.");

  const root = await fsp.mkdtemp(path.join(os.tmpdir(), "locus-electron-"));
  const userData = await fsp.mkdtemp(path.join(os.tmpdir(), "locus-edata-"));
  await fsp.writeFile(
    path.join(root, "Welcome.md"),
    "# Welcome\n\nCaseToken sits in this note.\n",
    "utf8",
  );
  await fsp.writeFile(
    path.join(userData, "locus-settings.json"),
    JSON.stringify({ theme: "dark", favorites: [], recentVaults: [root] }, null, 2),
  );

  const env = { ...process.env };
  delete env.VITE_DEV_SERVER_URL;
  const child = spawn(
    "xvfb-run",
    ["-a", electron, ".", `--user-data-dir=${userData}`, "--remote-debugging-port=9333", "--no-sandbox", "--disable-gpu"],
    { cwd: appRoot, env, detached: true, stdio: ["ignore", "pipe", "pipe"] },
  );
  let logs = "";
  child.stdout?.on("data", (chunk) => {
    logs = (logs + chunk).slice(-4000);
  });
  child.stderr?.on("data", (chunk) => {
    logs = (logs + chunk).slice(-4000);
  });

  try {
    await waitForJson("http://127.0.0.1:9333/json/version", 30000);
    const browser = await chromium.connectOverCDP("http://127.0.0.1:9333");
    const page =
      browser.contexts()[0].pages().find((item) => item.url().includes("index.html")) ??
      browser.contexts()[0].pages()[0];
    await page.setViewportSize({ width: 1400, height: 900 });
    const pageErrors = [];
    page.on("pageerror", (error) => pageErrors.push(String(error)));

    const whatsNew = page.getByRole("dialog", { name: "What's new" });
    await whatsNew.waitFor();
    const pkg = JSON.parse(await fsp.readFile(path.join(appRoot, "package.json"), "utf8"));
    const version = String(pkg.version).replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
    assert.match(await whatsNew.innerText(), new RegExp(`## \\[${version}\\]`));
    await whatsNew.getByRole("button", { name: "Close" }).click();
    await whatsNew.waitFor({ state: "hidden" });

    await page.locator(".cm-content").waitFor();

    const marker = "DISKMARK79";
    await page.locator(".cm-content").click();
    await page.keyboard.press("Control+End");
    await page.keyboard.type(` ${marker}`);
    await page.keyboard.press("Control+KeyS");
    const disk = await waitFor("saved note", async () => {
      const text = await fsp.readFile(path.join(root, "Welcome.md"), "utf8");
      return text.includes(marker) ? text : "";
    });
    assert.match(disk, new RegExp(`CaseToken[\\s\\S]*${marker}`));

    await page.keyboard.press("Control+Shift+KeyF");
    const search = page.getByRole("search", { name: "Vault search" });
    await search.getByLabel("Search notes").waitFor();
    await search.getByLabel("Search notes").fill("casetoken");
    await search.getByRole("list", { name: "Search results" }).getByRole("button", { name: /Welcome/ }).waitFor();

    await search.getByRole("button", { name: "Case sensitive" }).click();
    await search.getByText("No notes match that search.").waitFor();
    assert.equal(await search.getByRole("list", { name: "Search results" }).count(), 0);

    await search.getByRole("button", { name: "Regex" }).click();
    await search.getByLabel("Search notes").fill("(");
    await search.getByRole("alert").waitFor();
    assert.match(await search.getByRole("alert").innerText(), /Invalid regular expression/);
    assert.deepEqual(pageErrors, [], logs);
  } catch (error) {
    if (logs) error.message = `${error.message}\n${logs}`;
    throw error;
  } finally {
    try {
      process.kill(-child.pid, "SIGKILL");
    } catch {
      child.kill("SIGKILL");
    }
    await Promise.race([
      Promise.all([
        fsp.rm(root, { recursive: true, force: true }),
        fsp.rm(userData, { recursive: true, force: true }),
      ]),
      new Promise((resolve) => setTimeout(resolve, 5000)),
    ]);
  }
});
