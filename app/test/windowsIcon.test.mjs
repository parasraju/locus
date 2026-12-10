import assert from "node:assert/strict";
import { spawnSync } from "node:child_process";
import fs from "node:fs";
import fsp from "node:fs/promises";
import os from "node:os";
import path from "node:path";
import test from "node:test";
import { fileURLToPath } from "node:url";

const appRoot = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const shellSizes = [16, 24, 32, 48, 64, 256];

function readPackage() {
  return JSON.parse(fs.readFileSync(path.join(appRoot, "package.json"), "utf8"));
}

function icoSizes(buffer) {
  assert.equal(buffer.readUInt16LE(0), 0, "ICO reserved field");
  assert.equal(buffer.readUInt16LE(2), 1, "ICO type");
  const count = buffer.readUInt16LE(4);
  assert.ok(count > 0, "ICO has no images");
  const sizes = [];
  for (let index = 0; index < count; index += 1) {
    const entry = 6 + index * 16;
    const width = buffer.readUInt8(entry) || 256;
    const height = buffer.readUInt8(entry + 1) || 256;
    assert.equal(width, height, `layer ${index} is not square`);
    sizes.push(width);
  }
  return sizes;
}

test("the Windows package icon contains the shell sizes", () => {
  const pkg = readPackage();
  const iconRel = pkg.build.win.icon;
  assert.equal(path.extname(iconRel), ".ico");
  assert.equal(pkg.build.nsis.installerIcon, iconRel);
  assert.equal(pkg.build.nsis.uninstallerIcon, iconRel);
  assert.equal(pkg.build.afterPack, "scripts/embedWindowsIcon.mjs");
  assert.equal(fs.existsSync(path.join(appRoot, pkg.build.afterPack)), true);
  assert.ok(
    pkg.build.files.includes(iconRel),
    "BrowserWindow cannot load an icon that the package leaves out",
  );
  const sizes = icoSizes(fs.readFileSync(path.join(appRoot, iconRel)));
  for (const size of shellSizes) {
    assert.ok(sizes.includes(size), `missing ${size}px layer, found ${sizes.join(", ")}`);
  }
});

test("the window icon and the taskbar id are the packaged Locus identity", async () => {
  const { applyWindowsShellIdentity, windowIconPath } = await import("../electron/windowsIcon.cjs");
  const pkg = readPackage();
  const icon = windowIconPath(appRoot);
  assert.equal(path.relative(appRoot, icon).split(path.sep).join("/"), pkg.build.win.icon);
  assert.equal(fs.existsSync(icon), true);

  const calls = [];
  applyWindowsShellIdentity(
    {
      setAppUserModelId(id) {
        calls.push(id);
      },
    },
    "win32",
  );
  assert.deepEqual(calls, [pkg.build.appId]);

  applyWindowsShellIdentity(
    {
      setAppUserModelId() {
        throw new Error("setAppUserModelId should not run off Windows");
      },
    },
    "linux",
  );
});

test("the inlined shell identity matches the electron-builder config", async () => {
  const { APP_ID, WINDOW_ICON } = await import("../electron/windowsIcon.cjs");
  const pkg = readPackage();
  assert.equal(APP_ID, pkg.build.appId);
  assert.equal(WINDOW_ICON, pkg.build.win.icon);
});

test("startup identity still runs when the packaged package.json has no build key", async () => {
  const dir = await fsp.mkdtemp(path.join(os.tmpdir(), "locus-win-icon-"));
  const electronDir = path.join(dir, "electron");
  await fsp.mkdir(electronDir);
  await fsp.writeFile(
    path.join(dir, "package.json"),
    JSON.stringify({ name: "locus", version: "1.0.0" }),
  );
  await fsp.copyFile(
    path.join(appRoot, "electron", "windowsIcon.cjs"),
    path.join(electronDir, "windowsIcon.cjs"),
  );
  const probe = `
    const assert = require("node:assert/strict");
    const path = require("node:path");
    const { APP_ID, WINDOW_ICON, applyWindowsShellIdentity, windowIconPath } = require("./electron/windowsIcon.cjs");
    const calls = [];
    applyWindowsShellIdentity({
      setAppUserModelId(id) { calls.push(id); },
    }, "win32");
    assert.deepEqual(calls, [APP_ID]);
    assert.equal(path.relative(${JSON.stringify(dir)}, windowIconPath(${JSON.stringify(dir)})).split(path.sep).join("/"), WINDOW_ICON);
  `;
  try {
    const result = spawnSync(process.execPath, ["-e", probe], {
      cwd: dir,
      encoding: "utf8",
    });
    assert.equal(result.status, 0, `${result.stderr}\n${result.stdout}`);
  } finally {
    await fsp.rm(dir, { recursive: true, force: true });
  }
});
