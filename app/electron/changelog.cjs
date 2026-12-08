"use strict";

const fs = require("node:fs");

function readFirstText(paths) {
  for (const candidate of paths) {
    try {
      return fs.readFileSync(candidate, "utf8");
    } catch {
      continue;
    }
  }
  return "";
}

module.exports = { readFirstText };
