// Emoji-free UI icons: inline SVG (stroke, currentColor) + currency sprites.
// Source strings carry tokens like [[ico:gem]]; installIconTokens() converts
// them in the DOM to real icons. Plain-text contexts use iconTokenText().

const P = {
  bolt: 'M13 2 4 14h6l-1 8 9-12h-6l1-8z',
  flame: 'M12 3c1 3-3 4.5-3 8a4.5 4.5 0 0 0 9 0c0-2-1-3.5-2-5-.3 1.2-1 2-2 2.5C14.5 6 13.5 4 12 3zM12 21a6.5 6.5 0 0 1-6.5-6.5C5.5 10 9 7 10 3.5c2.5 1.8 3 4 2.8 6C14 8.3 15 7 15.5 5.5c2 2.3 3 5 3 9A6.5 6.5 0 0 1 12 21z',
  star: 'M12 3l2.7 5.6 6.1.8-4.5 4.3 1.1 6.1L12 16.9 6.6 19.8l1.1-6.1L3.2 9.4l6.1-.8L12 3z',
  check: 'M4 12.5l5 5L20 6.5',
  x: 'M5 5l14 14M19 5L5 19',
  play: 'M7 4l13 8-13 8z',
  pause: 'M7 4v16M17 4v16',
  lock: 'M6 11V8a6 6 0 0 1 12 0v3M5 11h14v10H5zM12 15v3',
  unlock: 'M6 11V8a6 6 0 0 1 11.5-2M5 11h14v10H5zM12 15v3',
  trophy: 'M7 4h10v5a5 5 0 0 1-10 0zM7 5H4a3 3 0 0 0 3 4M17 5h3a3 3 0 0 1-3 4M12 14v4M8 21h8M10 18h4l.5 3h-5z',
  gift: 'M4 11h16v10H4zM3 7h18v4H3zM12 7v14M12 7a3 3 0 1 1 3-3c0 2-3 3-3 3zM12 7a3 3 0 1 0-3-3c0 2 3 3 3 3z',
  clock: 'M12 21a9 9 0 1 1 0-18 9 9 0 0 1 0 18zM12 7v5l3 3',
  timer: 'M10 2h4M12 6v3l2.5 2.5M12 21a8 8 0 1 1 0-16 8 8 0 0 1 0 16z',
  hourglass: 'M6 2h12M6 22h12M7 2v4l5 5 5-5V2M7 22v-4l5-5 5 5v4',
  crown: 'M3 18h18M4 18l-1-9 5 4 4-7 4 7 5-4-1 9z',
  target: 'M12 21a9 9 0 1 1 0-18 9 9 0 0 1 0 18zM12 17a5 5 0 1 1 0-10 5 5 0 0 1 0 10zM12 13a1 1 0 1 1 0-2 1 1 0 0 1 0 2z',
  alert: 'M12 3 2 21h20zM12 10v5M12 18.5v.5',
  cyclone: 'M12 21a9 9 0 1 1 9-9M12 17a5 5 0 1 1 5-5M12 13a1 1 0 1 1 1-1',
  glove: 'M7 21v-8a5 5 0 0 1 10 0v3l3 1-1 4H7zM7 17h12',
  burst: 'M12 2v4M12 18v4M2 12h4M18 12h4M5 5l3 3M16 16l3 3M19 5l-3 3M8 16l-3 3',
  swords: 'M4 4l11 11M20 4L9 15M14 14l6 6M10 14l-6 6M4 20l2-2M20 20l-2-2',
  hand: 'M8 21V9a1.8 1.8 0 0 1 3.6 0V5a1.8 1.8 0 0 1 3.6 0v4V4.5a1.8 1.8 0 0 1 3.6 0V13a8 8 0 0 1-8 8H8zM8 12l-2.5-2A1.8 1.8 0 0 1 8 7.5',
  fist: 'M7 21v-7H5V9a2 2 0 0 1 4 0V7a2 2 0 0 1 4 0V6a2 2 0 0 1 4 0v3a2 2 0 0 1 2 2v4a6 6 0 0 1-6 6z',
  bag: 'M8 7a4 4 0 0 1 8 0M5 7h14l1.5 14h-17zM12 12v5M10 14h4',
  shield: 'M12 3l8 3v6c0 5-3.5 8-8 9-4.5-1-8-4-8-9V6z',
  party: 'M5 21l3-10 7 7zM14 4l.8 2L17 6l-2.2.8L14 9l-.8-2.2L11 6l2.2-.8zM19 10l.6 1.5L21 12l-1.4.5L19 14l-.6-1.5L17 12l1.4-.5zM8 3l.6 1.5L10 5l-1.4.5L8 7l-.6-1.5L6 5l1.4-.5z',
  dragon: 'M5 20c6 0 12-4 13-11l-4 2 1-5-5 3C8 8 5 12 5 20zM9 15h.5M4 21h16',
  bell: 'M6 17v-6a6 6 0 0 1 12 0v6l1.5 3h-15zM10 21a2.2 2.2 0 0 0 4 0',
  ticket: 'M3 8a2 2 0 0 1 2-2h14a2 2 0 0 1 2 2v2a2.5 2.5 0 0 0 0 5v1a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-1a2.5 2.5 0 0 0 0-5zM13 6v2M13 11v2M13 16v2',
  repeat: 'M17 3l4 4-4 4M21 7H8a4 4 0 0 0-4 4M7 21l-4-4 4-4M3 17h13a4 4 0 0 0 4-4',
  skull: 'M12 3a8 8 0 0 1 8 8c0 3-1.5 5-4 6v4h-8v-4c-2.5-1-4-3-4-6a8 8 0 0 1 8-8zM9 12h.5M15 12h.5M10 21v-3M14 21v-3',
  heart: 'M12 20.5S3.5 15 3.5 9A4.8 4.8 0 0 1 12 6a4.8 4.8 0 0 1 8.5 3c0 6-8.5 11.5-8.5 11.5z',
  ice: 'M12 2v20M4 6l16 12M20 6L4 18M12 2l-3 3M12 2l3 3M12 22l-3-3M12 22l3-3',
  bulb: 'M9 18h6M10 21h4M12 3a6 6 0 0 1 3.5 11c-.7.5-1 1.2-1 2h-5c0-.8-.3-1.5-1-2A6 6 0 0 1 12 3z',
  gamepad: 'M6 8h12a5 5 0 0 1 5 5c0 2.8-2.2 5-5 5-1.5 0-2.8-.7-3.7-1.8H9.7C8.8 17.3 7.5 18 6 18a5 5 0 0 1-5-5 5 5 0 0 1 5-5zM7 11v4M5 13h4M16 11h.5M18.5 13.5h.5',
  bomb: 'M11 21a8 8 0 1 1 8-8 8 8 0 0 1-8 8zM14.5 6.5 17 4M17 4c1-1.5 3-1.5 4-1M21 3l-1 2M18 2l.5 2',
  dice: 'M4 4h16v16H4zM8.5 8.5h.5M15.5 8.5h.5M12 12h.5M8.5 15.5h.5M15.5 15.5h.5',
  banana: 'M5 4c0 9 6 15 15 15-2 2-5 3-8 2C6 19 3 12 3 6zM5 4l2-2',
  ankh: 'M12 22V10M7 15h10M12 10a3.5 3.5 0 1 1 0-7 3.5 3.5 0 0 1 0 7z',
  sparkles: 'M12 3l1.8 5.2L19 10l-5.2 1.8L12 17l-1.8-5.2L5 10l5.2-1.8zM19 15l.9 2.1L22 18l-2.1.9L19 21l-.9-2.1L16 18l2.1-.9z',
  moon: 'M20 14A8.5 8.5 0 1 1 10 4a7 7 0 0 0 10 10z',
  flower: 'M12 21v-8M12 13c-4 0-6-2.5-6-6 3.5 0 6 2 6 6zM12 13c4 0 6-2.5 6-6-3.5 0-6 2-6 6zM9 21h6',
  flag: 'M5 22V3M5 4h13l-3 4 3 4H5',
  web: 'M12 12 4 4M12 12l8-8M12 12v9M12 12H3M12 12h9M7 7a7 7 0 0 0 10 0M5.5 12a9.5 9.5 0 0 0 13 0',
  pick: 'M3 8c6-4 12-4 18 0-3-1-6-1.5-9-1.5S6 7 3 8zM12 6.5V21',
  flask: 'M10 3h4M11 3v6l-5.5 10A2 2 0 0 0 7.2 22h9.6a2 2 0 0 0 1.7-3L13 9V3M8 15h8',
  wind: 'M3 8h10a3 3 0 1 0-3-3M2 12h14a3 3 0 1 1-3 3M3 16h7',
  bug: 'M12 8a5 5 0 0 1 5 5v3a5 5 0 0 1-10 0v-3a5 5 0 0 1 5-5zM12 8V4M8 5l2 2M16 5l-2 2M7 13H3M21 13h-4M7 17l-3 3M17 17l3 3M12 8v13',
  tv: 'M3 6h18v12H3zM9 21h6M8 2l4 4 4-4',
  wave: 'M2 9c2.5-2.5 5-2.5 7.5 0S14.5 11.5 17 9s3.5-2 5 0M2 15c2.5-2.5 5-2.5 7.5 0s5 2.5 7.5 0 3.5-2 5 0',
  anger: 'M12 3v6M12 15v6M3 12h6M15 12h6M6 6l4 4M14 14l4 4M18 6l-4 4M10 14l-4 4',
  bottle: 'M10 2h4v4l2 3v11a2 2 0 0 1-2 2h-4a2 2 0 0 1-2-2V9l2-3zM8 14h8',
  rock: 'M4 18l3-10 7-4 6 6-2 8zM7 8l7 4 6-2',
  desert: 'M12 3v3M5.6 5.6l2 2M18.4 5.6l-2 2M12 12a4 4 0 1 0 0-8 4 4 0 0 0 0 8zM2 20c4-3 8-3 12 0s6 2 8 0M2 23c4-3 8-3 12 0',
  scroll: 'M7 4h11a3 3 0 0 1 0 6H7zM7 4a3 3 0 0 0-3 3v11a3 3 0 0 0 3 3h11M7 10v8',
  ban: 'M12 21a9 9 0 1 1 0-18 9 9 0 0 1 0 18zM5.5 5.5l13 13',
  dot: 'M12 17a5 5 0 1 1 0-10 5 5 0 0 1 0 10z',
  cloud: 'M6 19a4 4 0 0 1 0-8 6 6 0 0 1 11.5 1.5A3.5 3.5 0 0 1 17 19z',
  sunrise: 'M6 18a6 6 0 0 1 12 0M12 6V2M5 9l-2-2M19 9l2-2M2 21h20M2 17h3M19 17h3',
  drop: 'M12 3s6 7 6 11a6 6 0 0 1-12 0c0-4 6-11 6-11z',
  mega: 'M3 11v3l4 1 11 5V5L7 10zM7 15v5a2 2 0 0 0 4 0v-4',
  dove: 'M4 16c6 1 12-2 14-8l3-2-1 4c1 6-4 11-11 11H4zM8 21l1-4M13 10h.5',
  medal: 'M9 3l3 6 3-6M12 21a6 6 0 1 1 0-12 6 6 0 0 1 0 12zM12 12l1 2 2 .3-1.5 1.4.4 2.1L12 16.8 10.1 17.8l.4-2.1L9 14.3l2-.3z',
  scared: 'M12 21a9 9 0 1 1 0-18 9 9 0 0 1 0 18zM9 10h.5M15 10h.5M12 17a2.5 2.5 0 1 1 0-5 2.5 2.5 0 0 1 0 5z',
  wheel: 'M12 21a9 9 0 1 1 0-18 9 9 0 0 1 0 18zM12 12 12 3M12 12l7.8 4.5M12 12l-7.8 4.5M12 12l7.8-4.5M12 12 4.2 7.5M12 15a3 3 0 1 1 0-6 3 3 0 0 1 0 6z',
  tap: 'M9 21v-9a2 2 0 0 1 4 0v6M13 13l4-3a2 2 0 0 1 3 2.5L16 19a7 7 0 0 1-7 3zM5 4l1.5 1.5M9 2v3',
  chart: 'M4 20V6M4 20h16M8 16v-5M12 16V8M16 16v-8M8 11l4-3 4 1 4-4',
  book: 'M5 3h13v18H5zM5 3v18M9 7h6M9 11h6',
  pencil: 'M4 20l1-4L16.5 4.5a2.1 2.1 0 0 1 3 3L8 19zM14.5 6.5l3 3',
  up: 'M12 20V5M5 12l7-7 7 7',
  back: 'M9 6 4 11l5 5M4 11h10a6 6 0 0 1 0 12h-3',
  mirror: 'M12 3a7 7 0 0 1 7 7c0 5-7 9-7 9S5 15 5 10a7 7 0 0 1 7-7zM12 19v3',
  eye: 'M2 12s3.5-6 10-6 10 6 10 6-3.5 6-10 6S2 12 2 12zM12 15a3 3 0 1 1 0-6 3 3 0 0 1 0 6z',
  tent: 'M12 3 2 21h20zM12 12l-5 9h10z',
  clipboard: 'M6 4h12v17H6zM9 2h6v4H9zM9 11h6M9 15h6',
  tools: 'M14 7a4 4 0 0 1 5.6-3.6L16 7l2 2 3.6-3.6A4 4 0 0 1 18 11L8 21l-3-3zM5 15l4 4',
  store: 'M4 10v11h16V10M3 6l2-3h14l2 3a3 3 0 0 1-6 0 3 3 0 0 1-6 0 3 3 0 0 1-6 0zM9 21v-6h6v6',
  map: 'M8 4 3 6v14l5-2 8 2 5-2V4l-5 2zM8 4v14M16 6v14',
  trash: 'M4 7h16M9 7V3h6v4M6 7l1 14h10l1-14M10 11v6M14 11v6',
  hammer: 'M13 4l7 7-3 3-7-7zM10 11 3 18l3 3 7-7',
  brick: 'M3 6h18v12H3zM3 12h18M9 6v6M15 12v6M6 12v6M18 6v6',
  plug: 'M9 2v6M15 2v6M6 8h12v3a6 6 0 0 1-12 0zM12 17v5',
  wood: 'M4 17a4 4 0 0 1 0-8h13a3 3 0 0 1 0 6H8M4 17h14a3 3 0 0 0 0-6',
  bandage: 'M4 16 16 4a3 3 0 0 1 4 4L8 20a3 3 0 0 1-4-4zM10 10h.5M14 14h.5M12 12h.5',
  bat: 'M4 8c3-3 6-1 8 2 2-3 5-5 8-2-1 1-1 3 0 5-2-2-4-1-5 1l-3 4-3-4c-1-2-3-3-5-1 1-2 1-4 0-5z',
  dagger: 'M5 19l9-9M14 4l6 6-8 3-3-3zM5 15l4 4',
  candle: 'M9 11h6v10H9zM12 11V8M12 8c1.5-1.5 1.5-3.5 0-5-1.5 1.5-1.5 3.5 0 5z',
  bow: 'M6 3a9 9 0 0 1 0 18M6 3l12 9-12 9M18 12H8M8 12l3-3M8 12l3 3',
  scope: 'M4 20l6-6M13 5l6 6-3 3-6-6zM16 2l6 6M7 21h6',
  mask: 'M4 6c5 2 11 2 16 0v6c0 4-4 7-8 7S4 16 4 12zM8 11h.5M16 11h.5M9 16c2 1.5 4 1.5 6 0',
  snow: 'M12 2v20M4 6l16 12M20 6L4 18',
  soon: 'M5 12h13M13 6l6 6-6 6',
  hat: 'M5 18h14M7 18v-4a5 5 0 0 1 10 0v4M7 14h10',
  tree: 'M12 22v-6M12 16 6 10h4L7 5h10l-3 5h4z',
  calendar: 'M4 6h16v15H4zM4 10h16M8 3v4M16 3v4',
  sound: 'M4 10v4h4l6 5V5l-6 5zM17 9a4 4 0 0 1 0 6M19.5 6.5a8 8 0 0 1 0 11',
  shuffle: 'M3 6h4l10 12h4M21 6h-4l-3 3.6M3 18h4l3-3.6M17 18h4',
  doc: 'M7 3h7l4 4v14H7zM14 3v4h4',
  robot: 'M5 10h14v10H5zM12 10V5M9 5h6M9 15h.5M15 15h.5M9 18h6',
  feather: 'M20 4c-7 0-14 5-15 14l-1 2 2-1C15 18 20 11 20 4zM4 20C8 14 13 9 19 5',
  bubbles: 'M9 15a5 5 0 1 1 0-10 5 5 0 0 1 0 10zM18 20a3.5 3.5 0 1 1 0-7 3.5 3.5 0 0 1 0 7zM16 6a2.5 2.5 0 1 1 0-5 2.5 2.5 0 0 1 0 5z',
  volcano: 'M9 5h6l7 16H2zM12 5c0-2 3-2 3-4M15 1c2 1 2 3 0 4',
  anchor: 'M12 8V3M9 5h6M12 8v13M5 14a7 7 0 0 0 14 0M5 14l-2-3M5 14l3-1M19 14l2-3M19 14l-3-1',
  lotus: 'M12 20c-5 0-9-3-10-8 4 0 7 1 9 4-1-4 0-8 1-11 1 3 2 7 1 11 2-3 5-4 9-4-1 5-5 8-10 8z',
  stetho: 'M6 3v6a4 4 0 0 0 8 0V3M6 3H4M14 3h2M10 13v3a5 5 0 0 0 10 0v-2M20 11a2.5 2.5 0 1 1 0 5 2.5 2.5 0 0 1 0-5z',
  music: 'M9 18V5l11-2v13M9 18a3 3 0 1 1-6 0 3 3 0 0 1 6 0zM20 16a3 3 0 1 1-6 0 3 3 0 0 1 6 0z',
  gear: 'M12 15a3 3 0 1 1 0-6 3 3 0 0 1 0 6zM12 2v3M12 19v3M2 12h3M19 12h3M4.9 4.9l2.1 2.1M17 17l2.1 2.1M19.1 4.9 17 7M7 17l-2.1 2.1',
  pot: 'M6 10h12l-1.5 10h-9zM8 10a4 4 0 0 1 8 0M9 15h6',
  ghost: 'M6 21V11a6 6 0 0 1 12 0v10l-3-2.5L12 21l-3-2.5zM9.5 11h.5M14.5 11h.5',
  mountain: 'M3 20 10 7l4 6 3-4 4 11z',
  drum: 'M5 8a7 3 0 0 0 14 0 7 3 0 0 0-14 0zM5 8v8a7 3 0 0 0 14 0V8M5 12l7 3 7-3',
  comet: 'M14 14a4 4 0 1 1 6-6 4 4 0 0 1-6 6zM11 13 3 21M13 11 6 18M16 10 9 17',
  chain: 'M10 14a4 4 0 0 0 6 0l3-3a4 4 0 0 1-6-6l-1.5 1.5M14 10a4 4 0 0 0-6 0l-3 3a4 4 0 0 0 6 6l1.5-1.5',
  climb: 'M13 4a2 2 0 1 1 0 .01M12 8l-3 4 3 3v6M12 8l4 2 3-1M9 12l-4 2M15 15l3 3',
  egg: 'M12 21a7 7 0 0 1-7-7c0-5 4-11 7-11s7 6 7 11a7 7 0 0 1-7 7z',
  axe: 'M13 4c4 0 7 3 7 7l-6-1c0-2-1-4-3-5zM11 7 4 20l3 1 6-12',
  tornado: 'M4 4h16M6 8h12M8 12h8M10 16h5M11 20h3',
  abacus: 'M5 3v18M19 3v18M5 8h14M5 13h14M5 18h14M9 8h.5M14 13h.5M11 18h.5',
  owl: 'M6 4a6 6 0 0 1 12 0v9a6 6 0 0 1-12 0zM9 10a2 2 0 1 1 0 .01M15 10a2 2 0 1 1 0 .01M11 14h2l-1 2z',
  boar: 'M4 15c0-5 4-8 9-8h4l3 4-2 4c-4 3-10 3-14 0zM8 12h.5M17 11l2 5',
  statue: 'M12 3v4M9 5l6 2M10 7h4l1 9h-6zM8 21h8M10 16v5M14 16v5',
  goose: 'M7 20c5 0 9-3 9-8V7a3 3 0 0 1 5-2l-2 3c1 7-3 13-10 13zM8 16l-4 4M13 20l-1 2',
  brain: 'M9 4a4 4 0 0 1 3 2 4 4 0 0 1 7 3 4 4 0 0 1-2 6 4 4 0 0 1-5 3V6A4 4 0 0 1 9 4zM9 4a4 4 0 0 0-4 6 4 4 0 0 0 1 7 4 4 0 0 0 6 1',
  knife: 'M4 20l2-2M6 18C6 10 11 4 20 3c0 9-5 14-13 15z',
  clover: 'M12 12a3.5 3.5 0 1 1 3.5-3.5A3.5 3.5 0 0 1 12 12zM12 12a3.5 3.5 0 1 0-3.5 3.5A3.5 3.5 0 0 0 12 12zM12 12c0 4-1 7-3 9',
  globe: 'M12 21a9 9 0 1 1 0-18 9 9 0 0 1 0 18zM3 12h18M12 3c3 3 3 15 0 18M12 3c-3 3-3 15 0 18',
  pin: 'M12 21s-7-6-7-11a7 7 0 0 1 14 0c0 5-7 11-7 11zM12 13a3 3 0 1 1 0-6 3 3 0 0 1 0 6z',
  joker: 'M7 3h10v18H7zM9 8h.5M15 8h.5M9 16c2 2 4 2 6 0',
  inbox: 'M3 13l3-8h12l3 8v7H3zM3 13h6l1.5 2h3L15 13h6',
  salt: 'M9 8h6l1 13H8zM9 8V5h6v3M10 3h.5M14 3h.5M12 2h.5',
  users: 'M9 11a3.5 3.5 0 1 1 0-7 3.5 3.5 0 0 1 0 7zM3 20c0-3.5 2.7-5.5 6-5.5s6 2 6 5.5M16 5a3.5 3.5 0 0 1 0 7M18 14.7c2 .8 3 2.5 3 5.3',
  horn: 'M4 14v-4l12-4v12zM4 10H3v4h1M8 14v6h3v-5M18 9a3 3 0 0 1 0 6',
  snake: 'M5 19c8 0 3-6 8-6s3-6 7-6M20 7l-2-3M20 7l-4-1M7 19h.5',
  beads: 'M12 20a8 8 0 1 1 0-16 8 8 0 0 1 0 16zM12 4v.5M19 8h-.5M19 16h-.5M12 20v-.5M5 16h.5M5 8h.5',
  clapper: 'M3 10h18v10H3zM3 10l2-6 16 3-1 4M7 5l3 4M12 6l3 4M17 7l3 3',
  slot: 'M5 5h13v16H5zM8 9h7v6H8zM18 8l3-3M21 5v4M9 18h5',
  cactus: 'M10 21V8a2 2 0 0 1 4 0v13M10 12H7a2 2 0 0 1-2-2V8M14 15h3a2 2 0 0 0 2-2v-2M7 21h10',
  ogre: 'M6 8 4 3l5 3M18 8l2-5-5 3M5 10a7 7 0 0 1 14 0v4a7 7 0 0 1-14 0zM9 12h.5M15 12h.5M9 17l1.5-2L12 17l1.5-2L15 17',
  raccoon: 'M5 7 4 3l5 3M19 7l1-4-5 3M5 11a7 7 0 0 1 14 0c0 5-3 9-7 9s-7-4-7-9zM8 12h.5M16 12h.5M12 15v2',
  wrestle: 'M8 5a2 2 0 1 1 0 .01M16 5a2 2 0 1 1 0 .01M8 9l-3 5M8 9l4 3M16 9l3 5M16 9l-4 3M9 15l-2 6M15 15l2 6',
  thermo: 'M10 4a2 2 0 0 1 4 0v9.5a4.5 4.5 0 1 1-4 0zM12 9v8',
  question: 'M12 21a9 9 0 1 1 0-18 9 9 0 0 1 0 18zM9.5 9.5A2.5 2.5 0 1 1 12 12v2M12 17.5v.5',
  phone: 'M8 2h8v20H8zM11 18h2',
  arm: 'M7 21V11a5 5 0 0 1 10 0v2l4 1-1 7zM7 17h13',
  moai: 'M8 3h8v10l-2 8H10L8 13zM9 9h6M11 16h2',
  crystal: 'M12 17a6 6 0 1 1 0-12 6 6 0 0 1 0 12zM8 21h8M10 17l-1 4M14 17l1 4',
  gi: 'M8 3 4 8l4 3v10h8V11l4-3-4-5-4 4zM8 14h8',
  billiard: 'M12 21a9 9 0 1 1 0-18 9 9 0 0 1 0 18zM12 13a4 4 0 1 1 0-8 4 4 0 0 1 0 8zM12 10.5h.5',
};

const FILLED = new Set(['star', 'play', 'dot', 'heart']);
const SPRITES = { gem: '/minigames/gem.webp', coin: '/minigames/coin.webp' };
const WORDS = {
  gem: 'gems', coin: 'coins', flame: 'embers', bolt: 'energy', star: 'stars',
  lock: 'locked', unlock: 'unlocked', check: '', x: '', play: '', trophy: 'trophy',
  heart: 'HP', ticket: 'tokens', clock: '', timer: '', skull: '', crown: '',
};

export function uiIcon(name, cls = '') {
  if (SPRITES[name]) {
    return '<img class="ui-ico-img ' + cls + '" src="' + SPRITES[name] + '" alt="" aria-hidden="true">';
  }
  const d = P[name] || P.sparkles;
  const fill = FILLED.has(name) ? 'currentColor' : 'none';
  return '<svg class="ui-ico ' + cls + '" viewBox="0 0 24 24" fill="' + fill +
    '" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="' + d + '"/></svg>';
}

const TOKEN_RE = /\[\[ico:([a-z]+)(?:-([a-z]+))?\]\]/g;

export function iconTokenText(text) {
  return String(text == null ? '' : text).replace(TOKEN_RE, (m, name) => {
    const w = WORDS[name];
    return w ? ' ' + w + ' ' : ' ';
  }).replace(/[ \t]{2,}/g, ' ').replace(/ ([,.!?:;])/g, '$1').trim();
}

function tokenNode(name, color) {
  const wrap = document.createElement('span');
  wrap.className = 'ui-ico-wrap' + (color ? ' ico-' + color : '');
  wrap.innerHTML = uiIcon(name);
  return wrap;
}

function convertTextNode(node) {
  const text = node.nodeValue;
  if (!text || text.indexOf('[[ico:') < 0) return;
  const parent = node.parentNode;
  if (!parent) return;
  const tag = parent.nodeName;
  if (tag === 'OPTION' || tag === 'SCRIPT' || tag === 'STYLE' || tag === 'TEXTAREA') {
    node.nodeValue = iconTokenText(text);
    return;
  }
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

const CANVAS_SPRITES = { gem: '/minigames/gem.webp', coin: '/minigames/coin.webp', bomb: '/minigames/mole-bomb.webp' };
const canvasImgCache = {};
export function drawCanvasIcon(ctx, name, x, y, size, color) {
  const base = String(name || '').replace(/\[\[ico:|\]\]/g, '').split('-')[0];
  if (CANVAS_SPRITES[base] && typeof Image !== 'undefined') {
    let img = canvasImgCache[base];
    if (!img) { img = new Image(); img.src = CANVAS_SPRITES[base]; canvasImgCache[base] = img; }
    if (img.complete && img.naturalWidth > 0) {
      ctx.drawImage(img, x - size / 2, y - size / 2, size, size);
      return;
    }
  }
  const d = P[base] || P.sparkles;
  ctx.save();
  ctx.translate(x - size / 2, y - size / 2);
  ctx.scale(size / 24, size / 24);
  ctx.strokeStyle = color || ctx.fillStyle || '#451a03';
  ctx.fillStyle = color || ctx.fillStyle || '#451a03';
  ctx.lineWidth = 2;
  ctx.lineCap = 'round';
  ctx.lineJoin = 'round';
  const path = new Path2D(d);
  if (FILLED.has(base)) ctx.fill(path); else ctx.stroke(path);
  ctx.restore();
}
