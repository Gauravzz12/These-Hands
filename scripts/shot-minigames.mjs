// DEV-ONLY tooling: reads window.__th / window.__miniState, which exist only
// under `npm run dev` (import.meta.env.DEV) — NOT in dist/ or `vite preview`.
// Usage: npm run dev -- --port 4173   (in another terminal)
//        MINI_URL=http://localhost:4173/ node scripts/shot-minigames.mjs
// Env: MINI_OUT (output dir), CHROME_PATH (Chromium binary), MINI_URL.
import puppeteer from 'puppeteer-core';
import fs from 'node:fs';

const OUT = process.env.MINI_OUT || new URL('../recordings/minigames/', import.meta.url).pathname;
const CHROME = process.env.CHROME_PATH || process.env.CHROME || '/usr/bin/google-chrome';
const URL = process.env.MINI_URL || 'http://localhost:4173/';

fs.mkdirSync(OUT, { recursive: true });
const b = await puppeteer.launch({ executablePath: CHROME, headless: 'new', args: ['--no-sandbox', '--disable-dev-shm-usage'] });
const p = await b.newPage();
await p.setViewport({ width: 412, height: 915 });
const errs = [];
p.on('pageerror', (e) => errs.push(e.message));
await p.goto(URL, { waitUntil: 'networkidle2', timeout: 60000 });
await new Promise((r) => setTimeout(r, 2500));
if (!(await p.evaluate(() => !!window.__th?.startMiniGame))) {
  console.error('DEV-ONLY: window.__th missing — point MINI_URL at `npm run dev`, not dist/preview.');
  await b.close(); process.exit(2);
}
for (const id of ['whack', 'memory', 'knife', 'bell']) {
  await p.evaluate((gid) => {
    const g = window.__th.MINI_GAMES.find((x) => x.id === gid);
    window.__th.startMiniGame({ game: g, level: 16, onFinish: () => {} });
  }, id);
  await new Promise((r) => setTimeout(r, 1800));
  await p.screenshot({ path: `${OUT}/${id}.png` });
}
console.log('pageerrors', errs);
await b.close();
