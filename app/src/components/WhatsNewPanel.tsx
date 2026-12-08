export function WhatsNewPanel({
  version,
  body,
  onClose,
}: {
  version: string;
  body: string;
  onClose: () => void;
}) {
  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-locus-ink/20"
      role="dialog"
      aria-labelledby="whats-new-title"
    >
      <div className="max-h-[70vh] w-[32rem] max-w-[calc(100%-32px)] overflow-auto rounded-locus-lg border border-locus-border bg-locus-surface p-4 shadow-locus-pop">
        <p className="text-locus-caption font-semibold uppercase tracking-wide text-locus-ink-muted">Locus {version}</p>
        <h2 id="whats-new-title" className="mt-1 text-lg font-semibold tracking-tight text-locus-ink">
          What's new
        </h2>
        <pre className="mt-3 whitespace-pre-wrap font-sans text-locus-ui text-locus-ink-secondary">{body}</pre>
        <div className="mt-4 flex justify-end">
          <button
            className="h-8 rounded-locus-md bg-locus-accent px-3 text-locus-ui font-semibold text-locus-on-accent hover:bg-locus-accent-hover"
            onClick={onClose}
          >
            Close
          </button>
        </div>
      </div>
    </div>
  );
}
