import assert from "node:assert/strict";
import test from "node:test";
import { headingOffset } from "../src/lib/headingAnchor.ts";

test("a heading anchor points at that heading, not the top of the note", () => {
  const lines = ["# Target", ""];
  for (let i = 0; i < 80; i++) lines.push(`Filler line ${i}.`);
  lines.push("", "## Section", "", "Body.");
  const text = lines.join("\n");
  const offset = headingOffset(text, "Section");
  assert.equal(typeof offset, "number");
  assert.ok((offset ?? 0) > 0);
  assert.equal(text.slice(offset ?? 0, (offset ?? 0) + "## Section".length), "## Section");
  assert.equal(headingOffset(text, "Missing"), null);
});
