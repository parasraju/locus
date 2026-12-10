"use strict";

const path = require("node:path");

const APP_ID = "com.locus.app";
const WINDOW_ICON = "src/assets/icon.ico";

function windowIconPath(appRoot) {
  return path.join(appRoot, WINDOW_ICON);
}

function applyWindowsShellIdentity(app, platform = process.platform) {
  if (platform === "win32") {
    app.setAppUserModelId(APP_ID);
  }
}

module.exports = {
  APP_ID,
  WINDOW_ICON,
  windowIconPath,
  applyWindowsShellIdentity,
};
