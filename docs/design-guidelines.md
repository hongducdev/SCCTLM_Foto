# Design guidelines

Style: the shared SCCTLM design system, ported from SCCTLM_Vector's [`docs/DESIGN.md`](https://github.com/SCCTLM/SCCTLM_Vector/blob/956385e522cd358d1bf8c86122795cf410f6b58b/docs/DESIGN.md) (Apache-2.0, see `NOTICE.md`): flat, dark, pill-shaped controls on Adobe (Photoshop) dark-gray surfaces. Dark mode only; Vector's light theme (`theme.js`) is not ported.

## Principles

1. Hierarchy comes from surface brightness (`--field` → `--card` → `--control` → `--select`) and thin lines, never from decorative gradients on controls.
2. Colours keep one meaning: `--select` (light neutral) is the *selected* state inside cards; `--commit` (green) is the *primary action*; each tab's identity colour appears only on the tab bar.
3. State changes colour and position, never font weight or size, so layout never jumps.
4. Every pressable control gives hover, press and a short spring on state change, and respects `prefers-reduced-motion: reduce`.
5. Short labels (1–2 words, no trailing colon); the full meaning goes in `title`.

## Tokens

Defined as CSS variables in `css/layout.css` (`:root`), which is the single source of values. The older names (`--primary`, `--ink`, `--background`, `--r-card`…) are aliases of the shared tokens so existing selectors follow the system.

| Token | Value | Use |
| --- | --- | --- |
| `--fs-xs` / `--fs-sm` / `--fs-md` / `--fs-lg` | `10` / `11` / `13` / `15px` | Badges and hints / controls and labels / primary buttons / card titles |
| `--fw-regular` / `--fw-strong` / `--fw-bold` | `400` / `600` / `700` | Never use weight 500: Segoe UI on Windows has none and falls back to 400 (`tests/check-design-tokens.js`) |
| `--h-sm` / `--h-md` / `--h-lg` | `20` / `26` / `32px` | Mini buttons and slider value / inputs, selects, chips, colour and eyedropper pills / primary actions |
| `--r-xs` / `--r-sm` / `--r-md` / `--r-lg` / `--r-full` | `4` / `6` / `8` / `18` / `999px` | Checkbox / small tiles / preview frames / cards and header / pills |
| `--card-pad` | `10px` | Card padding; cards sit 7px apart |
| `--panel` | `#323232` | Panel body (Photoshop default gray) |
| `--field` (= `--background`) | `#232323` | Control wells, segmented tracks |
| `--card` | `#383838` | Group cards, header |
| `--line` | `rgba(128,128,128,.28)` | Card and header border |
| `--muted` / `--muted-2` / `--edge` | `#444` / `#505050` / `#5a5a5a` | Hover fills, outline control ring |
| `--foreground` / `--muted-foreground` | `#e6e6e6` / `#a8a8a8` | Text |
| `--select` (= `--ink`), text `--select-ink` | `#e4e4e2`, `#151515` | Selected chip, segment, switch, active category (neutral across all tabs, matching `SCCTLM_Vector` `layout-tweaks.css:535`) |
| `--commit` (= `--primary`, `--ring`), text `--commit-ink`, hover `--commit-hover` | `#44ba76`, `#04301a`, `#4ed487` | Primary buttons, slider fill, focus ring, check marks |
| `--err` / `--err-soft` | `#ff7378` / `#ee8b78` | Error text / error ring on a failed button |
| `--destructive` | `#f50008` | Errors, listening state, invalid input |
| `--green` | `#15c671` | Status dots only (update available, Brush Lab ready) |
| `--tab-track` / `--tab-track-hover` | `#464646` / `#515151` | Tab bar track |

Tab identity colours (`data-color` on each `.tab-button`): Retouch `#4cc479`, Artboard `#5cd2ef`, Phối cảnh `#d88bf0`, Watermark `#ee8b78`, Khám phá `#b8ee8a`.

## Motion

| Kind | Duration | Curve | Use |
| --- | --- | --- | --- |
| Hover / colour | 150–200ms | `ease` | Background, text, opacity |
| Press | 50–80ms | `ease` | `translateY(1px)` on buttons, `scale(.92)` on segments and chips |
| Layout expand | 300ms | `--ease-out` `cubic-bezier(.33,1,.68,1)` | Tab grows and opens its label, tab pill follows |
| Spring | 300–500ms | `--ease-spring` `(.3,1.35,.5,1)`, `--ease-pop` `(.3,1.7,.5,1)` | Segment pill, button pop, icon entrances |

- Animate only `transform`, `opacity`, `stroke-dashoffset`; width/flex-grow only on the tab bar, where the layout really changes.
- Animated SVG parts use `transform-box: fill-box; transform-origin: center` (set for `svg.lu`, `svg.bf-act` and every `bf-*` class in `css/button-flow.css`).
- One `@media (prefers-reduced-motion: reduce)` block at the end of `css/button-flow.css` switches off every animation and transition in the panel while keeping final states (the tick stays drawn, pills stand in place).

## Components

- **Tab bar** (`js/tab-motion.js`, `.tab-bar` in `css/layout.css`): the active tab grows (`flex: 1 1`) and opens its label; other tabs show only their two-layer icon in the tab colour. A pill under the buttons rides the active tab's live box on a `requestAnimationFrame` loop (300ms ease-out cubic), because a CSS transition would aim at a box that is still resizing. With the Support tab open (from the header heart), no tab is active: the pill fades and the tabs share the track. Without the script the active tab still fills with its colour.
- **Two-layer tab icons**: `.ti-o` (outline, shown on the pill) and `.ti-f` (filled, shown when collapsed); detail strokes in `.ti-f` use `--tc` = track colour, so they read as cut-outs. Keep 2–3 parts per icon (`.ti-shape`, `.ti-detail`, optional `.ti-back`), the same paths in both layers.
- **Segmented controls** (`js/segment-motion.js`): `.ab-segment`, `.persp-segment`, `.ef-mode`, `.ef-segment`. Track `--field`, 4px padding, 22px buttons; a `--select` pill slides to the `.is-active` button on a spring, placed without animation on first show and resize. Selected segments (`.ab-segment`, `.persp-segment[data-key="preset"|"lens"]`, `.ef-segment`) include a 14px `svg.seg-ic` before the text; switching active option replays `seg-kick` (`seg-reset` → reflow → `seg-kick`), never on initial open. Separate chips (`.ab-chip`, `.explore-chip`, `.cp-chip`) wrap, so they only press-scale.
- **Colour pickers & eyedroppers** (`css/button-flow.css`): `.rim-pill` and `.brush-pill` tilt (`pkTilt`) with staggered 4-dot bloom (`pkDot`, 70ms steps) on hover and spin in (`pkSpin`) on press; `.rim-eyedropper`, `.brush-eyedropper`, `.ef-eyedropper` dip (`pkDip`) on hover and loop while `.is-picking`.
- **Spinners & sliders** (`css/button-flow.css`, `css/layout.css`): `.persp-refresh` and `.ef-reload` add `.is-loading` (`fo-spin`, 0.8s linear) while awaiting ExtendScript; `.update-button.working` loops `bf-drop`. Range sliders keep the `--commit`/`--muted` 4px track with a 15px white thumb (`0 1px 3px rgba(0,0,0,.4)`), scaling `1.15` on hover and `1.05` on active. Scrollbars are thin 4px (`rgba(255,255,255,.18)`) and `::selection` uses `--commit`/`--commit-ink`.
- **Toast notifications** (`.panel-toast` in `index.html`, `js/panel.js`, `css/layout.css`): fixed at bottom (`--toast-bottom` measured above any visible sticky footer `.ab-footer`/`.persp-footer`/`.ef-footer`, else `8px`), wrapping `.panel-status` and `.panel-toast-close`. Left 3px accent border (`--commit` for info, `--err` for `data-kind="error"`), 200ms fade+slide (`is-in`), no `fitHeight()` call.
- **Button lifecycle** (`js/button-flow.js`, `css/button-flow.css`): the button the user clicked when `js/panel.js` `run()` starts goes `bf-busy` (shimmer, icon animates continuously, at least 450ms) → `bf-done` (pop, green ring, drawn tick, 1200ms) or `bf-error` (shake, coral ring, X, 1600ms) → idle. Cancel returns straight to idle. A command started from another command's callback (load the Action set, then play it) stays in the same lifecycle. Commands without a click (keyboard shortcuts) get no lifecycle. `body.is-busy` still locks the rest of the panel.
- **Icon micro-animations**: hover plays the action's gesture once, `bf-busy` loops it. Classes & keyframes: `bf-draw` (stroke draw, grid), `bf-spin` (step turn, plus), `bf-twinkle` (+ `bf-d2` delay), `bf-tilt` (wand around its handle), `bf-sweep` (brush), `bf-drop` (update arrow, loops on `.working`), `bf-spin-all` (reload), `pkTilt`/`pkDot`/`pkSpin`/`pkDip` (colour picker & eyedropper), `seg-kick` (segmented icon bounce), `fo-spin` (inline refresh/reload spinner).
- **Icons**: inline Lucide SVG, `viewBox="0 0 24 24"`, `stroke="currentColor"`, round caps and joins, size set in CSS (no `width`/`height` attributes); `svg.lu` uses stroke `--lu-sw` (1.75).

## Shape and states

- Controls (buttons, inputs, selects, chips, switches, badges) are pills (`--r-full`); inner frames, artboard cards, preview stages and list rows use `--r-md` (`8px`); groups use `--r-lg` (`18px`) with `var(--line)` borders. The top `.panel-header` is flat and borderless (24px logo + 24px `var(--r-sm)` icon buttons) matching `SCCTLM_Vector`'s `.brand`.
- Dialogs (`.scctlm-foto-dialog-box`) use `var(--panel)` background, `1px solid var(--line)` (`var(--err)` on error), `--r-md` radius, elevated shadow, and `--commit`/`--commit-ink` on `.is-primary`.
- Outline controls have a transparent fill and a 1px inset `--edge` / `var(--line)` ring; hover fills with `--muted`; primary buttons (`--h-lg`, 32px) hover to `--commit-hover`.
- Focus: 2px `--ring` outline with 2px offset, drawn only for keyboard focus (`:focus-visible`) by `css/focus-ring.css`, which loads last; never add `outline: none !important` elsewhere.
- Type: 11px minimum for any visible text (badges 10px); numbers use `tabular-nums`.
- Busy: `js/panel.js` puts `is-busy` on `<body>` while an ExtendScript command runs; `css/focus-ring.css` dims and disables buttons, except the one in `bf-busy`.

## Layout

- Panel width: 300px default and minimum (manifest + `PANEL_MIN_WIDTH` in `js/panel.js`); three equal columns with 4px gaps.
- Groups are dark cards whose title has a chevron; clicking it collapses the group (`js/section-collapse.js`).
- The tab bar fits five tabs at 300px because only the active tab shows its label (see Components); `width: auto` on the buttons overrides the global `button { width: 10% }` in `style.css`.
- Artboard, Perspective and Watermark action footers (`.ab-footer`, `.persp-footer`, `.ef-footer`) are sticky at the panel bottom so the primary button stays reachable; the Support tab opens from a heart icon-button in the header, not the tab bar.
- Keep full command meaning in `title` when the visible label is shortened.
- Hide unavailable commands instead of leaving dead controls in the main workflow.
- Button icons that are not inline SVG use masks in `css/button-icons.css` (class `icon-btn` + `--icon`), so they follow the label colour; never put emoji or symbol characters in button text.
- Colour pickers (Rim Light, Brush Lab) are one row: a pill filled with the chosen colour and a palette icon aligned left (icon turns dark or white by luminance), a hex input and an eyedropper pill; preset swatches sit below and a slider row (sun icon, "Độ sáng") closes the group. Both groups share the `.rim-*` / `.brush-*` selectors in `css/layout.css`.
