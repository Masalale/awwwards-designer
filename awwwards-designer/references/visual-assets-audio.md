# Visual Assets, Self-Hosted Typography & Procedural Web Audio

Weak stock photography, late-swapping Google Fonts, or silent dead clicks sink Awwwards scores instantly. Every asset in a studio build must feel authored for the brand.

---

## 1. Visual Asset Hierarchy (Zero Generic Stock Clutter)

Choose the strongest visual strategy that fits the brand - never drop 6 cliché corporate Unsplash photos onto a page:

1. **User-Supplied Assets First:** Use client logos, photography, video, or 3D models verbatim. Optimize all photos via Sharp (`bun add -d sharp`) or Astro `<Picture />`.
2. **Type-Led, Architectural SVG & Procedural Shaders (Default for Creative/Tech/Editorial):**
   - Giant monumental typography *is* the visual anchor.
   - Custom procedural GLSL shaders (`shaders-webgl.md`) or interactive 2D Canvas generative sketches tuned directly to the OKLCH palette.
   - Bespoke architectural SVG blueprints, hairline coordinate diagrams, and kinetic stroke-drawn emblems (`stroke-dasharray` / `stroke-dashoffset` driven by ScrollTrigger).
3. **Art-Directed Photography (Only When Subject Demands Real Imagery - Hospitality, Fashion, Architecture, Food, Product):**
   - Source exclusively from verified CC0/Unsplash/Pexels originals with cohesive lighting, color temperature, and framing.
   - Apply unified **CSS editorial color grading** (`filter: contrast(1.06) saturate(0.88)` + subtle brand-tinted multiply vignette) so separate photos read like one commissioned editorial shoot.
   - **Never hotlink external URLs** in production if local assets can be downloaded and optimized to AVIF/WebP; always verify `200 OK` and `naturalWidth > 0` in QA.
   - **LCP Rule:** Above-the-fold hero image gets explicit `width`/`height` (or `aspect-ratio`), `fetchpriority="high"`, and **never** `loading="lazy"`. Below-fold images get `loading="lazy" decoding="async"`.
   - Credit third-party photography/CC0 3D models in `CREDITS.md` (source URL, author, license).

### Quick Build-Time Image Pipeline (TanStack Start / Static Assets)
```ts
// scripts/optimize-images.ts - run via `bun run scripts/optimize-images.ts`
import { readdir, mkdir } from 'node:fs/promises';
import { parse, join } from 'node:path';
import sharp from 'sharp';

const SRC = 'assets-src';
const OUT = 'public/images';
const WIDTHS = [480, 960, 1600];

await mkdir(OUT, { recursive: true });
for (const file of await readdir(SRC)) {
  if (!/\.(jpe?g|png|webp)$/i.test(file)) continue;
  const { name } = parse(file);
  const meta = await sharp(join(SRC, file)).metadata();
  for (const w of WIDTHS) {
    if (meta.width && w > meta.width) continue; // Never upscale
    const pipe = sharp(join(SRC, file)).resize({ width: w, withoutEnlargement: true });
    await pipe.clone().avif({ quality: 78 }).toFile(join(OUT, `${name}-${w}.avif`));
    await pipe.clone().webp({ quality: 82 }).toFile(join(OUT, `${name}-${w}.webp`));
  }
}
```

---

## 2. Self-Hosted Fonts with Zero CLS

Never block LCP with third-party Google Fonts stylesheet requests. Self-host via **Fontsource** (`@fontsource-variable/*` or `@fontsource/*`) or licensed `.woff2` files in `public/fonts/`.

```bash
# Example: Instrument Serif + Plus Jakarta Sans Variable + IBM Plex Mono
bun add @fontsource/instrument-serif @fontsource-variable/plus-jakarta-sans @fontsource/ibm-plex-mono
```

Import only the weights/styles used in `Layout.astro` frontmatter or `src/routes/__root.tsx`:
```ts
import '@fontsource/instrument-serif/400.css';
import '@fontsource/instrument-serif/400-italic.css';
import '@fontsource-variable/plus-jakarta-sans';
import '@fontsource/ibm-plex-mono/400.css';
```

- **Metric Fallbacks (CLS ≤ 0.05):**
  - **Astro:** Use Astro's built-in `fonts` config in `astro.config.mjs` (verify API via Context7) with `<Font cssVariable="--font-display" preload />` for automatic metric-matched fallbacks.
  - **TanStack Start (Vite):** Add `bun add -d fontaine` and register `FontaineTransform.vite({ fallbacks: ['Arial', 'Georgia'] })` in `vite.config.ts`, then reference `"<Font>", "<Font> fallback", sans-serif` in `@theme`.
- **Preload Rule:** Preload only the 1–2 above-the-fold hero WOFF2 files (`crossorigin` attribute required). Always `font-display: swap`.

---

## 3. Procedural Web Audio Foley Synth (Zero Audio Files, Optional SOTY Differentiator)

Jurors browse with audio enabled. Tactile micro-foley (sub-2KB pure Web Audio API - zero MP3 downloads) makes clicks, hovers, and curtain wipes feel physical.

**Non-Negotiable Rules:**
- **Muted by default.** Never autoplay audio before explicit user gesture.
- **Persistent HUD toggle** in the top-right nav (`SOUND [ OFF ]` ↔ `SOUND [ ON ]`), state saved in `sessionStorage`, clearly keyboard-operable (`aria-pressed`).
- **Silent under `prefers-reduced-motion: reduce`.**
- **Subtle & organic** - low-gain filtered ticks and harmonic breath, never loud harsh beeps.

```ts
// src/lib/studio-audio.ts - Pure Web Audio API Procedural Foley (0 KB media payload)
class StudioAudio {
  private ctx: AudioContext | null = null;
  private enabled = false;

  public get isEnabled(): boolean { return this.enabled; }

  public toggle(): boolean {
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
      this.enabled = false;
      return false;
    }
    this.enabled = !this.enabled;
    if (this.enabled) {
      this.ctx ??= new AudioContext();
      if (this.ctx.state === 'suspended') void this.ctx.resume();
      this.playClick(); // Immediate tactile confirmation
    }
    sessionStorage.setItem('awd_audio', this.enabled ? '1' : '0');
    return this.enabled;
  }

  /** Soft mechanical detent tick on nav/index hover */
  public playTick(pitch = 680): void {
    if (!this.enabled || !this.ctx) return;
    const now = this.ctx.currentTime;
    const osc = this.ctx.createOscillator();
    const gain = this.ctx.createGain();
    osc.type = 'triangle';
    osc.frequency.setValueAtTime(pitch, now);
    osc.frequency.exponentialRampToValueAtTime(pitch * 0.45, now + 0.028);

    gain.gain.setValueAtTime(0.0001, now);
    gain.gain.linearRampToValueAtTime(0.035, now + 0.004);
    gain.gain.exponentialRampToValueAtTime(0.0001, now + 0.032);

    osc.connect(gain).connect(this.ctx.destination);
    osc.start(now);
    osc.stop(now + 0.035);
  }

  /** Warm muted click on CTA press */
  public playClick(): void {
    if (!this.enabled || !this.ctx) return;
    const now = this.ctx.currentTime;
    const osc = this.ctx.createOscillator();
    const gain = this.ctx.createGain();
    osc.type = 'sine';
    osc.frequency.setValueAtTime(240, now);
    osc.frequency.exponentialRampToValueAtTime(95, now + 0.065);

    gain.gain.setValueAtTime(0.0001, now);
    gain.gain.linearRampToValueAtTime(0.08, now + 0.005);
    gain.gain.exponentialRampToValueAtTime(0.0001, now + 0.07);

    osc.connect(gain).connect(this.ctx.destination);
    osc.start(now);
    osc.stop(now + 0.075);
  }

  /** Filtered air whoosh on route curtain transition */
  public playCurtain(): void {
    if (!this.enabled || !this.ctx) return;
    const now = this.ctx.currentTime;
    const length = Math.floor(this.ctx.sampleRate * 0.28);
    const buffer = this.ctx.createBuffer(1, length, this.ctx.sampleRate);
    const data = buffer.getChannelData(0);
    for (let i = 0; i < length; i++) data[i] = Math.random() * 2 - 1;

    const src = this.ctx.createBufferSource();
    src.buffer = buffer;

    const filter = this.ctx.createBiquadFilter();
    filter.type = 'bandpass';
    filter.Q.value = 2.2;
    filter.frequency.setValueAtTime(260, now);
    filter.frequency.exponentialRampToValueAtTime(920, now + 0.14);
    filter.frequency.exponentialRampToValueAtTime(180, now + 0.28);

    const gain = this.ctx.createGain();
    gain.gain.setValueAtTime(0.0001, now);
    gain.gain.linearRampToValueAtTime(0.045, now + 0.08);
    gain.gain.exponentialRampToValueAtTime(0.0001, now + 0.28);

    src.connect(filter).connect(gain).connect(this.ctx.destination);
    src.start(now);
  }
}

export const studioAudio = new StudioAudio();
```
