#!/usr/bin/env bun
/**
 * See a page the way a juror does: real GPU, real wheel input, contact sheet.
 * Use it on reference winners and on your own build, so both are judged from the same frames.
 *
 *   bun look.mjs <url> <outdir> [--steps 10] [--mobile] [--reduced] [--wait 8000]
 *                [--actions actions.json] [--headed]
 *
 * actions.json replaces the default scroll tour with your own, for games, drag or draw sites:
 *   [["click",720,450],["text","^enter"],["drag",300,450,1100,450],["key","ArrowUp",2000],
 *    ["hold",720,450,3000],["circle",720,450,120],["wheel",8],["wait",1500],["shot","name"]]
 *
 * Writes f00.jpg ... , sheet.jpg (needs ffmpeg) and report.json.
 * Needs `playwright` resolvable (bun add -d playwright && bunx playwright install chromium).
 */
import { readFileSync, writeFileSync, mkdirSync, readdirSync, existsSync, unlinkSync } from 'node:fs';
import { execFileSync } from 'node:child_process';
import { join, resolve } from 'node:path';
import { launch, dismissGates } from './browser.mjs';

const args = process.argv.slice(2);
const flag = (n) => args.includes(n);
const opt = (n, d) => (flag(n) ? args[args.indexOf(n) + 1] : d);
const [url, outArg] = args;
if (!url || !outArg) { console.error('usage: bun look.mjs <url> <outdir> [options]'); process.exit(2); }
const out = resolve(outArg);
mkdirSync(out, { recursive: true });
for (const f of readdirSync(out)) if (/^(f\d\d.*|sheet)\.jpg$/.test(f)) unlinkSync(join(out, f));

const browser = await launch({ headed: flag('--headed') });

const mobile = flag('--mobile');
const context = await browser.newContext({
  viewport: mobile ? { width: 390, height: 844 } : { width: 1440, height: 900 },
  ...(mobile ? { isMobile: true, hasTouch: true, deviceScaleFactor: 2 } : {}),
  reducedMotion: flag('--reduced') ? 'reduce' : 'no-preference',
});
const page = await context.newPage();
const errors = [];
page.on('pageerror', (e) => errors.push(e.message));
page.on('console', (m) => m.type() === 'error' && errors.push(m.text()));
page.on('response', (r) => r.status() >= 400 && errors.push(`${r.status()} ${r.url()}`));

let n = 0;
const shot = async (tag = '') => {
  try { await page.screenshot({ path: join(out, `f${String(n++).padStart(2, '0')}-${tag}.jpg`), type: 'jpeg', quality: 85, timeout: 30000 }); }
  catch (e) { errors.push('screenshot: ' + e.message.split('\n')[0]); }
};
const wait = (ms) => page.waitForTimeout(ms);
const wheel = async (ticks) => { for (let i = 0; i < ticks; i++) { await page.mouse.wheel(0, 180); await wait(60); } };

async function run([op, ...a]) {
  const m = page.mouse;
  if (op === 'wait') await wait(a[0]);
  else if (op === 'shot') await shot(a[0]);
  else if (op === 'click') await m.click(a[0], a[1]);
  else if (op === 'move') await m.move(a[0], a[1], { steps: a[2] ?? 20 });
  else if (op === 'text') await page.getByText(new RegExp(a[0], 'i')).filter({ visible: true }).first().click({ timeout: 4000, force: true });
  else if (op === 'key') { await page.keyboard.down(a[0]); await wait(a[1] ?? 100); await page.keyboard.up(a[0]); }
  else if (op === 'drag') { await m.move(a[0], a[1]); await m.down(); await m.move(a[2], a[3], { steps: 30 }); await m.up(); }
  else if (op === 'hold') { await m.move(a[0], a[1]); await m.down(); await wait(a[2]); await m.up(); }
  else if (op === 'circle') {
    const [x, y, r] = a; await m.move(x, y - r); await m.down();
    for (let i = 0; i <= 60; i++) { const t = (i / 60) * Math.PI * 2.1; await m.move(x + r * Math.sin(t), y - r * Math.cos(t)); await wait(16); }
    await m.up();
  } else if (op === 'wheel') await wheel(a[0]);
  else errors.push('unknown action ' + op);
}

const report = { url, mobile, reduced: flag('--reduced') };
try {
  const go = () => page.goto(url, { waitUntil: 'domcontentloaded', timeout: 60000 });
  await go().catch(async () => { await wait(3000); await go(); });  // networks blip; try twice
  await wait(1500); await shot('load');
  await page.waitForLoadState('load', { timeout: 20000 }).catch(() => {});
  await wait(Number(opt('--wait', 6000))); await shot('first');
  await dismissGates(page);
  if (flag('--actions')) {
    for (const action of JSON.parse(readFileSync(opt('--actions'), 'utf8'))) {
      await run(action).catch((e) => errors.push(action[0] + ': ' + e.message.split('\n')[0]));
    }
  } else {
    await shot('entered');
    if (!mobile) {
      await page.mouse.move(1100, 280, { steps: 25 }); await wait(700); await shot('pointer-a');
      await page.mouse.move(380, 640, { steps: 25 }); await wait(700); await shot('pointer-b');
      await page.mouse.move(720, 450);
    }
    for (let i = 0; i < Number(opt('--steps', 10)); i++) { await wheel(8); await wait(1300); await shot('scroll' + i); }
  }
  Object.assign(report, await page.evaluate(() => {
    const gl = document.createElement('canvas').getContext('webgl2');
    const info = gl?.getExtension('WEBGL_debug_renderer_info');
    return {
      renderer: info ? gl.getParameter(info.UNMASKED_RENDERER_WEBGL) : null,
      overflowX: document.documentElement.scrollWidth > innerWidth,
      height: document.documentElement.scrollHeight,
      brokenImages: [...document.images].filter((i) => i.complete && !i.naturalWidth).map((i) => i.src),
    };
  }));
} catch (e) { errors.push(e.message.split('\n')[0]); }
await browser.close();

report.errors = errors.slice(0, 30);
writeFileSync(join(out, 'report.json'), JSON.stringify(report, null, 2));
try {
  const cell = mobile ? '195:422' : '480:300';
  const cols = mobile ? 6 : 3;
  execFileSync('ffmpeg', ['-v', 'error', '-y', '-pattern_type', 'glob', '-i', join(out, 'f*.jpg'),
    '-vf', `scale=${cell},tile=${cols}x${Math.ceil(n / cols)}:padding=6:color=red`, '-frames:v', '1', '-q:v', '3', join(out, 'sheet.jpg')]);
} catch { console.log('no contact sheet (ffmpeg missing); read the f*.jpg frames'); }
console.log(`${n} frames in ${out}\nrenderer: ${report.renderer ?? (n ? 'NO WEBGL2' : 'page did not load')}\nerrors: ${report.errors.length}`);
for (const e of report.errors.slice(0, 5)) console.log('  ' + e.slice(0, 200));
if (/swiftshader|llvmpipe/i.test(report.renderer ?? '')) console.log('WARNING: software rendering. Frames do not show the real look or smoothness.');
