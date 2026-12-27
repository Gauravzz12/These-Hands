// Emoji UI icons (owner 2026-12-27: bring emojis back).
// Source strings carry tokens like [[ico:gem]]; installIconTokens()
// converts them in the DOM to real emoji. Plain-text / canvas contexts
// use iconTokenText(), which also returns the emoji. The em-based icon
// sizing rules in index.css stay as-is (they cap any stray img/svg icon).

const EMOJI = {
  gem: '💎', coin: '🪙', bolt: '⚡', flame: '🔥', star: '⭐', check: '✅',
  x: '❌', play: '▶️', pause: '⏸️', lock: '🔒', unlock: '🔓', trophy: '🏆',
  gift: '🎁', clock: '🕐', timer: '⏱️', hourglass: '⏳', crown: '👑',
  target: '🎯', alert: '⚠️', cyclone: '🌀', glove: '🥊', burst: '💥',
  swords: '⚔️', hand: '✋', fist: '👊', bag: '💰', shield: '🛡️',
  party: '🎉', dragon: '🐉', bell: '🔔', ticket: '🎟️', repeat: '🔁',
  skull: '💀', heart: '❤️', ice: '🧊', bulb: '💡', gamepad: '🎮',
  bomb: '💣', dice: '🎲', banana: '🍌', ankh: '☥', sparkles: '✨',
  moon: '🌙', flower: '🌸', flag: '🚩', web: '🕸️', pick: '⛏️',
  flask: '🧪', wind: '💨', bug: '🐛', tv: '📺', wave: '🌊', anger: '💢',
  bottle: '🍾', rock: '🪨', desert: '🏜️', scroll: '📜', ban: '🚫',
  dot: '⚫', cloud: '☁️', sunrise: '🌅', drop: '💧', mega: '📣',
  dove: '🕊️', medal: '🏅', scared: '😱', rocket: '🚀', tap: '👆',
  chart: '📈', book: '📖', pencil: '✏️', up: '⬆️', back: '↩️',
  mirror: '🪞', eye: '👁️', tent: '⛺', clipboard: '📋', tools: '🛠️',
  store: '🏪', map: '🗺️', trash: '🗑️', hammer: '🔨', brick: '🧱',
  plug: '🔌', wood: '🪵', bandage: '🩹', bat: '🦇', dagger: '🗡️',
  candle: '🕯️', bow: '🏹', scope: '🔭', mask: '🎭', snow: '❄️',
  soon: '🔜', hat: '🎩', tree: '🌲', calendar: '📅', sound: '🔊',
  shuffle: '🔀', doc: '📄', robot: '🤖', feather: '🪶', bubbles: '🫧',
  volcano: '🌋', anchor: '⚓', lotus: '🪷', stetho: '🩺', music: '🎵',
  gear: '⚙️', pot: '🍯', ghost: '👻', mountain: '⛰️', drum: '🥁',
  comet: '☄️', chain: '⛓️', climb: '🧗', egg: '🥚', axe: '🪓',
  tornado: '🌪️', abacus: '🧮', owl: '🦉', boar: '🐗', statue: '🗿',
  goose: '🪿', brain: '🧠', knife: '🔪', clover: '🍀', globe: '🌍',
  pin: '📍', joker: '🃏', inbox: '📥', salt: '🧂', users: '👥',
  horn: '📯', snake: '🐍', beads: '📿', clapper: '🎬', slot: '🎰',
  cactus: '🌵', ogre: '👹', raccoon: '🦝', wrestle: '🤼', thermo: '🌡️',
  question: '❓', phone: '📱', arm: '💪', moai: '🗿', crystal: '🔮',
  gi: '🥋', billiard: '🎱',
};

const COLOR_EMOJI = {
  'heart-green': '💚', 'heart-black': '🖤', 'heart-red': '❤️',
  'dot-green': '🟢', 'dot-red': '🔴', 'dot-orange': '🟠',
  'dot-yellow': '🟡', 'dot-purple': '🟣', 'dot-black': '⚫',
  'medal-gold': '🥇', 'medal-silver': '🥈', 'medal-bronze': '🥉',
};

export function emojiFor(name, color) {
  if (color && COLOR_EMOJI[name + '-' + color]) return COLOR_EMOJI[name + '-' + color];
  return EMOJI[name] || '✨';
}

export function uiIcon(name, cls = '') {
  return '<span class="ui-emoji ' + cls + '" aria-hidden="true">' + emojiFor(name) + '</span>';
}

const TOKEN_RE = /\[\[ico:([a-z]+)(?:-([a-z]+))?\]\]/g;

export function iconTokenText(text) {
  return String(text == null ? '' : text).replace(TOKEN_RE, (m, name, color) => emojiFor(name, color));
}

function tokenNode(name, color) {
  const wrap = document.createElement('span');
  wrap.className = 'ui-ico-wrap ui-emoji';
  wrap.setAttribute('aria-hidden', 'true');
  wrap.textContent = emojiFor(name, color);
  return wrap;
}

function convertTextNode(node) {
  const text = node.nodeValue;
  if (!text || text.indexOf('[[ico:') < 0) return;
  const parent = node.parentNode;
  if (!parent) return;
  const frag = document.createDocumentFragment();
  let last = 0;
  text.replace(TOKEN_RE, (m, name, color, offset) => {
    if (offset > last) frag.appendChild(document.createTextNode(text.slice(last, offset)));
    frag.appendChild(tokenNode(name, color));
    last = offset + m.length;
    return m;
  });
  if (last < text.length) frag.appendChild(document.createTextNode(text.slice(last)));
  parent.replaceChild(frag, node);
}

function convertTree(root) {
  if (!root) return;
  if (root.nodeType === 3) { convertTextNode(root); return; }
  if (root.nodeType !== 1 && root.nodeType !== 11) return;
  const walker = document.createTreeWalker(root, NodeFilter.SHOW_TEXT);
  const nodes = [];
  while (walker.nextNode()) {
    if (walker.currentNode.nodeValue && walker.currentNode.nodeValue.indexOf('[[ico:') >= 0) nodes.push(walker.currentNode);
  }
  nodes.forEach(convertTextNode);
  if (root.querySelectorAll) {
    root.querySelectorAll('[title*="[[ico:"],[aria-label*="[[ico:"],[placeholder*="[[ico:"]').forEach((el) => {
      ['title', 'aria-label', 'placeholder'].forEach((a) => {
        const v = el.getAttribute(a);
        if (v && v.indexOf('[[ico:') >= 0) el.setAttribute(a, iconTokenText(v));
      });
    });
  }
}

let installed = false;
export function installIconTokens() {
  if (installed || typeof document === 'undefined') return;
  installed = true;
  const start = () => {
    convertTree(document.body);
    const obs = new MutationObserver((muts) => {
      for (const m of muts) {
        if (m.type === 'characterData') convertTextNode(m.target);
        else m.addedNodes.forEach(convertTree);
      }
    });
    obs.observe(document.body, { childList: true, subtree: true, characterData: true });
  };
  if (document.body) start();
  else document.addEventListener('DOMContentLoaded', start, { once: true });
}

export function drawCanvasIcon(ctx, name, x, y, size) {
  const raw = String(name || '').replace(/\[\[ico:|\]\]/g, '');
  const [base, color] = raw.split('-');
  ctx.save();
  ctx.font = Math.round(size) + 'px "Apple Color Emoji","Segoe UI Emoji","Noto Color Emoji",sans-serif';
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillText(emojiFor(base, color), x, y + size * 0.04);
  ctx.restore();
}
