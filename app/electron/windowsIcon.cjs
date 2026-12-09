"use strict";

const path = require("node:path");
const pkg = require("../package.json");

function windowIconPath(appRoot) {
  return path.join(appRoot, pkg.build.win.icon);
}

function applyWindowsShellIdentity(app, platform = process.platform) {
  if (platform === "win32") {
    app.setAppUserModelId(pkg.build.appId);
  }
}

module.exports = {
  windowIconPath,
  applyWindowsShellIdentity,
};
