import assert from "node:assert/strict";
import test from "node:test";
import type { NoteFile } from "../src/lib/resolveNote.ts";
import { createNoteOffer, folderRevealPaths, noteRelForTitle, resolveWikilink, wikilinkClassName } from "../src/lib/wikilinkOpen.ts";

const files: NoteFile[] = [
  { relPath: "Welcome.md", name: "Welcome.md", isDir: false },
  { relPath: "Meetings", name: "Meetings", isDir: true },
  { relPath: "Meetings.md", name: "Meetings.md", isDir: false },
  { relPath: "notes/Archive", name: "Archive", isDir: true },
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

test("a folder link expands that folder when no note has the name", () => {
  const archive = resolveWikilink(files, "Archive");
  assert.deepEqual(archive, { kind: "folder", relPath: "notes/Archive" });
  assert.deepEqual(folderRevealPaths("notes/Archive"), ["notes", "notes/Archive"]);
});

test("a note wins when a folder has the same name", () => {
  const meetings = resolveWikilink(files, "Meetings");
  assert.equal(meetings.kind, "note");
  if (meetings.kind !== "note") return;
  assert.equal(meetings.relPath, "Meetings.md");
});

test("a target that is neither a note nor a folder creates nothing", () => {
  const plans = resolveWikilink(
    files.filter((file) => file.name !== "Meetings" && file.name !== "Meetings.md"),
    "Meetings",
  );
  assert.equal(plans.kind, "create");
  if (plans.kind !== "create") return;
  assert.equal(plans.relPath, "Meetings.md");
});

test("the create offer names the missing note", () => {
  const offer = createNoteOffer("Missing");
  assert.equal(offer.title, "Create note");
  assert.equal(offer.body, 'No note named "Missing". Create it in this vault?');
  assert.equal(offer.submitLabel, "Create note");
});
