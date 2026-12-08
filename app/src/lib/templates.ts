export interface TemplateContext {
  title: string;
  now: Date;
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

const TOKEN = /\{\{([A-Za-z]+)\}\}/g;

export function renderTemplate(source: string, context: TemplateContext): string {
  return source.replace(TOKEN, (match, name: string) => {
    if (name === "date") return formatIsoDate(context.now);
    if (name === "title") return context.title;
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
