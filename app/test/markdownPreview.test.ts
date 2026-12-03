import assert from "node:assert/strict";
import test from "node:test";
import React from "react";
import { renderToStaticMarkup } from "react-dom/server";
import ReactMarkdown from "react-markdown";
import katex from "katex";
import {
  createBlockCache,
  previewRehypePlugins,
  previewRemarkPlugins,
  renderMarkdownBlocks,
} from "../src/lib/markdownBlocks.ts";
import type { BlockScope } from "../src/lib/markdownBlocks.ts";
import { noteUrlTransform } from "../src/lib/urlTransform.ts";

const scope: BlockScope = { dark: false, files: undefined };

function tight(html: string): string {
  return html.replace(/>\s+</g, "><");
}

function markup(source: string, taskStart: number): string {
  return renderToStaticMarkup(
    React.createElement(ReactMarkdown, {
      remarkPlugins: previewRemarkPlugins,
      rehypePlugins: previewRehypePlugins(taskStart),
      urlTransform: noteUrlTransform,
      children: source,
    }),
  );
}

const note = [
  "Intro paragraph.",
  "",
  "$x^{2}$",
  "",
  "```mermaid",
  "graph TD",
  "  A-->B",
  "```",
  "",
  "Tail paragraph.",
  "",
].join("\n");

test("editing text outside math and diagrams does not render those blocks again", () => {
  const original = katex.renderToString;
  const tex: string[] = [];
  katex.renderToString = (expression, options) => {
    tex.push(expression);
    return original(expression, options);
  };
  try {
    const cache = createBlockCache<string>();
    const rendered: string[] = [];
    const render = (block: { source: string; taskStart: number }) => {
      rendered.push(block.source);
      return markup(block.source, block.taskStart);
    };
    const first = renderMarkdownBlocks(cache, note, scope, render);
    const math = first.find((block) => block.source.includes("$"));
    const diagram = first.find((block) => block.source.includes("mermaid"));
    assert.ok(math);
    assert.ok(diagram);
    assert.match(math.value, /katex/);
    assert.match(diagram.value, /language-mermaid/);
    assert.ok(tex.some((expression) => expression.includes("x^{2}")));
    const katexAfterFirst = tex.length;
    const renderedAfterFirst = rendered.length;
    assert.ok(renderedAfterFirst > 1);

    rendered.length = 0;
    const edited = renderMarkdownBlocks(cache, note.replace("Tail paragraph.", "Tail paragraph!"), scope, render);
    assert.deepEqual(rendered, ["Tail paragraph!"]);
    assert.equal(tex.length, katexAfterFirst);
    const mathAfter = edited.find((block) => block.source.includes("$"));
    const diagramAfter = edited.find((block) => block.source.includes("mermaid"));
    assert.equal(mathAfter?.value, math.value);
    assert.equal(diagramAfter?.value, diagram.value);
    assert.match(edited.map((block) => block.value).join(""), /Tail paragraph!/);

    rendered.length = 0;
    renderMarkdownBlocks(cache, note.replace("Tail paragraph.", "Tail paragraph!"), scope, render);
    assert.deepEqual(rendered, []);
    assert.equal(tex.length, katexAfterFirst);
  } finally {
    katex.renderToString = original;
  }
});

test("editing a math block renders that math again", () => {
  const original = katex.renderToString;
  const tex: string[] = [];
  katex.renderToString = (expression, options) => {
    tex.push(expression);
    return original(expression, options);
  };
  try {
    const cache = createBlockCache<string>();
    const render = (block: { source: string; taskStart: number }) => markup(block.source, block.taskStart);
    renderMarkdownBlocks(cache, note, scope, render);
    tex.length = 0;
    const edited = renderMarkdownBlocks(cache, note.replace("$x^{2}$", "$y^{3}$"), scope, render);
    assert.ok(tex.some((expression) => expression.includes("y^{3}")));
    assert.match(edited.map((block) => block.value).join(""), /katex/);
    assert.match(edited.map((block) => block.value).join(""), /language-mermaid/);
  } finally {
    katex.renderToString = original;
  }
});

test("editing a diagram block renders that diagram again", () => {
  const cache = createBlockCache<string>();
  const rendered: string[] = [];
  const render = (block: { source: string; taskStart: number }) => {
    rendered.push(block.source);
    return markup(block.source, block.taskStart);
  };
  renderMarkdownBlocks(cache, note, scope, render);
  rendered.length = 0;
  const next = note.replace("A-->B", "A-->C");
  const edited = renderMarkdownBlocks(cache, next, scope, render);
  assert.equal(rendered.length, 1);
  assert.match(rendered[0], /A-->C/);
  assert.equal(rendered[0].includes("$"), false);
  assert.match(edited.map((block) => block.value).join(""), /A--&gt;C/);
  assert.match(edited.map((block) => block.value).join(""), /katex/);
});

test("split blocks match one render of the note", () => {
  const source = [
    "# Heading",
    "",
    "A paragraph with [[Wiki]] and $a^2$.",
    "",
    "> [!note] See [[Wiki]]",
    "> Body of the callout.",
    "",
    "- [ ] first task",
    "",
    "Between the lists.",
    "",
    "- [x] second task",
    "",
    "| col | other |",
    "| --- | --- |",
    "| 1 | 2 |",
    "",
    "```mermaid",
    "graph TD",
    "  A-->B",
    "```",
    "",
    "$$",
    "b_{1}",
    "$$",
    "",
  ].join("\n");
  const cache = createBlockCache<string>();
  const blocks = renderMarkdownBlocks(cache, source, scope, (block) => markup(block.source, block.taskStart));
  assert.ok(blocks.length > 1);
  const split = tight(blocks.map((block) => block.value).join(""));
  const full = tight(markup(source, 0));
  assert.equal(split, full);
  assert.match(split, /data-task-index="0"/);
  assert.match(split, /data-task-index="1"/);
  assert.match(split, /locus:\/\/Wiki/);
  assert.match(split, /locus-callout/);
  assert.match(split, /katex/);
});

function blockSources(content: string, cache = createBlockCache<string>()): string[] {
  return renderMarkdownBlocks(cache, content, scope, (block) => block.source).map((block) => block.source);
}

test("edits keep the same blocks as parsing the note from scratch", () => {
  const versions = [
    "Hello\n",
    "Hello\n----\n",
    "Hello\n----\n\nAfter the heading.\n",
    "Hello\n----\n\nAfter the heading.\n\n$x^2$\n",
    "Hello\n----\n\nAfter the edit.\n\n$x^2$\n",
    "Hello\n----\n\nAfter the edit.\n\n$x^2$\n\n```mermaid\ngraph TD\n  A-->B\n```\n",
    "Hello\n----\n\nAfter the edit.\n\n$x^2$\n\n```mermaid\ngraph TD\n  A-->C\n```\n",
    "- item\ntext\n",
    "- item\n  text\n",
    "a\n\nb\n",
    "a\nb\n",
    "Start\n\n- [ ] one\n\nMiddle\n\n- [ ] two\n",
    "Start!\n\n- [ ] one\n\nMiddle\n\n- [ ] two\n",
    "# Big\n\n## Section\nLine\n\n```mermaid\ngraph TD\n  A-->B\n```\n",
    "# Big\n\n## Section\nLine\n\n```mermaid\ngraph TD\n  A-->B\n```\nMARK\n",
    "| a |\n| --- |\n| 1 |\n",
    "| a |\n| --- |\n| 1 |\n| 2 |\n",
    "> quote\n",
    "> quote\n> more\n",
  ];
  const cache = createBlockCache<string>();
  for (const version of versions) {
    assert.deepEqual(blockSources(version, cache), blockSources(version));
  }
});

test("a reference link still resolves when the note is previewed in blocks", () => {
  const source = "See [the note][id].\n\n[id]: https://example.com/note\n";
  const cache = createBlockCache<string>();
  const html = renderMarkdownBlocks(cache, source, scope, (block) => markup(block.source, block.taskStart))
    .map((block) => block.value)
    .join("");
  assert.match(html, /https:\/\/example.com\/note/);
});
