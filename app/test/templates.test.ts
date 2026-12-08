import assert from "node:assert/strict";
import test from "node:test";
import {
  TEMPLATES_MISSING,
  listTemplates,
  noteAlreadyExists,
  noteRelFromName,
  noteTitleFromRel,
  renderTemplate,
  templatesFolderExists,
} from "../src/lib/templates.ts";

test("{{date}} and {{title}} fill from the note name and the clock", () => {
  const now = new Date(2026, 11, 8, 9, 30);
  const out = renderTemplate("# {{title}} {{date}}", { title: "Standup", now });
  assert.equal(out, "# Standup 2026-12-08");
});

test("the note title is the file name without the markdown extension", () => {
  assert.equal(noteTitleFromRel("Meetings/Standup.md"), "Standup");
});

test("a missing Templates folder is reported with setup guidance", () => {
  assert.equal(templatesFolderExists([{ relPath: "Notes.md", isDir: false }]), false);
  assert.match(TEMPLATES_MISSING, /Templates/);
  assert.match(TEMPLATES_MISSING, /Markdown/);
});

test("time, formatted dates, relative dates, folder, and note resolve once", () => {
  const now = new Date(2026, 11, 8, 9, 5, 7);
  const source = [
    "{{time}}",
    "{{date:YYYY-MM-DD}}",
    "{{date:+1d}}",
    "{{date:-1d}}",
    "{{date:-3w}}",
    "{{folder}}",
    "{{note}}",
    "{{unknown}}",
    "{{title}}",
  ].join("\r\n");
  const out = renderTemplate(source, {
    title: "{{date}}",
    note: "Standup",
    folder: "Meetings",
    now,
  });
  assert.equal(
    out,
    ["09:05", "2026-12-08", "2026-12-09", "2026-12-07", "2026-11-17", "Meetings", "Standup", "{{unknown}}", "{{date}}"].join(
      "\r\n",
    ),
  );
});

test("an invalid date format falls back to YYYY-MM-DD", () => {
  const now = new Date(2026, 11, 8, 9, 5);
  assert.equal(renderTemplate("{{date:nope}}", { title: "Standup", now }), "2026-12-08");
});

test("a new note from a template keeps the name and stays inside the vault", () => {
  assert.equal(noteRelFromName("Standup"), "Standup.md");
  assert.equal(noteRelFromName("Meetings/Standup.md"), "Meetings/Standup.md");
  assert.equal(noteAlreadyExists([{ relPath: "Standup.md" }], "Standup.md"), true);
  assert.equal(noteAlreadyExists([{ relPath: "Standup.md" }], "Other.md"), false);
  assert.throws(() => noteRelFromName("../secret"), /Invalid name/);
  assert.throws(() => noteRelFromName("a/../b"), /Invalid name/);
});

test("template choices are the markdown files inside Templates", () => {
  const listed = listTemplates([
    { relPath: "Templates", isDir: true },
    { relPath: "Templates/Meeting.md", isDir: false },
    { relPath: "Templates/skip.txt", isDir: false },
    { relPath: "Notes/Meeting.md", isDir: false },
    { relPath: "Templates/nested/Agenda.md", isDir: false },
  ]);
  assert.deepEqual(
    listed.map((item) => item.id),
    ["Templates/nested/Agenda.md", "Templates/Meeting.md"],
  );
  assert.equal(templatesFolderExists([{ relPath: "Templates", isDir: true }]), true);
});
