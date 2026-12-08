export interface TemplateContext {
  title: string;
  now: Date;
  note?: string;
  folder?: string;
}

export interface VaultEntry {
  relPath: string;
  isDir: boolean;
}

export interface TemplateChoice {
  id: string;
  title: string;
}

export const TEMPLATES_DIR = "Templates";

export const TEMPLATES_MISSING =
  "Create a Templates folder in the vault, add a Markdown file, and run this command again.";

function pad(n: number): string {
  return String(n).padStart(2, "0");
}

export function formatIsoDate(date: Date): string {
  return `${date.getFullYear()}-${pad(date.getMonth() + 1)}-${pad(date.getDate())}`;
}

export const TIME_FORMAT = "HH:mm";

const DATE_PARTS: { token: string; value: (date: Date) => string }[] = [
  { token: "YYYY", value: (date) => String(date.getFullYear()) },
  { token: "MM", value: (date) => pad(date.getMonth() + 1) },
  { token: "DD", value: (date) => pad(date.getDate()) },
  { token: "HH", value: (date) => pad(date.getHours()) },
  { token: "mm", value: (date) => pad(date.getMinutes()) },
  { token: "ss", value: (date) => pad(date.getSeconds()) },
];

export function formatDatePattern(date: Date, pattern: string): string {
  let out = pattern;
  for (const part of DATE_PARTS) out = out.split(part.token).join(part.value(date));
  return out;
}

function patternHasDateToken(pattern: string): boolean {
  return DATE_PARTS.some((part) => pattern.includes(part.token));
}

function shiftCalendar(date: Date, amount: number, unit: "d" | "w"): Date {
  const next = new Date(date.getTime());
  next.setDate(next.getDate() + (unit === "w" ? amount * 7 : amount));
  return next;
}

const TOKEN = /\{\{\s*([A-Za-z]+)\s*(?::\s*([^}]*?)\s*)?\}\}/g;

export function renderTemplate(source: string, context: TemplateContext): string {
  const note = context.note ?? context.title;
  const folder = context.folder ?? "";
  return source.replace(TOKEN, (match, name: string, rawArg: string | undefined) => {
    const arg = rawArg?.trim();
    if (name === "title") return context.title;
    if (name === "note") return note;
    if (name === "folder") return folder;
    if (name === "time") return formatDatePattern(context.now, TIME_FORMAT);
    if (name === "date") {
      if (!arg) return formatIsoDate(context.now);
      const offset = arg.match(/^([+-]\d+)([dw])$/);
      if (offset) {
        const when = shiftCalendar(context.now, Number(offset[1]), offset[2] === "w" ? "w" : "d");
        return formatIsoDate(when);
      }
      if (patternHasDateToken(arg)) return formatDatePattern(context.now, arg);
      return formatIsoDate(context.now);
    }
    return match;
  });
}

export function templatesFolderExists(entries: readonly VaultEntry[]): boolean {
  const prefix = `${TEMPLATES_DIR}/`;
  return entries.some(
    (entry) =>
      (entry.isDir && entry.relPath === TEMPLATES_DIR) || entry.relPath.startsWith(prefix),
  );
}

export function listTemplates(entries: readonly VaultEntry[]): TemplateChoice[] {
  const prefix = `${TEMPLATES_DIR}/`;
  return entries
    .filter(
      (entry) =>
        !entry.isDir && entry.relPath.startsWith(prefix) && entry.relPath.toLowerCase().endsWith(".md"),
    )
    .map((entry) => {
      const name = entry.relPath.split("/").pop() ?? entry.relPath;
      return { id: entry.relPath, title: name.replace(/\.md$/i, "") };
    })
    .sort((a, b) => a.title.localeCompare(b.title) || a.id.localeCompare(b.id));
}

export function noteTitleFromRel(relPath: string): string {
  const base = relPath.split("/").pop() ?? relPath;
  return base.replace(/\.md$/i, "");
}

export function noteFolderFromRel(relPath: string): string {
  const index = relPath.lastIndexOf("/");
  return index < 0 ? "" : relPath.slice(0, index);
}

export function templateContextForNote(relPath: string, now: Date): TemplateContext {
  const title = noteTitleFromRel(relPath);
  return { title, note: title, folder: noteFolderFromRel(relPath), now };
}

export function noteRelFromName(name: string): string {
  const cleaned = name.trim().replace(/\\/g, "/").replace(/^\/+|\/+$/g, "");
  if (!cleaned || cleaned.split("/").some((part) => part === "" || part === "." || part === "..")) {
    throw new Error("Invalid name");
  }
  return cleaned.toLowerCase().endsWith(".md") ? cleaned : `${cleaned}.md`;
}

export function noteAlreadyExists(entries: readonly { relPath: string }[], relPath: string): boolean {
  return entries.some((entry) => entry.relPath === relPath);
}
