export function stripFrontmatter(content: string): string {
  const m = content.match(/^---\r?\n([\s\S]*?)\r?\n---(?:\r?\n)?/);
  return m ? content.slice(m[0].length) : content;
}

export function explorerRowLabel(entry: { isDir: boolean; name: string; title?: string | null }): string {
  if (entry.isDir) return entry.name;
  const title = entry.title?.trim();
  if (title) return title;
  return entry.name.replace(/\.md$/i, "");
}

export function titleOf(content: string, name: string): string {
  const fm = content.match(/^---\r?\n([\s\S]*?)\r?\n---(?:\r?\n|$)/);
  if (fm) {
    const t = fm[1].match(/^title:\s*(.+)$/m);
    if (t) return t[1].trim().replace(/^['"]|['"]$/g, "");
  }
  const h1 = content.match(/^#\s+(.+)$/m);
  if (h1) return h1[1].trim();
  return name.replace(/\.md$/i, "");
}

export { extractTags } from "./tags.ts";

const TASK_MARKER = /^(\s*[-*+]\s+)\[[ xX]\]/;

function maskCode(content: string): string {
  const blank = (block: string) => block.replace(/[^\n]/g, " ");
  return content.replace(/```[\s\S]*?```/g, blank).replace(/`[^`\n]*`/g, blank);
}

function isTableRow(line: string): boolean {
  const trimmed = line.trim();
  return trimmed.startsWith("|") && trimmed.endsWith("|") && trimmed.split("|").length >= 3;
}

function cellSpans(line: string): { text: string; start: number }[] {
  const cells: { text: string; start: number }[] = [];
  let start = -1;
  for (let i = 0; i < line.length; i += 1) {
    if (line[i] !== "|") continue;
    if (start >= 0) cells.push({ text: line.slice(start, i), start });
    start = i + 1;
  }
  return cells;
}

function findTaskHits(content: string): { line: number; markerStart: number }[] {
  const visible = maskCode(content).split("\n");
  const hits: { line: number; markerStart: number }[] = [];
  for (let i = 0; i < visible.length; i += 1) {
    const line = visible[i] ?? "";
    if (isTableRow(line)) {
      for (const cell of cellSpans(line)) {
        const match = TASK_MARKER.exec(cell.text);
        if (!match) continue;
        hits.push({ line: i, markerStart: cell.start + match[1].length });
      }
      continue;
    }
    const match = TASK_MARKER.exec(line);
    if (!match) continue;
    hits.push({ line: i, markerStart: match[1].length });
  }
  return hits;
}

export function applyTaskToggle(content: string, index: number, checked: boolean): string {
  if (index < 0) return content;
  const hit = findTaskHits(content)[index];
  if (!hit) return content;
  const lines = content.split("\n");
  const line = lines[hit.line] ?? "";
  const mark = checked ? "[x]" : "[ ]";
  lines[hit.line] = `${line.slice(0, hit.markerStart)}${mark}${line.slice(hit.markerStart + 3)}`;
  return lines.join("\n");
}

function stripCodeAndFrontmatter(content: string): string {
  return stripFrontmatter(content).replace(/```[\s\S]*?```/g, " ");
}

export function wordCount(content: string): number {
  const text = stripCodeAndFrontmatter(content);
  const words = text.match(/[\p{L}\p{N}]+(?:[''-][\p{L}\p{N}]+)*/gu) ?? [];
  return words.length;
}

export function paragraphCount(content: string): number {
  return stripCodeAndFrontmatter(content)
    .split(/\n{2,}/)
    .filter((p) => p.trim()).length;
}

export function readingTimeMinutes(content: string): number {
  const wpm = 220;
  return Math.max(1, Math.round(wordCount(content) / wpm));
}

export function todayIso(): string {
  const d = new Date();
  const p = (n: number) => String(n).padStart(2, "0");
  return `${d.getFullYear()}-${p(d.getMonth() + 1)}-${p(d.getDate())}`;
}

export function formatBytes(n?: number): string {
  if (n == null) return "";
  if (n < 1024) return `${n} B`;
  if (n < 1024 * 1024) return `${(n / 1024).toFixed(1)} KB`;
  return `${(n / 1024 / 1024).toFixed(1)} MB`;
}
