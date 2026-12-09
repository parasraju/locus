"use strict";

const assert = require("node:assert/strict");
const Module = require("node:module");
const fsp = require("node:fs/promises");
const os = require("node:os");
const path = require("node:path");
const test = require("node:test");

const sent = [];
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
        setAppUserModelId() {},
      },
      BrowserWindow: {
        getAllWindows() {
          return [{ webContents: { send(channel) { sent.push(channel); } } }];
        },
      },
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

const {
  applyIndexEvent,
  closeVault,
  listEntries,
  noteCacheContent,
  readNote,
  refreshIndex,
  startWatcher,
  useVault,
} = require("../electron/main.cjs");

Module.prototype.require = originalRequire;
for (const listener of process.listeners("uncaughtException")) {
  if (!listenersBefore.includes(listener)) {
    process.removeListener("uncaughtException", listener);
  }
}

async function writeRel(root, rel, text) {
  const full = path.join(root, ...rel.split("/"));
  await fsp.mkdir(path.dirname(full), { recursive: true });
  await fsp.writeFile(full, text, "utf8");
  return full;
}

function rels() {
  return listEntries().map((entry) => entry.relPath);
}

async function openFixture() {
  const root = await fsp.mkdtemp(path.join(os.tmpdir(), "locus-index-"));
  await writeRel(root, "a.md", "alpha\n");
  await writeRel(root, "b.md", "bravo\n");
  await writeRel(root, "nested/c.md", "charlie\n");
  useVault(root);
  await refreshIndex();
  return root;
}

test("a change to one note keeps the other notes listed and cached", async () => {
  const root = await openFixture();
  try {
    assert.equal(await readNote("b.md"), "bravo\n");
    assert.equal(await readNote("a.md"), "alpha\n");
    await writeRel(root, "a.md", "alpha changed\n");
    await fsp.rm(path.join(root, "nested", "c.md"));

    await applyIndexEvent("change", path.join(root, "a.md"));

    assert.ok(rels().includes("nested/c.md"));
    assert.ok(rels().includes("b.md"));
    const changed = listEntries().find((entry) => entry.relPath === "a.md");
    const stat = await fsp.stat(path.join(root, "a.md"));
    assert.equal(changed.size, stat.size);
    assert.equal(changed.mtime, stat.mtimeMs);
    assert.equal(noteCacheContent("a.md"), null);
    assert.equal(noteCacheContent("b.md"), "bravo\n");
  } finally {
    await closeVault();
    await fsp.rm(root, { recursive: true, force: true });
  }
});

test("add lists the new note and keeps an unmentioned deletion", async () => {
  const root = await openFixture();
  try {
    assert.equal(await readNote("b.md"), "bravo\n");
    const created = await writeRel(root, "d.md", "delta\n");
    await fsp.rm(path.join(root, "nested", "c.md"));

    await applyIndexEvent("add", created);

    assert.ok(rels().includes("d.md"));
    assert.ok(rels().includes("nested/c.md"));
    assert.equal(noteCacheContent("b.md"), "bravo\n");
    const added = listEntries().find((entry) => entry.relPath === "d.md");
    assert.equal(added.isDir, false);
    assert.equal(added.name, "d.md");
  } finally {
    await closeVault();
    await fsp.rm(root, { recursive: true, force: true });
  }
});

test("unlink drops that note and keeps the other note cached", async () => {
  const root = await openFixture();
  try {
    assert.equal(await readNote("a.md"), "alpha\n");
    assert.equal(await readNote("b.md"), "bravo\n");
    const target = path.join(root, "a.md");
    await fsp.rm(target);

    await applyIndexEvent("unlink", target);

    assert.equal(rels().includes("a.md"), false);
    assert.equal(noteCacheContent("a.md"), null);
    assert.equal(noteCacheContent("b.md"), "bravo\n");
    assert.ok(rels().includes("b.md"));
  } finally {
    await closeVault();
    await fsp.rm(root, { recursive: true, force: true });
  }
});

test("unlinkDir drops the folder and the notes inside it", async () => {
  const root = await openFixture();
  try {
    assert.equal(await readNote("nested/c.md"), "charlie\n");
    assert.equal(await readNote("b.md"), "bravo\n");
    const dir = path.join(root, "nested");
    await fsp.rm(dir, { recursive: true });

    await applyIndexEvent("unlinkDir", dir);

    assert.equal(rels().includes("nested"), false);
    assert.equal(rels().includes("nested/c.md"), false);
    assert.equal(noteCacheContent("nested/c.md"), null);
    assert.equal(noteCacheContent("b.md"), "bravo\n");
  } finally {
    await closeVault();
    await fsp.rm(root, { recursive: true, force: true });
  }
});

test("addDir lists the folder and an ignored path stays out", async () => {
  const root = await openFixture();
  try {
    assert.equal(await readNote("b.md"), "bravo\n");
    const extra = path.join(root, "extra");
    await fsp.mkdir(extra);
    const ignored = await writeRel(root, "node_modules/pkg/readme.md", "# Package\n");

    await applyIndexEvent("addDir", extra);
    await applyIndexEvent("add", ignored);

    assert.ok(rels().includes("extra"));
    assert.equal(
      listEntries().find((entry) => entry.relPath === "extra").isDir,
      true,
    );
    assert.equal(rels().some((rel) => rel.includes("node_modules")), false);
    assert.equal(noteCacheContent("b.md"), "bravo\n");
  } finally {
    await closeVault();
    await fsp.rm(root, { recursive: true, force: true });
  }
});

test("a real save notifies the renderer and leaves the other note cached", async () => {
  const root = await openFixture();
  try {
    assert.equal(await readNote("b.md"), "bravo\n");
    sent.length = 0;
    await startWatcher();
    await writeRel(root, "a.md", "saved from the editor\n");

    const started = Date.now();
    while (!sent.includes("fs:changed") && Date.now() - started < 2000) {
      await new Promise((resolve) => setTimeout(resolve, 40));
    }

    assert.ok(sent.includes("fs:changed"));
    const changed = listEntries().find((entry) => entry.relPath === "a.md");
    const stat = await fsp.stat(path.join(root, "a.md"));
    assert.equal(changed.size, stat.size);
    assert.equal(noteCacheContent("b.md"), "bravo\n");
    assert.ok(rels().includes("nested/c.md"));
  } finally {
    await closeVault();
    await fsp.rm(root, { recursive: true, force: true });
  }
});
