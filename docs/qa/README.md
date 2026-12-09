# QA

Run these from `app/`.

`npm test` runs `node --test`. That is the unit tests under `app/test/` plus two Chrome tests, `smoke.test.mjs` (edit, preview, wikilinks, heading links, callouts, KaTeX, Mermaid, tasks, trash, bold and italic shortcuts, the search button, Ctrl+J, Ctrl+W, Ctrl+Shift+S, Ctrl+Shift+E, and the Settings menu) and `searchPane.test.mjs` (vault search). Chrome or Chromium must be on `PATH`, or set `CHROME_PATH`. `electronApp.test.mjs` is skipped unless `LOCUS_ELECTRON_TEST=1`.

`npm run typecheck` is `tsc --noEmit` for `app/src`.

`npm run build` typechecks and writes the production bundle to `app/dist`.

`npm run perf` times a production Electron build. Run `npm run build` first. On Linux without a display the script uses `xvfb-run`. It builds a temporary vault: `Welcome.md`, one 5,000-line note (a wikilink every 10 lines, KaTeX every 25 lines, one Mermaid diagram), 400 short notes, and 300 Markdown files under `node_modules/pkg`. It prints five samples and the median for vault open (until the editor is visible), reading mode (until the last section heading is visible), and a split-mode keystroke (until the typed marker is visible in the preview, which includes the editor's 250 ms publish delay). It also prints how many explorer buttons are named `node_modules`, and the heading, KaTeX, and Mermaid counts. Ignored directories are asserted in `app/test/walkVault.test.cjs`. The 10,000-file startup benchmark is `node scripts/bench-10k.mjs`. It writes `docs/qa/<date>-bench-10k.md`.

`npm run test:electron` sets `LOCUS_ELECTRON_TEST=1` and runs `test/electronApp.test.mjs`. Run `npm run build` first. The test boots that build under `xvfb-run`, saves a note through the real preload, and searches the vault: a case-insensitive hit, a case-sensitive miss, and an invalid regular expression.

`.github/workflows/ci.yml` has one `check` job. On Ubuntu with Node 22 it runs `npm ci`, `npm run typecheck`, `npm test`, `npm run build`, and `npm run test:electron`. `.github/workflows/release.yml` packages a Windows release. It is not a second `check` job. CI does not run `npm run perf`.
