"use strict";
const {
  app,
  BrowserWindow,
  ipcMain,
  dialog,
  shell,
  nativeTheme,
  session,
  Menu,
} = require("electron");
const path = require("node:path");
const fs = require("node:fs");
const fsp = require("node:fs/promises");
const chokidar = require("chokidar");
const { vaultErrorMessage } = require("./vaultError.cjs");
const { writeSampleVault } = require("./sampleVault.cjs");
const { listTrash, moveToTrash, parseTrashRel, restoreFromTrash } = require("./trash.cjs");
const { titleOf } = require("./noteTitle.cjs");
const { applySavedHeadings } = require("./headingLinks.cjs");
const { exportDefaultName, writeChosenFile, writePdfFile } = require("./exportFile.cjs");
const { planMarkdownImport, applyMarkdownImport } = require("./importFolder.cjs");
const { readFirstText } = require("./changelog.cjs");
const { INDEX_FILE_NAME, openSearchIndex } = require("./ftsIndex.cjs");
const { describeHit, replaceLiteral } = require("./replaceVault.cjs");
const { applyWindowsShellIdentity, windowIconPath } = require("./windowsIcon.cjs");

applyWindowsShellIdentity(app);

const IS_DEV = Boolean(process.env.VITE_DEV_SERVER_URL);
const DEV_URL = process.env.VITE_DEV_SERVER_URL || "http://localhost:5173";

// ---------------------------------------------------------------------------
// Security policy (PRD §16)
// ---------------------------------------------------------------------------
const CSP =
  "default-src 'self'; script-src 'self'; style-src 'self' 'unsafe-inline'; " +
  "img-src 'self' data: blob:; font-src 'self' data:; connect-src 'self'; object-src 'none'; frame-src 'none'";

const IGNORED_DIRS = new Set([
  ".git",
  ".hg",
  ".svn",
  "node_modules",
  ".locus",
  ".obsidian",
  ".trash",
]);

const MAX_INDEXED_ENTRIES = 200_000;
const MAX_SEARCH_FILES = 5_000;
const MAX_SEARCH_RESULTS = 200;
const CONTENT_CACHE_LIMIT = 500;

// ---------------------------------------------------------------------------
// Input validation helpers
// ---------------------------------------------------------------------------
function assertString(val, name) {
  if (typeof val !== "string") throw new Error(`${name} must be a string`);
  return val;
}

function assertRelPath(val) {
  const s = assertString(val, "relPath");
  if (!s) throw new Error("relPath cannot be empty");
  if (s.includes("\0") || s.includes("..")) throw new Error("Invalid path");
  return s;
}

// ---------------------------------------------------------------------------
// Settings store (app user-data) — async reads, sync writes
// ---------------------------------------------------------------------------
function settingsPath() {
  return path.join(app.getPath("userData"), "locus-settings.json");
}

let settingsCache = null;
let settingsLoaded = false;

async function readSettings() {
  if (settingsLoaded && settingsCache) return settingsCache;
  try {
    const raw = await fsp.readFile(settingsPath(), "utf8");
    settingsCache = JSON.parse(raw);
    settingsLoaded = true;
  } catch {
    settingsCache = {};
    settingsLoaded = true;
  }
  return settingsCache;
}

function writeSettings(patch) {
  const next = { ...settingsCache, ...patch };
  settingsCache = next;
  settingsLoaded = true;
  fs.mkdirSync(path.dirname(settingsPath()), { recursive: true });
  fs.writeFileSync(settingsPath(), JSON.stringify(next, null, 2), "utf8");
  return next;
}

async function getSetting(key, fallback) {
  const s = await readSettings();
  return s[key] === undefined ? fallback : s[key];
}

// ---------------------------------------------------------------------------
// Active vault state
// ---------------------------------------------------------------------------
let activeVault = null;
let appReadyToWindowMs = 0;
let elapsedMs;
let formatVaultOpenTiming;
let monotonicNow;
let watcher = null;
let watcherTimer = null;
let watcherPending = [];
let cachedEntries = [];
let contentCache = new Map();
let contentCacheOrder = [];
let pendingImport = null;
let searchIndex = null;

function escapeRegExp(s) {
  return s.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
}

// Path safety (PRD §16.7 SS-20): canonicalize and refuse to escape vault root.
function safeResolve(relPath) {
  if (!activeVault) throw new Error("No active vault");
  const root = path.resolve(activeVault);
  const rel = String(relPath || "").replace(/^[/\\]+/, "");
  if (!rel || rel === ".") return root;
  const candidate = path.resolve(root, rel);
  const relative = path.relative(root, candidate);
  if (relative.startsWith("..") || path.isAbsolute(relative)) {
    throw new Error("Path escapes vault root");
  }
  return candidate;
}

function isIgnored(name) {
  return IGNORED_DIRS.has(name);
}

async function noteTitleAt(full, name) {
  if (!String(name).toLowerCase().endsWith(".md")) return undefined;
  let handle;
  try {
    handle = await fsp.open(full, "r");
    const buf = Buffer.alloc(8192);
    const { bytesRead } = await handle.read(buf, 0, buf.length, 0);
    return titleOf(buf.toString("utf8", 0, bytesRead), name);
  } catch {
    return titleOf("", name);
  } finally {
    if (handle) await handle.close();
  }
}

async function walkVault(root) {
  const out = [];
  const stack = [root];
  while (stack.length) {
    if (out.length > MAX_INDEXED_ENTRIES) break;
    const dir = stack.pop();
    let entries;
    try {
      entries = await fsp.readdir(dir, { withFileTypes: true });
    } catch {
      continue; // permission errors: skip subtree (PRD §8.3)
    }
    entries.sort((a, b) => {
      if (a.isDirectory() !== b.isDirectory()) return a.isDirectory() ? -1 : 1;
      return a.name.localeCompare(b.name);
    });
    for (const entry of entries) {
      if (isIgnored(entry.name)) continue;
      const full = path.join(dir, entry.name);
      const relPath = path.relative(root, full).split(path.sep).join("/");
      if (entry.isDirectory()) {
        out.push({ relPath, name: entry.name, isDir: true });
        stack.push(full);
      } else if (entry.isFile()) {
        let stat = null;
        try {
          stat = await fsp.stat(full);
        } catch {
          continue;
        }
        const file = {
          relPath,
          name: entry.name,
          isDir: false,
          size: stat.size,
          mtime: stat.mtimeMs,
        };
        const title = await noteTitleAt(full, entry.name);
        if (title) file.title = title;
        out.push(file);
      }
    }
  }
  return out;
}

async function refreshIndex() {
  if (!activeVault) return;
  cachedEntries = await walkVault(activeVault);
  contentCache = new Map();
  contentCacheOrder = [];
}

function ensureSearchIndex() {
  if (searchIndex) return searchIndex;
  if (!app || typeof app.getPath !== "function") return null;
  let dir;
  try {
    dir = app.getPath("userData");
  } catch {
    return null;
  }
  if (!dir) return null;
  fs.mkdirSync(dir, { recursive: true });
  searchIndex = openSearchIndex(path.join(dir, INDEX_FILE_NAME));
  return searchIndex;
}

function readVaultBody(relPath) {
  try {
    return fs.readFileSync(safeResolve(relPath), "utf8");
  } catch {
    return null;
  }
}

function syncSearchIndex() {
  const index = ensureSearchIndex();
  if (!index || !activeVault) return null;
  return index.sync(activeVault, cachedEntries, readVaultBody);
}

function touchSearchIndex(relPath, kind) {
  if (!searchIndex || !activeVault) return;
  if (kind === "unlinkDir") {
    searchIndex.remove(relPath, true);
    return;
  }
  if (kind === "unlink") {
    searchIndex.remove(relPath, false);
    return;
  }
  const entry = cachedEntries.find((item) => item.relPath === relPath);
  if (!entry || entry.isDir || !entry.name.endsWith(".md")) {
    searchIndex.remove(relPath, false);
    return;
  }
  const body = readVaultBody(relPath);
  if (body == null) {
    searchIndex.remove(relPath, false);
    return;
  }
  searchIndex.upsert({
    relPath,
    name: entry.name,
    mtime: entry.mtime,
    size: entry.size,
    body,
  });
}

function useVault(root) {
  activeVault = root;
}

function listEntries() {
  return cachedEntries;
}

function noteCacheContent(relPath) {
  const entry = contentCache.get(relPath);
  return entry ? entry.content : null;
}

function eventRelPath(absPath) {
  if (!activeVault || typeof absPath !== "string") return null;
  const rel = path.relative(activeVault, absPath);
  if (!rel || rel.startsWith("..") || path.isAbsolute(rel)) return null;
  const relPath = rel.split(path.sep).join("/");
  if (relPath.split("/").some((part) => isIgnored(part))) return null;
  return relPath;
}

function removeIndexed(relPath, asDir) {
  const prefix = relPath + "/";
  cachedEntries = cachedEntries.filter((entry) => {
    const drop = entry.relPath === relPath || (asDir && entry.relPath.startsWith(prefix));
    if (drop) dropCache(entry.relPath);
    return !drop;
  });
}

async function applyIndexEvent(event, absPath) {
  if (!activeVault) return;
  const relPath = eventRelPath(absPath);
  if (!relPath) return;

  if (event === "unlink" || event === "unlinkDir") {
    const asDir =
      event === "unlinkDir" ||
      cachedEntries.some((entry) => entry.relPath === relPath && entry.isDir);
    removeIndexed(relPath, asDir);
    touchSearchIndex(relPath, asDir ? "unlinkDir" : "unlink");
    return;
  }

  let stat;
  try {
    stat = await fsp.stat(absPath);
  } catch {
    removeIndexed(relPath, event === "addDir");
    touchSearchIndex(relPath, event === "addDir" ? "unlinkDir" : "unlink");
    return;
  }

  const name = path.basename(relPath);
  if (stat.isDirectory()) {
    if (!cachedEntries.some((entry) => entry.relPath === relPath)) {
      cachedEntries.push({ relPath, name, isDir: true });
    }
    return;
  }

  const next = { relPath, name, isDir: false, size: stat.size, mtime: stat.mtimeMs };
  const title = await noteTitleAt(absPath, name);
  if (title) next.title = title;
  const index = cachedEntries.findIndex((entry) => entry.relPath === relPath);
  if (index >= 0) cachedEntries[index] = next;
  else cachedEntries.push(next);
  if (event === "change" || event === "add") dropCache(relPath);
  touchSearchIndex(relPath, "upsert");
}

// LRU content cache helpers
function cacheGet(relPath) {
  const entry = contentCache.get(relPath);
  if (!entry) return null;
  const idx = contentCacheOrder.indexOf(relPath);
  if (idx >= 0) contentCacheOrder.splice(idx, 1);
  contentCacheOrder.push(relPath);
  return entry;
}

function dropCache(relPath) {
  contentCache.delete(relPath);
  const idx = contentCacheOrder.indexOf(relPath);
  if (idx >= 0) contentCacheOrder.splice(idx, 1);
}

function cacheSet(relPath, entry) {
  if (contentCache.size >= CONTENT_CACHE_LIMIT) {
    const oldest = contentCacheOrder.shift();
    if (oldest) {
      contentCache.delete(oldest);
    }
  }
  contentCache.set(relPath, entry);
  contentCacheOrder.push(relPath);
}

async function readNote(relPath) {
  const full = safeResolve(relPath);
  try {
    const stat = await fsp.stat(full);
    const cached = cacheGet(relPath);
    if (cached && cached.mtime === stat.mtimeMs) return cached.content;
    const content = await fsp.readFile(full, "utf8");
    cacheSet(relPath, { mtime: stat.mtimeMs, content });
    return content;
  } catch {
    return null;
  }
}

// ---------------------------------------------------------------------------
// Vault mutation helpers
// ---------------------------------------------------------------------------
async function writeFileAtomic(relPath, content) {
  const full = safeResolve(relPath);
  const dir = path.dirname(full);
  await fsp.mkdir(dir, { recursive: true });
  const tmp = path.join(dir, `.locus-tmp-${process.pid}-${Date.now()}.tmp`);
  await fsp.writeFile(tmp, content, "utf8");
  await fsp.rename(tmp, full);
  dropCache(relPath);
}

function ensureSafeName(name) {
  const cleaned = name.replace(/[\\/:*?"<>|]/g, "-").trim();
  if (!cleaned) throw new Error("Invalid name");
  return cleaned;
}

async function trashPath(relPath) {
  if (!activeVault) throw new Error("No active vault");
  await moveToTrash({ vaultRoot: activeVault, relPath });
}

async function rewriteLinks(oldBase, newBase) {
  // PRD FR-02.3: rewrite [[OldBase]] / [[OldBase|...]] to the new base name.
  if (!oldBase || oldBase === newBase) return 0;
  const re = new RegExp(`\\[\\[${escapeRegExp(oldBase)}(\\]|\\|)`, "g");
  let rewritten = 0;
  for (const entry of cachedEntries) {
    if (entry.isDir || !entry.name.endsWith(".md")) continue;
    const content = await readNote(entry.relPath);
    if (content && re.test(content)) {
      const next = content.replace(re, `[[${newBase}$1`);
      await writeFileAtomic(entry.relPath, next);
      rewritten += 1;
    }
  }
  return rewritten;
}

// ---------------------------------------------------------------------------
// Search (PRD FR-08). A ready FTS index answers the query. A missing index
// walks note files so an empty database does not crash.
// ---------------------------------------------------------------------------
async function searchNotesOnDisk(query, opts = {}) {
  const q = String(query || "").trim();
  const caseSensitive = Boolean(opts.caseSensitive);
  const regex = Boolean(opts.regex);
  const folder = opts.folder ? String(opts.folder).replace(/^\/+|\/+$/g, "") : "";

  if (!q) return [];
  let needle;
  try {
    needle = regex
      ? new RegExp(q, caseSensitive ? "" : "i")
      : new RegExp(escapeRegExp(q), caseSensitive ? "" : "i");
  } catch {
    return [{ error: "Invalid regular expression" }];
  }

  const results = [];
  let scanned = 0;
  for (const entry of cachedEntries) {
    if (entry.isDir || !entry.name.endsWith(".md")) continue;
    if (folder && !entry.relPath.startsWith(folder + "/")) continue;
    if (++scanned > MAX_SEARCH_FILES) break;
    const content = (await readNote(entry.relPath)) || "";
    const nameMatch = needle.test(entry.name);
    const contentMatch = needle.test(content);
    if (!nameMatch && !contentMatch) continue;

    let snippet = "";
    const first = content.search(needle);
    if (first >= 0) {
      const start = Math.max(0, first - 60);
      snippet = content.slice(start, first + 120).replace(/\n+/g, " ");
    }
    results.push({
      relPath: entry.relPath,
      title: titleOf(content, entry.name),
      snippet,
      nameMatch,
      mtime: entry.mtime,
    });
    if (results.length >= MAX_SEARCH_RESULTS) break;
  }
  return results;
}

async function previewVaultReplace(find) {
  const needle = String(find ?? "");
  if (!needle) return [];
  const hits = [];
  for (const entry of cachedEntries) {
    if (entry.isDir || !entry.name.endsWith(".md")) continue;
    const body = (await readNote(entry.relPath)) || "";
    if (!body.includes(needle)) continue;
    hits.push(describeHit(entry.relPath, entry.name, body, needle));
  }
  return hits;
}

async function applyVaultReplace(find, replace, paths) {
  const needle = String(find ?? "");
  if (!needle) return [];
  const next = String(replace ?? "");
  const allowed = new Set(Array.isArray(paths) ? paths.map((item) => String(item)) : []);
  const written = [];
  for (const relPath of allowed) {
    const safe = assertRelPath(relPath);
    const body = await readNote(safe);
    if (typeof body !== "string" || !body.includes(needle)) continue;
    const content = replaceLiteral(body, needle, next);
    await writeFileAtomic(safe, content);
    written.push({ relPath: safe, content });
  }
  return written;
}

async function searchNotes(query, opts = {}) {
  const q = String(query || "").trim();
  if (!q) return [];
  if (opts.regex) {
    try {
      new RegExp(q, opts.caseSensitive ? "" : "i");
    } catch {
      return [{ error: "Invalid regular expression" }];
    }
  }
  if (searchIndex && searchIndex.isReady()) {
    try {
      return searchIndex.search(q, opts);
    } catch {
      return searchNotesOnDisk(query, opts);
    }
  }
  return searchNotesOnDisk(query, opts);
}

// ---------------------------------------------------------------------------
// IPC gateway (PRD §16.1 SS-02/SS-17/SS-18/SS-19)
// ---------------------------------------------------------------------------
async function printHtmlToPdf(html) {
  const tmp = path.join(app.getPath("temp"), `locus-export-${process.pid}-${Date.now()}.html`);
  const win = new BrowserWindow({
    show: false,
    webPreferences: { sandbox: true, contextIsolation: true, nodeIntegration: false },
  });
  try {
    await fsp.writeFile(tmp, html, "utf8");
    await win.loadFile(tmp);
    return await win.webContents.printToPDF({ printBackground: true });
  } finally {
    if (!win.isDestroyed()) win.destroy();
    await fsp.unlink(tmp).catch(() => {});
  }
}

function registerIpc() {
  ipcMain.handle("settings:get", async (_e, key, fallback) =>
    getSetting(assertString(key, "key"), fallback),
  );
  ipcMain.handle("settings:set", async (_e, key, value) => {
    writeSettings({ [assertString(key, "key")]: value });
    return true;
  });

  ipcMain.handle("vault:recent", async () => getSetting("recentVaults", []));
  ipcMain.handle("vault:pickFolder", async () => {
    const r = await dialog.showOpenDialog({ properties: ["openDirectory", "createDirectory"] });
    return r.canceled || !r.filePaths[0] ? null : r.filePaths[0];
  });

  ipcMain.handle("vault:seedSample", async (_e, folder) => {
    try {
      const dir = path.resolve(assertString(folder, "folder"));
      const stat = await fsp.stat(dir);
      if (!stat.isDirectory()) throw new Error("Not a folder");
      await writeSampleVault(dir);
      return dir;
    } catch (err) {
      throw new Error(vaultErrorMessage(err));
    }
  });

  ipcMain.handle("vault:create", async (_e, parentPath, name) => {
    try {
    const safeParent = assertString(parentPath, "parentPath");
    const cleaned = ensureSafeName(assertString(name, "name"));
    const dir = path.join(safeParent, cleaned);
    if (fs.existsSync(dir)) throw new Error("A folder with that name already exists");
    await fsp.mkdir(dir, { recursive: true });
    const welcome = path.join(dir, "Welcome.md");
    if (!fs.existsSync(welcome)) {
      await fsp.writeFile(
        welcome,
        "# Welcome to Locus\n\nYour notes are plain `.md` files on disk.\n\n- Type `Ctrl+P` for the command palette\n- Link ideas with `[[Another Note]]`\n- Enjoy the calm.\n",
        "utf8",
      );
    }
    return dir;
    } catch (err) {
      throw new Error(vaultErrorMessage(err));
    }
  });

  ipcMain.handle("vault:open", async (_e, vaultPath) => {
    try {
    const openStart = monotonicNow();
    const resolved = path.resolve(assertString(vaultPath, "vaultPath"));
    const stat = await fsp.stat(resolved);
    if (!stat.isDirectory()) throw new Error("Not a folder");
    await closeVaultInternal();
    activeVault = resolved;
    const settingsStart = monotonicNow();
    await readSettings();
    const settingsMs = elapsedMs(settingsStart);
    const walkStart = monotonicNow();
    await refreshIndex();
    const walkVaultMs = elapsedMs(walkStart);
    const recents = settingsCache?.recentVaults ?? [];
    writeSettings({
      recentVaults: [resolved, ...recents.filter((p) => p !== resolved)].slice(0, 25),
    });
    const watcherStart = monotonicNow();
    startWatcher();
    const watcherMs = elapsedMs(watcherStart);
    syncSearchIndex();
    const fileCount = cachedEntries.filter((e) => !e.isDir).length;
    console.info(
      formatVaultOpenTiming({
        windowMs: appReadyToWindowMs,
        settingsMs,
        walkVaultMs,
        watcherMs,
        vaultOpenMs: elapsedMs(openStart),
        fileCount,
      }),
    );
    return { path: resolved, count: fileCount };
    } catch (err) {
      throw new Error(vaultErrorMessage(err));
    }
  });

  ipcMain.handle("vault:close", async () => {
    await closeVaultInternal();
    return true;
  });

  ipcMain.handle("vault:removeRecent", async (_e, p) => {
    const safeP = assertString(p, "path");
    const recents = settingsCache?.recentVaults ?? [];
    writeSettings({ recentVaults: recents.filter((x) => x !== safeP) });
    return true;
  });

  ipcMain.handle("fs:list", async () => [...cachedEntries]);

  ipcMain.handle("fs:read", async (_e, relPath) => readNote(assertRelPath(relPath)));

  ipcMain.handle("fs:write", async (_e, relPath, content) => {
    const rp = assertRelPath(relPath);
    const previous = await readNote(rp);
    const next = String(content ?? "");
    await writeFileAtomic(rp, next);
    if (typeof previous === "string") {
      await applySavedHeadings({
        relPath: rp,
        previous,
        next,
        entries: cachedEntries,
        readNote,
        writeNote: writeFileAtomic,
      });
    }
    return true;
  });

  ipcMain.handle("fs:createNote", async (_e, relPath, content) => {
    const rp = assertRelPath(relPath);
    const p = safeResolve(rp);
    if (fs.existsSync(p)) throw new Error("Already exists");
    await writeFileAtomic(rp, String(content ?? ""));
    return true;
  });

  ipcMain.handle("fs:createFolder", async (_e, relPath) => {
    await fsp.mkdir(safeResolve(assertRelPath(relPath)), { recursive: true });
    return true;
  });

  ipcMain.handle("fs:rename", async (_e, oldRel, newRel) => {
    const oldR = assertRelPath(oldRel);
    const newR = assertRelPath(newRel);
    const src = safeResolve(oldR);
    const dst = safeResolve(newR);
    if (fs.existsSync(dst)) throw new Error("Destination already exists");
    await fsp.mkdir(path.dirname(dst), { recursive: true });
    await fsp.rename(src, dst);
    const oldBase = path.basename(oldR).replace(/\.md$/i, "");
    const newBase = path.basename(newR).replace(/\.md$/i, "");
    let linkCount = 0;
    if (oldR.toLowerCase().endsWith(".md")) {
      linkCount = await rewriteLinks(oldBase, newBase);
    }
    await refreshIndex();
    syncSearchIndex();
    return { rewritten: linkCount };
  });

  ipcMain.handle("fs:trash", async (_e, relPath) => {
    await trashPath(assertRelPath(relPath));
    await refreshIndex();
    syncSearchIndex();
    return true;
  });

  ipcMain.handle("trash:list", async () => {
    if (!activeVault) throw new Error("No active vault");
    return listTrash({ vaultRoot: activeVault });
  });

  ipcMain.handle("trash:restore", async (_e, trashRel) => {
    const rel = assertRelPath(trashRel);
    safeResolve(rel);
    const item = parseTrashRel(rel);
    if (!item) throw new Error("Not a trashed item");
    safeResolve(item.originalPath);
    const restored = await restoreFromTrash({ vaultRoot: activeVault, trashRel: rel });
    await refreshIndex();
    return restored;
  });

  ipcMain.handle("search:notes", async (_e, query, opts) => searchNotes(query, opts));
  ipcMain.handle("replace:preview", async (_e, find) => previewVaultReplace(find));
  ipcMain.handle("replace:apply", async (_e, find, replace, paths) =>
    applyVaultReplace(find, replace, paths),
  );
  ipcMain.handle("search:files", async (_e, query) => {
    const q = String(query ?? "");
    if (searchIndex && searchIndex.isReady()) return searchIndex.matchFiles(q);
    const needle = q.trim().toLowerCase();
    return cachedEntries
      .filter((entry) => !entry.isDir && entry.name.endsWith(".md"))
      .filter(
        (entry) =>
          !needle ||
          entry.name.toLowerCase().includes(needle) ||
          entry.relPath.toLowerCase().includes(needle),
      )
      .slice(0, 50)
      .map((entry) => ({ relPath: entry.relPath, name: entry.name }));
  });

  ipcMain.handle("export:html", async (_e, payload) => {
    const body = payload && typeof payload === "object" ? payload : {};
    const html = assertString(body.html, "html");
    const defaultName = exportDefaultName(body.defaultName, "note.html");
    return writeChosenFile({
      showSaveDialog: (opts) => dialog.showSaveDialog(opts),
      writeFile: (filePath, data) => fsp.writeFile(filePath, data),
      defaultPath: defaultName,
      contents: html,
      filters: [{ name: "HTML", extensions: ["html"] }],
    });
  });

  ipcMain.handle("export:pdf", async (_e, payload) => {
    const body = payload && typeof payload === "object" ? payload : {};
    const html = assertString(body.html, "html");
    const defaultName = exportDefaultName(body.defaultName, "note.pdf");
    return writePdfFile({
      showSaveDialog: (opts) => dialog.showSaveDialog(opts),
      printHtml: printHtmlToPdf,
      writeFile: (filePath, data) => fsp.writeFile(filePath, data),
      defaultPath: defaultName,
      html,
    });
  });

  ipcMain.handle("import:plan", async (_e, sourcePath) => {
    if (!activeVault) throw new Error("No active vault");
    const source = path.resolve(assertString(sourcePath, "sourcePath"));
    const stat = await fsp.stat(source);
    if (!stat.isDirectory()) throw new Error("Not a folder");
    const plan = await planMarkdownImport({ sourceRoot: source, vaultRoot: activeVault });
    pendingImport = plan;
    return {
      destination: plan.destination,
      fileCount: plan.copies.length,
      conflicts: plan.conflicts,
      message: plan.message,
    };
  });

  ipcMain.handle("import:apply", async () => {
    const plan = pendingImport;
    pendingImport = null;
    if (!plan || !activeVault || plan.destination !== activeVault) return { copied: 0, skipped: [] };
    const result = await applyMarkdownImport(plan);
    await refreshIndex();
    return result;
  });

  ipcMain.handle("import:cancel", async () => {
    pendingImport = null;
    return true;
  });

  ipcMain.handle("app:changelog", async () =>
    readFirstText([
      path.resolve(__dirname, "..", "..", "CHANGELOG.md"),
      path.join(process.resourcesPath, "CHANGELOG.md"),
    ]),
  );

  ipcMain.handle("shell:reveal", async (_e, relPath) => {
    const full = safeResolve(assertRelPath(relPath));
    shell.showItemInFolder(full);
    return true;
  });
}

// ---------------------------------------------------------------------------
// Watcher (PRD FR-02.5) — OS fs events, debounced broadcast
// ---------------------------------------------------------------------------
function startWatcher() {
  if (!activeVault || watcher) return Promise.resolve();
  const root = activeVault;
  return new Promise((resolve) => {
    watcher = chokidar
      .watch(root, {
        ignored: (candidate) => {
          const rel = path.relative(root, candidate);
          return rel.split(path.sep).some((part) => isIgnored(part));
        },
        ignoreInitial: true,
        depth: 24,
      })
      .on("ready", () => resolve())
      .on("all", (event, filePath) => {
        watcherPending.push({ event, filePath });
        clearTimeout(watcherTimer);
        watcherTimer = setTimeout(async () => {
          const batch = watcherPending.splice(0, watcherPending.length);
          for (const item of batch) {
            await applyIndexEvent(item.event, item.filePath);
          }
          for (const win of BrowserWindow.getAllWindows()) {
            win.webContents.send("fs:changed");
          }
        }, 400);
      });
  });
}

async function closeVaultInternal() {
  if (watcherTimer) {
    clearTimeout(watcherTimer);
    watcherTimer = null;
  }
  watcherPending = [];
  if (watcher) {
    await watcher.close();
    watcher = null;
  }
  activeVault = null;
  pendingImport = null;
  cachedEntries = [];
  contentCache = new Map();
  contentCacheOrder = [];
  if (searchIndex) {
    searchIndex.close();
    searchIndex = null;
  }
}

// ---------------------------------------------------------------------------
// Window
// ---------------------------------------------------------------------------
function createWindow() {
  const win = new BrowserWindow({
    width: 1280,
    height: 800,
    minWidth: 800,
    minHeight: 600,
    backgroundColor: nativeTheme.shouldUseDarkColors ? "#111315" : "#F7F8FA",
    show: false,
    title: "Locus",
    icon: windowIconPath(path.join(__dirname, "..")),
    webPreferences: {
      preload: path.join(__dirname, "preload.cjs"),
      contextIsolation: true,
      nodeIntegration: false,
      sandbox: true,
      webviewTag: false,
      spellcheck: true,
    },
  });

  win.once("ready-to-show", () => win.show());

  win.webContents.setWindowOpenHandler(({ url }) => {
    if (/^https?:/i.test(url)) shell.openExternal(url);
    return { action: "deny" };
  });

  win.webContents.on("will-navigate", (e) => e.preventDefault());

  if (IS_DEV) {
    win.loadURL(DEV_URL);
  } else {
    win.loadFile(path.join(__dirname, "..", "dist", "index.html"));
  }
  return win;
}

function buildMenu(win) {
  const template = [
    ...(process.platform === "darwin"
      ? [{ role: "appMenu" }]
      : []),
    { role: "fileMenu" },
    { role: "editMenu" },
    {
      label: "View",
      submenu: [
        {
          label: "Toggle Theme",
          accelerator: "CmdOrCtrl+Shift+L",
          click: () => {
            const next = nativeTheme.shouldUseDarkColors ? "light" : "dark";
            nativeTheme.themeSource = next;
            win.webContents.send("theme:toggle", next);
          },
        },
        { role: "reload" },
        { role: "toggleDevTools" },
        { type: "separator" },
        { role: "resetZoom" },
        { role: "zoomIn" },
        { role: "zoomOut" },
      ],
    },
    { role: "windowMenu" },
  ];
  Menu.setApplicationMenu(Menu.buildFromTemplate(template));
}

// ---------------------------------------------------------------------------
// Lifecycle
// ---------------------------------------------------------------------------
let isQuitting = false;

app.whenReady().then(async () => {
  const readyAt = performance.now();
  ({ elapsedMs, formatVaultOpenTiming, monotonicNow } = await import("./startupTiming.js"));
  await readSettings();
  registerIpc();
  const win = createWindow();
  appReadyToWindowMs = elapsedMs(readyAt);
  buildMenu(win);

  if (!IS_DEV) {
    session.defaultSession.webRequest.onHeadersReceived((details, cb) => {
      cb({
        responseHeaders: {
          ...details.responseHeaders,
          "Content-Security-Policy": [CSP],
        },
      });
    });
  }

  app.on("activate", () => {
    if (BrowserWindow.getAllWindows().length === 0) createWindow();
  });

  app.on("before-quit", async () => {
    if (isQuitting) return;
    isQuitting = true;
    if (watcher) {
      await watcher.close();
      watcher = null;
    }
  });
});

app.on("window-all-closed", () => {
  if (process.platform !== "darwin") app.quit();
});

process.on("uncaughtException", (err) => {
  console.error("[locus] uncaught", err);
  app.exit(1);
});

module.exports = {
  walkVault,
  applyIndexEvent,
  closeVault: closeVaultInternal,
  listEntries,
  noteCacheContent,
  readNote,
  refreshIndex,
  applyVaultReplace,
  previewVaultReplace,
  searchNotes,
  startWatcher,
  syncSearchIndex,
  useVault,
};
