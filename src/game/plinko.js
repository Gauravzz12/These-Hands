// Vault Plinko (Coin Drop): pure physics, pegs, moving bumpers, Fever meter & payouts (zero DOM).

export const PLINKO_W = 340;
export const PLINKO_H = 440;
export const PLINKO_BUCKET_Y = 392;
export const PLINKO_DROP_Y = 44;
export const PLINKO_BALL_RADIUS = 8;
export const PLINKO_PEG_RADIUS = 5;

export const PLINKO_STARTING_BALLS = 15;
export const PLINKO_MAX_EXTRA_BALLS = 8;
export const PLINKO_MAX_RUN_GEMS = 6;
export const PLINKO_FEVER_CHARGE_MAX = 40;
export const PLINKO_FEVER_DUR = 6.0;

export const PLINKO_BUCKETS = [
  { id: 'jackpot_l', label: '10×', mult: 10, jackpot: true, gems: 2, color: '#fbbf24', bg: '#78350f' },
  { id: 'high_l', label: '3×', mult: 3, jackpot: false, gems: 0, color: '#c084fc', bg: '#4c1d95' },
  { id: 'mid_l', label: '1.5×', mult: 1.5, jackpot: false, gems: 0, color: '#60a5fa', bg: '#1e3a8a' },
  { id: 'center', label: '0.75×', mult: 0.75, jackpot: false, gems: 0, color: '#34d399', bg: '#064e3b' },
  { id: 'mid_r', label: '1.5×', mult: 1.5, jackpot: false, gems: 0, color: '#60a5fa', bg: '#1e3a8a' },
  { id: 'high_r', label: '3×', mult: 3, jackpot: false, gems: 0, color: '#c084fc', bg: '#4c1d95' },
  { id: 'jackpot_r', label: '10×', mult: 10, jackpot: true, gems: 2, color: '#fbbf24', bg: '#78350f' },
];

export function buildPlinkoPegs() {
  const pegs = [];
  const dx = 38;
  const dy = 34;
  const startY = 104;
  for (let row = 0; row < 8; row++) {
    const count = row % 2 === 0 ? 7 : 8;
    const span = (count - 1) * dx;
    const startX = (PLINKO_W - span) / 2;
    const y = startY + row * dy;
    for (let col = 0; col < count; col++) {
      const x = Math.max(24, Math.min(PLINKO_W - 24, startX + col * dx));
      pegs.push({ x, y, row, hitT: 0 });
    }
  }
  return pegs;
}

export function plinkoBaseBallValue(frontierBounty, coinMult = 1) {
  return Math.max(
    25,
    Math.round(Math.max(30, Number(frontierBounty) || 30) * 0.22 * Math.max(1, Number(coinMult) || 1)),
  );
}

export function plinkoBucketIndexForX(x) {
  const idx = Math.floor((Number(x) / PLINKO_W) * PLINKO_BUCKETS.length);
  return Math.max(0, Math.min(PLINKO_BUCKETS.length - 1, idx));
}

export function createPlinkoRun({ frontierBounty = 100, coinMult = 1, unlockedWorlds = false } = {}) {
  return {
    pegs: buildPlinkoPegs(),
    bumpers: [
      { id: 'mult2', kind: 'mult2', label: '×2', x: 110, y: 156, r: 15, minX: 68, maxX: 272, speed: 68, dir: 1, hitT: 0 },
      { id: 'extra', kind: 'extra', label: '+1', x: 230, y: 258, r: 15, minX: 76, maxX: 264, speed: 78, dir: -1, hitT: 0 },
    ],
    buckets: PLINKO_BUCKETS.map((b) => ({ ...b, flashT: 0, bounceY: 0 })),
    balls: [],
    particles: [],
    popups: [],
    nextBallId: 1,
    ballsLeft: PLINKO_STARTING_BALLS,
    extraBallsSpawned: 0,
    totalBallsDropped: 0,
    baseBallCoins: plinkoBaseBallValue(frontierBounty, coinMult),
    coinsWon: 0,
    gemsWon: 0,
    embersWon: 0,
    jackpotsHit: 0,
    bestBallCoins: 0,
    feverCharge: 0,
    feverT: 0,
    feverCount: 0,
    aimX: PLINKO_W / 2,
    dropCooldown: 0,
    autoDrop: false,
    autoSweepDir: 1,
    elapsed: 0,
    shakeT: 0,
    finished: false,
    unlockedWorlds: !!unlockedWorlds,
    startedAt: Date.now(),
  };
}

export function dropPlinkoBall(run, dropX, { bonus = false, y = PLINKO_DROP_Y, rng = Math.random } = {}) {
  if (!run || run.finished) return null;
  if (!bonus && (run.ballsLeft <= 0 || run.dropCooldown > 0)) return null;

  const clampedX = Math.max(28, Math.min(PLINKO_W - 28, Number.isFinite(dropX) ? dropX : run.aimX));
  const x = Math.max(28, Math.min(PLINKO_W - 28, clampedX + (rng() - 0.5) * 4));
  if (!bonus) {
    run.ballsLeft -= 1;
    run.dropCooldown = 0.14;
  }
  run.totalBallsDropped += 1;

  const ball = {
    id: run.nextBallId++,
    x,
    y,
    vx: (rng() - 0.5) * 28,
    vy: bonus ? -95 : 20,
    valMult: 1,
    trail: [],
    hitBumperIds: {},
    stuckT: 0,
  };
  run.balls.push(ball);
  return ball;
}

export function stepPlinkoRun(run, dtRaw, rng = Math.random) {
  const out = { pegHits: 0, bumperHits: 0, landings: [], feverTriggered: false, justFinished: false };
  if (!run || run.finished) return out;

  const dt = Math.max(0.001, Math.min(0.05, Number(dtRaw) || 0.016));
  run.elapsed += dt;
  if (run.dropCooldown > 0) run.dropCooldown = Math.max(0, run.dropCooldown - dt);
  if (run.shakeT > 0) run.shakeT = Math.max(0, run.shakeT - dt);

  if (run.feverT > 0) {
    run.feverT = Math.max(0, run.feverT - dt);
    if (run.feverT === 0) run.feverCharge = 0;
  }

  for (const peg of run.pegs) {
    if (peg.hitT > 0) peg.hitT = Math.max(0, peg.hitT - dt * 5);
  }
  for (const bk of run.buckets) {
    if (bk.flashT > 0) bk.flashT = Math.max(0, bk.flashT - dt * 3);
    if (bk.bounceY > 0) bk.bounceY = Math.max(0, bk.bounceY - dt * 28);
  }

  for (const bm of run.bumpers) {
    if (bm.hitT > 0) bm.hitT = Math.max(0, bm.hitT - dt * 4);
    bm.x += bm.dir * bm.speed * dt;
    if (bm.x >= bm.maxX) {
      bm.x = bm.maxX;
      bm.dir = -1;
    } else if (bm.x <= bm.minX) {
      bm.x = bm.minX;
      bm.dir = 1;
    }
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

  const gravity = 640;
  const substeps = 2;
  const sdt = dt / substeps;
  const leftWall = 12 + PLINKO_BALL_RADIUS;
  const rightWall = PLINKO_W - 12 - PLINKO_BALL_RADIUS;
  const pegMinDist = PLINKO_BALL_RADIUS + PLINKO_PEG_RADIUS;
  const pendingBonus = [];

  for (let step = 0; step < substeps; step++) {
    for (let i = run.balls.length - 1; i >= 0; i--) {
      const b = run.balls[i];
      b.vy += gravity * sdt;
      b.vx *= Math.pow(0.996, sdt * 60);
      b.x += b.vx * sdt;
      b.y += b.vy * sdt;

      if (b.x < leftWall) {
        b.x = leftWall;
        b.vx = Math.abs(b.vx) * 0.72 + 12;
      } else if (b.x > rightWall) {
        b.x = rightWall;
        b.vx = -Math.abs(b.vx) * 0.72 - 12;
      }
      if (b.y < 14) {
        b.y = 14;
        if (b.vy < 0) b.vy = Math.abs(b.vy) * 0.4;
      }

      // Peg collisions
      for (let pIdx = 0; pIdx < run.pegs.length; pIdx++) {
        const peg = run.pegs[pIdx];
        const dx = b.x - peg.x;
        const dy = b.y - peg.y;
        const distSq = dx * dx + dy * dy;
        if (distSq < pegMinDist * pegMinDist) {
          const dist = Math.sqrt(distSq) || 0.001;
          let nx = dx / dist;
          let ny = dy / dist;
          if (Math.abs(nx) < 0.08 && ny < -0.5) {
            nx = (rng() < 0.5 ? -1 : 1) * (0.22 + rng() * 0.14);
            const normLen = Math.hypot(nx, ny);
            nx /= normLen;
            ny /= normLen;
          }
          const overlap = pegMinDist - dist;
          b.x += nx * overlap;
          b.y += ny * overlap;

          const vn = b.vx * nx + b.vy * ny;
          if (vn < 0) {
            const restitution = 0.60;
            b.vx -= (1 + restitution) * vn * nx;
            b.vy -= (1 + restitution) * vn * ny;
            b.vx += (rng() - 0.5) * 18;
          }

          if (peg.hitT < 0.7) {
            peg.hitT = 1;
            out.pegHits += 1;
            if (run.feverT <= 0) {
              run.feverCharge = Math.min(PLINKO_FEVER_CHARGE_MAX, run.feverCharge + 1);
              if (run.feverCharge >= PLINKO_FEVER_CHARGE_MAX) {
                run.feverT = PLINKO_FEVER_DUR;
                run.feverCount += 1;
                out.feverTriggered = true;
                run.popups.push({
                  x: PLINKO_W / 2,
                  y: 84,
                  vy: -24,
                  text: '🔥 2× FEVER!',
                  color: '#fde047',
                  life: 1.2,
                  maxLife: 1.2,
                });
              }
            }
          }
        }
      }

      // Moving bumper collisions
      for (let bmIdx = 0; bmIdx < run.bumpers.length; bmIdx++) {
        const bm = run.bumpers[bmIdx];
        const bMinDist = PLINKO_BALL_RADIUS + bm.r;
        const dx = b.x - bm.x;
        const dy = b.y - bm.y;
        const distSq = dx * dx + dy * dy;
        if (distSq < bMinDist * bMinDist) {
          const dist = Math.sqrt(distSq) || 0.001;
          const nx = dx / dist;
          const ny = dy / dist;
          const overlap = bMinDist - dist;
          b.x += nx * overlap;
          b.y += ny * overlap;
          const vn = b.vx * nx + b.vy * ny;
          if (vn < 0) {
            b.vx -= 1.85 * vn * nx;
            b.vy -= 1.85 * vn * ny;
          }
          if (!b.hitBumperIds[bm.id]) {
            b.hitBumperIds[bm.id] = true;
            bm.hitT = 1;
            out.bumperHits += 1;
            if (bm.kind === 'mult2') {
              b.valMult = Math.min(4, b.valMult * 2);
              run.popups.push({
                x: bm.x,
                y: bm.y - 14,
                vy: -32,
                text: `×${b.valMult}`,
                color: '#facc15',
                life: 0.75,
                maxLife: 0.75,
              });
            } else if (bm.kind === 'extra') {
              if (run.extraBallsSpawned < PLINKO_MAX_EXTRA_BALLS) {
                run.extraBallsSpawned += 1;
                pendingBonus.push(bm.x);
                run.popups.push({
                  x: bm.x,
                  y: bm.y - 14,
                  vy: -32,
                  text: '+1 BALL!',
                  color: '#67e8f9',
                  life: 0.8,
                  maxLife: 0.8,
                });
              } else {
                b.valMult = Math.min(4, b.valMult * 2);
              }
            }
          }
        }
      }

      // Anti-stall safeguard
      if (Math.hypot(b.vx, b.vy) < 22) {
        b.stuckT += sdt;
        if (b.stuckT > 0.35) {
          b.vx += (rng() < 0.5 ? -1 : 1) * (45 + rng() * 25);
          b.vy += 45;
          b.stuckT = 0;
        }
      } else {
        b.stuckT = 0;
      }

      // Trail snapshot on final substep
      if (step === substeps - 1) {
        b.trail.push({ x: b.x, y: b.y });
        if (b.trail.length > 6) b.trail.shift();
      }

      // Score in bucket
      if (b.y >= PLINKO_BUCKET_Y) {
        const bIdx = plinkoBucketIndexForX(b.x);
        const bucket = run.buckets[bIdx];
        const feverMult = run.feverT > 0 ? 2 : 1;
        const coins = Math.round(run.baseBallCoins * bucket.mult * b.valMult * feverMult);
        let gems = 0;
        if (bucket.jackpot) {
          run.jackpotsHit += 1;
          run.shakeT = 0.28;
          const room = Math.max(0, PLINKO_MAX_RUN_GEMS - run.gemsWon);
          gems = Math.min(bucket.gems || 0, room);
          run.gemsWon += gems;
        }
        run.coinsWon += coins;
        if (coins > run.bestBallCoins) run.bestBallCoins = coins;
        bucket.flashT = 1;
        bucket.bounceY = 6;

        const pCount = bucket.jackpot ? 16 : 7;
        for (let p = 0; p < pCount; p++) {
          const ang = -Math.PI * (0.1 + 0.8 * rng());
          const spd = 70 + rng() * (bucket.jackpot ? 150 : 90);
          run.particles.push({
            x: b.x,
            y: PLINKO_BUCKET_Y - 4,
            vx: Math.cos(ang) * spd,
            vy: Math.sin(ang) * spd,
            color: bucket.color,
            r: bucket.jackpot ? 3.5 : 2.5,
            life: 0.55 + rng() * 0.25,
            maxLife: 0.8,
          });
        }
        run.popups.push({
          x: Math.max(36, Math.min(PLINKO_W - 36, b.x)),
          y: PLINKO_BUCKET_Y - 12,
          vy: -38,
          text: bucket.jackpot
            ? `🎰 ${bucket.label}${gems ? ` +${gems}💎` : ''}`
            : `${bucket.label}${b.valMult > 1 ? ` ×${b.valMult}` : ''}${feverMult > 1 ? ' 🔥' : ''}`,
          color: bucket.color,
          life: 0.9,
          maxLife: 0.9,
        });
        out.landings.push({ bucketIdx: bIdx, jackpot: bucket.jackpot, coins, gems });
        run.balls.splice(i, 1);
      }
    }
  }

  for (const bx of pendingBonus) {
    dropPlinkoBall(run, bx, { bonus: true, y: PLINKO_DROP_Y, rng });
  }

  if (run.ballsLeft <= 0 && run.balls.length === 0 && !run.finished) {
    run.finished = true;
    run.embersWon = run.unlockedWorlds ? (run.jackpotsHit > 0 ? 3 : 1) : 0;
    out.justFinished = true;
  }

  return out;
}
