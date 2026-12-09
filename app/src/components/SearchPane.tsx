import { useEffect, useRef, useState } from "react";
import { X } from "lucide-react";
import { api } from "../api";
import { SEARCH_CLEAR, SEARCH_NO_MATCH } from "../lib/emptyCopy";
import type { SearchResult } from "../types";

const SEARCH_DEBOUNCE_MS = 200;

interface SearchPaneProps {
  focusNonce: number;
  onOpenNote: (relPath: string) => void;
  onClose: () => void;
}

type SearchStatus = "idle" | "ready" | "error";

function failureMessage(rows: SearchResult[]): string | null {
  for (const row of rows) {
    if (typeof row.error !== "string" || row.error.length === 0) continue;
    if (typeof row.relPath === "string" && row.relPath.length > 0) continue;
    return row.error;
  }
  return null;
}

function hitRows(rows: SearchResult[]): SearchResult[] {
  return rows.filter((row) => typeof row.relPath === "string" && row.relPath.length > 0 && !row.error);
}

function messageFrom(caught: unknown): string {
  if (caught instanceof Error && caught.message) return caught.message;
  return "Search failed";
}

export function SearchPane({ focusNonce, onOpenNote, onClose }: SearchPaneProps) {
  const [query, setQuery] = useState("");
  const [caseSensitive, setCaseSensitive] = useState(false);
  const [regex, setRegex] = useState(false);
  const [results, setResults] = useState<SearchResult[]>([]);
  const [error, setError] = useState<string | null>(null);
  const [status, setStatus] = useState<SearchStatus>("idle");
  const inputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    inputRef.current?.focus();
  }, [focusNonce]);

  useEffect(() => {
    const trimmed = query.trim();
    if (!trimmed) {
      setResults([]);
      setError(null);
      setStatus("idle");
      return;
    }

    let cancelled = false;
    const timer = setTimeout(() => {
      api()
        .search.notes(trimmed, { caseSensitive, regex })
        .then((rows) => {
          if (cancelled) return;
          const message = failureMessage(rows);
          if (message) {
            setResults([]);
            setError(message);
            setStatus("error");
            return;
          }
          setError(null);
          setResults(hitRows(rows));
          setStatus("ready");
        })
        .catch((caught: unknown) => {
          if (cancelled) return;
          setResults([]);
          setError(messageFrom(caught));
          setStatus("error");
        });
    }, SEARCH_DEBOUNCE_MS);

    return () => {
      cancelled = true;
      clearTimeout(timer);
    };
  }, [query, caseSensitive, regex]);

  const trimmed = query.trim();
  const visibleError = trimmed && status === "error" ? error : null;
  const visibleResults = trimmed && status !== "error" ? results : [];

  return (
    <div
      className="flex h-full flex-col bg-locus-sidebar"
      role="search"
      aria-label="Vault search"
      onKeyDown={(e) => {
        if (e.key === "Escape") {
          e.preventDefault();
          onClose();
        }
      }}
    >
      <div className="flex items-center gap-2 px-3 pb-2 pt-3">
        <h2 className="flex-1 text-locus-ui font-semibold text-locus-ink">Search</h2>
        <button
          type="button"
          aria-label="Close search"
          title="Close search"
          className="flex h-8 w-8 items-center justify-center rounded-locus-md text-locus-ink-muted hover:bg-locus-surface-hover hover:text-locus-ink"
          onClick={onClose}
        >
          <X size={14} />
        </button>
      </div>

      <div className="px-3">
        <input
          ref={inputRef}
          type="text"
          aria-label="Search notes"
          placeholder="Search notes…"
          autoComplete="off"
          spellCheck={false}
          className="h-8 w-full rounded-locus-md border border-locus-border bg-locus-surface px-2 text-locus-ui text-locus-ink placeholder:text-locus-ink-muted"
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          onKeyDown={(e) => {
            if (e.key === "Enter" && visibleResults[0]) {
              e.preventDefault();
              onOpenNote(visibleResults[0].relPath);
            }
          }}
        />
        <div className="mt-2 flex gap-2">
          <SearchToggle
            label="Case sensitive"
            pressed={caseSensitive}
            onToggle={() => setCaseSensitive((value) => !value)}
          />
          <SearchToggle label="Regex" pressed={regex} onToggle={() => setRegex((value) => !value)} />
        </div>
      </div>

      {visibleError && (
        <p role="alert" className="px-3 pt-2 text-locus-meta text-locus-danger">
          {visibleError}
        </p>
      )}

      <div className="mt-2 min-h-0 flex-1 overflow-y-auto px-2 pb-2">
        {!trimmed && (
          <p className="px-2 py-6 text-center text-locus-ui text-locus-ink-muted">
            Type to search notes in this vault.
          </p>
        )}
        {trimmed && status === "ready" && visibleResults.length === 0 && (
          <div className="px-2 py-6 text-center">
            <p className="text-locus-ui text-locus-ink-muted">{SEARCH_NO_MATCH}</p>
            <button
              type="button"
              className="mt-2 text-locus-ui font-medium text-locus-accent-text"
              onClick={() => setQuery("")}
            >
              {SEARCH_CLEAR}
            </button>
          </div>
        )}
        {visibleResults.length > 0 && (
          <ul className="flex flex-col gap-1" aria-label="Search results">
            {visibleResults.map((row) => (
              <li key={row.relPath}>
                <button
                  type="button"
                  className="flex w-full min-w-0 flex-col items-start gap-1 rounded-locus-sm px-2 py-2 text-left transition-colors hover:bg-locus-surface-hover"
                  onClick={() => onOpenNote(row.relPath)}
                  title={row.relPath}
                >
                  <span className="w-full truncate text-locus-ui font-medium text-locus-ink">{row.title}</span>
                  <span className="w-full truncate font-mono text-locus-caption text-locus-ink-muted">
                    {row.relPath}
                  </span>
                  {row.snippet ? (
                    <span className="w-full text-locus-meta text-locus-ink-secondary">{row.snippet}</span>
                  ) : null}
                </button>
              </li>
            ))}
          </ul>
        )}
      </div>
    </div>
  );
}

function SearchToggle({
  label,
  pressed,
  onToggle,
}: {
  label: string;
  pressed: boolean;
  onToggle: () => void;
}) {
  return (
    <button
      type="button"
      aria-pressed={pressed}
      className={`h-8 rounded-locus-md border px-2 text-locus-meta font-medium transition-colors ${
        pressed
          ? "border-locus-accent bg-locus-accent-soft text-locus-ink"
          : "border-locus-border bg-locus-surface text-locus-ink-secondary hover:bg-locus-surface-hover hover:text-locus-ink"
      }`}
      onClick={onToggle}
    >
      {label}
    </button>
  );
}
