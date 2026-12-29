# Awwwards winners study (25 December 2026)

Evidence behind `SKILL.md`. Not loaded at build time.

## Method

Each site was opened in Chromium 1440×900 on a real GPU (RTX 2070 through WSLg), driven with real
wheel and pointer input, and read as contact sheets of its frames. Games and gated sites got a
scripted second pass (click, keys, drag, hold, draw). Frames are in `captures/sites/<slug>/`
(gitignored). Dates and scores come from each `awwwards.com/sites/<slug>` page. SOTM membership is
the [Sites of the Month list](https://www.awwwards.com/websites/sites_of_the_month/); 2025 annual
winners are from [annual-awards/winners](https://www.awwwards.com/annual-awards/winners).

**Studied with real content: 46.** Of those, 7 were seen only in part (marked *partial*).
**Failed: 4** (not counted, no entry): `cartier-watches-wonders-2025` (site asks for HTTP
credentials), `navigate` (Cloudflare 525), `gq-ap-the-extraordinary-lab` (black loader after 30 s),
`night-drive-racing-game` ("LINK FAILED").

Limits: frames are stills at intervals, so easing, sound and smoothness were not judged. Imagery
method is read from what is on screen and the files the page loaded (glTF/KTX2 = real-time 3D,
video = film), not from the makers.

"Src" below is `https://www.awwwards.com/sites/<slug>`. "Agent" says what code plus the tools on
this machine (Blender 5.3 Cycles/OptiX, ffmpeg, Three.js, Poly Haven CC0) can and cannot redo.

## Annual winners

### lando-norris — https://landonorris.com/
SOTY 2025 and Users' Choice · SOTD 17 Nov 2025 · 8.18
- Idea: the driver's face is the home page; his helmet goes on and off it.
- Moment: moving the pointer slices the painted helmet across the portrait.
- Images: studio cut-out photography, 3D helmet (glTF), 21 canvases; topographic line pattern.
- Carries: lime and the helmet swirl in loader, type, sections, footer; a wall of every helmet.
- Agent: can do layered cut-out + 3D object + mask reveal. Cannot shoot the athlete or his archive.

### messenger — https://messenger.abeto.co/
Developer SOTY 2025 · SOTD 10 Nov 2025 · 7.92
- Idea: deliver mail on a tiny hand-drawn planet.
- Moment: the globe title screen, then walking the street in third person.
- Images: real-time toon-shaded 3D with ink outlines, one flat palette.
- Carries: loader is an envelope; dialogue boxes, UI and type are all hand-drawn.
- Agent: can do toon shader, outlines, small walkable world. Cannot match the character animation.

### scout-motors — https://www.scoutmotors.com/
E-commerce of the Year 2025 · SOTD 16 Jan 2025 · 7.6
- Idea: an old off-road icon comes back.
- Moment: full-screen dusk film of both vehicles, then the 1960s original in the same framing.
- Images: CGI and live film at golden hour, archive photography.
- Carries: one orange accent, archive polaroids on an arc, film in every act.
- Agent: cannot make vehicle film. Can copy the then/now matched framing with its own renders.

### igloo-inc — https://www.igloo.inc/
On the Sites of the Year list · SOTD 23 Jul 2024 · 7.92
- Idea: a company as an ice world you fly through.
- Moment: scroll takes the igloo apart block by glowing block, then dives inside.
- Images: real-time 3D only (20 glTF, 45 KTX2), fog, chromatic fringe.
- Carries: one monochrome world; portfolio items are frozen objects in it; data labels on blocks.
- Agent: can do one lit 3D object that assembles with scroll. Cannot reach the asset and shader polish.

## Sites of the Month

### grids-1 — https://grids03.obys.agency/
SOTM · SOTD 2 Nov 2026 · 7.63
- Idea: a course about grids whose page performs grid operations.
- Moment: scroll sets columns, then gutter, then margin, labelled huge as it happens.
- Images: type, black bars, black-and-white photography.
- Carries: every section is built from the grid being taught; loader is the word cut into blocks.
- Agent: fully reproducible except the commissioned portraits.

### santioni-spirits — https://santionispirits.com/
SOTM · SOTD 5 Oct 2026 · 8.09
- Idea: a liqueur sold as an engraved graphic novel about a saint.
- Moment: "hold & move" to reach his hand into a red door, then fall through.
- Images: hand-engraved comic illustration, red/black/bone, panel by panel.
- Carries: age gate, narration boxes, bottles and nav are all drawn in the same hand.
- Agent: can do panel scroll and hold interaction. Cannot draw at this level.

### why-zero — https://why.zero.university/
SOTM · SOTD 7 Sep 2026 · 7.73
- Idea: a learning beta told as a climb out from zero.
- Moment: draw a zero with the cursor to enter; later tap-and-hold as two hands reach.
- Images: real-time 3D (green hand, petals) over painted CGI landscape; script and serif type.
- Carries: zero/hand motif, XP counter, altitude ruler at top.
- Agent: can do draw-to-enter, 3D layer over rendered plate. Cannot sculpt the hands.

### era-residence — https://www.era-residence.com/
SOTM · SOTD 31 Aug 2026 · 7.61
- Idea: a Mediterranean residence you return to, by day and by night.
- Moment: the same pool view turns from day to dusk.
- Images: architectural renders with people, aerial photo, bougainvillea cut-outs.
- Carries: tall condensed serif plus script, flower cut-outs, sea-blue bands.
- Agent: can render a matched day/night pair; cannot match archviz vegetation cheaply.

### lama-lama-2 — https://lamalama.com/
SOTM · SOTD 20 Jul 2026 · 7.51
- Idea: an agency page run like a sharp control panel.
- Moment: blob texture behind a dot screen under the opening line.
- Images: client work thumbnails in horizontal rows, a few photos, dot-screen texture.
- Carries: thin rules, small labels with live clock, chatty one-liners in the header.
- Agent: reproducible; it rests on a real portfolio, which an agent does not have.

### son-daven — https://sondaven.com/en
SOTM · SOTD 5 Jun 2026 · 7.62
- Idea: a Carpathian resort "dream" drawn as woven stripes.
- Moment: sheep and mountains resolve out of vertical dithered threads.
- Images: custom stripe-dither of landscapes and animals, photoreal renders, photography.
- Carries: the dither is loader, dividers, transitions and lettering; two earth colours.
- Agent: fully reproducible dither shader over its own renders.

### floema — https://www.floema.com/en
SOTM · SOTD 13 May 2026 · 7.65
- Idea: street furniture shown in the places it lives.
- Moment: product cut-outs float in space, then full-bleed places slide past in strips.
- Images: location photography, product cut-outs, line drawings in the footer.
- Carries: product line-art and one yellow.
- Agent: can render product cut-outs and draw line-art; cannot make location photography.

### oryzo-ai — https://oryzo.ai/
SOTM · SOTD 13 Apr 2026 · 7.86
- Idea: a cork coaster launched like a frontier AI model.
- Moment: "Powered by AI*" (*Adobe Illustrator) with a hand holding the coaster.
- Images: 3D coaster, staged product photography, founder film, thermal-camera view.
- Carries: one joke in every section: wearable, thermal tests, equations, model name.
- Agent: can render one object in many staged shots and write the joke straight. Cannot film people.

### the-renaissance-edition — https://www.shopify.com/editions/winter2026
SOTM · SOTD 9 Feb 2026 · 7.92
- Idea: product updates as a new Renaissance.
- Moment: two painted figures leap across the sky with a pink skateboard and shopping bag.
- Images: classical paintings composited with modern objects and 3D products.
- Carries: each chapter opens on its own reworked painting; drop caps; roman-numeral index.
- Agent: can composite public-domain paintings with renders. A strong route on this machine.

### brunos-portfolio — https://bruno-simon.com/
SOTM · SOTD 21 Jan 2026 · 8.11
- Idea: a portfolio is an island you drive around.
- Moment: driving the red jeep through letters and into the water.
- Images: real-time 3D, stylised, wind and water.
- Carries: achievements, map and menus belong to the game.
- Agent: can do a small drivable world; not this density.

### mindmarket — https://mindmarket.com/
SOTM · SOTD 29 Dec 2025 · 7.85
- Idea: research means real people, so the page is full of drawn people.
- Moment: one green path carries characters down the whole scroll.
- Images: one flat illustration system, photography with a yellow ribbon.
- Carries: path, ribbon, squiggle underlines. Body face is Inter.
- Agent: can do path-driven scroll; cannot illustrate at this level.

### ponpon-mania — https://ponpon-mania.com/ (*partial*)
SOTM · SOTD 22 Oct 2025 · 7.64
- Idea: an interactive comic about a sheep.
- Moment: living cover scene with faces on balloons.
- Images: commissioned cartoon illustration (177 KTX2 layers), parallax.
- Carries: seen: loader mascot, cover, nav in the same hand.
- Agent: can do layered parallax; cannot draw the cast.

### terminal-industries — https://terminal-industries.com/
SOTM · SOTD 3 Sep 2025 · 7.68
- Idea: the chaotic truck yard becomes a system that sees itself.
- Moment: a truck silhouetted side-on against dawn, then the yard as glowing wireframe.
- Images: 3D renders: photoreal truck, x-ray yard.
- Carries: wireframe yard and one lime accent through a long B2B page.
- Agent: can render both looks of one scene in Blender. A strong route.

### tracing-art — https://www.getty.edu/tracingart/
SOTM · SOTD 22 Jul 2025 · 7.68
- Idea: follow one painting through four centuries of owners.
- Moment: the painting stays pinned while dates advance, then you are inside its brushwork.
- Images: museum reproductions, ledger scans.
- Carries: one object is the spine of the story; a year ruler.
- Agent: fully reproducible with public-domain works.

### montfort — https://mont-fort.com/
SOTM · SOTD 23 Jun 2025 · 7.62
- Idea: the name means a mountain, so you descend through its weather.
- Moment: snow peaks sink into cloud as you scroll.
- Images: 3D mountains and clouds (glTF), one cold palette.
- Carries: cloud bands between every business division.
- Agent: reproducible as rendered plates or procedural terrain.

### anime-js — https://animejs.com/
SOTM · SOTD 6 May 2025 · 7.62
- Idea: the library demonstrates itself inside one instrument dial.
- Moment: the dial's contents change per feature; a machine explodes into parts to show bundle size.
- Images: code-drawn vector and line-rendered 3D.
- Carries: the same dial for every feature, one colour per feature.
- Agent: fully reproducible. The best code-only example in the set.

### immersive-garden-website — https://immersive-g.com/
SOTM · SOTD 7 Jan 2025 · 8.0
- Idea: a studio as a garden in relief.
- Moment: white plaster birds and flowers surface from the wall under the pointer.
- Images: real-time 3D bas-relief (glTF, KTX2), project video tiles.
- Carries: the relief runs behind the whole page.
- Agent: can do height-map relief lit in a shader; sculpts are the limit.

### siena-film-foundation — https://siena.film/ (*partial*)
SOTM · SOTD 18 Mar 2025 · 7.9
- Idea: film foundation laid out like a cinema programme.
- Moment: a film plays in a small window among laurels and quotes.
- Images: film stills and clips.
- Carries: ticket-shaped menu cards.
- Agent: layout yes, films no.

## Sites of the Day (recent)

### oui-will-2 — https://www.ouiwill.com/
SOTD 25 Dec 2026 · 7.36
- Idea/moment: agency page opens on a ring hanging in a ribbed blue tunnel.
- Images: CGI hero, client film and photography. Carries: restrained grid, no thread.
- Agent: hero render yes; client work no.

### the-aviator — https://aviator.yakudoo.games/ (*partial*)
SOTD 23 Dec 2026 · 7.44
- Idea/moment: a small plane over a blue planet; choose "fly chill" or "shoot 'em up".
- Images: real-time low-poly 3D. Carries: game. Agent: fully reproducible.

### autopilot — https://launch.joinautopilot.com/
SOTD 21 Dec 2026 · 7.62
- Idea: you fly your own fund.
- Moment: a person's face ringed by floating trade screens breaking into dots.
- Images: film/photo composite, halftone shader, phone in hand.
- Carries: same person from first screen to the hilltop footer.
- Agent: screens and halftone yes; the person no.

### dwell-a-new-way-home — https://dwell.au/
SOTD 19 Dec 2026 · 7.32
- Idea: a path to a home without a mortgage.
- Moment: headline words scattered around a small film window over a sofa.
- Images: photography, house render at dusk, simple chart.
- Carries: pale blue serif on olive. Agent: renders and layout yes.

### no-mercy-michel — https://no.merci-michel.com/ (*partial*)
SOTD 16 Dec 2026 · 7.45
- Idea/moment: online arm wrestling; two huge glossy 3D arms under a chunky title.
- Images: high-gloss 3D. Carries: ring, stickers, arcade type.
- Agent: can render and animate simple forms; character modelling is the limit.

### monet-100 — https://100yearsmonet.com/
SOTD 6 Dec 2026 · 7.26
- Idea: walk a gallery flooded with his pond.
- Moment: the gallery floor is water reflecting type and paintings; ends inside the canvas.
- Images: painterly scene art, public-domain paintings, 3D gallery with water reflection.
- Carries: water, serif numerals, year counter.
- Agent: gallery, water and paintings fully reproducible.

### casa-momo — https://www.casamomo.at/
SOTD 2 Dec 2026 · 7.61
- Idea: boutique apartments as a home. Moment: wordmark split across a full-screen home film.
- Images: warm photography and video, object cut-outs. Carries: cream on deep olive.
- Agent: cannot make the photography; that is what carries it.

### daddy-yankee — https://daddyyankee.com/
SOTD 1 Dec 2026 · 7.42
- Idea: thirty years as a printed career timeline.
- Moment: huge condensed years and words cut against full-colour blocks and portraits.
- Images: artist photography, cut-outs, clouds, condensed type.
- Carries: three print colours, year markers. Agent: type system yes; archive no.

### huxley-saga — https://www.huxleysaga.com/
SOTD 26 Nov 2026 · 7.35
- Idea: a sci-fi universe. Moment: giant wordmark over film of the world.
- Images: cinematic CGI concept art and film. Carries: mono data type, character files.
- Agent: cannot produce this art; layout yes.

### 197-historias-ilustradas — https://www.197historiasilustradas.com/
SOTD 20 Nov 2026 · 7.3
- Idea: 197 disappeared people, each drawn by a different illustrator.
- Moment: a count rises to 197, then an endless draggable field of portraits.
- Images: 197 commissioned portraits. Carries: typewriter mono, numbers.
- Agent: the field and counter yes; the portraits are the work.

### sweet-tape — https://sweet-tape.com/
SOTD 17 Nov 2026 · 7.36
- Idea: a tape maker that "sticks by you".
- Moment: tape rolls tumble as stickers; photos are taped to the page.
- Images: product renders, photography, paper textures, hand notes.
- Carries: tape is the layout device everywhere; "pull me" tab.
- Agent: highly reproducible: render the product, texture the paper.

### santal — https://santalarch.com/
SOTD 15 Nov 2026 · 7.25
- Idea: architecture as perception. Moment: a room built from flying words, then the real room.
- Images: type in 3D space, one photoreal CGI interior. Carries: black/bone, one grid.
- Agent: fully reproducible.

### delta-cafes — https://deltacafes.com/en
SOTD 13 Nov 2026 · 7.33
- Idea: from origin to cup. Moment: film of a hand picking coffee cherries.
- Images: film, archive photos, pack shots, line icons of the cycle. Carries: brand red triangle.
- Agent: pack renders yes; film no.

### auge-experience — https://auge-xp.com/
SOTD 12 Nov 2026 · 7.33
- Idea/moment: a staggered ribbon of saturated campaign images sliding over a huge wordmark.
- Images: campaign photography. Carries: single screen. Agent: layout yes; images no.

### spyker-cars — https://www.spykercars.com/
SOTD 30 Oct 2026 · 7.31
- Idea/moment: tight film of tail lights and lattice detail.
- Images: car photography and film, heritage photos. Carries: condensed caps, lattice.
- Agent: detail renders possible; this car no.

### agrumea-farm — https://www.agrumeafarm.it/en (*partial*)
SOTD 5 Nov 2026 · 7.33
- Idea/moment: jars swing on an arc over a turning sentence; cut-paper fruit loader.
- Images: product renders, flat cut-paper shapes. Carries: fruit silhouettes on labels.
- Agent: fully reproducible.

### forge-automotive — https://forgeautomotive.co.uk/
SOTD 25 Oct 2026 · 7.24
- Idea/moment: macro stitching and exhausts in near-black, "For those who refuse ordinary".
- Images: detail photography or renders. Carries: tall serif, one black texture.
- Agent: macro renders are realistic here.

### miu-miu-a-house-that-we-shaped — https://immersivebags.miumiu.com/ (*partial*)
SOTD 25 Aug 2026 · 7.41
- Idea: explore a painted house to find bags. Moment: pick up the notebook in the room.
- Images: soft 3D room with hand-painted doors. Carries: rooms, stationery UI.
- Agent: a room of this quality is reachable with Blender plates and hotspots.

### decathlon-yestalgia — https://decathlonyestalgia.com/
SOTD 28 Aug 2026 · 7.33
- Idea: a 1976 throwback collection. Moment: 80s shapes and character stickers over film.
- Images: fashion film and photo, commissioned stickers. Carries: stickers, shadows, grids.
- Agent: flat shapes yes; illustration and models no.

### the-tuscan-journey-begins — https://weekend-mm-2026-pasticcino-bag-master.monogrid.io/en/ (*partial*)
SOTD 13 Sep 2026 · 7.27
- Idea: the bag takes a train through Tuscany. Moment: the compartment window moving.
- Images: rendered compartment, painted landscape. Carries: ticket/film frames.
- Agent: fully reachable: one room render, one scrolling landscape.

### white-desert — https://white-desert.com/
SOTD 11 Sep 2026 · 7.31
- Idea: luxury Antarctica. Moment: huge "ANTARCTICA" under changing expedition film.
- Images: expedition film and photography. Carries: thin column rules, ice textures.
- Agent: cannot; the footage is the site.

### aardvark-book-club — https://aardvarkbookclub.com/
SOTD 30 Aug 2026 · 7.2
- Idea: unbox stories. Moment: a 3D box and books turning over flat blobs.
- Images: 3D box, book covers, doodle illustration. Carries: loud flat colour, wavy shapes.
- Agent: highly reproducible.

### usavionix — https://www.usavionix.com/
SOTD 9 Sep 2026 · 7.41
- Idea: one drone, then the swarm. Moment: one aircraft over terrain becomes a network.
- Images: 3D aircraft over aerial plate. Carries: the same object from hero to specs to swarm.
- Agent: fully reproducible with a modelled craft and a terrain plate.

### monument — https://monument.tv/
SOTD 10 Dec 2026 · 7.43
- Idea: TV company from Utah. Moment: diagonal wedge wipes cut film into huge headlines.
- Images: show footage, landscape photography, condensed type. Carries: the wedge and three reds.
- Agent: wipes and type yes; footage no.

## Tags used for the counts

Open = first screen is dominated by a picture or scene, not text (Y yes, P partly, N no).
Thread = one visual device or world is carried through what was seen. Input = the visitor needs
more than scrolling for the main moment. These three are my judgement from the frames.

| slug | tier | open | thread | input | 3d | photo | illus | score |
|---|---|---|---|---|---|---|---|---|
| lando-norris | Y | Y | Y | N | 1 | 1 | 0 | 8.18 |
| messenger | Y | Y | Y | Y | 1 | 0 | 0 | 7.92 |
| scout-motors | Y | Y | P | N | 1 | 1 | 0 | 7.6 |
| igloo-inc | Y | Y | Y | N | 1 | 0 | 0 | 7.92 |
| grids-1 | M | N | Y | N | 0 | 1 | 0 | 7.63 |
| santioni-spirits | M | P | Y | Y | 0 | 0 | 1 | 8.09 |
| why-zero | M | Y | Y | Y | 1 | 0 | 0 | 7.73 |
| era-residence | M | Y | P | N | 1 | 1 | 0 | 7.61 |
| lama-lama-2 | M | N | P | N | 0 | 1 | 0 | 7.51 |
| son-daven | M | Y | Y | N | 1 | 1 | 1 | 7.62 |
| floema | M | P | P | N | 0 | 1 | 0 | 7.65 |
| oryzo-ai | M | Y | Y | N | 1 | 1 | 0 | 7.86 |
| the-renaissance-edition | M | Y | Y | N | 1 | 0 | 1 | 7.92 |
| brunos-portfolio | M | Y | Y | Y | 1 | 0 | 0 | 8.11 |
| mindmarket | M | Y | Y | N | 0 | 1 | 1 | 7.85 |
| ponpon-mania | M | Y | Y | Y | 0 | 0 | 1 | 7.64 |
| terminal-industries | M | Y | P | N | 1 | 0 | 0 | 7.68 |
| tracing-art | M | P | Y | N | 0 | 1 | 0 | 7.68 |
| montfort | M | Y | Y | N | 1 | 0 | 0 | 7.62 |
| anime-js | M | Y | Y | N | 1 | 0 | 0 | 7.62 |
| immersive-garden-website | M | P | Y | N | 1 | 0 | 0 | 8.0 |
| siena-film-foundation | M | P | P | N | 0 | 1 | 0 | 7.9 |
| oui-will-2 | D | Y | N | N | 1 | 1 | 0 | 7.36 |
| the-aviator | D | Y | Y | Y | 1 | 0 | 0 | 7.44 |
| autopilot | D | Y | P | N | 1 | 1 | 0 | 7.62 |
| dwell-a-new-way-home | D | Y | N | N | 1 | 1 | 0 | 7.32 |
| no-mercy-michel | D | Y | Y | Y | 1 | 0 | 0 | 7.45 |
| monet-100 | D | Y | Y | N | 1 | 0 | 1 | 7.26 |
| casa-momo | D | Y | N | N | 0 | 1 | 0 | 7.61 |
| daddy-yankee | D | Y | P | N | 0 | 1 | 0 | 7.42 |
| huxley-saga | D | Y | Y | N | 1 | 0 | 1 | 7.35 |
| 197-historias-ilustradas | D | N | Y | N | 0 | 0 | 1 | 7.3 |
| sweet-tape | D | Y | Y | N | 1 | 1 | 0 | 7.36 |
| santal | D | N | P | N | 1 | 0 | 0 | 7.25 |
| delta-cafes | D | Y | N | N | 0 | 1 | 0 | 7.33 |
| auge-experience | D | Y | N | N | 0 | 1 | 0 | 7.33 |
| spyker-cars | D | Y | N | N | 0 | 1 | 0 | 7.31 |
| agrumea-farm | D | Y | P | N | 1 | 0 | 1 | 7.33 |
| forge-automotive | D | N | N | N | 0 | 1 | 0 | 7.24 |
| miu-miu | D | Y | Y | Y | 1 | 0 | 0 | 7.41 |
| decathlon-yestalgia | D | Y | Y | N | 0 | 1 | 1 | 7.33 |
| tuscan-journey | D | Y | Y | Y | 1 | 0 | 0 | 7.27 |
| white-desert | D | Y | N | N | 0 | 1 | 0 | 7.31 |
| aardvark-book-club | D | Y | P | N | 1 | 0 | 1 | 7.2 |
| usavionix | D | Y | Y | N | 1 | 0 | 0 | 7.41 |
| monument | D | Y | P | N | 0 | 1 | 0 | 7.43 |

Tier: Y annual winner or SOTY list, M Sites of the Month, D Site of the Day.

## Patterns (counts over the 46)

| Pattern | Sites of 46 |
|---|---|
| 3D (real-time or rendered) is a main ingredient | 28 |
| Photography or film is a main ingredient | 24 |
| Illustration is a main ingredient | 11 |
| None of the three (type, SVG, shader only) | 0 |
| First screen dominated by a picture or scene (yes / partly / no) | 36 / 5 / 5 |
| One device or world carried through (yes / partly / no) | 26 / 12 / 8 |
| Main moment needs more than scrolling | 9 |

### What separates SOTM/annual from ordinary SOTD

| | SOTM and annual (22) | SOTD only (24) |
|---|---|---|
| Mean score | 7.79 | 7.36 |
| One device carried through: yes | 16 (72%) | 10 (41%) |
| One device carried through: no | 0 | 8 |
| Needs more than scrolling | 5 | 4 |
| 3D a main ingredient | 14 | 14 |

Read together: an ordinary Site of the Day is very often a conventional scroll page with a hero,
a statement paragraph, sections and a big footer, carried by excellent pictures. The monthly and
annual winners mostly hold one idea so hard that it decides the imagery, the transitions and the
copy: grids performs grids, Santioni is a comic, Oryzo keeps one joke, Getty follows one painting,
anime.js keeps one dial. Scores match: the gap between the groups is about 0.4 of a point.

### Other observations

- **Nothing in the 46 gets by on type, SVG and shader gradients alone.** Every one shows 3D,
  photography, film or illustration. Even the type-led ones (grids, lama, santal, 197) depend on
  photographs, work images, a rendered room or 197 drawings.
- **The first screen is a picture**, usually one large subject or a whole scene, with the headline
  set on, behind or around it.
- **Type behind or across the subject** is repeated: daddy-yankee, casa-momo, white-desert,
  dwell, aviator, sweet-tape.
- **Small mono labels are common in winners** (igloo, anime, huxley, usavionix, 197, oui-will,
  terminal among them). There they carry real data: dates, specs, counts.
- **A serif accent inside a sans headline appears at the top**: lando (SOTY) does it. I saw no
  *italic* accent word of that kind in any of the 46.
- **Palettes come off the subject** (helmet lime, tape green, coffee brown, pond blue), usually
  two or three colours held everywhere.
- **Font bans do not track winners**: mindmarket (SOTM) sets body copy in Inter.
- **Loaders are a risk**: several winners showed nothing for 10 to 30 s here (messenger, dwell,
  aardvark, usavionix, era-residence, terminal). A blind juror or a screenshot sees that.

## Imagery an agent can make on this machine

Checked: Blender 5.3.1 and 5.2 LTS on the Windows side (runs headless from WSL, Cycles with
OptiX on an RTX 2070 8 GB), ffmpeg 9.0.3, Python with Pillow, Playwright Chromium, public CC0
downloads from Poly Haven without a key. Houdini is installed and was not tried. No ImageMagick,
GIMP, Inkscape, numpy, torch or image-generation model was found, so no generative imagery was
tested.

Proved (files in `captures/_render/`):

| Route | Result | Cost |
|---|---|---|
| Procedural scene, code only (`coast/plate.png`) | sunset sea, rock stacks, lighthouse | 43 s at 1920×1200 |
| CC0 photoscans + HDRI (`still/plate.png`) | photoreal camera still life with depth of field | 51 s |
| Layered plate (`coast/bg.png` + `fg.png`) | headline between rock and sky, no tearing | 2 renders |
| Scroll sequence (`seq/`) | 48-frame camera move as WebP and MP4 | see below |

Failures met and what they mean:
- Depth-map displacement doubled the silhouettes as soon as the offset passed about 1% of width.
  Separate background and foreground layers fixed it.
- The downloaded camera model carries a real maker's name on the body. Look at every downloaded
  asset for brands before it goes on a client's page.
- The first still life left most props out of frame. Only looking at the render showed it.
- Headless Chromium had no WebGL2 or fell back to SwiftShader. A headed window parked off-screen
  with `GALLIUM_DRIVER=d3d12` and `MESA_D3D12_DEFAULT_ADAPTER_NAME=NVIDIA` reached the GPU;
  without the adapter name it fell back to software.

## The comparison video (Afterglow, four models, no skill)

From the frames and the English captions of https://youtu.be/sJKr_hRTdeg?t=819:

- A: liked for its code-drawn pixel landscape; lost because "everything else" was "super plain,
  super boring".
- B: "I don't even know what it is I'm supposed to be looking at", graphics called terrible,
  sections repeating.
- C: credited for taking a risk and showing what the product does.
- D: won "no contest" on colour, on many different rich pictures and on things to click that used
  one invented trip throughout. Its footer was disliked.

So the bar to beat is: a readable picture up top, the same picture quality all the way down, and
the product shown working.

## Testing the coordinator's diagnosis

1. *The skill teaches recognisable AI habits.* Right for the audience that will judge: in the
   comparison video the presenter calls out both the italic serif headline and the eyebrow line
   unprompted. Not right as a rule of design: mono labels are common in winners and the SOTY uses a
   serif accent. The fault is prescribing them for every brand.
2. *Fixed menus make every brand a remix.* Supported. Palettes in the 46 come off the subject and
   no two look like a row from the old table. The old archetypes also miss the commonest SOTM
   moves: illustration worlds, one repeated object, collage, performing the subject.
3. *Defaults to type, shaders and SVG, so no rich imagery.* Strongly supported: 0 of 46 win that
   way. It is the largest fault.
4. *13,000 words, no pictures, engineering competes with concept.* Supported on the word count and
   on reading it: most of the text is code. Whether length itself harms output I did not test.
5. *The reference board and prototype step is the best part; menus pull it back.* Partly. The step
   is right, but it asked for prototypes of an *interaction*. In the winners the picture does at
   least as much work as the interaction (37 of 46 need nothing but scroll and are carried by
   imagery and one idea), so prototypes must be judged with their imagery in place.

Also wrong in the old skill: it rejects "3D beside text reacting to scroll" and the ordinary
hero-statement-sections shape outright, yet ordinary SOTD winners ship that shape routinely; and
it assumes the agent has no GPU, which was false here.
