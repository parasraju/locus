"use strict";

const assert = require("node:assert/strict");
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

const { replaceLiteral } = require("../electron/replaceVault.cjs");
const {
  applyVaultReplace,
  closeVault,
  previewVaultReplace,
  refreshIndex,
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

test("a literal replace does not treat dots or dollar signs as patterns", () => {
  assert.equal(replaceLiteral("a.b and $1", "a.b", "c"), "c and $1");
  assert.equal(replaceLiteral("cost $1 then $1", "$1", "one"), "cost one then one");
});

test("preview lists notes and writes nothing until confirm", async () => {
  await closeVault();
  userDataDir = await fsp.mkdtemp(path.join(os.tmpdir(), "locus-replace-"));
  const vault = await fsp.mkdtemp(path.join(os.tmpdir(), "locus-replace-vault-"));
  const find = "[[documentation]]";
  const docs = `# Guide\n\nSee ${find} and ${find} again.\n`;
  const other = `# Other\n\nSee ${find} once.\n`;
  const plain = "# Plain\n\nNo link here.\n";
  try {
    const docsPath = await writeRel(vault, "Guide.md", docs);
    const otherPath = await writeRel(vault, "Other.md", other);
    const plainPath = await writeRel(vault, "Plain.md", plain);
    useVault(vault);
    await refreshIndex();

    const hits = await previewVaultReplace(find);
    assert.deepEqual(
      hits.map((hit) => hit.relPath).sort(),
      ["Guide.md", "Other.md"],
    );
    assert.equal(hits.find((hit) => hit.relPath === "Guide.md").count, 2);
    assert.equal(hits.find((hit) => hit.relPath === "Guide.md").title, "Guide");
    assert.match(hits.find((hit) => hit.relPath === "Guide.md").snippet, /\[\[documentation\]\]/);
    assert.equal(await fsp.readFile(docsPath, "utf8"), docs);
    assert.equal(await fsp.readFile(otherPath, "utf8"), other);
    assert.equal(await fsp.readFile(plainPath, "utf8"), plain);

    const written = await applyVaultReplace(find, "#documentation", ["Guide.md"]);
    assert.deepEqual(written.map((file) => file.relPath), ["Guide.md"]);
    assert.equal(await fsp.readFile(docsPath, "utf8"), "# Guide\n\nSee #documentation and #documentation again.\n");
    assert.equal(written[0].content, await fsp.readFile(docsPath, "utf8"));
    assert.equal(await fsp.readFile(otherPath, "utf8"), other);
    assert.equal(await fsp.readFile(plainPath, "utf8"), plain);
  } finally {
    await closeVault();
    await fsp.rm(vault, { recursive: true, force: true });
    await fsp.rm(userDataDir, { recursive: true, force: true });
  }
});
