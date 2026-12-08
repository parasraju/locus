import assert from "node:assert/strict";
import test from "node:test";
import { buildTagTree, extractTags, nextSelectedTag, notesWithTag, visibleRelPathsForTag } from "../src/lib/tags.ts";

test("tags in prose are collected once", () => {
  const content = "See #project and #project again, plus #project/sub.\n";
  assert.deepEqual(extractTags(content), ["project", "project/sub"]);
});

test("tags inside fenced or inline code are not tags", () => {
  const content = "```js\n#hidden\n```\n\nSee `#also-hidden` and #shown.\n";
  assert.deepEqual(extractTags(content), ["shown"]);
});

test("a note with no tags has none", () => {
  assert.deepEqual(extractTags("# A heading\n\nJust prose.\n"), []);
});

test("a heading can still contain a tag, and a URL hash is not a tag", () => {
  const content = "# Title #kept\n\nSee https://example.com/docs#section and #idea.\n";
  assert.deepEqual(extractTags(content), ["kept", "idea"]);
});

test("frontmatter tags merge with inline tags, including a CRLF note", () => {
  const content = [
    "---",
    "tags: [work, idea]",
    "---",
    "# Title",
    "",
    "See #idea and #parent/child.",
    "",
    "```",
    "#notatag",
    "```",
    "",
    "`#hidden`",
    "",
    "https://example.com/page#section",
    "",
  ].join("\r\n");
  assert.deepEqual(extractTags(content), ["work", "idea", "parent/child"]);
});

test("the sidebar nests tags by slash and counts notes, skipping code fences", () => {
  const notes = [
    { relPath: "a.md", content: "See #work\n" },
    { relPath: "Journal/b.md", content: "See #work/meeting\n" },
    { relPath: "c.md", content: "---\ntags: [work]\n---\n" },
    { relPath: "d.md", content: "```\n#secret\n```\n" },
  ];
  const tree = buildTagTree(notes);
  assert.equal(tree.length, 1);
  assert.equal(tree[0].path, "work");
  assert.equal(tree[0].count, 2);
  assert.equal(tree[0].children[0].path, "work/meeting");
  assert.equal(tree[0].children[0].count, 1);
  assert.deepEqual(notesWithTag(notes, "work"), ["a.md", "c.md"]);
  assert.deepEqual(notesWithTag(notes, "work/meeting"), ["Journal/b.md"]);
  const all = ["Journal", "Journal/b.md", "Other.md", "a.md", "c.md", "d.md"];
  assert.deepEqual(visibleRelPathsForTag(all, null), all);
  assert.deepEqual(visibleRelPathsForTag(all, notesWithTag(notes, "work")), ["a.md", "c.md"]);
  assert.deepEqual(visibleRelPathsForTag(all, notesWithTag(notes, "work/meeting")), [
    "Journal",
    "Journal/b.md",
  ]);
  assert.equal(nextSelectedTag(null, "work"), "work");
  assert.equal(nextSelectedTag("work", "work"), null);
});

test("frontmatter tags accept a list, a comma string, or one string", () => {
  assert.deepEqual(extractTags("---\ntags:\n  - alpha\n  - beta\n---\n"), ["alpha", "beta"]);
  assert.deepEqual(extractTags("---\ntags: one, two\n---\n"), ["one", "two"]);
  assert.deepEqual(extractTags("---\ntags: solo\n---\n#solo\n"), ["solo"]);
});
