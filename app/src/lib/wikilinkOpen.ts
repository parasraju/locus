import { findNote, type NoteFile } from "./resolveNote.ts";

export function wikilinkClassName(files: readonly NoteFile[] | undefined, note: string): string {
  const missing = files ? findNote(files, note) === null : false;
  const missingClass = missing ? " locus-wikilink-missing" : "";
  return `locus-wikilink underline decoration-dotted${missingClass}`;
}

export function createNoteOffer(name: string): { title: string; body: string; submitLabel: string } {
  return {
    title: "Create note",
    body: `No note named "${name}". Create it in this vault?`,
    submitLabel: "Create note",
  };
}

export type WikilinkTarget =
  | { kind: "note"; relPath: string; heading: string }
  | { kind: "folder"; relPath: string }
  | { kind: "create"; relPath: string; name: string }
  | { kind: "invalid"; name: string };

export function splitWikilinkTarget(target: string): { name: string; heading: string } {
  const hash = target.indexOf("#");
  const name = (hash >= 0 ? target.slice(0, hash) : target).trim();
  const heading = hash >= 0 ? target.slice(hash + 1).trim() : "";
  return { name, heading };
}

export function noteRelForTitle(name: string): string | null {
  const cleaned = name.trim().replace(/\\/g, "/");
  if (!cleaned || cleaned.startsWith("/") || cleaned.includes("\0")) return null;
  const parts = cleaned.split("/");
  if (parts.some((part) => part === "" || part === "." || part === "..")) return null;
  if (parts.some((part) => /[:*?"<>|]/.test(part))) return null;
  const last = parts[parts.length - 1];
  if (!last) return null;
  if (!last.toLowerCase().endsWith(".md")) parts[parts.length - 1] = `${last}.md`;
  return parts.join("/");
}

export function findFolder(files: readonly NoteFile[], name: string): string | null {
  const normalized = name.trim().replace(/\\/g, "/").replace(/\/+$/g, "").toLowerCase();
  if (!normalized) return null;
  const exact = files.find((file) => file.isDir && file.relPath.toLowerCase() === normalized);
  if (exact) return exact.relPath;
  const base = normalized.split("/").pop() ?? normalized;
  const match = files.find((file) => file.isDir && file.name.toLowerCase() === base);
  return match ? match.relPath : null;
}

export function folderRevealPaths(relPath: string): string[] {
  const parts = relPath.split("/").filter((part) => part.length > 0);
  const paths: string[] = [];
  let acc = "";
  for (const part of parts) {
    acc = acc ? `${acc}/${part}` : part;
    paths.push(acc);
  }
  return paths;
}

function displayName(name: string): string {
  const parts = name.replace(/\\/g, "/").split("/");
  const last = parts[parts.length - 1] ?? name;
  return last.replace(/\.md$/i, "");
}

export function resolveWikilink(files: readonly NoteFile[], target: string): WikilinkTarget {
  const { name, heading } = splitWikilinkTarget(target);
  if (!name) return { kind: "invalid", name: target.trim() || target };
  const note = findNote(files, name);
  if (note) return { kind: "note", relPath: note, heading };
  const folder = findFolder(files, name);
  if (folder) return { kind: "folder", relPath: folder };
  const relPath = noteRelForTitle(name);
  if (!relPath) return { kind: "invalid", name };
  return { kind: "create", relPath, name: displayName(name) };
}
