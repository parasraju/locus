# Changelog

All notable changes to this project are documented in this file.

The format is based on [Keep a Changelog](https://keepachangelog.com/en/1.1.0/),
and this project adheres to [Semantic Versioning](https://semver.org/spec/v2.0.0.html).

## [Unreleased]

## [1.0.0] - 2026-12-09

### Notes

- **Insert template** fills `{{date}}`, `{{time}}`, `{{title}}`, `{{folder}}`, and `{{note}}` from the Markdown files in `Templates`. `{{date:YYYY-MM-DD}}`, `{{date:+1d}}`, and `{{date:-1d}}` resolve. An unknown token stays as written. A missing `Templates` folder explains how to create it ([#82](https://github.com/parasraju/locus/pull/82)).
- **New note from template** asks for a name and writes the filled template in the vault. It refuses to overwrite an existing file ([#82](https://github.com/parasraju/locus/pull/82)).
- **Open daily note** creates today's note from a folder, a date pattern, and a template. The defaults are the vault root, `YYYY-MM-DD`, and `Templates/Daily.md`. Opening that note again leaves the file unchanged. A missing template creates a heading ([#82](https://github.com/parasraju/locus/pull/82)).
- **Open previous daily note** and **Open next daily note** move one day. They do not overwrite an existing file ([#82](https://github.com/parasraju/locus/pull/82)).
- The sidebar nests tags that contain a slash and shows a count for each tag. The tags come from the note body and from frontmatter. Tags in code, URLs, and heading markers are skipped. Choosing a tag lists the notes that contain that tag ([#82](https://github.com/parasraju/locus/pull/82)).
- **Show trash** lists each item with its original path. Restore puts the item back. If that path already exists, restore changes nothing ([#82](https://github.com/parasraju/locus/pull/82)).

### Links

- A missing wikilink stays visually distinct. Confirming creates that note in the vault and opens it. Cancel writes nothing ([#83](https://github.com/parasraju/locus/pull/83)).
- A wikilink whose name is a folder expands that folder when no note has the same name ([#83](https://github.com/parasraju/locus/pull/83)).
- A wikilink with a heading, such as `[[Target#Section]]`, opens that heading in the editor and in the preview ([#81](https://github.com/parasraju/locus/pull/81)).
- Saving a renamed heading rewrites `[[Note#Old]]` and `[[Note#Old|alias]]` in other notes. A save that only edits a paragraph leaves those links alone ([#83](https://github.com/parasraju/locus/pull/83)).
- A task checkbox in a table cell toggles that cell. A task outside the table toggles its own line ([#83](https://github.com/parasraju/locus/pull/83)).

### Search

- **Search in vault** (`Ctrl+Shift+F`) lists each matching note's title, path, and snippet. The list updates as you type. Case and regex toggles are in the pane. An invalid regex shows the error inline. No matches says **No notes match that search**. The toolbar **Search** button opens the same pane ([#37](https://github.com/parasraju/locus/pull/37), [#81](https://github.com/parasraju/locus/pull/81), [#85](https://github.com/parasraju/locus/pull/85)).
- Opening a vault builds a SQLite FTS5 index. A later edit updates that note. Search reads the index ([#85](https://github.com/parasraju/locus/pull/85)).
- `Ctrl+O` matches note names from a filename index ([#85](https://github.com/parasraju/locus/pull/85)).
- **Replace in vault** lists every note that contains a literal string. It writes only after you confirm ([#85](https://github.com/parasraju/locus/pull/85)).
- The sidebar filter hides a file whose name does not contain the query. The match ignores case. A folder stays when its name matches, or when a file inside it matches. No matches shows **No files match** and **Clear filter** ([#27](https://github.com/parasraju/locus/pull/27)).

### Export and import

- **Export note to HTML** writes one file with the reading view and the CSS inlined. The vault note stays Markdown. Cancel writes nothing ([#83](https://github.com/parasraju/locus/pull/83)).
- **Export note to PDF** prints that same HTML. Cancel writes nothing ([#83](https://github.com/parasraju/locus/pull/83)).
- **Import Markdown folder** shows how many files will be copied. Confirm copies new `.md` files, skips paths that already exist, and leaves the source folder unchanged ([#83](https://github.com/parasraju/locus/pull/83)).

### Settings

- **Open settings** (`Ctrl+,`) stores the theme, editor font size, and line width on this machine. The font size default is 16 px. Line width is Narrow (32rem), Default (40rem), or Wide (48rem). The screen shows the open vault path. **Change folder** opens the folder you pick. `Ctrl+F` filters the list. **Reset** appears only when a setting is off its default ([#84](https://github.com/parasraju/locus/pull/84)).
- The file tree and tabs show the frontmatter title, then the first heading, then the file name ([#84](https://github.com/parasraju/locus/pull/84)).
- `Ctrl+/` opens the shortcuts panel ([#84](https://github.com/parasraju/locus/pull/84)).
- The first launch offers an existing folder or a folder of sample notes. Later launches open the last vault ([#84](https://github.com/parasraju/locus/pull/84)).
- A missing folder says it is missing or was moved. A path that is a file says to choose a folder. A permission error says Locus could not read that folder. A missing recent vault offers **Forget this vault** and leaves the files on disk alone. An empty vault says **Vault is empty** and offers **Create your first note**. An empty folder offers **New note in this folder** ([#84](https://github.com/parasraju/locus/pull/84)).
- Shortcut labels use Cmd on macOS and Ctrl on Windows and Linux. `Ctrl+B` toggles bold and `Ctrl+I` toggles italic. On macOS, `Ctrl+E`, `Ctrl+N`, `Ctrl+O`, and `Ctrl+P` run the Locus command ([#81](https://github.com/parasraju/locus/pull/81), [#84](https://github.com/parasraju/locus/pull/84)).
- The preview keeps a rendered block when its source is unchanged ([#30](https://github.com/parasraju/locus/pull/30)).
- After an update, a panel shows this version's notes once. Close stores the version ([#83](https://github.com/parasraju/locus/pull/83)).

### Windows

- The window, the installer, and the portable `.exe` use the Locus icon ([#86](https://github.com/parasraju/locus/pull/86)).
- This release publishes a Windows installer and a portable `.exe`. It does not publish a macOS or Linux build.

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
