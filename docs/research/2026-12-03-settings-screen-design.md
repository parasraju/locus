# Settings screen design across note apps

This report says how comparable apps structure a settings screen. It says what you should build in Locus.

Research date: 2026-12-03.

The [search report](https://github.com/parasraju/locus/blob/main/docs/research/2026-11-27-search-in-local-first-markdown-apps.md) covers vault search. The [startup report](https://github.com/parasraju/locus/blob/main/docs/research/2026-11-28-startup-and-large-vault-performance-benchmarks.md) covers launch time. The [feature report](https://github.com/parasraju/locus/blob/main/docs/research/2026-11-30-most-requested-features-in-competitors.md) covers requested features, including a default template for a new note. This report leaves those topics alone.

[Issue #32](https://github.com/parasraju/locus/issues/32) is the Settings screen, slice 1. The [roadmap](https://github.com/parasraju/locus/blob/main/docs/ROADMAP.md) lists the later Settings slices under Next. This file is the layout spec for that screen.

## How other apps lay out settings

### Obsidian

The [settings help](https://obsidian.md/help/settings) lists Options, Core plugins, and Community plugins. Under Options, that page lists General, Editor, Files and links, Appearance, Interface, and Hotkeys. Obsidian opens Settings from the sidebar cog or from the command palette ([settings help](https://obsidian.md/help/settings)).

The [1.13 changelog](https://obsidian.md/changelog/2026-07-30-desktop-v1.13.4/) (2026-07-30) revamps Settings. Settings open in a new window by default ([1.13 changelog](https://obsidian.md/changelog/2026-07-30-desktop-v1.13.4/)). The toggle **Open settings in new window** lives under Settings, then Interface ([1.13 changelog](https://obsidian.md/changelog/2026-07-30-desktop-v1.13.4/)). Search matches a name or a description ([1.13 changelog](https://obsidian.md/changelog/2026-07-30-desktop-v1.13.4/)). It covers core settings and core plugins only ([1.13 changelog](https://obsidian.md/changelog/2026-07-30-desktop-v1.13.4/)). Arrow keys move between items, Enter opens a tab, and Ctrl+F or Cmd+F returns focus to search ([1.13 changelog](https://obsidian.md/changelog/2026-07-30-desktop-v1.13.4/)). That changelog deprecates the community Settings Search plugin ([1.13 changelog](https://obsidian.md/changelog/2026-07-30-desktop-v1.13.4/)).

A [Reddit post](https://www.reddit.com/r/ObsidianMD/comments/1vl38fc/new_settings_design_is_underwhelming/) says the separate window slows Command+, and that the window changes from light to dark and causes visual problems. An earlier [request](https://www.reddit.com/r/ObsidianMD/comments/137bcxw/search_bar_for_obsidian_settings_core/) asks for a search bar in core settings.

One thread asks for a button that resets one plugin ([plugin reset thread](https://forum.obsidian.md/t/feature-request-add-a-button-to-reset-the-settings-for-a-specific-plugin-to-the-default/57892)). One asks to restore hotkey defaults without restoring other settings ([hotkeys thread](https://forum.obsidian.md/t/hotkeys-restore-defaults/114066)). The [Graph view thread](https://forum.obsidian.md/t/graph-view-improvement-to-button-restore-default-settings/47557) says the restore control is easy to hit by mistake. The icon looks like refresh, and it sits beside the filter inputs ([Graph view thread](https://forum.obsidian.md/t/graph-view-improvement-to-button-restore-default-settings/47557)). The request asks for a confirmation and a safer place ([Graph view thread](https://forum.obsidian.md/t/graph-view-improvement-to-button-restore-default-settings/47557)).

### Zettlr

[Zettlr 3.1.0](https://github.com/Zettlr/Zettlr/releases/tag/v3.1.0) (2024-05-03) redesigns preferences. It keeps the tabbed outline and groups settings into smaller blocks of related settings ([3.1.0 release](https://github.com/Zettlr/Zettlr/releases/tag/v3.1.0)). It adds a search bar, and it renames and removes settings ([3.1.0 release](https://github.com/Zettlr/Zettlr/releases/tag/v3.1.0)). It aligns the window with macOS and Windows system preferences ([3.1.0 release](https://github.com/Zettlr/Zettlr/releases/tag/v3.1.0)).

The [settings reference](https://docs.zettlr.com/en/reference/settings.html) groups settings into categories and cards. A list on the left picks a category ([settings reference](https://docs.zettlr.com/en/reference/settings.html)). The search bar filters settings by their text ([settings reference](https://docs.zettlr.com/en/reference/settings.html)). The Editor category includes font size ([settings reference](https://docs.zettlr.com/en/reference/settings.html)).

### Joplin

[Joplin issue #13216](https://github.com/laurent22/joplin/issues/13216) says editor settings sat across Note, Markdown, General, and Appearance. The issue gathers them into an Editor section ([issue #13216](https://github.com/laurent22/joplin/issues/13216)). Font size, font family, monospace font, and max content width move from Appearance to Editor ([issue #13216](https://github.com/laurent22/joplin/issues/13216)).

### Logseq

The [English UI strings](https://github.com/logseq/logseq/blob/master/src/resources/dicts/en.edn) include the tabs General, Editor, Keymap, and Features. General includes language, theme, fonts, updates, config.edn, and custom CSS ([English UI strings](https://github.com/logseq/logseq/blob/master/src/resources/dicts/en.edn)). Keymap includes search, rebind, and reset ([English UI strings](https://github.com/logseq/logseq/blob/master/src/resources/dicts/en.edn)). A conflict uses the text "Already bound to this action" ([English UI strings](https://github.com/logseq/logseq/blob/master/src/resources/dicts/en.edn)).

### Typora

The [shortcut guide](https://docs.typora.io/guide/shortcut-keys) binds Preferences to Ctrl+, on Windows and Linux, and to Command+, on macOS. The [settings guide](https://docs.typora.io/guide/settings) lists a sidebar with General, Files, Intelligence, View, Writing, Control, Markdown, Image, Export and Publish, Shortcuts, and Extensions. The search box at the top of the sidebar matches a name or a description ([settings guide](https://docs.typora.io/guide/settings)). View holds the font controls ([settings guide](https://docs.typora.io/guide/settings)). The Shortcuts page lists each changed binding with Reset ([settings guide](https://docs.typora.io/guide/settings)).

### Notion

The [account settings help](https://www.notion.com/help/account-settings) describes Settings as a modal with Account, Preferences, and Workspace. A search bar sits at the top left ([account settings help](https://www.notion.com/help/account-settings)).

### Bear

The [typography FAQ](https://bear.app/faq/typography-options/) puts font size and line width under Settings, then Typography.

## Patterns

| App | How it opens | Layout | Search | Reset | Where font settings live |
| --- | --- | --- | --- | --- | --- |
| [Obsidian](https://obsidian.md/help/settings) | Sidebar cog or the command palette. 1.13 opens a new window by default. | Options, Core plugins, Community plugins. Options holds General, Editor, Files and links, Appearance, Interface, Hotkeys. | Name or description. Core settings and core plugins. | Requested per plugin and for hotkeys. Graph restore exists. The Graph thread asks for a confirm and a safer spot. | Not named in these sources. Options includes Editor. |
| [Zettlr](https://github.com/Zettlr/Zettlr/releases/tag/v3.1.0) | Not named in these sources. | Tabs, then smaller blocks. A category list on the left. | Search bar filters by the setting text. | Not named in these sources. | Editor category, font size. |
| [Joplin](https://github.com/laurent22/joplin/issues/13216) | Not named in these sources. | New Editor section. Those settings had lived in Note, Markdown, General, and Appearance. | Not named in these sources. | Not named in these sources. | Editor. Size, family, monospace, and max width moved from Appearance. |
| [Logseq](https://github.com/logseq/logseq/blob/master/src/resources/dicts/en.edn) | Not named in these sources. | Tabs General, Editor, Keymap, Features. | Keymap has search. | Keymap has reset. | General, with theme and fonts. |
| [Typora](https://docs.typora.io/guide/settings) | Ctrl+, on Windows and Linux. Command+, on macOS. | Sidebar sections listed above. | Sidebar box, by name or description. | Changed shortcuts, each with Reset. | View. |
| [Notion](https://www.notion.com/help/account-settings) | Modal. | Account, Preferences, Workspace. | Search bar at the top left. | Not named in these sources. | Not named in these sources. |
| [Bear](https://bear.app/faq/typography-options/) | Sidebar, then Settings. | Typography panel. | Not named in these sources. | Not named in these sources. | Settings, then Typography. Font size and line width. |

## What you should build

### Where Locus is today

There is no Settings screen. The bottom **Settings** row in [`Explorer.tsx`](https://github.com/parasraju/locus/blob/main/app/src/components/Explorer.tsx) opens a small menu. The vault-name button opens that same menu. The menu has a theme row and **Close vault**.

`toggleTheme` in [`App.tsx`](https://github.com/parasraju/locus/blob/main/app/src/App.tsx) cycles dark, then light, then system. When the API is present, it writes `theme` with `api().settings.set`. On startup, `api().settings.get("theme", "dark")` loads it. A stored `system` follows the OS. The document theme is still `dark` or `light`. The menu label is **Light theme** or **Dark theme**. It follows the resolved appearance. The label never says **System**.

The status bar button in [`StatusBar.tsx`](https://github.com/parasraju/locus/blob/main/app/src/components/StatusBar.tsx) calls the same cycle. So does the command **Toggle theme** (Ctrl+Shift+L).

`Settings` in [`types.ts`](https://github.com/parasraju/locus/blob/main/app/src/types.ts) holds `theme`, `recentVaults`, and `favorites`. `settings:set` in [`main.cjs`](https://github.com/parasraju/locus/blob/main/app/electron/main.cjs) writes `locus-settings.json` under the app user-data folder. There is no font size key.

`.cm-editor` and `.locus-prose` in [`styles.css`](https://github.com/parasraju/locus/blob/main/app/src/styles.css) are 16px. `.locus-prose.reading` is 18px. The column width is `--measure-locus-read` (40rem). [visual-language.md](https://github.com/parasraju/locus/blob/main/docs/design/visual-language.md) records those sizes. [focus-and-motion.md](https://github.com/parasraju/locus/blob/main/docs/design/focus-and-motion.md) sets the focus ring.

[`CommandPalette.tsx`](https://github.com/parasraju/locus/blob/main/app/src/components/CommandPalette.tsx) is a dialog on the overlay. Ctrl+P or Cmd+P opens it. There is no **Open settings** command. [Issue #34](https://github.com/parasraju/locus/issues/34) is the shortcuts panel on Ctrl+/. Settings reuses that table later. One table feeds the panel and the Settings category.

### Keep Settings in the main window

You open Settings with Ctrl+, or with Cmd+,. You also open it from the **Settings** row in Explorer. You also open it with the palette command **Open settings**. Put that command in **View**, with the hint `Ctrl+,`. Bind it the same way Ctrl+P already listens for Ctrl or Cmd. The key is `,`. Call `preventDefault` on it.

Use a dialog so the note stays visible beside it on a wide window. A full pane covers the text you are sizing. Keep the dialog in the main window. The [Reddit post](https://www.reddit.com/r/ObsidianMD/comments/1vl38fc/new_settings_design_is_underwhelming/) says a separate settings window slows Command+, and that the window changes from light to dark and causes visual problems.

Match the palette shell. Use the overlay, the surface, the hairline, `--radius-locus-xl`, and `--shadow-locus-pop`. The palette class is `max-w-xl`. The Settings dialog is wider. Its max width is 720px. It is centered. On a window under 640px, the dialog fills the width minus 32px, and the category list stacks above the controls. Padding is 16px, from the spacing scale in [visual-language.md](https://github.com/parasraju/locus/blob/main/docs/design/visual-language.md).

Give the dialog `role="dialog"`, `aria-modal="true"`, and the name **Settings**. Close it the way the palette closes. Click the overlay, or press Esc.

Use `locus-anim-fade` and `locus-anim-pop`. The reduced-motion rule in [focus-and-motion.md](https://github.com/parasraju/locus/blob/main/docs/design/focus-and-motion.md) already turns those off.

Esc returns focus to the editor when the source view is mounted. That is source mode and split mode. `focus` on [`EditorPane`](https://github.com/parasraju/locus/blob/main/app/src/components/EditorPane.tsx) calls the CodeMirror view. In reading mode that view is unmounted, so focus the reading column instead. With no note open, return focus to the control that opened the dialog.

One dialog at a time. Ctrl+, closes the palette if it is open, then opens Settings. Ctrl+P closes Settings if it is open, then opens the palette. When Settings is already open, Ctrl+, moves focus to the first control.

The **Settings** row opens this dialog. The vault-name button keeps the small menu, with the theme cycle and **Close vault**.

### Categories and the two slice 1 controls

The target screen has a left category list and a right pane. Group the right pane into small labeled blocks, as [Zettlr 3.1.0](https://github.com/Zettlr/Zettlr/releases/tag/v3.1.0) does. Block labels use the section-label style in [visual-language.md](https://github.com/parasraju/locus/blob/main/docs/design/visual-language.md). Each row has a label, one line of description in muted ink, and the control. The selected category uses the accent wash. Hover uses the surface wash.

Ship categories when they have something in them. Slice 1 shows two.

```
Settings

Appearance          Theme
Editor              [ Dark | Light | System ]
                    System follows this computer.
```

```
Settings

Appearance          Text
Editor              Font size
                    [Smaller] 16 [Larger]
                    Body size. Reading view stays 2px larger.
```

**Theme** lives under **Appearance**, in a block named **Theme**. The control is a segmented button with **Dark**, **Light**, and **System**. The description is "System follows this computer." The default is dark. `settings.get` falls back to `"dark"`.

Choosing a segment updates the app at once and calls `api().settings.set("theme", value)`. There is no **Save** button. `toggleTheme` keeps writing that same key. The segment shows the value the cycle lands on. **System** stores `"system"`. The document theme stays `"dark"` or `"light"`, from the OS. That is what `App.tsx` does today.

**Font size** lives under **Editor**, in a block named **Text**. Put line width in this same block when you add it. [Joplin issue #13216](https://github.com/laurent22/joplin/issues/13216) moved max content width into Editor with the font settings. The [Bear FAQ](https://bear.app/faq/typography-options/) puts font size and line width in one typography panel. Slice 1 ships the font size row only.

The control is **Smaller**, the number, and **Larger**. The range is 12 to 20. The step is 1. [Issue #32](https://github.com/parasraju/locus/issues/32) names a default of 14. Use 16. That is the size of `.cm-editor` and `.locus-prose` today. A default of 14 shrinks every note on the first read.

Store the number with `api().settings.set("editorFontSize", n)`. Add `editorFontSize` to the `Settings` type. On read, a missing value, a non-number, or a non-integer becomes 16. An integer below 12 becomes 12. An integer above 20 becomes 20.

Apply the number to the body of the source editor and to the body of `.locus-prose`. Reading view uses that number plus 2px. At 16, reading stays 18px. That is the size of `.locus-prose.reading` today. Heading sizes stay the values already in `styles.css`. At 20px, editor heading level 4 is still 16px, so it is shorter than the body. Leave heading scale for a later change.

Write each change immediately. `toggleTheme` and the favorites update already call `api().settings.set`. Call `api().settings.set` only when `hasApi` is true.

### Keyboard

Tab and Shift+Tab stay inside the dialog. Up and Down move the active category and swap the right pane. On **Theme**, Left and Right change the segment and apply it. On **Font size**, Left and Right change the number by 1 inside 12 to 20. **Smaller** and **Larger** do the same with a click.

The focus ring is the one in [focus-and-motion.md](https://github.com/parasraju/locus/blob/main/docs/design/focus-and-motion.md). `:focus-visible` uses a 2px accent outline and a 2px offset. The number between **Smaller** and **Larger** is a bordered field, so it uses the accent border and the 3px accent-soft shadow. A mouse click stays quiet.

Slice 1 focuses the selected theme segment when the dialog opens. The search field, once it exists, takes that first focus instead. Ctrl+F or Cmd+F while the dialog is open moves focus to that field. With the dialog closed, the editor keeps its own find.

### Slice 1 versus later slices

[Issue #32](https://github.com/parasraju/locus/issues/32) builds the dialog, the three ways to open it, **Appearance** with theme, and **Editor** with font size. It loads and saves through `api().settings`. It keeps the theme cycle on the status bar, on **Toggle theme**, and on the vault-name menu.

Leave these out of #32. The [roadmap](https://github.com/parasraju/locus/blob/main/docs/ROADMAP.md) order after that issue is:

1. Choose and change the vault location.
2. List keyboard shortcuts in Settings, reusing the table from [issue #34](https://github.com/parasraju/locus/issues/34).
3. Add editor font family and line width.
4. Add a default template for new notes. That idea already has a spec in the [feature report](https://github.com/parasraju/locus/blob/main/docs/research/2026-11-30-most-requested-features-in-competitors.md).

Ship line width in the **Text** block, under **Font size**. Leave the font family picker off the screen. [visual-language.md](https://github.com/parasraju/locus/blob/main/docs/design/visual-language.md) already picks the UI font, Source Serif 4 for reading, and JetBrains Mono for code. A family list fights that choice.

Search filters by label and by description. The match ignores case. A block with no hit hides. A category with no hit hides. Empty copy is **No settings match.** Obsidian searches by name or description ([1.13 changelog](https://obsidian.md/changelog/2026-07-30-desktop-v1.13.4/)). Zettlr filters by the setting text ([settings reference](https://docs.zettlr.com/en/reference/settings.html)). Typora searches the sidebar by name or description ([settings guide](https://docs.typora.io/guide/settings)). Notion puts a search bar at the top left ([account settings help](https://www.notion.com/help/account-settings)). Slice 1 has two controls. Add the field in the next issue. Leave it out of #32.

**Reset** shows on a row only when the value is not the default. The label is the word Reset. Place it at the end of the row. Use a text button. The [Graph view thread](https://forum.obsidian.md/t/graph-view-improvement-to-button-restore-default-settings/47557) describes a restore icon that looks like refresh and sits beside the inputs. A single value resets with no confirm dialog. Reset writes the default through `api().settings.set`.

**Files and vault** shows the open vault path. **Keyboard shortcuts** renders the #34 table. Bindings stay as they are. **About** is a later category. It shows the version from [`app/package.json`](https://github.com/parasraju/locus/blob/main/app/package.json). Slice 1 leaves all three categories out.

### Acceptance criteria for slice 1

The slice is done when these are true.

- Ctrl+, and Cmd+, open the dialog. **Open settings** opens it. The Explorer **Settings** row opens it.
- Opening Settings stays in the same OS window.
- Esc closes it. In source mode and split mode, focus returns to the editor. In reading mode, focus returns to the reading column.
- Clicking the overlay closes it. Ctrl+P closes it and opens the palette.
- **Dark**, **Light**, and **System** are all visible. Choosing one updates the app at once. After a restart, `api().settings.get("theme", "dark")` returns that value.
- The status bar button and **Toggle theme** still cycle dark, light, and system. The segment matches after each click.
- **Smaller** stops at 12. **Larger** stops at 20. A missing `editorFontSize` behaves as 16. A stored 11 loads as 12. A stored 21 loads as 20. A stored 14.5 loads as 16.
- Changing the number updates the editor body and the reading body at once. Reading size is the editor size plus 2px. After a restart, both sizes come back.
- You can reach both controls from the keyboard. The focus ring matches [focus-and-motion.md](https://github.com/parasraju/locus/blob/main/docs/design/focus-and-motion.md).
- There is no **Save** button. Each change is already in `locus-settings.json`.

## Suggested issues for the Planner and Designer

These are ideas for the Planner to file. They are not GitHub issues yet. None of them repeats [issue #32](https://github.com/parasraju/locus/issues/32) or [issue #34](https://github.com/parasraju/locus/issues/34).

### Filter settings by label and description

Add a search field under the **Settings** heading. It filters rows by label and by description. The match ignores case. This waits until [issue #32](https://github.com/parasraju/locus/issues/32) has the dialog. The [1.13 changelog](https://obsidian.md/changelog/2026-07-30-desktop-v1.13.4/), the [search-bar request](https://www.reddit.com/r/ObsidianMD/comments/137bcxw/search_bar_for_obsidian_settings_core/), the [Zettlr settings reference](https://docs.zettlr.com/en/reference/settings.html), the [Typora settings guide](https://docs.typora.io/guide/settings), and the [Notion help](https://www.notion.com/help/account-settings) are the pattern.

The change is done when these are true.

- Ctrl+F or Cmd+F, while Settings is open, focuses the field.
- Typing `font` shows **Font size** and hides **Theme**.
- Typing `theme` shows **Theme** and hides **Font size**.
- Clearing the field shows both rows.
- A query with no hit shows **No settings match.**

### Reset one setting to its default

Show **Reset** on a row only when the stored value is not the default. Clicking it writes the default through `api().settings.set` and updates the control. Use the word Reset. Keep the button at the end of the row. The [plugin thread](https://forum.obsidian.md/t/feature-request-add-a-button-to-reset-the-settings-for-a-specific-plugin-to-the-default/57892), the [hotkeys thread](https://forum.obsidian.md/t/hotkeys-restore-defaults/114066), and the [Graph view thread](https://forum.obsidian.md/t/graph-view-improvement-to-button-restore-default-settings/47557) are the reason. A single setting resets with no confirm dialog.

The change is done when these are true.

- Theme on dark shows no **Reset**. Theme on light shows **Reset**. Activating it stores dark and the app turns dark.
- Font size at 16 shows no **Reset**. Font size at 18 shows **Reset**. Activating it stores 16 and the editor follows.
- **Reset** is a text button whose label is Reset.

### Add line width under font size

Add **Line width** in the **Text** block, under **Font size**. This is the line width half of roadmap slice 3. Leave font family out of this issue. Default is `40rem`, today's `--measure-locus-read`. Offer **Narrow** (32rem), **Default** (40rem), and **Wide** (48rem). Set `--measure-locus-read` from the choice so the editor column and the reading column both follow. [Joplin issue #13216](https://github.com/laurent22/joplin/issues/13216) and the [Bear FAQ](https://bear.app/faq/typography-options/) put width with the font size.

The change is done when these are true.

- **Default** matches the column width you get today.
- **Narrow** and **Wide** update the editor column and the reading column at once.
- The choice survives a restart through `api().settings`.
- **Font size** stays in the same block. No font family control appears.

### Show the vault path and change the folder

Add **Files and vault** after [issue #32](https://github.com/parasraju/locus/issues/32). Show the open vault path. **Change folder** uses `api().vault.pickFolder`. A chosen folder opens through the existing vault open path. Cancelling the picker leaves the current vault and its open notes in place. This is roadmap item 1 under Next, Settings. `recentVaults` stays the list the vault gate already shows.

The change is done when these are true.

- The open path is visible in Settings.
- Cancel on the picker changes no open note and no vault path.
- Choosing a folder opens it, and the path in Settings updates.
- **Close vault** still lives on the vault-name menu.

### Show the shortcuts table inside Settings

After [issue #34](https://github.com/parasraju/locus/issues/34), add **Keyboard shortcuts**. Read the rows from the #34 table. Ctrl+/ still opens the #34 panel. This category is read-only. Rebinding is a later request. Logseq's Keymap warns with "Already bound to this action" and offers reset ([English UI strings](https://github.com/logseq/logseq/blob/master/src/resources/dicts/en.edn)). Save that warning and that reset for the rebinding issue.

The change is done when these are true.

- The Settings category and the Ctrl+/ panel list the same shortcuts.
- Every row is a shortcut the app runs.
- The category has no rebind control and no reset control.

## Sources

Every URL used above is listed here.

- [2026-11-27 search report](https://github.com/parasraju/locus/blob/main/docs/research/2026-11-27-search-in-local-first-markdown-apps.md)
- [2026-11-28 startup report](https://github.com/parasraju/locus/blob/main/docs/research/2026-11-28-startup-and-large-vault-performance-benchmarks.md)
- [2026-11-30 feature report](https://github.com/parasraju/locus/blob/main/docs/research/2026-11-30-most-requested-features-in-competitors.md)
- [Locus roadmap](https://github.com/parasraju/locus/blob/main/docs/ROADMAP.md)
- [Locus issue #32](https://github.com/parasraju/locus/issues/32)
- [Locus issue #34](https://github.com/parasraju/locus/issues/34)
- [Obsidian settings help](https://obsidian.md/help/settings)
- [Obsidian 1.13 changelog](https://obsidian.md/changelog/2026-07-30-desktop-v1.13.4/)
- [Reddit: new settings design](https://www.reddit.com/r/ObsidianMD/comments/1vl38fc/new_settings_design_is_underwhelming/)
- [Reddit: search bar for settings](https://www.reddit.com/r/ObsidianMD/comments/137bcxw/search_bar_for_obsidian_settings_core/)
- [Obsidian forum: reset one plugin](https://forum.obsidian.md/t/feature-request-add-a-button-to-reset-the-settings-for-a-specific-plugin-to-the-default/57892)
- [Obsidian forum: restore hotkey defaults](https://forum.obsidian.md/t/hotkeys-restore-defaults/114066)
- [Obsidian forum: Graph view restore button](https://forum.obsidian.md/t/graph-view-improvement-to-button-restore-default-settings/47557)
- [Zettlr 3.1.0 release](https://github.com/Zettlr/Zettlr/releases/tag/v3.1.0)
- [Zettlr settings reference](https://docs.zettlr.com/en/reference/settings.html)
- [Joplin issue #13216](https://github.com/laurent22/joplin/issues/13216)
- [Logseq English UI strings](https://github.com/logseq/logseq/blob/master/src/resources/dicts/en.edn)
- [Typora shortcut guide](https://docs.typora.io/guide/shortcut-keys)
- [Typora settings guide](https://docs.typora.io/guide/settings)
- [Notion account settings help](https://www.notion.com/help/account-settings)
- [Bear typography FAQ](https://bear.app/faq/typography-options/)
- [Locus Explorer.tsx](https://github.com/parasraju/locus/blob/main/app/src/components/Explorer.tsx)
- [Locus App.tsx](https://github.com/parasraju/locus/blob/main/app/src/App.tsx)
- [Locus StatusBar.tsx](https://github.com/parasraju/locus/blob/main/app/src/components/StatusBar.tsx)
- [Locus types.ts](https://github.com/parasraju/locus/blob/main/app/src/types.ts)
- [Locus main.cjs](https://github.com/parasraju/locus/blob/main/app/electron/main.cjs)
- [Locus styles.css](https://github.com/parasraju/locus/blob/main/app/src/styles.css)
- [Locus visual language](https://github.com/parasraju/locus/blob/main/docs/design/visual-language.md)
- [Locus focus and motion](https://github.com/parasraju/locus/blob/main/docs/design/focus-and-motion.md)
- [Locus CommandPalette.tsx](https://github.com/parasraju/locus/blob/main/app/src/components/CommandPalette.tsx)
- [Locus EditorPane.tsx](https://github.com/parasraju/locus/blob/main/app/src/components/EditorPane.tsx)
- [Locus app/package.json](https://github.com/parasraju/locus/blob/main/app/package.json)
