# Creative Director QA & Visual Critique Loop (Phase 4)

A build that passes TypeScript and Lighthouse can still look like a mediocre template. This QA loop combines **hard automated telemetry** with **ruthless visual Art Direction inspection** across multiple scroll frames.

Always test against the **production build** (`bun run build`, then serve with `PUBLIC_MOTION_DEBUG=1` for Astro or `VITE_MOTION_DEBUG=1` for TanStack Start). Save all artifacts in `.gate/` (add `.gate/` to `.gitignore`).

---

## 1. Automated Playwright Multi-Scroll Capture & Leak Check (`scripts/qa/capture.ts`)

Write this script once and run `bun run scripts/qa/capture.ts <BASE_URL> <route1> [route2 ...]`. It captures desktop scroll acts (**0%, 25%, 50%, 75%, 100%**), tablet (`768×1024`), mobile (`375×812`), reduced-motion completeness, horizontal overflow (`320–1920px`), descender safety, touch targets, broken images/network errors, console errors, and route-cycle Lenis/ScrollTrigger leaks.

```ts
// Usage: bun run scripts/qa/capture.ts http://localhost:4321 / /work /about
import { mkdir } from 'node:fs/promises';
import { chromium } from 'playwright';

const [base, ...rawRoutes] = Bun.argv.slice(2);
if (!base) { console.error('Usage: bun run scripts/qa/capture.ts <BASE_URL> [routes...]'); process.exit(2); }
const routes = rawRoutes.length ? rawRoutes : ['/'];
await mkdir('.gate/screens', { recursive: true });

const browser = await chromium.launch();
const failures: string[] = [];
const slug = (r: string) => (r === '/' ? 'home' : r.replace(/^\/|\/$/g, '').replace(/\//g, '-'));

// 1. Desktop multi-scroll capture + runtime checks
const ctx = await browser.newContext({ viewport: { width: 1440, height: 900 } });
const page = await ctx.newPage();
const consoleErrors: string[] = [];
const badResponses: string[] = [];

page.on('console', (m) => { if (m.type() === 'error') consoleErrors.push(m.text()); });
page.on('pageerror', (e) => consoleErrors.push(e.message));
page.on('response', (res) => { if (res.status() >= 400 && !res.url().includes('does-not-exist')) badResponses.push(`${res.status()} ${res.url()}`); });

for (const route of routes) {
  await page.goto(`${base}${route}`, { waitUntil: 'networkidle' });
  await page.waitForTimeout(1400); // Allow opening curtain & hero entrance to settle

  const s = slug(route);
  const maxScroll = await page.evaluate(() => Math.max(0, document.documentElement.scrollHeight - window.innerHeight));

  // Capture 5 narrative scroll frames across desktop
  for (const pct of [0, 25, 50, 75, 100]) {
    await page.evaluate((y) => window.scrollTo(0, y), Math.round((maxScroll * pct) / 100));
    await page.waitForTimeout(450);
    await page.screenshot({ path: `.gate/screens/${s}-1440-${pct}pct.png` });
  }

  // Descender safety (HS-7) & broken image check
  const audit = await page.evaluate(() => {
    const brokenImgs = [...document.querySelectorAll('img')]
      .filter((img) => img.complete && img.naturalWidth === 0).map((i) => i.src);
    const badDisplay = [...document.querySelectorAll('h1, h2, [data-display]')].filter((el) => {
      const cs = getComputedStyle(el);
      const fs = parseFloat(cs.fontSize);
      const pb = parseFloat(cs.paddingBottom);
      const clip = /hidden|clip/.test(`${cs.overflowX} ${cs.overflowY}`);
      return fs >= 48 && clip && !el.classList.contains('line-mask') && pb / fs < 0.18;
    }).map((el) => el.textContent?.trim().slice(0, 40));
    return { brokenImgs, badDisplay };
  });
  if (audit.brokenImgs.length) failures.push(`[${route}] Broken images: ${audit.brokenImgs.join(', ')}`);
  if (audit.badDisplay.length) failures.push(`[${route}] Clipped display text (HS-7): ${audit.badDisplay.join(', ')}`);
}

// 2. Route-cycle leak check via real link clicks (2 passes)
if (routes.length > 1) {
  await page.goto(`${base}${routes[0]}`, { waitUntil: 'networkidle' });
  await page.waitForTimeout(500);
  const baseline = await page.evaluate(() => (window as any).__awd ?? null);
  for (let pass = 0; pass < 2; pass++) {
    for (const r of routes) {
      const link = page.locator(`a[href="${r}"]`).first();
      if (await link.count()) {
        await link.click();
        await page.waitForTimeout(650);
      }
    }
  }
  const after = await page.evaluate(() => (window as any).__awd ?? null);
  if (baseline && after) {
    if (after.lenis > 1) failures.push(`Lenis leak: ${after.lenis} instances active`);
    if (after.scrollTriggers > baseline.scrollTriggers) {
      failures.push(`ScrollTrigger leak: grew from ${baseline.scrollTriggers} to ${after.scrollTriggers}`);
    }
    console.log(`Lifecycle check: lenis=${after.lenis}, scrollTriggers=${baseline.scrollTriggers} -> ${after.scrollTriggers}`);
  }
}

// 3. Tablet & Mobile full-page + overflow sweep (320..1920) + touch targets
for (const [label, w, h] of [['768', 768, 1024], ['375', 375, 812]] as const) {
  await page.setViewportSize({ width: w, height: h });
  for (const route of routes) {
    await page.goto(`${base}${route}`, { waitUntil: 'networkidle' });
    await page.waitForTimeout(600);
    await page.screenshot({ path: `.gate/screens/${slug(route)}-${label}.png`, fullPage: true });
    const overflow = await page.evaluate(() => document.documentElement.scrollWidth > window.innerWidth);
    if (overflow) failures.push(`[${route}] Horizontal overflow at ${w}px`);
  }
}
await page.setViewportSize({ width: 320, height: 640 });
for (const route of routes) {
  await page.goto(`${base}${route}`, { waitUntil: 'networkidle' });
  if (await page.evaluate(() => document.documentElement.scrollWidth > window.innerWidth)) {
    failures.push(`[${route}] Horizontal overflow at 320px`);
  }
}

// 4. Reduced-motion completeness check (HS-8)
const rmCtx = await browser.newContext({ viewport: { width: 1440, height: 900 }, reducedMotion: 'reduce' });
const rmPage = await rmCtx.newPage();
for (const route of routes) {
  await rmPage.goto(`${base}${route}`, { waitUntil: 'networkidle' });
  await rmPage.waitForTimeout(400);
  const stuck = await rmPage.evaluate(() =>
    [...document.querySelectorAll('main *')].filter((e) =>
      getComputedStyle(e).opacity === '0' && e.textContent?.trim() && !e.hasAttribute('aria-hidden')
    ).length
  );
  const rmLenis = await rmPage.evaluate(() => (window as any).__awd?.lenis ?? 0);
  if (stuck > 0) failures.push(`[${route}] Reduced-motion stuck invisible elements: ${stuck}`);
  if (rmLenis > 0) failures.push(`[${route}] Lenis instantiated under reduced motion`);
  await rmPage.screenshot({ path: `.gate/screens/${slug(route)}-reduced.png` });
}

if (consoleErrors.length) failures.push(`Console errors (${consoleErrors.length}): ${consoleErrors.slice(0, 3).join(' | ')}`);
if (badResponses.length) failures.push(`HTTP >=400 responses: ${badResponses.slice(0, 5).join(', ')}`);

await browser.close();
if (failures.length) {
  console.error('\nQA FAILURES:\n- ' + failures.join('\n- '));
  process.exit(1);
}
console.log('\nPASS: All automated visual capture, overflow, descender, reduced-motion, and leak checks succeeded.');
```

---

## 2. The 10-Point SOTD Visual Art Director Critique (Mandatory)

**Open and visually inspect the captured screenshots in `.gate/screens/`** (`home-1440-0pct.png`, `25pct`, `50pct`, `75pct`, `100pct`, `home-375.png`, `home-reduced.png`, plus secondary routes). Answer every question brutally honestly. **Any "NO" requires a real craft fix, rebuild, and re-capture (up to 3 polish rounds):**

1. **The 3-Second Hook (`0pct`):** Does the first viewport immediately stop an Awwwards juror? Or does it look like a SaaS landing page?
2. **Type Hierarchy & Drama:** Is display typography monumental, razor-tight, and clearly contrasted against crisp micro-metadata - with zero clipped descenders (`g, j, p, q, y`)?
3. **Full-Viewport Ownership:** Does the layout command `100vw` with asymmetric tension and deliberate negative space (no `max-w-5xl` boxing, no carditis)?
4. **Act Rhythm (`25% / 50% / 75% / 100%`):** Does every scroll frame look visually distinct from the previous one, with an intentional monumental footer?
5. **Color & Atmosphere:** Does the palette feel curated, moody, and tactile (subtle film grain, zero muddy midpoints, zero default Tailwind blues)?
6. **Signature Technical Piece:** Is the WebGL/3D/kinetic signature interaction unmistakably visible, well-lit, and integrated into the page's color world - not a pasted-on demo?
7. **Imagery / Visual Polish:** Are all images crisp, unified in color grade, properly aspect-ratioed, and free of awkward cropping or dead space?
8. **Mobile Art Direction (`375px`):** Does mobile feel intentionally composed with generous tap targets (≥44px primary controls) and zero horizontal overflow or collapsed overlap?
9. **Reduced-Motion Dignity (`reduced.png`):** Is the entire experience complete, legible, and publication-grade with zero invisible stuck elements?
10. **Zero Slop Check:** Zero lorem ipsum, zero generic icon clutter, zero "AI SaaS" cliches anywhere on screen.

---

## 3. Hard Technical Audits (Run Before Final Report)

### A. Static Code Scans
```bash
# 1. Zero transition: all
grep -rn -E "transition:\s*all|transition-all" src/
# 2. Zero lone 100vh without 100dvh/100svh pair
grep -rn "100vh" src/ | grep -v -E "(min-)?height:\s*100vh;"
# 3. Zero placeholder copy or unshipped CONFIRM markers
grep -rn -E "lorem|Lorem|TODO|Your headline|\[\[CONFIRM" src/
# 4. Zero legacy Lenis options
grep -rn -E "smoothTouch|syncTouch:\s*true" src/
# 5. Zero npm/yarn/pnpm lockfiles
ls package-lock.json yarn.lock pnpm-lock.yaml 2>/dev/null
# 6. Zero non-Lucide icon libraries (HS-12)
grep -rn -E "react-icons|@heroicons|@phosphor-icons|@tabler/icons|@iconify|fontawesome|font-awesome|material-symbols" src/ package.json
```

### B. WCAG 2.2 AA Mathematical Contrast Check (`scripts/qa/contrast.ts`)
Verify every text/surface pair from `DIRECTION.md` (body ≥ 4.5:1, large text & UI ≥ 3.0:1):
```ts
// Usage: bun run scripts/qa/contrast.ts .gate/contrast-pairs.json
type Pair = { name: string; fg: string; bg: string; min: number };
function toLin(s: string): number[] {
  const c = s.trim().toLowerCase();
  const hex = c.match(/^#([0-9a-f]{3}|[0-9a-f]{6})$/);
  if (hex) {
    const h = hex[1].length === 3 ? [...hex[1]].map((x) => x + x).join('') : hex[1];
    return [0, 2, 4].map((i) => {
      const v = parseInt(h.slice(i, i + 2), 16) / 255;
      return v <= 0.04045 ? v / 12.92 : ((v + 0.055) / 1.055) ** 2.4;
    });
  }
  const m = c.match(/^oklch\(\s*([\d.]+)(%?)\s+([\d.]+)\s+([\d.]+)\s*\)$/);
  if (!m) throw new Error(`Unsupported color: ${s}`);
  const L = Number(m[1]) / (m[2] ? 100 : 1), C = Number(m[3]), H = (Number(m[4]) * Math.PI) / 180;
  const a = C * Math.cos(H), b = C * Math.sin(H);
  const l = (L + 0.3963377774 * a + 0.2158037573 * b) ** 3;
  const m_ = (L - 0.1055613458 * a - 0.0638541728 * b) ** 3;
  const s_ = (L - 0.0894841775 * a - 1.291485548 * b) ** 3;
  return [
    4.0767416621 * l - 3.3077115913 * m_ + 0.2309699292 * s_,
    -1.2684380046 * l + 2.6097574011 * m_ - 0.3413193965 * s_,
    -0.0041960863 * l - 0.7034186147 * m_ + 1.707614701 * s_,
  ].map((x) => Math.min(1, Math.max(0, x)));
}
const lum = (rgb: number[]) => 0.2126 * rgb[0] + 0.7152 * rgb[1] + 0.0722 * rgb[2];
let fails = 0;
for (const p of (await Bun.file(Bun.argv[2]).json()) as Pair[]) {
  const [hi, lo] = [lum(toLin(p.fg)), lum(toLin(p.bg))].sort((a, b) => b - a);
  const r = (hi + 0.05) / (lo + 0.05);
  const ok = r >= p.min;
  if (!ok) fails++;
  console.log(`${ok ? 'PASS' : 'FAIL'} ${p.name}: ${r.toFixed(2)}:1 (min ${p.min}:1)`);
}
process.exit(fails ? 1 : 0);
```

### C. Accessibility, 404 & Mobile Lighthouse (Tier-Aware)
```bash
# Branded 404 HTTP status check (must return 404, not 200)
curl -s -o /dev/null -w "%{http_code}\n" "$BASE/does-not-exist-check"

# axe-core serious/critical violations must be 0
bunx @axe-core/cli "$BASE/" --exit --save .gate/axe-home.json

# Mobile Lighthouse against production build (check against creative-architecture.md §5 tier budgets)
bunx lighthouse "$BASE/" --output=json --output-path=.gate/lh-home.json \
  --only-categories=performance,accessibility,best-practices,seo --form-factor=mobile
```

---

## 4. Final Studio Delivery Report Format

End every build with one honest, evidence-backed report:

```markdown
## Studio Delivery Report - {Brand} (Tier {n} · {Framework})

- **Preview URL:** {BASE_URL}
- **Signature System Built:** {1-line description + file path}
- **Polish Rounds Run:** {n} / 3

### Measured Verification
| Check | Measured | Budget / Rule | Status |
|---|---|---|---|
| Production Build (`bun run build`) | exit 0, 0 warnings | 0 errors/warnings | PASS |
| Mobile Lighthouse (Perf / A11y / BP / SEO) | {p} / {a} / {b} / {s} | Tier {n} row | PASS |
| LCP / CLS / Initial JS (gzip) | {lcp} / {cls} / {js}KB | Tier {n} row | PASS |
| Contrast & axe-core | All pairs ≥4.5:1 / 0 serious | WCAG 2.2 AA | PASS |
| Lifecycle & Reduced Motion | Lenis={0 or 1}, ST stable, 0 stuck | Zero leaks / HS-8 | PASS |

### Honest Awwwards Jury Self-Score (Evidence-Backed)
| Pillar | Weight | Score | Screenshot / Measured Evidence |
|---|---|---|---|
| **Design** | 40% | {x}/10 | `.gate/screens/home-1440-0pct.png` - {specific visual note} |
| **Usability** | 30% | {x}/10 | `.gate/screens/home-375.png` - {nav, touch, contrast note} |
| **Creativity** | 20% | {x}/10 | `.gate/screens/home-1440-50pct.png` - {signature tech note} |
| **Content** | 10% | {x}/10 | {voice, copy, CTA specificity note} |
| **Weighted Estimate** | **100%** | **{w}/10** | *(SOTD target ≥ 7.5 · Dev Award ≥ 7.0)* |

- **Open `[[CONFIRM]]` Client Items:** {list or "None"}
```
