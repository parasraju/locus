const FRONTMATTER = /^---\r?\n([\s\S]*?)\r?\n---/;
const INLINE_TAG = /(^|[^\p{L}\p{N}_/#])#([\p{L}\p{N}_][\p{L}\p{N}_/-]*)/gu;

function cleanTagToken(raw: string): string {
  let token = raw.trim();
  if (
    (token.startsWith('"') && token.endsWith('"')) ||
    (token.startsWith("'") && token.endsWith("'"))
  ) {
    token = token.slice(1, -1).trim();
  }
  if (token.startsWith("#")) token = token.slice(1);
  return token.replace(/\/+$/g, "").trim();
}

function frontmatterTags(content: string): string[] {
  const match = content.match(FRONTMATTER);
  if (!match) return [];
  const lines = match[1].split(/\r?\n/);
  const tags: string[] = [];
  for (let i = 0; i < lines.length; i++) {
    const found = lines[i].match(/^tags:\s*(.*)$/);
    if (!found) continue;
    const rest = found[1].trim();
    if (!rest || rest === "|" || rest === ">" || rest === "|-" || rest === ">-") {
      for (let j = i + 1; j < lines.length; j++) {
        const item = lines[j].match(/^\s+-\s+(.+?)\s*$/);
        if (!item) break;
        const token = cleanTagToken(item[1]);
        if (token) tags.push(token);
      }
      continue;
    }
    const inner = rest.startsWith("[") ? rest.replace(/^\[/, "").replace(/\]\s*$/, "") : rest;
    for (const part of inner.split(",")) {
      const token = cleanTagToken(part);
      if (token) tags.push(token);
    }
  }
  return tags;
}

function maskNonTags(text: string): string {
  const blank = (block: string) => block.replace(/[^\n\r]/g, " ");
  return text
    .replace(/```[\s\S]*?```/g, blank)
    .replace(/`[^`\n]*`/g, blank)
    .replace(/https?:\/\/[^\s<>)\]]+/gi, blank);
}

export function extractTags(content: string): string[] {
  const seen = new Set<string>();
  const tags: string[] = [];
  const add = (tag: string) => {
    const cleaned = tag.replace(/\/+$/g, "");
    if (!cleaned || seen.has(cleaned)) return;
    seen.add(cleaned);
    tags.push(cleaned);
  };
  for (const tag of frontmatterTags(content)) add(tag);
  const fenced = content.match(FRONTMATTER);
  const body = fenced ? content.slice(fenced[0].length) : content;
  const masked = maskNonTags(body);
  INLINE_TAG.lastIndex = 0;
  let match: RegExpExecArray | null;
  while ((match = INLINE_TAG.exec(masked))) add(match[2]);
  return tags;
}

export interface TagNode {
  name: string;
  path: string;
  count: number;
  children: TagNode[];
}

interface MutableTagNode {
  name: string;
  path: string;
  count: number;
  children: Map<string, MutableTagNode>;
}

function ensureTag(root: Map<string, MutableTagNode>, tag: string): MutableTagNode | null {
  const parts = tag.split("/").filter((part) => part.length > 0);
  if (parts.length === 0) return null;
  let map = root;
  let node: MutableTagNode | null = null;
  let path = "";
  for (const part of parts) {
    path = path ? `${path}/${part}` : part;
    let child = map.get(part);
    if (!child) {
      child = { name: part, path, count: 0, children: new Map() };
      map.set(part, child);
    }
    node = child;
    map = child.children;
  }
  return node;
}

function freezeTags(map: Map<string, MutableTagNode>): TagNode[] {
  return [...map.values()]
    .sort((a, b) => a.name.localeCompare(b.name))
    .map((node) => ({
      name: node.name,
      path: node.path,
      count: node.count,
      children: freezeTags(node.children),
    }));
}

export function buildTagTree(notes: readonly { relPath: string; content: string }[]): TagNode[] {
  const root = new Map<string, MutableTagNode>();
  for (const note of notes) {
    for (const tag of extractTags(note.content)) {
      const node = ensureTag(root, tag);
      if (node) node.count += 1;
    }
  }
  return freezeTags(root);
}

export function notesWithTag(
  notes: readonly { relPath: string; content: string }[],
  tagPath: string,
): string[] {
  return notes
    .filter((note) => extractTags(note.content).includes(tagPath))
    .map((note) => note.relPath)
    .sort((a, b) => a.localeCompare(b));
}

export function nextSelectedTag(current: string | null, clicked: string): string | null {
  return current === clicked ? null : clicked;
}

export function visibleRelPathsForTag(
  relPaths: readonly string[],
  notePaths: readonly string[] | null,
): string[] {
  if (notePaths == null) return [...relPaths];
  const keep = new Set<string>();
  for (const rel of notePaths) {
    const parts = rel.split("/");
    let acc = "";
    for (const part of parts) {
      acc = acc ? `${acc}/${part}` : part;
      keep.add(acc);
    }
  }
  return relPaths.filter((rel) => keep.has(rel));
}
