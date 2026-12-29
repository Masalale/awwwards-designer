<div align="center">

# Awwwards Designer

**Your coding agent just became the most dangerous art director in the room.**

One prompt in. A living, scroll-driven, 3D-rendered spectacle out.

[The Work](#the-work) · [The Problem](#the-problem) · [The Solution](#the-solution) · [Features](#features) · [Install](#installation) · [Quick Start](#quick-start) · [FAQ](#faq)

<img src="assets/pellow-scroll.gif" alt="Scrolling the Pellow site: a giant enamel kitchen timer winds from tea to eggs to cake as the page moves" width="100%">

*The page is the timer. Scroll and you wind it. Let go at the bottom and it runs itself back to zero and rings.*

</div>

---

## The Work

**No designer. No template. No Figma file. No stock photo.** An agent got a short brief and this skill, and made every design decision itself.

### Pellow, a hand-wound kitchen timer

Real food on a giant enamel dial. Three minutes for tea, eighteen for croissants, fifty for the cake. Then the lid slides off and you are inside the clockwork.

<img src="assets/pellow-hero.jpg" alt="Pellow opening screen: the words Wind me above a blue and white kitchen timer with food on its dial" width="100%">

| | |
|---|---|
| <img src="assets/pellow-dial.jpg" alt="Eighteen for croissants: the dial turned to eighteen minutes"> | <img src="assets/pellow-clockwork.jpg" alt="Inside the timer: brass plate, blued spring and gears"> |

### Lowsun, a night train from Lisbon to Copenhagen

The whole page is the railway line, seen from straight above. Scrolling drives the train 3,400 km through sunset, midnight and dawn. The shadows tell the time.

<img src="assets/lowsun-hero.jpg" alt="Lowsun opening screen: huge letters casting long shadows on golden ground, split by a red train" width="100%">

| | |
|---|---|
| <img src="assets/lowsun-night.jpg" alt="The train passing through dark farmland and a lit village"> | <img src="assets/lowsun-morning.jpg" alt="The train arriving in Copenhagen in the morning, with the words God morgen"> |

### Ironmoss, a cast-iron foundry

The page is one long sand mould. Scroll and you pour the iron.

<img src="assets/ironmoss-hero.jpg" alt="Ironmoss opening screen: molten iron filling the brand's letters in a bed of sand" width="100%">

| | |
|---|---|
| <img src="assets/ironmoss-pour.jpg" alt="Molten iron filling a skillet-shaped mould"> | <img src="assets/ironmoss-close.jpg" alt="Black iron letters sunk in moss"> |

*Pellow, Lowsun and Ironmoss are invented brands, made to push the skill as hard as it goes.*

---

## The Problem

**AI websites all look like the same AI website.**

Centred headline. Purple gradient. Two pill buttons. Three cards. You have seen it ten thousand times, and so has every client you will ever pitch. Your agent can write flawless React and still hand you something nobody would send to a friend.

The code was never the problem. **Nobody taught the agent to have an idea, or to look at what it made.**

## The Solution

**Awwwards Designer is a full creative studio crammed into one skill.**

It was rebuilt from zero on a study of **46 recent Awwwards winners**, from Site of the Day up to Site of the Year. The old version is gone. All of it.

- **It hunts for one unforgettable idea** — something the *page itself* can do, that could belong to no other brand
- **It makes its own pictures** — Blender renders, scanned models, live WebGL worlds, never a grey box or a noise gradient
- **It choreographs the scroll** — every notch of the wheel moves the world, and nothing snaps
- **It judges itself without mercy** — its screenshots go up beside real winners, and the weakest frame gets fixed next

## Why You Need This

- **People will stop and stare** — the first screen is a picture worth sending to someone, not a headline with decoration behind it
- **It aims at the top of the board** — the bar is Site of the Day to Site of the Year, and this month's winners are on the table while it works
- **It goes the whole way down** — sections, footer, phone layout and reduced motion get art direction too, not just the hero
- **You keep the final say** — pick from three working concepts, or say "autonomous" and come back to a finished site

## Architecture

**One workflow, two references, seven scripts.** `SKILL.md` runs the show. `imagery.md` and `build.md` load only when their step begins, so all three together stay near 2,600 words.

```mermaid
flowchart LR
    A[Look at<br/>winners] --> B[Find<br/>the idea]
    B --> C[Prototype<br/>three]
    C --> D[Direct it]
    D --> E[Build]
    E --> F[Look again]
    F -->|weakest frame| E
    F --> G[Hand over]
```

| Path | What it does |
|---|---|
| `SKILL.md` | The full workflow, from first look to hand-over |
| `references/imagery.md` | How to make pictures that survive a close-up |
| `references/build.md` | Stack setup, scroll code and the delivery checklist |
| `scripts/board.mjs` | Captures current winners and puts your page among them |
| `scripts/look.mjs` | Screenshots a page as a visitor sees it, into one contact sheet |
| `scripts/scroll.mjs` | Finds dead stretches, snaps and slow frames |
| `scripts/render.py` | Blender Cycles renders: stills, layers and scroll sequences |
| `scripts/scene_example.py` | A small starter scene for `render.py` |
| `scripts/fetch_cc0.py` | Free CC0 models, textures and skies from Poly Haven |
| `scripts/browser.mjs` | Gets the browser onto your real graphics card |
| `research/winners.md` | Notes on all 46 winners. Not loaded during a build |

## Features

### One idea, held to the last pixel

**A great site is one idea that refuses to let go.** The skill writes three concepts that differ in what visitors *see* and *do*, then throws out any that would still work with another brand's name on it.

- The idea decides the pictures, the transitions and the copy
- Every section has to carry it, including the footer

### Pictures that survive the close-up

**Anything shown large has to look real.** That means texture, wear, soft edges and reflections, or a scanned real-world model.

- Ships a tested Blender surface recipe, so metal looks handled and not plastic
- Puts the closest view of every main object beside a real winner's before it calls the job done

### Scroll you can feel

**The wheel is an instrument, not a page-down key.** Pictures *and* words follow the scroll position, ease in and out, and play backwards the same way.

- `scroll.mjs` crawls the page at 24 px a step to hunt for snaps
- It also flags stretches where you scroll and nothing happens

### An agent that looks

**It never says "done" from the code alone.** It captures the page on your real GPU, reads the contact sheet and fixes what is weakest.

- Desktop, phone and reduced-motion captures
- `board.mjs compare` drops your first screen into a grid of current winners. *There is nowhere to hide in that grid.*

### A stack with taste

**Modern, fast and deliberately chosen.** **Astro** or **TanStack Start**, **Bun**, **React**, **Tailwind CSS v4**, **GSAP**, **Lenis**, **Three.js / React Three Fiber**, and **Lucide** for functional icons.

---

## Installation

| You need | Why |
|---|---|
| **[Bun](https://bun.sh)** | Packages and scripts |
| **Playwright** with Chromium | Screenshots and scroll checks |
| **ffmpeg** | Contact sheets |
| **An agent that can read images** | The whole method depends on looking |
| **[Blender](https://www.blender.org)** *(optional, strongly recommended)* | Rendered pictures. A Windows install works from WSL |

### For Humans

```bash
git clone https://github.com/Masalale/awwwards-designer.git
cd awwwards-designer
bash install.sh
```

This puts the skill in `~/.agents/skills/awwwards-designer`. For Claude Code, link it once:

```bash
mkdir -p ~/.claude/skills
ln -s ~/.agents/skills/awwwards-designer ~/.claude/skills/awwwards-designer
```

<details>
<summary><b>OpenCode, OpenClaw and Hermes</b></summary>

```bash
mkdir -p ~/.config/opencode/skills ~/.openclaw/skills ~/.hermes/skills
ln -s ~/.agents/skills/awwwards-designer ~/.config/opencode/skills/awwwards-designer
ln -s ~/.agents/skills/awwwards-designer ~/.openclaw/skills/awwwards-designer
ln -s ~/.agents/skills/awwwards-designer ~/.hermes/skills/awwwards-designer
```

</details>

> [!WARNING]
> `install.sh` replaces any existing `~/.agents/skills/awwwards-designer`. Save your own edits first.

### For Agents

The installer asks no questions, so the same commands work unattended:

```bash
git clone https://github.com/Masalale/awwwards-designer.git /tmp/awwwards-designer
bash /tmp/awwwards-designer/install.sh
```

## Quick Start

**1. In your project, install the browser it looks through:**

```bash
bun add -d playwright && bunx playwright install chromium
```

**2. Give your agent a brief:**

```text
Use the awwwards-designer skill. Build a launch site for Pellow, a small workshop
releasing its first product: a hand-wound mechanical kitchen timer. Astro. Autonomous build.
```

**3. Come back to something worth showing people.**

> [!TIP]
> Real photos, a logo or a product model make the result stronger. Hand them over with the brief.

## FAQ

<details>
<summary><b>Will this win me an Awwward?</b></summary>

That is the jury's call, and no tool can promise it. What it does is hold every build up against sites that did win.

</details>

<details>
<summary><b>Were the sites above really made without a designer?</b></summary>

Yes. Each came from a short brief that told the agent to make every design decision itself. The 3D was modelled in code, with some free CC0 models and textures from Poly Haven.

</details>

<details>
<summary><b>Do I need Blender?</b></summary>

No, but get it. Without it the skill leans on live WebGL, scanned models and public-domain art. With it, your agent has a render studio.

</details>

<details>
<summary><b>How long does a build take?</b></summary>

Allow an hour or more, plus a serious helping of tokens. It is rendering scenes and studying its own screenshots, not filling in a template.

</details>

<details>
<summary><b>I used the old version. What happened to it?</b></summary>

It was purged. The ambition tiers, archetypes and `DIRECTION.md` step are gone. It remains in the git history if you need it.

</details>

## Uninstall

### For Humans

```bash
rm ~/.claude/skills/awwwards-designer
rm -rf ~/.agents/skills/awwwards-designer
```

This removes the link and the skill. Websites you built with it are untouched. Remove any other links you made the same way as the first.

### For Agents

```bash
rm -f ~/.claude/skills/awwwards-designer ~/.config/opencode/skills/awwwards-designer ~/.openclaw/skills/awwwards-designer ~/.hermes/skills/awwwards-designer
rm -rf ~/.agents/skills/awwwards-designer
```
