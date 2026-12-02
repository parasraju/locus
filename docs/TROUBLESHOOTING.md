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

Opening a vault prints `[locus] startup window=` from the main process and `[locus] startup firstNote=` from the window after the first note is committed. `walkVault` is the time to list the vault, `files` is the file count, and `firstNote` is the wait until that note is committed.

Read the main process line from the terminal that started Locus.

1. Open a terminal in the `app` folder.
2. Run `npm run dev:electron`.
3. Open the vault.
4. Read the line that starts with `[locus] startup window=`.

Read the window line in developer tools.

1. Open the **View** menu.
2. Choose **Toggle Developer Tools**.
3. Open the vault.
4. Read the line that starts with `[locus] startup firstNote=`.

## My notes disappeared

The **Filter files…** field hides a note whose file name does not contain the text, and the match ignores case. A folder stays when its name or a name inside it matches, **Favorites** uses the file name match, and **Recent** hides for a non-blank field.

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

A save writes that one note and updates only that path. **Rename** and **Delete** walk the vault, and a save waits 250 milliseconds, then 800 milliseconds, then 400 milliseconds.

Wait for that note to update.

1. Press `Ctrl+S`. That runs **Save note**.
2. Wait for the sidebar to update that note.
3. If you chose **Rename** or **Delete**, wait for Locus to walk the vault.

## Report a problem

Use the template that matches the problem.

1. For a wrong result, open a [Bug report](../.github/ISSUE_TEMPLATE/bug_report.md).
2. For a slow path, open a [Performance](../.github/ISSUE_TEMPLATE/performance.md) report.
3. On a bug report, write your OS and the Locus version in the Environment section.
4. Read the version from the file you downloaded, such as `0.2.0` in `Locus.Setup.0.2.0.exe`.
