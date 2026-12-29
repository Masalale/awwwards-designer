---
name: awwwards-designer
description: >
  Design and build a website that can compete for Awwwards Site of the Day, Month or Year. Use
  when the user wants an award-level, "wow", visually spectacular or showcase website, landing
  page, launch page, portfolio or brand experience. Looks at current winners as pictures, finds
  one idea the page can act out, produces real imagery (Blender renders, CC0 scans, public-domain
  art, WebGL), and judges its own screenshots against the winners while building. Built with Astro
  or TanStack Start, Bun, React, Tailwind CSS v4, GSAP, Lenis and Three.js / React Three Fiber.
---

# Awwwards designer

Forty-six recent winners were opened and studied. What they share:

- **Pictures.** All of them show 3D, photography, film or illustration. None wins on type, SVG and
  gradient shaders. Most open on one large subject or scene.
- **One idea.** Sites of the Month and Year hold one device so hard that it decides the pictures,
  the transitions and the copy. Grids performs grid operations. A liqueur site is an engraved
  comic. A cork coaster is launched like an AI model, and every section keeps the joke.
- **Quality all the way down.** Ordinary Sites of the Day are often a plain scroll page. They win
  because every screen of it is worth looking at.

So spend your effort on the idea, the pictures and what the wheel does to them. Engineering comes
last.

`<skill>` below is this skill's folder. Run the tools from the project folder.

## Start

Take what the brief gives you. Ask only for what blocks you, in one message: **Astro or TanStack
Start**, any real photos, logo or fonts, and whether the user picks the concept or wants an
autonomous build. In an autonomous build ask nothing; use Astro unless told otherwise, and say so.

Check your eyes and your tools:

```bash
bun add -d playwright && bunx playwright install chromium   # once
which blender; ls "/mnt/c/Program Files/Blender Foundation/" 2>/dev/null
```

Blender changes what you can make.

## 1. Look at the winners

Your memory of award sites is old and generic. Look at this month's.

```bash
bun <skill>/scripts/board.mjs board                  # 5 Sites of the Month + 5 of the Day
bun <skill>/scripts/board.mjs board slug-a slug-b    # add ones near the brand's category
```

Open `board/firsts.jpg`, then the `sheet.jpg` of at least five sites, **as images**. For each,
note the picture, the idea and what you would send a friend. Gated or game sites need
`look.mjs --actions`. Say which did not load.

## 2. Find the idea

Derive it from this brand. There is no list to choose from.

1. Write down raw material in concrete nouns and verbs: what the product physically does, the
   objects around it, the moment in someone's life when it matters, what people already feel about
   that moment, what the name means.
2. Ask: **what can the page itself do that the product does?** Examples, to show the shape of an
   answer, not to copy: a museum research tool follows one painting through four centuries of
   owners; an animation library shows every feature inside one instrument dial; a learning beta
   about starting from zero asks you to draw a zero to get in; a course about grids sets its own
   columns and gutters as you scroll.
3. Write three concepts that differ in what the visitor **sees** and **does**. For each: the
   picture on the first screen, the moment, what scrolling does to it, and what every later section
   does with the same idea.

Reject a concept if another brand's name could be swapped in, if its first screen is a headline
with decoration behind it, if the idea is used up after the first screen, or if it needs pictures
you cannot make (filmed people, hand-drawn illustration) and the user has none.

## 3. Prototype with the picture in it

For each concept make the first screen with its picture at real quality, plus a rough version of
the moment. An interaction tested with grey boxes tells you nothing about whether it wins. Read
`references/imagery.md` before this step.

```bash
bun <skill>/scripts/look.mjs http://localhost:4321 shots/concept-a
bun <skill>/scripts/board.mjs compare board shots/concept-a     # yours among the winners
```

**The user picks.** Show the three `compare.jpg` files and one sentence each. If they asked for an
autonomous build, pick the one that looks least out of place beside the winners and say why.

## 4. Direct it

Derive every choice from the picture and the brand, then check it on the rendered page.

- **Colour** comes off the subject: sample the hero picture. Two or three colours, held everywhere,
  and as saturated as the subject is.
- **Type** comes from the brand's world: what is printed, painted or stamped around the product.
  Set the real headline on the real hero in three candidate faces and pick by looking.
- **Words.** Say what the product is in plain words on the first screen. Invent a specific sample
  world (real-sounding names, places, dates, exact counts) and use the same one in every demo; label
  it as a sample. Never invent testimonials, press, customers or performance claims.
- **Composition.** One thing is very large and the rest is clearly smaller. Every word reads whole:
  no object, picture or other type sits over a letter.

Machine-made pages give themselves away, and viewers name it at once: an italic serif accent word
in the headline, a small eyebrow line above it, coordinates and `[ 01 ]` tags that mean nothing,
three pricing cards, a gradient backdrop behind a paragraph and a pill button. Do one of these only
if the brand itself does. A small label must carry a fact.

## 5. Build

Build the signature moment first and to full quality. Then the rest, where **one subject or world
runs through the page**: each section changes it or shows it from somewhere new. A section that
swaps in an unrelated picture starts the site again. A strong hero over plain sections loses. The
footer is a screen too. For a product, let people try it on the sample world instead of describing
it. Read `references/build.md`.

**The wheel.** Visitors judge the scroll as much as the pictures.

- Every notch visibly moves what they are looking at: the page, the camera or the subject. A few
  percent of zoom, or light and water that move by themselves, do not count.
- Start from ordinary document flow with sticky layers, so the page travels under the finger. Pin
  only to show a change, for as long as that change takes.
- Hold still only where there is something to read or play with. Measured winners hold under a
  quarter of their scroll.
- Cross from one section to the next by moving or reshaping what is on screen. A wipe or fade to
  another picture is a cut.
- Nothing snaps. Whatever scrolling changes, words as much as pictures, is computed from scroll
  position, eases in and out, and plays backwards the same way. A threshold that starts a tween,
  swaps text or toggles a class is a snap. Run time only one-off entrances and state changes under a
  twentieth of the screen (a button, a counter). Code is in `build.md`.

## 6. Look while you build

After the hero, and after every section, not only at the end:

```bash
bun <skill>/scripts/look.mjs http://localhost:4321 shots/now
bun <skill>/scripts/look.mjs http://localhost:4321 shots/phone --mobile
bun <skill>/scripts/scroll.mjs http://localhost:4321 shots/scroll    # many minutes
```

Open `sheet.jpg` and answer from the pixels, not from what you meant:

- Cover the words in your head. Is each frame still worth looking at?
- Can a stranger tell what every picture is?
- Which frame is weakest? Fix that one next.
- Do two neighbouring frames look the same, or is one empty? Cut or change it.
- Is anything cropped, doubled, overlapping or unreadable?
- Before finishing, put the closest view of each main object beside a winner's. A toy? Add detail or
  keep the camera further away.
- Run `board.mjs compare`. Does yours belong in that grid?

`look.mjs` cannot show the scroll. Run `scroll.mjs` on the preview build. Read its sheets in order.
For each held stretch, name what the visitor reads or does there; if nothing, shorten it or give the
wheel something to move. Its slow pass (`--slow` runs it alone) lists `timed`, `instant` and
`stepping` places: open each before and after pair; fix all but entrances and pairs that only flicker.

Open single `f*.jpg` frames full size too, and use `--actions`.

If you can start a subagent, give a fresh one only `compare.jpg` before delivery and ask it to rank
the tiles and say what holds the bottom two back.

## 7. Hand over

Give the run command, the idea in one sentence, the frames that show it, and what still falls
short, plainly. Motion and sound can only be judged by a person on real hardware; ask the user to.
