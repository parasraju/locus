"use strict";

const assert = require("node:assert/strict");
const fs = require("node:fs");
const fsp = require("node:fs/promises");
const os = require("node:os");
const path = require("node:path");
const test = require("node:test");
const { applyMarkdownImport, planMarkdownImport, resolveInside } = require("../electron/importFolder.cjs");

async function tempDir(name) {
  return fsp.mkdtemp(path.join(os.tmpdir(), `locus-${name}-`));
}

test("import copies markdown into the vault, skips conflicts, and leaves the source unchanged", async () => {
  const source = await tempDir("src");
  const vault = await tempDir("vault");
  await fsp.mkdir(path.join(source, "notes"), { recursive: true });
  await fsp.mkdir(path.join(source, "node_modules"), { recursive: true });
  await fsp.writeFile(path.join(source, "notes", "a.md"), "# A\n", "utf8");
  await fsp.writeFile(path.join(source, "skip.txt"), "not markdown\n", "utf8");
  await fsp.writeFile(path.join(source, "node_modules", "secret.md"), "# Secret\n", "utf8");
  await fsp.writeFile(path.join(source, "c.md"), "# Source C\n", "utf8");
  await fsp.writeFile(path.join(vault, "c.md"), "# Existing C\n", "utf8");
  const sourceBefore = await fsp.readFile(path.join(source, "notes", "a.md"), "utf8");

  const plan = await planMarkdownImport({ sourceRoot: source, vaultRoot: vault });
  assert.equal(plan.copies.length, 1);
  assert.deepEqual(plan.conflicts, ["c.md"]);
  assert.match(plan.message, /1 Markdown file will be copied into/);
  assert.match(plan.message, new RegExp(vault.replace(/[.*+?^${}()|[\]\\]/g, "\\$&")));
  assert.match(plan.message, /1 already there will be skipped: c\.md/);
  assert.equal(fs.existsSync(path.join(vault, "notes", "a.md")), false);

  const result = await applyMarkdownImport(plan);
  assert.equal(result.copied, 1);
  assert.deepEqual(result.skipped, ["c.md"]);
  assert.equal(await fsp.readFile(path.join(vault, "notes", "a.md"), "utf8"), "# A\n");
  assert.equal(await fsp.readFile(path.join(vault, "c.md"), "utf8"), "# Existing C\n");
  assert.equal(await fsp.readFile(path.join(source, "notes", "a.md"), "utf8"), sourceBefore);
  assert.equal(fs.existsSync(path.join(vault, "node_modules", "secret.md")), false);
  assert.equal(fs.existsSync(path.join(vault, "skip.txt")), false);

  const again = await planMarkdownImport({ sourceRoot: source, vaultRoot: vault });
  const second = await applyMarkdownImport(again);
  assert.equal(second.copied, 0);
  assert.equal(await fsp.readFile(path.join(vault, "notes", "a.md"), "utf8"), "# A\n");
});

test("a plan that is not applied leaves the vault unchanged", async () => {
  const source = await tempDir("src");
  const vault = await tempDir("vault");
  await fsp.writeFile(path.join(source, "a.md"), "# A\n", "utf8");
  const plan = await planMarkdownImport({ sourceRoot: source, vaultRoot: vault });
  assert.equal(plan.copies.length, 1);
  assert.equal(fs.existsSync(path.join(vault, "a.md")), false);
});

test("a destination outside the vault is refused", () => {
  const root = path.resolve("/tmp/locus-vault");
  assert.throws(() => resolveInside(root, "../outside.md"), /escapes vault root/);
  assert.throws(() => resolveInside(root, "notes/../../outside.md"), /escapes vault root/);
  const inside = resolveInside(root, "notes/a.md");
  assert.equal(inside.startsWith(root + path.sep), true);
});
