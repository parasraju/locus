import type { Theme } from "../types";

/** Editor body size. 16 matches today's `.cm-editor`, so the first open does not shrink notes. */
export const FONT_SIZE_MIN = 12;
export const FONT_SIZE_MAX = 20;
export const FONT_SIZE_DEFAULT = 16;
export const THEME_DEFAULT: Theme = "dark";
export const SETTINGS_STORAGE_NOTE = "Settings are stored locally on this machine.";
export const THEME_ORDER = ["dark", "light", "system"] as const satisfies readonly Theme[];

export type SettingCategoryId = "appearance" | "editor" | "files";

export interface SettingRow {
  id: string;
  category: SettingCategoryId;
  block: string;
  label: string;
  description: string;
}

export const SETTING_ROWS = [
  {
    id: "theme",
    category: "appearance",
    block: "Theme",
    label: "Theme",
    description:
      "Dark, Light, and System. System follows the OS color scheme. The change applies at once and is remembered after restart.",
  },
  {
    id: "font-size",
    category: "editor",
    block: "Text",
    label: "Font size",
    description:
      "12 to 20 px, default 16. The size applies to the editor and the reading view, which stays 2 px larger.",
  },
  {
    id: "vault-path",
    category: "files",
    block: "Vault",
    label: "Vault folder",
    description: "The folder Locus has open. Choose a different folder to open it.",
  },
] as const satisfies readonly SettingRow[];

export type SettingId = (typeof SETTING_ROWS)[number]["id"];

const CATEGORY_ORDER = [
  { id: "appearance", label: "Appearance" },
  { id: "editor", label: "Editor" },
  { id: "files", label: "Files and vault" },
] as const satisfies readonly { id: SettingCategoryId; label: string }[];

export function categoriesFor(
  rows: readonly SettingRow[],
): { id: SettingCategoryId; label: string }[] {
  return CATEGORY_ORDER.filter((category) => rows.some((row) => row.category === category.id));
}

export function clampEditorFontSize(value: unknown): number {
  if (typeof value !== "number" || !Number.isInteger(value)) return FONT_SIZE_DEFAULT;
  if (value < FONT_SIZE_MIN) return FONT_SIZE_MIN;
  if (value > FONT_SIZE_MAX) return FONT_SIZE_MAX;
  return value;
}

export function readingFontSize(editorPx: number): number {
  return clampEditorFontSize(editorPx) + 2;
}

export function themeValue(value: unknown): Theme {
  if (value === "light" || value === "dark" || value === "system") return value;
  return THEME_DEFAULT;
}

export function stepTheme(theme: Theme, direction: -1 | 1): Theme {
  const index = THEME_ORDER.indexOf(themeValue(theme));
  const next = index + direction;
  if (next < 0 || next >= THEME_ORDER.length) return THEME_ORDER[index] ?? THEME_DEFAULT;
  return THEME_ORDER[next];
}

export function stepFontSize(size: number, direction: -1 | 1): number {
  return clampEditorFontSize(clampEditorFontSize(size) + direction);
}

export async function chooseVaultFolder(input: {
  pickFolder: () => Promise<string | null>;
  openVault: (path: string) => Promise<void>;
}): Promise<"cancelled" | "opened"> {
  const folder = await input.pickFolder();
  if (!folder) return "cancelled";
  await input.openVault(folder);
  return "opened";
}

export function applyEditorTypography(root: HTMLElement, fontSize: number): void {
  const size = clampEditorFontSize(fontSize);
  root.style.setProperty("--locus-editor-font-size", `${size}px`);
  root.style.setProperty("--locus-reading-font-size", `${readingFontSize(size)}px`);
}

export type SettingsFocus = "category" | "theme" | "font" | "search" | "other";

export type SettingsCommand =
  | { type: "close" }
  | { type: "focus-first" }
  | { type: "category"; category: SettingCategoryId }
  | { type: "theme"; theme: Theme }
  | { type: "font-size"; fontSize: number }
  | { type: "none" };

export function settingsCommand(input: {
  key: string;
  mod: boolean;
  focus: SettingsFocus;
  category: SettingCategoryId;
  categories: readonly SettingCategoryId[];
  theme: Theme;
  fontSize: number;
}): SettingsCommand {
  const key = input.key;
  if (key === "Escape") return { type: "close" };
  if (input.mod && key === ",") return { type: "focus-first" };

  if (key === "ArrowUp" || key === "ArrowDown") {
    if (input.focus === "search") return { type: "none" };
    const index = input.categories.indexOf(input.category);
    const next = index + (key === "ArrowDown" ? 1 : -1);
    const category = input.categories[next];
    if (!category || category === input.category) return { type: "none" };
    return { type: "category", category };
  }

  if (key === "ArrowLeft" || key === "ArrowRight") {
    const direction = key === "ArrowRight" ? 1 : -1;
    if (input.focus === "theme") {
      const theme = stepTheme(input.theme, direction);
      if (theme === input.theme) return { type: "none" };
      return { type: "theme", theme };
    }
    if (input.focus === "font") {
      const fontSize = stepFontSize(input.fontSize, direction);
      if (fontSize === input.fontSize) return { type: "none" };
      return { type: "font-size", fontSize };
    }
  }

  return { type: "none" };
}
