import assert from "node:assert/strict";
import test from "node:test";
import { JSDOM } from "jsdom";
import { EditorSelection } from "@codemirror/state";
import { EditorView } from "@codemirror/view";
import { runFormat } from "../src/lib/formatActions.ts";

const dom = new JSDOM("<!DOCTYPE html><html><body></body></html>", { url: "http://localhost/" });
const win = dom.window;
win.requestAnimationFrame = (callback: FrameRequestCallback) =>
  setTimeout(() => callback(Date.now()), 16) as unknown as number;
win.cancelAnimationFrame = (id: number) => clearTimeout(id);
globalThis.window = win as unknown as Window & typeof globalThis;
globalThis.document = win.document;
globalThis.MutationObserver = win.MutationObserver;
globalThis.Node = win.Node;
globalThis.HTMLElement = win.HTMLElement;
globalThis.getComputedStyle = win.getComputedStyle.bind(win);

function editor(doc: string, from = 0, to = doc.length): EditorView {
  return new EditorView({
    parent: document.body,
    doc,
    selection: EditorSelection.range(from, to),
  });
}

test("bold wraps hello and the same command removes the markers", () => {
  const view = editor("hello", 0, 5);
  try {
    assert.equal(runFormat(view, "bold"), true);
    assert.equal(view.state.doc.toString(), "**hello**");
    assert.equal(runFormat(view, "bold"), true);
    assert.equal(view.state.doc.toString(), "hello");
  } finally {
    view.destroy();
  }
});

test("italic wraps with a single star and the same command removes it", () => {
  const view = editor("hello", 0, 5);
  try {
    assert.equal(runFormat(view, "italic"), true);
    assert.equal(view.state.doc.toString(), "*hello*");
    assert.equal(runFormat(view, "italic"), true);
    assert.equal(view.state.doc.toString(), "hello");
  } finally {
    view.destroy();
  }
});

test("heading 1 toggles a leading hash", () => {
  const view = editor("hello", 0, 5);
  try {
    assert.equal(runFormat(view, "h1"), true);
    assert.equal(view.state.doc.toString(), "# hello");
    assert.equal(runFormat(view, "h1"), true);
    assert.equal(view.state.doc.toString(), "hello");
  } finally {
    view.destroy();
  }
});
