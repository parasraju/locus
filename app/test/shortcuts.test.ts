import assert from "node:assert/strict";
import test from "node:test";
import { historyKeymap } from "@codemirror/commands";
import { searchKeymap } from "@codemirror/search";
import { editorKeymap } from "../src/lib/editorKeymap.ts";
import { shortcutLabel } from "../src/lib/modKey.ts";
import {
  SHORTCUT_GROUPS,
  SHORTCUTS,
  chordFor,
  matchAppShortcut,
  shortcutGroupLabel,
} from "../src/lib/shortcuts.ts";

test("the shortcuts panel uses Cmd on macOS and Ctrl elsewhere", () => {
  const palette = SHORTCUTS.find((item) => item.id === "palette");
  assert.ok(palette);
  assert.equal(shortcutLabel(chordFor(palette, "mac"), "mac"), "Cmd+P");
  assert.equal(shortcutLabel(chordFor(palette, "windows"), "other"), "Ctrl+P");
  assert.equal(shortcutLabel(chordFor(palette, "linux"), "other"), "Ctrl+P");
  const redo = SHORTCUTS.find((item) => item.id === "redo");
  assert.ok(redo);
  assert.equal(shortcutLabel(chordFor(redo, "mac"), "mac"), "Cmd+Shift+Z");
  assert.equal(shortcutLabel(chordFor(redo, "linux"), "other"), "Ctrl+Shift+Z");
  assert.equal(shortcutLabel(chordFor(redo, "windows"), "other"), "Ctrl+Y");
});

test("every app shortcut is the one the key handler matches", () => {
  const app = SHORTCUTS.filter((item) => item.scope === "app");
  assert.ok(app.length > 0);
  for (const item of app) {
    const match = matchAppShortcut(item.key, Boolean(item.shift));
    assert.equal(match?.id, item.id);
  }
  assert.equal(matchAppShortcut("s", false)?.id, "save");
  assert.equal(matchAppShortcut("s", true)?.id, "toggle-sidebar");
  assert.equal(matchAppShortcut("/", false)?.id, "show-shortcuts");
  assert.equal(matchAppShortcut("f", false), null);
  assert.equal(matchAppShortcut("b", false), null);
});

test("editor shortcuts in the panel are shortcuts the editor keymap installs", () => {
  const keys = new Set<string>();
  for (const binding of [...editorKeymap(), ...historyKeymap, ...searchKeymap]) {
    if (binding.key) keys.add(binding.key);
    if ("mac" in binding && binding.mac) keys.add(binding.mac);
    if ("linux" in binding && binding.linux) keys.add(binding.linux);
  }
  assert.ok(keys.has("Ctrl-b"));
  assert.ok(keys.has("Ctrl-i"));
  assert.ok(keys.has("Mod-z"));
  assert.ok(keys.has("Mod-y"));
  assert.ok(keys.has("Mod-Shift-z"));
  assert.ok(keys.has("Ctrl-Shift-z"));
  assert.ok(keys.has("Mod-f"));
  for (const group of SHORTCUT_GROUPS) {
    assert.equal(typeof shortcutGroupLabel(group), "string");
    assert.ok(SHORTCUTS.some((item) => item.group === group));
  }
});
