// Vault Plinko (Coin Drop): genuine 2D Newtonian physics engine,
// geometrically similar Galton pyramid across 8/12/16 rows, aimable top rail,
// and empirically calibrated multiplier tables (15-20% win frequency, rare outer jackpots).

export const PLINKO_W = 460;
export const PLINKO_H = 440;
export const PLINKO_BUCKET_Y = 384;
export const PLINKO_DROP_Y = 34;
export const PLINKO_BALL_RADIUS = 8;
export const PLINKO_PEG_RADIUS = 5;

export const PLINKO_MIN_BET = 5000;
export const PLINKO_MAX_BALLS = 100;
export const PLINKO_ROW_OPTIONS = [8, 12, 16];
export const PLINKO_RISKS = ['low', 'medium', 'high'];
export const PLINKO_MAX_RUN_GEMS = 6;
export const PLINKO_JACKPOT_GEMS = 2;

// Multiplier tables, outermost -> centre (mirrored), empirically calibrated
// against the 2D tangential-friction Galton physics engine: majority of buckets
// are >= 1x (only the narrow center 1-5 sink tiles are 0.x), outer jackpots are
// genuinely rare & huge (up to 400x on 16-row high), and 10-ball drop profit
// rate sits around 15-20% across all 9 (rows x risk) boards with house edge.
const PLINKO_TABLES = {
  8: {
    low: [8, 1.5, 1.0, 1.0, 0.2],
    medium: [18, 2.4, 1.0, 0.4, 0.2],
    high: [28, 3.2, 1.0, 0.2, 0.1],
  },
  12: {
    low: [18, 4.5, 1.8, 1.2, 1.0, 0.8, 0.2],
    medium: [40, 7.0, 2.4, 1.2, 1.0, 0.4, 0.2],
    high: [80, 10, 3.2, 1.3, 0.5, 0.2, 0.1],
  },
  16: {
    low: [50, 15, 5.0, 2.4, 1.4, 1.1, 1.0, 0.7, 0.3],
    medium: [125, 28, 8.0, 3.4, 1.7, 1.1, 0.9, 0.5, 0.3],
    high: [400, 65, 14, 4.8, 2.2, 1.1, 0.4, 0.2, 0.1],
  },
};

const TIER_STYLES = {
  jackpot: { bg: '#f5b83d', bgTop: '#fde078', lip: '#b4690e', color: '#451a03', tier: 'jackpot' },
  high: { bg: '#f58453', bgTop: '#ffb085', lip: '#b94418', color: '#431407', tier: 'high' },
  good: { bg: '#fbd377', bgTop: '#fee9a8', lip: '#c48a1a', color: '#451a03', tier: 'good' },
  even: { bg: '#bde6cf', bgTop: '#dcf5e6', lip: '#4f9c74', color: '#14442b', tier: 'even' },
  low: { bg: '#efe2cb', bgTop: '#f8efe0', lip: '#c2ae8c', color: '#5c472f', tier: 'low' },
};

export function plinkoRows(rows) {
  return PLINKO_ROW_OPTIONS.includes(Number(rows)) ? Number(rows) : 12;
}

export function plinkoRisk(risk) {
  return PLINKO_RISKS.includes(risk) ? risk : 'medium';
}

export function formatMultLabel(mult) {
  const n = Number(mult);
  return `${Number.isInteger(n) ? n : Number(n.toFixed(1))}×`;
}

export function formatMultShort(mult) {
  const n = Number(mult);
  if (n >= 100) return `${Math.round(n)}`;
  if (n >= 10) return `${Math.round(n)}×`;
  if (n >= 1) return Number.isInteger(n) ? `${n}×` : `${Number(n.toFixed(1))}`;
  return `.${Math.round(n * 10)}`;
}

function tierStyleForBucket(mult, isJackpot) {
  if (isJackpot) return TIER_STYLES.jackpot;
  if (mult >= 4.0) return TIER_STYLES.high;
  if (mult >= 1.2) return TIER_STYLES.good;
  if (mult >= 1.0) return TIER_STYLES.even;
  return TIER_STYLES.low;
}

export function plinkoBuckets(risk = 'medium', rows = 12) {
  const r = plinkoRows(rows);
  const half = PLINKO_TABLES[r][plinkoRisk(risk)];
  const n = r + 1;
  const centre = r / 2;
  const out = [];
  for (let k = 0; k < n; k++) {
    const d = Math.abs(k - centre);
    const mult = half[half.length - 1 - d];
    const jackpot = d === centre;
    const style = tierStyleForBucket(mult, jackpot);
    out.push({
      id: `b${k}`,
      label: formatMultLabel(mult),
      shortLabel: formatMultShort(mult),
      mult,
      jackpot,
      gems: jackpot ? PLINKO_JACKPOT_GEMS : 0,
      tier: style.tier,
      color: style.color,
      bg: style.bg,
      bgTop: style.bgTop,
      lip: style.lip,
      flashT: 0,
      bounceY: 0,
    });
  }
  return out;
}
export const PLINKO_BUCKETS = plinkoBuckets('medium', 12);

export function normalizePlinkoConfig(cfg = {}) {
  const bet = Math.max(PLINKO_MIN_BET, Math.round(Number(cfg.bet) || PLINKO_MIN_BET));
  const balls = Math.max(1, Math.min(PLINKO_MAX_BALLS, Math.round(Number(cfg.balls) || 10)));
  return { bet, balls, risk: plinkoRisk(cfg.risk), rows: plinkoRows(cfg.rows) };
}

export function plinkoTotalCost(cfg) {
  const c = normalizePlinkoConfig(cfg);
  return c.bet * c.balls;
}

// Geometrically similar board & physics dimensions scaled smoothly for 8, 12, and 16 rows.
export function plinkoGeometry(rows = 12) {
  const r = plinkoRows(rows);
  const pad = r >= 16 ? 4 : 6;
  const usableW = PLINKO_W - pad * 2;
  const bw = usableW / (r + 1);
  const pegR = Math.max(2.8, Math.round(bw * 0.135 * 10) / 10);
  const ballR = Math.max(4.6, Math.round(bw * 0.215 * 10) / 10);
  const botY = 358;
  const dy = Math.min((botY - 56) / (r - 1), bw * 0.85);
  const topY = botY - dy * (r - 1);
  const dropY = Math.max(28, topY - dy * 1.0);
  const gScale = r <= 8 ? 62 : r <= 12 ? 98 : 140;
  const gravity = dy * gScale;
  const vUnit = Math.sqrt(gravity * dy);
  return { rows: r, pad, usableW, bw, pegR, ballR, topY, botY, dy, dropY, gravity, vUnit };
}

// Sloped containment rails hugging the inside of the outermost peg diagonals so
// balls stay strictly inside the Galton pyramid and cannot bypass outer pegs.
export function plinkoWallHalfAtY(y, rows = 12) {
  const g = plinkoGeometry(rows);
  const t = Math.max(0, Math.min(1, (y - g.topY) / (g.botY - g.topY)));
  const outerPegHalf = (1 + t * ((g.rows - 1) / 2)) * g.bw;
  return outerPegHalf - g.pegR * 0.25;
}

// 3-peg-top Galton pyramid (row k has k + 3 pegs -> total r * (r + 5) / 2 pegs).
export function buildPlinkoPegs(rows = 12) {
  const g = plinkoGeometry(rows);
  const pegs = [];
  for (let row = 0; row < g.rows; row++) {
    const count = row + 3;
    for (let j = 0; j < count; j++) {
      pegs.push({
        x: PLINKO_W / 2 + (j - (count - 1) / 2) * g.bw,
        y: g.topY + row * g.dy,
        row,
        hitT: 0,
      });
    }
  }
  return pegs;
}

export function plinkoBucketWidth(rows = 12) {
  return plinkoGeometry(rows).bw;
}

export function plinkoBucketIndexForX(x, rows = 12) {
  const g = plinkoGeometry(rows);
  const idx = Math.floor(((Number(x) - g.pad) / g.usableW) * (g.rows + 1));
  return Math.max(0, Math.min(g.rows, idx));
}

export function createPlinkoRun(cfg = {}) {
  const config = normalizePlinkoConfig(cfg);
  return {
    config,
    geom: plinkoGeometry(config.rows),
    pegs: buildPlinkoPegs(config.rows),
    buckets: plinkoBuckets(config.risk, config.rows),
    balls: [],
    particles: [],
    popups: [],
    history: [], // recent { label, mult, tier, jackpot } drops, newest last
    aimFrac: 0, // player-controlled nozzle offset in [-1, 1]
    nextBallId: 1,
    ballsLeft: config.balls,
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
    spawnInterval: Math.max(0.085, Math.min(0.20, 6.2 / config.balls)),
    elapsed: 0,
    shakeT: 0,
    finished: false,
    unlockedWorlds: !!cfg.unlockedWorlds,
    startedAt: Date.now(),
  };
}

export function setPlinkoAim(run, canvasX) {
  if (!run || run.finished) return 0;
  const halfSpan = Math.max(12, run.geom.bw * 0.6);
  const frac = (Number(canvasX) - PLINKO_W / 2) / halfSpan;
  run.aimFrac = Math.max(-1, Math.min(1, Number.isFinite(frac) ? frac : 0));
  return run.aimFrac;
}

export function startPlinkoRun(run) {
  if (!run || run.playing || run.finished) return false;
  run.playing = true;
  run.startedAt = Date.now();
  return true;
}

export function dropPlinkoBall(run, rng = Math.random) {
  if (!run || run.finished || run.ballsLeft <= 0) return null;
  const g = run.geom || plinkoGeometry(run.config.rows);
  run.ballsLeft -= 1;
  run.totalBallsDropped += 1;
  const aimX = (run.aimFrac || 0) * g.bw * 0.05; // matches rendered nozzle offset
  const x = PLINKO_W / 2 + aimX + (rng() - 0.5) * g.bw * 0.24;
  const ball = {
    id: run.nextBallId++,
    x,
    y: g.dropY,
    vx: (rng() - 0.5) * g.vUnit * 0.08,
    vy: g.vUnit * 0.16,
    r: g.ballR,
    age: 0,
    stuckT: 0,
    contactNx: 0,
    contactNy: -1,
    anchorX: x,
    anchorY: g.dropY,
    anchorT: 0,
    lastPegRow: -1,
    trail: [],
  };
  run.balls.push(ball);
  return ball;
}

export function stepPlinkoRun(run, dtRaw, rng = Math.random) {
  const out = { pegHits: 0, hitRows: [], landings: [], justFinished: false };
  if (!run || run.finished) return out;
  const dt = Math.max(0.001, Math.min(0.05, Number(dtRaw) || 0.016));
  const g = run.geom || plinkoGeometry(run.config.rows);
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
    p.vy += 320 * dt;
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

  // Fixed 240 Hz physics substeps regardless of display frame rate, so a
  // 30 Hz phone, 60 Hz and 120 Hz screens all simulate the same trajectory
  // (previously damping was applied per-substep and dt varied with fps).
  const substeps = Math.max(1, Math.round(dt * 240));
  const subDt = dt / substeps;
  const restitution = 0.58; // normal bounce
  // Impact friction / air drag retuned per row count after friction became
  // impact-only (balls keep rolling speed, so 8-row needed more drag or
  // EV exceeded 100%; 12/16 high needed slightly less or EV fell <65%).
  const tangentialKeep = g.rows <= 8 ? 0.37 : g.rows >= 16 ? 0.33 : 0.32;
  const dragK = g.rows <= 8 ? 1.8 : g.rows >= 16 ? 2.8 : 3.05; // horizontal air drag /s (time-based)
  const maxVx = g.vUnit * 0.62;
  const pegs = run.pegs;

  for (let i = run.balls.length - 1; i >= 0; i--) {
    const b = run.balls[i];
    const br = b.r || g.ballR;
    const minDist = g.pegR + br;
    const minDist2 = minDist * minDist;
    b.age += dt;

    for (let s = 0; s < substeps; s++) {
      b.vy += g.gravity * subDt;
      b.vx *= Math.exp(-dragK * subDt);
      b.x += b.vx * subDt;
      b.y += b.vy * subDt;

      for (let pi = 0; pi < pegs.length; pi++) {
        const peg = pegs[pi];
        const dy = b.y - peg.y;
        if (Math.abs(dy) > minDist) continue;
        const dx = b.x - peg.x;
        const d2 = dx * dx + dy * dy;
        if (d2 >= minDist2) continue;

        let d = Math.sqrt(d2);
        let nx;
        let ny;
        if (d < 0.001) {
          // Degenerate centre overlap: push straight up, deterministic.
          nx = 0;
          ny = -1;
          d = 0.001;
        } else {
          nx = dx / d;
          ny = dy / d;
        }
        const overlap = minDist - d;
        b.x += nx * overlap;
        b.y += ny * overlap;
        b.contactNx = nx;
        b.contactNy = ny;

        const vn = b.vx * nx + b.vy * ny;
        if (vn < 0) {
          // Proper impulse: reflect the normal component with restitution,
          // keep a friction-reduced tangential component. No random scatter
          // and no momentum wipe, so the bounce direction is always the one
          // the contact geometry implies. Gentle contacts don't bounce at
          // all (resting/sliding contact, no jitter).
          const tx = -ny;
          const ty = nx;
          const vt = b.vx * tx + b.vy * ty;
          // Friction is an IMPACT effect, applied once when the ball
          // strikes. Applying tangentialKeep on every 240 Hz substep of
          // a sliding/rolling contact multiplied tangential speed by
          // 0.33 240x/s, annihilating it: balls visibly stopped on peg
          // tops for 0.5-0.9 s (60% of drops >0.25 s near-motionless).
          // Gentle contacts keep tangential speed (light time-based
          // rolling drag only) so gravity's tangential component rolls
          // the ball off the peg naturally.
          const impact = -vn >= g.vUnit * 0.10;
          const rest = impact ? restitution : 0;
          const vnAfter = -vn * rest;
          const vtAfter = impact ? vt * tangentialKeep : vt * Math.exp(-1.2 * subDt);
          b.vx = vnAfter * nx + vtAfter * tx;
          b.vy = vnAfter * ny + vtAfter * ty;
          // Dead-centre balance break: only when the contact is almost
          // exactly on top of the peg, a tiny deterministic sideways bias
          // (direction from the contact normal, ball id if perfectly
          // centred) starts the slide; gravity's tangential component
          // does the rest. ~6x smaller than the old random nudge.
          if (Math.abs(nx) < 0.10 && ny < -0.9 && Math.abs(b.vx) < g.vUnit * 0.06) {
            const sign = Math.abs(nx) > 0.02 ? Math.sign(nx) : (b.id % 2 === 0 ? -1 : 1);
            b.vx += sign * g.vUnit * 0.045;
          }
          if (b.vx > maxVx) b.vx = maxVx;
          if (b.vx < -maxVx) b.vx = -maxVx;

          if (peg.hitT < 0.7 && -vn > g.vUnit * 0.10) {
            peg.hitT = 1;
            out.pegHits += 1;
            out.hitRows.push(peg.row);
            if (run.balls.length <= 18 && run.particles.length < 140) {
              run.particles.push({
                x: peg.x + nx * g.pegR,
                y: peg.y + ny * g.pegR,
                vx: nx * 38,
                vy: ny * 38 - 18,
                color: '#f59e0b',
                r: 2.0,
                life: 0.24,
                maxLife: 0.24,
              });
            }
          }
        }
      }

      // Sloped pyramid side containment rails: collide with the actual
      // sloped line (normal points inward/up), reflect with restitution,
      // never add energy. A vertical clamp let balls ride the rail
      // diagonally down into the outer buckets.
      const wh = plinkoWallHalfAtY(b.y, g.rows);
      const railSlope = ((g.rows - 1) / 2) * g.bw / Math.max(1, g.botY - g.topY);
      const railInv = 1 / Math.sqrt(1 + railSlope * railSlope);
      // right rail: f > 0 means penetrating
      let f = (b.x - PLINKO_W / 2 - wh + br) * railInv;
      if (f > 0) {
        const nx = -railInv;
        const ny = railSlope * railInv;
        b.x += nx * f;
        b.y += ny * f;
        const vn = b.vx * nx + b.vy * ny;
        if (vn < 0) {
          b.vx -= (1 + 0.45) * vn * nx;
          b.vy -= (1 + 0.45) * vn * ny;
          b.contactNx = nx;
          b.contactNy = ny;
        }
      }
      f = (PLINKO_W / 2 - wh + br - b.x) * railInv;
      if (f > 0) {
        const nx = railInv;
        const ny = railSlope * railInv;
        b.x += nx * f;
        b.y += ny * f;
        const vn = b.vx * nx + b.vy * ny;
        if (vn < 0) {
          b.vx -= (1 + 0.45) * vn * nx;
          b.vy -= (1 + 0.45) * vn * ny;
          b.contactNx = nx;
          b.contactNy = ny;
        }
      }
    }

    // Anti-stall, gradual and displacement-based: only a ball that has
    // genuinely stopped moving (balanced on a peg / wedged on a rail --
    // less than one ball radius of travel in 0.35 s) is accelerated
    // smoothly along the downhill tangent of its last contact normal,
    // ramping up the longer it lingers. Bounce apexes and slow rolls
    // travel far enough to never trigger it. No random kick, no
    // teleport, no velocity reset.
    const anchorDist = Math.hypot(b.x - b.anchorX, b.y - b.anchorY);
    if (anchorDist > br) {
      b.anchorX = b.x;
      b.anchorY = b.y;
      b.anchorT = b.age;
      b.stuckT = 0;
    } else if (b.age - b.anchorT > 0.35 && b.y < PLINKO_BUCKET_Y - br) {
      b.stuckT = b.age - b.anchorT - 0.35;
      let tx = -b.contactNy;
      let ty = b.contactNx;
      if (ty < 0) { tx = -tx; ty = -ty; } // downhill tangent
      if (Math.abs(tx) < 0.3) tx = (b.id % 2 === 0 ? -1 : 1) * 0.3;
      const ramp = Math.min(1, b.stuckT / 0.25);
      const accel = g.gravity * 0.8 * ramp;
      b.vx += tx * accel * dt;
      b.vy += Math.max(0, ty) * accel * dt;
    }

    b.trail.push({ x: b.x, y: b.y });
    if (b.trail.length > 6) b.trail.shift();

    if (b.y >= PLINKO_BUCKET_Y - br * 0.25) {
      const bucketIdx = plinkoBucketIndexForX(b.x, g.rows);
      const bucket = run.buckets[bucketIdx];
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
      run.history.push({ label: bucket.label, mult: bucket.mult, tier: bucket.tier, jackpot: bucket.jackpot });
      if (run.history.length > 10) run.history.shift();

      bucket.flashT = 1;
      bucket.bounceY = 6;
      const pCount = bucket.jackpot ? 14 : bucket.mult >= 4 ? 7 : bucket.mult >= 1 ? 3 : 2;
      for (let p = 0; p < pCount; p++) {
        const ang = -Math.PI * (0.1 + 0.8 * rng());
        const spd = 75 + rng() * (bucket.jackpot ? 155 : 95);
        run.particles.push({
          x: b.x,
          y: PLINKO_BUCKET_Y - 2,
          vx: Math.cos(ang) * spd,
          vy: Math.sin(ang) * spd,
          color: bucket.jackpot ? '#f59e0b' : bucket.bg,
          r: bucket.jackpot ? 3.5 : 2.5,
          life: 0.55 + rng() * 0.25,
          maxLife: 0.8,
        });
      }
      if (bucket.jackpot || bucket.mult >= 2 || run.totalBalls <= 20) {
        run.popups.push({
          x: Math.max(38, Math.min(PLINKO_W - 38, b.x)),
          y: PLINKO_BUCKET_Y - 12,
          vy: -42,
          text: bucket.jackpot ? `🎰 ${bucket.label}${gems ? ` +${gems}💎` : ''}` : bucket.label,
          color: bucket.jackpot ? '#b45309' : bucket.color,
          life: 0.9,
          maxLife: 0.9,
        });
      }
      out.landings.push({ bucketIdx, jackpot: bucket.jackpot, coins, gems, mult: bucket.mult });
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

// Empirical Monte Carlo simulator for verification & balancing across any (risk, rows).
export function plinkoSimulateEmpirical(risk = 'medium', rows = 12, drops = 2000, rng = Math.random, aimFrac = 0) {
  const r = plinkoRows(rows);
  const rk = plinkoRisk(risk);
  const counts = new Array(r + 1).fill(0);
  const buckets = plinkoBuckets(rk, r);
  const run = createPlinkoRun({ bet: PLINKO_MIN_BET, balls: drops, risk: rk, rows: r });
  run.aimFrac = Math.max(-1, Math.min(1, aimFrac));
  let totalCoins = 0;
  let totalFrames = 0;
  let stalls = 0;
  for (let d = 0; d < drops; d++) {
    run.ballsLeft = 1;
    run.finished = false;
    run.playing = false;
    run.balls = [];
    run.particles = [];
    run.popups = [];
    dropPlinkoBall(run, rng);
    let frames = 0;
    while (run.balls.length > 0 && frames < 600) {
      const res = stepPlinkoRun(run, 1 / 60, rng);
      for (const ld of res.landings) {
        counts[ld.bucketIdx] += 1;
        totalCoins += ld.coins;
      }
      frames += 1;
    }
    if (run.balls.length > 0) stalls += 1;
    totalFrames += frames;
  }
  const ev = totalCoins / (drops * PLINKO_MIN_BET);
  return {
    rows: r,
    risk: rk,
    drops,
    counts,
    probs: counts.map((c) => c / drops),
    buckets: buckets.map((b) => b.mult),
    ev,
    avgSeconds: totalFrames / drops / 60,
    stalls,
  };
}

// Compact coin formatting across full unit ladder (K..Qi) limited to <= 2 decimal
// places with clean trailing-zero trimming and >=1000 unit rollover (e.g. 999999 -> 1M).
const PLINKO_UNITS = [
  [1e18, 'Qi'],
  [1e15, 'Qa'],
  [1e12, 'T'],
  [1e9, 'B'],
  [1e6, 'M'],
  [1e3, 'K'],
];

export function formatPlinkoSummaryCoins(v) {
  const raw = Number(v);
  if (!Number.isFinite(raw)) return '0';
  const n = Math.round(raw);
  const a = Math.abs(n);
  if (a < 1000) return `${n}`;
  const sign = n < 0 ? '-' : '';
  for (let i = PLINKO_UNITS.length - 1; i >= 0; i--) {
    const [unit, suffix] = PLINKO_UNITS[i];
    if (a < unit * 1000 || i === 0) {
      const val = Math.round((a / unit) * 100) / 100;
      if (val >= 1000 && i > 0) {
        const [nextUnit, nextSuffix] = PLINKO_UNITS[i - 1];
        const nextVal = Math.round((a / nextUnit) * 100) / 100;
        return `${sign}${Number(nextVal.toFixed(2))}${nextSuffix}`;
      }
      return `${sign}${Number(val.toFixed(2))}${suffix}`;
    }
  }
  return `${n}`;
}

// Plain-language session summary: what you bet, what came back, profit/loss.
export function plinkoSummary(sess = {}) {
  const coins = Math.max(0, Math.floor(sess.coinsWon || 0));
  const cost = Math.max(0, Math.floor(sess.totalCost || 0));
  const net = coins - cost;
  const f = formatPlinkoSummaryCoins;
  const outcome = net > 0 ? `Profit +${f(net)}` : net < 0 ? `Lost ${f(-net)}` : 'Broke even';
  const jackpot = (sess.jackpotsHit || 0) > 0
    ? `Outer ${sess.lastOuterLabel || ''} hit ${sess.jackpotsHit}×. `
    : '';
  const sub = `${jackpot}Bet ${f(cost)} · Won back ${f(coins)} · ${outcome}`;
  const stats = [
    ['COINS WON BACK', `+${f(coins)}`],
    ['YOU BET', `-${f(cost)}`],
    [net < 0 ? 'NET — LOST' : 'NET — PROFIT', `${net >= 0 ? '+' : '-'}${f(Math.abs(net))}`],
    ['BALLS DROPPED', String(sess.balls || 0)],
  ];
  if ((sess.runs || 0) > 1) stats.push(['PLAYS', String(sess.runs)]);
  stats.push(['BEST BALL', `${f(sess.bestBallCoins || 0)} 🪙`]);
  if (sess.gemsWon) stats.push(['JACKPOT GEMS', `+${sess.gemsWon} 💎`]);
  if (sess.embersWon) stats.push(['EMBER BONUS', `+${sess.embersWon} 🔥`]);
  return { coins, cost, net, sub, stats };
}
