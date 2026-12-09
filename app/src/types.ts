export interface FlatEntry {
  relPath: string;
  name: string;
  isDir: boolean;
  size?: number;
  mtime?: number;
  title?: string;
}

export interface TrashedItem {
  trashRel: string;
  originalPath: string;
  date: string;
}

export interface ReplaceHit {
  relPath: string;
  title: string;
  snippet: string;
  count: number;
}

export interface SearchResult {
  relPath: string;
  title: string;
  snippet: string;
  nameMatch: boolean;
  mtime?: number;
  error?: string;
}

export type Theme = "light" | "dark" | "system";
export type LineWidth = "narrow" | "default" | "wide";

export interface Settings {
  theme: Theme;
  recentVaults: string[];
  favorites: string[];
  dailyNoteFolder?: string;
  dailyNotePattern?: string;
  dailyNoteTemplate?: string;
  seenChangelogVersion?: string;
  editorFontSize?: number;
  lineWidth?: LineWidth;
  hasOpenedVault?: boolean;
}

export type EditorMode = "source" | "split" | "reading";

export interface Tab {
  relPath: string;
  name: string;
  mode: EditorMode;
  dirty: boolean;
}

export interface Command {
  id: string;
  title: string;
  category: string;
  hint?: string;
  run: () => void;
}
