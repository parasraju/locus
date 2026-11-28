import { useEffect, useRef, useState } from "react";

export interface PromptRequest {
  title: string;
  placeholder?: string;
  initial?: string;
  submitLabel?: string;
  onSubmit: (value: string) => void;
}

export function PromptModal({
  request,
  onClose,
}: {
  request: PromptRequest | null;
  onClose: () => void;
}) {
  const [value, setValue] = useState("");
  const inputRef = useRef<HTMLInputElement | null>(null);

  useEffect(() => {
    if (request) {
      setValue(request.initial ?? "");
      requestAnimationFrame(() => {
        const el = inputRef.current;
        if (!el) return;
        el.focus();
        el.select();
      });
    }
  }, [request]);

  if (!request) return null;

  const req = request;

  function commit() {
    const v = value.trim();
    if (!v) return;
    req.onSubmit(v);
    onClose();
  }

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-locus-ink/20"
      onMouseDown={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
    >
      <div
        className="w-80 rounded-locus-lg border border-locus-border bg-locus-surface p-4 shadow-locus-pop"
        onKeyDown={(e) => {
          if (e.key === "Enter") commit();
          if (e.key === "Escape") onClose();
        }}
      >
        <h2 className="text-lg font-semibold tracking-tight text-locus-ink">{request.title}</h2>
        <input
          ref={inputRef}
          className="mt-3 h-9 w-full rounded-locus-md border border-locus-border bg-locus-bg px-2 text-locus-ui text-locus-ink placeholder:text-locus-ink-muted"
          placeholder={request.placeholder ?? "Name"}
          value={value}
          onChange={(e) => setValue(e.target.value)}
          spellCheck={false}
        />
        <div className="mt-3 flex justify-end gap-2">
          <button
            className="h-8 rounded-locus-md px-3 text-locus-ui text-locus-ink-secondary hover:bg-locus-surface-hover"
            onClick={onClose}
          >
            Cancel
          </button>
          <button
            className="h-8 rounded-locus-md bg-locus-accent px-3 text-locus-ui font-semibold text-locus-on-accent hover:bg-locus-accent-hover disabled:opacity-40"
            disabled={!value.trim()}
            onClick={commit}
          >
            {request.submitLabel ?? "Create"}
          </button>
        </div>
      </div>
    </div>
  );
}
