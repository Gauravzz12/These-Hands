import puppeteer from 'puppeteer-core';
import fs from 'node:fs';

const OUT = process.env.MINI_OUT || '/home/antigravity/.gemini/jetski/brain/v1/default/jetski_remote_agents_3p_devbox/b8d0bcd3-15d2-40cf-8752-47968025cb35/recordings';
const CHROME = process.env.CHROME_PATH || '/usr/bin/google-chrome';
const URL = process.env.MINI_URL || 'http://localhost:4173/';

fs.mkdirSync(OUT, { recursive: true });
const b = await puppeteer.launch({ executablePath: CHROME, headless: 'new', args: ['--no-sandbox', '--disable-dev-shm-usage'] });
const p = await b.newPage();
await p.setViewport({ width: 412, height: 915 });
const errs = [];
p.on('pageerror', (e) => errs.push(e.message));
await p.goto(URL, { waitUntil: 'networkidle2', timeout: 60000 });
await new Promise((r) => setTimeout(r, 2500));
console.log('th', await p.evaluate(() => !!window.__th?.startMiniGame));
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
