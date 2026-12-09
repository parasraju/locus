import assert from "node:assert/strict";
import test from "node:test";
import { noteExportDocument, EXPORT_PROSE_CSS } from "../src/lib/exportDocument.ts";
import { writePdfFile } from "../electron/exportFile.cjs";

const note = "# Guide\n\nSee [[Welcome]].\n\n> [!note] Remember\n> Keep it local.\n\n- [ ] ship it\n";

test("canceling the PDF dialog writes nothing and does not print", async () => {
  let prints = 0;
  let writes = 0;
  const result = await writePdfFile({
    showSaveDialog: async () => ({ canceled: true, filePath: "" }),
    printHtml: async () => {
      prints += 1;
      return Buffer.from("%PDF");
    },
    writeFile: async () => {
      writes += 1;
    },
    defaultPath: "Guide.pdf",
    html: "<html></html>",
  });
  assert.deepEqual(result, { written: false });
  assert.equal(prints, 0);
  assert.equal(writes, 0);
});

test("PDF export prints the same HTML document and leaves the Markdown unchanged", async () => {
  const started = performance.now();
  const html = await noteExportDocument({ markdown: note, title: "Guide", css: EXPORT_PROSE_CSS });
  let printed = "";
  let written: { filePath: string; data: Buffer } | null = null;
  const result = await writePdfFile({
    showSaveDialog: async () => ({ canceled: false, filePath: "/tmp/Guide.pdf" }),
    printHtml: async (document: string) => {
      printed = document;
      return Buffer.from("%PDF-1.4\n");
    },
    writeFile: async (filePath: string, data: Buffer) => {
      written = { filePath, data };
    },
    defaultPath: "Guide.pdf",
    html,
  });
  const elapsed = performance.now() - started;
  assert.ok(elapsed < 3000, `pdf export prep took ${elapsed}ms`);
  assert.equal(result.written, true);
  assert.equal(printed, html);
  assert.match(printed, /locus-wikilink/);
  assert.match(printed, /locus-callout/);
  assert.match(printed, /type="checkbox"/);
  assert.equal(written?.filePath, "/tmp/Guide.pdf");
  assert.equal(written?.data.toString("utf8").startsWith("%PDF"), true);
  assert.equal(note.startsWith("# Guide"), true);
});
