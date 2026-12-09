"use strict";

const path = require("node:path");

function exportDefaultName(name, fallback) {
  const base = path.basename(String(name || ""));
  if (!base || base === "." || base === "..") return fallback;
  return base;
}

async function writeChosenFile({ showSaveDialog, writeFile, defaultPath, contents, filters }) {
  const chosen = await showSaveDialog({ defaultPath, filters });
  if (!chosen || chosen.canceled || !chosen.filePath) return { written: false };
  await writeFile(chosen.filePath, contents);
  return { written: true, filePath: chosen.filePath };
}

async function writePdfFile({ showSaveDialog, printHtml, writeFile, defaultPath, html }) {
  const chosen = await showSaveDialog({
    defaultPath,
    filters: [{ name: "PDF", extensions: ["pdf"] }],
  });
  if (!chosen || chosen.canceled || !chosen.filePath) return { written: false };
  const pdf = await printHtml(html);
  await writeFile(chosen.filePath, pdf);
  return { written: true, filePath: chosen.filePath };
}

module.exports = {
  exportDefaultName,
  writeChosenFile,
  writePdfFile,
};
