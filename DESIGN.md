# Postle Engine: design guide

## Direction: "Instrument panel"

A dark, matte cockpit for a golfer who reads numbers like an engineer. It is dense and quiet, and the data does the talking. It should feel like a Bloomberg terminal crossed with a Trackman screen, not a consumer fitness app. There is one warm accent, used sparingly, and it means "this is you / this is the plan / look here". Everything else is graphite, green-black and off-white.

Rules that define the look:
- **One accent.** Lime `#C5F36B` marks the selected item, your newest data, the plan, and the single most important number on a card. Never more than about 3 accent elements in view at once, and never as a background wash or gradient.
- **No decoration for its own sake.** No purple or rainbow gradients, glows, grain, stock "three cards with icons" rows, emoji icons or accent bars on cards.
- **Numbers are the hero.** Big tabular numerals with small units. Labels sit above in muted sentence case.
- **Drawings are technical.** Thin strokes, true angles, true scale. Golf imagery (club heads, ball, ground line) is drawn as clean line art, not cartoons.

## Colour

| Token | Hex | Use | Contrast |
|---|---|---|---|
| `--bg` | `#0A0C0B` | Page background | — |
| `--panel` (surface) | `#121614` | Cards / panels | — |
| `--panel2` (raised) | `#181D1A` | Chips, inputs, tiles inside cards | — |
| `--line` (border) | `#26302B` | Card borders, dividers, chart grid | — |
| `--ink` (primary text) | `#F2F5F3` | Headings, numbers, body | 16.6:1 on surface (AAA) |
| `--ink2` (secondary text) | `#AEB9B2` | Body copy in notes | 9.0:1 on surface (AAA) |
| `--ink3` (muted text) | `#7C8881` | Labels, axes, captions | 4.95:1 on surface, 4.63:1 on raised (AA) |
| `--accent` | `#F2D04B` | The one accent (see rules) | 12.1:1 on surface |
| `--accent-ink` | `#1A1608` | Text on lime | 12.0:1 on accent |

State colours are for meaning only (better/worse, in/out of target), never for decoration:

| Token | Hex | Contrast on surface |
|---|---|---|
| `--good` | `#3DBE7A` | 7.7:1 |
| `--loss` (bad) | `#E0605A` | 5.2:1 |
| `--warn` | `#E0A43A` | ≥ 7:1 |

Selected controls fill with dark olive `#4B6119` (`--sel`), with a lime `#C5F36B` border and off-white text (6.3:1). Lime itself stays for the primary action button and highlights.

Muted text never goes below 12 px, and never on `--panel3` or lighter. Anything that must be read at a glance uses `--ink` or `--ink2`.

## Type

One rule, applied everywhere:

| Use | Font | Notes |
|---|---|---|
| Titles and headings | **Space Grotesk** 600–700, tracking −0.02 to −0.04em | Page titles, card titles, the club name, "Add a round" |
| Numbers | **IBM Plex Mono** 500–600, tabular figures | Scores, putts, distances, speeds, percentages, hole numbers, chart axes |
| Small uppercase labels | **IBM Plex Mono** 600, 10–11 px, tracking 0.12–0.16em | Section eyebrows such as FAIRWAY, PUTTS, CARRY, HOLE |
| Every other word | **Inter** 400–600 | Body text, buttons, chips, score names (Birdie, Par), notes, tags |

A button that holds a number and a word uses mono for the number and Inter for the word. Words are never set in mono, and numbers are never set in Space Grotesk.

## Layout and density

- 12-column grid, 12 px gutters on phones and 16 px on desktop. Cards have 14–16 px padding, a 20 px radius and a 1 px border at 7% white. On the Shots page they are glass over a soft lit backdrop (surface at 66% with a 16 px blur), and that backdrop is the only atmospheric effect.
- **Above the fold** (390 × 844 phone) shows the club picker, the one-line summary and the 8 key numbers without scrolling. Tiles are 2 across on phone, 4 on tablet and 8 on desktop. The club name is a 38–46 px headline beside a drawing of the club head.
- Pairs of charts sit side by side from 760 px wide; below that they stack.
- Explanatory notes are one or two sentences, always under the visual, never above it.
- Tap targets are at least 40 px. Chips are 44 px tall on touch.

## Charts and drawings

- Gridlines are `--line` at 1 px; axis text is Geist Mono 10 px in `--ink3`.
- Data marks are off-white `#F2F5F3` at 55–70% opacity. The newest session or the median uses lime at 100%. Misses (non-solid strikes) are hollow.
- Target zones are a `--good` band at 10–14% opacity with a "Target" label.
- Heat maps run blue → green → yellow → red and are only used for strike location.
- Handedness: every drawing follows `TM_HAND`. For a left-hander, toe is on the left in face-on views, the golfer stands below the target line in top views, and right is the hook side.

## Components

- **Chip:** `--panel2` with a `--line` border; selected chips fill lime with `--accent-ink` text. Club chips show the club and a small shot count.
- **Tile:** label (muted, 11.5 px) / number (mono, 26 px) / one-line context (muted, 11.5 px). A 2 px left rule in `--good` or `--warn` only when the value has a target and is inside or outside it.
- **Trend row:** label · "old → new" in mono · a Better / Worse / Steady word in good / loss / muted.
- **Segmented toggle:** `--panel2` track with the selected segment on `--panel3`; lime only if it is the page's primary mode switch.
