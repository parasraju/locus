import assert from "node:assert/strict";
import test from "node:test";
import { explorerRowLabel, stripFrontmatter, titleOf, wordCount } from "../src/lib/format.ts";

test("a CRLF note uses its frontmatter title", () => {
  const content = "---\r\ntitle: From Frontmatter\r\n---\r\n\r\n# Heading Title\r\n";
  assert.equal(titleOf(content, "file.md"), "From Frontmatter");
});

test("a quoted CRLF frontmatter title drops the quotes", () => {
  const content = "---\r\ntitle: \"From Frontmatter\"\r\n---\r\n\r\n# Heading Title\r\n";
  assert.equal(titleOf(content, "file.md"), "From Frontmatter");
});

test("an LF note uses its frontmatter title", () => {
  const content = "---\ntitle: From Frontmatter\n---\n\n# Heading Title\n";
  assert.equal(titleOf(content, "file.md"), "From Frontmatter");
});

test("a heading title has no carriage return", () => {
  assert.equal(titleOf("# Heading Title\r\n\r\nBody\r\n", "file.md"), "Heading Title");
  assert.equal(titleOf("# Heading Title\n\nBody\n", "file.md"), "Heading Title");
});

test("a note with no title falls back to the file name", () => {
  assert.equal(titleOf("just words\n", "My File.md"), "My File");
});

test("the explorer and tab label follows the title, and two notes may share it", () => {
  const front = titleOf("---\r\ntitle: Hello\r\n---\r\n\r\n# Other\r\n", "a.md");
  const heading = titleOf("# Hello heading\n\nBody\n", "b.md");
  const plain = titleOf("just words\r\n", "My File.md");
  assert.equal(explorerRowLabel({ isDir: false, name: "a.md", title: front }), "Hello");
  assert.equal(explorerRowLabel({ isDir: false, name: "b.md", title: heading }), "Hello heading");
  assert.equal(explorerRowLabel({ isDir: false, name: "My File.md", title: plain }), "My File");
  assert.equal(explorerRowLabel({ isDir: false, name: "My File.md" }), "My File");
  assert.equal(
    explorerRowLabel({ isDir: false, name: "other.md", title: "Hello" }),
    explorerRowLabel({ isDir: false, name: "a.md", title: "Hello" }),
  );
  assert.equal(explorerRowLabel({ isDir: true, name: "Notes", title: "Ignored" }), "Notes");
});

test("CRLF frontmatter is left out of the note body", () => {
  const lf = "---\ntitle: Secret Title\n---\n\nHello\n";
  const crlf = lf.replace(/\n/g, "\r\n");
  assert.equal(stripFrontmatter(crlf).includes("Secret"), false);
  assert.match(stripFrontmatter(crlf), /Hello/);
  assert.equal(wordCount(crlf), wordCount(lf));
  assert.equal(wordCount(lf), 1);
});
