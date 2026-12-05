import type { KeyBinding } from "@codemirror/view";
import { closeBracketsKeymap, completionKeymap } from "@codemirror/autocomplete";
import { defaultKeymap, historyKeymap } from "@codemirror/commands";
import { searchKeymap } from "@codemirror/search";
import { runFormat } from "./formatActions.ts";

// CodeMirror copies emacs motions onto the mac key only: Ctrl-E, Ctrl-N,
// Ctrl-O, and Ctrl-P. Those bindings do not stop the event, so the motion
// and the Locus command both run. Ctrl-B is the emacs character-left motion
// on macOS and the bold shortcut everywhere else.
const MAC_LOCUS_CHORDS = new Set(["ctrl-b", "ctrl-e", "ctrl-n", "ctrl-o", "ctrl-p"]);

export function withoutMacLocusChords<T extends { mac?: string }>(bindings: readonly T[]): T[] {
  return bindings.filter((binding) => {
    const mac = binding.mac?.toLowerCase();
    return !mac || !MAC_LOCUS_CHORDS.has(mac);
  });
}

export function editorKeymap(): readonly KeyBinding[] {
  return [
    { key: "Ctrl-b", run: (view) => runFormat(view, "bold"), preventDefault: true },
    { key: "Ctrl-i", run: (view) => runFormat(view, "italic"), preventDefault: true },
    ...closeBracketsKeymap,
    ...withoutMacLocusChords(defaultKeymap),
    ...searchKeymap,
    ...historyKeymap,
    ...completionKeymap,
  ];
}
