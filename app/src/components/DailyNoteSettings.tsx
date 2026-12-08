import { useEffect, useState } from "react";
import { normalizeDailyConfig, type DailyNoteConfig } from "../lib/dailyNotes";

export function DailyNoteSettings({
  open,
  initial,
  onClose,
  onSave,
}: {
  open: boolean;
  initial: DailyNoteConfig;
  onClose: () => void;
  onSave: (config: DailyNoteConfig) => void;
}) {
  const [folder, setFolder] = useState(initial.folder);
  const [pattern, setPattern] = useState(initial.pattern);
  const [templatePath, setTemplatePath] = useState(initial.templatePath);

  useEffect(() => {
    if (!open) return;
    setFolder(initial.folder);
    setPattern(initial.pattern);
    setTemplatePath(initial.templatePath);
  }, [open, initial]);

  if (!open) return null;

  function save() {
    onSave(normalizeDailyConfig({ folder, pattern, templatePath }));
  }

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-locus-ink/20"
      onMouseDown={(event) => {
        if (event.target === event.currentTarget) onClose();
      }}
    >
      <div
        className="w-96 rounded-locus-lg border border-locus-border bg-locus-surface p-4 shadow-locus-pop"
        role="dialog"
        aria-modal="true"
        aria-label="Daily note settings"
        onKeyDown={(event) => {
          if (event.key === "Escape") onClose();
        }}
      >
        <h2 className="text-lg font-semibold tracking-tight text-locus-ink">Daily notes</h2>
        <p className="mt-1 text-locus-meta text-locus-ink-muted">
          Folder, date pattern, and template used when a daily note is created.
        </p>
        <label className="mt-3 block text-locus-caption text-locus-ink-muted">
          Folder
          <input
            className="mt-1 h-9 w-full rounded-locus-md border border-locus-border bg-locus-bg px-2 text-locus-ui text-locus-ink placeholder:text-locus-ink-muted"
            placeholder="Vault root"
            value={folder}
            spellCheck={false}
            onChange={(event) => setFolder(event.target.value)}
          />
        </label>
        <label className="mt-3 block text-locus-caption text-locus-ink-muted">
          Date pattern
          <input
            className="mt-1 h-9 w-full rounded-locus-md border border-locus-border bg-locus-bg px-2 text-locus-ui text-locus-ink placeholder:text-locus-ink-muted"
            placeholder="YYYY-MM-DD"
            value={pattern}
            spellCheck={false}
            onChange={(event) => setPattern(event.target.value)}
          />
        </label>
        <label className="mt-3 block text-locus-caption text-locus-ink-muted">
          Template
          <input
            className="mt-1 h-9 w-full rounded-locus-md border border-locus-border bg-locus-bg px-2 text-locus-ui text-locus-ink placeholder:text-locus-ink-muted"
            placeholder="Templates/Daily.md"
            value={templatePath}
            spellCheck={false}
            onChange={(event) => setTemplatePath(event.target.value)}
          />
        </label>
        <div className="mt-4 flex justify-end gap-2">
          <button
            className="h-8 rounded-locus-md px-3 text-locus-ui text-locus-ink-secondary hover:bg-locus-surface-hover"
            onClick={onClose}
          >
            Cancel
          </button>
          <button
            className="h-8 rounded-locus-md bg-locus-accent px-3 text-locus-ui font-semibold text-locus-on-accent hover:bg-locus-accent-hover"
            onClick={save}
          >
            Save
          </button>
        </div>
      </div>
    </div>
  );
}
