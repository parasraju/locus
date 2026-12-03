# Troubleshooting

## Windows blocks the installer

The Windows build is unsigned because `signAndEditExecutable` in `app/package.json` is false and the release job sets `CSC_IDENTITY_AUTO_DISCOVERY` to false. Windows may show **Windows protected your PC** before the app starts.

Download the v0.2.0 build and start it.

1. Open the [v0.2.0 release](https://github.com/parasraju/locus/releases/tag/v0.2.0).
2. Download `Locus.Setup.0.2.0.exe`, or download the portable file `Locus.0.2.0.exe`.
3. If Windows shows **Windows protected your PC**, choose **More info**.
4. Choose **Run anyway**.
5. If you ran the installer, open the **Locus** shortcut on the desktop.
6. If you downloaded the portable file, run `Locus.0.2.0.exe`.

## Opening a vault is slow

This section applies to current main and to Unreleased builds. It does not apply to the v0.2.0 download. The startup timing log came in [#26](https://github.com/parasraju/locus/pull/26). That change is Unreleased.

Opening a vault prints `[locus] startup window=` from the main process. The window prints `[locus] startup firstNote=` after the first note is committed. `walkVault` is the time to list the vault. `files` is the file count. `firstNote` is the time until that note is committed.

You see `[locus] startup window=` only in the terminal that started Locus. Start Locus with `npm run dev:electron` in `app/`. If you run `Locus.Setup.0.2.0.exe`, you have no terminal.

You see `[locus] startup firstNote=` in the Developer Tools console. That line exists only on builds that include #26.

Read the main process line from the terminal.

1. Open a terminal in `app/`.
2. Run `npm run dev:electron`.
3. Open the vault.
4. Read the line that starts with `[locus] startup window=`.

Read the window line in Developer Tools.

1. Open the **View** menu.
2. Choose **Toggle Developer Tools**.
3. Open the vault.
4. Read the line that starts with `[locus] startup firstNote=`.

## My notes disappeared

This section applies to current main and to Unreleased builds. It does not apply to the v0.2.0 download. The empty state `No files match` and the **Clear filter** button under that line came in [#27](https://github.com/parasraju/locus/pull/27). That change is Unreleased.

The **Filter files…** field hides a note when the file name does not contain the text. The match ignores case. A folder stays when its name matches. A folder also stays when a name inside it matches. **Favorites** uses the file name match. **Recent** hides when the field is not blank.

Clear the filter to show the notes again.

1. Look at **Filter files…** under the vault name.
2. If **Filter files…** contains text, click **Clear filter** in that field.
3. If you see `No files match`, click **Clear filter** under that line.

## A note in node_modules is missing

Locus skips any file or folder named `.git`, `.hg`, `.svn`, `node_modules`, `.locus`, `.obsidian`, or `.trash`. The skip applies at any depth, in the vault listing and in the file watcher, and **Delete** puts a note in `.locus/trash/`.

Put the note in a folder that Locus lists.

1. If you chose **Delete**, look in `.locus/trash/` for a folder named with the UTC date.
2. If the note was never deleted, move the `.md` file into a folder that is not in the skipped list.
3. Wait for the sidebar to show the file.

## A callout looks like a quote

Windows saves notes with a carriage return before each line feed, and Locus reads those titles, frontmatter blocks, and callout lines. A build before v0.2.0 kept the carriage return, so the callout stayed a quote and the word count included the frontmatter.

Open the note in v0.2.0 and check the preview.

1. Open the note in the v0.2.0 build from the [v0.2.0 release](https://github.com/parasraju/locus/releases/tag/v0.2.0).
2. Put `> [!note]` on the first line of the quote.
3. Open **Properties**.
4. Read **Title**. It uses a `title` line when the frontmatter starts the file.
5. If the frontmatter has no `title` line, read the first `#` heading as **Title**.
6. Read **Words**. The count skips the frontmatter.

## Saving a note is slow

A save writes that one note. The watcher updates that path in the file list. **Rename** and **Delete** walk the vault.

These are three separate timers.

The editor in `app/src/components/EditorPane.tsx` calls `onChange` 250 milliseconds after the last edit.

Autosave in `app/src/App.tsx` writes the file 800 milliseconds after the last `onChange`.

The file watcher in `app/electron/main.cjs` updates the sidebar 400 milliseconds after the last file event.

Wait for that note to update.

1. Press `Ctrl+S`. That runs **Save note** and writes the file without the 250 millisecond wait and without the 800 millisecond wait.
2. Wait for the sidebar to update that note. The sidebar updates after the 400 millisecond wait.
3. If you chose **Rename** or **Delete**, wait for Locus to walk the vault.

## Preview is slow on a large note

On the v0.2.0 download, use source mode. The preview parses the whole note again on every update. Source mode does not show the preview.

On current main, [#30](https://github.com/parasraju/locus/pull/30) keeps each block whose source did not change. That change is not in the v0.2.0 download.

Switch to source mode.

1. Press `Ctrl+E` until the status bar shows **Source**.

## Report a problem

Use the template that matches the problem.

1. For a wrong result, open a [bug report](https://github.com/parasraju/locus/issues/new?template=bug_report.md).
2. For a slow path, open a [performance report](https://github.com/parasraju/locus/issues/new?template=performance.md).
3. On a bug report, write your OS and the Locus version in the Environment section.
4. Read the version from the file you downloaded, such as `0.2.0` in `Locus.Setup.0.2.0.exe`.
