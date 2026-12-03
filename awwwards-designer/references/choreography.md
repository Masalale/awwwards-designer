# Choreography: Award-Grade GSAP 3.13+, Transitions & Tactile Interactions

Generic sites fade elements in when they hit `top 80%`. Award sites **direct tempo, weight, and physical response** using custom brand curves, masked typography, velocity-driven media, and seamless spatial transitions.

Every animation runs **inside** `gsap.matchMedia()` matching `(prefers-reduced-motion: no-preference)`. Markup starts in its final, readable state.

---

## 1. Custom Brand Physics (CustomEase)

Never use default `ease: "power2.out"` everywhere. Register **3 signature brand curves** derived from `DIRECTION.md` once at app boot:

```ts
import { CustomEase } from 'gsap/CustomEase';

// Example: Luxury Obsidian / Heavy Architectural (fast release, long sculptural settle)
CustomEase.create('brand-reveal',     'M0,0 C0.12,0.8 0.18,1 1,1');
CustomEase.create('brand-curtain',    'M0,0 C0.76,0 0.24,1 1,1');
CustomEase.create('brand-interact',   'M0,0 C0.22,1 0.36,1 1,1');

// Alternative: Crisp Kinetic Brutalist (snappy whip, zero mush)
// CustomEase.create('brand-reveal',  'M0,0 C0.08,0.92 0.12,1 1,1');
```

---

## 2. Choreographed Entrance Curtain (< 1.8s Total, Zero Hostile Waits)

A real SOTD opening feels like a cinema curtain lifting - fast, once per session (`sessionStorage`), never blocking content under reduced motion or for >2s.

```ts
export function runOpeningCurtain(onRevealHero: () => void): void {
  const curtain = document.getElementById('opening-curtain');
  const counter = document.getElementById('opening-counter');
  if (!curtain || sessionStorage.getItem('awd_entered')) {
    curtain?.remove();
    onRevealHero();
    return;
  }
  sessionStorage.setItem('awd_entered', '1');

  const progress = { val: 0 };
  const tl = gsap.timeline({
    onComplete: () => { curtain.remove(); },
  });

  tl.to(progress, {
    val: 100,
    duration: 0.95,
    ease: 'brand-curtain',
    onUpdate: () => {
      if (counter) counter.textContent = String(Math.round(progress.val)).padStart(3, '0');
    },
  })
  .to(curtain, {
    clipPath: 'inset(0% 0% 100% 0%)',
    duration: 0.85,
    ease: 'brand-curtain',
  }, '-=0.1')
  .add(onRevealHero, '-=0.55'); // Hero typography begins rising BEFORE curtain finishes clearing!
}
```

---

## 3. Descender-Safe SplitText 3.13+ Masked Line Reveals

`SplitText.create` with `mask: "lines"` and `autoSplit: true` handles responsive reflows and font swaps automatically. Remember HS-7: `.line-mask` carries `padding-bottom: 0.18em; margin-bottom: -0.18em;`.

```ts
export function createMaskedHeadline(selector: string, scrollTriggered = true) {
  const el = document.querySelector<HTMLElement>(selector);
  if (!el) return () => {};

  const split = SplitText.create(el, {
    type: 'lines,words',
    linesClass: 'line',
    mask: 'lines',
    autoSplit: true,
    onSplit(self) {
      return gsap.from(self.lines, {
        yPercent: 112,
        rotateZ: 1.5,
        transformOrigin: '0% 100%',
        duration: 1.15,
        stagger: 0.085,
        ease: 'brand-reveal',
        ...(scrollTriggered
          ? { scrollTrigger: { trigger: el, start: 'top 84%', once: true } }
          : {}),
      });
    },
  });

  return () => split.revert();
}
```

---

## 4. Cinema-Grade Scroll Choreography

### A. Curtain-Unveil + Counter-Scale Photography (The Luxury Standard)
Images never just fade in. The frame wipes open with `clip-path` while the inner image scales down from `1.18 → 1.0`, creating optical depth:

```ts
document.querySelectorAll<HTMLElement>('[data-media-reveal]').forEach((wrap) => {
  const img = wrap.querySelector('img, video, canvas');
  const tl = gsap.timeline({
    scrollTrigger: { trigger: wrap, start: 'top 82%', once: true },
  });
  tl.fromTo(wrap,
    { clipPath: 'inset(100% 0% 0% 0%)' },
    { clipPath: 'inset(0% 0% 0% 0%)', duration: 1.2, ease: 'brand-curtain' },
  );
  if (img) {
    tl.fromTo(img,
      { scale: 1.18 },
      { scale: 1.0, duration: 1.4, ease: 'brand-reveal' },
      '<',
    );
  }
});
```

### B. Pinned Horizontal Lookbook with Scroll-Velocity Skew (Desktop Only)
Default CSS stacks items cleanly vertically for mobile, no-JS, and reduced motion. Above `1024px`, ScrollTrigger pins the stage, scrubs horizontally, and tilts cards proportionally to `studioState.smoothVelocity`:

```ts
export function mountHorizontalAct(containerSel: string): () => void {
  const mm = gsap.matchMedia();
  mm.add('(prefers-reduced-motion: no-preference) and (min-width: 1024px)', () => {
    const container = document.querySelector<HTMLElement>(containerSel);
    const track = container?.querySelector<HTMLElement>('[data-h-track]');
    if (!container || !track) return;

    container.classList.add('h-active'); // flex row + height: 100vh/100dvh
    const skewTo = gsap.quickTo(track.children, 'skewX', { duration: 0.35, ease: 'power3.out' });

    const tween = gsap.to(track, {
      x: () => -(track.scrollWidth - container.clientWidth),
      ease: 'none',
      scrollTrigger: {
        trigger: container,
        pin: true,
        scrub: 0.8,
        start: 'top top',
        end: () => `+=${track.scrollWidth - container.clientWidth}`,
        invalidateOnRefresh: true,
        anticipatePin: 1,
        onUpdate: (self) => {
          const clampSkew = gsap.utils.clamp(-6, 6, self.getVelocity() / -320);
          skewTo(clampSkew);
        },
      },
    });

    return () => {
      tween.kill();
      gsap.set(track.children, { clearProps: 'skewX' });
      container.classList.remove('h-active');
    };
  });
  return () => mm.revert();
}
```

### C. Monumental Sticky Footer Curtain Reveal
Place the `<footer>` at `z-0` with `position: sticky; bottom: 0;` behind `<main class="relative z-10 bg-canvas">` (desktop only via `lg:sticky lg:bottom-0`), so the final section lifts upward like a stage curtain to reveal the giant footer wordmark underneath.

### D. GSAP Flip Shared-State Morphs (Filters, Lightboxes, Index → Detail)
When switching layout views or opening a case study preview, capture state with `Flip.getState(targets)`, mutate DOM/classes, and run `Flip.from(state, { duration: 0.75, ease: 'brand-curtain', absolute: true, scale: true })`.

---

## 5. Continuous Route Transitions (Curved / Curtain Wipe)

No hard cuts. Exits finish in ≤400ms so navigation feels instantaneous yet cinematic.

- **Astro (`astro:before-preparation` + `astro:page-load`):** Wrap `event.loader` to animate `#transition-curtain` from `inset(100% 0 0 0)` → `inset(0% 0 0 0)` (`0.38s`, `brand-curtain`), await `originalLoader()`, then on `astro:page-load` wipe away to `inset(0 0 100% 0)`.
- **TanStack Start:** Set `defaultViewTransition: false` when using a GSAP curtain; subscribe once in `__root.tsx` to `onBeforeNavigate` (cover) and `onRendered` (reveal), inside `gsap.matchMedia()`. Or keep `defaultViewTransition: true` for native View Transition shared-element morphs (`view-transition-name: project-${id}`).

---

## 6. Contextual Brand Cursor (Fine Pointer Only)

Never ship a generic laggy dot with no purpose. Give the cursor **contextual intelligence** via `data-cursor="VIEW"` / `data-cursor="DRAG"` / `data-cursor="PLAY"` attributes on interactive targets. Disabled completely on `(pointer: coarse)` and `(prefers-reduced-motion: reduce)`.

```ts
export function bindContextualCursor(): () => void {
  const el = document.getElementById('studio-cursor');
  if (!el) return () => {};
  const label = el.querySelector<HTMLElement>('[data-cursor-label]');

  const mm = gsap.matchMedia();
  mm.add('(prefers-reduced-motion: no-preference) and (pointer: fine)', () => {
    gsap.set(el, { xPercent: -50, yPercent: -50, opacity: 0 });
    const xTo = gsap.quickTo(el, 'x', { duration: 0.24, ease: 'power3.out' });
    const yTo = gsap.quickTo(el, 'y', { duration: 0.24, ease: 'power3.out' });

    const onMove = (e: PointerEvent) => {
      gsap.to(el, { opacity: 1, duration: 0.2, overwrite: 'auto' });
      xTo(e.clientX);
      yTo(e.clientY);
      const target = (e.target as Element | null)?.closest<HTMLElement>('[data-cursor]');
      if (target) {
        if (label) label.textContent = target.dataset.cursor ?? '';
        el.dataset.state = 'labeled';
      } else {
        if (label) label.textContent = '';
        el.dataset.state = 'idle';
      }
    };
    const onLeave = () => gsap.to(el, { opacity: 0, duration: 0.2 });

    window.addEventListener('pointermove', onMove, { passive: true });
    document.addEventListener('pointerleave', onLeave);
    return () => {
      window.removeEventListener('pointermove', onMove);
      document.removeEventListener('pointerleave', onLeave);
    };
  });
  return () => mm.revert();
}
```
