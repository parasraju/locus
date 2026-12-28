<p align="center">
  <img src="app/src/assets/icon.png" alt="Locus logo" width="128" />
</p>

<h1 align="center">Locus</h1>

<p align="center">Local-first Markdown knowledge workspace.</p>

<p align="center">
  <a href="https://github.com/parasraju/locus/releases/latest"><img alt="Latest release" src="https://img.shields.io/github/v/release/parasraju/locus?label=release" /></a>
  <a href="https://github.com/parasraju/locus/actions/workflows/ci.yml"><img alt="CI status" src="https://github.com/parasraju/locus/actions/workflows/ci.yml/badge.svg" /></a>
  <a href="LICENSE"><img alt="MIT License" src="https://img.shields.io/github/license/parasraju/locus"></a>
  <a href="#download"><img alt="Windows" src="https://img.shields.io/badge/platform-Windows-0078D6" /></a>
</p>

<p align="center">
  <a href="https://github.com/parasraju/locus/releases/download/v1.0.0/Locus.Setup.1.0.0.exe"><img alt="Download the Windows installer" src="https://img.shields.io/badge/Download-Windows_installer-2ea44f" /></a>
  <a href="https://github.com/parasraju/locus/releases/download/v1.0.0/Locus.1.0.0.exe"><img alt="Download the portable exe" src="https://img.shields.io/badge/Download-portable_exe-0969da" /></a>
</p>

The published app is Windows only. The installer is `Locus.Setup.1.0.0.exe`. The portable build is `Locus.1.0.0.exe`. Newer builds, when they exist, are on the [releases page](https://github.com/parasraju/locus/releases/latest).

<picture>
  <source media="(prefers-color-scheme: dark)" srcset="site/screenshots/dark.png" />
  <img alt="Locus with a vault open in the source editor" src="site/screenshots/light.png" />
</picture>

## Why Locus

Your notes are plain `.md` files in a folder you choose. You can read them with any editor. Locus does not upload them, and it does not ask you to create an account.

## Features

- Source, split, and reading views.
- GitHub Flavored Markdown, wikilinks (`[[Note]]`), callouts, footnotes, tables, task lists, KaTeX math, and Mermaid diagrams.
- A command palette, a filename switcher, and full-text search across the open vault.
- Templates, daily notes, tags, and trash restore.
- Export the active note to HTML or PDF. Copy a Markdown folder into the open vault.
- Settings for theme and the editor. Light, dark, and system themes.
- A sidebar for folders, favorites, recent notes, and a filename filter. A side panel for the outline, backlinks, and properties.

## Keyboard shortcuts

These are the Windows chords. `Ctrl+/` opens the full list in the app.

| Action | Shortcut |
| --- | --- |
| New note | `Ctrl+N` |
| Open daily note | `Ctrl+J` |
| Save | `Ctrl+S` |
| Open a note | `Ctrl+O` |
| Search the vault | `Ctrl+Shift+F` |
| Command palette | `Ctrl+P` |
| Cycle source, split, and reading | `Ctrl+E` |
| Close tab | `Ctrl+W` |
| Bold | `Ctrl+B` |
| Italic | `Ctrl+I` |
| Find in the note | `Ctrl+F` |
| Toggle the sidebar | `Ctrl+Shift+S` |
| Toggle the side panel | `Ctrl+Shift+E` |
| Toggle the theme | `Ctrl+Shift+L` |
| Open Settings | `Ctrl+,` |

## Build from source

Use Node 22. Run the commands in `app/`.

```bash
cd app
npm ci
npm run dev:electron
```

`npm run dev:electron` starts Vite, then Electron. `npm run dev` starts Vite only.

```bash
npm run typecheck
npm test
npm run build
npm start
```

`npm test` runs `node --test`. The browser tests need Chrome or Chromium. `npm start` opens Electron on the production build.

```bash
npm run dist
```

`npm run dist` runs the production build, then `electron-builder --win --publish never`. That produces the Windows installer and the portable `.exe`. `npm run dist:mac` packages an unsigned DMG named `Locus-<version>.dmg`. The GitHub release workflow publishes the Windows build only.

## Project layout

| Path | What it holds |
| --- | --- |
| `app/` | The Electron app. React and Vite live here. |
| `site/` | The static landing page and the screenshots above. |
| `docs/ROADMAP.md` | The backlog. |
| `.github/workflows/` | CI and the Windows release workflow. |

## Roadmap

The backlog is in [docs/ROADMAP.md](docs/ROADMAP.md). Shipped changes are in [CHANGELOG.md](CHANGELOG.md).

## Contributing

Setup, the check commands, and how to open a change are in [CONTRIBUTING.md](CONTRIBUTING.md).

## License

[MIT License](LICENSE), as declared in [app/package.json](app/package.json).
