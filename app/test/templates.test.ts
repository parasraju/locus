import assert from "node:assert/strict";
import test from "node:test";
import {
  TEMPLATES_MISSING,
  listTemplates,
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
