import assert from "node:assert/strict";
import test from "node:test";
import type { NoteFile } from "../src/lib/resolveNote.ts";
import { createNoteOffer, noteRelForTitle, resolveWikilink, wikilinkClassName } from "../src/lib/wikilinkOpen.ts";

const files: NoteFile[] = [
  { relPath: "Welcome.md", name: "Welcome.md", isDir: false },
];

test("an existing note opens and a missing title offers a vault note", () => {
  const welcome = resolveWikilink(files, "Welcome");
  assert.equal(welcome.kind, "note");
  if (welcome.kind !== "note") return;
  assert.equal(welcome.relPath, "Welcome.md");

  const missing = resolveWikilink(files, "Missing");
  assert.equal(missing.kind, "create");
  if (missing.kind !== "create") return;
  assert.equal(missing.relPath, "Missing.md");
  assert.equal(missing.name, "Missing");
  assert.equal(noteRelForTitle("../Outside"), null);
  assert.equal(noteRelForTitle("/etc/passwd"), null);
  assert.equal(missing.relPath.includes(".."), false);
});

test("a heading on a missing link still names the note file", () => {
  const missing = resolveWikilink(files, "Missing#Intro");
  assert.deepEqual(missing, { kind: "create", relPath: "Missing.md", name: "Missing" });
});

test("a missing wikilink stays visually distinct and an existing note does not", () => {
  assert.match(wikilinkClassName(files, "Missing"), /locus-wikilink-missing/);
  assert.doesNotMatch(wikilinkClassName(files, "Welcome"), /locus-wikilink-missing/);
});

test("the create offer names the missing note", () => {
  const offer = createNoteOffer("Missing");
  assert.equal(offer.title, "Create note");
  assert.equal(offer.body, 'No note named "Missing". Create it in this vault?');
  assert.equal(offer.submitLabel, "Create note");
});
