# QA

Run these from `app/`.

`npm test` runs `node --test`. That is the unit tests under `app/test/` plus two Chrome tests, `smoke.test.mjs` (edit, preview, wikilinks, callouts, KaTeX, Mermaid, tasks, trash) and `searchPane.test.mjs` (vault search). Chrome or Chromium must be on `PATH`, or set `CHROME_PATH`.

`npm run typecheck` is `tsc --noEmit` for `app/src`.

`npm run build` typechecks and writes the production bundle to `app/dist`.

`npm run perf` times a production Electron build. Run `npm run build` first. On Linux without a display the script uses `xvfb-run`. It builds a temporary vault: `Welcome.md`, one 5,000-line note (a wikilink every 10 lines, KaTeX every 25 lines, one Mermaid diagram), 400 short notes, and 300 Markdown files under `node_modules/pkg`. It prints five samples and the median for vault open (until the editor is visible), reading mode (until the last section heading is visible), and a split-mode keystroke (until the typed marker is visible in the preview, which includes the editor's 250 ms publish delay). It also prints how many explorer buttons are named `node_modules`, and the heading, KaTeX, and Mermaid counts. Ignored directories are asserted in `app/test/walkVault.test.cjs`. This is not the 10,000-file startup benchmark (GitHub issue 23).

`.github/workflows/ci.yml` has one `check` job. On Ubuntu with Node 22 it runs `npm ci`, `npm run typecheck`, `npm test`, and `npm run build`. `.github/workflows/release.yml` packages a Windows release. It is not a second `check` job. CI does not run `npm run perf`.
