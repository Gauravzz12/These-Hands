// Modular clean Plinko board & brass hopper renderer for Vault Arcade.
// Pure canvas 2D drawing using state from ./plinko.js; zero DOM/engine dependencies.

import {
  PLINKO_W,
  PLINKO_H,
  PLINKO_BUCKET_Y,
  plinkoGeometry,
  plinkoDispenserGeom,
  plinkoWallHalfAtY,
} from './plinko.js';

function defaultRrect(c, x, y, w, h, r) {
  c.beginPath();
  if (c.roundRect) c.roundRect(x, y, w, h, r);
  else c.rect(x, y, w, h);
}

function defaultVaultBgBoard() {
  return ['#fff8ea', '#fff1d6', '#ffe3b3', 'rgba(29,53,87,0.10)'];
}

// Pleasing pixel decoration for the empty side voids beside the
// Plinko pyramid (user circled them 2026-12-21): bunting banners,
// coin stacks, stars and confetti, kept pastel/low-alpha so the
// coral balls and cobalt pegs stay the focal point. Deterministic
// placement, only outside the pyramid walls.
function drawPlinkoSideDecor(c, g, elapsed) {
  const cx = PLINKO_W / 2;
  const cols = ['#ff5d5d', '#ffca3a', '#2ec4b6', '#4361ee', '#ff8fab'];
  c.save();
  // Soft pastel corner blobs
  for (const [bx, by, br, col] of [
    [26, 92, 62, 'rgba(255,202,58,0.20)'],
    [PLINKO_W - 26, 92, 62, 'rgba(255,93,93,0.14)'],
    [22, PLINKO_H - 92, 56, 'rgba(46,196,182,0.16)'],
    [PLINKO_W - 22, PLINKO_H - 92, 56, 'rgba(67,97,238,0.13)'],
  ]) {
    c.fillStyle = col;
    c.beginPath(); c.arc(bx, by, br, 0, Math.PI * 2); c.fill();
  }
  // Bunting strings from top corners toward the hopper
  for (const side of [-1, 1]) {
    const x0 = cx + side * (PLINKO_W / 2 - 14), y0 = 40;
    const x1 = cx + side * 86, y1 = 16;
    c.strokeStyle = 'rgba(29,53,87,0.45)';
    c.lineWidth = 1.6;
    c.beginPath();
    c.moveTo(x0, y0);
    c.quadraticCurveTo((x0 + x1) / 2, Math.max(y0, y1) + 20, x1, y1);
    c.stroke();
    for (let i = 0; i < 6; i++) {
      const t = (i + 0.5) / 6;
      const px = (1 - t) * (1 - t) * x0 + 2 * (1 - t) * t * ((x0 + x1) / 2) + t * t * x1;
      const py = (1 - t) * (1 - t) * y0 + 2 * (1 - t) * t * (Math.max(y0, y1) + 20) + t * t * y1;
      c.fillStyle = cols[(i + (side > 0 ? 2 : 0)) % cols.length];
      c.beginPath();
      c.moveTo(px - 8, py); c.lineTo(px + 8, py); c.lineTo(px, py + 15);
      c.closePath(); c.fill();
    }
  }
  // Stars + confetti scattered in the side voids only
  let seed = 1234567;
  const rnd = () => { seed = (seed * 1103515245 + 12345) & 0x7fffffff; return seed / 0x7fffffff; };
  for (let i = 0; i < 90; i++) {
    const x = 16 + rnd() * (PLINKO_W - 32);
    const y = 58 + rnd() * (PLINKO_BUCKET_Y - 86);
    if (Math.abs(x - cx) < plinkoWallHalfAtY(y, g.rows) + 26) continue;
    const col = cols[i % cols.length];
    const tw = 0.55 + 0.45 * Math.sin(elapsed * 2 + i * 1.7);
    c.globalAlpha = 0.35 + 0.4 * tw;
    if (i % 3 === 0) {
      // 4-point pixel star
      const r = 4.5 + rnd() * 3;
      c.fillStyle = col;
      c.beginPath();
      c.moveTo(x, y - r); c.lineTo(x + r * 0.32, y - r * 0.32); c.lineTo(x + r, y);
      c.lineTo(x + r * 0.32, y + r * 0.32); c.lineTo(x, y + r); c.lineTo(x - r * 0.32, y + r * 0.32);
      c.lineTo(x - r, y); c.lineTo(x - r * 0.32, y - r * 0.32);
      c.closePath(); c.fill();
    } else if (i % 3 === 1) {
      c.fillStyle = col;
      c.save(); c.translate(x, y); c.rotate(rnd() * Math.PI);
      c.fillRect(-3.4, -1.7, 6.8, 3.4); c.restore();
    } else {
      c.fillStyle = col;
      c.beginPath(); c.arc(x, y, 2.2 + rnd() * 1.6, 0, Math.PI * 2); c.fill();
    }
  }
  c.globalAlpha = 1;
  // Coin stacks in the bottom corners, above the multiplier tiles
  for (const side of [-1, 1]) {
    const bx = cx + side * (PLINKO_W / 2 - 40);
    for (let i = 0; i < 4; i++) {
      const cy = PLINKO_BUCKET_Y - 12 - i * 9;
      const off = (i % 2 ? 3 : -3) * side;
      c.fillStyle = '#e8a812';
      c.beginPath(); c.ellipse(bx + off, cy + 2.5, 17, 6, 0, 0, Math.PI * 2); c.fill();
      c.fillStyle = '#ffca3a';
      c.strokeStyle = '#b97d0a'; c.lineWidth = 1.2;
      c.beginPath(); c.ellipse(bx + off, cy, 17, 6, 0, 0, Math.PI * 2); c.fill(); c.stroke();
      c.fillStyle = '#ffe9a8';
      c.beginPath(); c.ellipse(bx + off - 4, cy - 1.6, 6, 2.2, 0, 0, Math.PI * 2); c.fill();
    }
    // Star sparkle above each stack
    const sx = bx, sy = PLINKO_BUCKET_Y - 58 + Math.sin(elapsed * 3 + side) * 2;
    c.fillStyle = '#ffb703';
    c.beginPath();
    c.moveTo(sx, sy - 9); c.lineTo(sx + 2.6, sy - 2.6); c.lineTo(sx + 9, sy);
    c.lineTo(sx + 2.6, sy + 2.6); c.lineTo(sx, sy + 9); c.lineTo(sx - 2.6, sy + 2.6);
    c.lineTo(sx - 9, sy); c.lineTo(sx - 2.6, sy - 2.6);
    c.closePath(); c.fill();
  }
  c.restore();
}

// 16-slot center-out gravity-fed 2-row staggered pile directly over the chute throat.
// Bottom row sits right over the chute opening; top row nestles into the valleys above.
const HOPPER_PILE_SLOTS = [
  [0, 0],
  [0, -1],
  [0, 1],
  [1, -0.5],
  [1, 0.5],
  [0, -2],
  [0, 2],
  [1, -1.5],
  [1, 1.5],
  [0, -3],
  [0, 3],
  [1, -2.5],
  [1, 2.5],
  [0, -4],
  [0, 4],
  [1, -3.5],
];

function drawPlinkoGear(c, x, y, r, ang, rrect) {
  c.save();
  c.translate(x, y);
  c.rotate(ang);
  c.fillStyle = '#c99a4b';
  c.strokeStyle = '#78501c';
  c.lineWidth = 1.2;
  const teeth = 8;
  for (let i = 0; i < teeth; i++) {
    c.rotate((Math.PI * 2) / teeth);
    rrect(c, r * 0.72, -r * 0.23, r * 0.40, r * 0.46, 2);
    c.fill();
    c.stroke();
  }
  c.beginPath();
  c.arc(0, 0, r * 0.82, 0, Math.PI * 2);
  c.fill();
  c.stroke();
  c.fillStyle = '#78501c';
  c.beginPath();
  c.arc(0, 0, r * 0.26, 0, Math.PI * 2);
  c.fill();
  c.restore();
}

function drawHopperMarble(c, x, y, mr) {
  c.fillStyle = 'rgba(0,0,0,0.34)';
  c.beginPath();
  c.arc(x + 0.6, y + 1.1, mr, 0, Math.PI * 2);
  c.fill();

  const grad = c.createRadialGradient(x - mr * 0.32, y - mr * 0.34, 0.5, x, y, mr);
  grad.addColorStop(0, '#ffb5a8');
  grad.addColorStop(0.5, '#ff6452');
  grad.addColorStop(1, '#b82819');
  c.fillStyle = grad;
  c.beginPath();
  c.arc(x, y, mr, 0, Math.PI * 2);
  c.fill();

  c.strokeStyle = 'rgba(69,16,10,0.55)';
  c.lineWidth = 0.8;
  c.stroke();

  c.fillStyle = 'rgba(255,255,255,0.78)';
  c.beginPath();
  c.arc(x - mr * 0.30, y - mr * 0.32, Math.max(0.9, mr * 0.25), 0, Math.PI * 2);
  c.fill();
}

function drawHopperCounterBadge(c, run, disp, rrect) {
  const idle = !run.playing && !run.finished;
  const ballsLeft = Math.max(0, Math.floor(run.ballsLeft || 0));
  const inFlight = Array.isArray(run.balls) ? run.balls.length : 0;
  const readyCount = Math.max(0, Math.floor(run.config?.balls ?? ballsLeft));

  let text;
  let dotColor;
  let textColor;
  if (idle) {
    text = `${readyCount} READY`;
    dotColor = '#ffb224';
    textColor = '#fde68a';
  } else if (ballsLeft > 0) {
    text = `${ballsLeft}`;
    dotColor = '#ffd60a';
    textColor = '#ffd60a';
  } else if (inFlight > 0) {
    text = `${inFlight} LIVE`;
    dotColor = '#3ecf9b';
    textColor = '#6ee7b7';
  } else {
    text = 'DONE';
    dotColor = '#94a3b8';
    textColor = '#e2e8f0';
  }

  c.save();
  c.font = '900 9.5px Nunito, sans-serif';
  const tw = c.measureText(text).width;
  const bw = Math.max(40, Math.ceil(tw + 20));
  const bh = 16;
  const badgeRight = disp.cx - disp.chuteTopW / 2 - 4;
  const bx = Math.max(disp.boxX - 24, badgeRight - bw);
  const by = disp.boxY + disp.boxH + 1;

  // Brass mounting bracket connecting badge to hopper underside
  c.fillStyle = '#a47936';
  c.fillRect(Math.max(disp.boxX + 4, bx + bw - 14), disp.boxY + disp.boxH - 1, 10, 4);

  // Outer brass bezel
  c.fillStyle = 'rgba(0,0,0,0.28)';
  rrect(c, bx + 1, by + 1.5, bw, bh, 5);
  c.fill();

  c.fillStyle = '#18100a';
  c.strokeStyle = '#c99a4b';
  c.lineWidth = 1.4;
  rrect(c, bx, by, bw, bh, 5);
  c.fill();
  c.stroke();

  // Status LED dot
  c.fillStyle = dotColor;
  c.beginPath();
  c.arc(bx + 8, by + bh / 2, 2.5, 0, Math.PI * 2);
  c.fill();

  // Crisp LED text
  c.fillStyle = textColor;
  c.textAlign = 'left';
  c.textBaseline = 'middle';
  c.fillText(text, bx + 14, by + bh / 2 + 0.5);
  c.restore();
}

function drawPlinkoDispenserClean(c, run, disp, crankImg, rrect) {
  const spinning = run.playing || (run.crankSpeed || 0) > 0.05;
  const ang = (run.crankAngle || 0) + (spinning ? 0 : Math.sin(run.elapsed * 1.5) * 0.13);

  // 1. Drive shaft + crank mount plate
  c.save();
  c.lineCap = 'round';
  c.strokeStyle = '#78501c';
  c.lineWidth = 8;
  c.beginPath();
  c.moveTo(disp.gearX, disp.gearY);
  c.lineTo(disp.crankX, disp.crankY);
  c.stroke();

  c.strokeStyle = '#d7a85b';
  c.lineWidth = 4.2;
  c.beginPath();
  c.moveTo(disp.gearX, disp.gearY);
  c.lineTo(disp.crankX, disp.crankY);
  c.stroke();

  const travel = ((run.crankTurns || 0) / (Math.PI / 4)) % 1;
  c.fillStyle = '#78501c';
  for (let i = 0; i < 6; i++) {
    const t = (i + travel) / 6;
    if (t <= 0.04 || t >= 0.96) continue;
    c.beginPath();
    c.arc(
      disp.gearX + (disp.crankX - disp.gearX) * t,
      disp.gearY + (disp.crankY - disp.gearY) * t,
      1.8,
      0,
      Math.PI * 2,
    );
    c.fill();
  }

  c.fillStyle = '#e7d3ac';
  c.strokeStyle = '#b08a4e';
  c.lineWidth = 1.4;
  rrect(c, disp.crankX - 18, disp.crankY - 18, 36, 36, 9);
  c.fill();
  c.stroke();
  c.restore();

  // 2. Dark glass funnel chute guiding balls from chamber to mouth
  c.save();
  const topHalf = disp.chuteTopW / 2;
  const mouthHalf = disp.mouthW / 2;
  c.beginPath();
  c.moveTo(disp.cx - topHalf, disp.chuteTopY - 2);
  c.lineTo(disp.cx + topHalf, disp.chuteTopY - 2);
  c.lineTo(disp.cx + mouthHalf, disp.mouthY);
  c.lineTo(disp.cx - mouthHalf, disp.mouthY);
  c.closePath();
  c.fillStyle = 'rgba(28, 19, 12, 0.88)';
  c.fill();
  c.strokeStyle = '#b08a4e';
  c.lineWidth = 1.8;
  c.stroke();

  // Subtle internal chute glass sheen
  c.strokeStyle = 'rgba(255, 248, 232, 0.20)';
  c.lineWidth = 1.8;
  c.beginPath();
  c.moveTo(disp.cx - mouthHalf * 0.45, disp.chuteTopY + 2);
  c.lineTo(disp.cx - mouthHalf * 0.45, disp.mouthY - 3);
  c.stroke();
  c.restore();

  // 3. Brass-framed recessed dark glass hopper chamber
  c.save();
  c.fillStyle = 'rgba(0,0,0,0.24)';
  rrect(c, disp.boxX + 2, disp.boxY + 3, disp.boxW, disp.boxH, 8);
  c.fill();

  // Outer brass housing
  c.fillStyle = '#c99a4b';
  c.strokeStyle = '#78501c';
  c.lineWidth = 1.8;
  rrect(c, disp.boxX, disp.boxY, disp.boxW, disp.boxH, 8);
  c.fill();
  c.stroke();

  // Top brass cap + center finial
  c.fillStyle = '#deb56b';
  c.strokeStyle = '#78501c';
  c.lineWidth = 1.3;
  rrect(c, disp.boxX - 4, disp.boxY - 3, disp.boxW + 8, 8, 4);
  c.fill();
  c.stroke();
  c.fillStyle = '#78501c';
  c.beginPath();
  c.arc(disp.cx, disp.boxY + 1, 2.2, 0, Math.PI * 2);
  c.fill();

  // Recessed dark chamber window
  const winX = disp.boxX + 8;
  const winY = disp.boxY + 6;
  const winW = disp.boxW - 16;
  const winH = disp.boxH - 10;
  c.fillStyle = '#22170f';
  c.strokeStyle = '#8b6226';
  c.lineWidth = 1.2;
  rrect(c, winX, winY, winW, winH, 5);
  c.fill();
  c.stroke();

  // Clip contents inside glass chamber
  c.save();
  rrect(c, winX, winY, winW, winH, 5);
  c.clip();

  // Subtle top inner recess shadow
  c.fillStyle = 'rgba(0,0,0,0.35)';
  c.fillRect(winX, winY, winW, 3);

  // Brass funnel baffles guiding marbles inward toward the center chute throat
  c.fillStyle = '#78501c';
  c.strokeStyle = '#b08a4e';
  c.lineWidth = 1;
  for (const dir of [-1, 1]) {
    const edgeX = disp.cx + dir * (winW / 2);
    const throatX = disp.cx + dir * (disp.chuteTopW / 2 - 3);
    c.beginPath();
    c.moveTo(edgeX, winY + winH - 11);
    c.lineTo(throatX, winY + winH + 1);
    c.lineTo(edgeX, winY + winH + 1);
    c.closePath();
    c.fill();
    c.stroke();
  }

  // Centered gravity-fed 2-row staggered marble pile packed center-out
  const idle = !run.playing && !run.finished;
  const rawCount = idle
    ? Math.max(0, Math.floor(run.config?.balls ?? run.ballsLeft ?? 0))
    : Math.max(0, Math.floor(run.ballsLeft ?? 0));
  const visCount = rawCount <= 0
    ? 0
    : rawCount <= 12
      ? rawCount
      : Math.min(16, 12 + Math.ceil((rawCount - 12) / 22));

  if (visCount > 0) {
    const mr = 4.3;
    const stepX = 9.8;
    const rowDy = 7.1;
    const baseY = winY + winH - mr - 1.5;
    const amp = spinning ? 0.85 : 0.18;
    const freq = spinning ? 16 : 2.6;

    // Draw back/top row first, then front/bottom row so overlap looks natural
    const coords = [];
    for (let i = 0; i < visCount; i++) {
      const [rowIdx, colOff] = HOPPER_PILE_SLOTS[i];
      const jitterX = Math.sin(run.elapsed * freq * 0.7 + i * 2.1) * amp * 0.45;
      const jitterY = Math.sin(run.elapsed * freq + i * 1.6) * amp;
      coords.push({
        rowIdx,
        x: disp.cx + colOff * stepX + jitterX,
        y: baseY - rowIdx * rowDy + jitterY,
      });
    }
    coords.sort((a, b) => b.rowIdx - a.rowIdx);
    for (const m of coords) {
      drawHopperMarble(c, m.x, m.y, mr);
    }
  }

  // Subtle diagonal glass sheen streak over the chamber
  c.fillStyle = 'rgba(255, 250, 240, 0.11)';
  c.beginPath();
  c.moveTo(winX + 18, winY);
  c.lineTo(winX + 34, winY);
  c.lineTo(winX + 20, winY + winH);
  c.lineTo(winX + 4, winY + winH);
  c.closePath();
  c.fill();

  c.fillStyle = 'rgba(255, 250, 240, 0.06)';
  c.beginPath();
  c.moveTo(winX + winW - 26, winY);
  c.lineTo(winX + winW - 18, winY);
  c.lineTo(winX + winW - 32, winY + winH);
  c.lineTo(winX + winW - 40, winY + winH);
  c.closePath();
  c.fill();

  c.restore(); // unclip chamber

  // Corner brass rivets on outer housing
  c.fillStyle = '#78501c';
  for (const [rx, ry] of [
    [disp.boxX + 4.5, disp.boxY + disp.boxH - 4.5],
    [disp.boxRight - 4.5, disp.boxY + disp.boxH - 4.5],
  ]) {
    c.beginPath();
    c.arc(rx, ry, 1.5, 0, Math.PI * 2);
    c.fill();
  }
  c.restore();

  // 4. Mounted LED live counter badge
  drawHopperCounterBadge(c, run, disp, rrect);

  // 5. Meshing gears + crank hand sprite
  drawPlinkoGear(c, disp.gearX, disp.gearY, disp.gearR, -ang, rrect);
  drawPlinkoGear(c, disp.crankX, disp.crankY, disp.crankGearR, ang, rrect);

  if (crankImg && crankImg.complete && crankImg.naturalWidth > 0) {
    const w = 78;
    const h = (w * crankImg.naturalHeight) / crankImg.naturalWidth;
    c.save();
    c.translate(disp.crankX, disp.crankY);
    c.rotate(ang);
    c.shadowColor = 'rgba(61,46,30,0.28)';
    c.shadowBlur = 5;
    c.shadowOffsetX = 2;
    c.shadowOffsetY = 3;
    c.drawImage(crankImg, -0.885 * w, -0.55 * h, w, h);
    c.restore();
  }

  c.save();
  c.fillStyle = '#78501c';
  c.beginPath();
  c.arc(disp.crankX, disp.crankY, 4.1, 0, Math.PI * 2);
  c.fill();
  c.fillStyle = '#f5d076';
  c.beginPath();
  c.arc(disp.crankX - 1.1, disp.crankY - 1.1, 1.6, 0, Math.PI * 2);
  c.fill();
  c.restore();
}

function drawPlinkoChuteRimClean(c, run, disp, rrect) {
  const flick = Math.max(0, Math.min(1, run.handFlickT || 0));
  const recoil = flick * 3.4;
  c.save();
  if (flick > 0.04) {
    c.fillStyle = `rgba(255, 250, 240, ${(flick * 0.12).toFixed(2)})`;
    c.beginPath();
    c.arc(disp.mouthX, disp.mouthY, disp.mouthW * 0.62, 0, Math.PI * 2);
    c.fill();
  }
  c.fillStyle = '#c99a4b';
  c.strokeStyle = '#78501c';
  c.lineWidth = 1.2;
  for (const sx of [-1, 1]) {
    const jawX = disp.mouthX + sx * (disp.mouthW / 2 + recoil) - 5;
    rrect(c, jawX, disp.mouthY - 3.5, 10, 7, 3);
    c.fill();
    c.stroke();
  }
  c.restore();
}

/**
 * Clean modular Plinko board renderer.
 * @param {CanvasRenderingContext2D} c
 * @param {object} run
 * @param {{ crankImg?: HTMLImageElement, vaultBgBoard?: () => string[], drawVaultVfx?: Function, drawVaultCelebration?: Function, rrect?: Function }} opts
 */
export function drawPlinkoBoardClean(c, run, opts = {}) {
  if (!c || !run) return;
  const rrect = typeof opts.rrect === 'function' ? opts.rrect : defaultRrect;
  const getBg = typeof opts.vaultBgBoard === 'function' ? opts.vaultBgBoard : defaultVaultBgBoard;
  const crankImg = opts.crankImg || null;
  const g = run.geom || plinkoGeometry(run.config?.rows);

  c.save();
  if (run.shakeT > 0) {
    const mag = run.shakeT * 10;
    c.translate((Math.random() - 0.5) * mag, (Math.random() - 0.5) * mag);
  }

  // 1. Flat casino felt backdrop + faint dot grid
  const vb = getBg();
  c.fillStyle = vb[1];
  c.fillRect(0, 0, PLINKO_W, PLINKO_H);
  c.fillStyle = vb[3];
  for (let dx = 14; dx < PLINKO_W; dx += 26) {
    for (let dy2 = 14; dy2 < PLINKO_H; dy2 += 26) {
      c.beginPath();
      c.arc(dx, dy2, 1.5, 0, Math.PI * 2);
      c.fill();
    }
  }

  drawPlinkoSideDecor(c, g, run.elapsed || 0);

  // Card frame inset + corner rivets
  c.strokeStyle = 'rgba(29, 53, 87, 0.22)';
  c.lineWidth = 1.5;
  rrect(c, 6, 6, PLINKO_W - 12, PLINKO_H - 12, 16);
  c.stroke();
  for (const [rx, ry] of [
    [16, 16],
    [PLINKO_W - 16, 16],
    [16, PLINKO_H - 16],
    [PLINKO_W - 16, PLINKO_H - 16],
  ]) {
    c.fillStyle = 'rgba(29,53,87,0.35)';
    c.beginPath();
    c.arc(rx, ry, 2.2, 0, Math.PI * 2);
    c.fill();
  }

  // Top-left Jackpot badge (clear of hopper box & LED counter)
  const topOuterLbl = (run.buckets && run.buckets[0] && run.buckets[0].label) || '40×';
  c.save();
  const pillTxt = `MAX ${topOuterLbl} · +2💎`;
  c.font = '900 10px Nunito, sans-serif';
  const pw = c.measureText(pillTxt).width + 16;
  c.fillStyle = 'rgba(253,230,138,0.76)';
  c.strokeStyle = 'rgba(180,105,14,0.38)';
  c.lineWidth = 1;
  rrect(c, 14, 12, pw, 20, 10);
  c.fill();
  c.stroke();
  c.fillStyle = '#78350f';
  c.textAlign = 'center';
  c.textBaseline = 'middle';
  c.fillText(pillTxt, 14 + pw / 2, 22.5);
  c.restore();

  // 2. Pyramid playfield silhouette + sloped brass containment rails
  const topWh = plinkoWallHalfAtY(g.topY, g.rows);
  const botWh = plinkoWallHalfAtY(g.botY, g.rows);
  c.fillStyle = 'rgba(255,255,255,0.55)';
  c.beginPath();
  c.moveTo(PLINKO_W / 2 - topWh, g.topY - 6);
  c.lineTo(PLINKO_W / 2 + topWh, g.topY - 6);
  c.lineTo(PLINKO_W / 2 + botWh, g.botY + 14);
  c.lineTo(PLINKO_W / 2 - botWh, g.botY + 14);
  c.closePath();
  c.fill();

  c.strokeStyle = 'rgba(255,183,3,0.85)';
  c.lineWidth = 2.4;
  c.lineCap = 'round';
  c.beginPath();
  c.moveTo(PLINKO_W / 2 - topWh, g.topY - 6);
  c.lineTo(PLINKO_W / 2 - botWh, g.botY + 14);
  c.moveTo(PLINKO_W / 2 + topWh, g.topY - 6);
  c.lineTo(PLINKO_W / 2 + botWh, g.botY + 14);
  c.stroke();

  for (const [ax, ay] of [
    [PLINKO_W / 2 - topWh, g.topY - 6],
    [PLINKO_W / 2 + topWh, g.topY - 6],
    [PLINKO_W / 2 - botWh, g.botY + 14],
    [PLINKO_W / 2 + botWh, g.botY + 14],
  ]) {
    c.fillStyle = '#ffb703';
    c.beginPath();
    c.arc(ax, ay, 2.7, 0, Math.PI * 2);
    c.fill();
  }

  // 3. Brass hopper dispenser + crank
  const disp = plinkoDispenserGeom(g.rows);
  drawPlinkoDispenserClean(c, run, disp, crankImg, rrect);

  // Subtle drop preview marble in mouth while idle
  if (!run.playing && !run.finished) {
    const ballR = g.ballR;
    const bob = Math.sin(run.elapsed * 3.8) * 1.4;
    const py = disp.mouthY - ballR + 2 + bob;
    c.fillStyle = 'rgba(92,67,36,0.16)';
    c.beginPath();
    c.arc(disp.mouthX + 1.1, py + 1.8, ballR, 0, Math.PI * 2);
    c.fill();
    const bgBall = c.createRadialGradient(disp.mouthX - ballR * 0.32, py - ballR * 0.32, 1, disp.mouthX, py, ballR);
    bgBall.addColorStop(0, '#ffb3a7');
    bgBall.addColorStop(0.48, '#ff6b5b');
    bgBall.addColorStop(1, '#d63a2a');
    c.fillStyle = bgBall;
    c.beginPath();
    c.arc(disp.mouthX, py, ballR, 0, Math.PI * 2);
    c.fill();
    c.fillStyle = 'rgba(255,255,255,0.75)';
    c.beginPath();
    c.arc(disp.mouthX - ballR * 0.32, py - ballR * 0.34, Math.max(1.1, ballR * 0.25), 0, Math.PI * 2);
    c.fill();
    c.strokeStyle = 'rgba(253, 230, 138, 0.45)';
    c.lineWidth = 1.6;
    c.beginPath();
    c.moveTo(disp.mouthX - 4, disp.mouthY + 7 + bob);
    c.lineTo(disp.mouthX, disp.mouthY + 11 + bob);
    c.lineTo(disp.mouthX + 4, disp.mouthY + 7 + bob);
    c.stroke();
  }

  // 4. Pearl-ivory pegs with calm cream-ivory hit ripple
  const pegR = g.pegR;
  for (const peg of run.pegs) {
    const t = peg.hitT > 0 ? Math.min(1, peg.hitT) : 0;
    const hit = t > 0;
    const pr = hit ? pegR * (1 + t * 0.14) : pegR;
    if (hit) {
      const ringR = pegR + (1 - t) * 4.8 + 0.8;
      c.strokeStyle = `rgba(255, 93, 93, ${(t * 0.45).toFixed(2)})`;
      c.lineWidth = 1.05;
      c.beginPath();
      c.arc(peg.x, peg.y, ringR, 0, Math.PI * 2);
      c.stroke();
    }

    c.fillStyle = 'rgba(29,53,87,0.18)';
    c.beginPath();
    c.arc(peg.x, peg.y + 1.5, pr, 0, Math.PI * 2);
    c.fill();

    // Cobalt pegs on the light board; flash coral on hit
    c.fillStyle = hit
      ? `rgb(${Math.round(29 + 226 * t)},${Math.round(53 + 40 * t)},${Math.round(87 + 6 * t)})`
      : '#1d3557';
    c.beginPath();
    c.arc(peg.x, peg.y, pr, 0, Math.PI * 2);
    c.fill();

    c.strokeStyle = hit ? '#ff5d5d' : 'rgba(255,255,255,0.85)';
    c.lineWidth = 1;
    c.stroke();

    c.fillStyle = hit
      ? `rgba(255,255,255,${(0.62 + t * 0.20).toFixed(2)})`
      : 'rgba(255,255,255,0.62)';
    c.beginPath();
    c.arc(peg.x - pr * 0.28, peg.y - pr * 0.32, Math.max(0.8, pr * 0.26), 0, Math.PI * 2);
    c.fill();
  }

  // 5. Multiplier tiles with weighty squash + spring-back
  const bw = g.bw;
  const bh = PLINKO_H - PLINKO_BUCKET_Y - 8;
  const gap = bw < 30 ? 1.2 : 2.2;
  const rad = bw < 30 ? 6 : 8;
  const rotated = run.buckets.length > 13;

  for (let i = 0; i < run.buckets.length; i++) {
    const bk = run.buckets[i];
    const squash = bk.flashT > 0 ? Math.sin(bk.flashT * Math.PI) * 0.16 : 0;
    const pulse = 1 + squash * 0.55;
    const tileH = (bh - 4) * (1 - squash);
    const bx = g.pad + i * bw + gap - (bw * pulse - bw) / 2;
    const by = PLINKO_BUCKET_Y + (bh - 4 - tileH) + Math.round(bk.bounceY || 0);
    const w = Math.max(10, (bw - gap * 2) * pulse);

    c.fillStyle = bk.bg;
    rrect(c, bx, by, w, tileH, rad);
    c.fill();

    c.strokeStyle = bk.flashT > 0 ? '#ffffff' : 'rgba(61,46,30,0.28)';
    c.lineWidth = bk.flashT > 0 ? 2.2 : 1;
    c.stroke();

    if (bk.flashT > 0) {
      c.fillStyle = `rgba(255,255,255,${(bk.flashT * 0.36).toFixed(2)})`;
      rrect(c, bx, by, w, tileH, rad);
      c.fill();
    }

    c.fillStyle = bk.color;
    c.textAlign = 'center';
    c.textBaseline = 'middle';
    const cx = bx + w / 2;
    const cy = by + tileH / 2;
    if (rotated) {
      const lbl = bk.label;
      const fs = Math.min(12.5, (bh - 8) / Math.max(3, lbl.length * 0.62));
      c.save();
      c.translate(cx, cy);
      c.rotate(-Math.PI / 2);
      c.font = `900 ${fs}px Nunito, sans-serif`;
      c.fillText(lbl, 0, 0);
      c.restore();
      if (bk.jackpot) {
        c.font = '800 9px Nunito, sans-serif';
        c.fillText('💎', cx, by - 8);
      }
    } else if (bw >= 44 && bk.jackpot) {
      c.font = '900 13px Nunito, sans-serif';
      c.fillText(bk.label, cx, by + tileH * 0.36, w - 2);
      c.font = '800 9.5px Nunito, sans-serif';
      c.fillText(`+${bk.gems}💎`, cx, by + tileH * 0.74, w - 2);
    } else {
      const lbl = bk.label;
      const fs = Math.min(13, (w - 3) / Math.max(2.2, lbl.length * 0.60));
      c.font = `900 ${fs}px Nunito, sans-serif`;
      c.fillText(lbl, cx, cy);
      if (bk.jackpot) {
        c.font = '800 9px Nunito, sans-serif';
        c.fillText('💎', cx, by - 8);
      }
    }
  }

  // 6. Active marbles: sleek 4-5 pt comet taper, peg impact squash, final-2-row edge anticipation
  const final2Y = g.botY - g.dy * 1.5;
  for (const b of run.balls) {
    const br = b.r || g.ballR;

    // Sleek 4-5 pt short comet taper
    if (b.trail && b.trail.length > 1) {
      const len = b.trail.length;
      for (let ti = 0; ti < len - 1; ti++) {
        const tp = b.trail[ti];
        const frac = (ti + 1) / len;
        c.fillStyle = `rgba(255, 134, 110, ${(frac * 0.28).toFixed(2)})`;
        c.beginPath();
        c.arc(tp.x, tp.y, br * (0.20 + 0.56 * frac), 0, Math.PI * 2);
        c.fill();
      }
    }

    // Whisper-soft pearl shimmer ONLY in final 2 rows near edge buckets
    if (b.y >= final2Y && Math.abs(b.x - PLINKO_W / 2) > plinkoWallHalfAtY(b.y, g.rows) * 0.65) {
      const halo = 0.18 + 0.08 * Math.sin(run.elapsed * 13 + b.id);
      c.strokeStyle = `rgba(255, 248, 232, ${halo.toFixed(2)})`;
      c.lineWidth = 1.2;
      c.beginPath();
      c.arc(b.x, b.y, br + 3.0, 0, Math.PI * 2);
      c.stroke();
    }

    // Marble shadow
    c.fillStyle = 'rgba(0,0,0,0.22)';
    c.beginPath();
    c.arc(b.x + 1.2, b.y + 2.0, br, 0, Math.PI * 2);
    c.fill();

    // Subtle squash-and-stretch on peg impact + chute emergence scale
    const sq = Math.max(0, Math.min(1, b.squashT || 0));
    const emerge = 1 - Math.max(0, Math.min(1, b.chuteT || 0)) * 0.14;
    c.save();
    c.translate(b.x, b.y);
    if (sq > 0.02) {
      const ang = Math.atan2(b.squashNy || 1, b.squashNx || 0);
      c.rotate(ang);
      c.scale((1 - sq * 0.16) * emerge, (1 + sq * 0.16) * emerge);
      c.rotate(-ang);
    } else if (emerge < 0.999) {
      c.scale(emerge, emerge);
    }

    const bgb = c.createRadialGradient(-br * 0.32, -br * 0.34, 0.8, 0, 0, br);
    bgb.addColorStop(0, '#ffb3a7');
    bgb.addColorStop(0.48, '#ff6b5b');
    bgb.addColorStop(1, '#d63a2a');
    c.fillStyle = bgb;
    c.beginPath();
    c.arc(0, 0, br, 0, Math.PI * 2);
    c.fill();
    c.strokeStyle = 'rgba(85,22,16,0.45)';
    c.lineWidth = 1;
    c.stroke();
    c.fillStyle = 'rgba(255,255,255,0.78)';
    c.beginPath();
    c.arc(-br * 0.32, -br * 0.34, Math.max(1.1, br * 0.24), 0, Math.PI * 2);
    c.fill();
    c.restore();
  }

  // Chute mouth gate jaws in front of emerging balls
  drawPlinkoChuteRimClean(c, run, disp, rrect);

  // 7. Bucket coin/confetti particles
  for (const p of run.particles) {
    c.save();
    c.globalAlpha = Math.max(0, Math.min(1, p.life / (p.maxLife || 0.8)));
    c.fillStyle = p.color;
    if (p.shape === 'rect') {
      c.translate(p.x, p.y);
      c.rotate(p.rot || 0);
      c.fillRect(-(p.w || 4) / 2, -(p.h || 7) / 2, p.w || 4, p.h || 7);
    } else if (p.shape === 'coin') {
      c.beginPath();
      c.arc(p.x, p.y, p.r || 2.5, 0, Math.PI * 2);
      c.fill();
      c.strokeStyle = 'rgba(146,90,10,0.55)';
      c.lineWidth = 0.8;
      c.stroke();
      c.fillStyle = 'rgba(255,243,174,0.9)';
      c.beginPath();
      c.arc(p.x, p.y, (p.r || 2.5) * 0.55, 0, Math.PI * 2);
      c.fill();
    } else {
      c.beginPath();
      c.arc(p.x, p.y, p.r || 2.5, 0, Math.PI * 2);
      c.fill();
    }
    c.restore();
  }

  // 8. Single crisp payout popups
  for (const pop of run.popups) {
    c.save();
    c.globalAlpha = Math.max(0, Math.min(1, pop.life / (pop.maxLife || 0.9)));
    c.font = `900 ${pop.size || 12}px Bungee, Nunito, sans-serif`;
    c.textAlign = 'center';
    c.textBaseline = 'middle';
    c.strokeStyle = '#fffaf0';
    c.lineWidth = 4;
    c.strokeText(pop.text, pop.x, pop.y);
    c.fillStyle = pop.color || '#b45309';
    c.fillText(pop.text, pop.x, pop.y);
    c.restore();
  }

  if (typeof opts.drawVaultVfx === 'function') {
    opts.drawVaultVfx(c, 'plinko', run);
  }
  if (typeof opts.drawVaultCelebration === 'function') {
    opts.drawVaultCelebration(c, run, PLINKO_W, PLINKO_H);
  }
  c.restore();
}
