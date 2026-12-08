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
import { history, indentWithTab } from "@codemirror/commands";
import { markdown } from "@codemirror/lang-markdown";
import {
  HighlightStyle,
  bracketMatching,
  syntaxHighlighting,
} from "@codemirror/language";
import { tags } from "@lezer/highlight";
import { autocompletion, closeBrackets } from "@codemirror/autocomplete";
import { highlightSelectionMatches } from "@codemirror/search";
import type { FlatEntry, EditorMode } from "../types";
import { editorKeymap } from "../lib/editorKeymap";
import { headingOffset, normalizeHeading } from "../lib/headingAnchor";
import { MarkdownView } from "../lib/markdown";
import { runFormat, type ToolbarFormat } from "../lib/formatActions";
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
  insertText: (text: string) => boolean;
  focusReading: () => void;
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
  heading?: string | null;
  headingNonce?: number;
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
  const previewRef = useRef<HTMLDivElement>(null);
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
      keymap.of(editorKeymap()),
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
    const heading = props.heading;
    if (!heading) return;
    let frames = 0;
    let raf = 0;
    const scrollHeadingIntoView = () => {
      const wanted = normalizeHeading(heading);
      if (!wanted) return;
      const mode = propsRef.current.mode;
      const view = viewRef.current;
      if (view && (mode === "source" || mode === "split")) {
        const offset = headingOffset(view.state.doc.toString(), heading);
        if (offset != null) {
          const line = view.state.doc.lineAt(Math.min(offset, view.state.doc.length));
          view.dispatch({
            effects: EditorView.scrollIntoView(line.from, { y: "center" }),
          });
        }
      }
      const preview = previewRef.current;
      if (preview && (mode === "reading" || mode === "split")) {
        const match = [...preview.querySelectorAll("h1, h2, h3, h4, h5, h6")].find(
          (el) => normalizeHeading(el.textContent ?? "") === wanted,
        );
        if (match instanceof HTMLElement) {
          const box = preview.getBoundingClientRect();
          const rect = match.getBoundingClientRect();
          preview.scrollTop += rect.top - box.top - Math.max(0, (box.height - rect.height) / 2);
        }
      }
    };
    const tick = () => {
      frames += 1;
      const mode = propsRef.current.mode;
      const showSource = mode === "source" || mode === "split";
      const showPreview = mode === "reading" || mode === "split";
      const sourceReady = !showSource || (viewRef.current?.scrollDOM.clientHeight ?? 0) > 0;
      const previewReady = !showPreview || (previewRef.current?.clientHeight ?? 0) > 0;
      if ((sourceReady && previewReady) || frames > 30) {
        scrollHeadingIntoView();
        return;
      }
      raf = requestAnimationFrame(tick);
    };
    raf = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(raf);
  }, [props.heading, props.headingNonce, props.mode]);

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
    insertText(text: string) {
      const view = viewRef.current;
      if (!view) return false;
      const range = view.state.selection.main;
      view.dispatch({
        changes: { from: range.from, to: range.to, insert: text },
        selection: { anchor: range.from + text.length },
      });
      flushRef.current();
      view.focus();
      return true;
    },
    focusReading() {
      previewRef.current?.focus();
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
          ref={previewRef}
          id="locus-reading-column"
          tabIndex={-1}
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
              files={props.files}
              dark={props.dark}
              onOpenNote={props.onOpenNote}
              onTaskToggle={props.onTaskToggle}
            />
          </div>
        </div>
      )}
    </div>
  );
}
