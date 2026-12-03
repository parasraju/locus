# Locus roadmap

This file is the ordered list of Locus work, including work that already ships. The order is the pick-up order for the Coder and Tester bots.

## Now

Pick up these open `locus-bot` issues in this order.

1. [Vault search pane (slice 1): search all notes from a sidebar pane](https://github.com/parasraju/locus/issues/4). Feature.
2. [Show each note's title in the file tree and on tabs](https://github.com/parasraju/locus/issues/31). Feature.
3. [Settings screen (slice 1): open Settings with theme and editor font size](https://github.com/parasraju/locus/issues/32). Feature. Needs Locus Designer's spec for the layout.
4. [First-run welcome screen with a sample notes folder](https://github.com/parasraju/locus/issues/33). Feature. Locus Growth owns it.
5. [Keyboard shortcuts panel](https://github.com/parasraju/locus/issues/34). Feature. Locus Support owns it.
6. [Trash view and restore (slice 1): list and restore trashed notes](https://github.com/parasraju/locus/issues/6). Feature.
7. [Templates (slice 1): insert a note from the Templates folder](https://github.com/parasraju/locus/issues/7). Feature.
8. [Large-note preview re-parses the whole note on every edit](https://github.com/parasraju/locus/issues/13). Performance. PR #30 is open for it.
9. [Broken wikilinks do not offer to create the missing note](https://github.com/parasraju/locus/issues/14). Bug. The create UI needs Locus Designer's input.
10. [Add a startup benchmark script for the 10,000-file corpus](https://github.com/parasraju/locus/issues/23). Performance.

## Next

Build these milestones after the list above, in the heading order. Settings is first because Paras asked for visible settings work. Search comes next, then daily notes and templates, tags, export, import, and other desktop builds.

### Settings

`Explorer` has a Settings menu that calls `toggleTheme` in `app/src/App.tsx`. There is no Settings screen. `toggleTheme` writes `theme` through `api().settings`. The UI also writes `favorites` through `api().settings`. `vault:open` in `app/electron/main.cjs` writes `recentVaults`. These slices start after #32.

Build the rest of Settings in this order.

1. Choose and change the vault location from Settings.
2. List keyboard shortcuts in Settings. Reuse the table from #34.
3. Add editor font family and line width.
4. Add a default template for new notes. That is the "Fill a new note from one default template" idea in `docs/research/2026-11-30-most-requested-features-in-competitors.md`.

### Faster search index

`searchNotes` in `app/electron/main.cjs` walks `cachedEntries` and reads the Markdown files. It tests the query as a regular expression. The loop stops after 5000 Markdown files (`MAX_SEARCH_FILES`) or 200 results (`MAX_SEARCH_RESULTS`). The Links tab in `RightPanel.tsx` calls `api().search.notes` on the open note. Issue #4 covers the search pane on that same call. ADR-005 in `PRD.md` chooses SQLite FTS5 in app user-data. It also chooses a separate filename index for the quick switcher. Boolean queries and saved searches in FR-08 come after these three slices.

Build the index in this order.

1. Build the full-text index when a vault opens. Update that index from `startWatcher` when one file changes. A full re-index of 100k notes takes at most 8 seconds (PF-08 in section 7.1). That row is for one full run. An update of one file takes at most 500 ms (PF-08). FR-08.
2. Make `searchNotes` read that index. A full-text query over 100k notes takes at most 150 ms (PF-06 in section 7.1). FR-08.
3. Answer Ctrl+O filename queries in `CommandPalette` from the filename index. A match takes at most 50 ms (PF-07 in section 7.1). FR-08.1.

### Daily note templates

`openDaily` in `App.tsx` opens `YYYY-MM-DD.md` in the vault root and creates that file when it is missing. The new file is a heading with that date. Issue #7 inserts a file from `Templates/` at the cursor and replaces `{{date}}` and `{{title}}`. These slices start after that issue. Rendering a template and inserting it takes at most 100 ms (PF-20 in section 7.1) on each slice below.

Build the daily note and the rest of templates in this order.

1. Add a command that creates a new note from a file in `Templates/`. FR-10.1.
2. When today's note is missing, create it from a daily-note template. Store the folder and the date pattern in settings. Opening that note again on the same day leaves the file unchanged. FR-09.2 and FR-09.3.
3. Resolve `{{time}}`, formatted dates, relative dates such as `{{date:+1d}}`, `{{folder}}`, and `{{note}}` at insert time. FR-10.2, FR-10.3, and FR-10.4.
4. Add previous-day and next-day commands. Each command opens that day's note. It creates the note from the same template when the file is missing. FR-09.4.

### Tags

`extractTags` in `RightPanel.tsx` collects `#` words from the open note and shows them on the Properties tab. The scan covers the whole note string. A `#` word inside a code fence is included. A frontmatter list such as `tags: [a]` never reaches `extractTags`. The sidebar has no tag tree.

Build tags in this order.

1. Parse `#tag` and `#parent/child` in note text. Skip code spans, code fences, URLs, and heading markers. FR-07.1.
2. Merge frontmatter `tags` with the inline tags and show both on the note. FR-07.2.
3. Add a nested tag list in the sidebar, with a count on each tag. Choosing a tag shows the notes that contain it. FR-07.3.
4. Filter by tag from the sidebar, from the command palette, and with a `tag:` query on the search index above. FR-07.4.
5. Autocomplete `#` in the editor to an existing tag path. FR-07.5.

Vault-wide tag rename is FR-07.6. Schedule it after these slices.

### Export to HTML and PDF

The command list in `App.tsx` has no export command.

Build export in this order.

1. Export the active note to one HTML file with the CSS inlined. HTML export of one note takes at most 1 second (FR-28). FR-28.1 and FR-28.3.
2. Export the active note to PDF. Export of one note takes at most 3 seconds (PF-19 in section 7.1). FR-28.1 and FR-28.2.

### Import

`api().vault.open` uses the chosen folder as the vault. The slices below copy files into that vault. Section 7.1 has no import row.

Build import in this order.

1. Copy a Markdown folder into the open vault and leave the source files unchanged. Show the file count before the copy starts. A cancel during that preview leaves the vault unchanged. FR-29.2 and FR-29.6.
2. Import an Obsidian vault and convert its wikilinks. List each dropped construct in the report. FR-29.3.

Notion import (FR-29.4) and Evernote import (FR-29.5) come after these two slices.

### macOS and Linux builds

The `dist` script in `app/package.json` runs `electron-builder --win`. The Windows targets in that file are `nsis` and `portable`. Section 7.1 has no packaging row.

Build the other desktops in this order.

1. Add a macOS DMG target to `dist`. CP-03 in section 7.7 names that DMG. Signing that DMG is part of release automation in Later.
2. Add Linux AppImage, deb, and snap targets to `dist`. CP-03 in section 7.7 names those installers.

## Later

These docs and infra items come after the milestones above.

- Add a root `LICENSE` file that matches the MIT license named in `app/package.json`.
- Add `CONTRIBUTING.md` and the FAQ. Another bot owns both. This list only records them.
- `.github/workflows/release.yml` publishes the Windows installers. A push to `main` that changes `app/package.json`, or a `workflow_dispatch`, starts the `release` job on `windows-latest`. The job reads the version from `app/package.json`. If tag `v` plus that version already exists, it does not package or publish. Otherwise it runs `npm ci`, `npm test`, and `npm run dist` in `app/`, writes that version's `CHANGELOG.md` section as the release body, and uploads `app/release/Locus Setup *.exe` and `app/release/Locus *.exe`. macOS and Linux publishing are still missing. Signing is off: the job sets `CSC_IDENTITY_AUTO_DISCOVERY` to false, and `win.signAndEditExecutable` in `app/package.json` is false.

## Shipped

These parts run in the app today.

- Tabs. `App.tsx` keeps open notes in `tabs`. Ctrl+W or Cmd+W closes the active tab.
- Command palette. Ctrl+P or Cmd+P opens `CommandPalette`. Ctrl+O or Cmd+O opens the file list in that palette.
- Daily note. The command `Open daily note` runs `openDaily`. That function opens `YYYY-MM-DD.md` in the vault root and creates that file when it is missing.
- Trash. Choosing Delete in `Explorer` runs `deleteFile`. That function asks for confirmation, then calls `api().fs.trash`. `trashPath` in `app/electron/main.cjs` calls `moveToTrash` in `app/electron/trash.cjs`. The destination is `.locus/trash/<YYYY-MM-DD>/<original relative path>`. If that path is already in today's trash, the day folder is `<YYYY-MM-DD>-2`, then `-3`.
- Wikilink rewrite. `renameFile` calls `api().fs.rename`. `rewriteLinks` in `app/electron/main.cjs` updates `[[Old]]` and `[[Old|alias]]` to the new base name.
- Outline. The Outline tab in `RightPanel` lists headings from `extractHeadings`. `outlineJump` scrolls the source editor to that heading when the source view is open.
- Backlinks. The Links tab renders `BacklinkList`, which calls `api().search.notes`.
- Explorer. `Explorer` shows the folder tree, a Favorites list, and a Recent list.
- Editor. `cycleMode` switches the active tab between source and reading. In reading mode, `MarkdownView` renders wikilinks, callouts, KaTeX, Mermaid, and task checkboxes. In source mode, `EditorPane` installs the CodeMirror `searchKeymap`.
- Counts. `StatusBar` and the Properties tab use `wordCount` and `readingTimeMinutes`. The Properties tab also lists inline `#` tags from `extractTags`.
- Save. `scheduleSave` writes the note 800 ms after a change. Ctrl+S and the command `Save note` call `requestSave`.
- Vault. `VaultGate` opens a folder or creates one. `api().vault.open` uses that folder as the vault.
- Theme. `toggleTheme` cycles dark, light, and system.
- Ignored folders. `isIgnored` returns true for every name in `IGNORED_DIRS`, including `node_modules`. `walkVault` skips those entries, and `startWatcher` uses the same check. [#17](https://github.com/parasraju/locus/pull/17).
- Save index. `startWatcher` applies each event with `applyIndexEvent` instead of `refreshIndex`. A change updates that one path in `cachedEntries` and drops only that path from `contentCache`. `vault:open`, `fs:rename`, and `fs:trash` still call `refreshIndex`. [#20](https://github.com/parasraju/locus/pull/20).
- CRLF notes. `titleOf` in `app/electron/noteTitle.cjs` and in `app/src/lib/format.ts` reads a CRLF frontmatter fence. `stripFrontmatter` uses the same fence. `stripTrailingCr` in `app/src/lib/remarkPlugins.ts` drops a trailing `\r` before `splitCallout` matches the marker line. [#19](https://github.com/parasraju/locus/pull/19).
- Same-day trash. [#11](https://github.com/parasraju/locus/pull/11). Two notes with the same file name, `a/Ideas.md` and `b/Ideas.md`, both stay under that day's folder because the destination keeps the relative path.
- Focus. `:focus-visible` in `app/src/styles.css` uses `outline: 2px solid var(--color-locus-accent)` and `outline-offset: 2px`. `@media (prefers-reduced-motion: reduce)` sets `animation: none` on `.locus-anim-fade`, `.locus-anim-pop`, and `.locus-anim-rise`. [#12](https://github.com/parasraju/locus/pull/12).
- Visual polish. `app/src/styles.css` keeps one token scale for both themes. Dark is the `@theme` default. `[data-theme="light"]` overrides those names. [#18](https://github.com/parasraju/locus/pull/18).
- CI. The `check` job in `.github/workflows/ci.yml` runs on `pull_request` and on push to `main`. On `ubuntu-latest` with Node 22, in `app/`, it runs `npm ci`, `npm run typecheck`, a Chrome version check, `npm test`, and `npm run build`. [#15](https://github.com/parasraju/locus/pull/15).
- Windows release. `app/package.json` version is `0.2.0`. The `release` job in `.github/workflows/release.yml` runs `npm run dist` (`npm run build && electron-builder --win --publish never`) and uploads the NSIS and portable exes. [#21](https://github.com/parasraju/locus/pull/21).
- Startup timing. The `vault:open` handler in `app/electron/main.cjs` logs `formatVaultOpenTiming` from `app/electron/startupTiming.js` when a vault finishes opening. The line names `window`, `settings`, `walkVault`, `watcher`, `vaultOpen`, and `files`. `App.tsx` logs `formatFirstNoteTiming` after `openVault` sets the first note's content. [#26](https://github.com/parasraju/locus/pull/26).
- Sidebar filter. `Explorer` calls `visibleRelPaths` in `app/src/lib/explorerFilter.ts` with the sidebar filter text. `visibleRelPaths` keeps a file when its name contains that text. The match ignores case. A folder stays when its name matches, or when a file inside it matches. `Explorer` hides every other row. Favorites use `matchesFilename` on the same text. [#27](https://github.com/parasraju/locus/pull/27).

## How this file is kept

The Planner bot updates this file each morning. It files new work as a `locus-bot` issue with acceptance criteria, files likely touched, and a test plan. The labels `priority:high` and `priority:medium` set the pick-up order.
