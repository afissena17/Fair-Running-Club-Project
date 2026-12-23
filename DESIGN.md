# DESIGN.md: Fair Running Club Management System

Design direction for the public website and Coach/Member web application of **Fair Running Club Padang (`@fairrunning`)**.

> Note: This document governs the **web application UI only**. Academic Word/PDF reports (`LAPORAN/`) remain strict pure black-and-white Politeknik Negeri Padang (TI PNP) format.

## Design Read

Reading this as: **Running-club public showcase and full-stack Coach/Member training platform** for prospective runners, recreational runners, competitive athletes, and coaches in Kota Padang, in a **modern editorial athletic track-and-field** style.

## Liveliness Dials

- **Public Landing (`/`) & Auth (`/login`, `/register`):** `ENERGY 3 / RHYTHM 3 / MOTION 2`
- **Coach & Member Operational App (`/coach/*`, `/member/*`, `/notifications`):** `ENERGY 2 / RHYTHM 2 / MOTION 1`

## Color Palette (R-29: 2 core colors + 1 accent + neutrals)

| Role | Token | Hex | Contrast & Usage |
| :--- | :--- | :--- | :--- |
| Core Dark (Track Asphalt) | `--track-dark` | `#111315` | Hero canvas, sidebar navigation, dark feature card, primary ink on light (`>17:1` on `#F6F5F1`). |
| Core Dark Surface | `--track-panel` | `#1B1E23` | Elevated dark rows/panels, secondary surface inside asphalt sections (`border #2B3038`). |
| Core Light (Warm Track Chalk) | `--bg-canvas` | `#F6F5F1` | Warm off-white page/app canvas to avoid sterile stark-white default. |
| Surface White | `--surface` | `#FFFFFF` | Cards, forms, data tables on warm chalk canvas (`border #E4E1D8`). |
| Muted Ink | `--ink-muted` | `#525860` | Secondary body text and metadata (`>6.5:1` on `#FFFFFF` and `#F6F5F1`). |
| Deliberate Accent (Track Crimson-Orange) | `--accent` | `#C83812` | Primary CTAs (`#FFFFFF` text = `5.04:1` WCAG AA), active sidebar bar, key track-lane divider, Atlet badge. Hover `#A92D0D`. |
| Accent Soft Tint | `--accent-soft` | `#FDF1ED` | Highlighted state background paired with `#9A280A` ink (`>6.1:1`). |

Semantic operational status colors (used strictly for real data states only):
- Approved / Completed / Active / Connected: `#15803D` text on `#ECFDF5` (`border #BBF7D0`)
- Pending / Paused / Simulation Warning: `#92400E` text on `#FFFBEB` (`border #FCD34D`)
- Rejected / Flagged / Error / Inactive: `#B91C1C` text on `#FEF2F2` (`border #FECACA`)

## Typography (R-06)

- **Display & Tabular Metrics:** `Barlow Condensed` (weights `600`, `700`, `800`) via `next/font/google` (`--font-display`). Reason: condensed grotesque evokes race bibs, track scoreboards, and club jerseys without resorting to generic tech fonts.
- **Body & UI Controls:** `Plus Jakarta Sans` (weights `400`, `500`, `600`, `700`) via `next/font/google` (`--font-sans`). Reason: clean geometric humanism engineered for Indonesian prose and dense operational forms.
- **Numeric Rhythm:** All KPI counters, dates, distances, paces, and step numbers use `tabular-nums`.

## Radii & Elevation (R-11, R-12)

- Buttons, inputs, selects: `rounded-md` (`6px`) — crisp athletic precision, never uniform pill shapes.
- Panels, cards, tables: `rounded-xl` (`12px`) — clean structural containers without floating shadow soup.
- Status badges & category tags: `rounded` (`4px`) — crisp jersey/bib tag aesthetic.
- Shadows: flat hairline borders by default (`1px solid #E4E1D8` / `#2B3038`); shadow reserved only for elevated drawers or focal cards where depth separates layers.

## Identity Motif & Structural Composition (R-05, R-07, R-14, R-31)

- **Track-Lane Accent:** Diagonal slash in the **FRC** geometric mark, 4-lane SVG track geometry on the dark hero (`aria-hidden="true"`), and crisp horizontal crimson-orange lane bars separating key sections.
- **Numbered Athletic Ledger:** `01`, `02`, `03`, `04` in bold condensed display numerals for achievements and the 4-leg onboarding relay timeline.
- **One-Line Reasons (R-31):**
  - *Color:* Track Asphalt + Warm Chalk + Track Crimson-Orange echoes running tracks and club kits while meeting WCAG AA >= 4.5:1.
  - *Layout:* Landing page alternates dark split hero, asymmetric editorial club story, flagship spotlight + numbered ledger, contrasting 2-track membership cards, and horizontal relay timeline (`RHYTHM 3`) instead of copy-paste 3-column card grids.
  - *Typography:* `Barlow Condensed` gives athletic energy to headlines and race metrics; `Plus Jakarta Sans` keeps long Indonesian forms readable.
  - *Spacing:* Generous structural padding (`py-16` to `py-24`) on public sections; compact dense spacing on Coach/Member operational tables.
  - *Cards:* Used only to separate distinct interactive units (`Jalur Runners`, `Jalur Atlet`, operational KPIs, form blocks) without nested box-in-box stacks.
  - *Icons:* Functional navigation and status icons kept minimal and relevant; zero decorative sparkle/orb/AI icons.
  - *Motion:* Subtle hover/focus transitions and `prefers-reduced-motion: reduce` respect (`MOTION 2` landing, `MOTION 1` app). No infinite pulsing or bouncing animations.
  - *Copywriting:* Plain Bahasa Indonesia, zero em dashes (`R-02`), zero buzzwords (`R-16`), verified facts only (`R-17`, `R-36`, `R-38`).
