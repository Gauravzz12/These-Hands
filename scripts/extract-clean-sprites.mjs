import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import sharp from 'sharp';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const ROOT = path.resolve(__dirname, '..');
const POSES_DIR = path.join(ROOT, 'public', 'enemy-sprites-v2', 'poses');
const THUMBS_DIR = path.join(ROOT, 'public', 'enemy-sprites-v2', 'thumbs');

const BRAIN_DIR = 'C:/Users/gaura/.gemini/antigravity/brain/062f02a6-a21e-4588-a6d9-2d16e6574ee9';
const UPLOADED_DIR = path.join(BRAIN_DIR, '.user_uploaded');
const SCRATCH_DIR = path.join(BRAIN_DIR, 'scratch');

const SHEET_1 = path.join(UPLOADED_DIR, 'media_1797162748552_b800124a.webp');
const SHEET_2 = path.join(UPLOADED_DIR, 'media_1797162748560_5c73377d.webp');
const SHEET_3 = path.join(UPLOADED_DIR, 'media_1797162748568_661c70ec.webp');
const WHALE_SP_POSE_RAW = path.join(BRAIN_DIR, 'colossal_blue_whale_abyssal_pressure_charge_v3_1797164134901.jpg');
const WHALE_SP_FOLLOW_RAW = path.join(BRAIN_DIR, 'colossal_blue_whale_abyssal_pressure_blast_v2_1797164192335.jpg');
const OVERLORD_SP_POSE_HD = path.join(BRAIN_DIR, 'factory_overlord_sppose_hd_1797182072395.jpg');
const OVERLORD_SPECIAL_RAW = path.join(BRAIN_DIR, 'factory_overlord_furnace_eruption_blast_1797164079785.jpg');

const HD_2X2_SHEETS = {
  '46-bubble-crab': path.join(BRAIN_DIR, 'bubble_crab_hd_remaster_1797166653305.jpg'),
  '47-sailor-squid': path.join(BRAIN_DIR, 'sailor_squid_hd_remaster_1797166653264.jpg'),
  '48-hammerhead-brawler': path.join(BRAIN_DIR, 'hammerhead_brawler_hd_sheet_1797181974731.jpg'),
  '49-angler-horror': path.join(BRAIN_DIR, 'angler_horror_hd_remaster_1797181969916.jpg'),
  '50-colossal-blue-whale': path.join(BRAIN_DIR, 'colossal_blue_whale_hd_remaster_1797181972406.jpg'),
  '51-rusty-bot': path.join(BRAIN_DIR, 'rusty_bot_hd_remaster_1797181974626.jpg'),
  '52-welder-drone': path.join(BRAIN_DIR, 'welder_drone_hd_remaster_1797182063781.jpg'),
  '53-crusher-mech': path.join(BRAIN_DIR, 'crusher_mech_hd_remaster_1797182047390.jpg'),
  '54-sawblade-sentinel': path.join(BRAIN_DIR, 'sawblade_sentinel_hd_remaster_1797182035833.jpg'),
  '55-factory-overlord': path.join(BRAIN_DIR, 'factory_overlord_hd_sheet_1797182033871.jpg'),
};

function lumaAt(buf, i) {
  return 0.299 * buf[i] + 0.587 * buf[i + 1] + 0.114 * buf[i + 2];
}

function isExteriorBg(r, g, b) {
  const mn = Math.min(r, g, b);
  const mx = Math.max(r, g, b);
  return mn >= 224 && (mx - mn) <= 26;
}

function isStrictInteriorWhite(r, g, b) {
  const mn = Math.min(r, g, b);
  const mx = Math.max(r, g, b);
  return mn >= 245 && (mx - mn) <= 12;
}

/**
 * Pad cell by 2px white, clear exterior background via 4-connected BFS,
 * punch out outline-enclosed pure-white background gaps (area >= 24px and
 * >= 65% dark-outline border), apply 1px anti-halo defringe, and tight-trim.
 */
async function cleanCellBuffer(rawRgba, width, height, opts = {}) {
  const pad = 2;
  const pw = width + pad * 2;
  const ph = height + pad * 2;
  const buf = new Uint8Array(pw * ph * 4);
  buf.fill(255);

  for (let y = 0; y < height; y++) {
    for (let x = 0; x < width; x++) {
      const si = (y * width + x) * 4;
      const di = ((y + pad) * pw + (x + pad)) * 4;
      buf[di] = rawRgba[si];
      buf[di + 1] = rawRgba[si + 1];
      buf[di + 2] = rawRgba[si + 2];
      buf[di + 3] = rawRgba[si + 3];
    }
  }

  // Optional: strip small disconnected neighbor wisps touching crop edge
  if (opts.stripEdgeBleed) {
    const visitedEdge = new Uint8Array(pw * ph);
    const qx = new Int32Array(pw * ph);
    for (let y = 0; y < ph; y++) {
      for (let x = 0; x < pw; x++) {
        const idx = y * pw + x;
        if (visitedEdge[idx]) continue;
        const p = idx * 4;
        if (isExteriorBg(buf[p], buf[p + 1], buf[p + 2])) continue;
        let head = 0;
        let tail = 0;
        qx[tail++] = idx;
        visitedEdge[idx] = 1;
        let touchesTargetEdge = false;
        while (head < tail) {
          const cur = qx[head++];
          const cx = cur % pw;
          const cy = (cur / pw) | 0;
          if (opts.stripEdgeBleed === 'right' && cx >= pw - pad - 2) touchesTargetEdge = true;
          if (opts.stripEdgeBleed === 'top' && cy <= pad + 3) touchesTargetEdge = true;
          const nbs = [
            cx > 0 ? cur - 1 : -1,
            cx < pw - 1 ? cur + 1 : -1,
            cy > 0 ? cur - pw : -1,
            cy < ph - 1 ? cur + pw : -1,
          ];
          for (const nb of nbs) {
            if (nb < 0 || visitedEdge[nb]) continue;
            const np = nb * 4;
            if (!isExteriorBg(buf[np], buf[np + 1], buf[np + 2])) {
              visitedEdge[nb] = 1;
              qx[tail++] = nb;
            }
          }
        }
        if (touchesTargetEdge && tail < (opts.maxBleedArea || 2200)) {
          for (let k = 0; k < tail; k++) {
            const p0 = qx[k] * 4;
            buf[p0] = 255;
            buf[p0 + 1] = 255;
            buf[p0 + 2] = 255;
          }
        }
      }
    }
  }

  const cleared = new Uint8Array(pw * ph);
  const queue = new Int32Array(pw * ph);
  let qHead = 0;
  let qTail = 0;

  // Seed BFS from outer border
  for (let x = 0; x < pw; x++) {
    const top = x;
    const bot = (ph - 1) * pw + x;
    if (!cleared[top]) { cleared[top] = 1; queue[qTail++] = top; }
    if (!cleared[bot]) { cleared[bot] = 1; queue[qTail++] = bot; }
  }
  for (let y = 1; y < ph - 1; y++) {
    const left = y * pw;
    const right = y * pw + (pw - 1);
    if (!cleared[left]) { cleared[left] = 1; queue[qTail++] = left; }
    if (!cleared[right]) { cleared[right] = 1; queue[qTail++] = right; }
  }

  while (qHead < qTail) {
    const cur = queue[qHead++];
    const cx = cur % pw;
    const cy = (cur / pw) | 0;
    const nbs = [
      cx > 0 ? cur - 1 : -1,
      cx < pw - 1 ? cur + 1 : -1,
      cy > 0 ? cur - pw : -1,
      cy < ph - 1 ? cur + pw : -1,
    ];
    for (const nb of nbs) {
      if (nb < 0 || cleared[nb]) continue;
      const p = nb * 4;
      if (buf[p + 3] < 20 || isExteriorBg(buf[p], buf[p + 1], buf[p + 2])) {
        cleared[nb] = 1;
        queue[qTail++] = nb;
      }
    }
  }

  // Interior outline-enclosed pure-white gap cleanup:
  // Inspect a 3px ring around each pure-white interior component (ignoring 1-2px
  // anti-aliased grey transitions) so true background holes bordered by dark
  // outlines (or dark outlines + neutral smoke) are cleared while white/bright
  // highlights inside glass helmets, eyes, foam, or armor stay 100% intact.
  const seenInt = new Uint8Array(pw * ph);
  const comp = new Int32Array(pw * ph);
  const ringVisited = new Uint8Array(pw * ph);
  for (let i = 0; i < pw * ph; i++) {
    if (cleared[i] || seenInt[i]) continue;
    const p0 = i * 4;
    if (!isStrictInteriorWhite(buf[p0], buf[p0 + 1], buf[p0 + 2])) continue;
    let ch = 0;
    let ct = 0;
    comp[ct++] = i;
    seenInt[i] = 1;
    while (ch < ct) {
      const cur = comp[ch++];
      const cx = cur % pw;
      const cy = (cur / pw) | 0;
      const nbs = [
        cx > 0 ? cur - 1 : -1,
        cx < pw - 1 ? cur + 1 : -1,
        cy > 0 ? cur - pw : -1,
        cy < ph - 1 ? cur + pw : -1,
      ];
      for (const nb of nbs) {
        if (nb < 0 || cleared[nb] || seenInt[nb]) continue;
        const np = nb * 4;
        if (isStrictInteriorWhite(buf[np], buf[np + 1], buf[np + 2])) {
          seenInt[nb] = 1;
          comp[ct++] = nb;
        }
      }
    }
    if (ct < 28) continue;

    // Sample 3px neighborhood around component perimeter
    let ringDark = 0;
    let ringSmoke = 0;
    let ringColorOrBright = 0;
    const ringList = [];
    for (let k = 0; k < ct; k++) {
      const cur = comp[k];
      const cx = cur % pw;
      const cy = (cur / pw) | 0;
      for (let dy = -3; dy <= 3; dy++) {
        const ny = cy + dy;
        if (ny < 0 || ny >= ph) continue;
        for (let dx = -3; dx <= 3; dx++) {
          const nx = cx + dx;
          if (nx < 0 || nx >= pw) continue;
          const nIdx = ny * pw + nx;
          if (cleared[nIdx] || ringVisited[nIdx]) continue;
          const np = nIdx * 4;
          if (isStrictInteriorWhite(buf[np], buf[np + 1], buf[np + 2])) continue;
          ringVisited[nIdx] = 1;
          ringList.push(nIdx);
          const lum = lumaAt(buf, np);
          const sat = Math.max(buf[np], buf[np + 1], buf[np + 2]) - Math.min(buf[np], buf[np + 1], buf[np + 2]);
          if (lum < 115) ringDark++;
          else if (sat <= 24 && lum < 210) ringSmoke++;
          else if (lum >= 115 && !isExteriorBg(buf[np], buf[np + 1], buf[np + 2])) ringColorOrBright++;
        }
      }
    }
    for (const rIdx of ringList) ringVisited[rIdx] = 0;

    const ringTotal = ringDark + ringSmoke + ringColorOrBright;
    const darkFrac = ringTotal > 0 ? ringDark / ringTotal : 0;
    const darkPlusSmokeFrac = ringTotal > 0 ? (ringDark + ringSmoke) / ringTotal : 0;
    const isOutlineHole = darkFrac >= 0.58;
    const isSmokeArmPocket = ct >= 150 && darkFrac >= 0.30 && darkPlusSmokeFrac >= 0.78 && (ringColorOrBright / (ringTotal || 1)) <= 0.22;
    if (isOutlineHole || isSmokeArmPocket) {
      for (let k = 0; k < ct; k++) cleared[comp[k]] = 1;
    }
  }

  for (let i = 0; i < pw * ph; i++) {
    if (cleared[i]) {
      const p = i * 4;
      buf[p] = 0;
      buf[p + 1] = 0;
      buf[p + 2] = 0;
      buf[p + 3] = 0;
    }
  }

  // 1px anti-halo defringe on pixels 8-adjacent to cleared transparent pixels
  for (let y = 1; y < ph - 1; y++) {
    for (let x = 1; x < pw - 1; x++) {
      const idx = y * pw + x;
      if (cleared[idx]) continue;
      let touchesBg = false;
      for (let dy = -1; dy <= 1 && !touchesBg; dy++) {
        for (let dx = -1; dx <= 1; dx++) {
          if (dx === 0 && dy === 0) continue;
          if (cleared[(y + dy) * pw + (x + dx)]) { touchesBg = true; break; }
        }
      }
      if (!touchesBg) continue;
      const p = idx * 4;
      const r = buf[p];
      const g = buf[p + 1];
      const b = buf[p + 2];
      const sat = Math.max(r, g, b) - Math.min(r, g, b);
      const lum = lumaAt(buf, p);
      if (sat <= 26 && lum >= 198) {
        const aFrac = Math.max(0, Math.min(1, (248 - lum) / 52));
        const a = Math.round(255 * aFrac);
        if (a <= 8) {
          buf[p] = 0; buf[p + 1] = 0; buf[p + 2] = 0; buf[p + 3] = 0;
        } else {
          // Un-premultiply white background matte
          const inv = 255 / a;
          buf[p] = Math.max(0, Math.min(255, Math.round((r - (255 - a)) * inv)));
          buf[p + 1] = Math.max(0, Math.min(255, Math.round((g - (255 - a)) * inv)));
          buf[p + 2] = Math.max(0, Math.min(255, Math.round((b - (255 - a)) * inv)));
          buf[p + 3] = a;
        }
      }
    }
  }

  // Tight-trim + 2px transparent padding
  let minX = pw;
  let minY = ph;
  let maxX = -1;
  let maxY = -1;
  for (let y = 0; y < ph; y++) {
    for (let x = 0; x < pw; x++) {
      if (buf[(y * pw + x) * 4 + 3] > 8) {
        if (x < minX) minX = x;
        if (y < minY) minY = y;
        if (x > maxX) maxX = x;
        if (y > maxY) maxY = y;
      }
    }
  }
  if (maxX < minX || maxY < minY) {
    throw new Error('Empty sprite after cleaning');
  }

  const cropW = maxX - minX + 1;
  const cropH = maxY - minY + 1;
  let img = sharp(Buffer.from(buf), { raw: { width: pw, height: ph, channels: 4 } })
    .extract({ left: minX, top: minY, width: cropW, height: cropH })
    .extend({ top: 2, bottom: 2, left: 2, right: 2, background: { r: 0, g: 0, b: 0, alpha: 0 } });

  if (opts.targetHeight) {
    img = img.resize({ height: opts.targetHeight, kernel: sharp.kernel.lanczos3 });
  } else if (opts.scaleFactor && opts.scaleFactor !== 1) {
    const outW = Math.round((cropW + 4) * opts.scaleFactor);
    const outH = Math.round((cropH + 4) * opts.scaleFactor);
    img = img.resize({ width: outW, height: outH, fit: 'fill', kernel: sharp.kernel.lanczos3 });
  } else if (opts.maxDim) {
    const outW = cropW + 4;
    const outH = cropH + 4;
    if (outW > opts.maxDim || outH > opts.maxDim) {
      img = img.resize({ width: opts.maxDim, height: opts.maxDim, fit: 'inside', kernel: sharp.kernel.lanczos3 });
    }
  }

  if (opts.sharpen) {
    img = img.sharpen({ sigma: 0.85, m1: 0.4, m2: 1.4 });
  }

  const { data: outData, info: outInfo } = await img.ensureAlpha().raw().toBuffer({ resolveWithObject: true });
  return { data: outData, width: outInfo.width, height: outInfo.height };
}

function detectColBands(data, sheetW, y0, y1, xStart = 0, xEnd = sheetW - 1) {
  const cols = [];
  let inC = false;
  let c0 = xStart;
  for (let x = xStart; x <= xEnd; x++) {
    let n = 0;
    for (let y = y0; y <= y1; y++) {
      const i = (y * sheetW + x) * 4;
      if (!isExteriorBg(data[i], data[i + 1], data[i + 2])) n++;
    }
    if (n > 1 && !inC) {
      inC = true;
      c0 = x;
    } else if ((n <= 1 || x === xEnd) && inC) {
      if (x - c0 > 20) cols.push([Math.max(xStart, c0 - 2), Math.min(xEnd, x + 2)]);
      inC = false;
    }
  }
  return cols;
}

async function extractRect(sheetBuf, sheetW, x0, y0, x1, y1, opts = {}) {
  const w = x1 - x0 + 1;
  const h = y1 - y0 + 1;
  const sub = new Uint8Array(w * h * 4);
  for (let y = 0; y < h; y++) {
    for (let x = 0; x < w; x++) {
      const si = ((y0 + y) * sheetW + (x0 + x)) * 4;
      const di = (y * w + x) * 4;
      sub[di] = sheetBuf[si];
      sub[di + 1] = sheetBuf[si + 1];
      sub[di + 2] = sheetBuf[si + 2];
      sub[di + 3] = sheetBuf[si + 3];
    }
  }
  return cleanCellBuffer(sub, w, h, opts);
}

function findCleanestRow(data, W, yMin, yMax) {
  let bestY = Math.floor((yMin + yMax) / 2);
  let bestCount = Infinity;
  for (let y = yMin; y <= yMax; y++) {
    let n = 0;
    for (let x = 0; x < W; x++) {
      const i = (y * W + x) * 4;
      if (!isExteriorBg(data[i], data[i + 1], data[i + 2])) n++;
    }
    if (n < bestCount) {
      bestCount = n;
      bestY = y;
    }
  }
  return bestY;
}

function findCleanestCol(data, W, y0, y1, xMin, xMax) {
  let bestX = Math.floor((xMin + xMax) / 2);
  let bestCount = Infinity;
  for (let x = xMin; x <= xMax; x++) {
    let n = 0;
    for (let y = y0; y <= y1; y++) {
      const i = (y * W + x) * 4;
      if (!isExteriorBg(data[i], data[i + 1], data[i + 2])) n++;
    }
    if (n < bestCount) {
      bestCount = n;
      bestX = x;
    }
  }
  return bestX;
}

async function extractHd2x2Sheet(filePath, id) {
  const { data, info } = await sharp(filePath).ensureAlpha().raw().toBuffer({ resolveWithObject: true });
  const W = info.width;
  const H = info.height;
  const midY = findCleanestRow(data, W, Math.floor(H * 0.42), Math.floor(H * 0.58));
  const midXTop = findCleanestCol(data, W, 0, midY, Math.floor(W * 0.42), Math.floor(W * 0.58));
  const midXBot = findCleanestCol(data, W, midY, H - 1, Math.floor(W * 0.42), Math.floor(W * 0.58));

  const quadrants = [
    { pose: 'idle', x0: 0, y0: 0, x1: midXTop, y1: midY },
    { pose: 'dizzy', x0: midXTop, y0: 0, x1: W - 1, y1: midY },
    { pose: 'attack1', x0: 0, y0: midY, x1: midXBot, y1: H - 1 },
    { pose: 'attack', x0: midXBot, y0: midY, x1: W - 1, y1: H - 1 },
  ];

  const entry = { id, poses: {} };
  for (const q of quadrants) {
    const cleaned = await extractRect(data, W, q.x0, q.y0, q.x1, q.y1);
    entry.poses[q.pose] = await writePoseWebp(id, q.pose, cleaned);
    if (q.pose === 'idle') entry.thumb = await writeThumbWebp(id, cleaned);
  }
  return entry;
}

async function writePoseWebp(id, poseName, cleaned) {
  const filename = `${id}-${poseName}.webp`;
  const outPath = path.join(POSES_DIR, filename);
  await sharp(cleaned.data, { raw: { width: cleaned.width, height: cleaned.height, channels: 4 } })
    .webp({ quality: 94, alphaQuality: 100 })
    .toFile(outPath);
  return { filename, src: `/enemy-sprites-v2/poses/${filename}`, w: cleaned.width, h: cleaned.height };
}

async function writeThumbWebp(id, cleanedIdle) {
  const filename = `${id}-thumb.webp`;
  const outPath = path.join(THUMBS_DIR, filename);
  await sharp(cleanedIdle.data, { raw: { width: cleanedIdle.width, height: cleanedIdle.height, channels: 4 } })
    .resize({ width: 232, height: 232, fit: 'contain', background: { r: 0, g: 0, b: 0, alpha: 0 } })
    .extend({ top: 12, bottom: 12, left: 12, right: 12, background: { r: 0, g: 0, b: 0, alpha: 0 } })
    .webp({ quality: 90, alphaQuality: 100 })
    .toFile(outPath);
  return `/enemy-sprites-v2/thumbs/${filename}`;
}

async function main() {
  fs.mkdirSync(SCRATCH_DIR, { recursive: true });
  const results = [];

  // 1. Sheet 1: Deep Sea (idx 45..49)
  const s1 = await sharp(SHEET_1).ensureAlpha().raw().toBuffer({ resolveWithObject: true });
  const s1Rows = [
    { id: '46-bubble-crab', y0: 12, y1: 204 },
    { id: '47-sailor-squid', y0: 208, y1: 413 },
    { id: '48-hammerhead-brawler', y0: 414, y1: 618 },
    { id: '49-angler-horror', y0: 622, y1: 818 },
    { id: '50-colossal-blue-whale', y0: 824, y1: 1023 },
  ];
  const poseOrder4 = ['idle', 'dizzy', 'attack1', 'attack'];

  for (const row of s1Rows) {
    if (HD_2X2_SHEETS[row.id]) {
      results.push(await extractHd2x2Sheet(HD_2X2_SHEETS[row.id], row.id));
      continue;
    }
    const cols = detectColBands(s1.data, s1.info.width, row.y0, row.y1);
    if (cols.length !== 4) throw new Error(`Expected 4 cols for ${row.id}, got ${cols.length}`);
    const entry = { id: row.id, poses: {} };
    for (let c = 0; c < 4; c++) {
      const cleaned = await extractRect(s1.data, s1.info.width, cols[c][0], row.y0, cols[c][1], row.y1, {
        scaleFactor: 2.5,
        sharpen: true,
      });
      entry.poses[poseOrder4[c]] = await writePoseWebp(row.id, poseOrder4[c], cleaned);
      if (c === 0) entry.thumb = await writeThumbWebp(row.id, cleaned);
    }
    results.push(entry);
  }

  // 2. Sheet 3: Mech Factory 51..54
  const s3 = await sharp(SHEET_3).ensureAlpha().raw().toBuffer({ resolveWithObject: true });
  const s3SimpleRows = [
    { id: '51-rusty-bot', y0: 12, y1: 208 },
    { id: '52-welder-drone', y0: 212, y1: 406 },
  ];
  for (const row of s3SimpleRows) {
    if (HD_2X2_SHEETS[row.id]) {
      results.push(await extractHd2x2Sheet(HD_2X2_SHEETS[row.id], row.id));
      continue;
    }
    const cols = detectColBands(s3.data, s3.info.width, row.y0, row.y1);
    if (cols.length !== 4) throw new Error(`Expected 4 cols for ${row.id}, got ${cols.length}`);
    const entry = { id: row.id, poses: {} };
    for (let c = 0; c < 4; c++) {
      const cleaned = await extractRect(s3.data, s3.info.width, cols[c][0], row.y0, cols[c][1], row.y1, {
        scaleFactor: 2.5,
        sharpen: true,
      });
      entry.poses[poseOrder4[c]] = await writePoseWebp(row.id, poseOrder4[c], cleaned);
      if (c === 0) entry.thumb = await writeThumbWebp(row.id, cleaned);
    }
    results.push(entry);
  }

  // Row 2: 53-crusher-mech
  if (HD_2X2_SHEETS['53-crusher-mech']) {
    results.push(await extractHd2x2Sheet(HD_2X2_SHEETS['53-crusher-mech'], '53-crusher-mech'));
  } else {
    const crusherSpec = [
      { pose: 'idle', x0: 0, x1: 225, y0: 406, y1: 625 },
      { pose: 'dizzy', x0: 226, x1: 415, y0: 406, y1: 625 },
      { pose: 'attack1', x0: 416, x1: 622, y0: 406, y1: 625 },
      { pose: 'attack', x0: 624, x1: 868, y0: 406, y1: 625 },
    ];
    const crusherEntry = { id: '53-crusher-mech', poses: {} };
    for (const sp of crusherSpec) {
      const cleaned = await extractRect(s3.data, s3.info.width, sp.x0, sp.y0, sp.x1, sp.y1, {
        scaleFactor: 2.5,
        sharpen: true,
      });
      crusherEntry.poses[sp.pose] = await writePoseWebp('53-crusher-mech', sp.pose, cleaned);
      if (sp.pose === 'idle') crusherEntry.thumb = await writeThumbWebp('53-crusher-mech', cleaned);
    }
    results.push(crusherEntry);
  }

  // Row 3: 54-sawblade-sentinel (col 1 dizzy starts at y=612 to keep dizzy stars)
  if (HD_2X2_SHEETS['54-sawblade-sentinel']) {
    results.push(await extractHd2x2Sheet(HD_2X2_SHEETS['54-sawblade-sentinel'], '54-sawblade-sentinel'));
  } else {
    const sawSpec = [
      { pose: 'idle', x0: 0, x1: 225, y0: 626, y1: 814 },
      { pose: 'dizzy', x0: 226, x1: 400, y0: 612, y1: 814 },
      { pose: 'attack1', x0: 401, x1: 625, y0: 626, y1: 814 },
      { pose: 'attack', x0: 626, x1: 902, y0: 626, y1: 814, stripEdgeBleed: 'top', maxBleedArea: 500 },
    ];
    const sawEntry = { id: '54-sawblade-sentinel', poses: {} };
    for (const sp of sawSpec) {
      const cleaned = await extractRect(s3.data, s3.info.width, sp.x0, sp.y0, sp.x1, sp.y1, {
        stripEdgeBleed: sp.stripEdgeBleed,
        maxBleedArea: sp.maxBleedArea,
        scaleFactor: 2.5,
        sharpen: true,
      });
      sawEntry.poses[sp.pose] = await writePoseWebp('54-sawblade-sentinel', sp.pose, cleaned);
      if (sp.pose === 'idle') sawEntry.thumb = await writeThumbWebp('54-sawblade-sentinel', cleaned);
    }
    results.push(sawEntry);
  }

  // 3. Sheet 2: 55-factory-overlord base + HD spPose
  let overlordEntry;
  if (HD_2X2_SHEETS['55-factory-overlord']) {
    overlordEntry = await extractHd2x2Sheet(HD_2X2_SHEETS['55-factory-overlord'], '55-factory-overlord');
  } else {
    const s2 = await sharp(SHEET_2).ensureAlpha().raw().toBuffer({ resolveWithObject: true });
    const overlordSpec = [
      { pose: 'idle', x0: 0, x1: 171 },
      { pose: 'dizzy', x0: 171, x1: 338 },
      { pose: 'attack1', x0: 338, x1: 513 },
      { pose: 'attack', x0: 513, x1: 685 },
      { pose: 'spPose', x0: 685, x1: 847, stripEdgeBleed: 'right', maxBleedArea: 1500 },
    ];
    overlordEntry = { id: '55-factory-overlord', poses: {} };
    for (const sp of overlordSpec) {
      const cleaned = await extractRect(s2.data, s2.info.width, sp.x0, 0, sp.x1, s2.info.height - 1, {
        stripEdgeBleed: sp.stripEdgeBleed,
        maxBleedArea: sp.maxBleedArea,
        scaleFactor: 2.5,
        sharpen: true,
      });
      overlordEntry.poses[sp.pose] = await writePoseWebp('55-factory-overlord', sp.pose, cleaned);
      if (sp.pose === 'idle') overlordEntry.thumb = await writeThumbWebp('55-factory-overlord', cleaned);
    }
  }

  // 4. Generated Specials: Whale spPose & spFollow sized proportionally to idle.h
  const whaleEntry = results.find((r) => r.id === '50-colossal-blue-whale');
  const whaleRawH = whaleEntry.poses.idle.h;
  const whalePoseRaw = await sharp(WHALE_SP_POSE_RAW).ensureAlpha().raw().toBuffer({ resolveWithObject: true });
  const whalePoseClean = await cleanCellBuffer(whalePoseRaw.data, whalePoseRaw.info.width, whalePoseRaw.info.height, { targetHeight: Math.round(whaleRawH * 1.12) });
  const whaleFollowRaw = await sharp(WHALE_SP_FOLLOW_RAW).ensureAlpha().raw().toBuffer({ resolveWithObject: true });
  const whaleFollowClean = await cleanCellBuffer(whaleFollowRaw.data, whaleFollowRaw.info.width, whaleFollowRaw.info.height, { targetHeight: Math.round(whaleRawH * 1.26) });
  whaleEntry.poses.spPose = await writePoseWebp('50-colossal-blue-whale', 'spPose', whalePoseClean);
  whaleEntry.poses.spFollow = await writePoseWebp('50-colossal-blue-whale', 'spFollow', whaleFollowClean);

  // Remove old atkFollow if it exists
  const oldWhaleFollow = path.join(POSES_DIR, '50-colossal-blue-whale-atkFollow.webp');
  if (fs.existsSync(oldWhaleFollow)) fs.unlinkSync(oldWhaleFollow);

  // 5. Generated Specials: Overlord spPose (HD solo) & spFollow sized proportionally to idle.h
  const overlordRawH = overlordEntry.poses.idle.h;
  const overlordPoseRaw = await sharp(OVERLORD_SP_POSE_HD).ensureAlpha().raw().toBuffer({ resolveWithObject: true });
  const overlordPoseClean = await cleanCellBuffer(overlordPoseRaw.data, overlordPoseRaw.info.width, overlordPoseRaw.info.height, { targetHeight: Math.round(overlordRawH * 1.12) });
  overlordEntry.poses.spPose = await writePoseWebp('55-factory-overlord', 'spPose', overlordPoseClean);
  const overlordRaw = await sharp(OVERLORD_SPECIAL_RAW).ensureAlpha().raw().toBuffer({ resolveWithObject: true });
  const overlordClean = await cleanCellBuffer(overlordRaw.data, overlordRaw.info.width, overlordRaw.info.height, { targetHeight: Math.round(overlordRawH * 1.24) });
  overlordEntry.poses.spFollow = await writePoseWebp('55-factory-overlord', 'spFollow', overlordClean);

  results.push(overlordEntry);

  // Build dark-navy QA contact sheet across all 43 poses (220x220 cells)
  const allCells = [];
  for (const r of results) {
    for (const [pose, meta] of Object.entries(r.poses)) {
      allCells.push({ id: r.id, pose, file: path.join(POSES_DIR, meta.filename) });
    }
  }
  const colsPerRow = 6;
  const cellSize = 220;
  const rowsCount = Math.ceil(allCells.length / colsPerRow);
  const sheetW = colsPerRow * cellSize;
  const sheetH = rowsCount * cellSize;
  const composites = [];
  for (let i = 0; i < allCells.length; i++) {
    const col = i % colsPerRow;
    const row = Math.floor(i / colsPerRow);
    const buf = await sharp(allCells[i].file)
      .resize({ width: cellSize - 16, height: cellSize - 16, fit: 'contain', background: { r: 0, g: 0, b: 0, alpha: 0 } })
      .toBuffer();
    composites.push({ input: buf, left: col * cellSize + 8, top: row * cellSize + 8 });
  }
  await sharp({
    create: { width: sheetW, height: sheetH, channels: 4, background: { r: 20, g: 27, b: 45, alpha: 1 } },
  })
    .composite(composites)
    .png()
    .toFile(path.join(SCRATCH_DIR, 'qa-sprites-sheet-hd.png'));

  // Individual dark-bg QA previews for the 3 new specials
  await sharp({
    create: { width: 540, height: 540, channels: 4, background: { r: 20, g: 27, b: 45, alpha: 1 } },
  })
    .composite([{ input: await sharp(path.join(POSES_DIR, '50-colossal-blue-whale-spPose.webp')).resize({ width: 500, height: 500, fit: 'contain', background: { r: 0, g: 0, b: 0, alpha: 0 } }).toBuffer(), gravity: 'centre' }])
    .png()
    .toFile(path.join(SCRATCH_DIR, 'qa-whale-sppose.png'));

  await sharp({
    create: { width: 540, height: 540, channels: 4, background: { r: 20, g: 27, b: 45, alpha: 1 } },
  })
    .composite([{ input: await sharp(path.join(POSES_DIR, '50-colossal-blue-whale-spFollow.webp')).resize({ width: 500, height: 500, fit: 'contain', background: { r: 0, g: 0, b: 0, alpha: 0 } }).toBuffer(), gravity: 'centre' }])
    .png()
    .toFile(path.join(SCRATCH_DIR, 'qa-whale-spfollow.png'));

  await sharp({
    create: { width: 540, height: 540, channels: 4, background: { r: 20, g: 27, b: 45, alpha: 1 } },
  })
    .composite([{ input: await sharp(path.join(POSES_DIR, '55-factory-overlord-spFollow.webp')).resize({ width: 500, height: 500, fit: 'contain', background: { r: 0, g: 0, b: 0, alpha: 0 } }).toBuffer(), gravity: 'centre' }])
    .png()
    .toFile(path.join(SCRATCH_DIR, 'qa-overlord-sp.png'));

  console.log(JSON.stringify(results, null, 2));
}

main().catch((err) => {
  console.error(err);
  process.exit(1);
});
