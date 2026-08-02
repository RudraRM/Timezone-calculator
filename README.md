# Chrono — Unit & Timezone Converter

A dark, glassmorphic dashboard that converts units and cross-references meeting
times across timezones. Everything runs client-side: no API keys, no network
calls, no bundled tzdata — timezone maths comes straight off the browser's own
`Intl` database.

## Stack

| Concern    | Choice                                    |
| ---------- | ----------------------------------------- |
| Framework  | React 18 + Vite, TypeScript (strict)      |
| Styling    | Tailwind CSS 3                            |
| Animation  | Framer Motion                             |
| Typography | Space Grotesk (Google Fonts)              |
| Logic      | Native JS + `Intl.supportedValuesOf`      |

## Getting started

```bash
npm install
npm run dev      # http://localhost:5173
npm run build    # typecheck + production bundle into dist/
npm run preview  # serve the production build
```

## File structure

```
index.html                 Font preconnect + Space Grotesk, root mount
tailwind.config.js         Theme: ink/accent palette, Space Grotesk, drift keyframes
src/
  main.tsx                 React entry
  App.tsx                  Shell, ambient background glow, tab panels
  index.css                Tailwind layers, .glass surfaces, range-input styling
  lib/
    units.ts               Category/unit tables, linear + affine conversion, formatting
    time.ts                Intl timezone reads, offset solving, band classification
    storage.ts             usePersistentState — useState mirrored into localStorage
    motion.ts              Shared Framer Motion variants (stagger, fadeUp, cardPop)
  components/
    Tabs.tsx               ARIA tablist with a layoutId sliding underline
    UnitConverter.tsx      Categories, amount input, unit pickers, swap, result
    TimezoneCalculator.tsx Home/target zones, slider, overlap summary, card grid
    TimezoneSelect.tsx     Searchable, keyboard-navigable ARIA combobox
    TimeSlider.tsx         00:00 – 23:55 reference-time slider
    ZoneCard.tsx           Per-zone clock, band chip, day strip, hourly breakdown
    ChainShowcase.tsx      Multi-chain denomination showcase grid
```

## Unit conversion

Weight (kg, g, lbs, oz), length (m, km, cm, ft, in, miles) and temperature
(°C, °F, K). Linear categories convert through a base unit with a single
factor; temperature is affine, so those units carry explicit `toBase` /
`fromBase` functions instead. Results update as you type, and **Swap** inverts
source and target with a half-turn flip on the button.

## Timezone calculator

- Zones come from `Intl.supportedValuesOf('timeZone')`, with a static fallback
  list for engines that lack it.
- The **home timezone** and each **target timezone** are picked through a
  searchable combobox — matches on city, region, IANA id, and GMT offset.
  Renamed zones carry an alias (search "Kolkata", find `Asia/Calcutta`), since
  engines disagree on which spelling they report.
- The **time slider** moves a reference wall-clock time in the home zone across
  a full day in five-minute steps; every target card re-reads instantly.
- Each card shows the local clock, the date, a day-rollover badge (`Next day` /
  `Prev day`), the UTC offset, and a band indicator: **working hours**
  (09:00–17:00), **awake** (07:00–22:00) or **night**. A 24-segment strip
  summarises the whole day, and the hourly breakdown expands in place.
- The card swap button promotes a target to home, keeping the same absolute
  instant so the comparison never jumps.

Resolving a wall-clock time back to an absolute instant is the subtle part: the
UTC offset depends on the instant being solved for. `instantFromZonedTime`
guesses with UTC, corrects using the offset in effect there, then re-checks —
two passes settle every zone, DST transitions included.

## Persistence

Active tab, unit category, per-category unit pair, amount, home zone, target
zones, reference time and clock format are mirrored into `localStorage` under
the `chrono:` prefix. Storage failures (private mode, quota) degrade to
in-memory state rather than throwing.

## Accessibility

- Tabs implement the ARIA tablist pattern with arrow-key navigation and roving
  `tabindex`.
- The zone picker follows the ARIA combobox pattern: focus stays in the input
  while `aria-activedescendant` tracks the highlighted option. Arrow keys,
  Home/End, Enter, Escape and Tab all behave as expected.
- Every icon-only control has an `aria-label`; results and the overlap summary
  are `aria-live` regions; the expand toggle exposes `aria-expanded` /
  `aria-controls`.
- Focus rings are visible on every custom surface, and all motion respects
  `prefers-reduced-motion`.
