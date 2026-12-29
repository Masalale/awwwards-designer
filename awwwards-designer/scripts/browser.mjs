/** Chromium on the real GPU where possible. Shared by look.mjs, board.mjs and scroll.mjs. */
import { existsSync, readdirSync } from 'node:fs';
import { homedir, release } from 'node:os';
import { join } from 'node:path';

async function loadPlaywright() {
  // The project's install first: a bare import resolves from the skill folder, not the project.
  for (const spec of [join(process.cwd(), 'node_modules/playwright/index.mjs'), 'playwright',
    join(homedir(), '.bun/install/global/node_modules/playwright/index.mjs')]) {
    try { return await import(spec); } catch {}
  }
  throw new Error('playwright not found: bun add -d playwright && bunx playwright install chromium');
}
export async function launch({ headed = false } = {}) {
  const { chromium } = await loadPlaywright();
  // WSL: headless Chromium has no WebGL2 or falls back to SwiftShader. A headed window parked
  // off-screen with Mesa's d3d12 driver reaches the real GPU.
  const wsl = /microsoft/i.test(release()) && existsSync('/dev/dxg');
  const launchOpts = {
    headless: !(wsl || headed),
    args: ['--ignore-gpu-blocklist', '--enable-gpu', '--mute-audio', '--disable-renderer-backgrounding',
      '--disable-backgrounding-occluded-windows',
      ...(wsl ? ['--use-gl=angle', '--use-angle=gl', '--ozone-platform=x11', '--window-position=-3000,-3000'] : [])],
    // Without the adapter name, a laptop with two GPUs can fall through to SwiftShader.
    env: wsl ? { GALLIUM_DRIVER: 'd3d12', LD_LIBRARY_PATH: '/usr/lib/wsl/lib',
      ...(existsSync('/usr/lib/wsl/lib/nvidia-smi') ? { MESA_D3D12_DEFAULT_ADAPTER_NAME: 'NVIDIA' } : {}), ...process.env } : process.env,
  };
  let browser;
  try { browser = await chromium.launch({ ...launchOpts, channel: launchOpts.headless ? 'chromium' : undefined }); }
  catch {
    const root = join(homedir(), '.cache/ms-playwright');
    const build = existsSync(root) && readdirSync(root).filter((d) => /^chromium-\d+$/.test(d)).sort().pop();
    if (!build) throw new Error('no chromium: bunx playwright install chromium');
    browser = await chromium.launch({ ...launchOpts, executablePath: join(root, build, 'chrome-linux64/chrome') });
  }
  return browser;
}

/** Get past cookie, age and "enter" gates. */
export async function dismissGates(page) {
  for (const re of [/^(accept( all( cookies)?)?|allow all|i agree|got it|agree)$/i,
    /^\s*\[?\s*(enter( (the )?(site|experience|world)| without sound)?|click to (enter|start)|start|begin|continue without sound|without sound|skip intro|yes)\s*\]?\s*$/i]) {
    const el = page.getByText(re).filter({ visible: true }).first();
    if (await el.count().catch(() => 0)) { await el.click({ timeout: 2500, force: true }).catch(() => {}); await page.waitForTimeout(2500); }
  }
}
