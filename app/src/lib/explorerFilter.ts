export interface FilterNode {
  relPath: string;
  name: string;
  children: FilterNode[];
}

/** Case-insensitive filename substring. A blank query matches every name. */
export function matchesFilename(name: string, query: string): boolean {
  const q = query.trim().toLowerCase();
  if (!q) return true;
  return name.toLowerCase().includes(q);
}

/**
 * Paths that stay in the explorer while `query` is applied.
 * A folder stays when its own name matches, or a file inside it does.
 * Returns null when the query is blank, which means show the whole tree.
 */
export function visibleRelPaths(nodes: FilterNode[], query: string): Set<string> | null {
  const q = query.trim().toLowerCase();
  if (!q) return null;
  const visible = new Set<string>();

  function walk(node: FilterNode): boolean {
    let hit = node.name.toLowerCase().includes(q);
    for (const child of node.children) {
      if (walk(child)) hit = true;
    }
    if (hit && node.relPath) visible.add(node.relPath);
    return hit;
  }

  for (const node of nodes) walk(node);
  return visible;
}
