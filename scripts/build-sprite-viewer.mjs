import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { V2_CONFIGS } from '../src/game/enemySpritesV2.js';
import { ALL_ENEMIES } from '../src/game/enemies.js';
import { WORLDS, worldEnemyDef } from '../src/game/worlds.js';
import { GROUPS, CONFIG } from '../src/game/config.js';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const ROOT = path.resolve(__dirname, '..');
const OUT_PATH = path.join(ROOT, 'tools', 'sprite-animations.html');

const BOSS_BG_SET = new Set([9, 19, 29, 39, 49, 54, 59, 205, 215]);
const STAGE_FLOOR = [
  0.80, 0.85, 0.68, 0.83, 0.85, 0.82, 0.90, 0.86, 0.86, 0.89,
  0.82, 0.88, 0.88, 0.80, 0.88, 0.80, 0.88, 0.88, 0.90, 0.82,
];
const BOSS_FLOOR = {};
const FLOOR_OVERRIDE = { 52: 0.96, 54: 0.84 };
const STAGE_FALLBACK = [
  '#a8c6d8', '#9fd3ee', '#333a45', '#9aa5ad', '#232742',
  '#274435', '#20301f', '#e0c184', '#7286a0', '#16283e',
  '#0d2b45', '#c96f35', '#2a0f0c', '#e8e2d2', '#3c4148',
  '#241a3d', '#8a97a8', '#1d1410', '#0d0a1a', '#fdf3cf',
];

function buildSpriteDataset() {
  const byIdx = new Map(V2_CONFIGS.map((cfg) => [cfg.idx, cfg]));
  const items = [];

  for (let i = 0; i < ALL_ENEMIES.length; i++) {
    const e = ALL_ENEMIES[i];
    const cfg = byIdx.get(i);
    if (!cfg) continue;
    const role = i === 59
      ? 'Final Boss'
      : e.boss
        ? 'Boss'
        : e.miniBoss
          ? 'Mini-Boss'
          : e.elite
            ? 'Elite'
            : 'Regular';
    const floorFrac = FLOOR_OVERRIDE[i] || (e.boss && BOSS_FLOOR[i]) || STAGE_FLOOR[e.group] || 0.78;
    const stageBg = ((e.boss || e.miniBoss) && BOSS_BG_SET.has(i))
      ? `/stage-bg/boss${i}.webp`
      : `/stage-bg/g${e.group}.webp`;
    const bs = CONFIG.bossSpecials?.[i] || null;
    items.push({
      idx: i,
      stageNum: i + 1,
      id: cfg.id,
      name: e.name,
      category: 'campaign',
      group: e.group,
      groupName: GROUPS[e.group]?.name || `Chapter ${e.group + 1}`,
      role,
      isBossTier: !!(e.boss || e.miniBoss),
      isBoss: !!e.boss,
      atkInterval: e.atkInterval,
      scale: e.scale || 1.0,
      floorFrac,
      stageBg,
      fallbackBg: STAGE_FALLBACK[e.group] || '#1d1a26',
      refH: cfg.refH,
      cheekX: cfg.cheekX ?? 0.22,
      cheekY: cfg.cheekY ?? 0.55,
      colors: cfg.colors || [],
      thumb: cfg.thumb,
      poses: cfg.poses || {},
      bossSpecial: bs ? { name: bs.name, kind: bs.kind, blurb: bs.blurb || bs.desc || '' } : null,
    });
  }

  for (let w = 0; w < WORLDS.length; w++) {
    const world = WORLDS[w];
    for (let s = 0; s < world.enemies.length; s++) {
      const def = worldEnemyDef(w, s);
      const cfg = byIdx.get(def.idx);
      if (!cfg) continue;
      const role = def.worldBoss ? 'World Boss' : def.miniBoss ? 'Mini-Boss' : 'World Foe';
      const stageBg = def.worldBoss && BOSS_BG_SET.has(def.idx) ? `/stage-bg/boss${def.idx}.webp` : world.bg;
      const bs = CONFIG.bossSpecials?.[def.idx] || null;
      items.push({
        idx: def.idx,
        stageNum: null,
        worldSlot: `W${w + 1}-${s + 1}`,
        id: cfg.id,
        name: def.name,
        category: 'world',
        world: w,
        group: 12 + w,
        groupName: world.name,
        role,
        isBossTier: !!(def.worldBoss || def.miniBoss),
        isBoss: !!(def.worldBoss || def.miniBoss),
        atkInterval: def.atkInterval,
        scale: def.scale || 1.0,
        floorFrac: 0.80,
        stageBg,
        fallbackBg: w === 0 ? '#2a0f0c' : '#0d0a1a',
        refH: cfg.refH,
        cheekX: cfg.cheekX ?? 0.22,
        cheekY: cfg.cheekY ?? 0.55,
        colors: cfg.colors || [],
        thumb: cfg.thumb,
        poses: cfg.poses || {},
        bossSpecial: bs ? { name: bs.name, kind: bs.kind, blurb: bs.blurb || bs.desc || '' } : null,
      });
    }
  }

  const dummy = byIdx.get(300);
  if (dummy) {
    items.push({
      idx: 300,
      stageNum: null,
      worldSlot: 'BLITZ',
      id: dummy.id,
      name: dummy.name,
      category: 'mode',
      group: 0,
      groupName: 'Golden Blitz',
      role: 'Mode Target',
      isBossTier: false,
      isBoss: false,
      atkInterval: 2.0,
      scale: 1.05,
      floorFrac: 0.80,
      stageBg: '/stage-bg/g0.webp',
      fallbackBg: '#1e1b2e',
      refH: dummy.refH,
      cheekX: dummy.cheekX ?? 0.25,
      cheekY: dummy.cheekY ?? 0.45,
      colors: dummy.colors || [],
      thumb: dummy.thumb,
      poses: dummy.poses || {},
      bossSpecial: null,
    });
  }

  return items;
}

const DATA_JSON = JSON.stringify(buildSpriteDataset()).replace(/</g, '\\u003c');

const HTML = `<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="UTF-8">
  <meta name="viewport" content="width=device-width, initial-scale=1.0">
  <title>These Hands — Sprite Animations &amp; Attack Sequences</title>
  <style>
    :root {
      --bg: #0b0f19;
      --panel: #121827;
      --panel-2: #192236;
      --border: rgba(255, 255, 255, 0.1);
      --gold: #f59e0b;
      --gold-soft: rgba(245, 158, 11, 0.16);
      --sky: #38bdf8;
      --red: #ef4444;
      --green: #22c55e;
      --purple: #a855f7;
      --text: #f8fafc;
      --muted: #94a3b8;
      --dim: #64748b;
    }
    * { box-sizing: border-box; margin: 0; padding: 0; }
    body {
      background: var(--bg);
      color: var(--text);
      font-family: system-ui, -apple-system, "Segoe UI", Roboto, sans-serif;
      min-height: 100vh;
      display: flex;
      flex-direction: column;
    }
    header {
      padding: 12px 18px;
      background: #0f1524;
      border-bottom: 1px solid var(--border);
      display: flex;
      align-items: center;
      justify-content: space-between;
      gap: 12px;
      flex-wrap: wrap;
    }
    .brand { display: flex; align-items: center; gap: 10px; }
    .brand h1 { font-size: 1.08rem; font-weight: 900; letter-spacing: 0.03em; }
    .brand h1 span { color: var(--gold); }
    .brand small { color: var(--muted); font-size: 0.78rem; font-weight: 600; display: block; }
    .mode-switch { display: flex; gap: 6px; flex-wrap: wrap; align-items: center; }
    .btn {
      background: #1e293b;
      color: #fff;
      border: 1px solid rgba(255, 255, 255, 0.12);
      border-radius: 10px;
      padding: 7px 12px;
      font-size: 0.8rem;
      font-weight: 700;
      cursor: pointer;
      display: inline-flex;
      align-items: center;
      gap: 6px;
      transition: transform 0.12s ease, background 0.12s ease, border-color 0.12s ease;
      user-select: none;
    }
    .btn:hover:not(:disabled) { background: #2c3b55; border-color: rgba(255, 255, 255, 0.25); }
    .btn:active:not(:disabled) { transform: translateY(1px); }
    .btn:disabled { opacity: 0.42; cursor: not-allowed; }
    .btn.active { background: var(--sky); color: #07111e; border-color: var(--sky); }
    .btn.gold { background: var(--gold); color: #160e02; border-color: var(--gold); }
    .btn.gold:hover:not(:disabled) { background: #fbbf24; }
    .btn.danger { background: rgba(239, 68, 68, 0.18); border-color: rgba(239, 68, 68, 0.45); color: #fecaca; }
    .btn.danger.active { background: var(--red); color: #fff; border-color: var(--red); }
    .btn.purple { background: rgba(168, 85, 247, 0.18); border-color: rgba(168, 85, 247, 0.45); color: #e9d5ff; }
    .btn.purple.active { background: var(--purple); color: #fff; border-color: var(--purple); }
    .btn.sm { padding: 5px 9px; font-size: 0.74rem; border-radius: 8px; }

    /* Studio Layout */
    #studioView {
      flex: 1;
      display: grid;
      grid-template-columns: 320px minmax(0, 1fr);
      min-height: 0;
      height: calc(100vh - 61px);
    }
    .sidebar {
      background: var(--panel);
      border-right: 1px solid var(--border);
      display: flex;
      flex-direction: column;
      min-height: 0;
    }
    .sb-top { padding: 12px; border-bottom: 1px solid var(--border); display: flex; flex-direction: column; gap: 8px; }
    .sb-search {
      width: 100%;
      background: #0b101c;
      color: var(--text);
      border: 1px solid var(--border);
      border-radius: 9px;
      padding: 8px 10px;
      font-size: 0.84rem;
      outline: none;
    }
    .sb-search:focus { border-color: var(--sky); }
    .sb-filters { display: flex; flex-wrap: wrap; gap: 5px; }
    .pill {
      background: #1b2438;
      color: var(--muted);
      border: 1px solid rgba(255,255,255,0.08);
      border-radius: 999px;
      padding: 4px 9px;
      font-size: 0.71rem;
      font-weight: 700;
      cursor: pointer;
    }
    .pill.active { background: var(--sky); color: #07111e; border-color: var(--sky); }
    .sb-list { flex: 1; overflow-y: auto; padding: 8px; display: flex; flex-direction: column; gap: 5px; }
    .sb-item {
      display: flex;
      align-items: center;
      gap: 9px;
      padding: 7px 8px;
      border-radius: 10px;
      border: 1px solid transparent;
      background: rgba(255, 255, 255, 0.02);
      cursor: pointer;
      text-align: left;
      color: inherit;
      width: 100%;
    }
    .sb-item:hover { background: rgba(255, 255, 255, 0.06); }
    .sb-item.active { background: var(--gold-soft); border-color: rgba(245, 158, 11, 0.55); }
    .sb-item img { width: 38px; height: 38px; object-fit: contain; border-radius: 8px; background: #0a0f1a; flex: none; }
    .sb-meta { flex: 1; min-width: 0; }
    .sb-name { font-size: 0.83rem; font-weight: 800; white-space: nowrap; overflow: hidden; text-overflow: ellipsis; }
    .sb-sub { font-size: 0.7rem; color: var(--muted); white-space: nowrap; overflow: hidden; text-overflow: ellipsis; }
    .sb-poses {
      font-size: 0.68rem;
      font-weight: 800;
      padding: 2px 6px;
      border-radius: 999px;
      background: #1f2a40;
      color: var(--sky);
      flex: none;
    }

    /* Main Stage Area */
    .stage-col {
      display: flex;
      flex-direction: column;
      min-height: 0;
      overflow-y: auto;
      padding: 16px 20px 28px;
      gap: 14px;
    }
    .enemy-banner {
      display: flex;
      align-items: center;
      justify-content: space-between;
      flex-wrap: wrap;
      gap: 10px;
      background: var(--panel);
      border: 1px solid var(--border);
      border-radius: 14px;
      padding: 12px 14px;
    }
    .eb-title { display: flex; align-items: center; gap: 10px; flex-wrap: wrap; }
    .eb-title h2 { font-size: 1.2rem; font-weight: 900; }
    .tag {
      font-size: 0.7rem;
      font-weight: 800;
      padding: 3px 8px;
      border-radius: 999px;
      background: #1f2a40;
      color: var(--muted);
      text-transform: uppercase;
    }
    .tag.boss { background: rgba(239, 68, 68, 0.2); color: #fca5a5; }
    .tag.gold { background: var(--gold-soft); color: #fcd34d; }
    .eb-specs { font-size: 0.78rem; color: var(--muted); }
    .eb-specs strong { color: var(--gold); }

    .stage-grid {
      display: grid;
      grid-template-columns: minmax(280px, 430px) minmax(0, 1fr);
      gap: 14px;
      align-items: start;
    }
    .canvas-card {
      background: var(--panel);
      border: 1px solid var(--border);
      border-radius: 16px;
      overflow: hidden;
      display: flex;
      flex-direction: column;
    }
    .canvas-wrap {
      position: relative;
      width: 100%;
      aspect-ratio: 3 / 4;
      background: #0d1322;
    }
    canvas#mainCanvas { width: 100%; height: 100%; display: block; }
    .phase-hud {
      padding: 9px 12px;
      border-top: 1px solid var(--border);
      background: #0e1422;
      display: flex;
      flex-direction: column;
      gap: 6px;
    }
    .phase-row { display: flex; align-items: center; justify-content: space-between; gap: 8px; font-size: 0.76rem; }
    .phase-badge {
      font-weight: 900;
      padding: 2px 8px;
      border-radius: 6px;
      background: #1e293b;
      color: var(--sky);
      letter-spacing: 0.04em;
    }
    .phase-file { color: var(--muted); font-family: ui-monospace, SFMono-Regular, Menlo, monospace; font-size: 0.72rem; overflow: hidden; text-overflow: ellipsis; white-space: nowrap; }
    .prog-track { height: 5px; background: #1e293b; border-radius: 999px; overflow: hidden; }
    .prog-fill { height: 100%; width: 0%; background: linear-gradient(90deg, var(--sky), var(--gold)); transition: width 0.05s linear; }

    .controls-col { display: flex; flex-direction: column; gap: 12px; }
    .card {
      background: var(--panel);
      border: 1px solid var(--border);
      border-radius: 14px;
      padding: 12px 14px;
      display: flex;
      flex-direction: column;
      gap: 10px;
    }
    .card h3 { font-size: 0.78rem; text-transform: uppercase; letter-spacing: 0.06em; color: var(--muted); }
    .btn-row { display: flex; flex-wrap: wrap; gap: 7px; }
    .sub-row { display: flex; align-items: center; justify-content: space-between; flex-wrap: wrap; gap: 8px; padding-top: 4px; border-top: 1px solid rgba(255,255,255,0.06); }
    .kbd-hint { font-size: 0.72rem; color: var(--dim); }

    /* Pose Strip */
    .pose-grid {
      display: grid;
      grid-template-columns: repeat(auto-fill, minmax(126px, 1fr));
      gap: 8px;
    }
    .pose-card {
      background: #0d1322;
      border: 1.5px solid rgba(255, 255, 255, 0.09);
      border-radius: 11px;
      padding: 8px;
      cursor: pointer;
      display: flex;
      flex-direction: column;
      align-items: center;
      gap: 6px;
      color: inherit;
      text-align: center;
    }
    .pose-card:hover { border-color: rgba(56, 189, 248, 0.5); }
    .pose-card.active { border-color: var(--gold); background: rgba(245, 158, 11, 0.1); }
    .pose-card img { width: 88px; height: 88px; object-fit: contain; }
    .pose-key { font-size: 0.76rem; font-weight: 800; color: var(--sky); }
    .pose-dim { font-size: 0.67rem; color: var(--dim); }
    .pose-fn {
      font-size: 0.65rem;
      color: var(--muted);
      font-family: ui-monospace, SFMono-Regular, Menlo, monospace;
      word-break: break-all;
      line-height: 1.25;
    }

    /* All-73 Grid View */
    #gridView { display: none; padding: 16px 20px 40px; flex-direction: column; gap: 14px; }
    #gridView.active { display: flex; }
    .grid-toolbar {
      background: var(--panel);
      border: 1px solid var(--border);
      border-radius: 14px;
      padding: 12px 14px;
      display: flex;
      align-items: center;
      justify-content: space-between;
      flex-wrap: wrap;
      gap: 10px;
    }
    .mini-grid {
      display: grid;
      grid-template-columns: repeat(auto-fill, minmax(220px, 1fr));
      gap: 12px;
    }
    .mini-card {
      background: var(--panel);
      border: 1px solid var(--border);
      border-radius: 14px;
      overflow: hidden;
      display: flex;
      flex-direction: column;
      cursor: pointer;
      transition: border-color 0.15s ease, transform 0.15s ease;
    }
    .mini-card:hover { border-color: var(--gold); transform: translateY(-2px); }
    .mini-card canvas { width: 100%; aspect-ratio: 4 / 3; display: block; background: #0d1322; }
    .mini-foot { padding: 9px 11px; display: flex; flex-direction: column; gap: 3px; border-top: 1px solid var(--border); }
    .mini-top { display: flex; align-items: center; justify-content: space-between; gap: 6px; font-size: 0.82rem; font-weight: 800; }
    .mini-sub { font-size: 0.71rem; color: var(--muted); display: flex; justify-content: space-between; gap: 6px; }

    @media (max-width: 980px) {
      #studioView { grid-template-columns: 1fr; height: auto; }
      .sidebar { max-height: 300px; border-right: none; border-bottom: 1px solid var(--border); }
      .stage-grid { grid-template-columns: 1fr; }
    }
  </style>
</head>
<body>
  <header>
    <div class="brand">
      <div>
        <h1>THESE HANDS · <span>SPRITE ANIMATION STUDIO</span></h1>
        <small>All 73 V2 sprites · Accurate engine attack windup/lunge/follow-through, boss specials &amp; pose inspection</small>
      </div>
    </div>
    <div class="mode-switch">
      <button type="button" class="btn active" id="tabStudioBtn">🎬 Animation Studio</button>
      <button type="button" class="btn" id="tabGridBtn">🧩 All 73 Grid View</button>
    </div>
  </header>

  <section id="studioView">
    <aside class="sidebar">
      <div class="sb-top">
        <input type="search" class="sb-search" id="searchInput" placeholder="Search enemy, stage #, chapter, pose..." />
        <div class="sb-filters" id="filterBar">
          <button type="button" class="pill active" data-filter="all">All (73)</button>
          <button type="button" class="pill" data-filter="bosses">Bosses &amp; Elites</button>
          <button type="button" class="pill" data-filter="multi">Multi-Frame</button>
          <button type="button" class="pill" data-filter="special">Has Special</button>
          <button type="button" class="pill" data-filter="campaign">Campaign (60)</button>
          <button type="button" class="pill" data-filter="world">Worlds (12)</button>
        </div>
      </div>
      <div class="sb-list" id="rosterList"></div>
    </aside>

    <div class="stage-col">
      <div class="enemy-banner">
        <div>
          <div class="eb-title">
            <h2 id="curName">—</h2>
            <span class="tag" id="curStageTag">—</span>
            <span class="tag" id="curRoleTag">—</span>
          </div>
          <div class="eb-specs" id="curMeta">—</div>
        </div>
        <div class="eb-specs" id="curSpecialDesc"></div>
      </div>

      <div class="stage-grid">
        <div class="canvas-card">
          <div class="canvas-wrap">
            <canvas id="mainCanvas"></canvas>
          </div>
          <div class="phase-hud">
            <div class="phase-row">
              <span class="phase-badge" id="phaseBadge">IDLE</span>
              <span id="poseBadge" style="font-weight:800;color:#fcd34d;font-size:0.75rem;">idle</span>
            </div>
            <div class="phase-row">
              <span class="phase-file" id="phaseFile">—</span>
              <span id="phaseTiming" style="color:var(--dim);font-size:0.71rem;">0.00s</span>
            </div>
            <div class="prog-track"><div class="prog-fill" id="progFill"></div></div>
          </div>
        </div>

        <div class="controls-col">
          <div class="card">
            <h3>Sequences &amp; States</h3>
            <div class="btn-row">
              <button type="button" class="btn gold" id="btnPlayAtk">⚔ Play Attack</button>
              <button type="button" class="btn" id="btnLoopAtk">🔁 Loop Attack</button>
              <button type="button" class="btn purple" id="btnPlaySpec">👑 Play Special</button>
              <button type="button" class="btn" id="btnHit">💥 Hit Flash</button>
              <button type="button" class="btn" id="btnDizzy">💫 Dizzy</button>
              <button type="button" class="btn danger" id="btnEnrage">🔥 Enraged</button>
              <button type="button" class="btn" id="btnKo">💀 KO Fall</button>
              <button type="button" class="btn" id="btnReset">⏹ Reset Idle</button>
            </div>
            <div class="sub-row">
              <div class="btn-row" id="speedBar">
                <span style="font-size:0.74rem;color:var(--muted);font-weight:700;align-self:center;">Speed:</span>
                <button type="button" class="btn sm" data-spd="0.25">0.25×</button>
                <button type="button" class="btn sm" data-spd="0.5">0.5×</button>
                <button type="button" class="btn sm active" data-spd="1">1×</button>
                <button type="button" class="btn sm" data-spd="1.5">1.5×</button>
              </div>
              <div class="btn-row">
                <button type="button" class="btn sm active" id="btnToggleBg">🖼️ Stage BG</button>
                <button type="button" class="btn sm" id="btnToggleReticle">🎯 Cheek</button>
              </div>
            </div>
            <div class="kbd-hint">Shortcuts: <b>Space</b> Attack · <b>S</b> Special · <b>H</b> Hit · <b>D</b> Dizzy · <b>↑/↓</b> Prev/Next enemy</div>
          </div>

          <div class="card">
            <h3>All Poses in Enemy Config (click any card to lock &amp; inspect frame)</h3>
            <div class="pose-grid" id="poseStrip"></div>
          </div>
        </div>
      </div>
    </div>
  </section>

  <section id="gridView">
    <div class="grid-toolbar">
      <div class="btn-row">
        <button type="button" class="btn active" id="gIdleBtn">⏹ Idle All</button>
        <button type="button" class="btn gold" id="gAtkBtn">⚔ Play Attack All</button>
        <button type="button" class="btn" id="gLoopBtn">🔁 Loop Attacks</button>
        <button type="button" class="btn purple" id="gSpecBtn">👑 Play Specials</button>
        <button type="button" class="btn" id="gDizzyBtn">💫 Dizzy All</button>
      </div>
      <div style="font-size:0.8rem;color:var(--muted);">Click any card to open it in the Animation Studio.</div>
    </div>
    <div class="mini-grid" id="miniGrid"></div>
  </section>

  <script>
    const SPRITES = ${DATA_JSON};

    function candidateUrls(src) {
      if (!src) return [];
      const clean = src.startsWith('/') ? src : '/' + src;
      if (window.location.protocol === 'file:') {
        return ['../public' + clean, './public' + clean, '.' + clean, clean];
      }
      return [clean, '../public' + clean, './public' + clean];
    }

    const IMG_CACHE = new Map();
    function loadImage(src) {
      if (!src) return null;
      if (IMG_CACHE.has(src)) return IMG_CACHE.get(src);
      const candidates = candidateUrls(src);
      let idx = 0;
      const entry = { img: new Image(), ready: false, white: null };
      entry.img.onload = () => {
        entry.ready = entry.img.naturalWidth > 0;
        try {
          const c = document.createElement('canvas');
          c.width = entry.img.naturalWidth;
          c.height = entry.img.naturalHeight;
          const cx = c.getContext('2d');
          cx.drawImage(entry.img, 0, 0);
          cx.globalCompositeOperation = 'source-in';
          cx.fillStyle = '#ffffff';
          cx.fillRect(0, 0, c.width, c.height);
          entry.white = c;
        } catch {}
      };
      entry.img.onerror = () => {
        idx++;
        if (idx < candidates.length) entry.img.src = candidates[idx];
      };
      entry.img.src = candidates[0];
      IMG_CACHE.set(src, entry);
      return entry;
    }

    function resolvePose(enemy, poseName) {
      const poses = enemy.poses || {};
      const valid = (k) => poses[k] ? { key: k, def: poses[k], rec: loadImage(poses[k].src) } : null;
      if (poses[poseName]) return valid(poseName);
      if (poseName.startsWith('atk') || poseName.startsWith('attack') || poseName === 'bananaSling') {
        for (const k of ['attack', 'attack2', 'attack1', 'atkFollow', 'atkWindup']) {
          if (poses[k]) return valid(k);
        }
      }
      if (poseName.startsWith('rockStun') || poseName === 'dizzy') {
        for (const k of ['rockStun2', 'rockStun', 'dizzy']) {
          if (poses[k]) return valid(k);
        }
      }
      if (poseName === 'spFollow' || poseName === 'spPose') {
        for (const k of ['spPose', 'spFollow', 'attack']) {
          if (poses[k]) return valid(k);
        }
      }
      if (poses.idle) return valid('idle');
      const firstKey = Object.keys(poses)[0];
      return firstKey ? valid(firstKey) : null;
    }

    function hasMultiAttack(enemy) {
      const p = enemy.poses || {};
      const srcs = new Set();
      for (const k of ['atkWindup', 'attack1', 'attack', 'attack2', 'atkFollow']) {
        if (p[k]) srcs.add(p[k].src);
      }
      return srcs.size > 1;
    }

    function hasSpecialPose(enemy) {
      const p = enemy.poses || {};
      return !!(p.spPose || p.spFollow || p.bananaSling || p.rockStun || p.rockStun2 || enemy.bossSpecial);
    }

    function computePoseForState(enemy, st) {
      const p = enemy.poses || {};
      if (st.pinnedPose && p[st.pinnedPose]) {
        return { key: st.pinnedPose, phase: 'INSPECT (' + st.pinnedPose.toUpperCase() + ')', progress: 1 };
      }
      if (st.dead) {
        return { key: p.dizzy ? 'dizzy' : 'idle', phase: 'KO FALL', progress: Math.min(1, st.fallA) };
      }
      if (st.specMode === 'telegraph') {
        return { key: 'idle', phase: 'SPECIAL TELEGRAPH', progress: 1 - Math.max(0, st.specT / 0.45) };
      }
      if (st.specMode === 'anim') {
        let key = 'attack';
        if (p.rockStun2 || p.rockStun) key = p.rockStun2 ? 'rockStun2' : 'rockStun';
        else if (p.spFollow && st.specAt >= 0.34) key = 'spFollow';
        else if (p.spPose) key = 'spPose';
        else if (p.bananaSling) key = 'bananaSling';
        return { key, phase: 'SPECIAL (' + key + ')', progress: Math.min(1, st.specAt / 0.86) };
      }
      const curI = enemy.atkInterval || 2.0;
      const windupDur = Math.max(0.18, Math.min(0.32, curI * 0.22));
      const lungeDur = 0.36;
      if (st.atkMode === 'windup') {
        const isShogun = enemy.idx === 29 || enemy.name === 'Shogun Warlord';
        let key = 'attack';
        if (p.atkWindup && (isShogun ? st.windupT > windupDur * 0.5 : st.windupT > windupDur * 0.4)) key = 'atkWindup';
        else if (p.attack1) key = 'attack1';
        return { key, phase: 'ATTACK WINDUP', progress: Math.min(1, 1 - st.windupT / windupDur) };
      }
      if (st.atkMode === 'lunge') {
        let key = 'attack';
        if (p.atkFollow && st.lungeT <= lungeDur * 0.5) key = 'atkFollow';
        else if (p.attack2) key = 'attack2';
        const phase = (p.atkFollow && st.lungeT <= lungeDur * 0.5) ? 'FOLLOW-THROUGH' : 'ATTACK STRIKE';
        return { key, phase, progress: Math.min(1, 1 - st.lungeT / lungeDur) };
      }
      if (st.enraged && p.enrage) {
        return { key: 'enrage', phase: 'ENRAGED', progress: 1 };
      }
      if (st.dizzy && p.dizzy) {
        return { key: 'dizzy', phase: 'DIZZY', progress: 1 };
      }
      return { key: 'idle', phase: st.enraged ? 'IDLE (ENRAGED)' : st.dizzy ? 'IDLE (DIZZY)' : 'IDLE', progress: 0 };
    }

    function createAnimState() {
      return {
        time: 0,
        atkMode: 'idle',
        windupT: 0,
        lungeT: 0,
        loopAttack: false,
        loopDelay: 0,
        specMode: 'idle',
        specT: 0,
        specAt: 0,
        hitT: 0,
        squashT: 0,
        dizzy: false,
        enraged: false,
        dead: false,
        fallA: 0,
        pinnedPose: null,
      };
    }

    function triggerAttack(enemy, st) {
      st.pinnedPose = null;
      st.dead = false;
      st.fallA = 0;
      st.specMode = 'idle';
      const curI = enemy.atkInterval || 2.0;
      st.atkMode = 'windup';
      st.windupT = Math.max(0.18, Math.min(0.32, curI * 0.22));
      st.lungeT = 0;
    }

    function triggerSpecial(enemy, st) {
      st.pinnedPose = null;
      st.dead = false;
      st.fallA = 0;
      st.atkMode = 'idle';
      st.specMode = 'telegraph';
      st.specT = 0.45;
      st.specAt = 0;
    }

    function stepAnimState(enemy, st, dt) {
      st.time += dt;
      if (st.hitT > 0) st.hitT = Math.max(0, st.hitT - dt);
      if (st.squashT > 0) st.squashT = Math.max(0, st.squashT - dt);
      if (st.dead) {
        st.fallA = Math.min(1, st.fallA + dt * 2.1);
        return;
      }
      if (st.specMode === 'telegraph') {
        st.specT -= dt;
        if (st.specT <= 0) {
          st.specMode = 'anim';
          st.specAt = 0;
        }
      } else if (st.specMode === 'anim') {
        st.specAt += dt;
        if (st.specAt >= 0.86) {
          st.specMode = 'idle';
          st.specAt = 0;
        }
      } else if (st.atkMode === 'windup') {
        st.windupT -= dt;
        if (st.windupT <= 0) {
          st.atkMode = 'lunge';
          st.lungeT = 0.36;
        }
      } else if (st.atkMode === 'lunge') {
        st.lungeT -= dt;
        if (st.lungeT <= 0) {
          st.atkMode = 'idle';
          st.lungeT = 0;
          if (st.loopAttack) st.loopDelay = 0.45;
        }
      } else if (st.loopAttack && !st.pinnedPose) {
        st.loopDelay -= dt;
        if (st.loopDelay <= 0) triggerAttack(enemy, st);
      }
    }

    function viewerRnd(n) {
      const x = Math.sin(n * 127.1 + 311.7) * 43758.5453;
      return x - Math.floor(x);
    }

    function viewerSpecKind(enemy) {
      if (enemy.idx === 49 || enemy.idx === 59 || enemy.bossSpecial?.kind === 'overheat') return 'burn';
      if (enemy.idx === 54) return 'abyss';
      return enemy.bossSpecial?.kind || 'heavy';
    }

    function viewerSpecColors(kind) {
      if (kind === 'burn') return { core: '#fff6b3', mid: '#ff9f1c', edge: '#e03c1f', rgb: '255,140,30' };
      if (kind === 'abyss') return { core: '#e0fbff', mid: '#38bdf8', edge: '#0284c7', rgb: '56,189,248' };
      if (kind === 'slow' || kind === 'lock') return { core: '#f3e8ff', mid: '#c084fc', edge: '#7e22ce', rgb: '192,132,252' };
      if (kind === 'shield') return { core: '#e0f2fe', mid: '#60a5fa', edge: '#2563eb', rgb: '96,165,250' };
      return { core: '#fef9c3', mid: '#ffd23e', edge: '#ea580c', rgb: '255,210,62' };
    }

    function drawViewerSpecVfx(ctx, W, H, enemy, st, cx, feetY, gw, gh) {
      const kind = viewerSpecKind(enemy);
      const col = viewerSpecColors(kind);
      const ox = cx;
      const oy = feetY - gh * 0.55 + (kind === 'burn' ? gh * 0.04 : 0);
      const px = W / 2;
      const py = H * 0.88;
      const dur = 0.86;
      const chargeT = 0.34;
      const t = st.specAt;
      ctx.save();
      if (t < chargeT) {
        const cp = Math.max(0, Math.min(1, t / chargeT));
        const rC = 14 + gw * 0.26 * cp;
        const cg = ctx.createRadialGradient(ox, oy, 0, ox, oy, rC);
        cg.addColorStop(0, 'rgba(' + col.rgb + ',0.85)');
        cg.addColorStop(0.5, 'rgba(' + col.rgb + ',0.35)');
        cg.addColorStop(1, 'rgba(' + col.rgb + ',0)');
        ctx.fillStyle = cg;
        ctx.beginPath();
        ctx.arc(ox, oy, rC, 0, Math.PI * 2);
        ctx.fill();
        ctx.strokeStyle = col.mid;
        ctx.lineWidth = 2.4;
        for (let i = 0; i < 6; i++) {
          const a = i * (Math.PI / 3) + t * 4.5;
          const rO = gw * 0.58 * (1 - cp * 0.65);
          ctx.globalAlpha = 0.35 + 0.55 * cp;
          ctx.beginPath();
          ctx.moveTo(ox + Math.cos(a) * rO, oy + Math.sin(a) * rO);
          ctx.lineTo(ox + Math.cos(a) * (rO * 0.35), oy + Math.sin(a) * (rO * 0.35));
          ctx.stroke();
        }
        ctx.strokeStyle = col.core;
        ctx.lineWidth = 2;
        ctx.globalAlpha = 0.5 + 0.4 * cp;
        ctx.beginPath();
        ctx.arc(ox, oy, Math.max(6, gw * 0.42 * (1 - cp * 0.72)), 0, Math.PI * 2);
        ctx.stroke();
      } else {
        const k = Math.max(0, Math.min(1, (t - chargeT) / (dur - chargeT)));
        const fade = Math.sin(Math.min(1, k * 1.15) * Math.PI);
        if (kind === 'burn' || kind === 'abyss') {
          const spread = (gw * 0.56 + W * 0.28 * k) * (1 + 0.07 * Math.sin(t * 42));
          const tipY = oy + (py + 28 - oy) * Math.min(1, k * 1.9);
          const grd = ctx.createLinearGradient(ox, oy, px, tipY);
          grd.addColorStop(0, 'rgba(' + col.rgb + ',' + (0.75 * fade).toFixed(2) + ')');
          grd.addColorStop(0.55, 'rgba(' + col.rgb + ',' + (0.42 * fade).toFixed(2) + ')');
          grd.addColorStop(1, 'rgba(' + col.rgb + ',0)');
          ctx.fillStyle = grd;
          ctx.beginPath();
          ctx.moveTo(ox - gw * 0.14, oy);
          ctx.lineTo(ox + gw * 0.14, oy);
          ctx.lineTo(px + spread, tipY);
          ctx.lineTo(px - spread, tipY);
          ctx.closePath();
          ctx.fill();
          for (let r = 0; r < 3; r++) {
            const rk = Math.max(0, Math.min(1, (k - r * 0.12) / 0.76));
            if (rk <= 0) continue;
            const ry = oy + (py - oy) * rk;
            const rx = gw * 0.24 + (W * 0.42) * rk;
            ctx.strokeStyle = r === 0 ? col.core : col.mid;
            ctx.lineWidth = Math.max(1.5, 4.5 * (1 - rk));
            ctx.globalAlpha = 0.72 * (1 - rk) * fade;
            ctx.beginPath();
            ctx.ellipse(ox + (px - ox) * rk, ry, rx, rx * 0.32, 0, 0, Math.PI * 2);
            ctx.stroke();
          }
          for (let i = 0; i < 14; i++) {
            const pSeed = enemy.idx * 17 + i * 13.7;
            const ang = (viewerRnd(pSeed) - 0.5) * 1.25;
            const spd = 0.55 + viewerRnd(pSeed + 2.1) * 0.65;
            const pk = Math.min(1, k * spd);
            const fxX = ox + (px - ox) * pk + Math.sin(ang) * (gw * 0.2 + W * 0.38 * pk);
            const fxY = oy + (py - oy) * pk;
            ctx.globalAlpha = 0.85 * (1 - pk) * fade;
            ctx.fillStyle = i % 3 === 0 ? col.core : (i % 2 ? col.mid : col.edge);
            if (kind === 'abyss') {
              ctx.beginPath();
              ctx.arc(fxX, fxY, 3 + viewerRnd(pSeed + 4) * 4, 0, Math.PI * 2);
              ctx.fill();
            } else {
              ctx.beginPath();
              ctx.moveTo(fxX, fxY - 6);
              ctx.lineTo(fxX + 3.2, fxY + 4);
              ctx.lineTo(fxX - 3.2, fxY + 4);
              ctx.closePath();
              ctx.fill();
            }
          }
          const flashG = ctx.createLinearGradient(0, H * 0.64, 0, H);
          flashG.addColorStop(0, 'rgba(' + col.rgb + ',0)');
          flashG.addColorStop(1, 'rgba(' + col.rgb + ',' + (0.28 * Math.sin(Math.min(1, k * 1.6) * Math.PI)).toFixed(2) + ')');
          ctx.globalAlpha = 1;
          ctx.fillStyle = flashG;
          ctx.fillRect(0, H * 0.64, W, H * 0.36);
        } else {
          const ry = oy + (py - oy) * Math.min(1, k * 1.25);
          const rr = gw * 0.28 + W * 0.38 * k;
          ctx.strokeStyle = col.mid;
          ctx.lineWidth = Math.max(1.5, 4.5 * (1 - k));
          ctx.globalAlpha = 0.75 * (1 - k);
          ctx.beginPath();
          ctx.ellipse(ox + (px - ox) * k, ry, rr, rr * 0.42, 0, 0, Math.PI * 2);
          ctx.stroke();
          ctx.strokeStyle = col.core;
          ctx.lineWidth = 2.2;
          for (let i = 0; i < 8; i++) {
            const a = (i / 8) * Math.PI * 2 + enemy.idx;
            const d0 = gw * 0.18 + W * 0.22 * k;
            const d1 = d0 + 24 * (1 - k * 0.4);
            ctx.globalAlpha = 0.8 * (1 - k);
            ctx.beginPath();
            ctx.moveTo(ox + Math.cos(a) * d0, oy + Math.sin(a) * d0 * 0.6);
            ctx.lineTo(ox + Math.cos(a) * d1, oy + Math.sin(a) * d1 * 0.6);
            ctx.stroke();
          }
          ctx.globalAlpha = 0.18 * (1 - k);
          ctx.fillStyle = col.mid;
          ctx.fillRect(0, H * 0.78, W, H * 0.22);
        }
      }
      ctx.restore();
    }

    function drawStar(ctx, x, y, r) {
      ctx.beginPath();
      for (let i = 0; i < 10; i++) {
        const a = -Math.PI / 2 + (i * Math.PI) / 5;
        const rr = i % 2 ? r * 0.45 : r;
        const px = x + Math.cos(a) * rr;
        const py = y + Math.sin(a) * rr;
        if (i === 0) ctx.moveTo(px, py);
        else ctx.lineTo(px, py);
      }
      ctx.closePath();
      ctx.fill();
    }

    function renderEnemyCanvas(canvas, enemy, st, opts) {
      const rect = canvas.getBoundingClientRect();
      if (!rect.width || !rect.height) return null;
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      const cw = Math.round(rect.width * dpr);
      const ch = Math.round(rect.height * dpr);
      if (canvas.width !== cw || canvas.height !== ch) {
        canvas.width = cw;
        canvas.height = ch;
      }
      const W = rect.width;
      const H = rect.height;
      const ctx = canvas.getContext('2d');
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      ctx.clearRect(0, 0, W, H);

      // Background
      if (opts.showBg && enemy.stageBg) {
        const bgRec = loadImage(enemy.stageBg);
        if (bgRec && bgRec.ready) {
          const sc = Math.max(W / bgRec.img.naturalWidth, H / bgRec.img.naturalHeight);
          const dw = bgRec.img.naturalWidth * sc;
          const dh = bgRec.img.naturalHeight * sc;
          ctx.drawImage(bgRec.img, (W - dw) / 2, (H - dh) / 2, dw, dh);
        } else {
          ctx.fillStyle = enemy.fallbackBg || '#151c2e';
          ctx.fillRect(0, 0, W, H);
        }
      } else {
        ctx.fillStyle = '#0d1322';
        ctx.fillRect(0, 0, W, H);
        ctx.strokeStyle = 'rgba(255,255,255,0.04)';
        ctx.lineWidth = 1;
        for (let x = 0; x < W; x += 24) { ctx.beginPath(); ctx.moveTo(x, 0); ctx.lineTo(x, H); ctx.stroke(); }
        for (let y = 0; y < H; y += 24) { ctx.beginPath(); ctx.moveTo(0, y); ctx.lineTo(W, y); ctx.stroke(); }
      }

      const idleDef = enemy.poses?.idle || { w: 600, h: 900 };
      const vRows = 24;
      const vCols = Math.max(12, Math.round(vRows * (idleDef.w / Math.max(1, idleDef.h))));
      const sc = enemy.scale || 1.0;
      let gh = Math.min(H * 0.50 * sc, H * 0.72);
      let gw = gh * (vCols / vRows);
      const maxW = Math.max(100, W - 40);
      if (gw > maxW) { gh *= maxW / gw; gw = maxW; }
      const cx = W / 2;
      const feetY = H * (enemy.floorFrac || 0.80);

      // Floor guide + ground shadow
      ctx.fillStyle = 'rgba(0,0,0,0.32)';
      ctx.beginPath();
      ctx.ellipse(cx, feetY + 6, gw * 0.42, Math.max(7, (H - feetY) * 0.16), 0, 0, Math.PI * 2);
      ctx.fill();

      const info = computePoseForState(enemy, st);
      const resolved = resolvePose(enemy, info.key);
      const activePose = resolved ? resolved.def : null;
      const rec = resolved ? resolved.rec : null;

      ctx.save();
      ctx.translate(cx, feetY);

      if (st.dead) {
        const fa = st.fallA;
        ctx.translate(0, -Math.sin(fa * Math.PI) * 17);
        ctx.rotate(-fa * 1.35);
        ctx.scale(1 + Math.sin(fa * Math.PI) * 0.06, 1 - fa * 0.22);
        ctx.globalAlpha = Math.max(0.15, 1 - fa * 0.85);
      } else if (st.hitT > 0) {
        const k = st.hitT / 0.28;
        ctx.rotate(Math.sin(st.hitT * 55) * 0.055 * k);
        ctx.translate(10 * k, 0);
        if (st.squashT > 0) {
          const sq = st.squashT / 0.16;
          ctx.scale(1 + 0.08 * sq, 1 - 0.08 * sq);
        }
      } else if (st.dizzy && !st.pinnedPose && st.atkMode === 'idle' && st.specMode === 'idle') {
        const db = Math.sin(st.time * 2.4);
        ctx.rotate(Math.sin(st.time * 2.6) * 0.045);
        ctx.translate(0, -db * gh * 0.006);
        ctx.scale(1 - 0.003 * db, 1 + 0.008 * db);
      } else if (!st.pinnedPose) {
        const br = Math.sin(st.time * 3.1);
        ctx.rotate(Math.sin(st.time * 1.4) * 0.012);
        ctx.translate(0, -br * gh * 0.012);
        ctx.scale(1 - 0.006 * br, 1 + 0.016 * br);
      }

      if (st.atkMode === 'lunge') {
        const lk = Math.sin((1 - Math.max(0, Math.min(1, st.lungeT / 0.36))) * Math.PI);
        ctx.translate(0, lk * 17);
        ctx.scale(1 + lk * 0.11, 1 + lk * 0.11);
      }

      if (st.specMode === 'anim') {
        if (st.specAt < 0.34) {
          const cp = st.specAt / 0.34;
          ctx.translate(Math.sin(st.time * 95) * 3.5 * cp, 6 * cp);
          ctx.scale(1 + 0.04 * cp, 1 - 0.06 * cp);
        } else {
          const rp = Math.min(1, (st.specAt - 0.34) / 0.52);
          const rk = Math.sin(Math.min(1, rp * 1.45) * Math.PI);
          ctx.translate(Math.sin(st.time * 80) * 2.5 * (1 - rp), 20 * rk);
          ctx.scale(1 + 0.14 * rk, 1 + 0.14 * rk);
        }
      }

      if (st.enraged && !st.dead) {
        ctx.save();
        ctx.globalAlpha = 0.20 + 0.08 * Math.sin(st.time * 6);
        ctx.fillStyle = '#e02318';
        ctx.beginPath();
        ctx.arc(0, -gh * 0.52, gw * 0.62, 0, Math.PI * 2);
        ctx.fill();
        ctx.restore();
      }

      if (st.specMode === 'telegraph') {
        ctx.save();
        ctx.globalAlpha = 0.24 + 0.30 * Math.abs(Math.sin(st.time * 16));
        ctx.fillStyle = '#d63c30';
        ctx.beginPath();
        ctx.ellipse(0, -gh * 0.48, gw * 0.58, gh * 0.58, 0, 0, Math.PI * 2);
        ctx.fill();
        ctx.restore();
      }

      let dw = gw;
      let dh = gh;
      let xOff = 0;
      let yOff = 0;
      let gTop = 0;

      if (activePose && rec && rec.ready) {
        const baseScale = gh / (enemy.refH || 900);
        const maxScaleY = (feetY - 14) / Math.max(1, activePose.h || 1);
        const maxScaleX = (W - 20) / Math.max(1, activePose.w || 1);
        const scale = Math.min(baseScale, maxScaleY, maxScaleX) * (typeof activePose.gs === 'number' ? activePose.gs : 1);
        dw = (activePose.w || 1) * scale;
        dh = (activePose.h || 1) * scale;
        const gBot = typeof activePose.gBot === 'number' ? activePose.gBot : 1;
        gTop = typeof activePose.gTop === 'number' ? activePose.gTop : 0;
        const gCx = typeof activePose.gCx === 'number' ? activePose.gCx : 0.5;
        yOff = dh * (1 - gBot) + (typeof activePose.gy === 'number' ? dh * activePose.gy : 0);
        const isAtkPose = ['attack', 'attack1', 'attack2', 'bananaSling', 'roar', 'enrage', 'atkWindup', 'atkFollow', 'spPose', 'spFollow'].includes(resolved.key);
        xOff = dw * (0.5 - gCx) * (activePose.gFull ? 1 : (isAtkPose ? 0.45 : 1));
        xOff = Math.max(-dw * 0.18, Math.min(dw * 0.18, xOff));

        ctx.imageSmoothingEnabled = true;
        ctx.drawImage(rec.img, -dw / 2 + xOff, -dh + yOff, dw, dh);
        if (st.hitT > 0.14 && rec.white) {
          const prevA = ctx.globalAlpha;
          ctx.globalAlpha = Math.min(0.85, (st.hitT - 0.14) * 5) * prevA;
          ctx.drawImage(rec.white, -dw / 2 + xOff, -dh + yOff, dw, dh);
          ctx.globalAlpha = prevA;
        }
      } else {
        ctx.fillStyle = '#94a3b8';
        ctx.font = 'bold 12px system-ui, sans-serif';
        ctx.textAlign = 'center';
        ctx.fillText('Loading sprite...', 0, -gh * 0.5);
      }

      if (st.specMode === 'anim' && enemy.bossSpecial?.kind === 'shield') {
        const cr = dh * 0.37 * (1 + 0.05 * Math.sin(st.time * 10));
        ctx.save();
        ctx.strokeStyle = '#6fc4ff';
        ctx.lineWidth = 5;
        ctx.fillStyle = 'rgba(90,170,255,0.16)';
        ctx.beginPath();
        ctx.arc(xOff, -dh * 0.52, cr, 0, Math.PI * 2);
        ctx.fill();
        ctx.stroke();
        ctx.restore();
      }
      ctx.restore();

      if (st.specMode === 'telegraph') {
        const tCol = viewerSpecColors(viewerSpecKind(enemy));
        const tU = 1 - Math.max(0, Math.min(1, st.specT / 0.45));
        ctx.save();
        ctx.strokeStyle = tCol.mid;
        ctx.lineWidth = 2.4;
        const bx = cx;
        const by = feetY - gh * 0.55;
        for (let i = 0; i < 6; i++) {
          const a = i * (Math.PI / 3) + st.time * 3.8;
          const rO = gw * (0.72 - 0.44 * tU);
          ctx.globalAlpha = 0.35 + 0.55 * tU;
          ctx.beginPath();
          ctx.moveTo(bx + Math.cos(a) * rO, by + Math.sin(a) * rO);
          ctx.lineTo(bx + Math.cos(a) * (rO * 0.48), by + Math.sin(a) * (rO * 0.48));
          ctx.stroke();
        }
        ctx.globalAlpha = 1;
        ctx.font = '900 ' + Math.round(28 + 6 * Math.sin(st.time * 16)) + 'px system-ui, sans-serif';
        ctx.textAlign = 'center';
        ctx.lineWidth = 5;
        ctx.strokeStyle = 'rgba(43,20,5,0.9)';
        const wy = Math.max(26, feetY - gh - 18);
        ctx.strokeText('!', cx, wy);
        ctx.fillStyle = '#ff5a3c';
        ctx.fillText('!', cx, wy);
        ctx.restore();
      }

      if (st.specMode === 'anim') {
        drawViewerSpecVfx(ctx, W, H, enemy, st, cx, feetY, gw, gh);
      }

      if (st.dizzy && !st.dead && st.atkMode === 'idle' && st.specMode === 'idle') {
        const headY = feetY - dh + yOff + dh * gTop - 4;
        ctx.fillStyle = '#f2b01e';
        ctx.strokeStyle = '#b97e08';
        ctx.lineWidth = 1;
        for (let i = 0; i < 3; i++) {
          const a = st.time * 3.1 + i * ((Math.PI * 2) / 3);
          drawStar(ctx, cx + Math.cos(a) * dw * 0.3, headY + Math.sin(a) * 7, 6.5 + Math.sin(st.time * 5 + i) * 1.4);
          ctx.stroke();
        }
      }

      if (opts.showReticle) {
        const rx = cx + (0.5 - enemy.cheekX) * gw;
        const ry = feetY - gh * (1 - enemy.cheekY);
        ctx.save();
        ctx.strokeStyle = '#ef4444';
        ctx.lineWidth = 2;
        ctx.beginPath();
        ctx.arc(rx, ry, 10, 0, Math.PI * 2);
        ctx.moveTo(rx - 15, ry); ctx.lineTo(rx + 15, ry);
        ctx.moveTo(rx, ry - 15); ctx.lineTo(rx, ry + 15);
        ctx.stroke();
        ctx.restore();
      }

      return { info, resolved };
    }

    // Studio state
    let activeView = 'studio';
    let filterMode = 'all';
    let searchQuery = '';
    let selectedIdx = SPRITES[0].idx;
    let speedMult = 1;
    let showBg = true;
    let showReticle = false;
    const studioState = createAnimState();

    // Grid state
    const gridStates = new Map(SPRITES.map((s) => [s.idx, createAnimState()]));
    let gridMode = 'idle';
    let gridLoop = false;

    function getEnemy(idx) {
      return SPRITES.find((s) => s.idx === idx) || SPRITES[0];
    }

    function filteredSprites() {
      const q = searchQuery.trim().toLowerCase();
      return SPRITES.filter((e) => {
        if (q) {
          const hit = e.name.toLowerCase().includes(q)
            || e.groupName.toLowerCase().includes(q)
            || String(e.stageNum || e.worldSlot || '').toLowerCase().includes(q)
            || Object.keys(e.poses || {}).some((k) => k.toLowerCase().includes(q));
          if (!hit) return false;
        }
        if (filterMode === 'bosses') return e.isBossTier || e.role === 'Elite';
        if (filterMode === 'multi') return hasMultiAttack(e);
        if (filterMode === 'special') return hasSpecialPose(e);
        if (filterMode === 'campaign') return e.category === 'campaign';
        if (filterMode === 'world') return e.category === 'world';
        return true;
      });
    }

    function renderRoster() {
      const listEl = document.getElementById('rosterList');
      const items = filteredSprites();
      listEl.innerHTML = items.map((e) => {
        const label = e.stageNum ? ('#' + e.stageNum) : (e.worldSlot || 'MODE');
        const pCount = Object.keys(e.poses || {}).length;
        const thumbSrc = candidateUrls(e.thumb)[0] || '';
        return '<button type="button" class="sb-item' + (e.idx === selectedIdx ? ' active' : '') + '" data-idx="' + e.idx + '">'
          + '<img src="' + thumbSrc + '" alt="" loading="lazy">'
          + '<div class="sb-meta"><div class="sb-name">' + label + ' · ' + e.name + '</div>'
          + '<div class="sb-sub">' + e.groupName + ' · ' + e.role + '</div></div>'
          + '<span class="sb-poses">' + pCount + ' poses</span></button>';
      }).join('') || '<div style="padding:20px;text-align:center;color:var(--muted);font-size:0.82rem;">No matching enemies.</div>';
    }

    function renderEnemyHeader() {
      const e = getEnemy(selectedIdx);
      document.getElementById('curName').textContent = e.name;
      document.getElementById('curStageTag').textContent = e.stageNum ? ('Stage #' + e.stageNum) : (e.worldSlot || 'Mode');
      const roleEl = document.getElementById('curRoleTag');
      roleEl.textContent = e.role;
      roleEl.className = 'tag' + (e.isBoss ? ' boss' : e.role === 'Elite' || e.role === 'Mini-Boss' ? ' gold' : '');
      document.getElementById('curMeta').textContent = e.groupName + ' · Swing ' + e.atkInterval + 's · Scale ' + e.scale + '× · ' + Object.keys(e.poses || {}).length + ' pose entries';
      const specEl = document.getElementById('curSpecialDesc');
      if (e.bossSpecial) {
        specEl.innerHTML = '<strong>👑 ' + e.bossSpecial.name + '</strong> — ' + e.bossSpecial.blurb;
      } else {
        specEl.textContent = hasSpecialPose(e) ? 'Has dedicated special pose' : 'Standard attacks only';
      }
      const specBtn = document.getElementById('btnPlaySpec');
      specBtn.disabled = !hasSpecialPose(e);
    }

    function renderPoseStrip() {
      const e = getEnemy(selectedIdx);
      const strip = document.getElementById('poseStrip');
      const entries = Object.entries(e.poses || {});
      strip.innerHTML = entries.map(([key, p]) => {
        const fn = (p.src || '').split('/').pop();
        const url = candidateUrls(p.src)[0] || '';
        const isActive = studioState.pinnedPose === key;
        return '<button type="button" class="pose-card' + (isActive ? ' active' : '') + '" data-pose="' + key + '">'
          + '<img src="' + url + '" alt="' + key + '">'
          + '<div class="pose-key">' + key + '</div>'
          + '<div class="pose-dim">' + p.w + ' × ' + p.h + '</div>'
          + '<div class="pose-fn">' + fn + '</div>'
          + '</button>';
      }).join('');
    }

    function syncControlButtons() {
      document.getElementById('btnLoopAtk').classList.toggle('active', studioState.loopAttack);
      document.getElementById('btnDizzy').classList.toggle('active', studioState.dizzy);
      document.getElementById('btnEnrage').classList.toggle('active', studioState.enraged);
      document.getElementById('btnToggleBg').classList.toggle('active', showBg);
      document.getElementById('btnToggleReticle').classList.toggle('active', showReticle);
    }

    function selectEnemy(idx) {
      selectedIdx = idx;
      Object.assign(studioState, createAnimState());
      const e = getEnemy(idx);
      for (const p of Object.values(e.poses || {})) loadImage(p.src);
      if (e.stageBg) loadImage(e.stageBg);
      renderRoster();
      renderEnemyHeader();
      renderPoseStrip();
      syncControlButtons();
    }

    function buildMiniGrid() {
      const wrap = document.getElementById('miniGrid');
      wrap.innerHTML = SPRITES.map((e) => {
        const lbl = e.stageNum ? ('#' + e.stageNum) : (e.worldSlot || 'MODE');
        return '<div class="mini-card" data-open="' + e.idx + '">'
          + '<canvas data-mini="' + e.idx + '"></canvas>'
          + '<div class="mini-foot">'
          + '<div class="mini-top"><span>' + lbl + ' · ' + e.name + '</span></div>'
          + '<div class="mini-sub"><span>' + e.groupName + '</span><span>' + e.role + '</span></div>'
          + '</div></div>';
      }).join('');
    }

    document.getElementById('tabStudioBtn').addEventListener('click', () => {
      activeView = 'studio';
      document.getElementById('tabStudioBtn').classList.add('active');
      document.getElementById('tabGridBtn').classList.remove('active');
      document.getElementById('studioView').style.display = 'grid';
      document.getElementById('gridView').classList.remove('active');
    });
    document.getElementById('tabGridBtn').addEventListener('click', () => {
      activeView = 'grid';
      document.getElementById('tabGridBtn').classList.add('active');
      document.getElementById('tabStudioBtn').classList.remove('active');
      document.getElementById('studioView').style.display = 'none';
      document.getElementById('gridView').classList.add('active');
    });

    document.getElementById('searchInput').addEventListener('input', (ev) => {
      searchQuery = ev.target.value;
      renderRoster();
    });
    document.getElementById('filterBar').addEventListener('click', (ev) => {
      const btn = ev.target.closest('[data-filter]');
      if (!btn) return;
      filterMode = btn.getAttribute('data-filter');
      document.querySelectorAll('#filterBar .pill').forEach((p) => p.classList.toggle('active', p === btn));
      renderRoster();
    });
    document.getElementById('rosterList').addEventListener('click', (ev) => {
      const item = ev.target.closest('[data-idx]');
      if (!item) return;
      selectEnemy(Number(item.getAttribute('data-idx')));
    });
    document.getElementById('poseStrip').addEventListener('click', (ev) => {
      const card = ev.target.closest('[data-pose]');
      if (!card) return;
      const key = card.getAttribute('data-pose');
      studioState.pinnedPose = studioState.pinnedPose === key ? null : key;
      studioState.dead = false;
      studioState.atkMode = 'idle';
      studioState.specMode = 'idle';
      renderPoseStrip();
    });

    document.getElementById('btnPlayAtk').addEventListener('click', () => {
      triggerAttack(getEnemy(selectedIdx), studioState);
      renderPoseStrip();
    });
    document.getElementById('btnLoopAtk').addEventListener('click', () => {
      studioState.loopAttack = !studioState.loopAttack;
      if (studioState.loopAttack) triggerAttack(getEnemy(selectedIdx), studioState);
      syncControlButtons();
      renderPoseStrip();
    });
    document.getElementById('btnPlaySpec').addEventListener('click', () => {
      const e = getEnemy(selectedIdx);
      if (!hasSpecialPose(e)) return;
      triggerSpecial(e, studioState);
      renderPoseStrip();
    });
    document.getElementById('btnHit').addEventListener('click', () => {
      studioState.hitT = 0.28;
      studioState.squashT = 0.16;
    });
    document.getElementById('btnDizzy').addEventListener('click', () => {
      studioState.pinnedPose = null;
      studioState.dead = false;
      studioState.dizzy = !studioState.dizzy;
      syncControlButtons();
      renderPoseStrip();
    });
    document.getElementById('btnEnrage').addEventListener('click', () => {
      studioState.pinnedPose = null;
      studioState.enraged = !studioState.enraged;
      syncControlButtons();
      renderPoseStrip();
    });
    document.getElementById('btnKo').addEventListener('click', () => {
      studioState.pinnedPose = null;
      studioState.loopAttack = false;
      studioState.dead = true;
      studioState.fallA = 0;
      syncControlButtons();
      renderPoseStrip();
    });
    document.getElementById('btnReset').addEventListener('click', () => {
      Object.assign(studioState, createAnimState());
      syncControlButtons();
      renderPoseStrip();
    });
    document.getElementById('speedBar').addEventListener('click', (ev) => {
      const b = ev.target.closest('[data-spd]');
      if (!b) return;
      speedMult = Number(b.getAttribute('data-spd')) || 1;
      document.querySelectorAll('#speedBar [data-spd]').forEach((x) => x.classList.toggle('active', x === b));
    });
    document.getElementById('btnToggleBg').addEventListener('click', () => {
      showBg = !showBg;
      syncControlButtons();
    });
    document.getElementById('btnToggleReticle').addEventListener('click', () => {
      showReticle = !showReticle;
      syncControlButtons();
    });

    // Grid toolbar
    function setGridMode(mode) {
      gridMode = mode;
      gridLoop = mode === 'loop';
      for (const e of SPRITES) {
        const st = gridStates.get(e.idx);
        st.dead = false;
        st.dizzy = mode === 'dizzy';
        st.loopAttack = gridLoop;
        if (mode === 'attack' || mode === 'loop') triggerAttack(e, st);
        else if (mode === 'special') {
          if (hasSpecialPose(e)) triggerSpecial(e, st);
          else triggerAttack(e, st);
        } else {
          st.atkMode = 'idle';
          st.specMode = 'idle';
        }
      }
      ['gIdleBtn', 'gAtkBtn', 'gLoopBtn', 'gSpecBtn', 'gDizzyBtn'].forEach((id) => {
        document.getElementById(id).classList.remove('active');
      });
      const activeId = { idle: 'gIdleBtn', attack: 'gAtkBtn', loop: 'gLoopBtn', special: 'gSpecBtn', dizzy: 'gDizzyBtn' }[mode];
      if (activeId) document.getElementById(activeId).classList.add('active');
    }
    document.getElementById('gIdleBtn').addEventListener('click', () => setGridMode('idle'));
    document.getElementById('gAtkBtn').addEventListener('click', () => setGridMode('attack'));
    document.getElementById('gLoopBtn').addEventListener('click', () => setGridMode('loop'));
    document.getElementById('gSpecBtn').addEventListener('click', () => setGridMode('special'));
    document.getElementById('gDizzyBtn').addEventListener('click', () => setGridMode('dizzy'));
    document.getElementById('miniGrid').addEventListener('click', (ev) => {
      const card = ev.target.closest('[data-open]');
      if (!card) return;
      selectEnemy(Number(card.getAttribute('data-open')));
      document.getElementById('tabStudioBtn').click();
    });

    document.addEventListener('keydown', (ev) => {
      if (ev.target && (ev.target.tagName === 'INPUT' || ev.target.tagName === 'TEXTAREA')) return;
      if (activeView !== 'studio') return;
      const list = filteredSprites();
      const curPos = list.findIndex((x) => x.idx === selectedIdx);
      if (ev.code === 'ArrowDown' && list.length) {
        ev.preventDefault();
        selectEnemy(list[(curPos + 1) % list.length].idx);
      } else if (ev.code === 'ArrowUp' && list.length) {
        ev.preventDefault();
        selectEnemy(list[(curPos - 1 + list.length) % list.length].idx);
      } else if (ev.code === 'Space') {
        ev.preventDefault();
        document.getElementById('btnPlayAtk').click();
      } else if (ev.key === 's' || ev.key === 'S') {
        document.getElementById('btnPlaySpec').click();
      } else if (ev.key === 'h' || ev.key === 'H') {
        document.getElementById('btnHit').click();
      } else if (ev.key === 'd' || ev.key === 'D') {
        document.getElementById('btnDizzy').click();
      }
    });

    let lastTs = performance.now();
    function tick(ts) {
      const rawDt = Math.min(0.05, Math.max(0.001, (ts - lastTs) / 1000));
      lastTs = ts;
      const dt = rawDt * speedMult;

      if (activeView === 'studio') {
        const e = getEnemy(selectedIdx);
        stepAnimState(e, studioState, dt);
        const res = renderEnemyCanvas(document.getElementById('mainCanvas'), e, studioState, { showBg, showReticle });
        if (res) {
          document.getElementById('phaseBadge').textContent = res.info.phase;
          document.getElementById('poseBadge').textContent = res.resolved ? res.resolved.key : '—';
          document.getElementById('phaseFile').textContent = res.resolved ? res.resolved.def.src.split('/').pop() : '—';
          document.getElementById('phaseTiming').textContent = studioState.time.toFixed(2) + 's';
          document.getElementById('progFill').style.width = Math.round((res.info.progress || 0) * 100) + '%';
        }
      } else {
        const canvases = document.querySelectorAll('canvas[data-mini]');
        for (const cv of canvases) {
          const rect = cv.getBoundingClientRect();
          if (rect.bottom < -40 || rect.top > window.innerHeight + 40) continue;
          const idx = Number(cv.getAttribute('data-mini'));
          const e = getEnemy(idx);
          const st = gridStates.get(idx);
          stepAnimState(e, st, dt);
          renderEnemyCanvas(cv, e, st, { showBg: false, showReticle: false });
        }
      }

      requestAnimationFrame(tick);
    }

    buildMiniGrid();
    selectEnemy(SPRITES[0].idx);
    requestAnimationFrame(tick);
  </script>
</body>
</html>
`;

fs.mkdirSync(path.dirname(OUT_PATH), { recursive: true });
fs.writeFileSync(OUT_PATH, HTML, 'utf8');
console.log(`Generated ${OUT_PATH} (${buildSpriteDataset().length} sprites)`);
