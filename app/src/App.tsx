import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { elapsedMs, formatFirstNoteTiming, monotonicNow } from "../electron/startupTiming.js";
import { api, hasApi } from "./api";
import type { Command, EditorMode, FlatEntry, LineWidth, Tab, Theme } from "./types";
import { applyTaskToggle, explorerRowLabel, titleOf } from "./lib/format";
import {
  DEFAULT_DAILY_FOLDER,
  DEFAULT_DAILY_PATTERN,
  DEFAULT_DAILY_TEMPLATE,
  adjacentDailyDay,
  dailyNoteRelPath,
  normalizeDailyConfig,
  planDailyNote,
  type DailyNoteConfig,
} from "./lib/dailyNotes";
import { buildTagTree, notesWithTag } from "./lib/tags";
import {
  TEMPLATES_MISSING,
  listTemplates,
  noteAlreadyExists,
  noteRelFromName,
  renderTemplate,
  templateContextForNote,
  templatesFolderExists,
} from "./lib/templates";
import { createNoteOffer, resolveWikilink } from "./lib/wikilinkOpen";
import katexCss from "katex/dist/katex.min.css?raw";
import { exportStyles, noteExportDocument, renderMermaidSvg } from "./lib/exportDocument";

const noteExportCss = exportStyles(katexCss);
import type { ToolbarFormat } from "./lib/formatActions";
import { currentModPlatform, shortcutLabel } from "./lib/modKey";
import { matchAppShortcut, type AppShortcutId } from "./lib/shortcuts";
import { vaultErrorMessage, vaultFailureKind, type VaultFailureKind } from "./lib/vaultError";
import { applyEditorTypography, chooseVaultFolder, clampEditorFontSize, FONT_SIZE_DEFAULT, LINE_WIDTH_DEFAULT, lineWidthValue, themeValue } from "./lib/settings";
import { VaultGate } from "./components/VaultGate";
import { SettingsView } from "./components/SettingsView";
import { ShortcutsPanel } from "./components/ShortcutsPanel";
import { Explorer } from "./components/Explorer";
import { SearchPane } from "./components/SearchPane";
import { EditorPane, type EditorPaneHandle } from "./components/EditorPane";
import { CommandPalette } from "./components/CommandPalette";
import { StatusBar } from "./components/StatusBar";
import { RightPanel } from "./components/RightPanel";
import { Toolbar } from "./components/Toolbar";
import { PromptModal, type PromptRequest } from "./components/PromptModal";
import { ChoiceList, type ChoiceRequest } from "./components/ChoiceList";
import { DailyNoteSettings } from "./components/DailyNoteSettings";
import { ReplaceDialog } from "./components/ReplaceDialog";
import { AssistantPanel } from "./components/AssistantPanel";
import { EmptyState } from "./components/EmptyState";
import { WhatsNewPanel } from "./components/WhatsNewPanel";
import { changelogSection, shouldShowWhatsNew } from "./lib/whatsNew";
import pkg from "../package.json";
import { X } from "lucide-react";

interface Toast {
  id: number;
  message: string;
  kind: "info" | "error";
}

const MODE_ORDER: EditorMode[] = ["source", "split", "reading"];

function systemPrefersDark(): boolean {
  return window.matchMedia("(prefers-color-scheme: dark)").matches;
}

export default function App() {
  const [ready, setReady] = useState(false);
  const [noApi, setNoApi] = useState(false);
  const [theme, setTheme] = useState<Theme>("dark");
  const [fontSize, setFontSize] = useState(FONT_SIZE_DEFAULT);
  const [lineWidth, setLineWidth] = useState<LineWidth>(LINE_WIDTH_DEFAULT);
  const [settingsOpen, setSettingsOpen] = useState(false);
  const [settingsFocusTick, setSettingsFocusTick] = useState(0);
  const [shortcutsOpen, setShortcutsOpen] = useState(false);
  const [vault, setVault] = useState<string | null>(null);
  const [files, setFiles] = useState<FlatEntry[]>([]);
  const [tabs, setTabs] = useState<Tab[]>([]);
  const [activeRel, setActiveRel] = useState<string | null>(null);
  const [content, setContent] = useState("");
  const [dirty, setDirty] = useState(false);
  const [showSidebar, setShowSidebar] = useState(true);
  const [showRight, setShowRight] = useState(true);
  const [paletteOpen, setPaletteOpen] = useState(false);
  const [paletteMode, setPaletteMode] = useState<"commands" | "files">("commands");
  const [searchOpen, setSearchOpen] = useState(false);
  const [searchFocus, setSearchFocus] = useState(0);
  const [favorites, setFavorites] = useState<string[]>([]);
  const [toasts, setToasts] = useState<Toast[]>([]);
  const [vaultError, setVaultError] = useState<{ path: string; message: string; kind: VaultFailureKind } | null>(null);
  const [firstRun, setFirstRun] = useState(false);
  const [prompt, setPrompt] = useState<PromptRequest | null>(null);
  const [choice, setChoice] = useState<ChoiceRequest | null>(null);
  const [dailyConfig, setDailyConfig] = useState<DailyNoteConfig>({
    folder: DEFAULT_DAILY_FOLDER,
    pattern: DEFAULT_DAILY_PATTERN,
    templatePath: DEFAULT_DAILY_TEMPLATE,
  });
  const [dailySettingsOpen, setDailySettingsOpen] = useState(false);
  const [selectedTag, setSelectedTag] = useState<string | null>(null);
  const [tagNotes, setTagNotes] = useState<{ relPath: string; content: string }[]>([]);
  const tagCache = useRef(new Map<string, { mtime: number; content: string }>());
  const [assistantOpen, setAssistantOpen] = useState(false);
  const [whatsNew, setWhatsNew] = useState<string | null>(null);
  const [replaceOpen, setReplaceOpen] = useState(false);
  const [toolbarHover, setToolbarHover] = useState(false);
  const [toolbarTyping, setToolbarTyping] = useState(false);
  const [toolbarFocusWithin, setToolbarFocusWithin] = useState(false);
  const editorRef = useRef<EditorPaneHandle | null>(null);
  const vaultOpenRef = useRef(false);
  const settingsOpenRef = useRef(false);
  const settingsOpener = useRef<HTMLElement | null>(null);
  settingsOpenRef.current = settingsOpen;
  const firstNoteRender = useRef<{
    started: ReturnType<typeof monotonicNow>;
    relPath: string;
  } | null>(null);
  const [firstNoteRenderId, setFirstNoteRenderId] = useState(0);
  const [headingJump, setHeadingJump] = useState<{ rel: string; heading: string; id: number } | null>(null);
  const headingSeq = useRef(0);
  const [folderReveal, setFolderReveal] = useState<{ relPath: string; nonce: number } | null>(null);
  const folderRevealSeq = useRef(0);

  const dark = theme === "dark" || (theme === "system" && systemPrefersDark());

  // ---- theme ----
  useEffect(() => {
    document.documentElement.dataset.theme = dark ? "dark" : "light";
  }, [dark]);

  useEffect(() => {
    if (!ready || !hasApi) return;
    let cancelled = false;
    (async () => {
      const seen = await api().settings.get("seenChangelogVersion", "");
      const seenVersion = typeof seen === "string" ? seen : "";
      if (!shouldShowWhatsNew(seenVersion, pkg.version)) return;
      const markdown = await api().app.changelog();
      const section = changelogSection(typeof markdown === "string" ? markdown : "", pkg.version);
      if (!section || cancelled) return;
      setWhatsNew(section);
    })().catch(() => {});
    return () => {
      cancelled = true;
    };
  }, [ready]);

  useEffect(() => {
    applyEditorTypography(document.documentElement, fontSize, lineWidth);
  }, [fontSize, lineWidth]);

  function dismissWhatsNew() {
    setWhatsNew(null);
    if (hasApi) void api().settings.set("seenChangelogVersion", pkg.version);
  }

  useEffect(() => {
    if (!hasApi) {
      setNoApi(true);
      setReady(true);
      return;
    }
    (async () => {
      const t = themeValue(await api().settings.get("theme", "dark"));
      setTheme(t);
      const storedFont = await api().settings.get("editorFontSize", FONT_SIZE_DEFAULT);
      setFontSize(clampEditorFontSize(storedFont));
      setLineWidth(lineWidthValue(await api().settings.get("lineWidth", LINE_WIDTH_DEFAULT)));
      const favs = (await api().settings.get("favorites", [])) as string[];
      setFavorites(favs);
      const seen = Boolean(await api().settings.get("hasOpenedVault", false));
      const recents = await api().vault.recent();
      const recentList = Array.isArray(recents) ? recents.filter((item): item is string => typeof item === "string") : [];
      const returning = seen || recentList.length > 0;
      setFirstRun(!returning);
      setReady(true);
      const lastVault = recentList[0];
      if (returning && lastVault) await openVault(lastVault);
    })();
  }, []);

  useEffect(() => {
    if (!hasApi) return;
    return api().on.themeToggle((t) => {
      setTheme(t);
      api().settings.set("theme", t);
    });
  }, []);

  useEffect(() => {
    if (!hasApi) return;
    return api().on.fsChanged(() => {
      refreshFiles();
    });
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [vault]);

  useEffect(() => {
    if (!vault) return;
    let cancelled = false;
    const markdown = files.filter((file) => !file.isDir && file.name.endsWith(".md"));
    (async () => {
      const next: { relPath: string; content: string }[] = [];
      const live = new Set<string>();
      for (const file of markdown) {
        live.add(file.relPath);
        const cached = tagCache.current.get(file.relPath);
        const text =
          cached && cached.mtime === (file.mtime ?? 0)
            ? cached.content
            : ((await api().fs.read(file.relPath)) ?? "");
        if (cancelled) return;
        tagCache.current.set(file.relPath, { mtime: file.mtime ?? 0, content: text });
        next.push({ relPath: file.relPath, content: text });
      }
      for (const key of [...tagCache.current.keys()]) {
        if (!live.has(key)) tagCache.current.delete(key);
      }
      if (!cancelled) setTagNotes(next);
    })();
    return () => {
      cancelled = true;
    };
  }, [files, vault]);

  useEffect(() => {
    if (!selectedTag) return;
    const exists = (nodes: ReturnType<typeof buildTagTree>): boolean =>
      nodes.some((node) => node.path === selectedTag || exists(node.children));
    if (!exists(buildTagTree(tagNotes))) setSelectedTag(null);
  }, [tagNotes, selectedTag]);

  useEffect(() => {
    const mark = firstNoteRender.current;
    if (!mark) return;
    firstNoteRender.current = null;
    console.info(formatFirstNoteTiming(elapsedMs(mark.started)));
  }, [firstNoteRenderId]);

  const toast = useCallback((message: string, kind: "info" | "error" = "info") => {
    const id = Date.now() + Math.random();
    setToasts((t) => [...t, { id, message, kind }]);
    setTimeout(() => setToasts((t) => t.filter((x) => x.id !== id)), 4000);
  }, []);

  // ---- vault ----
  async function refreshFiles(): Promise<FlatEntry[]> {
    // `vault` state is still null in the same turn that opens it. The main
    // process already has the vault, so the ref — set before this call — is
    // the signal that a list is meaningful.
    if (!vaultOpenRef.current) return [];
    try {
      const list = await api().fs.list();
      setFiles(list);
      return list;
    } catch (e) {
      toast(String((e as Error).message ?? e), "error");
      return [];
    }
  }

  function closeVault() {
    firstNoteRender.current = null;
    vaultOpenRef.current = false;
    tagCache.current.clear();
    setTagNotes([]);
    setSelectedTag(null);
    setFiles([]);
    setTabs([]);
    setSearchOpen(false);
    setReplaceOpen(false);
    setSettingsOpen(false);
    setShortcutsOpen(false);
    setActiveRel(null);
    setContent("");
    contentRef.current = "";
    setDirty(false);
    dirtyRef.current = false;
    api().vault.close().then(() => setVault(null));
  }

  async function openVault(path: string) {
    try {
      setVaultError(null);
      const res = await api().vault.open(path);
      setFirstRun(false);
      if (hasApi) void api().settings.set("hasOpenedVault", true);
      const openedAt = monotonicNow();
      vaultOpenRef.current = true;
      setVault(res.path);
      setTabs([]);
      setActiveRel(null);
      setContent("");
      setDirty(false);
      const list = await refreshFiles();
      const welcome = list.find((f) => !f.isDir && f.name === "Welcome.md");
      const first = list.find((f) => !f.isDir && f.name.endsWith(".md"));
      const note = welcome ?? first;
      if (!note) {
        firstNoteRender.current = null;
        return;
      }
      firstNoteRender.current = { started: openedAt, relPath: note.relPath };
      await openNote(note.relPath);
    } catch (e) {
      firstNoteRender.current = null;
      const message = vaultErrorMessage(e);
      setVaultError({ path, message, kind: vaultFailureKind(e) });
      if (vaultOpenRef.current) toast(message, "error");
    }
  }

  async function openNote(relPath: string) {
    if (!vaultOpenRef.current) return;
    try {
      await persistLeaving(relPath);
      setTabs((prev) => {
        const existing = prev.find((t) => t.relPath === relPath);
        if (existing) return prev;
        return [...prev, { relPath, name: relPath.split("/").pop() ?? relPath, mode: "source", dirty: false }];
      });
      setActiveRel(relPath);
      const c = await api().fs.read(relPath);
      setContent(c ?? "");
      contentRef.current = c ?? "";
      setDirty(false);
      dirtyRef.current = false;
      if (firstNoteRender.current?.relPath === relPath) {
        setFirstNoteRenderId((id) => id + 1);
      }
    } catch (e) {
      if (firstNoteRender.current?.relPath === relPath) firstNoteRender.current = null;
      toast(String((e as Error).message ?? e), "error");
    }
  }

  const saveTimer = useRef<ReturnType<typeof setTimeout> | null>(null);
  const saveEpoch = useRef(0);
  function scheduleSave(relPath: string, text: string) {
    if (saveTimer.current) clearTimeout(saveTimer.current);
    const epoch = ++saveEpoch.current;
    saveTimer.current = setTimeout(() => {
      saveTimer.current = null;
      api()
        .fs.write(relPath, text)
        .then((ok) => {
          if (epoch !== saveEpoch.current) return;
          if (ok) {
            setTabs((prev) => prev.map((t) => (t.relPath === relPath ? { ...t, dirty: false } : t)));
            if (activeRelRef.current === relPath) {
              dirtyRef.current = false;
              setDirty(false);
            }
          } else {
            toast("Save failed — changes kept in memory", "error");
          }
        })
        .catch(() => toast("Save failed — changes kept in memory", "error"));
    }, 800);
  }

  function handleChange(relPath: string, next: string) {
    if (activeRelRef.current === relPath) {
      contentRef.current = next;
      dirtyRef.current = true;
      setContent(next);
      setDirty(true);
    }
    setTabs((prev) => prev.map((t) => (t.relPath === relPath ? { ...t, dirty: true } : t)));
    scheduleSave(relPath, next);
  }

  async function persistLeaving(nextRel: string) {
    const leaving = activeRelRef.current;
    if (!leaving || leaving === nextRel) return;
    editorRef.current?.flush();
    if (!dirtyRef.current) return;
    if (saveTimer.current) clearTimeout(saveTimer.current);
    saveTimer.current = null;
    saveEpoch.current += 1;
    const text = contentRef.current;
    dirtyRef.current = false;
    try {
      await api().fs.write(leaving, text);
      setTabs((prev) => prev.map((t) => (t.relPath === leaving ? { ...t, dirty: false } : t)));
    } catch (error) {
      dirtyRef.current = true;
      setDirty(true);
      throw error;
    }
  }

  const contentRef = useRef(content);
  contentRef.current = content;
  const filesRef = useRef(files);
  filesRef.current = files;
  const activeRelRef = useRef(activeRel);
  activeRelRef.current = activeRel;
  const dirtyRef = useRef(dirty);
  dirtyRef.current = dirty;

  function requestSave() {
    if (saveTimer.current) clearTimeout(saveTimer.current);
    saveTimer.current = null;
    const rel = activeRelRef.current;
    if (!rel || !dirtyRef.current) return;
    const epoch = ++saveEpoch.current;
    const text = contentRef.current;
    api()
      .fs.write(rel, text)
      .then((ok) => {
        if (epoch !== saveEpoch.current) return;
        if (ok) {
          dirtyRef.current = false;
          setDirty(false);
          setTabs((prev) => prev.map((t) => (t.relPath === rel ? { ...t, dirty: false } : t)));
        } else {
          toast("Save failed — changes kept in memory", "error");
        }
      })
      .catch(() => toast("Save failed — changes kept in memory", "error"));
  }

  function closeTab(relPath: string) {
    if (relPath === activeRelRef.current) {
      editorRef.current?.flush();
      if (dirtyRef.current) {
        if (saveTimer.current) clearTimeout(saveTimer.current);
        saveTimer.current = null;
        saveEpoch.current += 1;
        const text = contentRef.current;
        api().fs.write(relPath, text).catch(() => toast("Save failed", "error"));
      }
    }
    setTabs((prev) => {
      const next = prev.filter((t) => t.relPath !== relPath);
      if (activeRelRef.current === relPath) {
        const neighbor = next[next.length - 1];
        if (neighbor) {
          setActiveRel(neighbor.relPath);
          api()
            .fs.read(neighbor.relPath)
            .then((c) => {
              if (activeRelRef.current !== neighbor.relPath) return;
              contentRef.current = c ?? "";
              setContent(c ?? "");
              dirtyRef.current = false;
              setDirty(false);
            })
            .catch(() => toast("Could not open the next note", "error"));
        } else {
          setActiveRel(null);
          contentRef.current = "";
          setContent("");
          dirtyRef.current = false;
          setDirty(false);
        }
      }
      return next;
    });
  }

  function cycleMode() {
    const tab = tabs.find((t) => t.relPath === activeRel);
    if (!tab) return;
    const next = MODE_ORDER[(MODE_ORDER.indexOf(tab.mode) + 1) % MODE_ORDER.length];
    setTabs((prev) => prev.map((t) => (t.relPath === activeRel ? { ...t, mode: next } : t)));
  }

  function changeTheme(next: Theme) {
    setTheme(next);
    if (hasApi) api().settings.set("theme", next);
  }

  function changeFontSize(next: number) {
    const size = clampEditorFontSize(next);
    setFontSize(size);
    if (hasApi) api().settings.set("editorFontSize", size);
  }

  function changeLineWidth(next: LineWidth) {
    const width = lineWidthValue(next);
    setLineWidth(width);
    if (hasApi) api().settings.set("lineWidth", width);
  }

  function toggleTheme() {
    const next: Theme = theme === "dark" ? "light" : theme === "light" ? "system" : "dark";
    changeTheme(next);
  }

  async function changeVaultFolder() {
    await chooseVaultFolder({
      pickFolder: () => api().vault.pickFolder(),
      openVault: (path) => openVault(path),
    });
  }

  function openSettings() {
    if (!vaultOpenRef.current) return;
    setShortcutsOpen(false);
    setPaletteOpen(false);
    settingsOpener.current = document.activeElement instanceof HTMLElement ? document.activeElement : null;
    setSettingsOpen(true);
    setSettingsFocusTick((n) => n + 1);
  }

  function closeSettings() {
    setSettingsOpen(false);
    const rel = activeRel;
    const mode = tabs.find((t) => t.relPath === rel)?.mode ?? "source";
    const opener = settingsOpener.current;
    requestAnimationFrame(() => {
      if (!rel) {
        opener?.focus();
        return;
      }
      if (mode === "reading") editorRef.current?.focusReading();
      else editorRef.current?.focus();
    });
  }

  function openCommandPalette(mode: "commands" | "files") {
    setSettingsOpen(false);
    setShortcutsOpen(false);
    setPaletteMode(mode);
    setPaletteOpen(true);
  }

  function openShortcuts() {
    if (!vaultOpenRef.current) return;
    setPaletteOpen(false);
    setSettingsOpen(false);
    setShortcutsOpen((open) => !open);
  }

  function runShortcut(id: AppShortcutId) {
    if (id === "palette") openCommandPalette("commands");
    else if (id === "open-note") openCommandPalette("files");
    else if (id === "toggle-sidebar") setShowSidebar((open) => !open);
    else if (id === "toggle-panel") setShowRight((open) => !open);
    else if (id === "toggle-theme") toggleTheme();
    else if (id === "search-vault") openVaultSearch();
    else if (id === "cycle-mode") cycleMode();
    else if (id === "save") editorRef.current?.saveNow();
    else if (id === "new-note") newNote();
    else if (id === "daily") openDaily();
    else if (id === "close-tab") {
      const rel = activeRelRef.current;
      if (rel) closeTab(rel);
    } else if (id === "open-settings") {
      if (settingsOpenRef.current) setSettingsFocusTick((n) => n + 1);
      else openSettings();
    } else if (id === "show-shortcuts") openShortcuts();
    else {
      const exhaustive: never = id;
      return exhaustive;
    }
  }

  async function newNote(folder = "") {
    if (!vault) return;
    setPrompt({
      title: folder ? `New note in ${folder}` : "New note",
      placeholder: "Note name",
      initial: "Untitled",
      onSubmit: async (name) => {
        const rel = folder ? `${folder}/${name}.md` : `${name}.md`;
        try {
          await api().fs.createNote(rel, `# ${name}\n\n`);
        } catch {
          // File already exists — just open it
        }
        await refreshFiles();
        await openNote(rel);
      },
    });
  }

  async function newFolder(folder = "") {
    if (!vault) return;
    setPrompt({
      title: folder ? `New folder in ${folder}` : "New folder",
      placeholder: "Folder name",
      onSubmit: (name) => {
        const rel = folder ? `${folder}/${name}` : name;
        api()
          .fs.createFolder(rel)
          .then(async () => {
            await refreshFiles();
          })
          .catch((e) => toast(String((e as Error).message ?? e), "error"));
      },
    });
  }

  async function loadDailyConfig(): Promise<DailyNoteConfig> {
    const folder = await api().settings.get("dailyNoteFolder", DEFAULT_DAILY_FOLDER);
    const pattern = await api().settings.get("dailyNotePattern", DEFAULT_DAILY_PATTERN);
    const templatePath = await api().settings.get("dailyNoteTemplate", DEFAULT_DAILY_TEMPLATE);
    const config = normalizeDailyConfig({ folder, pattern, templatePath });
    setDailyConfig(config);
    return config;
  }

  async function openDailyOn(day: Date, config?: DailyNoteConfig) {
    if (!vaultOpenRef.current) return;
    const resolved = config ?? (await loadDailyConfig());
    const rel = dailyNoteRelPath(resolved, day);
    const exists = filesRef.current.some((entry) => !entry.isDir && entry.relPath === rel);
    const template = exists ? null : await api().fs.read(resolved.templatePath);
    const plan = planDailyNote({
      config: resolved,
      day,
      clock: new Date(),
      exists,
      template,
    });
    if (plan.create && plan.body != null) {
      try {
        await api().fs.createNote(plan.relPath, plan.body);
        if (plan.notice) toast(plan.notice);
      } catch (error) {
        const message = String((error as Error).message ?? error);
        if (!/Already exists/i.test(message)) {
          toast(message, "error");
          return;
        }
      }
    }
    await refreshFiles();
    await openNote(plan.relPath);
  }

  async function openDaily() {
    await openDailyOn(new Date());
  }

  async function restoreTrashed(trashRel: string) {
    try {
      const restored = await api().trash.restore(trashRel);
      await refreshFiles();
      toast(`Restored ${restored.originalPath}`);
    } catch (error) {
      toast(String((error as Error).message ?? error), "error");
    }
  }

  async function showTrash() {
    if (!vaultOpenRef.current) return;
    try {
      const items = await api().trash.list();
      if (items.length === 0) {
        toast("Trash is empty");
        return;
      }
      setChoice({
        title: "Trash",
        items: items.map((item) => ({
          id: item.trashRel,
          title: item.originalPath,
          detail: item.date,
        })),
        empty: "Trash is empty",
        onSubmit: (id) => {
          void restoreTrashed(id);
        },
      });
    } catch (error) {
      toast(String((error as Error).message ?? error), "error");
    }
  }

  async function openAdjacentDaily(delta: number) {
    if (!vaultOpenRef.current) return;
    const config = await loadDailyConfig();
    const day = adjacentDailyDay(config, activeRelRef.current, new Date(), delta);
    await openDailyOn(day, config);
  }

  async function openDailySettings() {
    if (!vaultOpenRef.current) return;
    await loadDailyConfig();
    setDailySettingsOpen(true);
  }

  async function saveDailySettings(config: DailyNoteConfig) {
    const next = normalizeDailyConfig(config);
    await api().settings.set("dailyNoteFolder", next.folder);
    await api().settings.set("dailyNotePattern", next.pattern);
    await api().settings.set("dailyNoteTemplate", next.templatePath);
    setDailyConfig(next);
    setDailySettingsOpen(false);
  }

  async function renameFile(oldRel: string, newRel: string) {
    try {
      const { rewritten } = await api().fs.rename(oldRel, newRel);
      await refreshFiles();
      setTabs((prev) => prev.map((t) => (t.relPath === oldRel ? { ...t, relPath: newRel, name: newRel.split("/").pop() ?? newRel } : t)));
      setFavorites((prev) => {
        if (!prev.includes(oldRel)) return prev;
        const next = prev.map((entry) => (entry === oldRel ? newRel : entry));
        api().settings.set("favorites", next);
        return next;
      });
      if (activeRel === oldRel) setActiveRel(newRel);
      if (rewritten > 0) {
        toast(`Renamed and updated ${rewritten} link${rewritten > 1 ? "s" : ""}`);
      } else {
        toast("Renamed");
      }
    } catch (e) {
      toast(String((e as Error).message ?? e), "error");
    }
  }

  async function deleteFile(relPath: string) {
    if (!window.confirm(`Move "${relPath}" to trash?`)) return;
    try {
      await api().fs.trash(relPath);
      setFavorites((prev) => {
        const next = prev.filter((x) => x !== relPath);
        api().settings.set("favorites", next);
        return next;
      });
      await refreshFiles();
      closeTab(relPath);
      toast("Moved to trash");
    } catch (e) {
      toast(String((e as Error).message ?? e), "error");
    }
  }

  function toggleFavorite(relPath: string) {
    setFavorites((prev) => {
      const next = prev.includes(relPath) ? prev.filter((x) => x !== relPath) : [...prev, relPath];
      api().settings.set("favorites", next);
      return next;
    });
  }

  async function reveal(relPath: string) {
    try {
      await api().fs.reveal(relPath);
    } catch {
      /* ignore */
    }
  }

  function openByTitle(target: string) {
    const resolved = resolveWikilink(files, target);
    if (resolved.kind === "note") {
      const relPath = resolved.relPath;
      const heading = resolved.heading;
      void openNote(relPath).then(() => {
        if (!heading) return;
        headingSeq.current += 1;
        setHeadingJump({ rel: relPath, heading, id: headingSeq.current });
      });
      return;
    }
    if (resolved.kind === "folder") {
      setSearchOpen(false);
      setShowSidebar(true);
      folderRevealSeq.current += 1;
      setFolderReveal({ relPath: resolved.relPath, nonce: folderRevealSeq.current });
      return;
    }
    if (resolved.kind === "invalid") {
      toast(`No note named "${resolved.name || target}"`);
      return;
    }
    const relPath = resolved.relPath;
    const name = resolved.name;
    const offer = createNoteOffer(name);
    setPrompt({
      title: offer.title,
      body: offer.body,
      hideInput: true,
      submitLabel: offer.submitLabel,
      onSubmit: () => {
        void createLinkedNote(relPath, name);
      },
    });
  }

  async function createLinkedNote(relPath: string, name: string) {
    try {
      await api().fs.createNote(relPath, `# ${name}\n\n`);
    } catch (error) {
      toast(String((error as Error).message ?? error), "error");
      return;
    }
    await refreshFiles();
    await openNote(relPath);
  }

  function onTaskToggle(offset: number, checked: boolean) {
    const rel = activeRelRef.current;
    if (!rel) return;
    const next = applyTaskToggle(contentRef.current, offset, checked);
    if (next === contentRef.current) return;
    handleChange(rel, next);
  }

  async function importMarkdownFolder() {
    if (!vault) {
      toast("Open a vault first");
      return;
    }
    const source = await api().vault.pickFolder();
    if (!source) return;
    try {
      const plan = await api().import.plan(source);
      if (plan.fileCount === 0 && plan.conflicts.length === 0) {
        await api().import.cancel();
        toast("That folder has no Markdown files");
        return;
      }
      if (plan.fileCount === 0) {
        await api().import.cancel();
        toast(plan.message, "error");
        return;
      }
      setPrompt({
        title: "Import Markdown folder",
        body: plan.message,
        hideInput: true,
        submitLabel: "Import",
        onDismiss: () => {
          void api().import.cancel();
        },
        onSubmit: () => {
          void confirmImport();
        },
      });
    } catch (error) {
      toast(String((error as Error).message ?? error), "error");
    }
  }

  async function confirmImport() {
    try {
      const result = await api().import.apply();
      await refreshFiles();
      const noun = result.copied === 1 ? "file" : "files";
      toast(`Imported ${result.copied} ${noun}`);
    } catch (error) {
      toast(String((error as Error).message ?? error), "error");
    }
  }

  async function exportNote(kind: "html" | "pdf") {
    const rel = activeRelRef.current;
    if (!rel) {
      toast("Open a note to export");
      return;
    }
    const title = rel.split("/").pop()?.replace(/\.md$/i, "") || "note";
    try {
      const html = await noteExportDocument({
        markdown: contentRef.current,
        title,
        css: noteExportCss,
        renderDiagram: renderMermaidSvg,
      });
      const result =
        kind === "html"
          ? await api().export.html({ html, defaultName: `${title}.html` })
          : await api().export.pdf({ html, defaultName: `${title}.pdf` });
      if (result.written) toast(kind === "html" ? "Exported HTML" : "Exported PDF");
    } catch (error) {
      toast(String((error as Error).message ?? error), "error");
    }
  }

  function outlineJump(offset: number) {
    editorRef.current?.scrollToOffset(offset);
  }

  function handleFormat(kind: ToolbarFormat) {
    editorRef.current?.format(kind);
  }

  function insertIntoActive(text: string) {
    const rel = activeRelRef.current;
    if (!rel) {
      toast("Open a note before inserting a template.", "error");
      return;
    }
    if (editorRef.current?.insertText(text)) return;
    handleChange(rel, `${contentRef.current}${text}`);
  }

  async function applyInsertTemplate(relPath: string) {
    const active = activeRelRef.current;
    if (!active) {
      toast("Open a note before inserting a template.", "error");
      return;
    }
    try {
      const source = await api().fs.read(relPath);
      if (source == null) {
        toast("Could not read that template.", "error");
        return;
      }
      insertIntoActive(renderTemplate(source, templateContextForNote(active, new Date())));
    } catch (error) {
      toast(String((error as Error).message ?? error), "error");
    }
  }

  async function createNoteFromTemplate(templateRel: string, name: string) {
    let rel: string;
    try {
      rel = noteRelFromName(name);
    } catch (error) {
      toast(String((error as Error).message ?? error), "error");
      return;
    }
    if (noteAlreadyExists(filesRef.current, rel)) {
      toast(`A note already exists at ${rel}`, "error");
      return;
    }
    try {
      const source = await api().fs.read(templateRel);
      if (source == null) {
        toast("Could not read that template.", "error");
        return;
      }
      await api().fs.createNote(rel, renderTemplate(source, templateContextForNote(rel, new Date())));
    } catch (error) {
      toast(String((error as Error).message ?? error), "error");
      return;
    }
    await refreshFiles();
    await openNote(rel);
  }

  function newNoteFromTemplate() {
    if (!vaultOpenRef.current) return;
    const entries = filesRef.current;
    if (!templatesFolderExists(entries)) {
      toast(TEMPLATES_MISSING, "error");
      return;
    }
    setChoice({
      title: "New note from template",
      items: listTemplates(entries),
      empty: "No Markdown files in Templates yet.",
      onSubmit: (id) => {
        setPrompt({
          title: "New note from template",
          placeholder: "Note name",
          initial: "Untitled",
          onSubmit: (name) => {
            void createNoteFromTemplate(id, name);
          },
        });
      },
    });
  }

  function insertTemplate() {
    if (!vaultOpenRef.current) return;
    const entries = filesRef.current;
    if (!templatesFolderExists(entries)) {
      toast(TEMPLATES_MISSING, "error");
      return;
    }
    setChoice({
      title: "Insert template",
      items: listTemplates(entries),
      empty: "No Markdown files in Templates yet.",
      onSubmit: (id) => {
        void applyInsertTemplate(id);
      },
    });
  }

  function openVaultSearch() {
    if (!vaultOpenRef.current) return;
    setPaletteOpen(false);
    setShowSidebar(true);
    setSearchOpen(true);
    setSearchFocus((n) => n + 1);
  }

  async function applyReplaceInVault(find: string, replaceWith: string, paths: string[]) {
    const written = await api().replace.apply(find, replaceWith, paths);
    const active = activeRelRef.current;
    const next = written.find((file) => file.relPath === active);
    if (!next) return;
    if (saveTimer.current) clearTimeout(saveTimer.current);
    saveTimer.current = null;
    saveEpoch.current += 1;
    contentRef.current = next.content;
    setContent(next.content);
    setDirty(false);
    dirtyRef.current = false;
    setTabs((prev) => prev.map((tab) => (tab.relPath === active ? { ...tab, dirty: false } : tab)));
  }

  const commands: Command[] = useMemo(
    () => [
      { id: "open-note", title: "Open note…", category: "File", run: () => openCommandPalette("files") },
      {
        id: "search-vault",
        title: "Search in vault",
        category: "Search",
        hint: "Ctrl+Shift+F",
        run: () => openVaultSearch(),
      },
      {
        id: "replace-vault",
        title: "Replace in vault",
        category: "Search",
        run: () => {
          if (!vaultOpenRef.current) return;
          setPaletteOpen(false);
          setReplaceOpen(true);
        },
      },
      { id: "new-note", title: "New note", category: "File", hint: "Ctrl+N", run: () => newNote() },
      {
        id: "insert-template",
        title: "Insert template",
        category: "File",
        run: () => actionsRef.current.insertTemplate(),
      },
      {
        id: "new-from-template",
        title: "New note from template",
        category: "File",
        run: () => actionsRef.current.newNoteFromTemplate(),
      },
      { id: "daily", title: "Open daily note", category: "File", hint: "Ctrl+J", run: () => actionsRef.current.openDaily() },
      {
        id: "daily-settings",
        title: "Daily note settings",
        category: "File",
        run: () => {
          void actionsRef.current.openDailySettings();
        },
      },
      {
        id: "daily-previous",
        title: "Open previous daily note",
        category: "File",
        run: () => {
          void actionsRef.current.openPreviousDaily();
        },
      },
      {
        id: "daily-next",
        title: "Open next daily note",
        category: "File",
        run: () => {
          void actionsRef.current.openNextDaily();
        },
      },
      {
        id: "show-trash",
        title: "Show trash",
        category: "File",
        run: () => {
          void actionsRef.current.showTrash();
        },
      },
      { id: "save", title: "Save note", category: "File", hint: "Ctrl+S", run: () => editorRef.current?.saveNow() },
      { id: "export-html", title: "Export note to HTML", category: "File", run: () => void exportNote("html") },
      { id: "export-pdf", title: "Export note to PDF", category: "File", run: () => void exportNote("pdf") },
      { id: "import-markdown", title: "Import Markdown folder", category: "File", run: () => void importMarkdownFolder() },
      { id: "cycle-mode", title: "Cycle editor mode", category: "View", hint: "Ctrl+E", run: () => cycleMode() },
      { id: "toggle-sidebar", title: "Toggle sidebar", category: "View", hint: "Ctrl+Shift+S", run: () => setShowSidebar((s) => !s) },
      { id: "toggle-panel", title: "Toggle panel", category: "View", hint: "Ctrl+Shift+E", run: () => setShowRight((s) => !s) },
      { id: "toggle-theme", title: "Toggle theme", category: "Appearance", hint: "Ctrl+Shift+L", run: () => toggleTheme() },
      { id: "open-settings", title: "Open settings", category: "View", hint: "Ctrl+,", run: () => openSettings() },
      { id: "show-shortcuts", title: "Show keyboard shortcuts", category: "View", hint: "Ctrl+/", run: () => openShortcuts() },
      { id: "close-vault", title: "Close vault", category: "Vault", run: () => closeVault() },
    ],
    // eslint-disable-next-line react-hooks/exhaustive-deps
    [vault, tabs, activeRel],
  );

  const actionsRef = useRef({
    cycleMode,
    toggleTheme,
    newNote,
    openDaily,
    closeTab,
    openVaultSearch,
    insertTemplate,
    newNoteFromTemplate,
    openDailySettings,
    openPreviousDaily: () => {
      void openAdjacentDaily(-1);
    },
    openNextDaily: () => {
      void openAdjacentDaily(1);
    },
    showTrash,
    openSettings,
    runShortcut,
  });
  actionsRef.current = {
    cycleMode,
    toggleTheme,
    newNote,
    openDaily,
    closeTab,
    openVaultSearch,
    insertTemplate,
    newNoteFromTemplate,
    openDailySettings,
    openPreviousDaily: () => {
      void openAdjacentDaily(-1);
    },
    openNextDaily: () => {
      void openAdjacentDaily(1);
    },
    showTrash,
    openSettings,
    runShortcut,
  };

  // Keyboard shortcuts call the latest handlers. A listener closed over the
  // first render would keep the first editor mode and theme forever.
  useEffect(() => {
    function onKey(e: KeyboardEvent) {
      const mod = e.ctrlKey || e.metaKey;
      if (!mod) return;
      const actions = actionsRef.current;
      if (!e.shiftKey && e.key.toLowerCase() === "f" && settingsOpenRef.current) {
        e.preventDefault();
        setSettingsFocusTick((n) => n + 1);
        return;
      }
      const match = matchAppShortcut(e.key, e.shiftKey);
      if (!match || match.scope !== "app") return;
      e.preventDefault();
      actions.runShortcut(match.id);
    }
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, []);

  const activeTab = tabs.find((t) => t.relPath === activeRel);
  const activeMode = activeTab?.mode ?? "source";
  const vaultName = vault ? vault.split(/[\\/]/).pop() ?? vault : "";

  const toolbarVisible =
    Boolean(activeRel) && ((toolbarHover && !toolbarTyping) || toolbarFocusWithin);
  const tagTree = useMemo(() => buildTagTree(tagNotes), [tagNotes]);
  const tagNotePaths = useMemo(
    () => (selectedTag ? notesWithTag(tagNotes, selectedTag) : null),
    [selectedTag, tagNotes],
  );

  if (!ready) return <div className="flex h-full items-center justify-center bg-locus-bg text-locus-ink-muted">Locus…</div>;
  if (noApi) {
    return (
      <div className="flex h-full items-center justify-center bg-locus-bg p-8 text-center">
        <div>
          <h1 className="text-3xl font-semibold tracking-tight text-locus-ink">Locus</h1>
          <p className="mt-2 text-locus-ink-muted">
            This page must run inside the desktop app. Start it with{" "}
            <code className="locus-kbd">npm run dev:electron</code>.
          </p>
        </div>
      </div>
    );
  }

  return (
    <div className="flex h-full flex-col bg-locus-bg text-locus-ink">
      {!vault ? (
        <VaultGate
          onOpenVault={openVault}
          openError={vaultError}
          firstRun={firstRun}
          onForget={(path) => {
            void api().vault.removeRecent(path);
            setVaultError((current) => (current?.path === path ? null : current));
          }}
        />
      ) : (
        <>
          <div className="relative flex min-h-0 flex-1">
            {showSidebar && (
              <aside className="w-locus-pane shrink-0 border-r border-locus-border">
                {searchOpen ? (
                  <SearchPane
                    focusNonce={searchFocus}
                    onOpenNote={openNote}
                    onClose={() => setSearchOpen(false)}
                  />
                ) : (
                  <Explorer
                    files={files}
                    activeRelPath={activeRel}
                    favorites={favorites}
                    vaultName={vaultName}
                    dark={dark}
                    onOpen={openNote}
                    onNewNote={newNote}
                    onNewFolder={newFolder}
                    onRename={renameFile}
                    onDelete={deleteFile}
                    onToggleFavorite={toggleFavorite}
                    onReveal={reveal}
                    tagNodes={tagTree}
                    selectedTag={selectedTag}
                    tagNotePaths={tagNotePaths}
                    onSelectTag={setSelectedTag}
                    onToggleTheme={toggleTheme}
                    onCloseVault={closeVault}
                    expandFolder={folderReveal}
                    onOpenSettings={openSettings}
                  />
                )}
              </aside>
            )}

            <main
              className="relative flex min-w-0 flex-1 flex-col"
              onMouseEnter={() => setToolbarHover(true)}
              onMouseLeave={() => setToolbarHover(false)}
              onMouseMove={() => setToolbarTyping(false)}
              onKeyDown={() => setToolbarTyping(true)}
            >
              <div className="flex min-h-0 flex-1 flex-col">
                <div className="flex min-w-0 items-center gap-1 overflow-x-auto border-b border-locus-border bg-locus-sidebar px-2 scrollbar-hidden">
                {tabs.map((t) => (
                  <div
                    key={t.relPath}
                    tabIndex={0}
                    className={`group flex h-9 max-w-[220px] cursor-pointer items-center gap-2 border-b-2 px-3 text-locus-ui transition-colors ${
                      t.relPath === activeRel
                        ? "-mb-px border-locus-accent font-medium text-locus-ink"
                        : "border-transparent text-locus-ink-muted hover:text-locus-ink"
                    }`}
                    onClick={() => openNote(t.relPath)}
                    onKeyDown={(e) => {
                      if (e.key === "Enter" || e.key === " ") {
                        e.preventDefault();
                        openNote(t.relPath);
                      }
                    }}
                  >
                    <span className="truncate" title={t.relPath}>
                      {t.relPath === activeRel
                        ? titleOf(content, t.name)
                        : explorerRowLabel({
                            isDir: false,
                            name: t.name,
                            title: files.find((file) => file.relPath === t.relPath)?.title,
                          })}
                    </span>
                    {t.dirty && <span className="h-1.5 w-1.5 shrink-0 rounded-full bg-locus-warning" />}
                    <button
                      className="invisible shrink-0 text-locus-ink-muted hover:text-locus-danger group-hover:visible group-focus-within:visible"
                      aria-label={`Close tab (${shortcutLabel("Mod+W", currentModPlatform())})`}
                      onClick={(e) => {
                        e.stopPropagation();
                        closeTab(t.relPath);
                      }}
                      title={`Close tab (${shortcutLabel("Mod+W", currentModPlatform())})`}
                    >
                      <X size={12} />
                    </button>
                  </div>
                ))}
              </div>

              {activeRel && (
                <div
                  onFocus={() => setToolbarFocusWithin(true)}
                  onBlur={(e) => {
                    const next = e.relatedTarget;
                    if (!(next instanceof Node) || !e.currentTarget.contains(next)) {
                      setToolbarFocusWithin(false);
                    }
                  }}
                >
                  <Toolbar
                    visible={toolbarVisible}
                    onFormat={handleFormat}
                    onSearch={() => openVaultSearch()}
                    onAssistant={() => setAssistantOpen((s) => !s)}
                    onPalette={() => openCommandPalette("commands")}
                  />
                </div>
              )}

              <div className="min-h-0 flex-1">
                {activeRel && (
                  <EditorPane
                    key={activeRel}
                    relPath={activeRel}
                    content={content}
                    mode={activeMode}
                    files={files}
                    dark={dark}
                    onChange={handleChange}
                    onOpenNote={openByTitle}
                    onTaskToggle={onTaskToggle}
                    onRequestSave={requestSave}
                    heading={headingJump && headingJump.rel === activeRel ? headingJump.heading : null}
                    headingNonce={headingJump && headingJump.rel === activeRel ? headingJump.id : 0}
                    innerRef={editorRef}
                  />
                )}
                {!activeRel && (
                  <EmptyState
                    onNewNote={() => newNote()}
                    onOpenFile={() => openCommandPalette("files")}
                  />
                )}
              </div>
              </div>
            </main>

            {showRight && (
              <RightPanel
                files={files}
                activeRelPath={activeRel}
                activeContent={content}
                onOpenNote={openNote}
                onOutlineJump={outlineJump}
              />
            )}
          </div>

          <StatusBar
            vaultName={vaultName}
            noteName={activeTab?.name ?? null}
            content={content}
            mode={activeMode}
            dirty={dirty}
            dark={dark}
            onCycleMode={cycleMode}
            onToggleTheme={toggleTheme}
            onToggleSidebar={() => setShowSidebar((s) => !s)}
            onToggleRight={() => setShowRight((s) => !s)}
          />
        </>
      )}

      {assistantOpen && activeRel && (
        <AssistantPanel
          title={activeTab?.name ?? ""}
          content={content}
          onClose={() => setAssistantOpen(false)}
        />
      )}

      <CommandPalette
        open={paletteOpen}
        commands={commands}
        files={files}
        mode={paletteMode}
        onClose={() => setPaletteOpen(false)}
        onOpenFile={openNote}
        onSwitchMode={setPaletteMode}
        onSearchFiles={
          "files" in api().search
            ? (query) => api().search.files(query)
            : undefined
        }
      />

      <SettingsView
        open={settingsOpen}
        theme={theme}
        fontSize={fontSize}
        lineWidth={lineWidth}
        vaultPath={vault}
        focusTick={settingsFocusTick}
        onTheme={changeTheme}
        onFontSize={changeFontSize}
        onLineWidth={changeLineWidth}
        onChangeVault={() => {
          void changeVaultFolder();
        }}
        onClose={closeSettings}
      />

      <ShortcutsPanel open={shortcutsOpen} onClose={() => setShortcutsOpen(false)} />

      <PromptModal request={prompt} onClose={() => setPrompt(null)} />
      <ChoiceList request={choice} onClose={() => setChoice(null)} />
      <DailyNoteSettings
        open={dailySettingsOpen}
        initial={dailyConfig}
        onClose={() => setDailySettingsOpen(false)}
        onSave={(config) => {
          void saveDailySettings(config);
        }}
      />

      {whatsNew ? <WhatsNewPanel version={pkg.version} body={whatsNew} onClose={dismissWhatsNew} /> : null}
      <ReplaceDialog
        open={replaceOpen}
        onClose={() => setReplaceOpen(false)}
        onPreview={(find) => api().replace.preview(find)}
        onApply={applyReplaceInVault}
      />

      <div className="pointer-events-none fixed bottom-8 right-4 z-50 flex flex-col gap-2">
        {toasts.map((t) => (
          <div
            key={t.id}
            className={`locus-anim-rise pointer-events-auto rounded-locus-md border px-3 py-2 text-locus-ui shadow-locus-pop ${
              t.kind === "error"
                ? "border-locus-danger/40 bg-locus-surface text-locus-danger"
                : "border-locus-border bg-locus-surface text-locus-ink"
            }`}
          >
            {t.message}
          </div>
        ))}
      </div>
    </div>
  );
}
