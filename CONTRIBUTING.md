# Contributing

You change the app in `app/`.

## Set up

Use Node 22. The `check` job in `.github/workflows/ci.yml` installs Node 22.

1. Open a terminal in `app/`.
2. Run `npm ci`.

## Run the app

1. Open a terminal in `app/`.
2. Run `npm run dev:electron`.

## Check a change

Run these commands in `app/`. The `check` job includes these commands.

1. `npm run typecheck`
2. `npm test`
3. `npm run build`
4. `npm run test:electron`

## Docs and templates

Read these pages.

- [Troubleshooting](docs/TROUBLESHOOTING.md)
- [Frequently asked questions](docs/FAQ.md)
- [Bug report template](.github/ISSUE_TEMPLATE/bug_report.md)
- [Performance template](.github/ISSUE_TEMPLATE/performance.md)
- [Feature slice template](.github/ISSUE_TEMPLATE/feature_slice.md)
