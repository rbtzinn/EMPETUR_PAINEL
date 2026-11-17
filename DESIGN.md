---
name: Painel de Pagamentos EMPETUR
description: Public transparency panel for EMPETUR's artistic-event payments, painted like a market-stall price board.
colors:
  wall-navy: "#0B2341"
  deep-navy: "#071A30"
  paint-cyan: "#00AEEF"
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
    fontSize: "clamp(2.9rem, 8.4vw, 6.6rem)"
    fontWeight: 900
    lineHeight: 0.9
    letterSpacing: "-0.01em"
    fontVariation: "'wdth' 68"
  headline:
    fontFamily: "Archivo Variable, Archivo, Arial Narrow, sans-serif"
    fontSize: "clamp(2.6rem, 7vw, 5.5rem)"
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
    backgroundColor: "{colors.paint-cyan}"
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
  plaque-price:
    backgroundColor: "{colors.plate-white}"
    textColor: "{colors.wall-navy}"
    typography: "{typography.numeral}"
    rounded: "{rounded.plate}"
    padding: "24px 28px"
  nav-strip:
    backgroundColor: "{colors.wall-navy}"
    textColor: "{colors.on-wall-secondary}"
    rounded: "{rounded.none}"
    padding: "16px 40px"
---

# Design System: Painel de Pagamentos EMPETUR

## Overview

**Creative North Star: "Letreiro de Feira"**

The public home (`/`) is painted like the price board of a stall in the Mercado de São José or the Caruaru fair: a navy enamel wall, cyan paint, white plates. Headings are condensed, ultra-heavy capitals with a hand-painted cyan shade knocked off to the lower right; figures sit in fixed tabular slots; labels and values are joined by dotted leaders, the way a price board reads "item ..... preço". The page alternates between full-bleed navy walls (hero, film, internal control, footer) and white or pale-cyan grounds (board, glossary, contact), and the transitions between them are hard edges and painted rules, never gradients or floating cards.

Density is that of a working board: the lookup table carries the weight, rows are separated by dotted rules, and each row reads name, then value, with the empenho, contractor, municipality and date trail beneath. Real festival photographs of Pernambuco appear in hard rectangular frames, always with their photographer credit on a navy tag in a corner. Decoration comes from the signage vocabulary itself (shade, rule, leader, painted strip) and from the photographs; there is no glass, no glow, no gradient text, and no rounded card grid.

Motion is a painter at work: section titles are wiped on left to right as they enter, numbers count up into their slots, photographs ease in scale as the page scrolls, and one pinned "film" paints six festival towns across the wall before landing on the municipality count. Every one of these is gated behind `prefers-reduced-motion: no-preference`; without it the page is complete and static.

Scope boundary: this system governs the public home route `/` only. `/dashboard` and `/admin` still carry the earlier rounded, slate-grey look and have not been migrated.

**Key Characteristics:**
- Two inks plus ground: navy and cyan on white, with pale-cyan tints for wash; no decorative grey.
- Condensed 900-weight uppercase display with a painted cyan offset shade.
- Square plates (3px radius) and hard rectangular photo frames.
- Dotted leaders and dotted row rules; solid 2-3px painted rules for structure.
- Tabular, fixed-slot numerals; missing data is a painted dash (—).
- Scroll-linked, reduced-motion-gated painter motion.

## Colors

A two-ink signage palette: navy wall and cyan paint, white plates, with a few navy-derived text tones for reading comfort.

### Primary
- **Enamel Wall Navy** (`wall-navy`): the ground of the hero, film, internal-control block, footer, nav strip and board header; on white it is the ink for headings, body emphasis, table text, borders and rules. The EMPETUR brand navy.
- **Fair Paint Cyan** (`paint-cyan`): the paint. The letreiro shade, the second line of the hero title, primary buttons (navy text on cyan), the nav strip's bottom rule, the painted municipality strip, active filter borders, the active-column highlight, the film progress bar, focus outline, text selection and caret. The EMPETUR brand cyan.
- **Cyan Ink** (`cyan-ink`): cyan darkened for use as a line or text on white, where paint cyan is too light: contact icons, glossary hover text, focus rings on white contact and glossary controls, field hover border.

### Neutral
- **Plate White** (`plate-white`): page ground for the board, banner and about sections; the price plaque; input and field fill; text on navy.
- **Plate Tint** (`plate-tint`): pale cyan wash for the filter plate and the contact section ground.
- **Row Wash** (`row-wash`): hover fill for board rows and contact tiles.
- **Trail Slate** (`trail-slate`): secondary text on white: descriptions, the empenho/date trail, deadline notes. A blue-leaning slate, not a neutral grey.
- **On-Wall Body** (`on-wall-body`): long-form text and photo credits on navy.
- **On-Wall Secondary** (`on-wall-secondary`): secondary text, inactive nav links and breadcrumb on navy.
- **On-Wall Tertiary** (`on-wall-tertiary`): quietest text on navy and the resting glossary chevron.
- **Deep Navy** (`deep-navy`): backing fill behind photographs while they load.

### High-contrast mode
- **Contrast Ground** (`contrast-ground`) and **Contrast Ink** (`contrast-ink`): `body.contraste-negativo` repaints every surface black with yellow text and borders, removes the letreiro shade, hides decorative photographs, and turns cyan buttons into black with a yellow border (yellow fill on hover). Every new component must carry the `hc-*` hooks or a scoped `body.contraste-negativo` override.

### Named Rules
**The Two Inks Rule.** Navy and cyan are the only hues. Tints of cyan may wash a surface; no third accent, no neutral grey fills, no gradients.

**The Paint On Wall Rule.** Paint cyan carries navy text, never white. On white grounds, cyan as a line or text steps down to cyan ink.

## Typography

**Display Font:** Archivo Variable at condensed width (68%), weight 900 (fallback Arial Narrow)
**Body Font:** Archivo Variable at normal width (100%) (fallback Arial)
**Numeral face:** Archivo Variable at 72% width, weight 800, tabular lining figures

**Character:** One variable family carries the whole board: squeezed and heavy for the painted sign, relaxed and normal-width for reading. Self-hosted via `@fontsource-variable/archivo` (wdth axis).

### Hierarchy
- **Display** (900, condensed, uppercase, `clamp(2.9rem, 8.4vw, 6.6rem)`, 0.9): the hero H1 only. Its second line drops to 0.56em in paint cyan without a shade.
- **Headline** (900, condensed, uppercase, `clamp(2.6rem, 7vw, 5.5rem)`, 0.9): section H2s, always with the cyan shade and the pincel wipe. Some sections tune the vw slope (5.6-7vw) while keeping the 2.6rem floor. Signature scales exceed this in the film: place names to 9.5rem, the closing municipality count to 16rem.
- **Title** (900, condensed, uppercase, 2rem rising to 2.4rem, 0.9): step titles in the internal-control list, about cards, glossary terms (1.7-2rem), board header (1.875-2.25rem). No shade at this size.
- **Painted label** (900, condensed, uppercase, 1.25rem): button and link-button text, mobile menu links (1.5rem), footer column heads (1.5rem).
- **Numeral** (800, 72% width, tabular lining): the hero plaque figures (2.4rem to 3rem), board values (1.5rem desktop, 1.25rem mobile), record counter (1.5rem).
- **Body** (400, 16-18px, 1.625): descriptions, held to 44-60ch.
- **Label** (600, 13px, sentence case): table column heads and filter field labels.
- **Trail** (400-600, 12-13px): the empenho / document / deadline trail under each row, in trail slate with the empenho number in navy semibold tabular.

### Named Rules
**The Painted Shade Rule.** The letra sombreada (`text-shadow: 0.045em 0.045em 0` in paint cyan) belongs on display and headline sizes on navy or white grounds. It is the world's own device, not a box shadow; it is removed in high-contrast mode and never applied under title size.

**The Fixed Slot Rule.** Every money value and count is set in the numeral face with tabular lining figures, right-aligned in its column. Missing values render as a painted em dash (—), never blank and never zero.

**The Sentence Case Label Rule.** Small text is sentence case at normal width. Uppercase belongs to the painted condensed face only; there are no tracked uppercase micro-labels.

## Layout

Content sits in a centred container capped at 1400px, with side gutters of 16px (mobile), 24px (sm) and 40px (lg). Large screens use a 12-column grid with asymmetric splits: hero 7/5, banner 7/5, about 5/7, internal control 4/8, board heading 7/5. Section headings sit left-aligned beside or above their content; nothing is centred over a row of equal cards.

Vertical rhythm: walls and white sections are padded 80px rising to 112px (`section-md` to `section-lg`); the board and banner use 64px rising to 96px. The hero fills `min(100svh, 980px)` on large screens and clears the fixed nav strip with 112-128px top padding. Anchored sections carry a 120px scroll margin for the fixed header.

Mobile (below 768px): the board turns from a table into a stacked list of plates (name ..... value, trail beneath); the hero stacks photo under copy and the price plaque overlaps the photo's bottom edge by 56px instead of floating left; the search becomes input over button. The breakpoints in use are Tailwind's sm 640px, md 768px and lg 1024px.

## Elevation & Depth

The board is flat. Depth comes from overlap and paint, not from light: the price plaque is pinned over the photograph's edge, the credit tag and carousel controls sit flush in the photo's corners, and the letreiro shade gives headings their relief. There is exactly one box shadow in the system.

### Shadow Vocabulary
- **Pinned plaque** (`box-shadow: 0 18px 40px -18px rgba(0,0,0,0.6)`): only under the hero price plaque, where a white plate overlaps a photograph and needs to read as nailed on top.
- **Painted shade** (`text-shadow: 0.045em 0.045em 0 #00AEEF`): text relief for display and headline type (see Typography).

### Named Rules
**The Flat Board Rule.** Cards, tables, fields and buttons have no shadow. Separation is a 2px navy border, a dotted rule, or a change of ground.

## Shapes

Plates are almost square: 3px radius on buttons, inputs, filter fields, the price plaque, chips and the highlighted about card. Photograph frames, the board, the filter plate, the nav strip and the painted strip are square-cornered (0px). Joined controls (the hero input and its button) drop the radius on the shared edge.

Lines are part of the shape language: solid 2px navy borders frame the board and filter plate; solid 3px rules (navy on white, white on navy) head lists; the nav strip and footer carry a 3px cyan rule; dotted 2px rules separate rows and steps; dotted leaders (2px, 45% opacity, `currentColor`) join label to value. The painted strip separates municipality names with a small square rotated 45 degrees.

## Components

### Buttons
Painted, flat, uppercase in the condensed face.
- **Shape:** near-square plate (3px).
- **Paint (primary):** paint cyan fill, navy painted label; hover turns the plate white. Used for "Buscar pagamento", "Acessar dados", the about CTA and glossary download.
- **Board:** navy fill, white painted label; hover swaps to cyan fill with navy text. Used for the advanced-panel link.
- **Outline:** white fill, 2px navy border, navy 14px semibold sentence-case label with an icon; hover fills navy with white text. "Mostrar mais" uses the same outline in the painted label face.
- **Icon square:** 44px square, 2px white-25% border on navy; hover fills cyan with navy icon. Menu toggle, social links, carousel controls (flush, no border).
- **Focus:** double ring, legible on white and on the navy wall: 3px solid paint-cyan outline at 2px offset, wrapped by a 6px navy box-shadow halo.

### Chips
- **Style:** navy plate (3px), white 14px semibold text, 14px by 8px padding. Static fact tags in the banner, laid out with the colar stagger.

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
- **Nav strip:** fixed, flat navy bar with a 3px paint-cyan bottom rule; tightens its vertical padding after 20px of scroll. Links are 15px semibold in on-wall secondary with a 2px bottom border that shows white-40% on hover and paint cyan when the section is in view (`aria-current="location"`). The paint button "Acessar dados" closes the row.
- **Mobile menu:** a navy panel dropping from the strip with 3px cyan side and bottom borders; links in the 1.5rem painted label face, divided by white-10% hairlines, active link in cyan.
- **Breadcrumb:** 14px on-wall secondary with cyan slashes, current item white semibold.

### Price Plaque (signature)
A white plate pinned over the lower-left of the hero photograph. Each row is a label (15-16px medium navy), a dotted leader, and a numeral (2.4rem to 3rem) that counts up to its value; rows are separated by dotted navy-25% rules.

### Payment Board (signature)
A 2px navy frame with a navy header (painted title, subtitle, and a live `shown/total` counter in the numeral face). On desktop, a real table with sticky white header, a 2px navy rule under the heads, dotted row rules, row-wash hover, and the value right-aligned in the numeral face; every name, municipality and cycle is a button that toggles its filter, underlined in cyan on hover or focus. An active filter paints its column head cyan. On mobile, each row becomes a plate: name, dotted leader, value, then the trail.

### Painted Strip (signature)
A cyan band with 3px navy rules above and below, carrying the real municipality names in two lines of headline-size painted type: solid navy, and navy outline (2px stroke, transparent fill). Each line slides in opposite directions only while the page scrolls.

### Festival Film (signature)
A pinned, full-viewport navy section that wipes six festival photographs up the wall like a paint roller, names each town in huge painted type on a navy footer band, runs a cyan progress rule, and closes by wiping across to the municipality count in display scale with the full list of names. Under reduced motion it becomes a static 2-3 column mosaic with each town's name on a navy tag.

### Motion grammar
Declared with data attributes and driven by GSAP ScrollTrigger in `useLetreiroMotion`, all inside `prefers-reduced-motion: no-preference`:
- `data-pincel`: heading wipe, `clip-path` from `inset(-20% 100% -20% -20%)` to open, 1.1s `power3.out`, once on entry.
- `data-zoom`: image scale 1.18 to 1, scrubbed across the viewport.
- `data-colar`: children "pasted" up 24px with fade, 0.6s, 0.08s stagger, once.
- `data-contar`: number counts from 0 to its value, 1.6s `power2.out`, once.
- Hero scrub: photo scales to 1.22, plaque rises 90px, title sinks 70px to 35% opacity as the hero leaves.
- The H1 itself paints on at load with the CSS `pincelada` wipe (900ms `cubic-bezier(0.22, 1, 0.36, 1)`, second line delayed 220ms).
Content is always present in the DOM and visible before any animation runs.

## Do's and Don'ts

### Do:
- **Do** paint section headings in the condensed 900 uppercase face with the cyan shade, left-aligned, at `clamp(2.6rem, 7vw, 5.5rem)`.
- **Do** join every label to its value with a dotted leader and set the value in tabular numerals.
- **Do** show a painted em dash (—) where a figure is missing.
- **Do** frame photographs as hard rectangles and keep the photographer credit on a navy tag in a corner.
- **Do** keep plates at 3px radius and containers square, separated by 2px navy borders and dotted rules.
- **Do** put navy text on cyan paint, and step cyan down to cyan ink (`#0077B6`) for lines and text on white.
- **Do** gate every scroll or load animation behind `prefers-reduced-motion: no-preference` and keep content visible without it.
- **Do** give every new surface a `body.contraste-negativo` treatment (black ground, `#FFEA00` ink, shade removed).

### Don't:
- **Don't** use a floating glass navbar, centred headings over rows of equal rounded cards, or stats in a white box with a soft shadow.
- **Don't** add a third hue, neutral grey fills, gradients or gradient text.
- **Don't** put white text on paint cyan.
- **Don't** add box shadows beyond the single pinned-plaque shadow.
- **Don't** round containers or photographs, and don't use pill shapes.
- **Don't** set small text in tracked uppercase; uppercase is for the painted condensed face.
- **Don't** hide content until an animation reveals it.
