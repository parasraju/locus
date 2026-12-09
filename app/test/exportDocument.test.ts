import assert from "node:assert/strict";
import fs from "node:fs";
import test from "node:test";
import { exportStyles, noteExportDocument, EXPORT_PROSE_CSS } from "../src/lib/exportDocument.ts";
import { writeChosenFile } from "../electron/exportFile.cjs";

const note = [
  "# Guide",
  "",
  "See [[Welcome]].",
  "",
  "> [!note] Remember",
  "> Keep it local.",
  "",
  "$E = mc^2$",
  "",
  "- [ ] ship it",
  "",
  "```mermaid",
  "graph TD",
  "  A-->B",
  "```",
  "",
].join("\n");

test("an exported note is one HTML file with the reading-view pieces and inlined CSS", async () => {
  const katexCss = fs.readFileSync(new URL("../node_modules/katex/dist/katex.min.css", import.meta.url), "utf8");
  const css = exportStyles(katexCss);
  const started = performance.now();
  const html = await noteExportDocument({
    markdown: note,
    title: "Guide",
    css,
    renderDiagram: async () => "<svg><title>A to B</title></svg>",
  });
  const elapsed = performance.now() - started;
  assert.ok(elapsed < 1000, `export took ${elapsed}ms`);
  assert.match(html, /<!DOCTYPE html>/);
  assert.match(html, /<style>/);
  assert.match(html, /class="locus-wikilink"/);
  assert.match(html, /class="locus-callout locus-callout-note"/);
  assert.match(html, /class="katex"/);
  assert.match(html, /type="checkbox"/);
  assert.match(html, /class="locus-mermaid"/);
  assert.match(html, /<svg><title>A to B<\/title><\/svg>/);
  assert.match(html, /\.locus-callout/);
  assert.match(html, /\.katex/);
  assert.doesNotMatch(html, /<link[^>]+stylesheet/i);
  assert.doesNotMatch(html, /fonts\.googleapis|fonts\.gstatic/);
  assert.equal(note.includes("[[Welcome]]"), true);
  assert.match(EXPORT_PROSE_CSS, /\.locus-wikilink/);
});

test("canceling the save dialog writes nothing", async () => {
  let writes = 0;
  const result = await writeChosenFile({
    showSaveDialog: async () => ({ canceled: true, filePath: "" }),
    writeFile: async () => {
      writes += 1;
    },
    defaultPath: "Guide.html",
    contents: "<html></html>",
    filters: [{ name: "HTML", extensions: ["html"] }],
  });
  assert.deepEqual(result, { written: false });
  assert.equal(writes, 0);
});

test("confirming the save dialog writes the HTML and not the Markdown source", async () => {
  const written: { filePath: string; contents: string }[] = [];
  const html = await noteExportDocument({ markdown: note, title: "Guide", css: EXPORT_PROSE_CSS });
  const result = await writeChosenFile({
    showSaveDialog: async () => ({ canceled: false, filePath: "/tmp/Guide.html" }),
    writeFile: async (filePath: string, contents: string) => {
      written.push({ filePath, contents });
    },
    defaultPath: "Guide.html",
    contents: html,
    filters: [{ name: "HTML", extensions: ["html"] }],
  });
  assert.equal(result.written, true);
  assert.equal(written.length, 1);
  assert.equal(written[0].filePath, "/tmp/Guide.html");
  assert.match(written[0].contents, /<!DOCTYPE html>/);
  assert.doesNotMatch(written[0].contents, /\[\[Welcome\]\]/);
});
