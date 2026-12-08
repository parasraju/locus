import { useEffect, useMemo, useRef, useState } from "react";
import { FileText } from "lucide-react";

export interface ChoiceItem {
  id: string;
  title: string;
  detail?: string;
}

export interface ChoiceRequest {
  title: string;
  items: ChoiceItem[];
  empty: string;
  onSubmit: (id: string) => void;
}

export function ChoiceList({
  request,
  onClose,
}: {
  request: ChoiceRequest | null;
  onClose: () => void;
}) {
  const [query, setQuery] = useState("");
  const [selected, setSelected] = useState(0);
  const inputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    if (!request) return;
    setQuery("");
    setSelected(0);
    const focus = window.setTimeout(() => inputRef.current?.focus(), 20);
    return () => window.clearTimeout(focus);
  }, [request]);

  const results = useMemo(() => {
    if (!request) return [];
    const needle = query.trim().toLowerCase();
    if (!needle) return request.items;
    return request.items.filter((item) => {
      const title = item.title.toLowerCase();
      const detail = item.detail?.toLowerCase() ?? "";
      return title.includes(needle) || detail.includes(needle);
    });
  }, [query, request]);

  useEffect(() => setSelected(0), [query]);

  if (!request) return null;

  function choose(index: number) {
    const item = results[index];
    if (!item) return;
    request?.onSubmit(item.id);
    onClose();
  }

  return (
    <div
      className="locus-anim-fade fixed inset-0 z-50 flex items-start justify-center bg-locus-overlay pt-[14vh] backdrop-blur-sm"
      onClick={onClose}
      role="dialog"
      aria-modal="true"
      aria-label={request.title}
    >
      <div
        className="locus-anim-pop w-full max-w-xl overflow-hidden rounded-locus-xl border border-locus-border bg-locus-surface shadow-locus-pop"
        onClick={(event) => event.stopPropagation()}
      >
        <div className="border-b border-locus-border px-4 py-3">
          <h2 className="text-locus-ui font-semibold text-locus-ink">{request.title}</h2>
          <input
            ref={inputRef}
            className="mt-2 w-full bg-transparent text-locus-input text-locus-ink placeholder:text-locus-ink-muted"
            placeholder="Filter…"
            value={query}
            onChange={(event) => setQuery(event.target.value)}
            onKeyDown={(event) => {
              if (event.key === "ArrowDown") {
                event.preventDefault();
                setSelected((index) => Math.min(index + 1, Math.max(results.length - 1, 0)));
              } else if (event.key === "ArrowUp") {
                event.preventDefault();
                setSelected((index) => Math.max(index - 1, 0));
              } else if (event.key === "Enter") {
                event.preventDefault();
                choose(selected);
              } else if (event.key === "Escape") {
                onClose();
              }
            }}
          />
        </div>
        <ul className="max-h-[52vh] overflow-y-auto p-2">
          {results.length === 0 && (
            <li className="px-4 py-8 text-center text-locus-ui text-locus-ink-muted">{request.empty}</li>
          )}
          {results.map((item, index) => (
            <li key={item.id}>
              <button
                type="button"
                className={`flex w-full items-center gap-2 rounded-locus-md px-2 py-2 text-left text-locus-body ${
                  index === selected
                    ? "bg-locus-accent-soft text-locus-ink"
                    : "text-locus-ink-secondary"
                }`}
                onMouseEnter={() => setSelected(index)}
                onClick={() => choose(index)}
              >
                <FileText size={15} className="shrink-0 text-locus-ink-muted" />
                <span className="truncate">{item.title}</span>
                {item.detail && (
                  <span className="ml-auto truncate font-mono text-locus-caption text-locus-ink-muted">
                    {item.detail}
                  </span>
                )}
              </button>
            </li>
          ))}
        </ul>
      </div>
    </div>
  );
}
