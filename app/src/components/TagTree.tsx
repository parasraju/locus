import type { TagNode } from "../lib/tags";
import { nextSelectedTag } from "../lib/tags";
import { Hash } from "lucide-react";

function TagRows({
  nodes,
  depth,
  selected,
  onSelect,
}: {
  nodes: TagNode[];
  depth: number;
  selected: string | null;
  onSelect: (path: string | null) => void;
}) {
  return nodes.map((node) => (
    <div key={node.path}>
      <button
        type="button"
        className={`flex w-full items-center gap-2 rounded-locus-sm py-1 pr-2 text-left text-locus-ui transition-colors ${
          selected === node.path
            ? "bg-locus-accent-soft font-medium text-locus-ink"
            : "text-locus-ink-secondary hover:bg-locus-surface-hover hover:text-locus-ink"
        }`}
        style={{ paddingLeft: 8 + depth * 12 }}
        aria-pressed={selected === node.path}
        onClick={() => onSelect(nextSelectedTag(selected, node.path))}
      >
        <Hash size={12} className="shrink-0 text-locus-ink-muted" />
        <span className="truncate">{node.name}</span>
        <span className="ml-auto text-locus-caption text-locus-ink-muted">{node.count}</span>
      </button>
      {node.children.length > 0 && (
        <TagRows nodes={node.children} depth={depth + 1} selected={selected} onSelect={onSelect} />
      )}
    </div>
  ));
}

export function TagTree({
  nodes,
  selected,
  onSelect,
}: {
  nodes: TagNode[];
  selected: string | null;
  onSelect: (path: string | null) => void;
}) {
  if (nodes.length === 0) return null;
  return (
    <div className="px-1">
      <div className="flex items-center pr-1">
        <div className="locus-section-label flex-1">
          <Hash size={12} />
          Tags
        </div>
        {selected && (
          <button
            type="button"
            className="text-locus-caption font-medium text-locus-accent-text hover:underline"
            onClick={() => onSelect(null)}
          >
            Clear
          </button>
        )}
      </div>
      <TagRows nodes={nodes} depth={0} selected={selected} onSelect={onSelect} />
    </div>
  );
}
