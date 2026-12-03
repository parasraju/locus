<div align="center">


  # Locus

  **A calm, local-first Markdown knowledge workspace for your desktop**

  Notes are plain `.md` files on your disk — no database, no lock-in, no cloud.
  Write in Markdown with live preview, wikilinks, callouts, math, Mermaid
  diagrams, and a keyboard-first workflow.

  <a href="https://github.com/parasraju/locus/releases"><img src="https://img.shields.io/badge/%E2%AC%87%EF%B8%8F-Download%20for%20Windows-16a34a?style=for-the-badge"></a>
  <a href="#about"><img src="https://img.shields.io/badge/%E2%84%B9%EF%B8%8F-About-7c3aed?style=for-the-badge"></a>
  <a href="#features"><img src="https://img.shields.io/badge/%E2%9C%A8-Features-2563eb?style=for-the-badge"></a>

  [![Electron](https://img.shields.io/badge/Electron-47848F?logo=electron&logoColor=white)](https://www.electronjs.org)
  [![React](https://img.shields.io/badge/React-19-61DAFB?logo=react&logoColor=white)](https://react.dev)
  [![CodeMirror](https://img.shields.io/badge/CodeMirror-6-D70000?logo=codemirror&logoColor=white)](https://codemirror.net)
  [![TypeScript](https://img.shields.io/badge/TypeScript-5.7-3178C6?logo=typescript&logoColor=white)](https://www.typescriptlang.org)
  [![Tailwind](https://img.shields.io/badge/Tailwind-CSS-06B6D4?logo=tailwindcss&logoColor=white)](https://tailwindcss.com)
  [![License](https://img.shields.io/badge/License-MIT-green.svg)](#license)
  [![CI](https://github.com/parasraju/locus/actions/workflows/ci.yml/badge.svg)](https://github.com/parasraju/locus/actions/workflows/ci.yml)

</div>

---

## About

Locus is a private, local-first Markdown workspace. Every note is a real `.md`
file on your disk — open it with any editor, sync it with anything, and leave
anytime. No account, no cloud, no lock-in.

Designed for people who think in plain text: fast, keyboard-first, and calm.

## Features

- **Plain Markdown on disk** — every note is a real `.md` file. Use it with any editor, sync it with anything, leave anytime.
- **Live preview** — source, split, and reading modes; cycle with `Ctrl+E`.
- **Rich Markdown** — GFM, wikilinks `[[Note]]`, callouts, footnotes, tables, task lists, KaTeX math, and Mermaid diagrams.
- **Floating toolbar** — formatting (H1–H3, bold, italic, code, link, table, lists, quotes, dividers, images) that appears on hover and stays out of your way while typing.
- **Command palette** — `Ctrl+P` for commands, `/` to jump straight to notes.
- **Sidebar** — collapsible folder tree, favorites, recent notes, and vault filter.
- **Right panel** — outline, backlinks, and per-note properties (tags, word count, reading time).
- **Light and dark themes.** Dark is the default. System follows the OS color scheme. Spacing uses a 4px grid. Text contrast meets WCAG AA, at least 4.5:1. Keyboard focus uses one accent ring. A reduced-motion preference turns the entrance animations off.
- **Local & private** — nothing leaves your machine. No account, no telemetry.

## What's new

Version 0.2.0 is dated 2026-11-28. The full list is in [CHANGELOG.md](CHANGELOG.md).

- Light and dark themes use a 4px spacing grid. Text contrast meets WCAG AA. Keyboard focus uses one accent ring. Reduced motion turns the entrance animations off.
- Trash keeps each note's original path. Two notes with the same name trashed on the same day both remain.
- Vault indexing and the file watcher skip `node_modules` and the other ignored folders.

## Download

Grab the latest installer or portable build from the
[Releases page](https://github.com/parasraju/locus/releases).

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

`npm run dist` builds the app, then packages the Windows installer with `electron-builder --win --publish never`.

## License

MIT
