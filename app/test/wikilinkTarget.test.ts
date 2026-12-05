import assert from "node:assert/strict";
import test from "node:test";
import { wikilinkHrefTarget } from "../src/lib/wikilinkTarget.ts";

test("a heading wikilink keeps the anchor", () => {
  assert.equal(wikilinkHrefTarget("locus://Target#Section"), "Target#Section");
  assert.equal(wikilinkHrefTarget("locus://Folder%2FPage#My%20Heading"), "Folder/Page#My Heading");
  assert.equal(wikilinkHrefTarget("locus://Other"), "Other");
});
