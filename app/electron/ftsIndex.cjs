"use strict";

const fs = require("node:fs");
const path = require("node:path");
const { titleOf } = require("./noteTitle.cjs");

const INDEX_FILE_NAME = "locus-fts.sqlite";
const SCHEMA = "2";
const MAX_RESULTS = 200;
const TRIGRAM_MIN = 3;

function fold(value) {
  return String(value ?? "").toLowerCase();
}

function escapeRegExp(value) {
  return String(value).replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
}

function inFolder(relPath, folder) {
  if (!folder) return true;
  const prefix = String(folder).replace(/^\/+|\/+$/g, "");
  if (!prefix) return true;
  return relPath === prefix || relPath.startsWith(`${prefix}/`);
}

function trigramQuery(raw) {
  return `"${fold(raw).replace(/"/g, '""')}"`;
}

function likePrefix(relPath) {
  return `${String(relPath).replace(/[\\%_]/g, "\\$&")}/%`;
}

function openDatabase(dbPath) {
  if (process.versions.electron) {
    const Database = require("better-sqlite3");
    const db = new Database(dbPath);
    db.pragma("journal_mode = WAL");
    db.pragma("synchronous = NORMAL");
    return db;
  }
  const { DatabaseSync } = require("node:sqlite");
  const db = new DatabaseSync(dbPath);
  db.exec("PRAGMA journal_mode = WAL");
  db.exec("PRAGMA synchronous = NORMAL");
  return db;
}

function createTriggers(db) {
  db.exec(`
    CREATE TRIGGER IF NOT EXISTS notes_ai AFTER INSERT ON notes BEGIN
      INSERT INTO notes_fts(rowid, name_fold, title_fold, body_fold)
      VALUES (new.id, new.name_fold, new.title_fold, new.body_fold);
    END;
    CREATE TRIGGER IF NOT EXISTS notes_ad AFTER DELETE ON notes BEGIN
      INSERT INTO notes_fts(notes_fts, rowid, name_fold, title_fold, body_fold)
      VALUES ('delete', old.id, old.name_fold, old.title_fold, old.body_fold);
    END;
    CREATE TRIGGER IF NOT EXISTS notes_au AFTER UPDATE ON notes BEGIN
      INSERT INTO notes_fts(notes_fts, rowid, name_fold, title_fold, body_fold)
      VALUES ('delete', old.id, old.name_fold, old.title_fold, old.body_fold);
      INSERT INTO notes_fts(rowid, name_fold, title_fold, body_fold)
      VALUES (new.id, new.name_fold, new.title_fold, new.body_fold);
    END;
  `);
}

function dropTriggers(db) {
  db.exec(`
    DROP TRIGGER IF EXISTS notes_ai;
    DROP TRIGGER IF EXISTS notes_ad;
    DROP TRIGGER IF EXISTS notes_au;
  `);
}

function noteRow(note) {
  const body = String(note.body ?? "");
  const name = String(note.name ?? "");
  const title = titleOf(body, name);
  return {
    path: String(note.relPath),
    name,
    title,
    body,
    bodyFold: fold(body),
    nameFold: fold(name),
    titleFold: fold(title),
    mtime: Number(note.mtime) || 0,
    size: Number(note.size) || 0,
  };
}

function openHandle(dbPath) {
  try {
    const db = openDatabase(dbPath);
    ensureSchema(db);
    return db;
  } catch {
    fs.rmSync(dbPath, { force: true });
    fs.rmSync(`${dbPath}-wal`, { force: true });
    fs.rmSync(`${dbPath}-shm`, { force: true });
    const db = openDatabase(dbPath);
    try {
      ensureSchema(db);
    } catch (second) {
      try {
        db.close();
      } catch {
        /* close can throw after a failed open */
      }
      throw second;
    }
    return db;
  }
}

function openSearchIndex(dbPath) {
  fs.mkdirSync(path.dirname(dbPath), { recursive: true });
  const db = openHandle(dbPath);

  const insertNote = () =>
    db.prepare(
      `INSERT INTO notes(path, name, title, body, body_fold, name_fold, title_fold, mtime, size)
       VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)`,
    );

  function transaction(run) {
    db.exec("BEGIN");
    try {
      run();
      db.exec("COMMIT");
    } catch (error) {
      try {
        db.exec("ROLLBACK");
      } catch {
        /* rollback is a no-op when the transaction already ended */
      }
      throw error;
    }
  }

  function meta(key) {
    const row = db.prepare("SELECT value FROM meta WHERE key = ?").get(key);
    return row ? row.value : null;
  }

  function putMeta(key, value) {
    db.prepare(
      "INSERT INTO meta(key, value) VALUES (?, ?) ON CONFLICT(key) DO UPDATE SET value = excluded.value",
    ).run(key, value);
  }

  const insertFile = () =>
    db.prepare(
      `INSERT INTO filenames(path, name, name_fold, path_fold)
       VALUES (?, ?, ?, ?)
       ON CONFLICT(path) DO UPDATE SET
         name = excluded.name,
         name_fold = excluded.name_fold,
         path_fold = excluded.path_fold`,
    );

  function writeFilename(row) {
    insertFile().run(row.path, row.name, row.nameFold, fold(row.path));
  }

  function writeNote(note) {
    const row = noteRow(note);
    db.prepare("DELETE FROM notes WHERE path = ?").run(row.path);
    insertNote().run(
      row.path,
      row.name,
      row.title,
      row.body,
      row.bodyFold,
      row.nameFold,
      row.titleFold,
      row.mtime,
      row.size,
    );
    writeFilename(row);
  }

  function markdownEntries(entries) {
    return entries.filter((entry) => entry && !entry.isDir && String(entry.name).endsWith(".md"));
  }

  function replaceAll(vaultPath, notes) {
    transaction(() => {
      dropTriggers(db);
      db.exec("DELETE FROM notes");
      db.exec("DELETE FROM filenames");
      const insert = insertNote();
      const insertName = insertFile();
      for (const note of notes) {
        const row = noteRow(note);
        insert.run(
          row.path,
          row.name,
          row.title,
          row.body,
          row.bodyFold,
          row.nameFold,
          row.titleFold,
          row.mtime,
          row.size,
        );
        insertName.run(row.path, row.name, row.nameFold, fold(row.path));
      }
      db.exec("INSERT INTO notes_fts(notes_fts) VALUES('rebuild')");
      putMeta("vault", vaultPath);
      putMeta("schema", SCHEMA);
      putMeta("ready", "1");
      createTriggers(db);
    });
  }

  function readyFor(vaultPath) {
    return meta("ready") === "1" && meta("schema") === SCHEMA && meta("vault") === vaultPath;
  }

  function sync(vaultPath, entries, readBody) {
    const files = markdownEntries(entries);
    if (!readyFor(vaultPath)) {
      const notes = [];
      for (const entry of files) {
        const body = readBody(entry.relPath);
        if (typeof body !== "string") continue;
        notes.push({ ...entry, body });
      }
      replaceAll(vaultPath, notes);
      return { mode: "full", updated: notes.length };
    }

    const existing = new Map(
      db.prepare("SELECT path, mtime, size FROM notes").all().map((row) => [row.path, row]),
    );
    const next = new Map(files.map((entry) => [entry.relPath, entry]));
    const removed = [];
    for (const relPath of existing.keys()) {
      if (!next.has(relPath)) removed.push(relPath);
    }
    const changed = [];
    for (const entry of files) {
      const prev = existing.get(entry.relPath);
      const mtime = Number(entry.mtime) || 0;
      const size = Number(entry.size) || 0;
      if (!prev || prev.mtime !== mtime || prev.size !== size) changed.push(entry);
    }
    if (removed.length === 0 && changed.length === 0) return { mode: "noop", updated: 0 };

    let updated = 0;
    transaction(() => {
      const removeOne = db.prepare("DELETE FROM notes WHERE path = ?");
      const removeName = db.prepare("DELETE FROM filenames WHERE path = ?");
      for (const relPath of removed) {
        removeOne.run(relPath);
        removeName.run(relPath);
        updated += 1;
      }
      for (const entry of changed) {
        const body = readBody(entry.relPath);
        if (typeof body !== "string") {
          removeOne.run(entry.relPath);
          removeName.run(entry.relPath);
        } else {
          writeNote({ ...entry, body });
        }
        updated += 1;
      }
    });
    return { mode: "diff", updated };
  }

  function upsert(note) {
    transaction(() => writeNote(note));
  }

  function remove(relPath, asDir) {
    transaction(() => {
      if (asDir) {
        const prefix = likePrefix(relPath);
        db.prepare("DELETE FROM notes WHERE path = ? OR path LIKE ? ESCAPE '\\'").run(relPath, prefix);
        db.prepare("DELETE FROM filenames WHERE path = ? OR path LIKE ? ESCAPE '\\'").run(relPath, prefix);
        return;
      }
      db.prepare("DELETE FROM notes WHERE path = ?").run(relPath);
      db.prepare("DELETE FROM filenames WHERE path = ?").run(relPath);
    });
  }

  function matchFiles(query) {
    const needle = fold(String(query ?? "").trim());
    if (!needle) {
      return db
        .prepare("SELECT path, name FROM filenames ORDER BY name COLLATE NOCASE LIMIT 50")
        .all()
        .map((row) => ({ relPath: row.path, name: row.name }));
    }
    return db
      .prepare(
        `SELECT path, name,
           CASE
             WHEN instr(name_fold, ?) > 0 THEN instr(name_fold, ?)
             ELSE 1000 + instr(path_fold, ?)
           END AS rank
         FROM filenames
         WHERE instr(name_fold, ?) > 0 OR instr(path_fold, ?) > 0
         ORDER BY rank ASC, name COLLATE NOCASE
         LIMIT 50`,
      )
      .all(needle, needle, needle, needle, needle)
      .map((row) => ({ relPath: row.path, name: row.name }));
  }

  function hitFrom(row, needle) {
    const nameMatch = needle.test(row.name);
    let snippet = "";
    const first = String(row.body).search(needle);
    if (first >= 0) {
      snippet = String(row.body).slice(Math.max(0, first - 60), first + 120).replace(/\n+/g, " ");
    }
    return {
      relPath: row.path,
      title: row.title,
      snippet,
      nameMatch,
      mtime: row.mtime,
    };
  }

  function search(query, opts = {}) {
    const q = String(query ?? "").trim();
    if (!q) return [];
    const caseSensitive = Boolean(opts.caseSensitive);
    const folder = opts.folder ? String(opts.folder) : "";
    if (opts.regex) {
      let needle;
      try {
        needle = new RegExp(q, caseSensitive ? "" : "i");
      } catch {
        return [{ error: "Invalid regular expression" }];
      }
      const rows = db.prepare("SELECT path, name, title, body, mtime FROM notes").all();
      const results = [];
      for (const row of rows) {
        if (!inFolder(row.path, folder)) continue;
        if (!needle.test(row.name) && !needle.test(row.body)) continue;
        results.push(hitFrom(row, needle));
        if (results.length >= MAX_RESULTS) break;
      }
      return results;
    }

    const folded = fold(q);
    const rows = folded.length < TRIGRAM_MIN
      ? db.prepare(
          `SELECT path, name, title, body, mtime FROM notes
           WHERE instr(body_fold, ?) > 0 OR instr(name_fold, ?) > 0 OR instr(title_fold, ?) > 0
           LIMIT 2000`,
        ).all(folded, folded, folded)
      : db.prepare(
          `SELECT n.path AS path, n.name AS name, n.title AS title, n.body AS body, n.mtime AS mtime
           FROM notes_fts
           JOIN notes n ON n.id = notes_fts.rowid
           WHERE notes_fts MATCH ?
           LIMIT 2000`,
        ).all(trigramQuery(q));

    const needle = new RegExp(escapeRegExp(q), caseSensitive ? "" : "i");
    const results = [];
    for (const row of rows) {
      if (!inFolder(row.path, folder)) continue;
      if (caseSensitive && !row.body.includes(q) && !row.name.includes(q) && !row.title.includes(q)) {
        continue;
      }
      if (!needle.test(row.name) && !needle.test(row.body) && !needle.test(row.title)) continue;
      results.push(hitFrom(row, needle));
      if (results.length >= MAX_RESULTS) break;
    }
    return results;
  }

  function listNotes() {
    return db
      .prepare("SELECT path, name, title, body, mtime, size FROM notes ORDER BY path")
      .all();
  }

  function isReady() {
    return meta("ready") === "1";
  }

  function close() {
    db.close();
  }

  return { sync, upsert, remove, listNotes, search, matchFiles, isReady, close, dbPath };
}

function ensureSchema(db) {
  db.exec(`
    CREATE TABLE IF NOT EXISTS meta (
      key TEXT PRIMARY KEY,
      value TEXT NOT NULL
    );
    CREATE TABLE IF NOT EXISTS notes (
      id INTEGER PRIMARY KEY,
      path TEXT NOT NULL UNIQUE,
      name TEXT NOT NULL,
      title TEXT NOT NULL,
      body TEXT NOT NULL,
      body_fold TEXT NOT NULL,
      name_fold TEXT NOT NULL,
      title_fold TEXT NOT NULL,
      mtime REAL NOT NULL,
      size INTEGER NOT NULL
    );
    CREATE TABLE IF NOT EXISTS filenames (
      path TEXT PRIMARY KEY,
      name TEXT NOT NULL,
      name_fold TEXT NOT NULL,
      path_fold TEXT NOT NULL
    );
    CREATE VIRTUAL TABLE IF NOT EXISTS notes_fts USING fts5(
      name_fold,
      title_fold,
      body_fold,
      content='notes',
      content_rowid='id',
      tokenize='trigram'
    );
  `);
  createTriggers(db);
}

module.exports = {
  INDEX_FILE_NAME,
  openSearchIndex,
};
