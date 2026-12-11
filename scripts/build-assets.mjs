// Generates assets/header.svg: the mikehuebner.com landing (glow, headline, ⌘K palette) as one image.
// Run: node scripts/build-assets.mjs
import { readFileSync, writeFileSync, mkdirSync } from 'node:fs';

const MARKS = JSON.parse(readFileSync(new URL('brand-marks.json', import.meta.url), 'utf8'));
const out = new URL('../assets/', import.meta.url);
mkdirSync(out, { recursive: true });

const SANS = `-apple-system, BlinkMacSystemFont, 'Segoe UI', Inter, Roboto, Helvetica, Arial, sans-serif`;
const MONO = `ui-monospace, SFMono-Regular, Menlo, Monaco, Consolas, 'Liberation Mono', monospace`;
const BG = '#05050a';
const INK = '#ececf6';
const MUTED = '#a3a5cc';
const PHRASES = ['products', 'experiences', 'startups', 'apps', 'teams'];
const ITEMS = [
  { brand: 'arrived', title: 'Arrived', tag: 'Latest work', color: '#4590ec' },
  { brand: 'vegas', title: 'Vegas.com', tag: 'Work', color: '#f48721' },
  { brand: 'xpanse', title: 'Xpanse', tag: 'Work', color: '#5166fe' },
  { brand: 'zeacon', title: 'Zeacon', tag: 'Work', color: '#ea000a' },
  { icon: 'M', title: 'About', tag: 'Me', color: '#b9a8ff' },
  { icon: 'G', title: 'GitHub', tag: 'Code ↗', color: '#c9d1d9' },
  { icon: '@', title: 'Say hi', tag: 'Contact', color: '#ffd36b' },
];

const esc = (s) => s.replace(/&/g, '&amp;').replace(/</g, '&lt;');

// Layout
const W = 800;
const CX = W / 2;
const P = { w: 560, x: (W - 560) / 2, y: 286, search: 54, row: 46, pad: 8 };
P.h = P.search + 1 + P.pad * 2 + P.row * ITEMS.length;
const H = P.y + P.h + 56;

const STEP = 2.6;
const TOTAL = STEP * PHRASES.length;
const blobs = [
  { c: '#7cf7d4', x: 240, y: 70, r: 180, d: 0 },
  { c: '#ff7ab6', x: 600, y: 60, r: 180, d: -6 },
  { c: '#5bb8ff', x: 70, y: H - 120, r: 190, d: -11 },
  { c: '#8b7bff', x: 690, y: H - 170, r: 170, d: -3 },
];

function tile(item, x, y, s = 26) {
  const base = `<rect x="${x}" y="${y}" width="${s}" height="${s}" rx="7" fill="${item.color}"/>`;
  if (!item.brand) {
    return base + `<text x="${x + s / 2}" y="${y + 18}" text-anchor="middle" fill="#07070b" style="font: 700 13px ${MONO}">${esc(item.icon)}</text>`;
  }
  const { d, box, flipY } = MARKS[item.brand];
  const [bx, by, bw, bh] = box;
  const pad = 6;
  const flip = flipY ? ` transform="translate(0 ${2 * by + bh}) scale(1 -1)"` : '';
  return base + `<svg x="${x + pad}" y="${y + pad}" width="${s - 2 * pad}" height="${s - 2 * pad}" viewBox="${bx} ${by} ${bw} ${bh}"><g fill="#fff"${flip}>${d.map((p) => `<path d="${p}"/>`).join('')}</g></svg>`;
}

function palette() {
  const { x, y, w, h, search, row, pad } = P;
  const listY = y + search + 1 + pad;
  const rows = ITEMS.map((it, i) => {
    const ry = listY + i * row;
    const mid = ry + row / 2;
    return `
    ${tile(it, x + 16, mid - 13)}
    <text x="${x + 54}" y="${mid + 5}" fill="${INK}" style="font: 500 15px ${SANS}">${esc(it.title)}</text>
    <text x="${x + w - 16}" y="${mid + 4}" text-anchor="end" fill="${MUTED}" style="font: 400 11px ${MONO}">${esc(it.tag)}</text>`;
  }).join('');

  return `
  <g>
    <rect x="${x}" y="${y}" width="${w}" height="${h}" rx="18" fill="#0a0a12" fill-opacity=".88"/>
    <rect x="${x}" y="${y}" width="${w}" height="${h}" rx="18" fill="url(#palGlow)"/>
    <rect x="${x + .5}" y="${y + .5}" width="${w - 1}" height="${h - 1}" rx="17.5" fill="none" stroke="#fff" stroke-opacity=".13"/>
    <text x="${x + 18}" y="${y + 33}" fill="#ff7ab6" style="font: 700 14px ${MONO}">❯</text>
    <rect class="caret" x="${x + 38}" y="${y + 18}" width="1.6" height="18" rx=".8" fill="#ff7ab6"/>
    <text x="${x + 46}" y="${y + 33}" fill="#9fa1c8" style="font: 400 15px ${SANS}">Search Mike…</text>
    <rect x="${x + w - 46}" y="${y + 17}" width="30" height="20" rx="5" fill="#fff" fill-opacity=".05" stroke="#fff" stroke-opacity=".16"/>
    <text x="${x + w - 31}" y="${y + 31}" text-anchor="middle" fill="#c9cbe8" style="font: 600 10px ${MONO}">⌘K</text>
    <rect x="${x}" y="${y + search}" width="${w}" height="1" fill="#fff" fill-opacity=".08"/>${rows}
  </g>`;
}

const svg = `
<svg xmlns="http://www.w3.org/2000/svg" width="${W}" height="${H}" viewBox="0 0 ${W} ${H}" role="img" aria-label="Mike Huebner, product engineer and designer. I build products: iOS, Android and web, and the teams and plans behind them. Work: Arrived, Vegas.com, Xpanse, Zeacon.">
  <style>
    .hl { font: 800 62px ${SANS}; letter-spacing: -0.045em; text-anchor: middle; fill: url(#ink); filter: url(#glow);
          opacity: 0; animation: cycle ${TOTAL}s cubic-bezier(.2,.8,.2,1) infinite both; }
    .blob { animation: drift 16s ease-in-out infinite alternate; transform-box: fill-box; transform-origin: center; }
    .caret { animation: blink 1.1s steps(1) infinite; }
    @keyframes cycle {
      0%   { opacity: 0; transform: translateY(16px); }
      4%   { opacity: 1; transform: none; }
      17%  { opacity: 1; transform: none; }
      20%  { opacity: 0; transform: translateY(-16px); }
      100% { opacity: 0; }
    }
    @keyframes drift { from { transform: translate(-18px, 6px) scale(.94); } to { transform: translate(18px, -6px) scale(1.06); } }
    @keyframes blink { 50% { opacity: 0; } }
    @media (prefers-reduced-motion: reduce) {
      .hl, .blob, .caret { animation: none; }
      .first { opacity: 1; }
    }
  </style>
  <defs>
    <clipPath id="card"><rect width="${W}" height="${H}" rx="22"/></clipPath>
    <pattern id="px" width="7" height="7" patternUnits="userSpaceOnUse"><rect x="1" y="1" width="5" height="5" fill="#fff"/></pattern>
    <mask id="grid"><rect width="${W}" height="${H}" fill="url(#px)"/></mask>
    ${blobs.map((b, i) => `<radialGradient id="b${i}"><stop offset="0" stop-color="${b.c}" stop-opacity=".95"/><stop offset=".5" stop-color="${b.c}" stop-opacity=".32"/><stop offset="1" stop-color="${b.c}" stop-opacity="0"/></radialGradient>`).join('\n    ')}
    <radialGradient id="veil" cx="50%" cy="45%" r="75%"><stop offset=".3" stop-color="${BG}" stop-opacity=".1"/><stop offset="1" stop-color="${BG}" stop-opacity=".7"/></radialGradient>
    <radialGradient id="palGlow" cx="45%" cy="85%" r="55%"><stop offset="0" stop-color="#5b4bd6" stop-opacity=".28"/><stop offset="1" stop-color="#5b4bd6" stop-opacity="0"/></radialGradient>
    <radialGradient id="hlGlow" cx="50%" cy="50%" r="50%"><stop offset="0" stop-color="#8b7bff" stop-opacity=".35"/><stop offset="1" stop-color="#8b7bff" stop-opacity="0"/></radialGradient>
    <linearGradient id="ink" x1="0" y1="0" x2="0" y2="1"><stop offset=".2" stop-color="#ffffff"/><stop offset="1" stop-color="#c9c4f0"/></linearGradient>
    <filter id="glow" x="-10%" y="-40%" width="120%" height="180%"><feDropShadow dx="0" dy="0" stdDeviation="14" flood-color="#8b7bff" flood-opacity=".4"/></filter>
  </defs>
  <g clip-path="url(#card)">
    <rect width="${W}" height="${H}" fill="${BG}"/>
    <rect width="${W}" height="${H}" fill="url(#px)" opacity=".035"/>
    <g mask="url(#grid)" shape-rendering="crispEdges">
      ${blobs.map((b, i) => `<circle class="blob" style="animation-delay:${b.d}s" cx="${b.x}" cy="${b.y}" r="${b.r}" fill="url(#b${i})"/>`).join('\n      ')}
    </g>
    <rect width="${W}" height="${H}" fill="url(#veil)"/>
    <ellipse cx="${CX}" cy="170" rx="260" ry="70" fill="url(#hlGlow)"/>
    <text x="${CX}" y="104" text-anchor="middle" fill="${INK}" opacity=".85" style="font: 500 12px ${MONO}; letter-spacing: .32em">MIKE HUEBNER • PRODUCT ENGINEER &amp; DESIGNER</text>
    ${PHRASES.map((w, i) => `<text class="hl${i ? '' : ' first'}" style="animation-delay:${(i * STEP).toFixed(1)}s" x="${CX}" y="184">I build ${w}</text>`).join('\n    ')}
    <text x="${CX}" y="230" text-anchor="middle" fill="#c9cbe8" style="font: 400 16px ${SANS}">iOS, Android &amp; web, and the teams and plans behind them.</text>
    ${palette()}
  </g>
  <rect x=".5" y=".5" width="${W - 1}" height="${H - 1}" rx="21.5" fill="none" stroke="#fff" stroke-opacity=".08"/>
</svg>`;

writeFileSync(new URL('header.svg', out), svg.trim() + '\n');
console.log(`wrote assets/header.svg (${W}×${H})`);
