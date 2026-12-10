---
name: "Bastionkeep"
description: "16-bit dark-fantasy pixel-art tower defense UI system built on weathered stone surfaces, burnished gold actions, and crisp stepped pixel geometry."
---

## Overview

Bastionkeep is a dark-fantasy pixel-art tower defense interface inspired by classic 16-bit tactical strategy games. Every panel, button, and HUD bar feels carved from weathered slate stone and trimmed in burnished brass, keeping the battlefield map as the unmistakable focal point while giving commanders instant, high-contrast control over towers, waves, and upgrades.

## Colors

The palette pairs deep slate-stone neutrals with warm burnished gold for primary actions, crimson banner red for wave threats and combat, and arcane violet for mana and magical towers. Terrain accents (`moss-green` and `stone-path`) echo the battlefield map without competing with interactive HUD controls.

- **Primary (Burnished Gold):** Highlights active selections, build/upgrade actions, and treasury gold counters.
- **Secondary (Crimson Banner):** Signals incoming enemy waves, boss alerts, and castle health.
- **Tertiary (Arcane Violet):** Marks magic towers, mana reserves, and spell cooldowns.
- **Surfaces (Weathered Slate):** Stepped dark neutral tiers separate HUD frames, unit cards, and modal drawers without pure `#000000` halation.

```yaml
colors:
  primary: "#FFBA56"
  on-primary: "#452B00"
  primary-container: "#E09F3E"
  on-primary-container: "#291800"
  secondary: "#F85C49"
  on-secondary: "#2B0000"
  secondary-container: "#900E07"
  on-secondary-container: "#FFDAD4"
  tertiary: "#DBB9FF"
  on-tertiary: "#2B0053"
  tertiary-container: "#5E2B95"
  on-tertiary-container: "#F9EDFF"
  error: "#FFB4AB"
  on-error: "#690005"
  error-container: "#93000A"
  on-error-container: "#FFDAD6"
  success: "#8CD17D"
  on-success: "#0F290A"
  warning: "#FEB956"
  on-warning: "#452B00"
  moss-green: "#4B5E3C"
  stone-path: "#7A7668"
  parchment: "#F2E0CC"
  background: "#141219"
  on-background: "#E6E0EA"
  surface: "#141219"
  surface-dim: "#0F0D14"
  surface-bright: "#3B3840"
  surface-container-lowest: "#0F0D14"
  surface-container-low: "#1C1A21"
  surface-container: "#211F26"
  surface-container-high: "#2B2930"
  surface-container-highest: "#36343B"
  on-surface: "#E6E0EA"
  surface-variant: "#392F21"
  on-surface-variant: "#D5C4B1"
  outline: "#9E8E7D"
  outline-variant: "#514536"
```

## Typography

A three-role pixel-forward type hierarchy balances 16-bit arcade character with tactical readability. **Silkscreen** drives display titles and sharp HUD headers; **Pixelify Sans** handles readable card descriptions, tower lore, and controls; **Spline Sans Mono** anchors tabular wave timers, DPS stats, and gold costs.

```yaml
typography:
  display-lg:
    fontFamily: "Silkscreen"
    fontSize: 48px
    fontWeight: 700
    lineHeight: 54px
    letterSpacing: 1px
  display-lg-mobile:
    fontFamily: "Silkscreen"
    fontSize: 32px
    fontWeight: 700
    lineHeight: 38px
    letterSpacing: 0.5px
  headline-lg:
    fontFamily: "Silkscreen"
    fontSize: 28px
    fontWeight: 700
    lineHeight: 34px
    letterSpacing: 0.5px
  headline-md:
    fontFamily: "Silkscreen"
    fontSize: 20px
    fontWeight: 700
    lineHeight: 26px
    letterSpacing: 0.25px
  title-md:
    fontFamily: "Pixelify Sans"
    fontSize: 18px
    fontWeight: 600
    lineHeight: 24px
    letterSpacing: 0px
  body-md:
    fontFamily: "Pixelify Sans"
    fontSize: 15px
    fontWeight: 400
    lineHeight: 22px
    letterSpacing: 0px
  label-lg:
    fontFamily: "Silkscreen"
    fontSize: 13px
    fontWeight: 700
    lineHeight: 18px
    letterSpacing: 0.5px
  label-sm:
    fontFamily: "Silkscreen"
    fontSize: 11px
    fontWeight: 400
    lineHeight: 16px
    letterSpacing: 0.5px
  mono-md:
    fontFamily: "Spline Sans Mono"
    fontSize: 14px
    fontWeight: 600
    lineHeight: 20px
    letterSpacing: 0px
```

## Layout & Spacing

Desktop screens target a `1280px` landscape viewport framed around a full-bleed tactical canvas or a 12-column grid with `16px` gutters and `24px` outer margins. HUD bars dock cleanly to the top and bottom edges so the central battlefield remains unobstructed. A strict `4px` pixel grid governs all padding and gaps.

```yaml
spacing:
  gutter-xs: 4px
  gutter-sm: 8px
  gutter-md: 16px
  gutter-lg: 24px
  gutter-xl: 32px
  section: 48px
  page-margin: 24px
```

## Elevation & Depth

Bastionkeep uses crisp 2px dark outlines (`outline-variant` or `surface-container-lowest`) paired with stepped tonal contrast and hard pixel drop-shadows (`0 4px 0 #0F0D14`) rather than soft Gaussian blurs or glassmorphism. Never use `backdrop-blur`. Interactive buttons convey depth through a 2px bottom lip that compresses on press.

## Shapes

All UI containers, buttons, badges, and slots use sharp or near-sharp pixel corners (`0px` to `4px`) to stay faithful to 16-bit sprite geometry. Circular pills are reserved strictly for tower range indicators on the map.

```yaml
rounded:
  none: 0px
  sm: 2px
  DEFAULT: 2px
  md: 4px
  lg: 4px
  xl: 6px
  full: 9999px
```

## Motion & Micro-interaction

Interactions snap immediately in stepped mechanical rhythms—no floaty springs or decorative loops. Hover states brighten borders in `80ms`; drawers and inspection panels enter in `160ms`.

```yaml
motion:
  state-change:
    duration: 80ms
    delay: 0ms
    timingFunction: steps(2, end)
  surface-enter:
    duration: 160ms
    delay: 0ms
    timingFunction: cubic-bezier(0.2, 0, 0, 1)
  surface-exit:
    duration: 120ms
    delay: 0ms
    timingFunction: cubic-bezier(0.3, 0, 1, 1)
```

## Voice & Content Strategy

- **Tone:** Tactical, terse, and medieval-authentic ("Send Wave 4", "Upgrade Ballista", "120 Gold")—never modern SaaS buzzwords.
- **Capitalisation:** Title Case for screen headers, tower names, and primary buttons; uppercase `label-sm` sparingly for status tags like `BOSS` or `LVL 3`.
- **Numbers:** Always use `tabular-nums` for gold, HP, wave counters, DPS, and range metrics.

## Components

Component implementations live as individual HTML sticker sheet files in
`components/`. Each file contains the canonical, styled HTML components with
`<!-- COMPONENT: name -->` comment markers. Read each file before use.

- **Badge** → `@components/badge.html` — `badge-numeric`, `badge-dot`
- **Button** → `@components/button.html` — `button-primary`, `button-icon`, `button-with-icon`
- **Card** → `@components/card.html` — `card-elevated`, `card-action`, `card-interactive`, `card-interactive-2`
- **Tabs** → `@components/tabs.html` — `tabs-horizontal`, `tabs-with-icon`
- **Typography** → `@components/typography.html` — `typography-display`, `typography-body`, `typography-label`
