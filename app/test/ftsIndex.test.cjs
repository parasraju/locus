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
const {
  applyIndexEvent,
  closeVault,
  refreshIndex,
  searchNotes,
  syncSearchIndex,
  useVault,
} = require("../electron/main.cjs");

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

async function freshUserData() {
  await closeVault();
  userDataDir = await fsp.mkdtemp(path.join(os.tmpdir(), "locus-udata-"));
  return userDataDir;
}

test("opening a vault indexes markdown notes in user data", async () => {
  const vault = await fsp.mkdtemp(path.join(os.tmpdir(), "locus-fts-"));
  const userData = await freshUserData();
  try {
    await writeRel(vault, "a.md", "# Alpha\n\nalpha-token\n");
    await writeRel(vault, "nested/b.md", "# Beta\n\nbeta-token\n");
    await writeRel(vault, "notes.txt", "not a note\n");
    await writeRel(vault, "node_modules/pkg/secret.md", "# Secret\n\nsecret-token\n");

    useVault(vault);
    await refreshIndex();
    const result = syncSearchIndex();

    assert.equal(result.mode, "full");
    assert.equal(fs.existsSync(path.join(userData, INDEX_FILE_NAME)), true);
    assert.equal(fs.existsSync(path.join(vault, INDEX_FILE_NAME)), false);
    const notes = openSearchIndex(path.join(userData, INDEX_FILE_NAME));
    try {
      assert.deepEqual(
        notes.listNotes().map((note) => note.path),
        ["a.md", "nested/b.md"],
      );
      assert.equal(notes.listNotes().find((note) => note.path === "a.md").title, "Alpha");
    } finally {
      notes.close();
    }
  } finally {
    await closeVault();
    await fsp.rm(vault, { recursive: true, force: true });
    await fsp.rm(userData, { recursive: true, force: true });
  }
});

test("a second sync reads no note bodies", async () => {
  const dir = await fsp.mkdtemp(path.join(os.tmpdir(), "locus-fts-sync-"));
  const dbPath = path.join(dir, INDEX_FILE_NAME);
  const index = openSearchIndex(dbPath);
  try {
    const bodies = new Map([
      ["a.md", "# A\n\nalpha\n"],
      ["b.md", "# B\n\nbravo\n"],
    ]);
    const entries = [...bodies.keys()].map((relPath) => ({
      relPath,
      name: relPath,
      isDir: false,
      mtime: 10,
      size: bodies.get(relPath).length,
    }));
    let reads = 0;
    const readBody = (relPath) => {
      reads += 1;
      return bodies.get(relPath) ?? null;
    };

    const first = index.sync("/vault-a", entries, readBody);
    assert.equal(first.mode, "full");
    assert.equal(first.updated, 2);
    assert.equal(reads, 2);

    reads = 0;
    const second = index.sync("/vault-a", entries, readBody);
    assert.equal(second.mode, "noop");
    assert.equal(second.updated, 0);
    assert.equal(reads, 0);
    assert.deepEqual(
      index.listNotes().map((note) => note.body),
      ["# A\n\nalpha\n", "# B\n\nbravo\n"],
    );
  } finally {
    index.close();
    await fsp.rm(dir, { recursive: true, force: true });
  }
});

test("one file event updates that note and leaves the other row unchanged", async () => {
  const vault = await fsp.mkdtemp(path.join(os.tmpdir(), "locus-fts-one-"));
  const userData = await freshUserData();
  try {
    const alpha = await writeRel(vault, "a.md", "alpha-token\n");
    const bravo = await writeRel(vault, "b.md", "bravo-token\n");
    useVault(vault);
    await refreshIndex();
    syncSearchIndex();

    await fsp.writeFile(bravo, "bravo-hijacked\n", "utf8");
    await fsp.writeFile(alpha, "alpha-next\n", "utf8");
    await applyIndexEvent("change", alpha);

    const index = openSearchIndex(path.join(userData, INDEX_FILE_NAME));
    try {
      const notes = index.listNotes();
      assert.equal(notes.find((note) => note.path === "a.md").body, "alpha-next\n");
      assert.equal(notes.find((note) => note.path === "b.md").body, "bravo-token\n");
    } finally {
      index.close();
    }
  } finally {
    await closeVault();
    await fsp.rm(vault, { recursive: true, force: true });
    await fsp.rm(userData, { recursive: true, force: true });
  }
});

test("rename and trash drop the old path without rewriting the other note", async () => {
  const vault = await fsp.mkdtemp(path.join(os.tmpdir(), "locus-fts-move-"));
  const userData = await freshUserData();
  try {
    const alpha = await writeRel(vault, "a.md", "alpha-token\n");
    await writeRel(vault, "b.md", "bravo-token\n");
    useVault(vault);
    await refreshIndex();
    syncSearchIndex();

    const moved = await writeRel(vault, "nested/c.md", "alpha-moved\n");
    await fsp.rm(alpha);
    await applyIndexEvent("unlink", alpha);
    await applyIndexEvent("add", moved);

    await applyIndexEvent("unlink", path.join(vault, "b.md"));

    const index = openSearchIndex(path.join(userData, INDEX_FILE_NAME));
    try {
      const notes = index.listNotes();
      assert.deepEqual(notes.map((note) => note.path), ["nested/c.md"]);
      assert.equal(notes[0].body, "alpha-moved\n");
    } finally {
      index.close();
    }
  } finally {
    await closeVault();
    await fsp.rm(vault, { recursive: true, force: true });
    await fsp.rm(userData, { recursive: true, force: true });
  }
});

test("searchNotes answers from the index when a note changes on disk", async () => {
  const vault = await fsp.mkdtemp(path.join(os.tmpdir(), "locus-fts-search-"));
  const userData = await freshUserData();
  try {
    const alpha = await writeRel(vault, "a.md", "# Alpha\n\nindexed-token sits in the note.\n");
    useVault(vault);
    await refreshIndex();
    syncSearchIndex();
    await fsp.writeFile(alpha, "disk-token\n", "utf8");

    const fromIndex = await searchNotes("indexed-token");
    const fromDisk = await searchNotes("disk-token");

    assert.equal(fromIndex.length, 1);
    assert.equal(fromIndex[0].relPath, "a.md");
    assert.equal(fromIndex[0].title, "Alpha");
    assert.match(fromIndex[0].snippet, /indexed-token/);
    assert.equal(fromDisk.length, 0);
  } finally {
    await closeVault();
    await fsp.rm(vault, { recursive: true, force: true });
    await fsp.rm(userData, { recursive: true, force: true });
  }
});

test("a full re-index of 100k notes stays inside the time budget", { timeout: 120_000 }, async () => {
  const vault = await fsp.mkdtemp(path.join(os.tmpdir(), "locus-fts-100k-"));
  const dir = await fsp.mkdtemp(path.join(os.tmpdir(), "locus-fts-100k-db-"));
  const index = openSearchIndex(path.join(dir, INDEX_FILE_NAME));
  try {
    const entries = [];
    let pending = [];
    for (let i = 0; i < 100_000; i += 1) {
      const name = `n${i}.md`;
      const body = `# Note ${i}\n\nkelp token ${i}\n`;
      entries.push({ relPath: name, name, isDir: false, mtime: 1, size: Buffer.byteLength(body) });
      pending.push(fsp.writeFile(path.join(vault, name), body));
      if (pending.length === 1000) {
        await Promise.all(pending);
        pending = [];
      }
    }
    if (pending.length) await Promise.all(pending);

    const started = performance.now();
    const result = index.sync(vault, entries, (relPath) =>
      fs.readFileSync(path.join(vault, relPath), "utf8"),
    );
    const elapsed = performance.now() - started;
    assert.equal(result.mode, "full");
    assert.equal(result.updated, 100_000);
    assert.ok(elapsed < 8000, `full re-index took ${elapsed.toFixed(0)} ms`);

    const updateStarted = performance.now();
    index.upsert({
      relPath: "n0.md",
      name: "n0.md",
      mtime: 2,
      size: 12,
      body: "one-file-update\n",
    });
    const updateElapsed = performance.now() - updateStarted;
    assert.ok(updateElapsed < 500, `one-file update took ${updateElapsed.toFixed(0)} ms`);
    assert.equal(index.listNotes().find((note) => note.path === "n1.md").body, "# Note 1\n\nkelp token 1\n");
    assert.equal(index.listNotes().find((note) => note.path === "n0.md").body, "one-file-update\n");
  } finally {
    index.close();
    await fsp.rm(vault, { recursive: true, force: true });
    await fsp.rm(dir, { recursive: true, force: true });
  }
});
