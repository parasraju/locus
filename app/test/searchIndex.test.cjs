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
      ipcMain: {},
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
const { closeVault, refreshIndex, searchNotes, syncSearchIndex, useVault } = require("../electron/main.cjs");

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

test("a missing index falls back to the files on disk", async () => {
  await closeVault();
  const vault = await fsp.mkdtemp(path.join(os.tmpdir(), "locus-search-miss-"));
  try {
    await writeRel(vault, "a.md", "fallback-token\n");
    useVault(vault);
    await refreshIndex();
    const hits = await searchNotes("fallback-token");
    assert.equal(hits.length, 1);
    assert.equal(hits[0].relPath, "a.md");
    assert.match(hits[0].snippet, /fallback-token/);
  } finally {
    await closeVault();
    await fsp.rm(vault, { recursive: true, force: true });
  }
});

test("case, regex, and an invalid pattern stay visible", async () => {
  await closeVault();
  userDataDir = await fsp.mkdtemp(path.join(os.tmpdir(), "locus-search-case-"));
  const vault = await fsp.mkdtemp(path.join(os.tmpdir(), "locus-search-case-vault-"));
  try {
    await writeRel(vault, "Welcome.md", "# Welcome\n\nCaseToken sits in this note.\n");
    await writeRel(vault, "Other.md", "See [[documentation]] for the map.\n");
    useVault(vault);
    await refreshIndex();
    syncSearchIndex();

    const folded = await searchNotes("casetoken");
    assert.equal(folded.length, 1);
    assert.equal(folded[0].title, "Welcome");
    assert.equal(folded[0].relPath, "Welcome.md");
    assert.match(folded[0].snippet, /CaseToken/);

    const sensitive = await searchNotes("casetoken", { caseSensitive: true });
    assert.equal(sensitive.length, 0);

    const exact = await searchNotes("CaseToken", { caseSensitive: true });
    assert.equal(exact.length, 1);

    const link = await searchNotes("[[documentation]]");
    assert.equal(link.length, 1);
    assert.equal(link[0].relPath, "Other.md");

    const pattern = await searchNotes("CaseToken|documentation", { regex: true });
    assert.equal(pattern.length, 2);

    const bad = await searchNotes("(", { regex: true });
    assert.equal(bad.length, 1);
    assert.equal(bad[0].error, "Invalid regular expression");
  } finally {
    await closeVault();
    await fsp.rm(vault, { recursive: true, force: true });
    await fsp.rm(userDataDir, { recursive: true, force: true });
  }
});

test("a query over 100k notes stays inside 150 milliseconds", { timeout: 60_000 }, () => {
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), "locus-search-100k-"));
  const index = openSearchIndex(path.join(dir, INDEX_FILE_NAME));
  try {
    const entries = [];
    for (let i = 0; i < 100_000; i += 1) {
      const name = `n${i}.md`;
      const body = `# Note ${i}\n\nkelp token ${i}\n`;
      entries.push({
        relPath: name,
        name,
        isDir: false,
        mtime: 1,
        size: Buffer.byteLength(body),
      });
    }
    index.sync("/vault", entries, (relPath) => {
      const i = relPath.slice(1, -3);
      return `# Note ${i}\n\nkelp token ${i}\n`;
    });

    const samples = [];
    for (let i = 0; i < 5; i += 1) {
      const started = performance.now();
      const hits = index.search("kelp token 42");
      samples.push(performance.now() - started);
      assert.equal(hits.some((hit) => hit.relPath === "n42.md"), true);
      assert.equal(hits[0].title.startsWith("Note "), true);
      assert.match(hits.find((hit) => hit.relPath === "n42.md").snippet, /kelp token 42/);
    }
    const mid = median(samples);
    assert.ok(mid < 150, `median query ${mid.toFixed(1)} ms from ${samples.map((n) => n.toFixed(1)).join(", ")}`);
  } finally {
    index.close();
    fs.rmSync(dir, { recursive: true, force: true });
  }
});
