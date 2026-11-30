# Most-requested features in competing note apps

This report reads the highest-ranked feature requests in Obsidian, Logseq, Joplin, and Zettlr. It picks the ones that fit a desktop app whose notes are plain Markdown files. It says which of those Locus should build first.

Research date: 2026-11-30.

The [search report](https://github.com/parasraju/locus/blob/main/docs/research/2026-11-27-search-in-local-first-markdown-apps.md) covers query syntax and the search index. The [startup report](https://github.com/parasraju/locus/blob/main/docs/research/2026-11-28-startup-and-large-vault-performance-benchmarks.md) covers launch time and large vaults. This report leaves those topics alone.

## How the counts work

The Obsidian [feature request category](https://forum.obsidian.md/t/about-the-feature-requests-category/25) says "Likes (Hearts) = Votes." The [all-time Top list](https://forum.obsidian.md/c/feature-requests/8/l/top?period=all) is a table. The columns on that table are Replies and Views. Those columns are not the vote. The vote below is the heart count on the opening post. The topic page records that count as `upvoteCount`. Checked pages were the display-name, new-tab, replace, orphan, and PDF bookmark topics. Their upvote counts were 390, 291, 268, 100, and 61. Each count matched the heart reaction on that opening post. The other heart counts below come from that same reaction.

The Logseq [Top list](https://discuss.logseq.com/c/feedback/feature-requests/7/l/top?period=all) and the Joplin [Top list](https://discourse.joplinapp.org/c/features/7/l/top?period=all) use the same kind of table. Replies and Views are the numbers those tables show. This report does not call those columns votes.

[Zettlr issue #810](https://github.com/Zettlr/Zettlr/issues/810) shows 37 thumbs-up reactions.

## Most-requested features

| Feature | App | What was counted | Source |
| --- | --- | --- | --- |
| H1 or YAML `title` as the display name | Obsidian | 390 hearts on the opening post. 148 replies and 56,082 views in the Top table. | [topic](https://forum.obsidian.md/t/use-h1-or-yaml-property-title-instead-of-or-in-addition-to-filename-as-display-name/687) |
| Nested YAML properties | Obsidian | 298 hearts. 181 replies and 33,182 views. | [topic](https://forum.obsidian.md/t/properties-bases-support-multi-level-yaml-mapping-of-mappings-nested-attributes-nested-properties/63826) |
| Open a link in a new tab | Obsidian | 291 hearts. 276 replies and 93,203 views. | [topic](https://forum.obsidian.md/t/click-links-files-to-open-in-new-tab-by-default/7347) |
| Rename or delete a tag across files | Obsidian | 290 hearts. 190 replies and 48,429 views. | [topic](https://forum.obsidian.md/t/tag-mass-action-add-rename-and-delete-a-tag-in-multiple-files-tag-wrangler/567) |
| Edit an embedded note in place | Obsidian | 280 hearts. 207 replies and 32,703 views. | [topic](https://forum.obsidian.md/t/edit-transcluded-embedded-notes-blocks-in-place-likely-requires-wyswyg-first/15339) |
| Vault-wide search and replace | Obsidian | 268 hearts. 140 replies and 49,273 views. | [topic](https://forum.obsidian.md/t/global-mass-vault-wise-search-replace/4395) |
| Drag files into a custom explorer order | Obsidian | 253 hearts. 298 replies and 55,637 views. This row has the most replies on the first Top page. | [topic](https://forum.obsidian.md/t/file-explorer-custom-sort/1602) |
| Reuse the tab that already has the note | Obsidian | 240 hearts. 161 replies and 23,567 views. | [topic](https://forum.obsidian.md/t/ide-style-navigation-tab-reuse-on-link-opening-tab-management-switch-to-already-open-note/46671) |
| Bulk edits to a property value | Obsidian | 211 hearts. 68 replies and 19,340 views. | [topic](https://forum.obsidian.md/t/properties-wrangler-add-a-way-to-insert-rename-and-remove-properties-and-values-in-all-files/63806) |
| Wikilink to a folder | Obsidian | 204 hearts. 114 replies and 84,677 views. | [topic](https://forum.obsidian.md/t/allow-links-to-folders/874) |
| Default template for a new note | Obsidian | 204 hearts. 90 replies and 22,215 views. | [topic](https://forum.obsidian.md/t/default-template-for-new-note-cltr-n-click-to-non-existing-note/10332) |
| Typed links | Obsidian | 184 hearts. 212 replies and 52,150 views. | [topic](https://forum.obsidian.md/t/add-support-for-link-types-link-info-link-metadata/6994) |
| Checkboxes inside tables | Obsidian | 180 hearts. 95 replies and 48,144 views. | [topic](https://forum.obsidian.md/t/support-checkboxes-in-tables/554) |
| Same settings on every vault | Obsidian | 159 hearts. 164 replies and 26,627 views. | [topic](https://forum.obsidian.md/t/global-settings-same-settings-themes-and-plugins-across-multiple-vaults/41789) |
| Update links when a heading changes | Obsidian | 136 hearts. 80 replies and 13,137 views. | [topic](https://forum.obsidian.md/t/automatic-inline-update-of-links-to-headings-and-blocks-when-they-are-modified-rename-header-with-no-extra-dialog-window/25412) |
| Portable mode | Obsidian | 127 hearts. 83 replies and 98,754 views. | [topic](https://forum.obsidian.md/t/obsidian-run-in-portable-mode/915) |
| PDF annotation in the core app | Obsidian | 118 hearts. 108 replies and 68,170 views. | [topic](https://forum.obsidian.md/t/highlighting-annotation-of-pdfs-as-a-core-feature-of-obsidian-annotate/31015) |
| Working links inside an exported PDF | Obsidian | 109 hearts. 87 replies and 21,738 views. | [topic](https://forum.obsidian.md/t/pdf-export-make-links-within-same-document-functional/16384) |
| Remove orphan attachments | Obsidian | 100 hearts. 54 replies and 23,889 views. | [topic](https://forum.obsidian.md/t/remove-unused-orphan-attachments/4856) |
| PDF bookmarks from headings | Obsidian | 61 hearts on the opening post. 13,038 views on the topic. This topic is not on the first Top page. | [topic](https://forum.obsidian.md/t/export-to-pdf-export-should-include-a-document-toc-use-headings-as-bookmarks-in-the-pdf-table-of-content/9282) |
| Longform writing | Logseq | 71 replies and 32,813 views in the Top table. | [topic](https://discuss.logseq.com/t/longform-writing-in-logseq/3527) |
| Custom TODO keywords | Logseq | 56 replies and 17,088 views. The Top row is tagged on-roadmap and done-with-db-version. | [topic](https://discuss.logseq.com/t/add-support-for-customisable-todo-keywords/696) |
| Filters on the note body | Logseq | 54 replies and 8,004 views. | [topic](https://discuss.logseq.com/t/filters-for-note-body-not-just-backlinks/1305) |
| Change how namespaces work | Logseq | 40 replies and 18,295 views. | [topic](https://discuss.logseq.com/t/proposal-changing-how-namespaces-function-in-logseq/3727) |
| Vim shortcuts | Logseq | 38 replies and 24,987 views. | [topic](https://discuss.logseq.com/t/vim-mode-powerful-shortcuts/275) |
| Tabbed windows | Logseq | 38 replies and 9,899 views. The title says Partial Done, and the Top row is tagged done. | [topic](https://discuss.logseq.com/t/partial-done-add-tabbed-windows-to-desktop-client-multiple-instances-of-logseq/429) |
| Pandoc export and PDF export | Logseq | 32 replies and 21,558 views. | [topic](https://discuss.logseq.com/t/pandoc-plugin-for-exporting-export-to-pdf/1247) |
| Outline in the sidebar | Logseq | 29 replies and 11,091 views. | [topic](https://discuss.logseq.com/t/outline-overview-for-sidebar/740) |
| Find and replace across occurrences | Logseq | 14 replies and 5,678 views. | [topic](https://discuss.logseq.com/t/find-and-replace-a-word-in-multiple-occurrences/1777) |
| Folders and subfolders | Logseq | 13 replies and 11,303 views. | [topic](https://discuss.logseq.com/t/feature-request-creation-of-folders-and-subfolders-will-make-knowledge-management-more-feasible/3446) |
| Drawing with a pen | Joplin | 102 replies and 58,909 views. This is the first row on the Joplin Top table. | [topic](https://discourse.joplinapp.org/t/drawing-with-a-pen/69) |
| Table of contents in the sidebar | Joplin | 97 replies and 20,883 views. | [topic](https://discourse.joplinapp.org/t/toc-as-the-sidebar/5979) |
| WYSIWYG editor | Joplin | 85 replies and 19,316 views. | [topic](https://discourse.joplinapp.org/t/wysiwyg-editor-in-joplin/2253) |
| Open several notes at once | Joplin | 64 replies and 11,517 views. | [topic](https://discourse.joplinapp.org/t/desktop-app-opening-editing-multiple-notes/1055) |
| Syntax to link notes, and backlinks | Joplin | 63 replies and 19,549 views. | [topic](https://discourse.joplinapp.org/t/syntax-to-link-notes/5264) |
| Inline PDF | Joplin | 53 replies and 13,053 views. | [topic](https://discourse.joplinapp.org/t/feature-request-inline-pdf/142) |
| More than one window | Joplin | 39 replies and 4,038 views. | [topic](https://discourse.joplinapp.org/t/feature-request-multiple-windows/2005) |
| Trash for deleted notes | Joplin | 36 replies and 11,126 views. | [topic](https://discourse.joplinapp.org/t/trashcan/3998) |
| Pinned notes | Joplin | 21 replies and 4,906 views. | [topic](https://discourse.joplinapp.org/t/pinned-notes/1909) |
| Tabs | Joplin | 15 replies and 2,601 views. | [topic](https://discourse.joplinapp.org/t/tabs-in-joplin/11084) |
| Write backlinks into the destination file | Zettlr | 37 thumbs-up reactions on the issue. | [issue #810](https://github.com/Zettlr/Zettlr/issues/810) |

A reaction sort of Zettlr issues puts two other open requests next. [Issue #818](https://github.com/Zettlr/Zettlr/issues/818), custom keyboard shortcuts, has 32 thumbs-up. [Issue #1050](https://github.com/Zettlr/Zettlr/issues/1050), basic git in the app, has 29 thumbs-up. This report does not open those two bodies. The counts are the thumbs-up reactions on the issue search.

[Joplin in 2025](https://discourse.joplinapp.org/t/joplin-in-2025/42824) is one person's wish list, posted by foto16 on 2 January 2025. The page shows 15 posts. A system post closed it on 20 January 2026. It is not a Top-table rank. On the desktop, the opening post asks for a Recent button beside Notebooks and Tags.

## The same request in more than one app

### Vault-wide find and replace

The Obsidian [search and replace topic](https://forum.obsidian.md/t/global-mass-vault-wise-search-replace/4395) has 268 hearts. The opening post describes 200+ notes that contain `[[documentation]]`. It says there is no bulk search and replace, only a per-file replace. The Logseq [find and replace topic](https://discuss.logseq.com/t/find-and-replace-a-word-in-multiple-occurrences/1777) has 14 replies and 5,678 views. The opening post asks to edit one word in many places, on the pattern of Find and Replace in a word processor.

### Tabs, and more than one window

The Obsidian [new tab topic](https://forum.obsidian.md/t/click-links-files-to-open-in-new-tab-by-default/7347) has 291 hearts. A moderator note says the request is specifically about always opening a link in a new tab. The opening post says that opening a link or a file should open a new tab 99% of the time. The [tab reuse topic](https://forum.obsidian.md/t/ide-style-navigation-tab-reuse-on-link-opening-tab-management-switch-to-already-open-note/46671) has 240 hearts. The opening post says a click should focus the tab that already has the target, or open a new tab when none does.

The Joplin [tabs topic](https://discourse.joplinapp.org/t/tabs-in-joplin/11084) has 15 replies and 2,601 views. The [several notes topic](https://discourse.joplinapp.org/t/desktop-app-opening-editing-multiple-notes/1055) has 64 replies and 11,517 views. The opening post asks to open more than one note, to compare them or copy between them. The [multiple windows topic](https://discourse.joplinapp.org/t/feature-request-multiple-windows/2005) has 39 replies and 4,038 views. The opening post asks for more than one OS window, so a daily note and a troubleshooting note can stay visible together.

The Logseq [tabbed windows topic](https://discuss.logseq.com/t/partial-done-add-tabbed-windows-to-desktop-client-multiple-instances-of-logseq/429) has 38 replies and 9,899 views. The title says Partial Done. The opening post asks for optional tabs in the desktop client, in addition to splits.

### A title from the H1 or from front matter

The Obsidian [display name topic](https://forum.obsidian.md/t/use-h1-or-yaml-property-title-instead-of-or-in-addition-to-filename-as-display-name/687) has 390 hearts, the highest heart count in the table above. The opening post asks for a display name taken from the H1 or from the front matter title. It names links, backlinks, graph view, and search as the places that should use it. The post gives two reasons. Filenames can stay short IDs. Titles can hold characters that a filename cannot.

### Tag and property edits across the vault

The Obsidian [tag topic](https://forum.obsidian.md/t/tag-mass-action-add-rename-and-delete-a-tag-in-multiple-files-tag-wrangler/567) has 290 hearts. The opening post asks to rename and delete tags, from a tag pane or by a right-click in the preview. The [properties topic](https://forum.obsidian.md/t/properties-wrangler-add-a-way-to-insert-rename-and-remove-properties-and-values-in-all-files/63806) has 211 hearts. A moderator note says that as of version 1.10, mass delete and mass rename of a property are possible. The request stays open for a vault-wide change to a property's values.

The Logseq [TODO topic](https://discuss.logseq.com/t/add-support-for-customisable-todo-keywords/696) has 56 replies and 17,088 views. The opening post asks for user-defined TODO words and a cycle, including more than one done state, on the Org mode pattern. The Top row tags that request on-roadmap and done-with-db-version.

### Export to PDF with a table of contents

The Obsidian [PDF bookmark topic](https://forum.obsidian.md/t/export-to-pdf-export-should-include-a-document-toc-use-headings-as-bookmarks-in-the-pdf-table-of-content/9282) has 61 hearts and 13,038 views. The opening post asks for a table of contents that a PDF reader can use. It says this is the reader's sidebar, built from headings, and not a contents list typed into the note. The [PDF links topic](https://forum.obsidian.md/t/pdf-export-make-links-within-same-document-functional/16384) has 109 hearts. The opening post says a Markdown link to an outside site works in the PDF. A link such as `[[#Installation]]` looks like a link and does not go anywhere.

The Logseq [Pandoc and PDF topic](https://discuss.logseq.com/t/pandoc-plugin-for-exporting-export-to-pdf/1247) has 32 replies and 21,558 views. The opening post asks to filter a graph and then convert it with pandoc.

### Orphan attachments

The Obsidian [orphan attachment topic](https://forum.obsidian.md/t/remove-unused-orphan-attachments/4856) has 100 hearts. The opening post says deleting the note leaves the attachment behind. A large attachment folder makes that file hard to find. It asks for a prompt, while deleting the note, that can delete the attachments too.

### Links that update when a name changes

The Obsidian [heading link topic](https://forum.obsidian.md/t/automatic-inline-update-of-links-to-headings-and-blocks-when-they-are-modified-rename-header-with-no-extra-dialog-window/25412) has 136 hearts. The opening post says a heading rename reaches heading links only after a modal. It asks for the update with no extra dialog. The Logseq [folders topic](https://discuss.logseq.com/t/feature-request-creation-of-folders-and-subfolders-will-make-knowledge-management-more-feasible/3446) has 13 replies and 11,303 views. The opening post says a renamed file loses its links. It also says pages sit in one pages folder, so the app cannot create subfolders.

[Zettlr issue #810](https://github.com/Zettlr/Zettlr/issues/810) asks for a different link write. The opening post wants `[[[link]]]` to add a backlink at the start of the destination file. It wants `[[link]]` to stay one-way. The maintainer reply says Zettlr works with real files, not a database, and that changing those files takes more time than a database write.

## Where Locus stands

The [README](https://github.com/parasraju/locus/blob/main/README.md) lists plain `.md` files and three edit modes: source, split, and reading. It lists GFM, wikilinks, callouts, footnotes, tables, task lists, KaTeX, and Mermaid. It lists a floating toolbar, a command palette, and a folder tree with favorites and recents. The right panel has the outline, backlinks, and per-note properties.

Several high rows are already that list, or already the way the app opens a file.

`openNote` in [`App.tsx`](https://github.com/parasraju/locus/blob/main/app/src/App.tsx) keeps the existing tab when the path is already open, and sets that path active. When the path is new, it appends a tab. That is the [new tab request](https://forum.obsidian.md/t/click-links-files-to-open-in-new-tab-by-default/7347) and the [tab reuse request](https://forum.obsidian.md/t/ide-style-navigation-tab-reuse-on-link-opening-tab-management-switch-to-already-open-note/46671). `createWindow` in [`main.cjs`](https://github.com/parasraju/locus/blob/main/app/electron/main.cjs) builds one `BrowserWindow`. A second OS window, which the [Joplin windows topic](https://discourse.joplinapp.org/t/feature-request-multiple-windows/2005) asks for, is still absent. Tabs cover the "several notes" request in the same process.

The Outline tab in [`RightPanel.tsx`](https://github.com/parasraju/locus/blob/main/app/src/components/RightPanel.tsx) lists headings from the open note. That is the sidebar contents list in the [Logseq outline topic](https://discuss.logseq.com/t/outline-overview-for-sidebar/740) and the [Joplin toc topic](https://discourse.joplinapp.org/t/toc-as-the-sidebar/5979). The Joplin post asks for a floating list. Locus uses a panel tab.

The explorer has a Favorites list and a Recent list, as the [roadmap](https://github.com/parasraju/locus/blob/main/docs/ROADMAP.md) shipped section records. Those cover the [Joplin pinned notes topic](https://discourse.joplinapp.org/t/pinned-notes/1909) and the Recent button in [Joplin in 2025](https://discourse.joplinapp.org/t/joplin-in-2025/42824). The Links tab calls `api().search.notes` and lists backlinks. That is the "what links here" half of the [Joplin link topic](https://discourse.joplinapp.org/t/syntax-to-link-notes/5264). It is not the write that [Zettlr issue #810](https://github.com/Zettlr/Zettlr/issues/810) asks for. Locus should keep backlinks computed. Writing them into the destination file would edit notes the user did not change.

`titleOf` in [`format.ts`](https://github.com/parasraju/locus/blob/main/app/src/lib/format.ts) reads a front matter `title:` line, then the first H1, then the file name without `.md`. The Properties tab shows that string. The explorer row prints `node.name`, and the tab prints `t.name`. `openNote` sets `t.name` from the last path segment, so the tab shows `Note.md`. The [display name topic](https://forum.obsidian.md/t/use-h1-or-yaml-property-title-instead-of-or-in-addition-to-filename-as-display-name/687) is still open for those two labels.

`sortChildren` in [`Explorer.tsx`](https://github.com/parasraju/locus/blob/main/app/src/components/Explorer.tsx) sorts folders first, then by file name. The [custom sort topic](https://forum.obsidian.md/t/file-explorer-custom-sort/1602) asks to drag rows into an order the user can toggle. That order is not stored in the Markdown file.

`newNote` writes `# ${name}` and a blank line. The [default template topic](https://forum.obsidian.md/t/default-template-for-new-note-cltr-n-click-to-non-existing-note/10332) asks for a template on every new note. The post names the new-note button, Ctrl+N, the command palette, and a click on a missing wikilink. [Issue #7](https://github.com/parasraju/locus/issues/7) inserts a file from `Templates/` at the cursor. The [roadmap](https://github.com/parasraju/locus/blob/main/docs/ROADMAP.md) then adds a command that creates a note from a chosen template. Neither of those fills `newNote` from one default file with no second step.

`openByTitle` calls `findNote`, which skips directories. A miss toasts `No note named "..."`. The [folder link topic](https://forum.obsidian.md/t/allow-links-to-folders/874) asks for `[[Folder]]` when that folder exists. The explorer can already create folders. The Logseq [folders topic](https://discuss.logseq.com/t/feature-request-creation-of-folders-and-subfolders-will-make-knowledge-management-more-feasible/3446) is about an app that stores pages in one pages folder. Locus is not that app.

`rewriteLinks` in [`main.cjs`](https://github.com/parasraju/locus/blob/main/app/electron/main.cjs) runs on file rename. The pattern matches `[[Old]]` and `[[Old|alias]]`. A `#` after the name does not match, so `[[Old#Heading]]` stays as it was. The [heading link topic](https://forum.obsidian.md/t/automatic-inline-update-of-links-to-headings-and-blocks-when-they-are-modified-rename-header-with-no-extra-dialog-window/25412) is that remaining case.

The source editor installs `searchKeymap` from CodeMirror. [Issue #4](https://github.com/parasraju/locus/issues/4) adds a search pane on the existing `search:notes` call and does not write files. There is no vault-wide replace. The [search report](https://github.com/parasraju/locus/blob/main/docs/research/2026-11-27-search-in-local-first-markdown-apps.md) owns the index. Replace is a write on top of a find, and it is in scope here.

[`MarkdownView`](https://github.com/parasraju/locus/blob/main/app/src/lib/markdown.tsx) renders with `remark-gfm`, which covers tables and task lists. `rehypeTaskIndex` numbers checkbox inputs in that tree, and `onTaskToggle` writes the matching task line. The [checkbox topic](https://forum.obsidian.md/t/support-checkboxes-in-tables/554) says a Markdown task inside a table cell does not render, and that an HTML input is the workaround there. A table cell is the gap to close.

The [roadmap](https://github.com/parasraju/locus/blob/main/docs/ROADMAP.md) export milestone writes one HTML file, then one PDF, for the active note. It does not name heading bookmarks or in-PDF links. Those are the [bookmark topic](https://forum.obsidian.md/t/export-to-pdf-export-should-include-a-document-toc-use-headings-as-bookmarks-in-the-pdf-table-of-content/9282) and the [PDF links topic](https://forum.obsidian.md/t/pdf-export-make-links-within-same-document-functional/16384). Build them on that PDF slice, after the slice exists. The heart counts are 61 and 109. They should not jump ahead of the seven below.

Trash already moves a deleted note to `.locus/trash/`. [Issue #6](https://github.com/parasraju/locus/issues/6) lists that folder and restores a file. The [Joplin trash topic](https://discourse.joplinapp.org/t/trashcan/3998) is that issue. Orphan cleanup is a different scan. The Windows portable exe is in the roadmap shipped list, which covers the [portable topic](https://forum.obsidian.md/t/obsidian-run-in-portable-mode/915) for Windows.

Tag rename is already named. The roadmap says vault-wide tag rename is FR-07.6, after the tag slices. The [tag topic](https://forum.obsidian.md/t/tag-mass-action-add-rename-and-delete-a-tag-in-multiple-files-tag-wrangler/567) should not be filed again.

A few high rows are a poor first build for this app. Nested YAML has 298 hearts. The [opening post](https://forum.obsidian.md/t/properties-bases-support-multi-level-yaml-mapping-of-mappings-nested-attributes-nested-properties/63826) asks for a parent and child map. `titleOf` reads one `title:` line. A nested map waits until properties are a real editor. Edit-in-place has 280 hearts. The [title](https://forum.obsidian.md/t/edit-transcluded-embedded-notes-blocks-in-place-likely-requires-wyswyg-first/15339) says it likely requires WYSWYG first. Locus keeps source, split, and reading, which is also the answer to the [Joplin WYSIWYG topic](https://discourse.joplinapp.org/t/wysiwyg-editor-in-joplin/2253). Typed links have 184 hearts. The [post](https://forum.obsidian.md/t/add-support-for-link-types-link-info-link-metadata/6994) describes link types like TheBrain. Same settings across vaults has 159 hearts. The [post](https://forum.obsidian.md/t/global-settings-same-settings-themes-and-plugins-across-multiple-vaults/41789) is about themes, CSS snippets, and plugins on a new vault. Locus has no plugin list. Pen drawing leads the Joplin table, at 102 replies and 58,909 views. The [post](https://discourse.joplinapp.org/t/drawing-with-a-pen/69) asks for drawing like OneNote. PDF annotation has 118 hearts on Obsidian. The Logseq Top row for PDF annotation is tagged considering and done. None of these belong in the first seven.

## What to build first

The order is the heart count on the Obsidian opening post, among requests Locus has not shipped and the roadmap has not already named. A request that needs its own database, a plugin system, or a visual editor waits.

1. Show the H1 or front matter title in the file tree and on tabs. The opening post has 390 hearts, and `titleOf` already returns the string.
2. Preview a vault-wide replace, then write. The opening post has 268 hearts, and the Logseq thread adds 14 replies and 5,678 views. Issue #4 does not write.
3. Open a folder from a wikilink. The opening post has 204 hearts, and the explorer already has the folder.
4. Fill a new note from one default template file. The opening post has 204 hearts. `newNote` writes a heading and the name.
5. Toggle a task checkbox inside a table cell. The opening post has 180 hearts. Task lists and tables already render as separate blocks.
6. Update `[[Note#Heading]]` when that heading text changes. The opening post has 136 hearts. File rename already rewrites the note name and stops at `#`.
7. List files no note links, and move the chosen ones to trash. The opening post has 100 hearts. Issue #6 restores trash and does not run this scan.

Custom sort has 253 hearts and 298 replies, so it sits between replace and folder links on demand. It waits because the order cannot live in the note. Store that order only after the seven above.

## Suggested issues for the Planner

These are ideas for the Planner to file. They are not GitHub issues yet. None of them repeats [issue #4](https://github.com/parasraju/locus/issues/4), [issue #6](https://github.com/parasraju/locus/issues/6), [issue #7](https://github.com/parasraju/locus/issues/7), or [issue #14](https://github.com/parasraju/locus/issues/14). Tag rename stays FR-07.6 on the [roadmap](https://github.com/parasraju/locus/blob/main/docs/ROADMAP.md).

### Show the H1 or front matter title in the file tree and on tabs

Use `titleOf` as the label in the explorer row and on the tab. Keep the file name on disk. The rename field still shows the file name and still renames the file. The Properties tab already shows `titleOf`. Leave that computation as it is. The [display name topic](https://forum.obsidian.md/t/use-h1-or-yaml-property-title-instead-of-or-in-addition-to-filename-as-display-name/687) is the reason.

The change is done when these are true.

- A note with `title: Hello` in front matter shows Hello in the tree and on the tab.
- A note with no title line and one H1 shows that H1 text.
- A note with neither shows the file name without `.md`.
- Renaming the file still changes the path. The label follows `titleOf` after the rename.
- Two notes can show the same label. The row tooltip stays the relative path.

### Preview a vault-wide replace before writing

Add a command with a find field and a replace field. It lists each hit with the path and a short snippet. Confirm writes the listed files. Cancel writes nothing. Match a literal string. Leave regex and the search index out of this issue. Leave `searchKeymap` and [issue #4](https://github.com/parasraju/locus/issues/4) as they are. The [Obsidian topic](https://forum.obsidian.md/t/global-mass-vault-wise-search-replace/4395) and the [Logseq topic](https://discuss.logseq.com/t/find-and-replace-a-word-in-multiple-occurrences/1777) are the reason.

The change is done when these are true.

- Replacing `[[documentation]]` with `#documentation` lists every note that contains the old text, and writes none of them until confirm.
- Confirm changes only the listed files, and only that literal string.
- Cancel leaves every file byte the same.
- A note that is open in a tab shows the new text after confirm.

### Open a folder from a wikilink

When `[[Folder]]` names a directory, and `findNote` finds no note, expand that folder in the explorer. Select it. Do not create a note. Do not toast `No note named "Folder"`. When a note matches, open the note, which is what `openByTitle` does today. The [folder link topic](https://forum.obsidian.md/t/allow-links-to-folders/874) is the reason.

The change is done when these are true.

- `[[Meetings]]` expands the Meetings folder when that directory exists and no note has that name.
- `[[Meetings]]` opens `Meetings.md` when that note exists, even if a folder has the same name.
- A target that is neither a note nor a folder still toasts, and creates nothing.

### Fill a new note from one default template

Add one setting that points at a Markdown file in the vault. When it is set, `newNote` copies that file instead of `# ${name}` and a blank line. When it is empty, keep the heading. This does not replace [issue #7](https://github.com/parasraju/locus/issues/7), which inserts at the cursor. It does not replace the roadmap command that asks the user to pick a template. It does not add `{{title}}` or `{{date}}`. The [default template topic](https://forum.obsidian.md/t/default-template-for-new-note-cltr-n-click-to-non-existing-note/10332) is the reason. The missing-wikilink create stays [issue #14](https://github.com/parasraju/locus/issues/14).

The change is done when these are true.

- With the setting pointed at `Templates/New.md`, Ctrl+N creates a note whose body is that file.
- The file name on disk is still the name the user typed.
- With the setting empty, the body is still `# name` and a blank line.
- A missing template file toasts and creates nothing.

### Toggle a task checkbox inside a table cell

In split mode and in reading mode, a table cell that contains a task marker renders a checkbox. Toggling it writes `[x]` or `[ ]` in that cell only. A task outside a table keeps the current `onTaskToggle` path. The [checkbox topic](https://forum.obsidian.md/t/support-checkboxes-in-tables/554) is the reason.

The change is done when these are true.

- A cell written as `- [ ] milk` shows a checkbox, and a click stores `- [x] milk` in that cell.
- A second task in another cell keeps its own state.
- A task list outside the table still toggles the right line.

### Update heading links when the heading text changes

On save, if one heading line in the active note changed, replace that exact old heading in other notes. Cover `[[ThisNote#Old]]` and `[[ThisNote#Old|alias]]`. Toast the number of files. Do not open a modal. Do not rewrite on each keystroke. Leave `rewriteLinks` as the file-rename path. The [heading link topic](https://forum.obsidian.md/t/automatic-inline-update-of-links-to-headings-and-blocks-when-they-are-modified-rename-header-with-no-extra-dialog-window/25412) is the reason.

The change is done when these are true.

- Changing `## Install` to `## Setup` and saving rewrites `[[Guide#Install]]` to `[[Guide#Setup]]` in other notes.
- An alias form `[[Guide#Install|setup]]` becomes `[[Guide#Setup|setup]]`.
- A heading that did not change is left alone.
- The save that only edits a paragraph rewrites no links.

### Move unreferenced files to trash from a list

Scan the vault for files that are not Markdown. A file is referenced when some note contains its name in a link or an image. Show the unreferenced list. The user picks rows. Move those files with the existing trash path. Cancel moves nothing. Do not delete forever. [Issue #6](https://github.com/parasraju/locus/issues/6) is the restore list. This issue does not build that list. The [orphan attachment topic](https://forum.obsidian.md/t/remove-unused-orphan-attachments/4856) is the reason.

The change is done when these are true.

- `![](attachments/a.png)` keeps `a.png` off the list.
- A png that no note mentions is on the list.
- Confirm moves the picked file to `.locus/trash/` and leaves the other rows in place.
- Cancel changes no file. Markdown notes are never on the list.

## Sources

Every URL used above is listed here.

- [Obsidian feature request category](https://forum.obsidian.md/t/about-the-feature-requests-category/25)
- [Obsidian feature requests, Top, all time](https://forum.obsidian.md/c/feature-requests/8/l/top?period=all)
- [Use H1 or YAML property "title" as display name](https://forum.obsidian.md/t/use-h1-or-yaml-property-title-instead-of-or-in-addition-to-filename-as-display-name/687)
- [Nested YAML properties](https://forum.obsidian.md/t/properties-bases-support-multi-level-yaml-mapping-of-mappings-nested-attributes-nested-properties/63826)
- [Open links in a new tab](https://forum.obsidian.md/t/click-links-files-to-open-in-new-tab-by-default/7347)
- [Tag mass rename and delete](https://forum.obsidian.md/t/tag-mass-action-add-rename-and-delete-a-tag-in-multiple-files-tag-wrangler/567)
- [Edit embedded notes in place](https://forum.obsidian.md/t/edit-transcluded-embedded-notes-blocks-in-place-likely-requires-wyswyg-first/15339)
- [Vault-wide search and replace](https://forum.obsidian.md/t/global-mass-vault-wise-search-replace/4395)
- [File explorer custom sort](https://forum.obsidian.md/t/file-explorer-custom-sort/1602)
- [IDE tab reuse](https://forum.obsidian.md/t/ide-style-navigation-tab-reuse-on-link-opening-tab-management-switch-to-already-open-note/46671)
- [Properties wrangler](https://forum.obsidian.md/t/properties-wrangler-add-a-way-to-insert-rename-and-remove-properties-and-values-in-all-files/63806)
- [Links to folders](https://forum.obsidian.md/t/allow-links-to-folders/874)
- [Default template for a new note](https://forum.obsidian.md/t/default-template-for-new-note-cltr-n-click-to-non-existing-note/10332)
- [Link types](https://forum.obsidian.md/t/add-support-for-link-types-link-info-link-metadata/6994)
- [Checkboxes in tables](https://forum.obsidian.md/t/support-checkboxes-in-tables/554)
- [Global settings across vaults](https://forum.obsidian.md/t/global-settings-same-settings-themes-and-plugins-across-multiple-vaults/41789)
- [Update links when headings change](https://forum.obsidian.md/t/automatic-inline-update-of-links-to-headings-and-blocks-when-they-are-modified-rename-header-with-no-extra-dialog-window/25412)
- [Portable mode](https://forum.obsidian.md/t/obsidian-run-in-portable-mode/915)
- [PDF annotation](https://forum.obsidian.md/t/highlighting-annotation-of-pdfs-as-a-core-feature-of-obsidian-annotate/31015)
- [PDF links inside the document](https://forum.obsidian.md/t/pdf-export-make-links-within-same-document-functional/16384)
- [Remove orphan attachments](https://forum.obsidian.md/t/remove-unused-orphan-attachments/4856)
- [PDF bookmarks from headings](https://forum.obsidian.md/t/export-to-pdf-export-should-include-a-document-toc-use-headings-as-bookmarks-in-the-pdf-table-of-content/9282)
- [Logseq feature requests, Top, all time](https://discuss.logseq.com/c/feedback/feature-requests/7/l/top?period=all)
- [Longform writing in Logseq](https://discuss.logseq.com/t/longform-writing-in-logseq/3527)
- [Custom TODO keywords](https://discuss.logseq.com/t/add-support-for-customisable-todo-keywords/696)
- [Filters for the note body](https://discuss.logseq.com/t/filters-for-note-body-not-just-backlinks/1305)
- [Namespaces in Logseq](https://discuss.logseq.com/t/proposal-changing-how-namespaces-function-in-logseq/3727)
- [Vim mode](https://discuss.logseq.com/t/vim-mode-powerful-shortcuts/275)
- [Tabbed windows in Logseq](https://discuss.logseq.com/t/partial-done-add-tabbed-windows-to-desktop-client-multiple-instances-of-logseq/429)
- [Pandoc and PDF export](https://discuss.logseq.com/t/pandoc-plugin-for-exporting-export-to-pdf/1247)
- [Outline in the sidebar](https://discuss.logseq.com/t/outline-overview-for-sidebar/740)
- [Find and replace in Logseq](https://discuss.logseq.com/t/find-and-replace-a-word-in-multiple-occurrences/1777)
- [Folders and subfolders](https://discuss.logseq.com/t/feature-request-creation-of-folders-and-subfolders-will-make-knowledge-management-more-feasible/3446)
- [Joplin features, Top, all time](https://discourse.joplinapp.org/c/features/7/l/top?period=all)
- [Joplin in 2025](https://discourse.joplinapp.org/t/joplin-in-2025/42824)
- [Drawing with a pen](https://discourse.joplinapp.org/t/drawing-with-a-pen/69)
- [Table of contents in the sidebar](https://discourse.joplinapp.org/t/toc-as-the-sidebar/5979)
- [WYSIWYG editor in Joplin](https://discourse.joplinapp.org/t/wysiwyg-editor-in-joplin/2253)
- [Opening several notes](https://discourse.joplinapp.org/t/desktop-app-opening-editing-multiple-notes/1055)
- [Syntax to link notes](https://discourse.joplinapp.org/t/syntax-to-link-notes/5264)
- [Inline PDF](https://discourse.joplinapp.org/t/feature-request-inline-pdf/142)
- [Multiple windows](https://discourse.joplinapp.org/t/feature-request-multiple-windows/2005)
- [Trashcan](https://discourse.joplinapp.org/t/trashcan/3998)
- [Pinned notes](https://discourse.joplinapp.org/t/pinned-notes/1909)
- [Tabs in Joplin](https://discourse.joplinapp.org/t/tabs-in-joplin/11084)
- [Zettlr issue #810](https://github.com/Zettlr/Zettlr/issues/810)
- [Zettlr issue #818](https://github.com/Zettlr/Zettlr/issues/818)
- [Zettlr issue #1050](https://github.com/Zettlr/Zettlr/issues/1050)
- [Locus README](https://github.com/parasraju/locus/blob/main/README.md)
- [Locus roadmap](https://github.com/parasraju/locus/blob/main/docs/ROADMAP.md)
- [Locus format.ts](https://github.com/parasraju/locus/blob/main/app/src/lib/format.ts)
- [Locus Explorer.tsx](https://github.com/parasraju/locus/blob/main/app/src/components/Explorer.tsx)
- [Locus App.tsx](https://github.com/parasraju/locus/blob/main/app/src/App.tsx)
- [Locus main.cjs](https://github.com/parasraju/locus/blob/main/app/electron/main.cjs)
- [Locus RightPanel.tsx](https://github.com/parasraju/locus/blob/main/app/src/components/RightPanel.tsx)
- [Locus markdown.tsx](https://github.com/parasraju/locus/blob/main/app/src/lib/markdown.tsx)
- [Locus issue #4](https://github.com/parasraju/locus/issues/4)
- [Locus issue #6](https://github.com/parasraju/locus/issues/6)
- [Locus issue #7](https://github.com/parasraju/locus/issues/7)
- [Locus issue #14](https://github.com/parasraju/locus/issues/14)
- [2026-11-27 search report](https://github.com/parasraju/locus/blob/main/docs/research/2026-11-27-search-in-local-first-markdown-apps.md)
- [2026-11-28 startup report](https://github.com/parasraju/locus/blob/main/docs/research/2026-11-28-startup-and-large-vault-performance-benchmarks.md)
