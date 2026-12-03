# Creative Architecture: Unified Stack & Zero-Leak Lifecycle

Design, motion, and WebGL share one architecture from line 1. Always verify current CLI & package APIs via **Context7** before running scaffold or integration code.

---

## 1. Framework Scaffolding (Bun Only)

- **Astro** (editorial, multi-page, high-speed islands + `<ClientRouter />`):
  ```bash
  bun create astro@latest . -- --template basics --typescript strict --install --skip-houston
  bunx astro add react tailwind
  ```
- **TanStack Start** (continuous-surface React experience, persistent WebGL `<Canvas>` across route changes):
  ```bash
  bunx @tanstack/cli@latest create <app-name> --package-manager bun -y
  ```
- **Core Creative Packages (by Tier):**
  - Any tier, only when the build needs functional icons (HS-12): `bun add lucide-react` (TanStack Start) or `bun add @lucide/astro` (Astro).
  - Tier 1: Tailwind v4 (built-in) + Fontsource packages.
  - Tier 2: `bun add gsap @gsap/react lenis`
  - Tier 2.5–3: `bun add gsap @gsap/react lenis three @types/three` (add `@react-three/fiber @react-three/drei` for React scene graphs).

Configure all design tokens directly in `src/styles/global.css` using Tailwind v4 `@theme` - never create `tailwind.config.js`.

---

## 2. The Shared Motion & Scroll-Velocity Bus (`src/lib/studio-bus.ts`)

Both GSAP choreography and WebGL shaders read from **one single reactive state object** updated once per frame. Zero React re-renders on scroll (`0` `useState` calls inside RAF).

```ts
// src/lib/studio-bus.ts - Plain mutable ref read by GSAP, shaders, and R3F useFrame()
export const studioState = {
  scrollY: 0,
  scrollLimit: 1,
  progress: 0,        // 0..1 normalized page progress
  velocity: 0,        // raw Lenis velocity
  smoothVelocity: 0,  // damped velocity for shader/skew distortion
  pointerX: 0,        // normalized -1..1
  pointerY: 0,        // normalized -1..1
  smoothX: 0,
  smoothY: 0,
  activeRoute: '/',
  webglReady: false,
  reducedMotion: false,
};

export function damp(current: number, target: number, lambda: number, dt: number): number {
  return current + (target - current) * (1 - Math.exp(-lambda * dt));
}
```

---

## 3. Zero-Leak Lifecycle: Astro (`src/layouts/Layout.astro`)

Astro swaps the DOM on client navigation. Persistent layers (`transition:persist`) - film grain, custom cursor, transition curtain, sound toggle, and optional persistent WebGL canvas - stay mounted and bind **once** at module scope. Page-level animations register via `src/lib/motion-registry.ts` and tear down cleanly on `astro:before-swap`.

### `src/lib/motion-registry.ts`
```ts
export type MotionSetup = () => void | (() => void);
const registry = new Map<string, { selector: string; setup: MotionSetup }>();
const cleanups: Array<() => void> = [];

export function registerMotion(id: string, selector: string, setup: MotionSetup): void {
  registry.set(id, { selector, setup });
}

export function runMotionSetups(): void {
  for (const { selector, setup } of registry.values()) {
    if (!document.querySelector(selector)) continue;
    const cleanup = setup();
    if (typeof cleanup === 'function') cleanups.push(cleanup);
  }
}

export function teardownMotionSetups(): void {
  while (cleanups.length > 0) cleanups.pop()?.();
}
```

### `src/layouts/Layout.astro` (Core Script Block)
```astro
---
import { ClientRouter } from 'astro:transitions';
import '../styles/global.css';
interface Props { title: string; description?: string; }
const { title, description = '' } = Astro.props;
---
<!doctype html>
<html lang="en" transition:animate="none">
  <head>
    <meta charset="utf-8" />
    <meta name="viewport" content="width=device-width, initial-scale=1" />
    <meta name="description" content={description} />
    <title>{title}</title>
    <ClientRouter />
  </head>
  <body class="bg-canvas text-ink antialiased selection:bg-accent selection:text-canvas">
    <a href="#main-content" class="sr-only focus:not-sr-only focus:fixed focus:top-4 focus:left-4 focus:z-[9999] focus:bg-ink focus:text-canvas focus:px-4 focus:py-2">
      Skip to content
    </a>

    <!-- Persistent Studio Surface Layers -->
    <div class="film-grain" transition:persist="grain" aria-hidden="true"></div>
    <div id="transition-curtain" class="fixed inset-0 z-[9500] pointer-events-none bg-ink" style="clip-path: inset(100% 0 0 0)" transition:persist="curtain" aria-hidden="true"></div>
    <div id="studio-cursor" class="studio-cursor" transition:persist="cursor" aria-hidden="true"></div>

    <!-- Tier 2.5–3 Persistent WebGL Stage (mount once, zero re-context on route swap) -->
    <!-- <canvas id="studio-webgl" class="fixed inset-0 -z-10 h-full w-full pointer-events-none" transition:persist="webgl" aria-hidden="true"></canvas> -->

    <slot />

    <script>
      import { gsap } from 'gsap';
      import { ScrollTrigger } from 'gsap/ScrollTrigger';
      import { SplitText } from 'gsap/SplitText';
      import { CustomEase } from 'gsap/CustomEase';
      import Lenis from 'lenis';
      import { studioState, damp } from '../lib/studio-bus';
      import { runMotionSetups, teardownMotionSetups } from '../lib/motion-registry';

      gsap.registerPlugin(ScrollTrigger, SplitText, CustomEase);
      gsap.ticker.lagSmoothing(0);

      let lenis: Lenis | null = null;
      let mm: ReturnType<typeof gsap.matchMedia> | null = null;
      let active = false;

      const tickStudio = (time: number, deltaTime: number): void => {
        lenis?.raf(time * 1000);
        const dt = Math.min(deltaTime / 1000, 0.05);
        studioState.smoothVelocity = damp(studioState.smoothVelocity, studioState.velocity, 8, dt);
        studioState.smoothX = damp(studioState.smoothX, studioState.pointerX, 10, dt);
        studioState.smoothY = damp(studioState.smoothY, studioState.pointerY, 10, dt);
        studioState.velocity *= 0.92;
      };

      // Pointer feed (module scope: bound once)
      window.addEventListener('pointermove', (e) => {
        studioState.pointerX = (e.clientX / window.innerWidth) * 2 - 1;
        studioState.pointerY = -(e.clientY / window.innerHeight) * 2 + 1;
      }, { passive: true });

      function init(): void {
        if (active) return;
        active = true;
        studioState.activeRoute = window.location.pathname;

        mm = gsap.matchMedia();
        mm.add('(prefers-reduced-motion: no-preference)', () => {
          studioState.reducedMotion = false;
          lenis = new Lenis({ autoRaf: false, syncTouch: false, lerp: 0.09 });
          lenis.on('scroll', (e: any) => {
            studioState.scrollY = e.animatedScroll ?? window.scrollY;
            studioState.scrollLimit = Math.max(1, e.limit ?? document.documentElement.scrollHeight - window.innerHeight);
            studioState.progress = studioState.scrollY / studioState.scrollLimit;
            studioState.velocity = e.velocity ?? 0;
            ScrollTrigger.update();
          });

          gsap.ticker.add(tickStudio);
          runMotionSetups();
          ScrollTrigger.refresh();

          return () => {
            teardownMotionSetups();
            gsap.ticker.remove(tickStudio);
            lenis?.destroy();
            lenis = null;
          };
        });

        mm.add('(prefers-reduced-motion: reduce)', () => {
          studioState.reducedMotion = true;
        });

        // Accessibility: focus main h1 after route swap
        const h1 = document.querySelector<HTMLElement>('main h1');
        if (h1) { h1.tabIndex = -1; h1.focus({ preventScroll: true }); }
      }

      function teardown(): void {
        if (!active) return;
        active = false;
        mm?.revert();
        mm = null;
        ScrollTrigger.getAll().forEach((st) => st.kill());
      }

      // QA Telemetry Handle (read by Director QA)
      if (import.meta.env.DEV || import.meta.env.PUBLIC_MOTION_DEBUG) {
        (window as any).__awd = {
          get lenis() { return lenis ? 1 : 0; },
          get scrollTriggers() { return ScrollTrigger.getAll().length; },
          get state() { return studioState; },
        };
      }

      document.addEventListener('astro:page-load', init);
      document.addEventListener('astro:before-swap', teardown);
    </script>
  </body>
</html>
```

---

## 4. Zero-Leak Lifecycle: TanStack Start (`src/routes/__root.tsx`)

TanStack Start keeps the root React tree mounted across route transitions - making it the premier architecture for **Tier 3 persistent WebGL/R3F worlds** where the 3D camera flies continuously from route to route with zero canvas reload.

```tsx
// src/routes/__root.tsx (key engine hooks)
import { useEffect, useLayoutEffect, lazy, Suspense } from 'react';
import { HeadContent, Outlet, Scripts, createRootRoute, useRouter } from '@tanstack/react-router';
import { gsap } from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { SplitText } from 'gsap/SplitText';
import { CustomEase } from 'gsap/CustomEase';
import Lenis from 'lenis';
import { studioState, damp } from '../lib/studio-bus';

gsap.registerPlugin(ScrollTrigger, SplitText, CustomEase);

// Lazy-loaded Tier 3 persistent R3F stage (keeps initial JS bundle lean!)
const StudioStage = lazy(() => import('../components/webgl/StudioStage'));

let lenisCount = 0;

function StudioEngine() {
  const router = useRouter();

  useLayoutEffect(() => {
    const onPointer = (e: PointerEvent) => {
      studioState.pointerX = (e.clientX / window.innerWidth) * 2 - 1;
      studioState.pointerY = -(e.clientY / window.innerHeight) * 2 + 1;
    };
    window.addEventListener('pointermove', onPointer, { passive: true });

    const mm = gsap.matchMedia();
    mm.add('(prefers-reduced-motion: no-preference)', () => {
      studioState.reducedMotion = false;
      const lenis = new Lenis({ autoRaf: false, syncTouch: false, lerp: 0.09 });
      lenisCount += 1;

      lenis.on('scroll', (e: any) => {
        studioState.scrollY = e.animatedScroll ?? window.scrollY;
        studioState.scrollLimit = Math.max(1, e.limit ?? document.documentElement.scrollHeight - window.innerHeight);
        studioState.progress = studioState.scrollY / studioState.scrollLimit;
        studioState.velocity = e.velocity ?? 0;
        ScrollTrigger.update();
      });

      const tick = (time: number, dtMs: number) => {
        lenis.raf(time * 1000);
        const dt = Math.min(dtMs / 1000, 0.05);
        studioState.smoothVelocity = damp(studioState.smoothVelocity, studioState.velocity, 8, dt);
        studioState.smoothX = damp(studioState.smoothX, studioState.pointerX, 10, dt);
        studioState.smoothY = damp(studioState.smoothY, studioState.pointerY, 10, dt);
        studioState.velocity *= 0.92;
      };

      gsap.ticker.add(tick);
      gsap.ticker.lagSmoothing(0);

      return () => {
        gsap.ticker.remove(tick);
        lenis.destroy();
        lenisCount -= 1;
      };
    });

    if (import.meta.env.DEV || import.meta.env.VITE_MOTION_DEBUG) {
      (window as any).__awd = {
        get lenis() { return lenisCount; },
        get scrollTriggers() { return ScrollTrigger.getAll().length; },
        get state() { return studioState; },
      };
    }

    return () => {
      window.removeEventListener('pointermove', onPointer);
      mm.revert();
    };
  }, []);

  useEffect(() => router.subscribe('onRendered', () => {
    studioState.activeRoute = window.location.pathname;
    ScrollTrigger.refresh();
    const h1 = document.querySelector<HTMLElement>('main h1');
    if (h1) { h1.tabIndex = -1; h1.focus({ preventScroll: true }); }
    const announcer = document.getElementById('route-announcer');
    if (announcer) announcer.textContent = h1?.textContent ?? document.title;
  }), [router]);

  return null;
}
```

In individual React route components, wrap every GSAP animation in `useGSAP()` with `{ scope }` and a nested `gsap.matchMedia()` reverted in `useEffect` cleanup.

---

## 5. Tier Budgets & Performance Guardrails

Measured via mobile Lighthouse on `bun run build` + preview server:

| Metric | Tier 1 (Editorial) | Tier 2 (Kinetic) | Tier 2.5 (WebGL Accent) | Tier 3 (Full Spatial/Shader) |
|---|---|---|---|---|
| **Lighthouse Perf (Mobile)** | ≥ 95 | ≥ 90 | ≥ 80 | ≥ 65 |
| **LCP** | ≤ 2.0s | ≤ 2.5s | ≤ 2.5s | ≤ 3.0s |
| **CLS** | ≤ 0.05 | ≤ 0.05 | ≤ 0.10 | ≤ 0.10 |
| **Initial JS (gzip)** | ≤ 20KB | ≤ 120KB | ≤ 150KB | ≤ 300KB |
| **Lazy 3D Chunk (gzip)** | n/a | n/a | ≤ 500KB | ≤ 1.5MB |
| **A11y / SEO** | ≥ 95 | ≥ 95 | ≥ 95 | ≥ 95 |
| **Frame Rate (Interaction)** | 60fps | 60fps | ≥ 55fps | ≥ 50fps (4× CPU throttle) |

**Critical Performance Rule:** Never block LCP on WebGL compilation or preloader timers. Dynamically `import()` Three.js/R3F so the HTML/CSS hero paints instantly, then fade the WebGL canvas in (`opacity: 0 → 1`) once the first frame renders (`studioState.webglReady = true`).
