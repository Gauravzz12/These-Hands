// Crisp 64x64 arcade-illustrated SVG icon & symbol generator for Idle Slapper.
// Replaces low-res 6x12 / 12x12 pixel maps for skills, abilities, belts,
// combat signatures, achievement ladders, attribute stats, and quest/finisher badges.

const INK = '#2b1c10';
const ICON_CACHE = Object.create(null);

function svgWrap(inner, viewBox = '0 0 64 64') {
  return (
    `<svg xmlns="http://www.w3.org/2000/svg" viewBox="${viewBox}" width="64" height="64">` +
    inner +
    '</svg>'
  );
}

function toDataUri(svg) {
  return 'data:image/svg+xml;charset=utf-8,' + encodeURIComponent(svg);
}

function badgeBg(id, cTop, cBot, rim = '#ffd770') {
  return (
    `<defs>` +
      `<linearGradient id="bg_${id}" x1="0" y1="0" x2="0" y2="1">` +
        `<stop offset="0%" stop-color="${cTop}"/>` +
        `<stop offset="100%" stop-color="${cBot}"/>` +
      `</linearGradient>` +
    `</defs>` +
    `<circle cx="32" cy="32" r="29" fill="url(#bg_${id})" stroke="${INK}" stroke-width="3.2"/>` +
    `<circle cx="32" cy="32" r="25" fill="none" stroke="${rim}" stroke-width="1.4" opacity="0.5"/>` +
    `<path d="M13 21a22 22 0 0 1 38 0" fill="none" stroke="#ffffff" stroke-width="2.4" stroke-linecap="round" opacity="0.28"/>`
  );
}

function drawPalm(fill = '#ffbe7d', shade = '#e28844', cuff = '#3b5998', tx = 0, ty = 0, scale = 1, rot = 0) {
  return (
    `<g transform="translate(${tx},${ty}) rotate(${rot} 32 32) scale(${scale})">` +
      `<path d="M23 43v-7c0-3 2-5 4-5h11c2 0 4 2 4 5v7z" fill="${cuff}" stroke="${INK}" stroke-width="2.4" stroke-linejoin="round"/>` +
      `<path d="M22 36l-4-11c-.8-2.2 1.8-4 3.5-2l3.5 5V17c0-2.5 3.6-2.5 3.6 0v8V14c0-2.5 3.8-2.5 3.8 0v11V15c0-2.4 3.6-2.4 3.6 0v11V19c0-2.2 3.5-2.2 3.5 0v13c0 5-3 9-8.5 9h-4c-2.5 0-4.2-1.8-5-5z" fill="${fill}" stroke="${INK}" stroke-width="2.4" stroke-linejoin="round" stroke-linecap="round"/>` +
      `<path d="M28 33c3 1.5 7.5 1.2 10-2" fill="none" stroke="${shade}" stroke-width="2" stroke-linecap="round"/>` +
    `</g>`
  );
}

function drawShield(topCol, botCol, emblem = '', rimCol = '#fff3c4') {
  return (
    `<path d="M32 10 51 17v14c0 12.5-8.2 21.5-19 25C21.2 52.5 13 43.5 13 31V17l19-7z" fill="${topCol}" stroke="${INK}" stroke-width="3" stroke-linejoin="round"/>` +
    `<path d="M32 14.2 46.5 19.6V31c0 9.6-6.2 16.8-14.5 20-8.3-3.2-14.5-10.4-14.5-20V19.6L32 14.2z" fill="${botCol}" stroke="${rimCol}" stroke-width="1.5" opacity="0.95"/>` +
    `<path d="M18 20l14-5v35c-7.5-3.2-14-10.2-14-19V20z" fill="#ffffff" opacity="0.16"/>` +
    emblem
  );
}

function drawBolt(fill = '#ffe44d', edge = '#ff9818', cx = 32, cy = 32, s = 1) {
  return (
    `<g transform="translate(${cx},${cy}) scale(${s}) translate(-32,-32)">` +
      `<path d="M36 9 18 34h12l-4 21 20-26H34l2-20z" fill="${fill}" stroke="${INK}" stroke-width="2.8" stroke-linejoin="round"/>` +
      `<path d="M34.5 14 23 31h9l-2 13 11.5-15H33l1.5-15z" fill="${edge}" opacity="0.35"/>` +
    `</g>`
  );
}

function drawStar(cx = 32, cy = 32, rOut = 18, rIn = 8, fill = '#ffd84d', pts = 4) {
  let d = '';
  for (let i = 0; i < pts * 2; i++) {
    const a = (Math.PI * i) / pts - Math.PI / 2;
    const r = i % 2 === 0 ? rOut : rIn;
    d += (i === 0 ? 'M' : 'L') + (cx + Math.cos(a) * r).toFixed(1) + ' ' + (cy + Math.sin(a) * r).toFixed(1) + ' ';
  }
  d += 'Z';
  return `<path d="${d}" fill="${fill}" stroke="${INK}" stroke-width="2.6" stroke-linejoin="round"/>`;
}

function drawBelt(col, stripeCol = '#ffd23e', stripes = 1) {
  let bars = '';
  if (stripes >= 1) bars += `<rect x="40" y="34" width="3.2" height="7" rx="0.8" fill="${stripeCol}"/>`;
  if (stripes >= 2) bars += `<rect x="44.8" y="34" width="3.2" height="7" rx="0.8" fill="${stripeCol}"/>`;
  return (
    `<path d="M12 27c6-4.5 34-4.5 40 0v8c-6-3-34-3-40 0v-8z" fill="${col}" stroke="${INK}" stroke-width="2.6" stroke-linejoin="round"/>` +
    `<path d="M27 32l-9 17 7 3 6-15z" fill="${col}" stroke="${INK}" stroke-width="2.4" stroke-linejoin="round"/>` +
    `<path d="M37 32l9 17-7 3-6-15z" fill="${col}" stroke="${INK}" stroke-width="2.4" stroke-linejoin="round"/>` +
    `<rect x="26" y="25" width="12" height="10" rx="3" fill="${col}" stroke="${INK}" stroke-width="2.6"/>` +
    `<path d="M16 27c8-2.5 24-2.5 32 0" fill="none" stroke="#ffffff" stroke-width="1.8" opacity="0.32" stroke-linecap="round"/>` +
    bars
  );
}

function drawCoinMini(cx = 32, cy = 32, r = 11) {
  return (
    `<circle cx="${cx}" cy="${cy}" r="${r}" fill="#ffd23e" stroke="${INK}" stroke-width="2.4"/>` +
    `<circle cx="${cx}" cy="${cy}" r="${(r * 0.68).toFixed(1)}" fill="#ffe77a" stroke="#c47f0a" stroke-width="1.2"/>` +
    `<path d="M${cx} ${cy - r * 0.42}v${(r * 0.84).toFixed(1)}" stroke="#b87106" stroke-width="2" stroke-linecap="round"/>`
  );
}

function drawHeart(fill = '#e63b3b', glow = '#ff9aa2') {
  return (
    `<path d="M32 51S13 39 13 24.5C13 18 18 13 24 13c3.5 0 6.5 1.8 8 4.4C33.5 14.8 36.5 13 40 13c6 0 11 5 11 11.5C51 39 32 51 32 51z" fill="${fill}" stroke="${INK}" stroke-width="2.8" stroke-linejoin="round"/>` +
    `<ellipse cx="22" cy="22" rx="4.2" ry="2.6" fill="${glow}" transform="rotate(-28 22 22)" opacity="0.75"/>`
  );
}

function drawFlame(outer = '#ef5a24', inner = '#ffd23e') {
  return (
    `<path d="M33 10c4 8 15 14 15 26a16 16 0 0 1-32 0c0-8 5-13 8-17 0 4 2 6 4 7-1-6 1-11 5-16z" fill="${outer}" stroke="${INK}" stroke-width="2.8" stroke-linejoin="round"/>` +
    `<path d="M33 24c2.8 4.5 7 8 7 14a7.5 7.5 0 0 1-15 0c0-4.5 3.5-8 8-14z" fill="${inner}" stroke="#c96b0c" stroke-width="1.4"/>`
  );
}

function drawCrown(fill = '#ffcf3f', gem = '#ef3b3b') {
  return (
    `<path d="M13 44 10 21l12 9 10-14 10 14 12-9-3 23z" fill="${fill}" stroke="${INK}" stroke-width="2.8" stroke-linejoin="round"/>` +
    `<rect x="13" y="43" width="38" height="7" rx="2.5" fill="#e69a12" stroke="${INK}" stroke-width="2.6"/>` +
    `<circle cx="32" cy="34" r="3.4" fill="${gem}" stroke="${INK}" stroke-width="1.6"/>` +
    `<circle cx="21" cy="36" r="2.4" fill="#39c2d8" stroke="${INK}" stroke-width="1.4"/>` +
    `<circle cx="43" cy="36" r="2.4" fill="#39c2d8" stroke="${INK}" stroke-width="1.4"/>`
  );
}

function drawBlade(cx = 32, cy = 32, rot = -35, col = '#dce7f2') {
  return (
    `<g transform="rotate(${rot} ${cx} ${cy})">` +
      `<path d="M${cx - 3.5} ${cy + 10}V${cy - 14}L${cx} ${cy - 22}L${cx + 3.5} ${cy - 14}V${cy + 10}z" fill="${col}" stroke="${INK}" stroke-width="2.2" stroke-linejoin="round"/>` +
      `<line x1="${cx}" y1="${cy - 16}" x2="${cx}" y2="${cy + 8}" stroke="#ffffff" stroke-width="1.3" opacity="0.7"/>` +
      `<rect x="${cx - 8}" y="${cy + 9}" width="16" height="4" rx="1.5" fill="#c98520" stroke="${INK}" stroke-width="2"/>` +
      `<rect x="${cx - 2.4}" y="${cy + 13}" width="4.8" height="8" rx="1.5" fill="#70421b" stroke="${INK}" stroke-width="2"/>` +
    `</g>`
  );
}

const SKILL_ART = {
  basic: () =>
    badgeBg('sk_basic', '#fff1c9', '#ecc06b') +
    `<path d="M12 22c4-5 12-8 20-8" fill="none" stroke="#ff9818" stroke-width="2.5" stroke-linecap="round" opacity="0.6"/>` +
    drawPalm('#ffbe7d', '#dc803c', '#3d5a80', 1, 2, 1.02),

  secondHand: () =>
    badgeBg('sk_second', '#e8f5ff', '#9cd1ff', '#ffffff') +
    drawPalm('#f6b275', '#d97b38', '#415a77', -8, 1, 0.78, -14) +
    drawPalm('#ffcf96', '#e08944', '#2b6cb0', 12, 3, 0.82, 14),

  twinMastery: () =>
    badgeBg('sk_twin', '#fff2b8', '#f0af2e', '#fffbe0') +
    drawPalm('#ffe17d', '#d18e12', '#7a3b14', -8, 2, 0.78, -14) +
    drawPalm('#fff0a8', '#d99a18', '#b04810', 12, 2, 0.82, 14) +
    drawStar(32, 17, 7, 3, '#ffffff', 4),

  strongerHands: () =>
    badgeBg('sk_strong', '#ffe1c2', '#e07a38') +
    `<path d="M19 37V24c0-3 2.5-5 5-5h17c3 0 5 2.5 5 5v10c0 5-4 9-9 9H25c-3.5 0-6-2.5-6-6z" fill="#f7a866" stroke="${INK}" stroke-width="2.8"/>` +
    `<path d="M23 19v9M30 19v9M37 19v9" stroke="${INK}" stroke-width="2.4" stroke-linecap="round"/>` +
    `<rect x="21" y="42" width="18" height="7" rx="2.5" fill="#7c4a21" stroke="${INK}" stroke-width="2.4"/>` +
    `<path d="M44 14l4-4M48 22h5M13 20l4 2" stroke="#ffd23e" stroke-width="2.6" stroke-linecap="round"/>`,

  staminaTraining: () =>
    badgeBg('sk_stam', '#ffe5e5', '#f08a8a') +
    drawHeart('#e63946', '#ffc2c7') +
    `<path d="M21 31h5l2.5-6 3.5 11 3-7h7" fill="none" stroke="#fff7f7" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round"/>`,

  quickReflexes: () =>
    badgeBg('sk_quick', '#e2fcff', '#62cbe6') +
    `<path d="M12 24h10M10 33h12M13 42h9" stroke="#ffffff" stroke-width="2.4" stroke-linecap="round" opacity="0.8"/>` +
    drawBolt('#ffe84d', '#ff9900', 34, 32, 0.96),

  deflect: () =>
    badgeBg('sk_def', '#e3eeff', '#6c9ee8') +
    drawShield('#4882e0', '#2b5cb8', `<path d="M23 30l6 6 12-12" fill="none" stroke="#ffffff" stroke-width="3.6" stroke-linecap="round" stroke-linejoin="round"/>`),

  parry: () =>
    badgeBg('sk_parry', '#e3eeff', '#6c9ee8') +
    drawShield('#4882e0', '#2b5cb8', `<path d="M23 31l18-9M23 22l18 9" stroke="#ffd84d" stroke-width="3" stroke-linecap="round"/>`),

  retaliation: () =>
    badgeBg('sk_retal', '#ffe3dc', '#df6644') +
    drawShield('#df4d36', '#a82c1c', drawBolt('#ffd84d', '#ffffff', 32, 32, 0.5)),

  thunderclap: () =>
    badgeBg('sk_thun', '#fff4cc', '#f29f24') +
    drawBolt('#ffe94d', '#ffffff', 32, 26, 0.8) +
    `<path d="M15 47h34M19 52l6-5 6 4 7-5 7 5" fill="none" stroke="${INK}" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round"/>`,

  criticalSlaps: () =>
    badgeBg('sk_crit', '#fff1d0', '#f59827') +
    drawStar(32, 32, 22, 7.5, '#ffda47', 4) +
    drawStar(32, 32, 11, 4, '#ffffff', 4),

  heavySlap: () =>
    badgeBg('sk_heavy', '#ffe0cc', '#df5226') +
    `<path d="M44 13 26 30" stroke="#ffb732" stroke-width="8" stroke-linecap="round" opacity="0.6"/>` +
    `<path d="M46 16 28 34" stroke="#ef6024" stroke-width="5" stroke-linecap="round"/>` +
    `<circle cx="25" cy="37" r="12" fill="#d93829" stroke="${INK}" stroke-width="2.8"/>` +
    `<circle cx="22" cy="34" r="5" fill="#ff9f43" opacity="0.8"/>` +
    `<path d="M12 49h28" stroke="${INK}" stroke-width="2.6" stroke-linecap="round"/>`,

  precisionInstinct: () =>
    badgeBg('sk_prec', '#ffe8e8', '#df5e5e') +
    `<circle cx="32" cy="32" r="19" fill="#ffffff" stroke="${INK}" stroke-width="2.6"/>` +
    `<circle cx="32" cy="32" r="13" fill="#e63946" stroke="${INK}" stroke-width="2"/>` +
    `<circle cx="32" cy="32" r="7" fill="#ffffff" stroke="${INK}" stroke-width="1.8"/>` +
    `<circle cx="32" cy="32" r="3" fill="#ffd23e"/>` +
    `<path d="M32 9v8M32 47v8M9 32h8M47 32h8" stroke="${INK}" stroke-width="2.5" stroke-linecap="round"/>`,

  comboMastery: () =>
    badgeBg('sk_combo', '#f3e8ff', '#9c6ae0') +
    `<circle cx="24" cy="32" r="11" fill="none" stroke="${INK}" stroke-width="6"/>` +
    `<circle cx="24" cy="32" r="11" fill="none" stroke="#b67df7" stroke-width="3.2"/>` +
    `<circle cx="40" cy="32" r="11" fill="none" stroke="${INK}" stroke-width="6"/>` +
    `<circle cx="40" cy="32" r="11" fill="none" stroke="#ffd23e" stroke-width="3.2"/>` +
    `<circle cx="32" cy="24" r="2.6" fill="#ffffff"/>`,

  dizzyPunisher: () =>
    badgeBg('sk_dizzy', '#fff4cc', '#e89923') +
    `<ellipse cx="32" cy="30" rx="18" ry="8" fill="none" stroke="${INK}" stroke-width="2.4" stroke-dasharray="5 3"/>` +
    drawStar(19, 25, 7, 3, '#ffd84d', 5) +
    drawStar(45, 25, 7, 3, '#ffd84d', 5) +
    drawStar(32, 41, 8.5, 3.5, '#ef5a24', 5),

  clutchSurge: () =>
    badgeBg('sk_clutch', '#ffe0e5', '#d9384a') +
    drawHeart('#d62839', '#ff9aa2') +
    `<path d="M32 42V22l-6 6M32 22l6 6" fill="none" stroke="#fff3b0" stroke-width="3.4" stroke-linecap="round" stroke-linejoin="round"/>`,

  coinMagnet: () =>
    badgeBg('sk_mag', '#fff0e6', '#e07a5f') +
    `<path d="M19 18v15a13 13 0 0 0 26 0V18h-7v15a6 6 0 0 1-12 0V18z" fill="#d63c30" stroke="${INK}" stroke-width="2.6" stroke-linejoin="round"/>` +
    `<rect x="19" y="16" width="7" height="6" fill="#e8eef4" stroke="${INK}" stroke-width="2.2"/>` +
    `<rect x="38" y="16" width="7" height="6" fill="#e8eef4" stroke="${INK}" stroke-width="2.2"/>` +
    drawCoinMini(32, 20, 7.5),

  bossHunter: () =>
    badgeBg('sk_bhunt', '#ffe2d9', '#d6453a') +
    drawBlade(32, 34, -40, '#e8eef5') +
    drawBlade(32, 34, 40, '#e8eef5') +
    `<g transform="translate(0,-6) scale(0.75) translate(10.5,8)">${drawCrown('#ffd23e', '#d62839')}</g>`,

  echoStrike: () =>
    badgeBg('sk_echo', '#e8f9ff', '#5cbce0') +
    `<circle cx="32" cy="32" r="20" fill="none" stroke="#ffffff" stroke-width="2.6" stroke-dasharray="6 4"/>` +
    `<circle cx="32" cy="32" r="13" fill="none" stroke="#ffd23e" stroke-width="3"/>` +
    `<circle cx="32" cy="32" r="6" fill="#ff9f1c" stroke="${INK}" stroke-width="2.2"/>`,

  dualHand: () =>
    badgeBg('sk_dual', '#ffe9d6', '#e68c44') +
    `<path d="M13 18c8-4 17-4 25 0M26 48c8 4 17 4 25 0" fill="none" stroke="#ffcf3f" stroke-width="2.8" stroke-linecap="round"/>` +
    drawPalm('#ffb978', '#d67834', '#8f3020', -9, -1, 0.76, -18) +
    drawPalm('#ffd89c', '#de8a42', '#265c96', 11, 3, 0.76, 16),

  unstoppable: () =>
    badgeBg('sk_unstop', '#dcecff', '#4379cf') +
    `<path d="M11 32h34l-11-11M45 32L34 43" fill="none" stroke="${INK}" stroke-width="7" stroke-linecap="round" stroke-linejoin="round"/>` +
    `<path d="M11 32h34l-11-11M45 32L34 43" fill="none" stroke="#ffd84d" stroke-width="3.6" stroke-linecap="round" stroke-linejoin="round"/>` +
    `<path d="M12 22h11M12 42h11" stroke="#ffffff" stroke-width="2.4" stroke-linecap="round"/>`,

  kineticShield: () =>
    badgeBg('sk_kin', '#dcfeff', '#2cb3d9') +
    `<polygon points="32,11 50,21 50,43 32,53 14,43 14,21" fill="#46dcff" stroke="${INK}" stroke-width="2.8" stroke-linejoin="round"/>` +
    `<polygon points="32,17 44,24 44,40 32,47 20,40 20,24" fill="#aef4ff" stroke="#1582a3" stroke-width="1.6"/>` +
    `<path d="M23 26l18 12M41 26L23 38" stroke="#ffffff" stroke-width="2.4" opacity="0.8"/>`,

  ironStance1: () =>
    badgeBg('sk_is1', '#f7ebd7', '#b88c56') +
    drawShield('#cf9c5d', '#8e6231', `<circle cx="32" cy="30" r="5" fill="#ffd23e" stroke="${INK}" stroke-width="1.8"/>`),

  ironStance2: () =>
    badgeBg('sk_is2', '#eef4fb', '#8fa5be') +
    drawShield('#d4e0ec', '#7a90ab', drawStar(32, 30, 7, 3, '#ffd23e', 4)),

  ironStance3: () =>
    badgeBg('sk_is3', '#fff6d1', '#dfa222') +
    drawShield('#ffe478', '#c7830b', drawStar(32, 30, 8, 3.5, '#ffffff', 4), '#ffffff'),

  goldenTouch: () =>
    badgeBg('sk_gold', '#fff7d1', '#eab025') +
    drawPalm('#ffe169', '#cf8908', '#a35b00', -4, 3, 0.85, -8) +
    drawCoinMini(44, 21, 8.5) +
    drawStar(20, 17, 5, 2, '#ffffff', 4),

  frenzy: () =>
    badgeBg('sk_frenzy', '#ffe0cc', '#e24a24') +
    drawFlame('#e63924', '#ffe04d') +
    `<path d="M16 20c-3 6-3 14 0 21M48 20c3 6 3 14 0 21" fill="none" stroke="#ffaa2b" stroke-width="2.6" stroke-linecap="round"/>`,

  titanSlayer: () =>
    badgeBg('sk_titan', '#fce4e4', '#b83232') +
    `<path d="M29 14h6v38h-6z" fill="#7d4a21" stroke="${INK}" stroke-width="2.4"/>` +
    `<path d="M14 19c6 0 11 3 15 6v10c-4 3-9 6-15 6-3-7-3-15 0-22zM50 19c-6 0-11 3-15 6v10c4 3 9 6 15 6 3-7 3-15 0-22z" fill="#cfd8e3" stroke="${INK}" stroke-width="2.6" stroke-linejoin="round"/>` +
    `<path d="M16 22c-1 5-1 11 0 16M48 22c1 5 1 11 0 16" stroke="#ffffff" stroke-width="1.8" opacity="0.7"/>`,

  rapidBarrage: () =>
    badgeBg('sk_rapid', '#dff7ff', '#3a9ee0') +
    drawBolt('#ffe84d', '#ffffff', 20, 29, 0.6) +
    drawBolt('#39d2ff', '#ffffff', 32, 32, 0.72) +
    drawBolt('#ffe84d', '#ffffff', 44, 35, 0.6),

  aegisBulwark: () =>
    badgeBg('sk_aegis', '#fffbe6', '#d8b44c', '#ffffff') +
    `<path d="M10 26c4-7 11-9 16-5v14c-6-1-12-3-16-9zM54 26c-4-7-11-9-16-5v14c6-1 12-3 16-9z" fill="#fffdf2" stroke="${INK}" stroke-width="2.2"/>` +
    drawShield('#ffd84d', '#b87d14', drawStar(32, 30, 7, 3, '#ffffff', 4)),

  ultimateSlap: () =>
    badgeBg('sk_ult', '#fff2b8', '#ea6a1e', '#ffffff') +
    `<circle cx="32" cy="32" r="21" fill="none" stroke="#fff3a1" stroke-width="2.5" stroke-dasharray="4 4"/>` +
    drawPalm('#fff0a8', '#e69819', '#c43b18', 0, 2, 0.92, 0) +
    drawStar(15, 16, 5.5, 2, '#ffffff', 4) +
    drawStar(49, 17, 5.5, 2, '#ffffff', 4),
};

const BELT_MAP = {
  yellow: ['#f5d132', '#fff7d6', 1],
  orange: ['#f27f24', '#ffe7d1', 1],
  green: ['#38a84b', '#dcf7e1', 1],
  blue: ['#2d7be0', '#dcebff', 1],
  purple: ['#8045c9', '#efe0ff', 1],
  brown: ['#8a5229', '#f0decb', 1],
  red: ['#d63228', '#ffe0dc', 1],
  black: ['#2b2d38', '#e4e7ef', 2],
  master: ['#b81d24', '#fff0b8', 2],
  grandmaster: ['#ffd23e', '#fffbe6', 2],
};

const ABILITY_ALIASES = {
  ironPalm: 'strongerHands',
  quickening: 'quickReflexes',
  thickSkin: 'unstoppable',
  greed: 'goldenTouch',
  vampireSlap: 'vampireCustom',
  critSurge: 'criticalSlaps',
  ironWill: 'aegisBulwark',
  bossBane: 'bossHunter',
  goldenAura: 'ultimateSlap',
  riposteMastery: 'retaliation',
  battleFocus: 'precisionInstinct',
  toughGrit: 'clutchSurge',
  ironResolve: 'ironStance2',
  overcharge: 'echoStrike',
  titanStature: 'titanSlayer',
  giantStature: 'titanSlayer',
  swiftRecovery: 'quickReflexes',
  midasRhythm: 'coinMagnet',
  midasStrike: 'goldenTouch',
  executioner: 'executionerCustom',
  dragonbloodVigour: 'dragonCustom',
  thunderFocus: 'thunderclap',
  momentumSurge: 'comboMastery',
  asuraSlayer: 'asuraCustom',
  frenzyEcho: 'frenzy',
  sovereignsGuard: 'ironStance3',
  transcendentHand: 'ultimateSlap',
  mastery: 'ultimateSlap',
};

const CUSTOM_EXTRA = {
  vampireCustom: () =>
    badgeBg('ab_vamp', '#fce4ec', '#9e1946') +
    `<path d="M32 13c7 10 13 17 13 25a13 13 0 0 1-26 0c0-8 6-15 13-25z" fill="#d92638" stroke="${INK}" stroke-width="2.6"/>` +
    `<path d="M22 18l4 10 4-8zM42 18l-4 10-4-8z" fill="#ffffff" stroke="${INK}" stroke-width="2" stroke-linejoin="round"/>`,

  executionerCustom: () =>
    badgeBg('ab_exec', '#ffe1db', '#991b1b') +
    drawBlade(32, 32, -20, '#e2e8f0') +
    `<circle cx="43" cy="20" r="6.5" fill="#ef4444" stroke="${INK}" stroke-width="2"/>`,

  dragonCustom: () =>
    badgeBg('ab_drag', '#ffe4d6', '#b8251e') +
    drawFlame('#c9231b', '#ffcf3f') +
    drawHeart('#ff4d4d', '#ffd6d6'),

  asuraCustom: () =>
    badgeBg('ab_asura', '#f3e0ff', '#6b21a8') +
    drawFlame('#9333ea', '#ffd23e') +
    drawBlade(32, 34, 35, '#f1f5f9'),
};

const SIG_ART = {
  mite: () =>
    badgeBg('sig_mite', '#fff0d6', '#b87424') +
    `<ellipse cx="32" cy="35" rx="13" ry="10" fill="#7c4a21" stroke="${INK}" stroke-width="2.4"/>` +
    `<circle cx="32" cy="23" r="6" fill="#5e3616" stroke="${INK}" stroke-width="2.2"/>` +
    drawCoinMini(32, 36, 6),

  mud: () =>
    badgeBg('sig_mud', '#f2e5d0', '#8b6334') +
    `<path d="M16 42c2-7 8-10 12-8 2-6 9-6 11-1 5 0 9 4 9 9 0 5-5 8-16 8s-16-3-16-8z" fill="#7a5228" stroke="${INK}" stroke-width="2.6"/>` +
    `<circle cx="26" cy="22" r="3" fill="#7a5228" stroke="${INK}" stroke-width="1.8"/>`,

  recoil: () =>
    badgeBg('sig_rec', '#ffe4e0', '#c94c38') +
    `<path d="M17 32c0-9 7-15 15-15 6 0 11 3 13 8M47 32c0 9-7 15-15 15-6 0-11-3-13-8" fill="none" stroke="#ffffff" stroke-width="3.6" stroke-linecap="round"/>` +
    `<path d="M40 24l6 2 2-6M24 40l-6-2-2 6" fill="none" stroke="#ffd23e" stroke-width="3" stroke-linecap="round" stroke-linejoin="round"/>`,

  thorns: () =>
    badgeBg('sig_thrn', '#e3f5e6', '#3d7d4a') +
    `<path d="M15 44L32 14l17 30z" fill="#5ca864" stroke="${INK}" stroke-width="2.6" stroke-linejoin="round"/>` +
    `<path d="M22 30l-7-4M42 30l7-4M19 39l-7-1M45 39l7-1" stroke="${INK}" stroke-width="2.8" stroke-linecap="round"/>`,

  wither: () =>
    badgeBg('sig_with', '#efe3ff', '#6c4996') +
    `<path d="M32 49V23M32 23c-7-5-13-2-12 5 4 1 8-1 12-5zM32 28c7-4 13-1 11 6-4 1-8-2-11-6z" fill="#8b65b8" stroke="${INK}" stroke-width="2.4" stroke-linejoin="round"/>`,

  siphon: () =>
    badgeBg('sig_siph', '#fff3cc', '#b88318') +
    drawHeart('#43b04c', '#c4f5c7') +
    drawCoinMini(43, 21, 7),

  glass: () =>
    badgeBg('sig_gls', '#e3f9ff', '#5cb7d6') +
    `<polygon points="32,12 49,32 32,52 15,32" fill="#b8f2ff" stroke="${INK}" stroke-width="2.6" stroke-linejoin="round"/>` +
    `<path d="M32 15l-4 15 7 4-5 15" fill="none" stroke="${INK}" stroke-width="2" stroke-linecap="round"/>`,

  emp: () =>
    badgeBg('sig_emp', '#e0f7ff', '#287da3') +
    drawBolt('#4be8ff', '#ffffff', 32, 32, 0.85) +
    `<circle cx="44" cy="44" r="7" fill="#ef4444" stroke="${INK}" stroke-width="2"/>`,

  sands: () =>
    badgeBg('sig_sand', '#f5f0ff', '#70589c') +
    `<circle cx="32" cy="32" r="19" fill="none" stroke="${INK}" stroke-width="2.4"/>` +
    `<path d="M15 32h34M32 15v34M20 20l24 24M44 20L20 44" stroke="#ffffff" stroke-width="2.4" stroke-linecap="round"/>` +
    `<circle cx="32" cy="32" r="8" fill="none" stroke="#ffffff" stroke-width="2.2"/>`,

  dragonfire: () =>
    badgeBg('sig_dfire', '#ffe2d6', '#cf2b1d') +
    drawFlame('#e0281b', '#ffdf4d'),

  knockback: () =>
    badgeBg('sig_kb', '#e3f4ff', '#4b8ac9') +
    `<path d="M16 32h28M34 22l10 10-10 10" fill="none" stroke="#ffffff" stroke-width="4" stroke-linecap="round" stroke-linejoin="round"/>`,

  guard: () =>
    badgeBg('sig_grd', '#eef2f7', '#6a7a8f') +
    drawShield('#9aa9bc', '#5d6d82'),

  sucker: () =>
    badgeBg('sig_suck', '#fff3cc', '#d48c1c') +
    drawStar(32, 32, 18, 7, '#ffcf3f', 6),

  veil: () =>
    badgeBg('sig_veil', '#f2e8ff', '#6c49a3') +
    `<path d="M12 32c6-9 13-13 20-13s14 4 20 13c-6 9-13 13-20 13s-14-4-20-13z" fill="#ffffff" stroke="${INK}" stroke-width="2.6"/>` +
    `<circle cx="32" cy="32" r="6" fill="#7a42c9" stroke="${INK}" stroke-width="2"/>`,

  magma: () =>
    badgeBg('sig_magma', '#ffe2d6', '#c93818') +
    drawFlame('#d63c30', '#ffe152'),
};

const ACH_BASE = {
  firstKo: () => badgeBg('ach_fko', '#fff3cc', '#e59a1a') + drawPalm('#ffe27a', '#cf8908', '#8f3020', 0, 2, 0.9),
  slapMachine: () => SKILL_ART.basic(),
  slapStorm: () => SKILL_ART.rapidBarrage(),
  heavyHitter: () => SKILL_ART.heavySlap(),
  millionClub: () => SKILL_ART.ultimateSlap(),
  comboKing: () => SKILL_ART.comboMastery(),
  critHappens: () => SKILL_ART.criticalSlaps(),
  giantSlayer: () => SKILL_ART.titanSlayer(),
  groupGraduate: () => badgeBg('ach_grad', '#e3f9e8', '#3c9e50') + drawCrown('#ffd23e', '#39c2d8'),
  richHands: () => badgeBg('ach_rich', '#fff5cc', '#e0a214') + drawCoinMini(26, 36, 10) + drawCoinMini(38, 28, 10),
  dragonSlayer: () => CUSTOM_EXTRA.dragonCustom(),
  centurySlayer: () => badgeBg('ach_cent', '#fff4cc', '#d68214') + drawCrown('#ffcf3f', '#d62839'),
  hard10: () => badgeBg('ach_h10', '#ffe3dc', '#c93828') + drawFlame('#d63c30', '#ffb03a'),
  hard25: () => badgeBg('ach_h25', '#ffe0d9', '#ad2218') + drawFlame('#b81d18', '#ffd23e'),
  hard100: () => badgeBg('ach_h100', '#3d1c1a', '#7c1a16', '#ffd23e') + drawCrown('#ffd23e', '#ef4444'),
  untouchable: () => SKILL_ART.aegisBulwark(),
};

const LADDER_MAP = {
  defeats: 'centurySlayer',
  kos: 'firstKo',
  slaps: 'slapMachine',
  damage: 'heavyHitter',
  crits: 'critHappens',
  heavies: 'heavyHitter',
  ults: 'millionClub',
  lucky: 'luckCustom',
  precision: 'precisionCustom',
  frenzy: 'frenzyCustom',
  coins: 'richHands',
  gemsEarned: 'gemsCustom',
  hardClears: 'hard10',
  hardKos: 'hard25',
  bossKills: 'bossHunterCustom',
  dragonKills: 'dragonSlayer',
  bossRush: 'bossHunterCustom',
  eliteKills: 'groupGraduate',
  giants: 'giantSlayer',
  level: 'centurySlayer',
  upgrades: 'upgradesCustom',
  atCap: 'untouchable',
  skills: 'skillsCustom',
  skins: 'skinsCustom',
  quests: 'questsCustom',
  chests: 'chestsCustom',
  streak: 'frenzyCustom',
  cycles: 'chestsCustom',
  offline: 'clockCustom',
  playtime: 'clockCustom',
  untouchableWins: 'untouchable',
};

const ACH_LADDER_EXTRA = {
  luckCustom: () =>
    badgeBg('ach_luck', '#e3f9e5', '#389e4b') +
    `<circle cx="32" cy="23" r="8" fill="#46c45a" stroke="${INK}" stroke-width="2.2"/>` +
    `<circle cx="23" cy="34" r="8" fill="#46c45a" stroke="${INK}" stroke-width="2.2"/>` +
    `<circle cx="41" cy="34" r="8" fill="#46c45a" stroke="${INK}" stroke-width="2.2"/>` +
    `<path d="M32 34v15" stroke="${INK}" stroke-width="3" stroke-linecap="round"/>`,
  precisionCustom: () => SKILL_ART.precisionInstinct(),
  frenzyCustom: () => SKILL_ART.frenzy(),
  gemsCustom: () =>
    badgeBg('ach_gems', '#e0f8ff', '#1b94b8') +
    `<polygon points="22,18 42,18 50,28 32,49 14,28" fill="#32ccf2" stroke="${INK}" stroke-width="2.6" stroke-linejoin="round"/>` +
    `<polygon points="22,18 42,18 37,28 27,28" fill="#b8f5ff"/>` +
    `<polygon points="27,28 37,28 32,49" fill="#82e6ff"/>`,
  bossHunterCustom: () => SKILL_ART.bossHunter(),
  upgradesCustom: () =>
    badgeBg('ach_upg', '#e8f4ff', '#3c7dd9') +
    `<path d="M32 14 47 30h-9v18H26V30h-9z" fill="#ffcf3f" stroke="${INK}" stroke-width="2.6" stroke-linejoin="round"/>`,
  skillsCustom: () => SKILL_ART.comboMastery(),
  skinsCustom: () =>
    badgeBg('ach_skin', '#ffeaf2', '#d64b8a') +
    drawPalm('#ff9ec4', '#d64b8a', '#7a2852', 0, 2, 0.9),
  questsCustom: () =>
    badgeBg('ach_qst', '#fff5dc', '#c98830') +
    `<rect x="19" y="16" width="26" height="32" rx="4" fill="#fffdf5" stroke="${INK}" stroke-width="2.6"/>` +
    `<path d="M25 25h14M25 32h14M25 39h9" stroke="#9e621c" stroke-width="2.6" stroke-linecap="round"/>`,
  chestsCustom: () =>
    badgeBg('ach_chst', '#fff2cc', '#c97b18') +
    `<rect x="16" y="25" width="32" height="22" rx="4" fill="#a85e24" stroke="${INK}" stroke-width="2.6"/>` +
    `<path d="M16 27c0-7 6-11 16-11s16 4 16 11z" fill="#d9852b" stroke="${INK}" stroke-width="2.6"/>` +
    `<rect x="29" y="25" width="6" height="9" rx="1.5" fill="#ffd23e" stroke="${INK}" stroke-width="1.8"/>`,
  clockCustom: () =>
    badgeBg('ach_clk', '#e8f1ff', '#4b78bf') +
    `<circle cx="32" cy="32" r="18" fill="#ffffff" stroke="${INK}" stroke-width="2.6"/>` +
    `<path d="M32 21v12l8 4" fill="none" stroke="${INK}" stroke-width="3" stroke-linecap="round" stroke-linejoin="round"/>`,
};

export function getIconDataUrl(kind, id) {
  const key = kind + ':' + id;
  if (ICON_CACHE[key]) return ICON_CACHE[key];

  let body = null;
  if (kind === 'skill') {
    body = (SKILL_ART[id] || SKILL_ART.basic)();
  } else if (kind === 'ability') {
    if (BELT_MAP[id]) {
      const [c, rim, st] = BELT_MAP[id];
      body = badgeBg('belt_' + id, '#fff9e6', '#e6c98a', rim) + drawBelt(c, '#ffd23e', st);
    } else {
      const target = ABILITY_ALIASES[id] || id;
      body = (CUSTOM_EXTRA[target] || SKILL_ART[target] || SKILL_ART.basic)();
    }
  } else if (kind === 'sig') {
    body = (SIG_ART[id] || SIG_ART.knockback)();
  } else {
    let resolved = id;
    if (!ACH_BASE[resolved] && typeof id === 'string' && id.startsWith('L_')) {
      const parts = id.split('_');
      const ladderKey = LADDER_MAP[parts[1]];
      if (ladderKey) resolved = ladderKey;
    }
    const fn = ACH_BASE[resolved] || ACH_LADDER_EXTRA[resolved] || SKILL_ART.goldenTouch;
    body = fn();
  }

  const uri = toDataUri(svgWrap(body));
  ICON_CACHE[key] = uri;
  return uri;
}

const SYM_INK = '#3a220e';

export const UPGRADED_ATTR_SVGS = {
  power:
    `<svg viewBox="0 0 24 24" aria-hidden="true">` +
      `<path d="M5.5 3 2.8 5.7 7 9.9l2.7-2.7L5.5 3zm13 0-4.2 4.2L17 9.9l4.2-4.2L18.5 3z" fill="#e2e8f0" stroke="${SYM_INK}" stroke-width="1.3" stroke-linejoin="round"/>` +
      `<path d="m12 6.8-3.2 3.2L12 13.2l3.2-3.2L12 6.8z" fill="#ffcf3f" stroke="${SYM_INK}" stroke-width="1.2"/>` +
      `<path d="M6.8 12.2 3.2 15.8c-.7.7-.4 2 .5 2.4 1.3.5 2.7 0 3.7-1l2.8-2.8-3.4-2.2zm10.4 0-3.4 2.2 2.8 2.8c1 1 2.4 1.5 3.7 1 .9-.4 1.2-1.7.5-2.4l-3.6-3.6z" fill="#d94130" stroke="${SYM_INK}" stroke-width="1.3" stroke-linejoin="round"/>` +
    `</svg>`,
  speed:
    `<svg viewBox="0 0 24 24" aria-hidden="true">` +
      `<path d="M13.5 2 4.5 13.5H11L9.5 22l10-12h-6.5L13.5 2z" fill="#46d8f2" stroke="${SYM_INK}" stroke-width="1.5" stroke-linejoin="round"/>` +
      `<path d="M12.5 5.5 7.5 12h4l-.8 5.2L16.5 11H12l.5-5.5z" fill="#bdf6ff" opacity="0.65"/>` +
    `</svg>`,
  critChance:
    `<svg viewBox="0 0 24 24" aria-hidden="true">` +
      `<circle cx="12" cy="12" r="8.5" fill="#fff4e0" stroke="${SYM_INK}" stroke-width="1.6"/>` +
      `<circle cx="12" cy="12" r="5" fill="#ff9f36" stroke="${SYM_INK}" stroke-width="1.3"/>` +
      `<circle cx="12" cy="12" r="2.2" fill="#e63946"/>` +
      `<path d="M12 1.5v4M12 18.5v4M1.5 12h4M18.5 12h4" stroke="${SYM_INK}" stroke-width="2" stroke-linecap="round"/>` +
    `</svg>`,
  critDamage:
    `<svg viewBox="0 0 24 24" aria-hidden="true">` +
      `<path d="M12 2l2.7 5.8 6.3.9-4.6 4.4 1.1 6.3L12 16.4 6.5 19.4l1.1-6.3L3 8.7l6.3-.9L12 2z" fill="#ffbe2e" stroke="${SYM_INK}" stroke-width="1.5" stroke-linejoin="round"/>` +
      `<path d="M12 5.2l1.6 3.5 3.8.5-2.8 2.7.7 3.8L12 13.8l-3.3 1.9.7-3.8-2.8-2.7 3.8-.5z" fill="#fff099"/>` +
    `</svg>`,
  defense:
    `<svg viewBox="0 0 24 24" aria-hidden="true">` +
      `<path d="M12 2.2 4 5.2v6c0 5.4 3.4 10.3 8 11.6 4.6-1.3 8-6.2 8-11.6v-6l-8-3z" fill="#4692f2" stroke="${SYM_INK}" stroke-width="1.6" stroke-linejoin="round"/>` +
      `<path d="M12 4.5 6.2 6.7v4.6c0 4 2.4 7.7 5.8 9V4.5z" fill="#82bcff" opacity="0.55"/>` +
    `</svg>`,
  stun:
    `<svg viewBox="0 0 24 24" aria-hidden="true">` +
      `<path d="m12 2.5 2.3 5.2 5.7.8-4.1 4 1 5.7L12 15.4 7.1 18.2l1-5.7-4.1-4 5.7-.8L12 2.5z" fill="#a855f7" stroke="${SYM_INK}" stroke-width="1.5" stroke-linejoin="round"/>` +
      `<circle cx="12" cy="11.5" r="2.8" fill="#ffe14d" stroke="${SYM_INK}" stroke-width="1"/>` +
    `</svg>`,
  combo:
    `<svg viewBox="0 0 24 24" aria-hidden="true">` +
      `<circle cx="8.5" cy="12" r="5" fill="none" stroke="${SYM_INK}" stroke-width="4.4"/>` +
      `<circle cx="8.5" cy="12" r="5" fill="none" stroke="#ff9f1c" stroke-width="2.4"/>` +
      `<circle cx="15.5" cy="12" r="5" fill="none" stroke="${SYM_INK}" stroke-width="4.4"/>` +
      `<circle cx="15.5" cy="12" r="5" fill="none" stroke="#ffd23e" stroke-width="2.4"/>` +
    `</svg>`,
  bossDamage:
    `<svg viewBox="0 0 24 24" aria-hidden="true">` +
      `<path d="M3.5 17 2.5 7l5.5 4.2L12 5l4 6.2L21.5 7l-1 10z" fill="#ffcf3f" stroke="${SYM_INK}" stroke-width="1.5" stroke-linejoin="round"/>` +
      `<rect x="3.5" y="17.2" width="17" height="3.2" rx="1" fill="#d94130" stroke="${SYM_INK}" stroke-width="1.4"/>` +
    `</svg>`,
  vampirism:
    `<svg viewBox="0 0 24 24" aria-hidden="true">` +
      `<path d="M12 21C6 16.5 2.8 12.8 2.8 8.9 2.8 5.9 5.1 3.6 8 3.6c1.6 0 3.1.8 4 2.1.9-1.3 2.4-2.1 4-2.1 2.9 0 5.2 2.3 5.2 5.3 0 3.9-3.2 7.6-9.2 12.1z" fill="#e63946" stroke="${SYM_INK}" stroke-width="1.5" stroke-linejoin="round"/>` +
      `<ellipse cx="8" cy="8.2" rx="2" ry="1.2" fill="#ffc2c7" transform="rotate(-30 8 8.2)"/>` +
    `</svg>`,
  luck:
    `<svg viewBox="0 0 24 24" aria-hidden="true">` +
      `<path d="M12 3a2.8 2.8 0 0 0-2.8 2.8c0 1.8 2.8 4.4 2.8 4.4s2.8-2.6 2.8-4.4A2.8 2.8 0 0 0 12 3zM3 12a2.8 2.8 0 0 0 2.8 2.8c1.8 0 4.4-2.8 4.4-2.8s-2.6-2.8-4.4-2.8A2.8 2.8 0 0 0 3 12zm18 0a2.8 2.8 0 0 0-2.8-2.8c-1.8 0-4.4 2.8-4.4 2.8s2.6 2.8 4.4 2.8A2.8 2.8 0 0 0 21 12zM12 13.8s-2.8 2.6-2.8 4.4a2.8 2.8 0 0 0 5.6 0c0-1.8-2.8-4.4-2.8-4.4z" fill="#3bc455" stroke="${SYM_INK}" stroke-width="1.3" stroke-linejoin="round"/>` +
      `<path d="M12 13v8" stroke="${SYM_INK}" stroke-width="1.6" stroke-linecap="round"/>` +
    `</svg>`,
  accuracy:
    `<svg viewBox="0 0 24 24" aria-hidden="true">` +
      `<circle cx="12" cy="12" r="8" fill="#ffffff" stroke="${SYM_INK}" stroke-width="1.6"/>` +
      `<circle cx="12" cy="12" r="4.6" fill="#e63946" stroke="${SYM_INK}" stroke-width="1.2"/>` +
      `<circle cx="12" cy="12" r="1.8" fill="#ffd23e"/>` +
      `<path d="M12 1.8v3.4M12 18.8v3.4M1.8 12h3.4M18.8 12h3.4" stroke="${SYM_INK}" stroke-width="1.8" stroke-linecap="round"/>` +
    `</svg>`,
};

export const UPGRADED_QUEST_SVGS = {
  defeats: UPGRADED_ATTR_SVGS.power,
  battleCoins:
    `<svg viewBox="0 0 24 24" aria-hidden="true">` +
      `<circle cx="12" cy="12" r="9" fill="#ffcf3f" stroke="${SYM_INK}" stroke-width="1.7"/>` +
      `<circle cx="12" cy="12" r="6" fill="#ffe985" stroke="#b87106" stroke-width="1"/>` +
      `<path d="M12 7.5v9M9.5 10c0-1.1 1.1-1.8 2.5-1.8s2.5.7 2.5 1.8-1 1.6-2.5 1.8-2.5.7-2.5 1.8 1.1 1.8 2.5 1.8 2.5-.7 2.5-1.8" fill="none" stroke="${SYM_INK}" stroke-width="1.4" stroke-linecap="round"/>` +
    `</svg>`,
  crits: UPGRADED_ATTR_SVGS.critDamage,
  slaps:
    `<svg viewBox="0 0 24 24" aria-hidden="true">` +
      `<path d="M7.5 19v-3c0-1 .8-1.8 1.8-1.8h5.2c1 0 1.8.8 1.8 1.8v3z" fill="#3b5998" stroke="${SYM_INK}" stroke-width="1.4"/>` +
      `<path d="M7 16 5.2 11c-.4-1 .8-1.8 1.6-.9l1.7 2.2V7.2c0-1.1 1.6-1.1 1.6 0v3.5V6c0-1.1 1.7-1.1 1.7 0v4.7V6.5c0-1.1 1.6-1.1 1.6 0v4.5V8.2c0-1 1.6-1 1.6 0v5.5c0 2.3-1.4 4-3.8 4H9c-1 0-1.7-.7-2-1.7z" fill="#ffbe7d" stroke="${SYM_INK}" stroke-width="1.4" stroke-linejoin="round"/>` +
    `</svg>`,
  hardClear:
    `<svg viewBox="0 0 24 24" aria-hidden="true">` +
      `<path d="M12 2.5c2.2 4 6.5 6.8 6.5 11.2a6.5 6.5 0 0 1-13 0c0-4.4 4.3-7.2 6.5-11.2z" fill="#e63924" stroke="${SYM_INK}" stroke-width="1.6" stroke-linejoin="round"/>` +
      `<path d="M12 9.5c1.1 2 3.2 3.4 3.2 5.6a3.2 3.2 0 0 1-6.4 0c0-2.2 2.1-3.6 3.2-5.6z" fill="#ffd23e"/>` +
    `</svg>`,
  frenzies: UPGRADED_ATTR_SVGS.speed,
  buys:
    `<svg viewBox="0 0 24 24" aria-hidden="true">` +
      `<path d="M12 3 19.5 11H15v9H9v-9H4.5z" fill="#46c45a" stroke="${SYM_INK}" stroke-width="1.6" stroke-linejoin="round"/>` +
    `</svg>`,
  bossKills: UPGRADED_ATTR_SVGS.bossDamage,
  specials:
    `<svg viewBox="0 0 24 24" aria-hidden="true">` +
      `<path d="M12 2 14.4 9.6 22 12l-7.6 2.4L12 22l-2.4-7.6L2 12l7.6-2.4z" fill="#39c2d8" stroke="${SYM_INK}" stroke-width="1.5" stroke-linejoin="round"/>` +
    `</svg>`,
  weakHits: UPGRADED_ATTR_SVGS.accuracy,
  stuns: UPGRADED_ATTR_SVGS.stun,
  parries: UPGRADED_ATTR_SVGS.defense,
  heavies:
    `<svg viewBox="0 0 24 24" aria-hidden="true">` +
      `<path d="M6.5 16V9.5c0-1.4 1.2-2.5 2.6-2.5h7.4c1.4 0 2.5 1.1 2.5 2.5v4.8c0 2.5-2 4.4-4.5 4.4H9.2c-1.5 0-2.7-1.1-2.7-2.7z" fill="#f7a866" stroke="${SYM_INK}" stroke-width="1.5"/>` +
      `<path d="M9.5 7v4.2M13 7v4.2M16 7v4.2" stroke="${SYM_INK}" stroke-width="1.4" stroke-linecap="round"/>` +
    `</svg>`,
  starClears: UPGRADED_ATTR_SVGS.critDamage,
  luckyHits: UPGRADED_ATTR_SVGS.luck,
  worldKills:
    `<svg viewBox="0 0 24 24" aria-hidden="true">` +
      `<circle cx="12" cy="12" r="9" fill="#9333ea" stroke="${SYM_INK}" stroke-width="1.6"/>` +
      `<path d="M12 5a7 7 0 0 1 7 7M12 19a7 7 0 0 1-7-7M12 8a4 4 0 0 1 4 4" fill="none" stroke="#e9d5ff" stroke-width="1.8" stroke-linecap="round"/>` +
    `</svg>`,
  watchAds:
    `<svg viewBox="0 0 24 24" aria-hidden="true">` +
      `<rect x="3" y="5" width="18" height="14" rx="3" fill="#ffcf3f" stroke="${SYM_INK}" stroke-width="1.6"/>` +
      `<polygon points="10,8.5 16,12 10,15.5" fill="#e63946" stroke="${SYM_INK}" stroke-width="1.2" stroke-linejoin="round"/>` +
    `</svg>`,
};

export const FIN_FLAVOR_SVGS = {
  sky:
    `<svg viewBox="0 0 24 24" aria-hidden="true">` +
      `<path d="M4 13h10l-3.5-3.5M14 13l-3.5 3.5" fill="none" stroke="#ffffff" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"/>` +
      `<path d="M17.5 4l1 2.4 2.5.4-1.8 1.8.4 2.5-2.1-1.2-2.1 1.2.4-2.5-1.8-1.8 2.5-.4z" fill="#ffe14d" stroke="${SYM_INK}" stroke-width="1"/>` +
    `</svg>`,
  pancake:
    `<svg viewBox="0 0 24 24" aria-hidden="true">` +
      `<path d="M12 3v10m-4-3 4 4 4-4" fill="none" stroke="#fff7d6" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round"/>` +
      `<ellipse cx="12" cy="18.5" rx="8" ry="2.6" fill="#ffcf3f" stroke="${SYM_INK}" stroke-width="1.3"/>` +
    `</svg>`,
  pinball:
    `<svg viewBox="0 0 24 24" aria-hidden="true">` +
      `<circle cx="12" cy="12" r="8" fill="#e2e8f0" stroke="${SYM_INK}" stroke-width="1.6"/>` +
      `<path d="M5 6l4 3M19 6l-4 3M5 18l4-3M19 18l-4-3" stroke="#ffd23e" stroke-width="2" stroke-linecap="round"/>` +
      `<circle cx="9.5" cy="9.5" r="2.2" fill="#ffffff" opacity="0.85"/>` +
    `</svg>`,
  clap:
    `<svg viewBox="0 0 24 24" aria-hidden="true">` +
      `<path d="M5 18 8 9l4 3-2 7zM19 18l-3-9-4 3 2 7z" fill="#ffbe7d" stroke="${SYM_INK}" stroke-width="1.4" stroke-linejoin="round"/>` +
      `<path d="M12 3v3M7.5 5l1.8 2.2M16.5 5l-1.8 2.2" stroke="#ffe14d" stroke-width="2" stroke-linecap="round"/>` +
    `</svg>`,
};

