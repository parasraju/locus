import assert from "node:assert/strict";
import test from "node:test";
import { extractTags } from "../src/lib/tags.ts";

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

test("frontmatter tags accept a list, a comma string, or one string", () => {
  assert.deepEqual(extractTags("---\ntags:\n  - alpha\n  - beta\n---\n"), ["alpha", "beta"]);
  assert.deepEqual(extractTags("---\ntags: one, two\n---\n"), ["one", "two"]);
  assert.deepEqual(extractTags("---\ntags: solo\n---\n#solo\n"), ["solo"]);
});
