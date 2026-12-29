# Build

Bun only. Check current docs (Context7 if available) before writing any library API.

```bash
# Astro
bun create astro@latest my-site && cd my-site && bunx astro add react tailwind
# TanStack Start (React, one persistent canvas across routes)
bunx @tanstack/cli@latest create my-site --package-manager bun -y

bun add gsap @gsap/react lenis three @react-three/fiber @react-three/drei
```

Lucide (`lucide-react` or `@lucide/astro`) for functional icons only.

One frame loop drives scrolling and animation:

```ts
const lenis = new Lenis({ autoRaf: false });
lenis.on('scroll', ScrollTrigger.update);
gsap.ticker.add((time) => lenis.raf(time * 1000));
gsap.ticker.lagSmoothing(0);
```

Scenes that change with scroll: one number drives picture and words, with no tween or threshold.

```ts
const ease = (t: number) => t * t * (3 - 2 * t);
const unit = gsap.utils.clamp(0, 1);
ScrollTrigger.create({ trigger, start: 'top top', end: 'bottom bottom', onUpdate: ({ progress }) => {
  const at = progress * (blocks.length - 1);            // 0, 1, 2 ... one per scene
  const i = Math.floor(at);
  stage.set(i + ease(unit((at - i - 0.2) / 0.6)));      // rest, eased move, rest
  blocks.forEach((el, k) => gsap.set(el, {
    autoAlpha: ease(unit((0.5 - Math.abs(at - k)) * 4)), y: (k - at) * 40 }));
}});
```

Split text with `autoSplit: true` and create the tween inside `onSplit`, returning it, or a late
font load leaves the animation on stale lines.

## Check before delivery

1. **The first screen is a picture within about two seconds.** Ship the hero as a real `<img>`
   and fade the canvas in over it. No loader that holds a black screen: several real winners did,
   and a juror sees nothing.
2. **Reduced motion keeps the pictures.** Markup starts in its visible end state; motion lives in
   `gsap.matchMedia('(prefers-reduced-motion: no-preference)')`. 3D still renders, as still poses.
   Many people have animation off without knowing. Capture with `look.mjs --reduced`.
3. **Every gate has a way through** for keyboard and click: hold, draw and drag need a skip.
4. **Phones get their own crop**, no sideways scroll at 390 px, 44 px touch targets.
5. **Text over pictures stays readable** at every pointer and scroll position: 4.5:1, or 3:1 for
   large type. Add a scrim or move the type.
6. **Large type is not clipped**: check descenders inside masked line reveals.
7. **Leaving a page tears down** ScrollTriggers, SplitText and WebGL resources.
8. **One WebGL canvas**, device pixel ratio capped at 2, paused when hidden.
9. **Images are WebP or AVIF at the size shown**; hero eager with `fetchpriority="high"`.
10. **Sound is off until pressed**, made with Web Audio, with a visible toggle.
11. **No freeze while scrolling.** `scroll.mjs` names the slowest frames. Make textures and shaders
    before the section that needs them arrives.
12. **Judge the production build** (`bun run build`, then preview), and read `report.json` for
    errors and broken images.
