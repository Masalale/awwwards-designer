# Awwwards Designer

An AI agent skill that works like a creative studio, not a template generator. Art direction, editorial typography, GSAP/Lenis choreography, custom GLSL shaders, studio-lit 3D, and optional procedural sound are designed as one continuous surface from the first line of code.

Targets Awwwards **SOTD**, **SOTM**, **SOTY**, and the **Developer Award**.

---

## How it works

```
Sharp Brief → Creative Direction (DIRECTION.md) → Unified Production Build → Director QA Loop
```

| Phase | What happens |
|-------|-------------|
| **Sharp Brief** | One message. Brand essence, routes, ambition tier, framework (Astro or TanStack Start), existing assets. |
| **Creative Direction** | One dense `DIRECTION.md` (≤120 lines): brand metaphor and motion physics, archetype, OKLCH palette with computed contrast, type pairing, act-by-act storyboard, and one signature technical system. Confirmed once before coding. |
| **Unified Production Build** | Tokens, grids, typography, motion bus, transitions, shaders/3D, and assets built together. No "static first, animate later". |
| **Director QA Loop** | Playwright captures desktop at 0/25/50/75/100% scroll, tablet, mobile, and reduced motion. The agent critiques its own screenshots against a 10-point SOTD test, checks leaks, contrast, descenders, overflow, and Lighthouse, then runs up to 3 polish rounds. |

---

## What's included

```
awwwards-designer/
├── SKILL.md                         # Creative Director + Principal Creative Technologist orchestrator
└── references/
    ├── art-direction.md             # 6 archetypes, anti-slop banlist, font matrix, OKLCH worlds, fluid grids
    ├── creative-architecture.md     # Astro / TanStack Start scaffolds, shared motion bus, zero-leak lifecycle, tier budgets
    ├── choreography.md              # CustomEase, SplitText masks, curtain preloader, pinned acts, Flip, route transitions, cursor
    ├── shaders-webgl.md             # DOM-synced image planes, domain-warped FBM atmosphere, studio-lit R3F with camera rails
    ├── visual-assets-audio.md       # Asset hierarchy, image pipeline, self-hosted fonts, Web Audio foley synth
    └── director-qa.md               # Capture/leak script, 10-point visual critique, contrast script, delivery report
```

References load per phase, so the agent only reads what the current step needs.

---

## Install

```bash
git clone https://github.com/Masalale/awwwards-designer.git
cd awwwards-designer
bash install.sh
```

This installs the skill to `~/.agents/skills/awwwards-designer/`.

### Symlink to specific harnesses

```bash
# Claude Code
ln -s ~/.agents/skills/awwwards-designer ~/.claude/skills/awwwards-designer

# OpenCode
mkdir -p ~/.config/opencode/skills
ln -s ~/.agents/skills/awwwards-designer ~/.config/opencode/skills/awwwards-designer

# OpenClaw
ln -s ~/.agents/skills/awwwards-designer ~/.openclaw/skills/awwwards-designer

# Hermes
ln -s ~/.agents/skills/awwwards-designer ~/.hermes/skills/awwwards-designer
```

---

## Requirements

| Requirement | Notes |
|-------------|-------|
| [Bun](https://bun.sh) | All package management and scripts. No npm, npx, yarn, or pnpm. |
| Playwright (`bunx playwright` or Playwright MCP) | Screenshot capture, leak checks, visual critique |
| [Context7 MCP](https://context7.com) | Strongly recommended. Live API docs before any framework or library integration. |
| Vision-capable model | The QA loop depends on the agent actually looking at its screenshots |

---

## Ambition tiers

| Tier | Capability | Initial JS (gzip) | Mobile Lighthouse Perf |
|------|-----------|-------------------|------------------------|
| **1 Editorial Craft** | Swiss/Ma/Brutalist typography, CSS transitions, View Transitions | ≤ 20 KB | ≥ 95 |
| **2 Kinetic Choreography** | GSAP 3.13+ SplitText/ScrollTrigger/Flip, Lenis velocity physics, curtain transitions, cursor, optional audio | ≤ 120 KB | ≥ 90 |
| **2.5 WebGL Accent** | Tier 2 + DOM-synced WebGL image shaders or one studio-lit hero 3D piece | ≤ 150 KB (+ ≤ 500 KB lazy 3D) | ≥ 80 |
| **3 Full Spatial / Shader World** | Persistent Three.js / R3F / GLSL stage, scroll-scrubbed camera acts, post-processing | ≤ 300 KB (+ ≤ 1.5 MB lazy 3D) | ≥ 65 |

WebGL never blocks LCP: the HTML/CSS hero paints first, the canvas fades in after its first frame.

---

## Tech stack

| Concern | Choice |
|---------|--------|
| Framework | Astro (editorial, multi-page, islands) or TanStack Start (persistent canvas across routes). User picks. |
| Package manager | Bun |
| UI and styling | React + Tailwind CSS v4 (`@theme` tokens, no `tailwind.config.js`) |
| Motion | GSAP 3.13+ (ScrollTrigger, SplitText, CustomEase, Flip), `@gsap/react` |
| Smooth scroll | Lenis (`autoRaf: false`, `syncTouch: false`, driven by `gsap.ticker`) |
| 3D and shaders | Three.js, custom GLSL, React Three Fiber + drei |
| Fonts and media | Fontsource, Fontaine / Astro fonts, Sharp (AVIF/WebP) |
| Icons | Typographic markers and geometric hairline SVGs by default; Lucide (`lucide-react` / `@lucide/astro`) for functional icons only |
| Audio | Native Web Audio API, procedural, muted by default |
| QA | Playwright, Lighthouse, `@axe-core/cli` |

---

## Hard stops

- **No SaaS slop**: no centered hero with two pill buttons over a 3-card grid, no `max-w-5xl` boxing, no carditis, no Inter/Roboto or Syne + Space Grotesk, no `#2563eb`
- **Bun only**
- **Icons**: Lucide is the only icon library and is used only for functional icons; never hand-draw complex icons
- **Context7 before any library integration**
- **Compositor-first motion**: `transform` and `opacity` by default, never `transition: all` or layout properties
- **`min-height: 100vh` then `100dvh`** on full-screen sections
- **Never hijack touch scroll**: Lenis `syncTouch: false`
- **Descender safety** on display text ≥ 48px (`padding-bottom: 0.18em`, masked lines compensated)
- **Reduced motion is a complete page**: markup starts visible, all motion inside `gsap.matchMedia()`
- **WCAG 2.2 AA**, verified mathematically
- **No placeholder copy**: unverifiable facts go in `DIRECTION.md` as `[[CONFIRM]]`, never in shipped code
- **Zero leaks** across route changes, exposed via `window.__awd` in QA builds

---

## License

MIT
