export type ShortcutGroup = "notes" | "tabs" | "editor" | "navigation";
export type ShortcutOs = "mac" | "linux" | "windows";

export interface Shortcut {
  id: string;
  title: string;
  group: ShortcutGroup;
  /** Chord with a Mod token, for Windows and as the fallback. */
  chord: string;
  mac?: string;
  linux?: string;
  key: string;
  shift?: boolean;
  scope: "app" | "editor";
}

export const SHORTCUT_GROUPS = ["notes", "tabs", "editor", "navigation"] as const satisfies readonly ShortcutGroup[];

export const SHORTCUTS = [
  { id: "new-note", title: "New note", group: "notes", chord: "Mod+N", key: "n", scope: "app" },
  { id: "daily", title: "Open daily note", group: "notes", chord: "Mod+J", key: "j", scope: "app" },
  { id: "save", title: "Save note", group: "notes", chord: "Mod+S", key: "s", scope: "app" },
  { id: "open-note", title: "Open note", group: "notes", chord: "Mod+O", key: "o", scope: "app" },
  { id: "search-vault", title: "Search in vault", group: "notes", chord: "Mod+Shift+F", key: "f", shift: true, scope: "app" },
  { id: "close-tab", title: "Close tab", group: "tabs", chord: "Mod+W", key: "w", scope: "app" },
  { id: "bold", title: "Bold", group: "editor", chord: "Mod+B", key: "b", scope: "editor" },
  { id: "italic", title: "Italic", group: "editor", chord: "Mod+I", key: "i", scope: "editor" },
  { id: "undo", title: "Undo", group: "editor", chord: "Mod+Z", key: "z", scope: "editor" },
  { id: "redo", title: "Redo", group: "editor", chord: "Mod+Y", mac: "Mod+Shift+Z", linux: "Mod+Shift+Z", key: "y", scope: "editor" },
  { id: "find", title: "Find in note", group: "editor", chord: "Mod+F", key: "f", scope: "editor" },
  { id: "palette", title: "Command palette", group: "navigation", chord: "Mod+P", key: "p", scope: "app" },
  { id: "cycle-mode", title: "Cycle editor mode", group: "navigation", chord: "Mod+E", key: "e", scope: "app" },
  { id: "toggle-sidebar", title: "Toggle sidebar", group: "navigation", chord: "Mod+Shift+S", key: "s", shift: true, scope: "app" },
  { id: "toggle-panel", title: "Toggle panel", group: "navigation", chord: "Mod+Shift+E", key: "e", shift: true, scope: "app" },
  { id: "toggle-theme", title: "Toggle theme", group: "navigation", chord: "Mod+Shift+L", key: "l", shift: true, scope: "app" },
  { id: "open-settings", title: "Open settings", group: "navigation", chord: "Mod+,", key: ",", scope: "app" },
  { id: "show-shortcuts", title: "Show keyboard shortcuts", group: "navigation", chord: "Mod+/", key: "/", scope: "app" },
] as const satisfies readonly Shortcut[];

export type AppShortcutId = Extract<(typeof SHORTCUTS)[number], { scope: "app" }>["id"];

export function shortcutGroupLabel(group: ShortcutGroup): string {
  switch (group) {
    case "notes":
      return "Notes";
    case "tabs":
      return "Tabs";
    case "editor":
      return "Editor";
    case "navigation":
      return "Navigation";
    default: {
      const exhaustive: never = group;
      return exhaustive;
    }
  }
}

export function chordFor(item: { chord: string; mac?: string; linux?: string }, os: ShortcutOs): string {
  if (os === "mac" && item.mac) return item.mac;
  if (os === "linux" && item.linux) return item.linux;
  return item.chord;
}

export function matchAppShortcut(key: string, shift: boolean): (typeof SHORTCUTS)[number] | null {
  const normalized = key.length === 1 ? key.toLowerCase() : key;
  return (
    SHORTCUTS.find(
      (item) => item.scope === "app" && item.key === normalized && Boolean("shift" in item && item.shift) === shift,
    ) ?? null
  );
}

export function shortcutsInGroup(group: ShortcutGroup): (typeof SHORTCUTS)[number][] {
  return SHORTCUTS.filter((item) => item.group === group);
}
