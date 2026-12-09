# Locus roadmap

This is the Locus backlog as of 2026-12-03. Inside each group, build the issues in the listed order. Shipped behavior is at the end.

## Where to start

Start with these five.

1. [#4](https://github.com/parasraju/locus/issues/4) Vault search pane (slice 1): search all notes from a sidebar pane. [Pull request #37](https://github.com/parasraju/locus/pull/37), Vault search pane (slice 1), is open. #42 starts after #4. #50 starts after #42.
2. [#32](https://github.com/parasraju/locus/issues/32) Settings screen (slice 1): open Settings with theme and editor font size. Needs a Designer spec. #40, #45, #62, #63, #65, and #66 start after this screen. Layout notes are in `docs/research/2026-12-03-settings-screen-design.md`.
3. [#31](https://github.com/parasraju/locus/issues/31) Show each note's title in the file tree and on tabs. The file tree and the tabs show the file name. This issue shows the note title instead. Ask Designer before any visual change beyond that label.
4. [#7](https://github.com/parasraju/locus/issues/7) Templates (slice 1): insert a note from the Templates folder. #43 and #44 start after #7. #45 starts after #7 and #32.
5. [#46](https://github.com/parasraju/locus/issues/46) Tags (slice 1): parse #tag and frontmatter tags correctly. #53 starts after this parser.

## Settings

Build Settings in this order.

1. [#32](https://github.com/parasraju/locus/issues/32) Settings screen (slice 1): open Settings with theme and editor font size. Needs a Designer spec.
2. [#40](https://github.com/parasraju/locus/issues/40) Help text and descriptions on the Settings screen. Starts after #32. Locus Support owns this copy.
3. [#62](https://github.com/parasraju/locus/issues/62) Show the open vault path and change the folder. Starts after #32. Clearer errors for a failed open stay #41.
4. [#66](https://github.com/parasraju/locus/issues/66) Add line width under font size. Starts after #32.
5. [#65](https://github.com/parasraju/locus/issues/65) Reset one setting to its default. Starts after #32. #65 treats 16 px as the font-size default. #32 sets that default to 14 px.
6. [#63](https://github.com/parasraju/locus/issues/63) Filter settings by label and description. Starts after #32 and #40.

## Search

Build search in this order.

1. [#4](https://github.com/parasraju/locus/issues/4) Vault search pane (slice 1): search all notes from a sidebar pane. [Pull request #37](https://github.com/parasraju/locus/pull/37), Vault search pane (slice 1), is open.
2. [#42](https://github.com/parasraju/locus/issues/42) Full-text index (slice 1): build and update an FTS5 index. Starts after #4.
3. [#50](https://github.com/parasraju/locus/issues/50) Full-text index (slice 2): searchNotes reads the FTS5 index. Starts after #42.
4. [#51](https://github.com/parasraju/locus/issues/51) Full-text index (slice 3): answer Ctrl+O from a filename index. Starts after #42. Full-text query changes stay in #50.
5. [#59](https://github.com/parasraju/locus/issues/59) Preview a vault-wide replace before writing.

Boolean queries and saved searches have no open issue.

## Templates and daily notes

Build templates and daily notes in this order.

1. [#7](https://github.com/parasraju/locus/issues/7) Templates (slice 1): insert a note from the Templates folder.
2. [#43](https://github.com/parasraju/locus/issues/43) Templates (slice 2): create a new note from a Templates file. Starts after #7.
3. [#44](https://github.com/parasraju/locus/issues/44) Templates (slice 3): resolve time, relative dates, folder, and note tokens. Starts after #7. Use the same renderer for #43 and #45 once those commands exist.
4. [#45](https://github.com/parasraju/locus/issues/45) Daily notes (slice 2): create today's note from a daily-note template. Starts after #7 and #32. Needs a Designer spec.
5. [#52](https://github.com/parasraju/locus/issues/52) Daily notes (slice 3): previous-day and next-day commands. Starts after #45.

A default template for every new note has no open issue.

## Tags

Build tags in this order.

1. [#46](https://github.com/parasraju/locus/issues/46) Tags (slice 1): parse #tag and frontmatter tags correctly.
2. [#53](https://github.com/parasraju/locus/issues/53) Tags (slice 2): nested tag list in the sidebar. Starts after #46. Needs a Designer spec.

A `tag:` query, a command-palette tag filter, `#` autocomplete, and a vault-wide tag rename have no open issue.

## Export and import

Build export and import in this order.

1. [#47](https://github.com/parasraju/locus/issues/47) Export (slice 1): export the active note to HTML.
2. [#54](https://github.com/parasraju/locus/issues/54) Export (slice 2): export the active note to PDF. Starts after #47.
3. [#48](https://github.com/parasraju/locus/issues/48) Import (slice 1): copy a Markdown folder into the open vault. Needs a Designer spec.

Obsidian import, Notion import, and Evernote import have no open issue.

## Notes

Build these note changes in this order.

1. [#31](https://github.com/parasraju/locus/issues/31) Show each note's title in the file tree and on tabs. The change is the label text. Ask Designer before any other visual change.
2. [#6](https://github.com/parasraju/locus/issues/6) Trash view and restore (slice 1): list and restore trashed notes. The same-day trash collision fix already shipped in [#11](https://github.com/parasraju/locus/pull/11), fix(trash): keep same-named notes trashed on the same day.
3. [#14](https://github.com/parasraju/locus/issues/14) Broken wikilinks do not offer to create the missing note. Needs a Designer spec. The resolve logic in `openByTitle` can land before that spec.
4. [#61](https://github.com/parasraju/locus/issues/61) Open a folder from a wikilink. Creating a missing note stays #14.
5. [#67](https://github.com/parasraju/locus/issues/67) Update heading links when the heading text changes.
6. [#64](https://github.com/parasraju/locus/issues/64) Toggle a task checkbox inside a table cell.

## Help and onboarding

Build these in this order.

1. [#38](https://github.com/parasraju/locus/issues/38) Tooltips and accessible names for toolbar and sidebar buttons. Locus Support owns this. Show Cmd on macOS and Ctrl on Windows and Linux, as #34 does.
2. [#41](https://github.com/parasraju/locus/issues/41) Clearer errors when a vault cannot be opened.
3. [#39](https://github.com/parasraju/locus/issues/39) Friendly empty states for an empty vault, empty folder, and no search results. Locus Support owns this. The empty-vault and empty-folder text can start now. The search no-results state starts after #4.
4. [#34](https://github.com/parasraju/locus/issues/34) Keyboard shortcuts panel. Needs a Designer spec. Locus Support owns this panel.
5. [#33](https://github.com/parasraju/locus/issues/33) First-run welcome screen with a sample notes folder. Needs a Designer spec. Locus Growth owns this screen.

## Packaging

Build packaging in this order.

1. [#49](https://github.com/parasraju/locus/issues/49) Packaging (slice 1): add a macOS DMG target to dist. Signing stays off. Leave `.github/workflows/release.yml` as the Windows job.

`app/package.json` version is 1.0.0. `npm run dist` runs `electron-builder --win` for the NSIS and portable exes. `.github/workflows/release.yml` runs on `windows-latest`. It starts when `app/package.json` changes on `main`, or when someone starts it with `workflow_dispatch`. The job skips packaging and the GitHub release when tag `v` plus the version already exists. Signing is off. `CSC_IDENTITY_AUTO_DISCOVERY` is false in the workflow, and `win.signAndEditExecutable` is false in `app/package.json`. Draft release notes are #60.

Linux AppImage, deb, and snap targets have no open issue. A root `LICENSE` file has no open issue. `app/package.json` names the MIT license. `CONTRIBUTING.md` and the FAQ are in [pull request #69](https://github.com/parasraju/locus/pull/69), docs: add CONTRIBUTING, FAQ and PR template; fix troubleshooting.

## Growth

[#57](https://github.com/parasraju/locus/issues/57), [#58](https://github.com/parasraju/locus/issues/58), and [#60](https://github.com/parasraju/locus/issues/60) were proposed in [#56](https://github.com/parasraju/locus/pull/56), chore(growth): clean up README, CHANGELOG and growth docs. That pull request is merged. It only edits `README.md` and `CHANGELOG.md`.

Build these in this order.

1. [#57](https://github.com/parasraju/locus/issues/57) Growth: in-app What's new panel after an update. The panel reads the local changelog and makes no network request. Follow the Designer rules.
2. [#58](https://github.com/parasraju/locus/issues/58) Growth: landing page with screenshots of the real UI. Keep this page out of `app/index.html`.
3. [#60](https://github.com/parasraju/locus/issues/60) Growth: release-drafter to group merged PRs into draft release notes. The drafter updates one draft release. Tags and executables stay with `release.yml`. That workflow remains the publisher.

## Performance

The open performance issue is the startup benchmark. The full-text index issues #42, #50, and #51 are under Search.

1. [#23](https://github.com/parasraju/locus/issues/23) Add a startup benchmark script for the 10,000-file corpus. The script reads the startup log lines from [#22](https://github.com/parasraju/locus/issues/22), Log a startup timing breakdown when a vault opens. That issue shipped in [#26](https://github.com/parasraju/locus/pull/26), feat(vault): log a startup timing breakdown.

## Open pull requests

These pull requests are open.

1. [#37](https://github.com/parasraju/locus/pull/37) Vault search pane (slice 1). It closes #4 when it merges.
2. [#55](https://github.com/parasraju/locus/pull/55) chore(app): drop unused theme dependency and private types.
3. [#69](https://github.com/parasraju/locus/pull/69) docs: add CONTRIBUTING, FAQ and PR template; fix troubleshooting.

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
- Large-note preview. Reading mode reuses a markdown block when its source did not change. [#30](https://github.com/parasraju/locus/pull/30), fix(preview): reuse unchanged markdown blocks, closed [#13](https://github.com/parasraju/locus/issues/13), Large-note preview re-parses the whole note on every edit.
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
- CI. The `check` job in `.github/workflows/ci.yml` runs on `pull_request` and on push to `main`. On `ubuntu-latest` with Node 22, in `app/`, it runs `npm ci`, `npm run typecheck`, a Chrome version check, `npm test`, `npm run build`, and `npm run test:electron`. [#15](https://github.com/parasraju/locus/pull/15).
- Windows release. `app/package.json` version is `0.2.0`. The `release` job in `.github/workflows/release.yml` runs `npm run dist` (`npm run build && electron-builder --win --publish never`) and uploads the NSIS and portable exes. [#21](https://github.com/parasraju/locus/pull/21).
- Startup timing. The `vault:open` handler in `app/electron/main.cjs` logs `formatVaultOpenTiming` from `app/electron/startupTiming.js` when a vault finishes opening. The line names `window`, `settings`, `walkVault`, `watcher`, `vaultOpen`, and `files`. `App.tsx` logs `formatFirstNoteTiming` after `openVault` sets the first note's content. [#26](https://github.com/parasraju/locus/pull/26).
- Sidebar filter. `Explorer` calls `visibleRelPaths` in `app/src/lib/explorerFilter.ts` with the sidebar filter text. `visibleRelPaths` keeps a file when its name contains that text. The match ignores case. A folder stays when its name matches, or when a file inside it matches. `Explorer` hides every other row. Favorites use `matchesFilename` on the same text. [#27](https://github.com/parasraju/locus/pull/27).

These documentation pull requests merged from 2026-12-01 through 2026-12-03. The app notes above cover #27 and #30.

- [#28](https://github.com/parasraju/locus/pull/28) docs: refresh README for v0.2.0 and add Unreleased changelog.
- [#29](https://github.com/parasraju/locus/pull/29) docs: add troubleshooting guide for v0.2.0.
- [#35](https://github.com/parasraju/locus/pull/35) docs(roadmap): lead with visible UI, features, and settings work. This file replaces that roadmap text.
- [#36](https://github.com/parasraju/locus/pull/36) docs(research): settings screen design across note apps.
- [#56](https://github.com/parasraju/locus/pull/56) chore(growth): clean up README, CHANGELOG and growth docs.
- [#68](https://github.com/parasraju/locus/pull/68) docs(research): index reports and tidy links.
