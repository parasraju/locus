import { useEffect, useImperativeHandle, useRef } from "react";
import type { Ref } from "react";
import {
  EditorView,
  keymap,
  lineNumbers,
  drawSelection,
  dropCursor,
} from "@codemirror/view";
import { EditorState, Compartment } from "@codemirror/state";
import {
  defaultKeymap,
  history,
  historyKeymap,
  indentWithTab,
} from "@codemirror/commands";
import { markdown } from "@codemirror/lang-markdown";
import {
  HighlightStyle,
  bracketMatching,
  syntaxHighlighting,
} from "@codemirror/language";
import { tags } from "@lezer/highlight";
import {
  autocompletion,
  closeBrackets,
  closeBracketsKeymap,
  completionKeymap,
} from "@codemirror/autocomplete";
import { highlightSelectionMatches, searchKeymap } from "@codemirror/search";
import type { FlatEntry, EditorMode } from "../types";
import { MarkdownView } from "../lib/markdown";
import { runFormat, type ToolbarFormat } from "../lib/formatActions";
import { findNote } from "../lib/resolveNote";
import { wikilinkCompletion } from "../lib/wikilinkComplete";

const locusHighlight = HighlightStyle.define([
  { tag: tags.heading1, class: "locus-h1" },
  { tag: tags.heading2, class: "locus-h2" },
  { tag: tags.heading3, class: "locus-h3" },
  { tag: tags.heading4, class: "locus-h4" },
  { tag: tags.heading5, class: "locus-h5" },
  { tag: tags.heading6, class: "locus-h6" },
  { tag: tags.processingInstruction, class: "locus-mark" },
  { tag: tags.contentSeparator, class: "locus-mark" },
  { tag: tags.strong, class: "locus-strong" },
  { tag: tags.emphasis, class: "locus-em" },
  { tag: tags.strikethrough, class: "locus-strike" },
  { tag: [tags.link, tags.url], class: "locus-link" },
  { tag: tags.monospace, class: "locus-code" },
  { tag: tags.quote, class: "locus-quote" },
  { tag: [tags.meta, tags.comment], class: "locus-meta" },
]);

const locusEditorChrome = [
  syntaxHighlighting(locusHighlight),
  EditorView.lineWrapping,
  EditorView.theme({
    "&": { backgroundColor: "transparent", color: "var(--color-locus-ink)" },
    ".cm-content": { caretColor: "var(--color-locus-accent)" },
    ".cm-cursor, .cm-dropCursor": { borderLeftColor: "var(--color-locus-accent)" },
    ".cm-gutters": {
      backgroundColor: "transparent",
      border: "none",
      color: "var(--color-locus-ink-muted)",
    },
    ".cm-activeLineGutter": { backgroundColor: "transparent" },
  }),
];

export interface EditorPaneHandle {
  scrollToOffset: (offset: number) => void;
  saveNow: () => void;
  flush: () => void;
  format: (kind: ToolbarFormat) => void;
  focus: () => void;
}

interface EditorPaneProps {
  relPath: string;
  content: string;
  mode: EditorMode;
  files: FlatEntry[];
  dark: boolean;
  onChange: (relPath: string, content: string) => void;
  onOpenNote: (target: string) => void;
  onTaskToggle: (offset: number, checked: boolean) => void;
  onRequestSave: () => void;
  innerRef?: Ref<EditorPaneHandle>;
}

function wikilinkCompletions(files: FlatEntry[]) {
  return (context: { matchBefore: (re: RegExp) => { from: number; to: number; text: string } | null }) => {
    const word = context.matchBefore(/\[\[[^\]\n]*$/);
    if (!word) return null;
    const paths = files.filter((f) => !f.isDir).map((f) => f.relPath);
    const result = wikilinkCompletion(word.text, paths);
    if (!result) return null;
    return { from: word.from + result.fromOffset, options: result.options };
  };
}

export function EditorPane(props: EditorPaneProps) {
  const hostRef = useRef<HTMLDivElement>(null);
  const viewRef = useRef<EditorView | null>(null);
  const saveTimer = useRef<ReturnType<typeof setTimeout> | null>(null);
  const lastSent = useRef(props.content);
  const themeComp = useRef(new Compartment());
  const autoComp = useRef(new Compartment());
  const propsRef = useRef(props);
  propsRef.current = props;

  const buildExtensions = () => {
    const theme = locusEditorChrome;
    return [
      lineNumbers(),
      history(),
      drawSelection(),
      dropCursor(),
      EditorState.allowMultipleSelections.of(true),
      keymap.of([indentWithTab]),
      bracketMatching(),
      closeBrackets(),
      highlightSelectionMatches(),
      markdown(),
      keymap.of([
        ...closeBracketsKeymap,
        ...defaultKeymap,
        ...searchKeymap,
        ...historyKeymap,
        ...completionKeymap,
      ]),
      autoComp.current.of(autocompletion({ override: [wikilinkCompletions(props.files)] })),
      themeComp.current.of(theme),
      EditorView.updateListener.of((update) => {
        if (update.docChanged) {
          const next = update.state.doc.toString();
          if (saveTimer.current) clearTimeout(saveTimer.current);
          saveTimer.current = setTimeout(() => {
            saveTimer.current = null;
            if (next !== lastSent.current) {
              lastSent.current = next;
              propsRef.current.onChange(propsRef.current.relPath, next);
            }
          }, 250);
        }
      }),
    ];
  };

  const isSourceShown = props.mode === "source" || props.mode === "split";
  const isPreviewShown = props.mode === "split" || props.mode === "reading";

  const flushRef = useRef<() => void>(() => {});
  flushRef.current = () => {
    if (saveTimer.current) {
      clearTimeout(saveTimer.current);
      saveTimer.current = null;
    }
    const view = viewRef.current;
    if (!view) return;
    const next = view.state.doc.toString();
    if (next !== lastSent.current) {
      lastSent.current = next;
      propsRef.current.onChange(propsRef.current.relPath, next);
    }
  };

  useEffect(() => {
    if (!hostRef.current || !isSourceShown) return;
    const view = new EditorView({
      state: EditorState.create({
        doc: props.content,
        extensions: buildExtensions(),
      }),
      parent: hostRef.current,
    });
    viewRef.current = view;
    lastSent.current = props.content;
    return () => {
      flushRef.current();
      view.destroy();
      viewRef.current = null;
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [isSourceShown]);

  useEffect(() => {
    const view = viewRef.current;
    if (!view) return;
    view.dispatch({
      effects: themeComp.current.reconfigure(locusEditorChrome),
    });
  }, [props.dark]);

  useEffect(() => {
    const view = viewRef.current;
    if (!view) return;
    view.dispatch({
      effects: autoComp.current.reconfigure(autocompletion({ override: [wikilinkCompletions(props.files)] })),
    });
  }, [props.files]);

  useEffect(() => {
    const view = viewRef.current;
    if (!view) return;
    const current = view.state.doc.toString();
    if (current !== props.content && current === lastSent.current && !saveTimer.current) {
      lastSent.current = props.content;
      view.dispatch({
        changes: { from: 0, to: current.length, insert: props.content },
      });
    }
  }, [props.content, props.relPath]);

  useImperativeHandle(props.innerRef, () => ({
    scrollToOffset(offset: number) {
      const view = viewRef.current;
      if (!view) return;
      const line = view.state.doc.lineAt(Math.min(offset, view.state.doc.length));
      view.dispatch({
        selection: { anchor: offset },
        effects: EditorView.scrollIntoView(line.from, { y: "center" }),
      });
      view.focus();
    },
    flush() {
      flushRef.current();
    },
    saveNow() {
      flushRef.current();
      propsRef.current.onRequestSave();
    },
    format(kind: ToolbarFormat) {
      const view = viewRef.current;
      if (!view) return;
      runFormat(view, kind);
      view.focus();
    },
    focus() {
      viewRef.current?.focus();
    },
  }));

  return (
    <div className="flex h-full w-full overflow-hidden">
      {isSourceShown && (
        <div
          ref={hostRef}
          className={`h-full overflow-hidden ${
            props.mode === "split"
              ? "w-1/2 border-r border-locus-border locus-split-mode"
              : "w-full"
          }`}
        />
      )}
      {isPreviewShown && (
        <div
          className={`h-full overflow-y-auto ${
            props.mode === "split"
              ? "w-1/2 px-6 py-8"
              : "w-full px-8 py-8"
          }`}
        >
          <div className="mx-auto w-full max-w-[var(--measure-locus-read)]">
            <MarkdownView
              content={props.content}
              reading={props.mode === "reading"}
              onOpenNote={props.onOpenNote}
              noteExists={(target) => findNote(props.files, target) !== null}
              onTaskToggle={props.onTaskToggle}
            />
          </div>
        </div>
      )}
    </div>
  );
}
