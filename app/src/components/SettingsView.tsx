import { useEffect, useRef, useState } from "react";
import type { KeyboardEvent as ReactKeyboardEvent } from "react";
import type { LineWidth, Theme } from "../types";
import {
  LINE_WIDTH_ORDER,
  SETTING_ROWS,
  SETTINGS_NO_MATCH,
  SETTINGS_STORAGE_NOTE,
  categoriesFor,
  filterSettingRows,
  resetSetting,
  settingsCommand,
  settingShowsReset,
  stepFontSize,
  type SettingCategoryId,
  type SettingId,
  type SettingsFocus,
} from "../lib/settings";

interface SettingsViewProps {
  open: boolean;
  theme: Theme;
  fontSize: number;
  lineWidth: LineWidth;
  vaultPath: string | null;
  focusTick: number;
  onTheme: (theme: Theme) => void;
  onFontSize: (fontSize: number) => void;
  onLineWidth: (lineWidth: LineWidth) => void;
  onChangeVault: () => void;
  onClose: () => void;
}

const THEME_LABEL: Record<Theme, string> = {
  dark: "Dark",
  light: "Light",
  system: "System",
};

export function SettingsView(props: SettingsViewProps) {
  const dialogRef = useRef<HTMLDivElement>(null);
  const [category, setCategory] = useState<SettingCategoryId>("appearance");
  const [focus, setFocus] = useState<SettingsFocus>("search");
  const [query, setQuery] = useState("");
  const matched = filterSettingRows(SETTING_ROWS, query);
  const categories = categoriesFor(matched);
  const activeCategory = categories.some((item) => item.id === category)
    ? category
    : (categories[0]?.id ?? category);
  const categoryIds = categories.map((item) => item.id);

  useEffect(() => {
    if (!props.open) return;
    const root = dialogRef.current;
    if (!root) return;
    const search = root.querySelector<HTMLElement>("[data-settings-focus='search']");
    if (search) {
      search.focus();
      setFocus("search");
      return;
    }
    const selected = root.querySelector<HTMLElement>("[data-settings-focus='theme'][aria-checked='true']");
    const first = selected ?? root.querySelector<HTMLElement>("[data-settings-focus='theme']");
    first?.focus();
    setFocus("theme");
  }, [props.open, props.focusTick]);

  useEffect(() => {
    if (!props.open) return;
    function onKey(event: globalThis.KeyboardEvent) {
      if (event.key !== "Escape") return;
      event.preventDefault();
      props.onClose();
    }
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [props.open, props.onClose]);

  if (!props.open) return null;

  const rows = matched.filter((row) => row.category === activeCategory);
  const blocks = groupBlocks(rows);

  function onKeyDown(event: ReactKeyboardEvent<HTMLDivElement>) {
    if (event.key === "Tab") {
      trapTab(dialogRef.current, event);
      return;
    }
    const command = settingsCommand({
      key: event.key,
      mod: event.ctrlKey || event.metaKey,
      focus,
      category: activeCategory,
      categories: categoryIds,
      theme: props.theme,
      fontSize: props.fontSize,
      lineWidth: props.lineWidth,
    });
    if (command.type === "none") return;
    event.preventDefault();
    if (command.type === "close") props.onClose();
    else if (command.type === "focus-first" || command.type === "focus-search") {
      const search = dialogRef.current?.querySelector<HTMLElement>("[data-settings-focus='search']");
      search?.focus();
      setFocus("search");
    } else if (command.type === "category") {
      setCategory(command.category);
      setFocus("category");
      dialogRef.current?.querySelector<HTMLElement>(`[data-category='${command.category}']`)?.focus();
    } else if (command.type === "theme") props.onTheme(command.theme);
    else if (command.type === "font-size") props.onFontSize(command.fontSize);
    else if (command.type === "line-width") props.onLineWidth(command.lineWidth);
  }

  return (
    <div
      className="locus-anim-fade fixed inset-0 z-50 flex items-center justify-center bg-locus-overlay p-4"
      onClick={props.onClose}
    >
      <div
        ref={dialogRef}
        role="dialog"
        aria-modal="true"
        aria-label="Settings"
        className="locus-anim-pop flex max-h-[min(640px,100%)] w-full max-w-[720px] flex-col overflow-hidden rounded-locus-xl border border-locus-border bg-locus-surface p-4 shadow-locus-pop sm:flex-row"
        onClick={(event) => event.stopPropagation()}
        onKeyDown={onKeyDown}
      >
        <div className="sm:w-44 sm:shrink-0 sm:border-r sm:border-locus-border sm:pr-4">
          <h2 className="text-locus-ui font-semibold text-locus-ink">Settings</h2>
          <input
            aria-label="Filter settings"
            placeholder="Filter settings"
            data-settings-focus="search"
            className="mt-3 h-8 w-full rounded-locus-md border border-locus-border bg-locus-bg px-2 text-locus-ui text-locus-ink placeholder:text-locus-ink-muted"
            value={query}
            onChange={(event) => setQuery(event.target.value)}
            onFocus={() => setFocus("search")}
          />
          <div className="mt-3 flex gap-1 sm:flex-col" role="tablist" aria-label="Settings categories">
            {categories.map((item) => (
              <button
                key={item.id}
                type="button"
                role="tab"
                aria-selected={item.id === activeCategory}
                data-settings-focus="category"
                data-category={item.id}
                className={`rounded-locus-md px-2 py-1.5 text-left text-locus-ui ${
                  item.id === activeCategory
                    ? "bg-locus-accent-soft font-medium text-locus-ink"
                    : "text-locus-ink-secondary hover:bg-locus-surface-hover hover:text-locus-ink"
                }`}
                onClick={() => setCategory(item.id)}
                onFocus={() => setFocus("category")}
              >
                {item.label}
              </button>
            ))}
          </div>
        </div>
        <div className="mt-4 min-w-0 flex-1 sm:mt-0 sm:pl-4">
          <p className="mb-4 text-locus-meta text-locus-ink-muted">{SETTINGS_STORAGE_NOTE}</p>
          {matched.length === 0 && (
            <p className="text-locus-ui text-locus-ink-secondary">{SETTINGS_NO_MATCH}</p>
          )}
          {blocks.map((block) => (
            <section key={block.name} className="mb-6 last:mb-0">
              <div className="locus-section-label px-0">{block.name}</div>
              <div className="mt-2 flex flex-col gap-4">
                {block.rows.map((row) => {
                  const values = { theme: props.theme, fontSize: props.fontSize, lineWidth: props.lineWidth };
                  return (
                  <div key={row.id} className="flex items-start justify-between gap-3">
                    <div className="min-w-0">
                    <div className="text-locus-ui font-medium text-locus-ink">{row.label}</div>
                    <p className="mt-1 text-locus-meta text-locus-ink-muted">{row.description}</p>
                    <div className="mt-2">
                      <SettingControl
                        id={row.id}
                        theme={props.theme}
                        fontSize={props.fontSize}
                        lineWidth={props.lineWidth}
                        vaultPath={props.vaultPath}
                        onTheme={props.onTheme}
                        onFontSize={props.onFontSize}
                        onLineWidth={props.onLineWidth}
                        onChangeVault={props.onChangeVault}
                        onFocus={setFocus}
                      />
                    </div>
                    </div>
                    {settingShowsReset(row.id, values) && (
                      <button
                        type="button"
                        className="shrink-0 text-locus-ui text-locus-accent-text"
                        onClick={() => {
                          const next = resetSetting(row.id, values);
                          if (row.id === "theme") props.onTheme(next.theme);
                          else if (row.id === "font-size") props.onFontSize(next.fontSize);
                          else if (row.id === "line-width") props.onLineWidth(next.lineWidth);
                        }}
                      >
                        Reset
                      </button>
                    )}
                  </div>
                  );
                })}
              </div>
            </section>
          ))}
        </div>
      </div>
    </div>
  );
}

function SettingControl(props: {
  id: SettingId;
  theme: Theme;
  fontSize: number;
  lineWidth: LineWidth;
  vaultPath: string | null;
  onTheme: (theme: Theme) => void;
  onFontSize: (fontSize: number) => void;
  onLineWidth: (lineWidth: LineWidth) => void;
  onChangeVault: () => void;
  onFocus: (focus: SettingsFocus) => void;
}) {
  switch (props.id) {
    case "theme":
      return (
        <div role="radiogroup" aria-label="Theme" className="inline-flex rounded-locus-md border border-locus-border p-0.5">
          {(["dark", "light", "system"] as const).map((theme) => (
            <button
              key={theme}
              type="button"
              role="radio"
              aria-checked={props.theme === theme}
              data-settings-focus="theme"
              className={`rounded-locus-sm px-3 py-1 text-locus-ui ${
                props.theme === theme
                  ? "bg-locus-accent-soft font-medium text-locus-ink"
                  : "text-locus-ink-secondary hover:bg-locus-surface-hover hover:text-locus-ink"
              }`}
              onClick={() => props.onTheme(theme)}
              onFocus={() => props.onFocus("theme")}
            >
              {THEME_LABEL[theme]}
            </button>
          ))}
        </div>
      );
    case "font-size":
      return (
        <div className="inline-flex items-center gap-2">
          <button
            type="button"
            data-settings-focus="font"
            className="rounded-locus-md border border-locus-border px-3 py-1 text-locus-ui text-locus-ink-secondary hover:bg-locus-surface-hover hover:text-locus-ink"
            onClick={() => props.onFontSize(stepFontSize(props.fontSize, -1))}
            onFocus={() => props.onFocus("font")}
          >
            Smaller
          </button>
          <input
            readOnly
            inputMode="numeric"
            aria-label="Font size"
            data-settings-focus="font"
            className="h-8 w-12 rounded-locus-md border border-locus-border bg-transparent text-center text-locus-ui text-locus-ink"
            value={props.fontSize}
            onFocus={() => props.onFocus("font")}
          />
          <button
            type="button"
            data-settings-focus="font"
            className="rounded-locus-md border border-locus-border px-3 py-1 text-locus-ui text-locus-ink-secondary hover:bg-locus-surface-hover hover:text-locus-ink"
            onClick={() => props.onFontSize(stepFontSize(props.fontSize, 1))}
            onFocus={() => props.onFocus("font")}
          >
            Larger
          </button>
        </div>
      );
    case "line-width":
      return (
        <div role="radiogroup" aria-label="Line width" className="inline-flex rounded-locus-md border border-locus-border p-0.5">
          {LINE_WIDTH_ORDER.map((width) => (
            <button
              key={width}
              type="button"
              role="radio"
              aria-checked={props.lineWidth === width}
              data-settings-focus="width"
              className={`rounded-locus-sm px-3 py-1 text-locus-ui capitalize ${
                props.lineWidth === width
                  ? "bg-locus-accent-soft font-medium text-locus-ink"
                  : "text-locus-ink-secondary hover:bg-locus-surface-hover hover:text-locus-ink"
              }`}
              onClick={() => props.onLineWidth(width)}
              onFocus={() => props.onFocus("width")}
            >
              {width}
            </button>
          ))}
        </div>
      );
    case "vault-path":
      return (
        <div className="flex min-w-0 flex-col items-start gap-2">
          <p className="max-w-full truncate font-mono text-locus-meta text-locus-ink-secondary" title={props.vaultPath ?? undefined}>
            {props.vaultPath ?? "No vault open"}
          </p>
          <button
            type="button"
            className="rounded-locus-md border border-locus-border px-3 py-1 text-locus-ui text-locus-ink-secondary hover:bg-locus-surface-hover hover:text-locus-ink"
            onClick={props.onChangeVault}
          >
            Change folder
          </button>
        </div>
      );
    default: {
      const exhaustive: never = props.id;
      return exhaustive;
    }
  }
}

function groupBlocks(rows: readonly (typeof SETTING_ROWS)[number][]): { name: string; rows: (typeof SETTING_ROWS)[number][] }[] {
  const blocks: { name: string; rows: (typeof SETTING_ROWS)[number][] }[] = [];
  for (const row of rows) {
    const current = blocks[blocks.length - 1];
    if (current && current.name === row.block) current.rows.push(row);
    else blocks.push({ name: row.block, rows: [row] });
  }
  return blocks;
}

function trapTab(root: HTMLElement | null, event: ReactKeyboardEvent<HTMLDivElement>) {
  if (!root) return;
  const items = [...root.querySelectorAll<HTMLElement>("button, input, [tabindex]:not([tabindex='-1'])")].filter(
    (item) => !item.hasAttribute("disabled"),
  );
  if (items.length === 0) return;
  const first = items[0];
  const last = items[items.length - 1];
  if (!first || !last) return;
  if (event.shiftKey && document.activeElement === first) {
    event.preventDefault();
    last.focus();
  } else if (!event.shiftKey && document.activeElement === last) {
    event.preventDefault();
    first.focus();
  }
}
