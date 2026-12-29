#!/usr/bin/env bun
/**
 * Current winners as pictures, and your first screen among them.
 *
 *   bun board.mjs <dir> [--sotm 5] [--sotd 5] [slug ...]   capture winners into <dir>/<slug>/
 *   bun board.mjs compare <dir> <your-look-dir>            one image: theirs and yours
 *
 * Writes <dir>/board.json (slug, url, page) and <dir>/firsts.jpg.
 */
import { readFileSync, writeFileSync, mkdirSync, readdirSync, copyFileSync, rmSync, existsSync, mkdtempSync } from 'node:fs';
import { execFileSync } from 'node:child_process';
import { join, resolve, dirname } from 'node:path';
import { tmpdir } from 'node:os';
import { fileURLToPath } from 'node:url';
import { launch } from './browser.mjs';

const here = dirname(fileURLToPath(import.meta.url));
const args = process.argv.slice(2);

const firstFrame = (dir) => {
  const f = readdirSync(dir).filter((n) => /^f\d\d.*\.jpg$/.test(n)).sort();
  const pick = f.find((n) => /entered/.test(n)) ?? f.find((n) => /first/.test(n)) ?? f[0];
  return pick && join(dir, pick);
};
const grid = (files, out) => {
  const tmp = mkdtempSync(join(tmpdir(), 'board-'));
  files.forEach((f, i) => copyFileSync(f, join(tmp, `${String(i).padStart(3, '0')}.jpg`)));
  execFileSync('ffmpeg', ['-v', 'error', '-y', '-i', join(tmp, '%03d.jpg'), '-vf',
    `scale=480:300:force_original_aspect_ratio=decrease,pad=480:300:(ow-iw)/2:(oh-ih)/2,tile=3x${Math.ceil(files.length / 3)}:padding=8:color=red`,
    '-frames:v', '1', '-q:v', '3', out]);
  rmSync(tmp, { recursive: true, force: true });
  console.log(out);
};
const boardFrames = (dir) => JSON.parse(readFileSync(join(dir, 'board.json'), 'utf8'))
  .map((s) => existsSync(join(dir, s.slug)) && firstFrame(join(dir, s.slug))).filter(Boolean);

if (args[0] === 'compare') {
  const frames = boardFrames(resolve(args[1]));
  const mine = firstFrame(resolve(args[2]));
  frames.splice(Math.min(4, frames.length), 0, mine);
  grid(frames, join(resolve(args[2]), 'compare.jpg'));
  console.log(`yours is tile ${Math.min(4, frames.length - 1) + 1}, counting left to right`);
  process.exit(0);
}

const out = resolve(args[0] ?? 'board');
mkdirSync(out, { recursive: true });
const count = (flag, d) => (args.includes(flag) ? Number(args[args.indexOf(flag) + 1]) : d);
const named = args.slice(1).filter((a, i, all) => !a.startsWith('--') && !all[i - 1]?.startsWith('--'));
const browser = await launch();
const page = await (await browser.newContext({ viewport: { width: 1440, height: 900 } })).newPage();
const open = async (url) => { await page.goto(url, { waitUntil: 'domcontentloaded', timeout: 45000 }); await page.waitForTimeout(2500); };
const slugs = [...named];
for (const [list, n] of [['sites_of_the_month', count('--sotm', named.length ? 0 : 5)], ['sites_of_the_day', count('--sotd', named.length ? 0 : 5)]]) {
  if (!n) continue;
  await open(`https://www.awwwards.com/websites/${list}/`);
  const found = await page.$$eval('a[href^="/sites/"]', (as) => [...new Set(as.map((a) => a.getAttribute('href').split('/')[2]))]);
  slugs.push(...found.filter((s) => !slugs.includes(s)).slice(0, n));
}
const saved = join(out, 'board.json');
const board = existsSync(saved) ? JSON.parse(readFileSync(saved, 'utf8')) : [];  // later runs add to it
const fresh = [];
for (const slug of slugs) {
  if (board.some((s) => s.slug === slug)) continue;
  const src = `https://www.awwwards.com/sites/${slug}`;
  try {
    await open(src);
    const links = await page.$$eval('figure a[href^="http"], a[href^="http"]', (as) => as
      .filter((a) => /visit/i.test(a.textContent + a.getAttribute('aria-label')) || a.closest('figure'))
      .map((a) => a.href).filter((h) => !/awwwards|facebook|twitter|x\.com|instagram|linkedin|youtube|tiktok|pinterest/.test(h)));
    // The page also links to inner pages of the winner: take the shortest on the first host.
    const url = links.filter((h) => new URL(h).host === new URL(links[0]).host).sort((a, b) => a.length - b.length)[0];
    if (url) fresh.push({ slug, url, page: src });
    else console.log('no external link on', src);
  } catch (e) { console.log(slug, e.message.split('\n')[0]); }
}
await browser.close();
writeFileSync(saved, JSON.stringify([...board, ...fresh], null, 2));
for (const s of fresh) {
  console.log('capturing', s.slug, s.url);
  try { execFileSync('bun', [join(here, 'look.mjs'), s.url, join(out, s.slug), '--steps', '6'], { stdio: 'inherit', timeout: 180000 }); }
  catch { console.log('failed to capture', s.slug); }
}
grid(boardFrames(out), join(out, 'firsts.jpg'));
