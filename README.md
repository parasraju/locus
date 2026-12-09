# Locus

Local-first Markdown notes. Each note is a `.md` file on your computer.

[![CI](https://github.com/parasraju/locus/actions/workflows/ci.yml/badge.svg)](https://github.com/parasraju/locus/actions/workflows/ci.yml)
[![Electron](https://img.shields.io/badge/Electron-33-47848F?logo=electron&logoColor=white)](https://www.electronjs.org)
[![React](https://img.shields.io/badge/React-19-61DAFB?logo=react&logoColor=white)](https://react.dev)
[![CodeMirror](https://img.shields.io/badge/CodeMirror-6-D70000?logo=codemirror&logoColor=white)](https://codemirror.net)
[![TypeScript](https://img.shields.io/badge/TypeScript-5.9-3178C6?logo=typescript&logoColor=white)](https://www.typescriptlang.org)
[![Tailwind CSS](https://img.shields.io/badge/Tailwind-4-06B6D4?logo=tailwindcss&logoColor=white)](https://tailwindcss.com)
[![License: MIT](https://img.shields.io/badge/License-MIT-green.svg)](#license)

## Features

- **Plain files.** Each note is a `.md` file in a folder you choose.
- **Three views.** Source, split, and reading. `Ctrl+E` cycles them.
- **Markdown.** GitHub Flavored Markdown, wikilinks (`[[Note]]`), callouts, footnotes, tables, task lists, KaTeX math, and Mermaid diagrams.
- **Toolbar.** Heading 1, heading 2, heading 3, bold, italic, underline, code, link, table, lists, quote, divider, and image. The bar shows when the pointer is over the note and hides while you type.
- **Command palette.** `Ctrl+P` opens commands. `Ctrl+O` opens notes. A query that starts with `/` lists notes.
- **Sidebar.** Collapsible folders, favorites, the five most recently modified notes, and a filename filter.
- **Right panel.** Outline, backlinks, and properties. Properties include tags, word count, and reading time.
- **Themes.** Light, dark, and system. Dark is the default. Text contrast meets WCAG AA. Keyboard focus uses one accent ring. A reduced-motion preference turns animations and transitions off.
- **Local.** Notes stay on this machine. There is no account and no telemetry.

## What's new

The latest release is 0.2.0 (2026-11-28). These changes landed after that release.

- The sidebar filter hides a file whose name does not contain the query. A folder stays when its own name matches, or when a file inside it matches ([#27](https://github.com/parasraju/locus/pull/27)).
- The preview reuses a Markdown block when its source did not change ([#30](https://github.com/parasraju/locus/pull/30)).
- [docs/TROUBLESHOOTING.md](docs/TROUBLESHOOTING.md) covers the unsigned Windows build, the sidebar filter, skipped folders, and slow saves ([#29](https://github.com/parasraju/locus/pull/29)).

The full list is in [CHANGELOG.md](CHANGELOG.md).

## Download

The latest release is 0.2.0. It includes a Windows installer and a portable `.exe`. Both are on the [Releases page](https://github.com/parasraju/locus/releases). The landing page is [site/index.html](site/index.html).

## Set up, run, and test

Use Node 22. Run these commands in the `app` directory. CI uses the same install, typecheck, test, and build commands.

```bash
cd app
npm ci
npm run dev:electron
```

`npm run dev:electron` starts Vite, then Electron. `npm run dev` starts Vite only. Open a vault from the Electron window.

```bash
npm run typecheck
npm test
npm run build
npm start
```

`npm test` runs `node --test`. The smoke test needs Chrome or Chromium. `npm start` runs Electron on the output of `npm run build`.

```bash
npm run dist
```

`npm run dist` builds the app, then packages the Windows installer with `electron-builder --win --publish never`. `npm run dist:mac` packages a macOS DMG named `Locus-<version>.dmg`. Signing stays off. The GitHub release workflow still publishes the Windows build.

## License

MIT, as declared in [app/package.json](app/package.json).
