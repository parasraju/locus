import { useEffect, useRef, useState } from "react";
import type { ReplaceHit } from "../types";

interface ReplaceDialogProps {
  open: boolean;
  onClose: () => void;
  onPreview: (find: string) => Promise<ReplaceHit[]>;
  onApply: (find: string, replaceWith: string, paths: string[]) => Promise<void>;
}

export function ReplaceDialog({ open, onClose, onPreview, onApply }: ReplaceDialogProps) {
  const [find, setFind] = useState("");
  const [replaceWith, setReplaceWith] = useState("");
  const [hits, setHits] = useState<ReplaceHit[] | null>(null);
  const [previewedFind, setPreviewedFind] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);
  const findRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    if (open) {
      const frame = requestAnimationFrame(() => findRef.current?.focus());
      return () => cancelAnimationFrame(frame);
    }
    setFind("");
    setReplaceWith("");
    setHits(null);
    setPreviewedFind(null);
    setError(null);
    setBusy(false);
  }, [open]);

  if (!open) return null;

  const previewReady = hits !== null && previewedFind === find && find.length > 0;
  const canApply = previewReady && hits.length > 0 && !busy;

  async function preview() {
    if (!find) return;
    setBusy(true);
    setError(null);
    try {
      const next = await onPreview(find);
      setHits(next);
      setPreviewedFind(find);
    } catch (caught) {
      setHits(null);
      setPreviewedFind(null);
      setError(caught instanceof Error && caught.message ? caught.message : "Could not preview that replace");
    } finally {
      setBusy(false);
    }
  }

  async function confirm() {
    if (!canApply || !hits) return;
    setBusy(true);
    setError(null);
    try {
      await onApply(find, replaceWith, hits.map((hit) => hit.relPath));
      onClose();
    } catch (caught) {
      setError(caught instanceof Error && caught.message ? caught.message : "Could not replace that text");
      setBusy(false);
    }
  }

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-locus-overlay p-6"
      onMouseDown={(event) => {
        if (event.target === event.currentTarget) onClose();
      }}
    >
      <div
        role="dialog"
        aria-modal="true"
        aria-label="Replace in vault"
        className="flex max-h-[80vh] w-full max-w-lg flex-col rounded-locus-lg border border-locus-border bg-locus-surface p-4 shadow-locus-pop"
        onKeyDown={(event) => {
          if (event.key === "Escape") onClose();
        }}
      >
        <h2 className="text-lg font-semibold tracking-tight text-locus-ink">Replace in vault</h2>
        <p className="mt-1 text-locus-meta text-locus-ink-muted">
          Preview lists every note that contains the text. Nothing is written until you confirm.
        </p>
        <label className="mt-4 text-locus-meta font-medium text-locus-ink-secondary" htmlFor="replace-find">
          Find
        </label>
        <input
          id="replace-find"
          ref={findRef}
          className="mt-1 h-9 w-full rounded-locus-md border border-locus-border bg-locus-bg px-2 text-locus-ui text-locus-ink"
          value={find}
          spellCheck={false}
          onChange={(event) => {
            setFind(event.target.value);
            setHits(null);
            setPreviewedFind(null);
          }}
        />
        <label className="mt-3 text-locus-meta font-medium text-locus-ink-secondary" htmlFor="replace-with">
          Replace with
        </label>
        <input
          id="replace-with"
          className="mt-1 h-9 w-full rounded-locus-md border border-locus-border bg-locus-bg px-2 text-locus-ui text-locus-ink"
          value={replaceWith}
          spellCheck={false}
          onChange={(event) => setReplaceWith(event.target.value)}
        />
        <div className="mt-3 flex justify-end">
          <button
            type="button"
            className="h-8 rounded-locus-md border border-locus-border px-3 text-locus-ui font-medium text-locus-ink hover:bg-locus-surface-hover disabled:opacity-40"
            disabled={!find || busy}
            onClick={() => void preview()}
          >
            Preview
          </button>
        </div>
        {error && (
          <p role="alert" className="mt-3 text-locus-meta text-locus-danger">
            {error}
          </p>
        )}
        {previewReady && hits.length === 0 && (
          <p className="mt-3 text-locus-ui text-locus-ink-muted">No notes contain that text.</p>
        )}
        {previewReady && hits.length > 0 && (
          <ul className="mt-3 flex min-h-0 flex-1 flex-col gap-1 overflow-y-auto" aria-label="Notes that will change">
            {hits.map((hit) => (
              <li key={hit.relPath} className="rounded-locus-sm px-2 py-2">
                <span className="block truncate text-locus-ui font-medium text-locus-ink">{hit.title}</span>
                <span className="block truncate font-mono text-locus-caption text-locus-ink-muted">{hit.relPath}</span>
                {hit.snippet ? (
                  <span className="mt-1 block text-locus-meta text-locus-ink-secondary">{hit.snippet}</span>
                ) : null}
              </li>
            ))}
          </ul>
        )}
        <div className="mt-4 flex justify-end gap-2">
          <button
            type="button"
            className="h-8 rounded-locus-md px-3 text-locus-ui text-locus-ink-secondary hover:bg-locus-surface-hover"
            onClick={onClose}
          >
            Cancel
          </button>
          <button
            type="button"
            className="h-8 rounded-locus-md bg-locus-accent px-3 text-locus-ui font-semibold text-locus-on-accent hover:bg-locus-accent-hover disabled:opacity-40"
            disabled={!canApply}
            onClick={() => void confirm()}
          >
            Replace
          </button>
        </div>
      </div>
    </div>
  );
}
