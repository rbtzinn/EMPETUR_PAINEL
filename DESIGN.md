---
name: Painel de Pagamentos EMPETUR
description: Public transparency panel for EMPETUR's artistic-event payments, built around the frevo umbrella.
colors:
  wall-navy: "#0B2341"
  deep-navy: "#071A30"
  paint-cyan: "#00AEEF"
  sun-yellow: "#FFC20E"
  cyan-ink: "#0077B6"
  plate-white: "#FFFFFF"
  plate-tint: "#F1F9FD"
  row-wash: "#E6F7FD"
  trail-slate: "#42536B"
  on-wall-body: "#E6F1F8"
  on-wall-secondary: "#D6E8F4"
  on-wall-tertiary: "#B9D8EC"
  contrast-ground: "#000000"
  contrast-ink: "#FFEA00"
typography:
  display:
    fontFamily: "Archivo Variable, Archivo, Arial Narrow, sans-serif"
    fontSize: "clamp(4.4rem, min(10.4vw, 16.8vh), 11.5rem)"
    fontWeight: 900
    lineHeight: 0.9
    letterSpacing: "-0.01em"
    fontVariation: "'wdth' 68"
  headline:
    fontFamily: "Archivo Variable, Archivo, Arial Narrow, sans-serif"
    fontSize: "clamp(6rem, 9.6vw, 10.5rem)"
    fontWeight: 900
    lineHeight: 0.9
    letterSpacing: "-0.01em"
    fontVariation: "'wdth' 68"
  title:
    fontFamily: "Archivo Variable, Archivo, Arial Narrow, sans-serif"
    fontSize: "2.4rem"
    fontWeight: 900
    lineHeight: 0.9
    letterSpacing: "-0.01em"
    fontVariation: "'wdth' 68"
  label-painted:
    fontFamily: "Archivo Variable, Archivo, Arial Narrow, sans-serif"
    fontSize: "1.25rem"
    fontWeight: 900
    lineHeight: 0.9
    letterSpacing: "-0.01em"
    fontVariation: "'wdth' 68"
  numeral:
    fontFamily: "Archivo Variable, Archivo, Arial Narrow, sans-serif"
    fontSize: "3rem"
    fontWeight: 800
    lineHeight: 1
    letterSpacing: "-0.01em"
    fontFeature: "'tnum' 1, 'lnum' 1"
    fontVariation: "'wdth' 72"
  body:
    fontFamily: "Archivo Variable, Archivo, Arial, sans-serif"
    fontSize: "1rem"
    fontWeight: 400
    lineHeight: 1.625
    fontVariation: "'wdth' 100"
  label:
    fontFamily: "Archivo Variable, Archivo, Arial, sans-serif"
    fontSize: "13px"
    fontWeight: 600
    lineHeight: 1.3
  trail:
    fontFamily: "Archivo Variable, Archivo, Arial, sans-serif"
    fontSize: "12px"
    fontWeight: 400
    lineHeight: 1.5
rounded:
  none: "0px"
  plate: "3px"
spacing:
  gutter-sm: "16px"
  gutter-md: "24px"
  gutter-lg: "40px"
  section-sm: "64px"
  section-md: "80px"
  section-lg: "112px"
components:
  button-paint:
    backgroundColor: "{colors.sun-yellow}"
    textColor: "{colors.wall-navy}"
    typography: "{typography.label-painted}"
    rounded: "{rounded.plate}"
    padding: "12px 20px"
  button-paint-hover:
    backgroundColor: "{colors.plate-white}"
    textColor: "{colors.wall-navy}"
  button-board:
    backgroundColor: "{colors.wall-navy}"
    textColor: "{colors.plate-white}"
    typography: "{typography.label-painted}"
    rounded: "{rounded.plate}"
    padding: "0 24px"
    height: "44px"
  button-board-hover:
    backgroundColor: "{colors.paint-cyan}"
    textColor: "{colors.wall-navy}"
  button-outline:
    backgroundColor: "{colors.plate-white}"
    textColor: "{colors.wall-navy}"
    rounded: "{rounded.plate}"
    padding: "0 20px"
    height: "44px"
  button-outline-hover:
    backgroundColor: "{colors.wall-navy}"
    textColor: "{colors.plate-white}"
  input-search:
    backgroundColor: "{colors.plate-white}"
    textColor: "{colors.wall-navy}"
    typography: "{typography.body}"
    rounded: "{rounded.plate}"
    height: "56px"
  field-placa:
    backgroundColor: "{colors.plate-white}"
    textColor: "{colors.wall-navy}"
    rounded: "{rounded.plate}"
    padding: "14px 56px 14px 48px"
  nav-strip:
    backgroundColor: "{colors.wall-navy}"
    textColor: "{colors.on-wall-secondary}"
    rounded: "{rounded.none}"
    padding: "16px 40px"
---

# Design System: Painel de Pagamentos EMPETUR

## Overview

**Creative North Star: "Sombrinha de Frevo"**

The public home (`/`) is cinematic: dark stage, one realistic object, full-screen festival photographs and few words per screen. A frevo umbrella (three.js, satin in royal blue, cyan and white, golden ruffle) opens and spins beside the title. On scroll it turns to face the camera and opens from the inside: a window with its own outline reveals a Recife street party, which fills the screen and receives the three real totals. The route follows, one full-screen photograph per stop, with the map drawing the way.

The lookup table still carries the working weight of the page and keeps its board look: 2px navy frame, dotted rules, tabular values.

Motion is scroll-linked and lives in two pinned scenes (opening and route). All of it is gated behind `prefers-reduced-motion: no-preference`; without it, or without WebGL, the page is complete and static.

Scope boundary: this system governs `/` only. `/dashboard` and `/admin` have not been migrated. Shared styles live in `global.css`; home-only styles live in `landing.css`, `abertura.css` and `rotaMapa.css`.

## Colors

A two-ink signage palette: navy wall and cyan paint, white plates, with a few navy-derived text tones for reading comfort.

### Primary
- **Enamel Wall Navy** (`wall-navy`): the ground of the opening, festivals, about section, footer, nav strip and board header; on white it is the ink for headings, body emphasis, table text, borders and rules. The EMPETUR brand navy.
- **Sun Yellow** (`sun-yellow`): the accent, only in details: buttons, the umbrella's ruffle, the route line, small marks. Never a full screen or a large block, never text on white.
- **Fair Paint Cyan** (`paint-cyan`): the supporting blue. The current municipality on the map, the closing umbrella, the language switch, active filter and column highlights, focus outline. The EMPETUR brand cyan.
- **Cyan Ink** (`cyan-ink`): cyan darkened for use as a line or text on white, where paint cyan is too light: contact icons, glossary hover text, focus rings on white contact and glossary controls, field hover border.

### Neutral
- **Plate White** (`plate-white`): page ground for the lookup, internal control and glossary; input and field fill; text on navy.
- **Plate Tint** (`plate-tint`): pale cyan wash for the filter plate and the contact section ground.
- **Row Wash** (`row-wash`): hover fill for board rows and contact tiles.
- **Trail Slate** (`trail-slate`): secondary text on white: descriptions, the empenho/date trail, deadline notes. A blue-leaning slate, not a neutral grey.
- **On-Wall Body** (`on-wall-body`): long-form text and photo credits on navy.
- **On-Wall Secondary** (`on-wall-secondary`): secondary text, inactive nav links and breadcrumb on navy.
- **On-Wall Tertiary** (`on-wall-tertiary`): quietest text on navy and the resting glossary chevron.
- **Deep Navy** (`deep-navy`): backing fill behind photographs while they load.

### High-contrast mode
- **Contrast Ground** (`contrast-ground`) and **Contrast Ink** (`contrast-ink`): `body.contraste-negativo` repaints every surface black with yellow text and borders, hides decorative photographs, and turns cyan buttons into black with a yellow border (yellow fill on hover). Every new component must carry the `hc-*` hooks or a scoped `body.contraste-negativo` override.

### Named Rules
**The Sun Rule.** Navy and white carry the page, cyan supports, and sun yellow is the single accent. Yellow is never text or a thin line on white. No fourth hue and no neutral grey fills. Gradients only as a scrim under text on photographs and as the stage light behind the umbrella.

**The Paint On Wall Rule.** Paint cyan carries navy text, never white. On white grounds, cyan as a line or text steps down to cyan ink.

## Typography

**Display Font:** Archivo Variable at condensed width (68%), weight 900 (fallback Arial Narrow)
**Body Font:** Archivo Variable at normal width (100%) (fallback Arial)
**Numeral face:** Archivo Variable at 72% width, weight 800, tabular lining figures

**Character:** One variable family carries the whole board: squeezed and heavy for the painted sign, relaxed and normal-width for reading. Self-hosted via `@fontsource-variable/archivo` (wdth axis).

### Hierarchy
- **Display** (900, condensed, uppercase, up to 11.5rem, 0.86): the H1 only, bounded by viewport height so the search stays on the first screen.
- **Headline** (900, condensed, uppercase, 3.2rem to 10.5rem, 0.86): section H2s (`.l-titulo`).
- **Title** (900, condensed, uppercase, 2rem rising to 2.4rem, 0.9): step titles in the internal-control list, about cards, glossary terms (1.7-2rem), board header (1.875-2.25rem).
- **Painted label** (900, condensed, uppercase, 1.25rem): button and link-button text, mobile menu links (1.5rem), footer column heads (1.5rem).
- **Numeral** (800, 72% width, tabular lining): board values (1.5rem desktop, 1.25rem mobile), record counter (1.5rem).
- **Body** (400, 16-18px, 1.625): descriptions, held to 44-60ch.
- **Label** (600, 13px, sentence case): table column heads and filter field labels.
- **Trail** (400-600, 12-13px): the empenho / document / deadline trail under each row, in trail slate with the empenho number in navy semibold tabular.

### Named Rules
**The Flat Letter Rule.** Display type is flat. Size and width do the work; the old cyan offset shade is gone from the home.

**The Fixed Slot Rule.** Every money value and count is set in the numeral face with tabular lining figures, right-aligned in its column. Missing values render as a painted em dash (—), never blank and never zero.

**The Sentence Case Label Rule.** Small text is sentence case at normal width. Uppercase belongs to the painted condensed face only; there are no tracked uppercase micro-labels.

## Layout

Content sits in a container capped at 1480px (`.l-caixa`) with gutters of 20px, rising to 48px from 900px. Sections (`.l-secao`) are padded 88px, rising to 152px. Headings are left-aligned, usually with their description at the lower right. Unequal splits (7/5, 5/7) replace rows of equal cards.

Order: opening, route, lookup, municipality strip and festivals, internal control, about, glossary, contact, footer. 900px is the home's main breakpoint; the lookup keeps Tailwind's md and lg.

## Elevation & Depth

Flat. The only volume is the umbrella's own shading. Cards, tables, fields and buttons have no shadow; separation is a change of ground, a 2px navy border or a dotted rule.

## Shapes

Plates are almost square: 3px radius on buttons, inputs, filter fields, and the highlighted about card. Photograph frames, the board, the filter plate and the nav strip are square-cornered (0px). Joined controls (the hero input and its button) drop the radius on the shared edge.

Lines are part of the shape language: solid 2px navy borders frame the board and filter plate; solid 3px rules (navy on white, white on navy) head lists; dotted 2px rules separate rows and steps; dotted leaders (2px, 45% opacity, `currentColor`) join label to value.

## Components

### Buttons
Painted, flat, uppercase in the condensed face.
- **Shape:** near-square plate (3px).
- **Paint (primary):** sun yellow fill, navy painted label; hover turns the plate white. Used for "Buscar pagamento", "Acessar dados", the about CTA and glossary download.
- **Board:** navy fill, white painted label; hover swaps to cyan fill with navy text. Used for the advanced-panel link.
- **Outline:** white fill, 2px navy border, navy 14px semibold sentence-case label with an icon; hover fills navy with white text. "Mostrar mais" uses the same outline in the painted label face.
- **Icon square:** 44px square, 2px white-25% border on navy; hover fills cyan with navy icon. Menu toggle, social links, carousel controls (flush, no border).
- **Focus:** double ring, legible on white and on the navy wall: 3px solid paint-cyan outline at 2px offset, wrapped by a 6px navy box-shadow halo.

### Cards / Containers
- **Corner Style:** square (0px) for boards and plates of content; 3px only for the single highlighted about card and the glossary download banner.
- **Background:** white or plate tint on white sections; navy for highlight blocks.
- **Shadow Strategy:** none (Flat Board Rule).
- **Border:** 2px navy.
- **Internal Padding:** 20px rising to 28px.

### Inputs / Fields
- **Hero search:** 56px tall white plate with a 2px white border, navy text, leading search icon, joined flush to the paint button.
- **Filter field (placa):** white plate, 3px radius, 2px navy border, 13px semibold navy label above; hover border cyan ink; open or active border paint cyan. No glow ring, no active dot.
- **Placeholder:** slate `#5B6B80` at full opacity (filter fields use `#4E5F77`); caret in paint cyan.

### Navigation
- **Nav strip:** fixed, flat navy bar; tightens its vertical padding after 20px of scroll. Links are 15px semibold in on-wall secondary with a 2px bottom border that shows white-40% on hover and sun yellow when the section is in view (`aria-current="location"`). The paint button "Acessar dados" closes the row.
- **Mobile menu:** a navy panel dropping from the strip; links in the 1.5rem painted label face, divided by white-10% hairlines, active link in yellow.
- **Breadcrumb:** 14px on-wall secondary with yellow slashes, current item white semibold.

### Umbrella (signature)
`sombrinha/motor.js` builds it in three.js and draws only on demand. It is imported after the title is on screen. State is a plain object (`aberta, giro, incX, incY, x, y, raio`) that GSAP animates in `Abertura.jsx`; moving the pointer spins it. The reveal window is a `clip-path: path()` with the same outline and rotation. `public/images/sombrinha.webp` (no-WebGL fallback) and `sombrinha-frente.webp` (closing horizon above the footer) are renders of the same model.

### Route
A pinned scene with one full-screen photograph per stop, the municipality in huge capitals, its paid value and number of presentations, and the state map with the route drawn in yellow. Without motion, the map and all cards show in normal flow.

### Payment Board (signature)
A 2px navy frame with a navy header (painted title, subtitle, and a live `shown/total` counter in the numeral face). On desktop, a real table with sticky white header, a 2px navy rule under the heads, dotted row rules, row-wash hover, and the value right-aligned in the numeral face; every name, municipality and cycle is a button that toggles its filter, underlined in cyan on hover or focus. An active filter paints its column head cyan. On mobile, each row becomes a plate: name, dotted leader, value, then the trail.

### Municipality strip
Two lines of real municipality names on navy, one solid and one outlined, sliding in opposite directions only while the page scrolls.

### Festivals
Six tall photographs side by side. Scrolling opens one at a time; hover, focus or click picks another. Name and credit sit on a navy plate. On phones it is a horizontal snap row with every name and credit visible.

### Motion grammar
Scenes use GSAP ScrollTrigger inside `gsap.matchMedia` with `prefers-reduced-motion: no-preference`. `useLandingMotion` holds the one shared helper, `data-girar` (degrees turned while crossing the viewport). Section titles (`.l-titulo`) rise from behind a line once.

## Do's and Don'ts

### Do:
- **Do** paint section headings in the condensed 900 uppercase face flat and left-aligned, with `.l-titulo`.
- **Do** join every label to its value with a dotted leader and set the value in tabular numerals.
- **Do** show a painted em dash (—) where a figure is missing.
- **Do** frame photographs as hard rectangles and keep the photographer credit on a navy tag in a corner.
- **Do** keep plates at 3px radius and containers square, separated by 2px navy borders and dotted rules.
- **Do** put navy text on yellow and on cyan, and step cyan down to cyan ink (`#0077B6`) for lines and text on white.
- **Do** gate every scroll or load animation behind `prefers-reduced-motion: no-preference` and keep content visible without it.
- **Do** give every new surface a `body.contraste-negativo` treatment (black ground, `#FFEA00` ink).

### Don't:
- **Don't** use a floating glass navbar, centred headings over rows of equal rounded cards, or stats in a white box with a soft shadow.
- **Don't** use yellow as text on white, add a fourth hue, neutral grey fills, gradients or gradient text.
- **Don't** put white text on paint cyan.
- **Don't** add box shadows on the home.
- **Don't** round containers or photographs, and don't use pill shapes.
- **Don't** set small text in tracked uppercase; uppercase is for the painted condensed face.
- **Don't** hide content until an animation reveals it.
