import assert from "node:assert/strict";
import { createRequire } from "node:module";
import { mkdtemp, readFile, rm, writeFile } from "node:fs/promises";
import { tmpdir } from "node:os";
import path from "node:path";
import test from "node:test";
import { findNote } from "../src/lib/resolveNote.ts";

const require = createRequire(import.meta.url);
const { writeSampleVault } = require("../electron/sampleVault.cjs") as {
  writeSampleVault: (dir: string, today?: string) => Promise<{ relPath: string; content: string }[]>;
};

function linkTargets(content: string): string[] {
  const targets: string[] = [];
  const pattern = /\[\[([^\]|#]+)(?:[|#][^\]]*)?\]\]/g;
  let match: RegExpExecArray | null;
  while ((match = pattern.exec(content))) {
    const target = match[1]?.trim();
    if (target) targets.push(target);
  }
  return targets;
}

test("sample notes copy into the chosen folder and every wikilink resolves", async () => {
  const root = await mkdtemp(path.join(tmpdir(), "locus-sample-"));
  try {
    const notes = await writeSampleVault(root, "2026-12-08");
    const files = notes.map((note) => ({
      relPath: note.relPath,
      name: note.relPath.split("/").pop() ?? note.relPath,
      isDir: false,
    }));
    assert.ok(notes.some((note) => note.content.includes("[!tip]")));
    assert.ok(notes.some((note) => note.content.includes("- [ ]")));
    assert.ok(notes.some((note) => note.relPath === "2026-12-08.md"));
    for (const note of notes) {
      const onDisk = await readFile(path.join(root, note.relPath), "utf8");
      assert.equal(onDisk, note.content);
      for (const target of linkTargets(note.content)) {
        assert.ok(findNote(files, target), `${target} in ${note.relPath}`);
      }
    }
    await writeFile(path.join(root, "Welcome.md"), "kept\n", "utf8");
    await writeSampleVault(root, "2026-12-08");
    assert.equal(await readFile(path.join(root, "Welcome.md"), "utf8"), "kept\n");
  } finally {
    await rm(root, { recursive: true, force: true });
  }
});
