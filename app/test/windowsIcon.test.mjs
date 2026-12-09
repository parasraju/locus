import assert from "node:assert/strict";
import fs from "node:fs";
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
