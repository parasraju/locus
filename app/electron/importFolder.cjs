"use strict";

const path = require("node:path");
const fs = require("node:fs");
const fsp = require("node:fs/promises");

const SKIP_DIRS = new Set([".git", ".hg", ".svn", "node_modules", ".locus", ".obsidian", ".trash"]);

function resolveInside(root, relPath) {
  const base = path.resolve(root);
  const rel = String(relPath || "").replace(/^[/\\]+/, "");
  if (!rel || rel.includes("\0") || rel.split(/[/\\]/).includes("..")) {
    throw new Error("Path escapes vault root");
  }
  const candidate = path.resolve(base, rel);
  const relative = path.relative(base, candidate);
  if (relative.startsWith("..") || path.isAbsolute(relative)) {
    throw new Error("Path escapes vault root");
  }
  return candidate;
}

async function listMarkdownFiles(sourceRoot) {
  const root = path.resolve(sourceRoot);
  const out = [];
  const stack = [root];
  while (stack.length) {
    const dir = stack.pop();
    let entries;
    try {
      entries = await fsp.readdir(dir, { withFileTypes: true });
    } catch {
      continue;
    }
    for (const entry of entries) {
      if (SKIP_DIRS.has(entry.name)) continue;
      if (entry.isSymbolicLink()) continue;
      const full = path.join(dir, entry.name);
      if (entry.isDirectory()) {
        stack.push(full);
        continue;
      }
      if (!entry.isFile() || !entry.name.toLowerCase().endsWith(".md")) continue;
      const relPath = path.relative(root, full).split(path.sep).join("/");
      out.push(relPath);
    }
  }
  out.sort((a, b) => a.localeCompare(b));
  return out;
}

function describeImport(destination, fileCount, conflicts) {
  const noun = fileCount === 1 ? "file" : "files";
  let message = `${fileCount} Markdown ${noun} will be copied into ${destination}.`;
  if (conflicts.length) {
    message += ` ${conflicts.length} already there will be skipped: ${conflicts.join(", ")}.`;
  }
  return message;
}

async function planMarkdownImport({ sourceRoot, vaultRoot }) {
  const source = path.resolve(sourceRoot);
  const destination = path.resolve(vaultRoot);
  const files = await listMarkdownFiles(source);
  const copies = [];
  const conflicts = [];
  for (const relPath of files) {
    const sourceFull = resolveInside(source, relPath);
    if (fs.existsSync(resolveInside(destination, relPath))) {
      conflicts.push(relPath);
      continue;
    }
    copies.push({ relPath, sourceFull });
  }
  return {
    source,
    destination,
    copies,
    conflicts,
    message: describeImport(destination, copies.length, conflicts),
  };
}

async function applyMarkdownImport(plan) {
  let copied = 0;
  const skipped = [...plan.conflicts];
  for (const item of plan.copies) {
    const dest = resolveInside(plan.destination, item.relPath);
    if (fs.existsSync(dest)) {
      skipped.push(item.relPath);
      continue;
    }
    await fsp.mkdir(path.dirname(dest), { recursive: true });
    const tmp = path.join(path.dirname(dest), `.locus-tmp-${process.pid}-${Date.now()}-${copied}.tmp`);
    await fsp.copyFile(item.sourceFull, tmp);
    try {
      await fsp.link(tmp, dest);
    } catch (error) {
      await fsp.unlink(tmp).catch(() => {});
      if (error && error.code === "EEXIST") {
        skipped.push(item.relPath);
        continue;
      }
      throw error;
    }
    await fsp.unlink(tmp).catch(() => {});
    copied += 1;
  }
  return { copied, skipped };
}

module.exports = {
  resolveInside,
  listMarkdownFiles,
  describeImport,
  planMarkdownImport,
  applyMarkdownImport,
};
