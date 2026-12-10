"use strict";

const { spawnSync } = require("node:child_process");
const fs = require("node:fs");
const os = require("node:os");
const path = require("node:path");

const appRoot = path.resolve(__dirname, "..");
const asarFile = path.join(appRoot, "release", "win-unpacked", "resources", "app.asar");

function loadAsar() {
  const candidates = [
    "@electron/asar",
    "app-builder-lib/node_modules/@electron/asar",
    "electron-builder/node_modules/@electron/asar",
  ];
  for (const name of candidates) {
    try {
      return require(name);
    } catch {
      continue;
    }
  }
  throw new Error("Cannot load @electron/asar. Run this from app/ after npm ci.");
}

if (!fs.existsSync(asarFile)) {
  console.error(`Missing packaged app: ${asarFile}`);
  process.exit(1);
}

const dest = fs.mkdtempSync(path.join(os.tmpdir(), "locus-packaged-"));
loadAsar().extractAll(asarFile, dest);

const packaged = JSON.parse(fs.readFileSync(path.join(dest, "package.json"), "utf8"));
if (packaged.build) {
  console.error("Packaged package.json still has a build key. The startup check expects electron-builder to strip it.");
  process.exit(1);
}

const probe = `
  const Module = require("node:module");
  const original = Module.prototype.require;
  Module.prototype.require = function (id) {
    if (id === "electron") {
      return {
        app: {
          setAppUserModelId() {},
          whenReady() { return new Promise(() => {}); },
          on() {},
          exit() {},
          getPath() { return require("node:os").tmpdir(); },
        },
        BrowserWindow: { getAllWindows() { return []; } },
        ipcMain: { handle() {} },
        dialog: {},
        shell: {},
        nativeTheme: { shouldUseDarkColors: true },
        session: {},
        Menu: { setApplicationMenu() {}, buildFromTemplate() { return {}; } },
      };
    }
    return original.apply(this, arguments);
  };
  require("./electron/main.cjs");
  const icon = require("./electron/windowsIcon.cjs");
  if (icon.APP_ID !== "com.locus.app") {
    throw new Error("packaged APP_ID drifted");
  }
  console.log("packaged main loaded");
`;

const result = spawnSync(process.execPath, ["-e", probe], {
  cwd: dest,
  encoding: "utf8",
});
if (result.status !== 0) {
  console.error(result.stdout);
  console.error(result.stderr);
  process.exit(result.status || 1);
}
console.log(result.stdout.trim());
