# Changelog

All notable changes to this project are documented in this file.

The format is based on [Keep a Changelog](https://keepachangelog.com/en/1.1.0/),
and this project adheres to [Semantic Versioning](https://semver.org/spec/v2.0.0.html).

## [Unreleased]

### Added

- Vault search opens from the sidebar with Ctrl+Shift+F or the command palette command "Search in vault". Results show each note's title, path, and snippet, and they update as you type. Case and regex toggles are in the pane. An invalid regex shows the error inline, and an empty query stays on the empty state. Choosing a result opens that note ([#4](https://github.com/parasraju/locus/issues/4)).
- A research note compares settings screens in other note apps ([docs/research/2026-12-03-settings-screen-design.md](docs/research/2026-12-03-settings-screen-design.md), [#36](https://github.com/parasraju/locus/pull/36)).
- [docs/TROUBLESHOOTING.md](docs/TROUBLESHOOTING.md) covers the unsigned Windows build, startup timing, the sidebar filter, skipped folders, CRLF notes, and one-note saves ([#29](https://github.com/parasraju/locus/pull/29)).
- A research note ranks feature requests from competing plain-Markdown apps ([docs/research/2026-11-30-most-requested-features-in-competitors.md](docs/research/2026-11-30-most-requested-features-in-competitors.md), [#25](https://github.com/parasraju/locus/pull/25)).
- Opening a vault logs one console line. The fields are the time from app ready until the window is created, the time to read settings, and the time to walk the vault. The line also records the time until the watcher call returns, the open handler total, and the file count. The renderer logs the time from the open call returning until the first note is committed ([#26](https://github.com/parasraju/locus/pull/26)).

### Changed

- The roadmap leads with visible UI, features, and settings ([docs/ROADMAP.md](docs/ROADMAP.md), [#35](https://github.com/parasraju/locus/pull/35)).
- The README describes the 0.2.0 theme and records changes after that release ([#28](https://github.com/parasraju/locus/pull/28)).
- The roadmap lists work shipped through 2026-11-28 ([docs/ROADMAP.md](docs/ROADMAP.md), [#24](https://github.com/parasraju/locus/pull/24)).

### Fixed

- Ctrl+B wraps the selection in `**` and Ctrl+I wraps it in `*`. The same shortcut again removes that marker ([#71](https://github.com/parasraju/locus/issues/71)).
- The toolbar search button opens vault search. Its name is Search (Ctrl+Shift+F) ([#72](https://github.com/parasraju/locus/issues/72)).
- A wikilink with a heading, such as `[[Target#Section]]`, opens that heading in view in the editor and in the preview ([#73](https://github.com/parasraju/locus/issues/73)).
- On macOS, Ctrl+E, Ctrl+N, Ctrl+O, and Ctrl+P run the Locus command. The emacs motion on that chord does not run as well ([#74](https://github.com/parasraju/locus/issues/74)).
- The preview keeps a rendered Markdown block when its source is unchanged, and re-parses only the edited region ([#30](https://github.com/parasraju/locus/pull/30)).
- The sidebar filter hides files that do not match the query. The match is a case-insensitive substring of the filename. A folder stays visible when its own name matches. It also stays visible when a file inside it matches. Favorites use the same match. When nothing matches, the sidebar shows "No files match" and a Clear filter button ([#27](https://github.com/parasraju/locus/pull/27)).

## [0.2.0] - 2026-11-28

### Changed

- The shell uses a 4px spacing grid, shared radii, and one frame colour. App chrome uses the system UI font. The editor is 16px on a 1.7 line height, in a 40rem wrapping column. Text meets WCAG AA in light and dark. See [docs/design/visual-language.md](https://github.com/parasraju/locus/blob/main/docs/design/visual-language.md) ([#18](https://github.com/parasraju/locus/pull/18)).
- Keyboard focus uses one accent ring. A reduced-motion preference turns the entrance animations off ([#12](https://github.com/parasraju/locus/pull/12)).
- The README links to GitHub Releases for the Windows installer and the portable build.

### Fixed

- Trash keeps each note's original path, so two notes with the same name trashed on the same day both remain ([#11](https://github.com/parasraju/locus/pull/11), fixes [#1](https://github.com/parasraju/locus/issues/1)).
- Vault indexing and the file watcher skip `node_modules` and the other ignored folders ([#17](https://github.com/parasraju/locus/pull/17), fixes [#2](https://github.com/parasraju/locus/issues/2)).
- Note titles, frontmatter, and the first line of a callout accept CRLF ([#5](https://github.com/parasraju/locus/issues/5)).
- Saving a note updates that note in the file list and the content cache. It does not re-walk the vault ([#3](https://github.com/parasraju/locus/issues/3)).
- A callout keeps its body, and a title on the marker line stays the title ([#15](https://github.com/parasraju/locus/pull/15)).
- Opening a vault lists files and opens Welcome ([#15](https://github.com/parasraju/locus/pull/15)).
- Task checkboxes toggle, including `*` and `+` ([#15](https://github.com/parasraju/locus/pull/15)).
- Saving or leaving a note keeps the last keystrokes on that note ([#15](https://github.com/parasraju/locus/pull/15)).
- Ctrl+E cycles source, split, and reading. Ctrl+Shift+L toggles the theme more than once. Typing after Ctrl+O stays in file mode ([#15](https://github.com/parasraju/locus/pull/15)).
- Wikilink completion inserts the link once, and a wikilink in the preview opens the note ([#15](https://github.com/parasraju/locus/pull/15)).
- Tags inside code are not tags. Renaming a note keeps the favorite. Icon buttons that were hover-only work from the keyboard ([#15](https://github.com/parasraju/locus/pull/15)).

## [0.1.0] - 2026-08-07

### Added

- First public build of the local-first Markdown workspace. Notes are plain `.md` files, with live preview, wikilinks, callouts, KaTeX, Mermaid, and a keyboard-first command palette.
