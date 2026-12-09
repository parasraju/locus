"use strict";

const assert = require("node:assert/strict");
const test = require("node:test");
const { applySavedHeadings, singleHeadingRename } = require("../electron/headingLinks.cjs");

test("saving a renamed heading rewrites links and keeps aliases", async () => {
  const writes = [];
  const notes = new Map([
    ["Guide.md", "## Install\n\nSteps.\n"],
    ["Other.md", "See [[Guide#Install]] and [[Guide#Install|setup]] and [[Guide#Keep]].\n"],
    ["notes/Guide.md", "Nested [[Guide#Install]] should stay if this file is not the saved note.\n"],
  ]);
  const count = await applySavedHeadings({
    relPath: "Guide.md",
    previous: notes.get("Guide.md"),
    next: "## Setup\n\nSteps.\n",
    entries: [
      { relPath: "Guide.md", name: "Guide.md", isDir: false },
      { relPath: "Other.md", name: "Other.md", isDir: false },
      { relPath: "notes/Guide.md", name: "Guide.md", isDir: false },
    ],
    readNote: async (relPath) => notes.get(relPath) ?? null,
    writeNote: async (relPath, content) => {
      writes.push({ relPath, content });
      notes.set(relPath, content);
    },
  });
  assert.equal(count, 2);
  assert.match(notes.get("Other.md"), /\[\[Guide#Setup\]\]/);
  assert.match(notes.get("Other.md"), /\[\[Guide#Setup\|setup\]\]/);
  assert.match(notes.get("Other.md"), /\[\[Guide#Keep\]\]/);
  assert.equal(writes.some((write) => write.relPath === "Guide.md"), false);
});

test("a save that only edits a paragraph rewrites no links", async () => {
  const rename = singleHeadingRename("## Install\n\nOld.\n", "## Install\n\nNew.\n");
  assert.equal(rename, null);
  let writes = 0;
  const count = await applySavedHeadings({
    relPath: "Guide.md",
    previous: "## Install\n\nOld.\n",
    next: "## Install\n\nNew.\n",
    entries: [{ relPath: "Other.md", name: "Other.md", isDir: false }],
    readNote: async () => "[[Guide#Install]]\n",
    writeNote: async () => {
      writes += 1;
    },
  });
  assert.equal(count, 0);
  assert.equal(writes, 0);
});

test("a heading inside a code fence does not count as a rename", () => {
  const before = "## Install\n\n```\n## Hidden\n```\n";
  const after = "## Install\n\n```\n## Secret\n```\n";
  assert.equal(singleHeadingRename(before, after), null);
});
