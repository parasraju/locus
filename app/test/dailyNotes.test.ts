import assert from "node:assert/strict";
import test from "node:test";
import {
  DAILY_TEMPLATE_MISSING,
  dailyNoteRelPath,
  normalizeDailyConfig,
  parseDailyNoteDate,
  planDailyNote,
} from "../src/lib/dailyNotes.ts";

const day = new Date(2026, 11, 8, 9, 30);
const nextDay = new Date(2026, 11, 9, 9, 30);

test("daily note settings default to the vault root and YYYY-MM-DD", () => {
  const config = normalizeDailyConfig({});
  assert.equal(config.folder, "");
  assert.equal(config.pattern, "YYYY-MM-DD");
  assert.equal(config.templatePath, "Templates/Daily.md");
  assert.equal(dailyNoteRelPath(config, day), "2026-12-08.md");
});

test("a folder and date pattern choose the daily note path", () => {
  const config = normalizeDailyConfig({
    folder: "Journal",
    pattern: "DD.MM.YYYY",
    templatePath: "Templates/Day.md",
  });
  assert.equal(dailyNoteRelPath(config, day), "Journal/08.12.2026.md");
  assert.equal(dailyNoteRelPath(config, nextDay), "Journal/09.12.2026.md");
  const parsed = parseDailyNoteDate(config, "Journal/08.12.2026.md");
  assert.equal(parsed?.getFullYear(), 2026);
  assert.equal(parsed?.getMonth(), 11);
  assert.equal(parsed?.getDate(), 8);
});

test("a daily note path cannot leave the vault", () => {
  const config = normalizeDailyConfig({ folder: "../outside", templatePath: "../secret.md" });
  assert.equal(config.folder, "");
  assert.equal(config.templatePath, "Templates/Daily.md");
  assert.equal(dailyNoteRelPath(config, day), "2026-12-08.md");
});

test("a missing daily file is created from the template for that day", () => {
  const config = normalizeDailyConfig({ folder: "Journal" });
  const created = planDailyNote({
    config,
    day,
    clock: day,
    exists: false,
    template: "# {{date}} {{title}}\n{{folder}}\n",
  });
  assert.equal(created.create, true);
  assert.equal(created.relPath, "Journal/2026-12-08.md");
  assert.equal(created.body, "# 2026-12-08 2026-12-08\nJournal\n");
  assert.equal(created.notice, null);
});

test("opening the same daily note again does not rewrite it", () => {
  const config = normalizeDailyConfig({});
  const again = planDailyNote({
    config,
    day,
    clock: day,
    exists: true,
    template: "# replaced\n",
  });
  assert.equal(again.create, false);
  assert.equal(again.body, null);
  assert.equal(again.relPath, "2026-12-08.md");
});

test("a missing daily template falls back to a heading", () => {
  const config = normalizeDailyConfig({});
  const created = planDailyNote({
    config,
    day,
    clock: day,
    exists: false,
    template: null,
  });
  assert.equal(created.body, "# 2026-12-08\n\n");
  assert.equal(created.notice, DAILY_TEMPLATE_MISSING);
});
