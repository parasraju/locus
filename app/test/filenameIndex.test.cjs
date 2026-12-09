"use strict";

const assert = require("node:assert/strict");
const fs = require("node:fs");
const fsp = require("node:fs/promises");
const Module = require("node:module");
const os = require("node:os");
const path = require("node:path");
const test = require("node:test");

let userDataDir = os.tmpdir();

const listenersBefore = process.listeners("uncaughtException");
const originalRequire = Module.prototype.require;
Module.prototype.require = function (id) {
  if (id === "electron") {
    return {
      app: {
        whenReady() {
          return new Promise(() => {});
        },
        on() {},
        exit() {},
        getPath(name) {
          if (name !== "userData") throw new Error(`unexpected path ${name}`);
          return userDataDir;
        },
        setAppUserModelId() {},
      },
      BrowserWindow: { getAllWindows() { return []; } },
      ipcMain: { handle() {} },
      dialog: {},
      shell: {},
      nativeTheme: {},
      session: {},
      Menu: {},
    };
  }
  return originalRequire.apply(this, arguments);
};

const { INDEX_FILE_NAME, openSearchIndex } = require("../electron/ftsIndex.cjs");
const { applyIndexEvent, closeVault, refreshIndex, syncSearchIndex, useVault } = require("../electron/main.cjs");

Module.prototype.require = originalRequire;
for (const listener of process.listeners("uncaughtException")) {
  if (!listenersBefore.includes(listener)) process.removeListener("uncaughtException", listener);
}

async function writeRel(root, rel, text) {
  const full = path.join(root, ...rel.split("/"));
  await fsp.mkdir(path.dirname(full), { recursive: true });
  await fsp.writeFile(full, text, "utf8");
  return full;
}

function median(values) {
  const sorted = [...values].sort((a, b) => a - b);
  return sorted[Math.floor(sorted.length / 2)];
}

function openIndex(userData) {
  return openSearchIndex(path.join(userData, INDEX_FILE_NAME));
}

test("a filename query matches the note name and keeps its path", async () => {
  await closeVault();
  userDataDir = await fsp.mkdtemp(path.join(os.tmpdir(), "locus-names-"));
  const vault = await fsp.mkdtemp(path.join(os.tmpdir(), "locus-names-vault-"));
  try {
    await writeRel(vault, "notes/Alpha Plan.md", "# Alpha\n");
    await writeRel(vault, "Other.md", "# Other\n");
    useVault(vault);
    await refreshIndex();
    syncSearchIndex();

    const index = openIndex(userDataDir);
    try {
      const hits = index.matchFiles("alpha");
      assert.deepEqual(hits, [{ relPath: "notes/Alpha Plan.md", name: "Alpha Plan.md" }]);
      const byPath = index.matchFiles("notes/");
      assert.equal(byPath.some((hit) => hit.relPath === "notes/Alpha Plan.md"), true);
    } finally {
      index.close();
    }
  } finally {
    await closeVault();
    await fsp.rm(vault, { recursive: true, force: true });
    await fsp.rm(userDataDir, { recursive: true, force: true });
  }
});

test("rename and trash update the filename index", async () => {
  await closeVault();
  userDataDir = await fsp.mkdtemp(path.join(os.tmpdir(), "locus-names-move-"));
  const vault = await fsp.mkdtemp(path.join(os.tmpdir(), "locus-names-move-vault-"));
  try {
    const oldPath = await writeRel(vault, "Draft.md", "# Draft\n");
    await writeRel(vault, "Keep.md", "# Keep\n");
    useVault(vault);
    await refreshIndex();
    syncSearchIndex();

    const nextPath = await writeRel(vault, "Published.md", "# Draft\n");
    await fsp.rm(oldPath);
    await applyIndexEvent("unlink", oldPath);
    await applyIndexEvent("add", nextPath);
    await applyIndexEvent("unlink", path.join(vault, "Keep.md"));

    const index = openIndex(userDataDir);
    try {
      assert.deepEqual(index.matchFiles("draft"), []);
      assert.deepEqual(index.matchFiles("published"), [{ relPath: "Published.md", name: "Published.md" }]);
      assert.deepEqual(index.matchFiles("keep"), []);
    } finally {
      index.close();
    }
  } finally {
    await closeVault();
    await fsp.rm(vault, { recursive: true, force: true });
    await fsp.rm(userDataDir, { recursive: true, force: true });
  }
});

test("a filename match over 100k notes stays inside 50 milliseconds", { timeout: 60_000 }, () => {
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), "locus-names-100k-"));
  const index = openSearchIndex(path.join(dir, INDEX_FILE_NAME));
  try {
    const entries = [];
    for (let i = 0; i < 100_000; i += 1) {
      const name = `Note ${i}.md`;
      const body = `# Note ${i}\n`;
      entries.push({ relPath: name, name, isDir: false, mtime: 1, size: Buffer.byteLength(body) });
    }
    index.sync("/vault", entries, (relPath) => `# ${relPath.replace(/\.md$/, "")}\n`);

    const samples = [];
    for (let i = 0; i < 5; i += 1) {
      const started = performance.now();
      const hits = index.matchFiles("note 4242");
      samples.push(performance.now() - started);
      assert.deepEqual(hits[0], { relPath: "Note 4242.md", name: "Note 4242.md" });
    }
    const mid = median(samples);
    assert.ok(mid < 50, `median match ${mid.toFixed(1)} ms from ${samples.map((n) => n.toFixed(1)).join(", ")}`);
  } finally {
    index.close();
    fs.rmSync(dir, { recursive: true, force: true });
  }
});
