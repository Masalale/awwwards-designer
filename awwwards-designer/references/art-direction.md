# Art Direction: The Awwwards Taste Engine

An Awwwards juror decides in **3 seconds** whether a site belongs in SOTD territory or the reject pile. That decision is 80% art direction: composition, type scale, negative space, tonal restraint, and point of view.

---

## 1. The 6 Award-Winning Archetypes

Choose **ONE primary archetype** driven by the brand metaphor (optionally tempered with *Japanese Ma* negative space). Never mash three archetypes together.

| Archetype | Reference Studios | Visual DNA | Best For |
|---|---|---|---|
| **1. Cinematic Spatial Showcase** | Active Theory, Lusion, Immersive Garden | Full-bleed WebGL/3D canvas stage; floating ultra-clean editorial HUD (corners pinned: brand top-left, index/sound top-right, scroll prompt bottom); scroll-scrubbed camera acts | Flagship products, spirits/luxury, AI labs, film/music, creative tech |
| **2. Kinetic Swiss Editorial** | Locomotive, Bürocratik, OFF+BRAND | Oversized display type *is* the layout (6×–12× body size); razor-thin `1px` architectural grid rules; velocity-skewed media; hover-image index tables (`01 / Project / Year / ↗`) | Design studios, architecture, agencies, portfolios, publications |
| **3. Japanese "Ma" Luxury Craft** | Utsubo, Monogrid, Shuya | Radical negative space (50–70% empty ground); one sculptural object or photograph owns the viewport; whisper-slow weighted pacing; high-contrast serif + hairline mono metadata | Luxury goods, hospitality, fragrance, ceramics, wellness, watchmaking |
| **4. Neo-Brutalist Telemetry** | Basement, Studio Freight, Obys | Exposed structural grid lines, raw high-contrast color collisions (concrete + acid/vermilion), live technical coordinates/timestamps/index tags `[ 04.12 ]`, intentional anti-grid offsets on a strict math rule | Fashion streetwear, developer tools, music festivals, cultural institutions |
| **5. Tactile Archival Lookbook** | The First The Last, Uncommon | Asymmetric museum/editorial spreads; overlapping caption planes; full-bleed photography with DOM-synced WebGL liquid/velocity shaders; sticky index rail + scrolling plates | Fashion houses, real estate/residences, photographers, culinary |
| **6. Interactive Spatial Toy** | Bruno Simon, Resn, Patrick Heng | Immediate playful physicality on load (draggable/throwable physics cards, interactive 3D artifact responding to cursor/tilt, tactile sound feedback) paired with razor-sharp minimal UI | Creative portfolios, games, events, bold consumer brands |

---

## 2. Typography That Wins (Kill the AI-Slop Fonts)

### Hard Banlist (Unless User-Supplied)
`Inter`, `Roboto`, `Open Sans`, `Lato`, `Montserrat`, `Poppins`, `Arial`, `Helvetica`, `system-ui`, and the overused AI-agency pairing `Syne + Space Grotesk`.

### Curated 2026 Studio Font Matrix (Self-Hosted via Fontsource or Fontshare WOFF2)

Pair **one high-character Display face** with **one crisp Neo-Grotesque/Humanist Body face** and **one Micro-Mono face** (used at `10px–12px` uppercase for indices, coordinates, and metadata):

| Mood / World | Display Face (Hero / H1–H2) | Body Face | Metadata Mono |
|---|---|---|---|
| **High Editorial / Luxury** | `Instrument Serif` or `Cormorant Garamond` (italic accents!) or `Boska` | `Switzer` or `General Sans` or `DM Sans` | `IBM Plex Mono` |
| **Monumental Architectural** | `Big Shoulders Display` or `Antonio` or `Oswald` (tight tracking!) | `Archivo` or `Satoshi` | `JetBrains Mono` |
| **Avant-Garde Studio / Kinetic** | `Clash Display` or `Cabinet Grotesk` or `Bricolage Grotesque` | `Plus Jakarta Sans` or `Manrope` | `Space Mono` |
| **Warm Craft / Tactile Serif** | `Fraunces` (variable `SOFT`/`WONK`) or `Playfair Display` or `Zodiak` | `Instrument Sans` or `Outfit` | `IBM Plex Mono` |
| **Brutalist / Cyberpunk / Tech** | `Unbounded` or `Anton` or `Bodoni Moda` (high contrast!) | `Geist` or `Hanken Grotesk` | `JetBrains Mono` |

> **Editorial Secret:** Mixing a bold grotesk with an *italic serif accent* on one key word inside a giant display headline (e.g., `ARCHITECTING` *`silent`* `MONUMENTS`) instantly elevates typography from template to art direction.

### Extreme Scale Contrast & Fluid Math

Award sites never use timid `48px` hero titles next to `16px` body copy. Push display scale to **6×–11× body size** on desktop (`96px–180px` display, tight leading `0.86–0.96`, negative tracking `-0.03em to -0.05em`), contrasted against crisp `11px–12px` uppercase tracked (`0.14em`) mono labels.

Use exact linear interpolation from `320px` to `1440px`:
- `slope = (maxPx - minPx) / 1120`
- `interceptRem = (minPx - slope * 320) / 16`
- `clamp(minRem, interceptRem + (slope * 100)vw, maxRem)`

| Role | 320px → 1440px | Fluid `clamp()` | Leading | Tracking |
|---|---|---|---|---|
| **Monumental** | 48px → 160px | `clamp(3rem, 1rem + 10vw, 10rem)` | `0.88` | `-0.045em` |
| **Display** | 40px → 112px | `clamp(2.5rem, 1.2143rem + 6.4286vw, 7rem)` | `0.94` | `-0.035em` |
| **H1 / Section** | 32px → 72px | `clamp(2rem, 1.2857rem + 3.5714vw, 4.5rem)` | `1.02` | `-0.025em` |
| **H2 / Sub** | 22px → 40px | `clamp(1.375rem, 1.0536rem + 1.6071vw, 2.5rem)` | `1.15` | `-0.015em` |
| **Body** | 15px → 18px | `clamp(0.9375rem, 0.8839rem + 0.2679vw, 1.125rem)` | `1.55` | `0em` |
| **Micro / HUD** | 11px → 12px | `clamp(0.6875rem, 0.6696rem + 0.0893vw, 0.75rem)` | `1.3` | `0.14em` |

**Descender Safety Rule (Mandatory for ≥48px):** Every display heading must keep `overflow: visible` and `padding-bottom: 0.18em` minimum. Masked `SplitText` line wrappers carry `padding-bottom: 0.18em; margin-bottom: -0.18em;`.

---

## 3. Signature Color Worlds (OKLCH, Zero SaaS Blues)

Never use pure `#000000`, pure `#ffffff`, or Tailwind `#2563eb` defaults. Pick **ONE disciplined palette world** (max 1 ground + 1 surface + 2 inks + 1 electric/organic accent) and verify every text pair ≥4.5:1 (large/UI ≥3:1) using `scripts/qa/contrast.ts`.

| Color World | Ground (`canvas`) | Surface | Primary Ink | Muted Ink | Signature Accent |
|---|---|---|---|---|---|
| **Obsidian Monograph** | `oklch(11% 0.008 260)` | `oklch(16% 0.01 260)` | `oklch(95% 0.008 90)` | `oklch(70% 0.01 90)` | `oklch(72% 0.18 35)` *(ember vermilion)* |
| **Gallery Bone & Ink** | `oklch(95.5% 0.012 85)` | `oklch(91% 0.016 82)` | `oklch(15% 0.012 60)` | `oklch(44% 0.014 60)` | `oklch(54% 0.21 28)` *(editorial crimson)* |
| **Brutalist Concrete & Acid** | `oklch(14% 0.005 110)` | `oklch(20% 0.006 110)` | `oklch(96% 0.005 110)` | `oklch(72% 0.008 110)` | `oklch(89% 0.23 125)` *(Lando acid lime)* |
| **Archival Paper & Espresso** | `oklch(93% 0.02 75)` | `oklch(87% 0.025 72)` | `oklch(20% 0.03 55)` | `oklch(46% 0.025 55)` | `oklch(50% 0.14 145)` *(deep moss)* |
| **Deep Cobalt Atelier** | `oklch(16% 0.04 255)` | `oklch(22% 0.045 255)` | `oklch(95% 0.01 90)` | `oklch(72% 0.02 250)` | `oklch(82% 0.14 75)` *(warm champagne)* |
| **Raw Mineral & Ochre** | `oklch(91% 0.015 95)` | `oklch(85% 0.018 92)` | `oklch(14% 0.01 80)` | `oklch(42% 0.012 80)` | `oklch(62% 0.16 58)` *(burnt ochre)* |

**Dark/Light Ground Switching:** High-impact editorial sites often shift ground polarity between acts (e.g., Bone Hero → Obsidian Showcase Act → Bone Editorial Index) via `ScrollTrigger` toggling CSS custom properties on a section wrapper or `document.documentElement`. Keep transitions smooth (`background-color 0.6s`, `color 0.6s`) only on section themes, never `transition: all`.

---

## 4. Full-Viewport Editorial Grids & Rhythm

**Kill `max-w-5xl mx-auto`.** Award sites own `100vw` with fluid outer gutters (`padding-inline: clamp(1rem, 3vw, 3.5rem)`) and an explicit 12-column architectural grid on desktop (`lg:grid-cols-12`), collapsing to 6 columns on tablet (`md:grid-cols-6`) and 4 on mobile.

### Composition Rules That Separate SOTD from Templates

1. **Asymmetric Tension:** Place massive headlines across columns `1–9`, leaving columns `10–12` empty or anchored by a single `11px` mono coordinate block (`[ 01 / ARCHIVE ]`, `48.8566° N`). Never center every section.
2. **Rhythm Alternation (Zero Consecutive Clones):** Never stack two sections with the same layout density. Alternate:
   - *Act I (Hero):* Full-bleed `100dvh` monumental statement + live visual/WebGL centerpiece + corner-pinned HUD.
   - *Act II (Breathing Statement):* Sparse editorial manifesto across columns `4–11` with `clamp(6rem, 14vh, 14rem)` vertical Ma whitespace.
   - *Act III (Pinned / Asymmetric Showcase):* Full-bleed sticky split or horizontal gallery track with oversized bleeding photography (`-mr-[3.5rem]` bleeding off the right viewport edge).
   - *Act IV (Interactive Index / Table):* Full-width `1px` hairline rule rows (`01 · Title · Discipline · Year · ↗`) with hover-triggered floating image preview or WebGL texture swap.
   - *Act V (Monumental Footer):* Giant brand wordmark spanning `100%` viewport width, sticky curtain reveal from behind the final section, concise links + live local studio time.
3. **Hairline Architecture:** Replace card borders and drop shadows with crisp `1px solid color-mix(in oklch, var(--color-ink) 14%, transparent)` structural dividers and exposed column rules.
4. **Navigation Restraint:** Max 4–5 links. Either a minimal corner-pinned HUD (`Brand` top-left · `Index / About / Contact` · `Sound [OFF]` + `Menu` top-right) or a razor-thin `1px`-bordered header bar. Never clutter with search bars, login buttons, or dropdown mega-menus unless the brief explicitly demands commerce/app flows.
5. **Icons: Geometric by Default, Lucide for Function (HS-12):**
   - *Editorial, brand, and spatial UI (default):* zero icon packs. Use typographic markers (`↗`, `↘`, `—`, `[ 01 ]`, `+`) and geometric hairline SVGs built from at most 4 primitives (`<line>`, `<path>`, `<rect>`): stretched arrows, crosshairs, plus marks, diagonal rules, sound bars. Spec: `stroke-width="1"`, `vector-effect="non-scaling-stroke"`, `stroke-linecap="square"`, `stroke-linejoin="miter"`, `stroke="currentColor"`. Sharp ends match display type; Lucide's round caps do not.
   - *Functional, app, and commerce UI (any non-geometric icon):* Lucide exclusively (`lucide-react` or `@lucide/astro`) with `strokeWidth={1.25}`, `absoluteStrokeWidth`, `size` matched to the adjacent text's cap height, `currentColor` ink. Cart, search, filter, lock, eye, user, and form states belong here.
   - Never hand-draw a complex icon, never install a second icon library. Social links stay text labels (`Instagram ↗`). Bespoke illustrations, diagrams, and emblems are not icons and remain encouraged.

---

## 5. Tactile Finishing Details (The 5% That Wins the Jury)

Every site ships with these subtle craft layers baked into `global.css`:

```css
/* 1. Custom brand text selection */
::selection {
  background: var(--color-accent);
  color: var(--color-canvas);
}

/* 2. Micro-grain atmosphere (zero-network inline SVG noise, pointer-events: none) */
.film-grain {
  position: fixed;
  inset: 0;
  z-index: 9000;
  pointer-events: none;
  opacity: 0.038;
  mix-blend-mode: overlay;
  background-image: url("data:image/svg+xml,%3Csvg viewBox='0 0 200 200' xmlns='http://www.w3.org/2000/svg'%3E%3Cfilter id='n'%3E%3CfeTurbulence type='fractalNoise' baseFrequency='0.85' numOctaves='3' stitchTiles='stitch'/%3E%3C/filter%3E%3Crect width='100%25' height='100%25' filter='url(%23n)'/%3E%3C/svg%3E");
}

/* 3. Descender-safe monumental typography (HS-7) */
.display-type {
  display: block;
  overflow: visible;
  padding-bottom: 0.18em;
}
.line-mask {
  padding-bottom: 0.18em;
  margin-bottom: -0.18em;
}

/* 4. Full-viewport safety (HS-5) */
.viewport-full {
  min-height: 100vh;
  min-height: 100dvh;
}
```
