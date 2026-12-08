import { formatDatePattern, renderTemplate, templateContextForNote } from "./templates.ts";

export const DEFAULT_DAILY_FOLDER = "";
export const DEFAULT_DAILY_PATTERN = "YYYY-MM-DD";
export const DEFAULT_DAILY_TEMPLATE = "Templates/Daily.md";
export const DAILY_TEMPLATE_MISSING =
  "Daily note template is missing. Created a heading-only note.";

export interface DailyNoteConfig {
  folder: string;
  pattern: string;
  templatePath: string;
}

export interface DailyNotePlan {
  relPath: string;
  create: boolean;
  body: string | null;
  notice: string | null;
}

const DATE_TOKENS = ["YYYY", "MM", "DD", "HH", "mm", "ss"] as const;

function cleanRel(value: string): string | null {
  const cleaned = value.trim().replace(/\\/g, "/").replace(/^\/+|\/+$/g, "");
  if (!cleaned) return "";
  if (cleaned.split("/").some((part) => part === "" || part === "." || part === "..")) return null;
  return cleaned;
}

function usablePattern(pattern: string): string {
  if (pattern.includes("YYYY") && pattern.includes("MM") && pattern.includes("DD")) return pattern;
  return DEFAULT_DAILY_PATTERN;
}

export function normalizeDailyConfig(raw: {
  folder?: unknown;
  pattern?: unknown;
  templatePath?: unknown;
}): DailyNoteConfig {
  const folder = typeof raw.folder === "string" ? cleanRel(raw.folder) : "";
  const pattern =
    typeof raw.pattern === "string" && raw.pattern.trim() ? raw.pattern.trim() : DEFAULT_DAILY_PATTERN;
  const template =
    typeof raw.templatePath === "string" && raw.templatePath.trim()
      ? cleanRel(raw.templatePath)
      : DEFAULT_DAILY_TEMPLATE;
  return {
    folder: folder ?? "",
    pattern: usablePattern(pattern),
    templatePath: template || DEFAULT_DAILY_TEMPLATE,
  };
}

export function dailyNoteRelPath(config: DailyNoteConfig, day: Date): string {
  const name = `${formatDatePattern(day, config.pattern)}.md`;
  return config.folder ? `${config.folder}/${name}` : name;
}

export function adjacentDailyDay(
  config: DailyNoteConfig,
  activeRel: string | null,
  today: Date,
  delta: number,
): Date {
  const anchor = activeRel ? parseDailyNoteDate(config, activeRel) : null;
  return shiftDays(anchor ?? today, delta);
}

export function shiftDays(day: Date, delta: number): Date {
  const next = new Date(day.getFullYear(), day.getMonth(), day.getDate());
  next.setDate(next.getDate() + delta);
  return next;
}

export function dateWithClock(day: Date, clock: Date): Date {
  return new Date(
    day.getFullYear(),
    day.getMonth(),
    day.getDate(),
    clock.getHours(),
    clock.getMinutes(),
    clock.getSeconds(),
    clock.getMilliseconds(),
  );
}

function patternRegExp(pattern: string): { expression: RegExp; keys: string[] } | null {
  let source = "^";
  const keys: string[] = [];
  let index = 0;
  while (index < pattern.length) {
    const token = DATE_TOKENS.find((item) => pattern.startsWith(item, index));
    if (token) {
      keys.push(token);
      source += token === "YYYY" ? "(\\d{4})" : "(\\d{2})";
      index += token.length;
      continue;
    }
    source += pattern[index].replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
    index += 1;
  }
  if (!keys.includes("YYYY") || !keys.includes("MM") || !keys.includes("DD")) return null;
  return { expression: new RegExp(`${source}$`), keys };
}

export function parseDailyNoteDate(config: DailyNoteConfig, relPath: string): Date | null {
  const slash = relPath.lastIndexOf("/");
  const folder = slash < 0 ? "" : relPath.slice(0, slash);
  const base = slash < 0 ? relPath : relPath.slice(slash + 1);
  if (folder !== config.folder || !base.toLowerCase().endsWith(".md")) return null;
  const compiled = patternRegExp(config.pattern);
  if (!compiled) return null;
  const match = compiled.expression.exec(base.slice(0, -3));
  if (!match) return null;
  const values = new Map<string, number>();
  compiled.keys.forEach((key, keyIndex) => values.set(key, Number(match[keyIndex + 1])));
  const year = values.get("YYYY");
  const month = values.get("MM");
  const day = values.get("DD");
  if (year == null || month == null || day == null) return null;
  const date = new Date(year, month - 1, day);
  if (date.getFullYear() !== year || date.getMonth() !== month - 1 || date.getDate() !== day) return null;
  return date;
}

export function planDailyNote(args: {
  config: DailyNoteConfig;
  day: Date;
  clock: Date;
  exists: boolean;
  template: string | null;
}): DailyNotePlan {
  const relPath = dailyNoteRelPath(args.config, args.day);
  if (args.exists) return { relPath, create: false, body: null, notice: null };
  if (args.template == null) {
    const heading = formatDatePattern(args.day, args.config.pattern);
    return { relPath, create: true, body: `# ${heading}\n\n`, notice: DAILY_TEMPLATE_MISSING };
  }
  const when = dateWithClock(args.day, args.clock);
  return {
    relPath,
    create: true,
    body: renderTemplate(args.template, templateContextForNote(relPath, when)),
    notice: null,
  };
}
