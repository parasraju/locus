import type { LineWidth, Theme } from "../types";

/** Editor body size. 16 matches today's `.cm-editor`, so the first open does not shrink notes. */
export const FONT_SIZE_MIN = 12;
export const FONT_SIZE_MAX = 20;
export const FONT_SIZE_DEFAULT = 16;
export const THEME_DEFAULT: Theme = "dark";
export const SETTINGS_STORAGE_NOTE = "Settings are stored locally on this machine.";
export const SETTINGS_NO_MATCH = "No settings match.";
export const THEME_ORDER = ["dark", "light", "system"] as const satisfies readonly Theme[];
export const LINE_WIDTH_DEFAULT: LineWidth = "default";
export const LINE_WIDTH_ORDER = ["narrow", "default", "wide"] as const satisfies readonly LineWidth[];
export const LINE_WIDTH_MEASURE = {
  narrow: "32rem",
  default: "40rem",
  wide: "48rem",
} as const satisfies Record<LineWidth, string>;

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
    id: "line-width",
    category: "editor",
    block: "Text",
    label: "Line width",
    description: "Narrow, Default, and Wide. The editor column and the reading column share this width.",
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

export function filterSettingRows<T extends SettingRow>(rows: readonly T[], query: string): T[] {
  const needle = query.trim().toLowerCase();
  if (!needle) return [...rows];
  return rows.filter((row) => {
    const label = row.label.toLowerCase();
    const description = row.description.toLowerCase();
    return label.includes(needle) || description.includes(needle);
  });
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

export interface SettingValues {
  theme: Theme;
  fontSize: number;
  lineWidth: LineWidth;
}

export function settingShowsReset(id: SettingId, values: SettingValues): boolean {
  switch (id) {
    case "theme":
      return values.theme !== THEME_DEFAULT;
    case "font-size":
      return values.fontSize !== FONT_SIZE_DEFAULT;
    case "line-width":
      return values.lineWidth !== LINE_WIDTH_DEFAULT;
    case "vault-path":
      return false;
    default: {
      const exhaustive: never = id;
      return exhaustive;
    }
  }
}

export function resetSetting(id: SettingId, values: SettingValues): SettingValues {
  switch (id) {
    case "theme":
      return { ...values, theme: THEME_DEFAULT };
    case "font-size":
      return { ...values, fontSize: FONT_SIZE_DEFAULT };
    case "line-width":
      return { ...values, lineWidth: LINE_WIDTH_DEFAULT };
    case "vault-path":
      return values;
    default: {
      const exhaustive: never = id;
      return exhaustive;
    }
  }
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

export function lineWidthValue(value: unknown): LineWidth {
  if (value === "narrow" || value === "default" || value === "wide") return value;
  return LINE_WIDTH_DEFAULT;
}

export function lineWidthMeasure(value: unknown): string {
  return LINE_WIDTH_MEASURE[lineWidthValue(value)];
}

export function stepLineWidth(value: LineWidth, direction: -1 | 1): LineWidth {
  const index = LINE_WIDTH_ORDER.indexOf(lineWidthValue(value));
  const next = index + direction;
  if (next < 0 || next >= LINE_WIDTH_ORDER.length) return LINE_WIDTH_ORDER[index] ?? LINE_WIDTH_DEFAULT;
  return LINE_WIDTH_ORDER[next];
}

export function applyEditorTypography(root: HTMLElement, fontSize: number, lineWidth: LineWidth = LINE_WIDTH_DEFAULT): void {
  const size = clampEditorFontSize(fontSize);
  root.style.setProperty("--locus-editor-font-size", `${size}px`);
  root.style.setProperty("--locus-reading-font-size", `${readingFontSize(size)}px`);
  root.style.setProperty("--measure-locus-read", lineWidthMeasure(lineWidth));
}

export type SettingsFocus = "category" | "theme" | "font" | "width" | "search" | "other";

export type SettingsCommand =
  | { type: "close" }
  | { type: "focus-first" }
  | { type: "category"; category: SettingCategoryId }
  | { type: "theme"; theme: Theme }
  | { type: "font-size"; fontSize: number }
  | { type: "line-width"; lineWidth: LineWidth }
  | { type: "focus-search" }
  | { type: "none" };

export function settingsCommand(input: {
  key: string;
  mod: boolean;
  focus: SettingsFocus;
  category: SettingCategoryId;
  categories: readonly SettingCategoryId[];
  theme: Theme;
  fontSize: number;
  lineWidth?: LineWidth;
}): SettingsCommand {
  const key = input.key;
  if (key === "Escape") return { type: "close" };
  if (input.mod && key.toLowerCase() === "f") return { type: "focus-search" };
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
    if (input.focus === "width") {
      const lineWidth = stepLineWidth(input.lineWidth ?? LINE_WIDTH_DEFAULT, direction);
      if (lineWidth === (input.lineWidth ?? LINE_WIDTH_DEFAULT)) return { type: "none" };
      return { type: "line-width", lineWidth };
    }
  }

  return { type: "none" };
}
