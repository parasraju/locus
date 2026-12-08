import assert from "node:assert/strict";
import test from "node:test";
import {
  FONT_SIZE_DEFAULT,
  SETTINGS_NO_MATCH,
  SETTINGS_STORAGE_NOTE,
  SETTING_ROWS,
  applyEditorTypography,
  clampEditorFontSize,
  readingFontSize,
  chooseVaultFolder,
  filterSettingRows,
  lineWidthMeasure,
  resetSetting,
  settingShowsReset,
  settingsCommand,
  stepFontSize,
  stepTheme,
} from "../src/lib/settings.ts";

test("a missing font size is 16, and values outside 12 to 20 clamp", () => {
  assert.equal(clampEditorFontSize(undefined), FONT_SIZE_DEFAULT);
  assert.equal(clampEditorFontSize(null), 16);
  assert.equal(clampEditorFontSize("16"), 16);
  assert.equal(clampEditorFontSize(14.5), 16);
  assert.equal(clampEditorFontSize(11), 12);
  assert.equal(clampEditorFontSize(21), 20);
  assert.equal(clampEditorFontSize(16), 16);
  assert.equal(clampEditorFontSize(12), 12);
  assert.equal(clampEditorFontSize(20), 20);
});

test("reading size stays 2px above the editor size", () => {
  assert.equal(readingFontSize(16), 18);
  assert.equal(readingFontSize(12), 14);
  assert.equal(readingFontSize(20), 22);
  assert.equal(readingFontSize(11), 14);
});

test("smaller stops at 12 and larger stops at 20", () => {
  assert.equal(stepFontSize(12, -1), 12);
  assert.equal(stepFontSize(20, 1), 20);
  assert.equal(stepFontSize(16, 1), 17);
  assert.equal(stepTheme("dark", -1), "dark");
  assert.equal(stepTheme("dark", 1), "light");
  assert.equal(stepTheme("light", 1), "system");
  assert.equal(stepTheme("system", 1), "system");
});

test("the editor and reading columns take the chosen size at once", () => {
  const props = new Map<string, string>();
  const root = {
    style: {
      setProperty(name: string, value: string) {
        props.set(name, value);
      },
      getPropertyValue(name: string) {
        return props.get(name) ?? "";
      },
    },
  } as unknown as HTMLElement;
  applyEditorTypography(root, 18);
  assert.equal(root.style.getPropertyValue("--locus-editor-font-size"), "18px");
  assert.equal(root.style.getPropertyValue("--locus-reading-font-size"), "20px");
  applyEditorTypography(root, 14.5);
  assert.equal(root.style.getPropertyValue("--locus-editor-font-size"), "16px");
  assert.equal(root.style.getPropertyValue("--locus-reading-font-size"), "18px");
});

test("arrow keys change the focused theme or font size, and Escape closes", () => {
  const base = {
    mod: false,
    category: "editor" as const,
    categories: ["appearance", "editor"] as const,
    theme: "dark" as const,
    fontSize: 18,
  };
  assert.deepEqual(
    settingsCommand({ ...base, key: "ArrowRight", focus: "font" }),
    { type: "font-size", fontSize: 19 },
  );
  assert.deepEqual(
    settingsCommand({ ...base, key: "ArrowLeft", focus: "theme", theme: "light" }),
    { type: "theme", theme: "dark" },
  );
  assert.deepEqual(settingsCommand({ ...base, key: "Escape", focus: "font" }), { type: "close" });
  assert.deepEqual(
    settingsCommand({ ...base, key: "ArrowDown", focus: "category", category: "appearance" }),
    { type: "category", category: "editor" },
  );
});

test("a settings query matches the label and the description", () => {
  const font = filterSettingRows(SETTING_ROWS, "font").map((row) => row.label);
  const theme = filterSettingRows(SETTING_ROWS, "theme").map((row) => row.label);
  assert.deepEqual(font, ["Font size"]);
  assert.equal(theme.includes("Theme"), true);
  assert.equal(theme.includes("Font size"), false);
  assert.deepEqual(
    filterSettingRows(SETTING_ROWS, "   ").map((row) => row.id),
    SETTING_ROWS.map((row) => row.id),
  );
  assert.deepEqual(filterSettingRows(SETTING_ROWS, "zzzz-no-hit"), []);
  assert.equal(SETTINGS_NO_MATCH, "No settings match.");
  assert.deepEqual(
    settingsCommand({
      key: "f",
      mod: true,
      focus: "theme",
      category: "appearance",
      categories: ["appearance"],
      theme: "dark",
      fontSize: 16,
    }),
    { type: "focus-search" },
  );
});

test("reset appears only off the default and restores that default", () => {
  const base = { theme: "dark" as const, fontSize: 16, lineWidth: "default" as const };
  assert.equal(settingShowsReset("theme", base), false);
  assert.equal(settingShowsReset("theme", { ...base, theme: "light" }), true);
  assert.equal(resetSetting("theme", { ...base, theme: "light" }).theme, "dark");
  assert.equal(settingShowsReset("font-size", { ...base, fontSize: 16 }), false);
  assert.equal(settingShowsReset("font-size", { ...base, fontSize: 18 }), true);
  assert.equal(resetSetting("font-size", { ...base, fontSize: 18 }).fontSize, 16);
  assert.equal(settingShowsReset("line-width", { ...base, lineWidth: "wide" }), true);
  assert.equal(resetSetting("line-width", { ...base, lineWidth: "wide" }).lineWidth, "default");
  assert.equal(settingShowsReset("vault-path", base), false);
});

test("line width default matches today's column, and narrow and wide change it", () => {
  assert.equal(lineWidthMeasure(undefined), "40rem");
  assert.equal(lineWidthMeasure("default"), "40rem");
  assert.equal(lineWidthMeasure("narrow"), "32rem");
  assert.equal(lineWidthMeasure("wide"), "48rem");
  const props = new Map<string, string>();
  const root = {
    style: {
      setProperty(name: string, value: string) {
        props.set(name, value);
      },
      getPropertyValue(name: string) {
        return props.get(name) ?? "";
      },
    },
  } as unknown as HTMLElement;
  applyEditorTypography(root, 16, "narrow");
  assert.equal(root.style.getPropertyValue("--measure-locus-read"), "32rem");
  applyEditorTypography(root, 16, "wide");
  assert.equal(root.style.getPropertyValue("--measure-locus-read"), "48rem");
  const labels = SETTING_ROWS.map((row) => row.label);
  assert.ok(labels.indexOf("Line width") > labels.indexOf("Font size"));
  assert.equal(labels.some((label) => /font family/i.test(label)), false);
});

test("cancelling the folder picker leaves the open vault alone", async () => {
  const opened: string[] = [];
  const result = await chooseVaultFolder({
    pickFolder: async () => null,
    openVault: async (path) => {
      opened.push(path);
    },
  });
  assert.equal(result, "cancelled");
  assert.deepEqual(opened, []);
});

test("a chosen folder opens and becomes the vault path", async () => {
  const opened: string[] = [];
  const result = await chooseVaultFolder({
    pickFolder: async () => "/notes/garden",
    openVault: async (path) => {
      opened.push(path);
    },
  });
  assert.equal(result, "opened");
  assert.deepEqual(opened, ["/notes/garden"]);
  assert.equal(SETTING_ROWS.find((row) => row.id === "vault-path")?.label, "Vault folder");
});

test("settings offers theme and font size, with the system theme description", () => {
  assert.deepEqual(
    SETTING_ROWS.map((row) => row.label),
    ["Theme", "Font size", "Line width", "Vault folder"],
  );
  const theme = SETTING_ROWS.find((row) => row.id === "theme")?.description ?? "";
  const font = SETTING_ROWS.find((row) => row.id === "font-size")?.description ?? "";
  assert.match(theme, /System follows the OS color scheme/);
  assert.match(theme, /remembered after restart/);
  assert.match(font, /12 to 20 px, default 16/);
  assert.match(font, /reading view/);
  assert.equal(SETTINGS_STORAGE_NOTE, "Settings are stored locally on this machine.");
});
