import { PenLine } from "lucide-react";
import icon from "../assets/icon.png";

export function EmptyState({ onNewNote, onOpenFile }: { onNewNote: () => void; onOpenFile: () => void }) {
  return (
    <div className="locus-anim-rise flex h-full flex-col items-center justify-center px-8 text-center">
      <img
        src={icon}
        alt="Locus"
        className="h-16 w-16 rounded-locus-xl border border-locus-border"
        draggable={false}
      />
      <h1 className="mt-6 font-locus-sans text-2xl font-semibold tracking-tight text-locus-ink">
        Start writing
      </h1>
      <p className="mt-2 text-locus-body text-locus-ink-muted">
        or press <kbd className="locus-kbd">Ctrl+P</kbd> to open a note
      </p>
      <button
        className="mt-6 flex h-10 items-center gap-2 rounded-locus-md bg-locus-accent px-4 text-locus-body font-semibold text-locus-on-accent transition-colors duration-150 hover:bg-locus-accent-hover"
        onClick={onNewNote}
      >
        <PenLine size={16} />
        New Note
      </button>
      <button className="mt-3 text-locus-ui text-locus-ink-muted underline-offset-2 hover:text-locus-ink hover:underline" onClick={onOpenFile}>
        Browse existing notes
      </button>
    </div>
  );
}
