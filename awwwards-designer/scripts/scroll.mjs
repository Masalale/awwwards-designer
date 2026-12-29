#!/usr/bin/env bun
/**
 * See the scroll. Stills taken far apart hide dead stretches, jumps and stutter.
 *
 *   bun scroll.mjs <url> <outdir> [--step 120] [--settle 800] [--wait 8000] [--mobile] [--slow]
 *
 * Pass 1 scrolls top to bottom at about 1000 px/s and times every frame, against a blank-page
 * baseline taken in the same browser.
 * Pass 2 moves the wheel one step at a time and compares the composition of the screen, not its
 * pixels, so lights that pulse or water that ripples do not count as the scroll doing something.
 *   held    half a screen or more of scrolling and it is still the same picture
 *   sudden  one step replaces far more of the picture than the steps around it
 * Slow pass (alone with --slow): 24 px per 150 ms of page time, on a clock the script controls, so a
 * busy machine cannot make frames late.
 *   timed    every 4th step it stops and watches: the picture or text goes on changing by itself
 *   instant  part of the screen changed within one 24 px step and was quiet before and after
 *   stepping it moves in jerks, frozen then jumping: too few frames in a sequence (seen only when
 *            a frame lasts two steps or more)
 * Flickering light and drawing that runs by itself also show up: compare each pair.
 * Writes snaps/NN-before.jpg and -after.jpg. It scrolls with scrollBy, so wheel smoothing is not
 * exercised, and pops that wait on a slow download are not reproduced.
 * "held" means the composition is the same: thin lines or a small counter building on an otherwise
 * still screen read as held too, so look before you cut.
 * Needs ffmpeg. Writes scroll-01.jpg ... (every step, in order, numbered) and scroll.json.
 */
import { writeFileSync, mkdirSync, readdirSync, unlinkSync } from 'node:fs';
import { execFileSync } from 'node:child_process';
import { join, resolve } from 'node:path';
import { launch, dismissGates } from './browser.mjs';

const args = process.argv.slice(2);
const opt = (n, d) => (args.includes(n) ? Number(args[args.indexOf(n) + 1]) : d);
const [url, outArg] = args;
if (!url || !outArg) { console.error('usage: bun scroll.mjs <url> <outdir> [options]'); process.exit(2); }
const out = resolve(outArg);
mkdirSync(out, { recursive: true });
for (const f of readdirSync(out)) if (/^(s\d{4}|scroll-\d\d)\.jpg$/.test(f)) unlinkSync(join(out, f));

const mobile = args.includes('--mobile');
const view = mobile ? { width: 390, height: 844 } : { width: 1440, height: 900 };
const STEP = opt('--step', Math.round(view.height / 7.5));
const SETTLE = opt('--settle', 800);
const WAIT = opt('--wait', 8000);
const MAX = opt('--max', 600);

const browser = await launch();
const options = { viewport: view, ...(mobile ? { isMobile: true, hasTouch: true, deviceScaleFactor: 2 } : {}) };
let page, lost = '';
/** A new context for each pass: reloading the same one restores the old scroll position. */
const fresh = async () => {
  await page?.context().close();
  page = await (await browser.newContext(options)).newPage();
  page.on('crash', () => (lost = 'the page crashed'));
};
browser.on('disconnected', () => (lost ||= 'the browser closed'));
const open = async (clock) => {
  await fresh();
  if (clock) await page.clock.install();
  const go = () => page.goto(url, { waitUntil: 'domcontentloaded', timeout: 60000 });
  await go().catch(async () => { await page.waitForTimeout(3000); await go(); }); // networks blip; try twice
  await page.waitForLoadState('load', { timeout: 30000 }).catch(() => {});
  await page.waitForTimeout(WAIT);
  await dismissGates(page);
};
const top = () => page.evaluate(() => Math.round(scrollY));
const q = (a, p) => { const s = [...a].sort((x, y) => x - y); return s.length ? +s[Math.min(s.length - 1, Math.floor(p * s.length))].toFixed(3) : 0; };

// ---- slow pass
async function slowPass() {
  const DY = 24, DT = 150, GX = 8, GY = 5, W = 320, H = 200, N = GX * GY, AREA = (W / GX) * (H / GY);
  const dir = join(out, 'snaps');
  mkdirSync(dir, { recursive: true });
  for (const f of readdirSync(dir)) if (/^\d\d-(before|after)\.jpg$/.test(f)) unlinkSync(join(dir, f));
  await open(true);
  await page.clock.pauseAt((await page.evaluate(() => Date.now())) + 1000);
  const gray = (jpg) => execFileSync('ffmpeg', ['-v', 'error', '-f', 'image2pipe', '-i', '-', '-vf', `scale=${W}:${H}:flags=area,format=gray`, '-f', 'rawvideo', '-'], { input: jpg });
  /** move dy px, let some page time pass, look */
  const advance = async (dy, ms = DT) => {
    if (dy) { await page.evaluate((top) => scrollBy({ top, behavior: 'instant' }), dy); await page.waitForTimeout(30); }
    await page.clock.runFor(ms);
    const y = await page.evaluate((ms) => {
      // CSS transitions and animations do not follow the fake clock: step them by hand.
      const seen = (window.__anims ??= new WeakSet());
      for (const a of document.getAnimations()) {
        if (a.timeline !== document.timeline) continue;
        if (!seen.has(a)) { seen.add(a); a.pause(); } else a.currentTime = Number(a.currentTime) + ms;
      }
      return Math.round(scrollY);
    }, ms);
    const jpg = await page.screenshot({ type: 'jpeg', quality: 80, timeout: 30000 });
    return { y, jpg, g: gray(jpg) };
  };
  /** per tile, the share of pixels that visibly differ */
  const tiles = (a, b) => {
    const t = new Array(N).fill(0);
    for (let p = 0; p < a.length; p++) if (Math.abs(a[p] - b[p]) > 24) t[Math.floor(p / W / (H / GY)) * GX + Math.floor((p % W) / (W / GX))] += 1 / AREA;
    return t;
  };
  const mean = (a) => (a.length ? a.reduce((s, v) => s + v, 0) / a.length : 0);
  /** frozen between two moving samples */
  const jerks = (a) => a.map((v, i) => i > 0 && i < a.length - 1 && v.total < 0.002 && a[i - 1].total > 0.02 && a[i + 1].total > 0.02);

  let prev = await advance(0), still = 0, cut = '', maybe = null, last = -9;
  const hist = [], track = [], found = [], recent = [prev.jpg];
  const keep = (kind, y, share, before, after) => {
    const id = String(found.length + 1).padStart(2, '0');
    writeFileSync(join(dir, `${id}-before.jpg`), before);
    writeFileSync(join(dir, `${id}-after.jpg`), after);
    found.push({ id, kind, y, screenShare: Math.round(share * 100) });
  };
  try {
    for (let i = 1; i < 4000; i++) {
      let cur = await advance(DY);
      still = cur.y === prev.y ? still + 1 : 0;
      if (still >= 8) break;
      const t = tiles(prev.g, cur.g);
      track.push({ y: cur.y, total: mean(t) });

      // instant: a big change in one step, with little before it and after it
      if (maybe && mean(maybe.hot.map((k) => t[k])) < maybe.step / 4) keep('instant', maybe.y, maybe.hot.length / N, maybe.before, maybe.after);
      const usual = t.map((_, k) => q(hist.slice(-12).map((h) => h[k]), 0.5));
      const hot = t.map((v, k) => k).filter((k) => t[k] > 0.06 && t[k] > 3 * Math.max(usual[k], 0.02));
      const step = mean(hot.map((k) => t[k]));
      const jerky = jerks(track.slice(-10)).filter(Boolean).length >= 3;
      maybe = !jerky && hot.length >= 2 && step > 0.15 && mean(hot.map((k) => usual[k])) < step / 4 ? { hot, step, y: cur.y, before: prev.jpg, after: cur.jpg } : null;
      hist.push(t);
      recent.push(cur.jpg);
      if (recent.length > 6) recent.shift();

      // every few steps, stop and watch two equal spans: what goes on changing was not moved by the scroll
      if (i % 4 === 0) {
        const settled = await advance(0, 900);
        const later = await advance(0, 900);
        const after = tiles(cur.g, settled.g), ambient = tiles(settled.g, later.g);
        const moved = after.filter((v, k) => v - ambient[k] > 0.04).length;
        // two tiles of forty: smaller touches (a counter, a button) pass
        if (moved >= 2) {
          if (i - last > 8) keep('timed', cur.y, moved / N, recent[0], settled.jpg);
          last = i;
          maybe = null;
        }
        cur = settled;
      }
      prev = cur;
    }
  } catch (e) { cut = `${lost || e.message.split('\n')[0]} at y=${prev.y}: everything below is missing`; }

  const stepping = [];
  const j = jerks(track);
  for (let i = 0; i < j.length; i++) {
    if (!j[i]) continue;
    let end = i, count = 1;
    for (let k = i + 1; k < j.length && k - end <= 6; k++) if (j[k]) { end = k; count++; }
    if (count >= 4) stepping.push({ fromY: track[i].y, toY: track[end].y, jumps: count });
    i = end;
  }
  const result = { stepPx: DY, stepMs: DT, lastY: prev.y, snaps: found, stepping, stoppedEarly: cut || undefined };
  writeFileSync(join(out, 'slow.json'), JSON.stringify(result, null, 1));
  if (cut) console.log('STOPPED EARLY: ' + cut);
  if (prev.y === 0) console.log('NOTE     the page did not scroll with scrollBy: nothing was tested');
  console.log(`slow     ${DY}px per ${DT}ms down to y=${prev.y}: ${found.length} snaps, ${stepping.length} stepping stretches`);
  for (const f of found) console.log(`           ${f.kind.padEnd(8)} y=${f.y}  ${f.screenShare}% of the screen  snaps/${f.id}-before.jpg -after.jpg`);
  for (const f of stepping) console.log(`           stepping y=${f.fromY}-${f.toY}  ${f.jumps} jumps`);
}
if (args.includes('--slow')) { await slowPass(); await browser.close(); process.exit(0); }

// ---- pass 1: frame times at a steady scroll
await fresh();
await page.goto('data:text/html,<body style="background:navy">x');
const blank = await page.evaluate(() => new Promise((done) => {
  const d = []; let last = performance.now();
  const tick = (now) => { d.push(now - last); last = now; d.length < 90 ? requestAnimationFrame(tick) : done(d.slice(5)); };
  requestAnimationFrame(tick);
}));
await open();
await page.evaluate(() => {
  const log = (window.__frames = []);
  let last = performance.now();
  const tick = (now) => { log.push([now - last, Math.round(scrollY)]); last = now; requestAnimationFrame(tick); };
  requestAnimationFrame(tick);
});
await page.waitForTimeout(2000);
const idle = await page.evaluate(() => window.__frames.splice(0).slice(1).map((f) => f[0]));
let stuck = 0, prev = -1;
const height = await page.evaluate(() => document.documentElement.scrollHeight);
for (let i = 0; i < (height / 100) * 2 && stuck < 15; i++) {
  await page.mouse.wheel(0, 100);
  await page.waitForTimeout(100);
  const y = await top();
  stuck = y === prev ? stuck + 1 : 0;
  prev = y;
}
const moving = await page.evaluate(() => window.__frames.splice(0));
const ms = moving.map((f) => f[0]);
const frames = {
  blankMedianMs: q(blank, 0.5), restMedianMs: q(idle, 0.5), medianMs: q(ms, 0.5), p95Ms: q(ms, 0.95), worstMs: q(ms, 1),
  over50ms: ms.filter((v) => v > 50).length, total: ms.length,
  worstAt: [...moving].sort((a, b) => b[0] - a[0]).slice(0, 5).filter((f) => f[0] > 50).map(([d, y]) => ({ y, ms: Math.round(d) })),
};

// ---- pass 2: step by step
const picture = (jpg) => execFileSync('ffmpeg', ['-v', 'error', '-f', 'image2pipe', '-i', '-', '-vf', 'scale=64:40:flags=area,format=gray', '-f', 'rawvideo', '-'], { input: jpg });
/** 0 = same composition, 1 = unrelated. Unmoved by overall brightness and contrast. */
const differs = (a, b) => {
  const n = a.length;
  const ma = a.reduce((t, v) => t + v, 0) / n, mb = b.reduce((t, v) => t + v, 0) / n;
  let s = 0, x = 0, y = 0;
  for (let i = 0; i < n; i++) { const p = a[i] - ma, r = b[i] - mb; s += p * r; x += p * p; y += r * r; }
  if (x < n * 4 && y < n * 4) return Math.abs(ma - mb) / 255; // two flat fields
  return +(1 - s / Math.sqrt(x * y + 1e-9)).toFixed(3);
};
const shot = () => page.screenshot({ type: 'jpeg', quality: 80, timeout: 30000 });
const save = (i, jpg) => writeFileSync(join(out, `s${String(i).padStart(4, '0')}.jpg`), jpg);

await open();
let jpg = await shot();
save(0, jpg);
const pics = [picture(jpg)];
const steps = [{ y: await top(), change: 0 }];
const self = []; // how much the page changes while nobody scrolls
let still = 0, cut = '';
try {
  for (let i = 1; i < MAX; i++) {
    if (i % 5 === 1) { await page.waitForTimeout(SETTLE); self.push(differs(pics.at(-1), picture(await shot()))); }
    await page.mouse.wheel(0, STEP);
    await page.waitForTimeout(SETTLE);
    jpg = await shot();
    const now = picture(jpg);
    const y = await top();
    const change = differs(pics.at(-1), now);
    // End of page: scrollY stops moving. Pages that scroll without scrollY: the picture stops too.
    still = y === steps.at(-1).y && (y > 0 || change < 0.02) ? still + 1 : 0;
    if (still >= 4) break;
    steps.push({ y, change });
    pics.push(now);
    save(steps.length - 1, jpg);
  }
} catch (e) { cut = `${lost || e.message.split('\n')[0]} at step ${steps.length}, y=${steps.at(-1).y}: everything below is missing`; }
while (steps.length > 2 && steps.at(-1).y > 0 && steps.at(-1).y === steps.at(-2).y) { steps.pop(); pics.pop(); }
for (const f of readdirSync(out)) if (/^s\d{4}\.jpg$/.test(f) && Number(f.slice(1, 5)) >= steps.length) unlinkSync(join(out, f));

// ---- judge
const SAME = 0.15;                     // below this against the first frame of a stretch: same picture
const HALF = Math.ceil(view.height / 2 / STEP);
const held = [];
const isHeld = new Array(steps.length).fill(false);
for (let i = 0; i < steps.length - 1;) {
  let j = i;
  while (j + 1 < steps.length && differs(pics[i], pics[j + 1]) < SAME) j++;
  if (j - i >= HALF) {
    held.push({ fromStep: i, toStep: j, fromY: steps[i].y, toY: steps[j].y, screens: +((steps[j].y - steps[i].y) / view.height).toFixed(2) });
    isHeld.fill(true, i + 1, j + 1);
    i = j;
  } else i++;
}
const sudden = [];
for (let i = 1; i < steps.length; i++) {
  const around = [];
  for (let k = Math.max(1, i - 4); k <= Math.min(steps.length - 1, i + 4); k++) if (k !== i) around.push(steps[k].change);
  const usual = q(around, 0.5);
  if (steps[i].change > 0.35 && steps[i].change > 3 * Math.max(usual, 0.05)) sudden.push({ step: i, y: steps[i].y, change: steps[i].change, usual });
}
const scrolled = steps.at(-1).y - steps[0].y;
const heldScreens = +held.reduce((t, h) => t + h.screens, 0).toFixed(1);
const heldShare = scrolled ? Math.round((100 * held.reduce((t, h) => t + h.toY - h.fromY, 0)) / scrolled) : 0;
const selfMotion = q(self, 0.5);
const profile = steps.slice(1).map((s, i) => (isHeld[i + 1] ? '_' : '▁▂▃▄▅▆▇█'[Math.min(7, Math.floor(s.change * 14))])).join('');

// ---- sheets of every step, numbered
const PER = 30;
for (let n = 0; n * PER < steps.length; n++) {
  const vf = `scale=${mobile ? '156:338' : '384:240'},tile=${mobile ? '10x3' : '5x6'}:padding=4:color=red`;
  const label = `drawtext=text='%{eif\\:n+${n * PER}\\:d}':x=8:y=8:fontsize=${mobile ? 60 : 56}:fontcolor=white:box=1:boxcolor=black@0.8,`;
  const run = (f) => execFileSync('ffmpeg', ['-v', 'error', '-y', '-start_number', String(n * PER), '-i', join(out, 's%04d.jpg'), '-frames:v', '1', '-vf', f, '-q:v', '3', join(out, `scroll-${String(n + 1).padStart(2, '0')}.jpg`)], { stdio: ['ignore', 'ignore', 'pipe'] });
  try { run(label + vf); } catch { run(vf); }
}

const report = { url, viewport: view, stepPx: STEP, pageHeight: height, screens: +(height / view.height).toFixed(1), steps: steps.length, frames, heldScreens, heldShare, held, sudden, selfMotion, profile, stoppedEarly: cut || undefined, perStep: steps };
writeFileSync(join(out, 'scroll.json'), JSON.stringify(report, null, 1));
if (cut) console.log('STOPPED EARLY: ' + cut);
console.log(`${url}  ${view.width}x${view.height}
page ${height}px = ${report.screens} screens, ${steps.length - 1} wheel steps of ${STEP}px
frames   blank page ${frames.blankMedianMs}ms | this page at rest ${frames.restMedianMs}ms | scrolling median ${frames.medianMs}ms, p95 ${frames.p95Ms}ms, worst ${frames.worstMs}ms, ${frames.over50ms}/${frames.total} over 50ms${frames.worstAt.length ? ' | worst at ' + frames.worstAt.map((w) => `y=${w.y} (${w.ms}ms)`).join(', ') : ''}
held     ${heldScreens} screens (${heldShare}% of the scroll) in ${held.length} stretches where it stays the same picture`);
for (const h of held) console.log(`           steps ${h.fromStep}-${h.toStep}  y=${h.fromY}-${h.toY}  ${h.screens} screens`);
console.log(`sudden   ${sudden.length} steps replace far more of the picture than their neighbours`);
for (const j of sudden) console.log(`           step ${j.step}  y=${j.y}  change ${j.change}, usually ${j.usual}`);
if (selfMotion > SAME / 2) console.log(`NOTE     the page rearranges itself without scrolling (${selfMotion}), so held stretches are under-counted`);
console.log(`profile  one mark per step, taller = bigger change, _ = held\n${profile.match(/.{1,100}/g)?.join('\n')}
sheets   ${out}/scroll-*.jpg (read them: a number above is a place to look, not a verdict)`);
await slowPass();
await browser.close().catch(() => {});
