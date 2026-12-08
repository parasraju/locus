import type { FlatEntry, ReplaceHit, SearchResult, Settings, Theme, TrashedItem } from "./types";

interface LocusApi {
  settings: {
    get: (key: keyof Settings, fallback: unknown) => Promise<unknown>;
    set: (key: string, value: unknown) => Promise<boolean>;
  };
  vault: {
    recent: () => Promise<string[]>;
    pickFolder: () => Promise<string | null>;
    create: (parent: string, name: string) => Promise<string>;
    seedSample: (folder: string) => Promise<string>;
    open: (path: string) => Promise<{ path: string; count: number }>;
    close: () => Promise<boolean>;
    removeRecent: (path: string) => Promise<boolean>;
  };
  fs: {
    list: () => Promise<FlatEntry[]>;
    read: (relPath: string) => Promise<string | null>;
    write: (relPath: string, content: string) => Promise<boolean>;
    createNote: (relPath: string, content: string) => Promise<boolean>;
    createFolder: (relPath: string) => Promise<boolean>;
    rename: (oldRel: string, newRel: string) => Promise<{ rewritten: number }>;
    trash: (relPath: string) => Promise<boolean>;
    reveal: (relPath: string) => Promise<boolean>;
  };
  trash: {
    list: () => Promise<TrashedItem[]>;
    restore: (trashRel: string) => Promise<{ originalPath: string; date: string }>;
  };
  search: {
    notes: (query: string, opts?: { caseSensitive?: boolean; regex?: boolean; folder?: string }) => Promise<SearchResult[]>;
    files: (query: string) => Promise<Array<{ relPath: string; name: string }>>;
  };
  export: {
    html: (payload: { html: string; defaultName: string }) => Promise<{ written: boolean; filePath?: string }>;
    pdf: (payload: { html: string; defaultName: string }) => Promise<{ written: boolean; filePath?: string }>;
  };
  app: {
    changelog: () => Promise<string>;
  };
  import: {
    plan: (sourcePath: string) => Promise<{
      destination: string;
      fileCount: number;
      conflicts: string[];
      message: string;
    }>;
    apply: () => Promise<{ copied: number; skipped: string[] }>;
    cancel: () => Promise<boolean>;
  };
  replace: {
    preview: (find: string) => Promise<ReplaceHit[]>;
    apply: (find: string, replace: string, paths: string[]) => Promise<Array<{ relPath: string; content: string }>>;
  };
  on: {
    fsChanged: (cb: () => void) => () => void;
    themeToggle: (cb: (theme: Theme) => void) => () => void;
  };
}

declare global {
  interface Window {
    locus?: LocusApi;
  }
}

export function api(): LocusApi {
  if (!window.locus) {
    throw new Error(
      "Locus API unavailable. Run the app via `npm run dev:electron`, not in a plain browser.",
    );
  }
  return window.locus;
}

export const hasApi = Boolean(window.locus);
