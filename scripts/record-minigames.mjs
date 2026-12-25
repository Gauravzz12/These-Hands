// DEV-ONLY tooling: reads window.__th / window.__miniState, which exist only
// under `npm run dev` (import.meta.env.DEV) — NOT in dist/ or `vite preview`.
// Usage: npm run dev -- --port 4173   (in another terminal)
//        MINI_URL=http://localhost:4173/ node scripts/record-minigames.mjs
// Env: MINI_OUT (output dir), CHROME_PATH (Chromium binary), MINI_URL.
import puppeteer from 'puppeteer-core';
import fs from 'node:fs';
import { spawn } from 'node:child_process';

const OUT = process.env.MINI_OUT || new URL('../recordings/minigames/', import.meta.url).pathname;
const CHROME = process.env.CHROME_PATH || process.env.CHROME || '/usr/bin/google-chrome';
const URL = process.env.MINI_URL || 'http://localhost:4173/';
const MAX_SEC = Number(process.env.MINI_MAX_SEC || 10);

fs.mkdirSync(OUT, { recursive: true });
const b = await puppeteer.launch({
  executablePath: CHROME,
  headless: 'new',
  args: ['--no-sandbox', '--disable-dev-shm-usage', '--use-gl=angle', '--use-angle=swiftshader'],
});
const p = await b.newPage();
await p.setViewport({ width: 412, height: 915, deviceScaleFactor: 1 });
const errs = [];
p.on('pageerror', (e) => errs.push(e.message));
p.on('console', (msg) => {
  if (msg.type() === 'error') errs.push(msg.text());
});
await p.goto(URL, { waitUntil: 'networkidle2', timeout: 60000 });
await new Promise((r) => setTimeout(r, 2000));
if (!(await p.evaluate(() => !!window.__th?.startMiniGame))) {
  console.error('DEV-ONLY: window.__th missing — point MINI_URL at `npm run dev`, not dist/preview.');
  await b.close(); process.exit(2);
}

// In-page human-like bot: exercises hits, misses, combos, and band-aids
const BOT = (id) => {
  const cv = document.getElementById('miniCanvas');
  let lastAct = 0, memWait = 0, knifeTaps = 0;
  const tap = (x, y) => {
    const r = cv.getBoundingClientRect();
    cv.dispatchEvent(new PointerEvent('pointerdown', {
      clientX: r.left + (x * r.width) / 420,
      clientY: r.top + (y * r.height) / 560,
      bubbles: true,
    }));
  };
  window.__botStop = false;
  const iv = setInterval(() => {
    if (window.__botStop || !window.__miniState) { clearInterval(iv); return; }
    const s = window.__miniState();
    if (s.done) { clearInterval(iv); return; }
    const now = performance.now();
    if (id === 'whack') {
      if (now - lastAct < 360) return;
      const t = s.items
        .filter((i) => !i.dead && !i.bomb && i.rise > 0.45)
        .sort((a, b2) => b2.gold - a.gold)[0];
      if (t) {
        tap(t.x + (Math.random() * 14 - 7), t.y - 42);
        lastAct = now;
      }
    } else if (id === 'memory') {
      if (s.showing || s.roundLocked || now < memWait) return;
      const pad = s.seq[s.seqIdx];
      if (pad == null) return;
      tap(74 + (pad % 3) * 136, 176 + Math.floor(pad / 3) * 132);
      memWait = now + 460;
    } else if (id === 'knife') {
      const gaps = [104, 165, 229, 291];
      // Show 1 deliberate finger hit once we've scored 1 gap stab so band-aid/recoil animation is visible
      if (knifeTaps >= 1 && s.bandaids === 0 && s.knifeX >= 180 && s.knifeX <= 212 && now - lastAct > 300) {
        tap(s.knifeX, s.stabY);
        lastAct = now;
        knifeTaps++;
      } else if (now - lastAct >= 520 && gaps.some((g) => Math.abs(s.knifeX - g) < 10)) {
        tap(s.knifeX, s.stabY);
        lastAct = now;
        knifeTaps++;
      }
    } else if (id === 'bell') {
      if (now - lastAct < 650) return;
      if (Math.abs(s.needle - (s.goldC ?? 0.5)) < 0.022) {
        tap(210, 320);
        lastAct = now;
      }
    }
  }, 16);
};

const list = process.argv[2] ? process.argv[2].split(',') : ['knife', 'whack', 'memory', 'bell'];
for (const id of list) {
  await p.evaluate((gid) => {
    const g = window.__th.MINI_GAMES.find((x) => x.id === gid);
    window.__miniResult = null;
    window.__th.startMiniGame({ game: g, level: 16, onFinish: (r) => { window.__miniResult = r; } });
  }, id);
  await new Promise((r) => setTimeout(r, 700));
  await p.evaluate(BOT, id);

  const client = await p.createCDPSession();
  const tmpDir = `${OUT}/frames_${id}`;
  fs.rmSync(tmpDir, { recursive: true, force: true });
  fs.mkdirSync(tmpDir, { recursive: true });
  let frames = 0;
  let shotSaved = false;
  client.on('Page.screencastFrame', async ({ data, sessionId }) => {
    const buf = Buffer.from(data, 'base64');
    fs.writeFileSync(`${tmpDir}/f_${String(frames).padStart(4, '0')}.jpg`, buf);
    frames++;
    try { await client.send('Page.screencastFrameAck', { sessionId }); } catch {}
  });
  await client.send('Page.startScreencast', { format: 'jpeg', quality: 82, everyNthFrame: 1 });

  const t0 = Date.now();
  let state = null;
  while (Date.now() - t0 < MAX_SEC * 1000) {
    await new Promise((r) => setTimeout(r, 250));
    state = await p.evaluate(() => (window.__miniState ? window.__miniState() : null));
    if (!shotSaved && Date.now() - t0 > 3200) {
      await p.screenshot({ path: `${OUT}/${id}-preview.png` });
      shotSaved = true;
    }
    if (state && state.done) break;
  }
  await client.send('Page.stopScreencast').catch(() => {});
  await p.evaluate(() => { window.__botStop = true; });
  await client.detach().catch(() => {});

  // Build crisp MP4 from captured frames using actual elapsed framerate
  const elapsedSec = Math.max(1, (Date.now() - t0) / 1000);
  const fps = Math.max(8, Math.min(30, frames / elapsedSec));
  if (frames > 2) {
    const ff = spawn('ffmpeg', [
      '-y', '-framerate', fps.toFixed(2),
      '-i', `${tmpDir}/f_%04d.jpg`,
      '-vf', 'scale=384:-2',
      '-c:v', 'libx264', '-pix_fmt', 'yuv420p', '-crf', '22', '-preset', 'veryfast',
      '-movflags', '+faststart',
      `${OUT}/${id}.mp4`,
    ], { stdio: 'ignore' });
    await new Promise((r) => ff.on('close', r));
  }
  fs.rmSync(tmpDir, { recursive: true, force: true });
  await p.evaluate(() => { document.getElementById('miniQuit')?.click(); document.getElementById('miniDone')?.click(); });
  await new Promise((r) => setTimeout(r, 300));
  console.log(id, 'frames', frames, 'fps', fps.toFixed(1), 'score', state?.score, 'lives', state?.lives, 'nicks', state?.nicks, 'bandaids', state?.bandaids);
}

console.log('errors:', errs);
await b.close();
