# Visual language

Locus should feel like a quiet page in a light frame: one accent, hairline dividers, and type that is comfortable to read. Tokens live in `app/src/styles.css`. Focus and motion are unchanged and are specified in [focus-and-motion.md](./focus-and-motion.md).

## Spacing

The grid is 4px. Chrome uses multiples of 4, and the steps you will actually see are 4, 8, 12, 16, 24, 32, and 40.

| Step | Size | Typical use |
| --- | --- | --- |
| 1 | 4px | Row padding, icon gaps, chip padding |
| 2 | 8px | Control padding, gaps between related controls |
| 3 | 12px | Sidebar padding, section gaps |
| 4 | 16px | Card and dialog padding |
| 6 | 24px | Stack gaps in empty states and the vault gate |
| 8 | 32px | Large vertical rhythm |
| 10 | 40px | Top padding of the editor column |

The sidebar and the right panel are both `--spacing-locus-pane` (280px). The editor and the preview share one measure, `--measure-locus-read` (40rem). Side padding grows so the column stays centered, and shrinks to 24px when the pane is narrower than that measure.

## Radii

| Token | Size | Use |
| --- | --- | --- |
| `--radius-locus-sm` | 4px | Rows, menu items, key chips |
| `--radius-locus-md` | 8px | Buttons, inputs, menus |
| `--radius-locus-lg` | 12px | Toolbar, dialogs, callouts, code blocks |
| `--radius-locus-xl` | 16px | Command palette, assistant, app mark |
| `--radius-locus-full` | pill | Tags, scrollbars |

## Shadows

Depth comes from surface color and a 1px border. The only shadow is `--shadow-locus-pop`, used on the command palette, menus, the assistant, prompts, and toasts.

- Light: `0 12px 32px rgb(20 24 32 / 0.12), 0 2px 6px rgb(20 24 32 / 0.06)`
- Dark: `0 16px 40px rgb(0 0 0 / 0.45), 0 2px 8px rgb(0 0 0 / 0.32)`

## Type

UI text uses the system stack, with Inter as the fallback that ships with the app:

`ui-sans-serif, system-ui, -apple-system, BlinkMacSystemFont, "Segoe UI", "Inter Variable", "Inter", sans-serif`

Reading mode uses Source Serif 4. Code, key chips, and line numbers use JetBrains Mono.

| Token | Size / line-height | Use |
| --- | --- | --- |
| `text-locus-caption` | 11px / 1.4 | Section labels (600, +0.06em, uppercase), metadata |
| `text-locus-meta` | 12px / 1.4 | Status bar, hints, right-panel tabs |
| `text-locus-ui` | 13px / 1.45 | Sidebar, tabs, menus. Body default. |
| `text-locus-body` | 14px / 1.5 | Palette rows, empty-state copy, vault list |
| `text-locus-input` | 15px / 1.45 | Palette field, vault-gate actions |
| Editor | 16px / 1.7 | Source column, preview |
| Reading | 18px / 1.75 | Reading mode, serif |

Weights are 400 for copy, 500 for the active row, 600 for labels and buttons, and 650 for headings. Editor headings are 28 / 22 / 18 / 16px. Preview headings are 32 / 24 / 20 / 16px. Markup characters in the editor (`#`, `>`, list markers) use the muted ink at the same size as the line.

## Colour

Dark is the default. `[data-theme="light"]` overrides the same names. The accent itself is unchanged: `#6ea8fe` in dark, `#3b82f6` in light. It is the focus ring, the selection wash, and the fill of a primary button.

| Token | Dark | Light | Role |
| --- | --- | --- | --- |
| `--color-locus-bg` | `#141618` | `#f7f8fa` | Writing canvas |
| `--color-locus-sidebar` | `#191c21` | `#f3f4f6` | Frame: sidebar, tabs, status, panel |
| `--color-locus-surface` | `#21262c` | `#ffffff` | Raised surfaces: inputs, menus, palette |
| `--color-locus-surface-hover` | `#2a3037` | `#e8eaee` | Hover and active wash companion |
| `--color-locus-ink` | `#eceef1` | `#1c1f26` | Primary text |
| `--color-locus-ink-secondary` | `#c5ccd6` | `#3a4250` | Secondary text |
| `--color-locus-ink-muted` | `#9aa3b2` | `#5a6372` | Labels, hints, line numbers |
| `--color-locus-accent` | `#6ea8fe` | `#3b82f6` | Ring, selection, button fill |
| `--color-locus-accent-soft` | `rgb(110 168 254 / 0.16)` | `rgb(59 130 246 / 0.12)` | Selected row, quote, selection |
| `--color-locus-accent-text` | `#6ea8fe` | `#1d4ed8` | Accent used as text (links, tags) |
| `--color-locus-on-accent` | `#0c1220` | `#0c1220` | Label on an accent fill |
| `--color-locus-accent-hover` | mix 88% accent / ink | same | Primary button hover |
| `--color-locus-overlay` | `rgb(0 0 0 / 0.55)` | `rgb(20 24 32 / 0.4)` | Palette scrim |
| `--color-locus-border` | `#2c323a` | `#e3e6eb` | Hairline dividers and control borders |
| `--color-locus-border-soft` | `rgb(255 255 255 / 0.06)` | `rgb(28 31 38 / 0.06)` | Key chips, inline code |
| `--color-locus-success` | `#3dce74` | `#0f7a45` | Success callout |
| `--color-locus-warning` | `#f5b342` | `#9a6700` | Dirty dot, favorite star |
| `--color-locus-danger` | `#ff6b6b` | `#b42318` | Destructive actions, missing links |

`--color-locus-accent-hover` is `color-mix(in srgb, var(--color-locus-accent) 88%, var(--color-locus-ink))`, so it tracks the theme.

### Contrast

Text tokens are at least WCAG AA (4.5:1) on the surfaces they sit on. The accent ring is a non-text indicator and stays above 3:1.

| Pair | Ratio |
| --- | --- |
| Light ink on canvas / sidebar / surface | 15.5 / 15.0 / 16.5 |
| Light secondary on sidebar | 9.2 |
| Light muted on sidebar / surface | 5.5 / 6.1 |
| Light accent text on surface / sidebar | 6.7 / 6.1 |
| Label `#0c1220` on light accent `#3b82f6` | 5.1 |
| Light accent ring on sidebar | 3.3 |
| Dark ink on canvas | 15.6 |
| Dark secondary on canvas | 11.2 |
| Dark muted on canvas / surface | 7.1 / 6.0 |
| Dark accent on canvas / surface | 7.5 / 6.3 |
| Label `#0c1220` on dark accent `#6ea8fe` | 7.7 |

The light accent `#3b82f6` is about 3.5:1 on white, which is enough for the focus ring and not enough for small text. Links and other accent-colored words use `--color-locus-accent-text` (`#1d4ed8` in light, the accent itself in dark).

## Surfaces

- **Frame.** Sidebar, tab strip, right panel, and status bar share the sidebar color, separated from the canvas by a hairline.
- **Tabs.** 36px tall. The active tab is medium weight with a 2px accent underline. Inactive tabs are muted and only change color on hover.
- **Toolbar.** A flat rounded bar (12px radius, hairline, no shadow) on the canvas. It still appears on hover.
- **Editor and preview.** 16px sans, 1.7 line-height, 40rem measure. Reading mode is 18px serif at 1.75. Headings in the editor are real sizes; the preview uses the same scale one step larger.
- **Command palette and menus.** Surface, 16px radius on the palette, hairline, and the pop shadow. The selected row is the accent wash.
- **Empty states.** The app mark has a hairline instead of a shadow. The primary action is an accent fill with `--color-locus-on-accent` text. The empty vault message in the sidebar uses the same accent text color.

Hover is a soft surface wash plus ink text. The selected row is the accent wash, not a second border.

## Samples

Full-window comparisons live next to this note:

- `docs/design/screenshots/before-light-window.png` and `after-light-window.png`
- `docs/design/screenshots/before-dark-window.png` and `after-dark-window.png`
- `docs/design/screenshots/before-light-commands.png` and `after-light-commands.png`
- `docs/design/screenshots/before-dark-commands.png` and `after-dark-commands.png`
- `docs/design/screenshots/before-light-empty.png` and `after-light-empty.png`
- `docs/design/screenshots/before-dark-empty.png` and `after-dark-empty.png`
