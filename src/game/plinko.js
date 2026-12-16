// Vault Plinko (Coin Drop): player-configured bet / balls / risk / rows.
//
// Owner direction 2026-12-16: player decides how many balls and what each
// ball is worth (min 5,000 coins/ball), configurations like classic Plinko
// (bet 1/2-2x, risk level, rows, balls) in our style, outermost is 30x,
// and balls must fall smoothly — no stopping at pegs "deciding" a direction.
//
// How a drop works: the landing bucket is sampled up front from a rigged
// weight table (most balls land centre-low, rarer the further out, outermost
// rare), then the ball animates in one continuous fall along a precomputed
// peg path (left/right steps shuffled to end in that bucket). No physics
// collisions, no hesitation, many balls can fall at once.
//
// House edge (provisional): expected return per coin bet is ~85% Low,
// ~80% Medium, ~75% High at every row count. Sigma per table below was
// solved against the multiplier tables to hit those returns.

export const PLINKO_W = 380;
export const PLINKO_H = 432;
export const PLINKO_BUCKET_Y = 374;
export const PLINKO_DROP_Y = 42;
export const PLINKO_BALL_RADIUS = 9;
export const PLINKO_PEG_RADIUS = 5;

export const PLINKO_MIN_BET = 5000;
export const PLINKO_MAX_BALLS = 100;
export const PLINKO_ROW_OPTIONS = [8, 12, 16];
export const PLINKO_RISKS = ['low', 'medium', 'high'];
export const PLINKO_MAX_RUN_GEMS = 6;
export const PLINKO_JACKPOT_GEMS = 2;

// Multiplier tables, outermost -> centre (mirrored). Outermost max is 30x.
const PLINKO_TABLES = {
  8: {
    low: [4, 2, 1.2, 0.8, 0.6],
    medium: [8, 3, 1.4, 0.7, 0.5],
    high: [30, 4, 1.5, 0.3, 0.2],
  },
  12: {
    low: [5, 2.5, 1.6, 1.1, 0.8, 0.7, 0.6],
    medium: [12, 5, 2.2, 1.2, 0.7, 0.5, 0.4],
    high: [30, 7, 4, 1.5, 0.5, 0.3, 0.2],
  },
  16: {
    low: [6, 3, 2, 1.4, 1.1, 0.9, 0.8, 0.7, 0.6],
    medium: [15, 7, 3.5, 1.8, 1.1, 0.8, 0.6, 0.5, 0.4],
    high: [30, 15, 6, 3, 1.5, 0.6, 0.3, 0.2, 0.15],
  },
};
// Gaussian sigma (in bucket units) per table, solved for EV ~85/80/75%.
const PLINKO_SIGMA = {
  8: { low: 1.22, medium: 1.146, high: 1.265 },
  12: { low: 1.98, medium: 1.93, high: 1.839 },
  16: { low: 2.49, medium: 2.53, high: 2.48 },
};

// Light pastel buckets (owner 2026-12-16: no dark theme) — color is the
// dark ink drawn on the pastel bg.
const BUCKET_STYLE = [
  { color: '#451a03', bg: '#f6c453' }, // outermost gold
  { color: '#4c1d95', bg: '#ddd6fe' },
  { color: '#831843', bg: '#fbcfe8' },
  { color: '#1e3a8a', bg: '#bfdbfe' },
  { color: '#0c4a6e', bg: '#bae6fd' },
  { color: '#064e3b', bg: '#a7f3d0' },
  { color: '#134e4a', bg: '#99f6e4' },
  { color: '#365314', bg: '#d9f99d' },
  { color: '#713f12', bg: '#fef3c7' }, // centre cream
];

export function plinkoRows(rows) {
  return PLINKO_ROW_OPTIONS.includes(Number(rows)) ? Number(rows) : 8;
}
export function plinkoRisk(risk) {
  return PLINKO_RISKS.includes(risk) ? risk : 'high';
}

export function plinkoBuckets(risk = 'high', rows = 8) {
  const r = plinkoRows(rows);
  const half = PLINKO_TABLES[r][plinkoRisk(risk)];
  const n = r + 1;
  const centre = r / 2;
  const out = [];
  for (let k = 0; k < n; k++) {
    const d = Math.abs(k - centre);
    const mult = half[half.length - 1 - d];
    const style = BUCKET_STYLE[Math.min(BUCKET_STYLE.length - 1, half.length - 1 - d)];
    out.push({
      id: `b${k}`,
      label: `${mult}×`,
      mult,
      jackpot: d === centre,
      gems: d === centre ? PLINKO_JACKPOT_GEMS : 0,
      color: style.color,
      bg: style.bg,
      flashT: 0,
      bounceY: 0,
    });
  }
  return out;
}
export const PLINKO_BUCKETS = plinkoBuckets('high', 8);

// Rigged landing probabilities: Gaussian over bucket distance from centre.
export function plinkoWeights(risk = 'high', rows = 8) {
  const r = plinkoRows(rows);
  const sigma = PLINKO_SIGMA[r][plinkoRisk(risk)];
  const centre = r / 2;
  const raw = [];
  let sum = 0;
  for (let k = 0; k <= r; k++) {
    const d = k - centre;
    const w = Math.exp(-(d * d) / (2 * sigma * sigma));
    raw.push(w);
    sum += w;
  }
  return raw.map((w) => w / sum);
}

export function plinkoExpectedReturn(risk = 'high', rows = 8) {
  const buckets = plinkoBuckets(risk, rows);
  const weights = plinkoWeights(risk, rows);
  return buckets.reduce((acc, b, i) => acc + b.mult * weights[i], 0);
}
export function plinkoOuterChance(risk = 'high', rows = 8) {
  return plinkoWeights(risk, rows)[0]; // per side
}

export function normalizePlinkoConfig(cfg = {}) {
  const bet = Math.max(PLINKO_MIN_BET, Math.round(Number(cfg.bet) || PLINKO_MIN_BET));
  const balls = Math.max(1, Math.min(PLINKO_MAX_BALLS, Math.round(Number(cfg.balls) || 10)));
  return { bet, balls, risk: plinkoRisk(cfg.risk), rows: plinkoRows(cfg.rows) };
}
export function plinkoTotalCost(cfg) {
  const c = normalizePlinkoConfig(cfg);
  return c.bet * c.balls;
}

export function plinkoBucketWidth(rows = 8) {
  return PLINKO_W / (plinkoRows(rows) + 1);
}
export function plinkoPegY(row, rows = 8) {
  const r = plinkoRows(rows);
  const top = 104;
  const dy = (PLINKO_BUCKET_Y - 130) / r;
  return top + row * dy;
}

export function buildPlinkoPegs(rows = 8) {
  const r = plinkoRows(rows);
  const bw = plinkoBucketWidth(r);
  const pegs = [];
  for (let row = 0; row < r; row++) {
    for (let j = 0; j <= row; j++) {
      pegs.push({
        x: PLINKO_W / 2 + (j - row / 2) * bw,
        y: plinkoPegY(row, r),
        row,
        hitT: 0,
      });
    }
  }
  return pegs;
}

export function plinkoBucketIndexForX(x, rows = 8) {
  const r = plinkoRows(rows);
  const idx = Math.floor((Number(x) / PLINKO_W) * (r + 1));
  return Math.max(0, Math.min(r, idx));
}

export function samplePlinkoBucket(risk, rows, rng = Math.random) {
  const weights = plinkoWeights(risk, rows);
  let roll = rng();
  for (let i = 0; i < weights.length; i++) {
    roll -= weights[i];
    if (roll <= 0) return i;
  }
  return weights.length - 1;
}

// Precomputed smooth path: shuffled left/right steps that end in the sampled
// bucket. Waypoints sit just below each peg row.
export function buildPlinkoPath(bucketIdx, rows = 8, rng = Math.random) {
  const r = plinkoRows(rows);
  const bw = plinkoBucketWidth(r);
  const steps = [];
  for (let i = 0; i < bucketIdx; i++) steps.push(1);
  for (let i = 0; i < r - bucketIdx; i++) steps.push(-1);
  for (let i = steps.length - 1; i > 0; i--) {
    const j = Math.floor(rng() * (i + 1));
    [steps[i], steps[j]] = [steps[j], steps[i]];
  }
  const jitter = (rng() - 0.5) * 6;
  const pts = [{ x: PLINKO_W / 2 + jitter, y: PLINKO_DROP_Y }];
  let offset = 0;
  for (let row = 0; row < r; row++) {
    offset += steps[row] * (bw / 2);
    pts.push({
      x: PLINKO_W / 2 + offset + (rng() - 0.5) * 3,
      y: plinkoPegY(row, r) + (PLINKO_BUCKET_Y - 130) / r / 2,
    });
  }
  pts.push({ x: (bucketIdx + 0.5) * bw, y: PLINKO_BUCKET_Y + 16 });
  return pts;
}

function catmull(p0, p1, p2, p3, t) {
  const t2 = t * t;
  const t3 = t2 * t;
  return 0.5 * ((2 * p1) + (-p0 + p2) * t + (2 * p0 - 5 * p1 + 4 * p2 - p3) * t2 + (-p0 + 3 * p1 - 3 * p2 + p3) * t3);
}

// Position along the path at progress t (0..1). Y accelerates like a fall;
// X follows a Catmull-Rom spline through the waypoints so the ball never
// stops or hesitates at a peg — one continuous sweep.
export function plinkoPathPos(path, t) {
  const clamped = Math.max(0, Math.min(1, t));
  const eased = Math.pow(clamped, 1.14);
  const u = eased * (path.length - 1);
  const i = Math.min(path.length - 2, Math.floor(u));
  const frac = u - i;
  const p0 = path[Math.max(0, i - 1)];
  const p1 = path[i];
  const p2 = path[i + 1];
  const p3 = path[Math.min(path.length - 1, i + 2)];
  return {
    x: catmull(p0.x, p1.x, p2.x, p3.x, frac),
    y: catmull(p0.y, p1.y, p2.y, p3.y, frac),
    seg: i,
  };
}

export function createPlinkoRun(cfg = {}) {
  const config = normalizePlinkoConfig(cfg);
  return {
    config,
    pegs: buildPlinkoPegs(config.rows),
    buckets: plinkoBuckets(config.risk, config.rows),
    balls: [],
    particles: [],
    popups: [],
    history: [], // recent multiplier labels, newest last
    nextBallId: 1,
    ballsLeft: config.balls, // queued, not yet dropped
    totalBalls: config.balls,
    totalBallsDropped: 0,
    totalCost: config.bet * config.balls,
    coinsWon: 0,
    gemsWon: 0,
    embersWon: 0,
    jackpotsHit: 0,
    bestBallCoins: 0,
    playing: false,
    spawnT: 0,
    // Wide stagger (owner: too fast/congested) — 10 balls leave over
    // ~2.6s, 100 over ~8s, so the board never floods.
    spawnInterval: Math.max(0.08, Math.min(0.18, 6 / config.balls)),
    elapsed: 0,
    shakeT: 0,
    finished: false,
    unlockedWorlds: !!cfg.unlockedWorlds,
    startedAt: Date.now(),
  };
}

export function startPlinkoRun(run) {
  if (!run || run.playing || run.finished) return false;
  run.playing = true;
  run.startedAt = Date.now();
  return true;
}

export function dropPlinkoBall(run, rng = Math.random) {
  if (!run || run.finished || run.ballsLeft <= 0) return null;
  run.ballsLeft -= 1;
  run.totalBallsDropped += 1;
  const bucketIdx = samplePlinkoBucket(run.config.risk, run.config.rows, rng);
  const path = buildPlinkoPath(bucketIdx, run.config.rows, rng);
  const ball = {
    id: run.nextBallId++,
    bucketIdx,
    path,
    t: 0,
    dur: 2.0 + run.config.rows * 0.05 + rng() * 0.3, // slow, readable fall (~2.4-3.1s)
    x: path[0].x,
    y: path[0].y,
    seg: 0,
    trail: [],
  };
  run.balls.push(ball);
  return ball;
}

export function stepPlinkoRun(run, dtRaw, rng = Math.random) {
  const out = { pegHits: 0, landings: [], justFinished: false };
  if (!run || run.finished) return out;
  const dt = Math.max(0.001, Math.min(0.05, Number(dtRaw) || 0.016));
  run.elapsed += dt;
  if (run.shakeT > 0) run.shakeT = Math.max(0, run.shakeT - dt);
  for (const peg of run.pegs) if (peg.hitT > 0) peg.hitT = Math.max(0, peg.hitT - dt * 5);
  for (const bk of run.buckets) {
    if (bk.flashT > 0) bk.flashT = Math.max(0, bk.flashT - dt * 3);
    if (bk.bounceY > 0) bk.bounceY = Math.max(0, bk.bounceY - dt * 28);
  }
  for (let i = run.particles.length - 1; i >= 0; i--) {
    const p = run.particles[i];
    p.x += p.vx * dt;
    p.y += p.vy * dt;
    p.vy += 280 * dt;
    p.life -= dt;
    if (p.life <= 0) run.particles.splice(i, 1);
  }
  for (let i = run.popups.length - 1; i >= 0; i--) {
    const pop = run.popups[i];
    pop.y += pop.vy * dt;
    pop.life -= dt;
    if (pop.life <= 0) run.popups.splice(i, 1);
  }

  if (run.playing && run.ballsLeft > 0) {
    run.spawnT -= dt;
    while (run.spawnT <= 0 && run.ballsLeft > 0) {
      dropPlinkoBall(run, rng);
      run.spawnT += run.spawnInterval;
    }
  }

  for (let i = run.balls.length - 1; i >= 0; i--) {
    const b = run.balls[i];
    b.t += dt / b.dur;
    const pos = plinkoPathPos(b.path, b.t);
    b.x = pos.x;
    b.y = pos.y;
    if (pos.seg > b.seg) {
      b.seg = pos.seg;
      // Flash the peg the ball just swept past.
      let best = null;
      let bestD = Infinity;
      for (const peg of run.pegs) {
        if (peg.row !== Math.min(run.config.rows - 1, pos.seg - 1)) continue;
        const d = Math.abs(peg.x - b.x);
        if (d < bestD) { bestD = d; best = peg; }
      }
      if (best && best.hitT < 0.7) {
        best.hitT = 1;
        out.pegHits += 1;
      }
    }
    b.trail.push({ x: b.x, y: b.y });
    if (b.trail.length > 3) b.trail.shift();

    if (b.t >= 1) {
      const bucket = run.buckets[b.bucketIdx];
      const coins = Math.round(run.config.bet * bucket.mult);
      let gems = 0;
      if (bucket.jackpot) {
        run.jackpotsHit += 1;
        run.shakeT = 0.28;
        gems = Math.min(bucket.gems || 0, Math.max(0, PLINKO_MAX_RUN_GEMS - run.gemsWon));
        run.gemsWon += gems;
      }
      run.coinsWon += coins;
      if (coins > run.bestBallCoins) run.bestBallCoins = coins;
      run.history.push(bucket.label);
      if (run.history.length > 14) run.history.shift();
      bucket.flashT = 1;
      bucket.bounceY = 5;
      const pCount = bucket.jackpot ? 12 : bucket.mult >= 4 ? 5 : 2; // modest confetti, plain-first
      for (let p = 0; p < pCount; p++) {
        const ang = -Math.PI * (0.1 + 0.8 * rng());
        const spd = 70 + rng() * (bucket.jackpot ? 150 : 90);
        run.particles.push({
          x: b.x, y: PLINKO_BUCKET_Y - 2,
          vx: Math.cos(ang) * spd, vy: Math.sin(ang) * spd,
          color: bucket.color, r: bucket.jackpot ? 3.5 : 2.5,
          life: 0.55 + rng() * 0.25, maxLife: 0.8,
        });
      }
      // Popup only for notable hits when many balls fall at once.
      if (bucket.jackpot || run.totalBalls <= 20) {
        run.popups.push({
          x: Math.max(36, Math.min(PLINKO_W - 36, b.x)),
          y: PLINKO_BUCKET_Y - 12,
          vy: -38,
          text: bucket.jackpot ? `🎰 ${bucket.label}${gems ? ` +${gems}💎` : ''}` : bucket.label,
          color: bucket.color,
          life: 0.9,
          maxLife: 0.9,
        });
      }
      out.landings.push({ bucketIdx: b.bucketIdx, jackpot: bucket.jackpot, coins, gems, mult: bucket.mult });
      run.balls.splice(i, 1);
    }
  }

  if (run.playing && run.ballsLeft <= 0 && run.balls.length === 0 && run.totalBallsDropped > 0) {
    run.finished = true;
    run.embersWon = run.unlockedWorlds ? (run.jackpotsHit > 0 ? 3 : 1) : 0;
    out.justFinished = true;
  }
  return out;
}
