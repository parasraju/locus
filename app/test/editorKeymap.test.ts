import assert from "node:assert/strict";
import test from "node:test";
import {
  cursorCharLeft,
  cursorLineDown,
  cursorLineEnd,
  cursorLineUp,
  defaultKeymap,
  splitLine,
} from "@codemirror/commands";
import { editorKeymap } from "../src/lib/editorKeymap.ts";

const macMotions = new Map([
  ["Ctrl-b", cursorCharLeft],
  ["Ctrl-e", cursorLineEnd],
  ["Ctrl-n", cursorLineDown],
  ["Ctrl-o", splitLine],
  ["Ctrl-p", cursorLineUp],
]);

test("mac emacs motions are not bound to Locus shortcuts", () => {
  const used = editorKeymap();
  for (const [chord, run] of macMotions) {
    const stock = defaultKeymap.find((binding) => binding.mac === chord);
    assert.equal(stock?.run, run, chord);
    assert.equal(
      used.some((binding) => binding.mac === chord),
      false,
      chord,
    );
  }
  assert.equal(used.some((binding) => binding.key === "Ctrl-b"), true);
  assert.equal(used.some((binding) => binding.key === "Ctrl-i"), true);
  assert.equal(used.some((binding) => binding.key === "ArrowDown"), true);
  assert.equal(used.some((binding) => binding.mac === "Ctrl-ArrowUp"), true);
});
