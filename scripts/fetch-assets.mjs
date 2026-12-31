import fs from 'fs';
import path from 'path';
import crypto from 'crypto';
import { fileURLToPath } from 'url';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const ROOT = path.resolve(__dirname, '..');
const PUBLIC_ASSETS = path.join(ROOT, 'public', 'assets');
const MODELS_DIR = path.join(PUBLIC_ASSETS, 'models');
const BOARD_DIR = path.join(PUBLIC_ASSETS, 'board');
const CARDS_DIR = path.join(PUBLIC_ASSETS, 'cards');
const MANIFEST_PATH = path.join(PUBLIC_ASSETS, 'manifest.json');
const FORCE = process.argv.includes('--force');

for (const dir of [MODELS_DIR, BOARD_DIR, CARDS_DIR]) {
  fs.mkdirSync(dir, { recursive: true });
}

function sha256(buf) {
  return crypto.createHash('sha256').update(buf).digest('hex');
}

function isValidGlb(buf) {
  return (
    buf.length > 1024 &&
    buf[0] === 0x67 && // g
    buf[1] === 0x6c && // l
    buf[2] === 0x54 && // T
    buf[3] === 0x46    // F
  );
}

async function downloadWithTimeout(url, timeoutMs = 20000) {
  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), timeoutMs);
  try {
    const res = await fetch(url, {
      redirect: 'follow',
      signal: controller.signal,
      headers: {
        'User-Agent': 'BloodAndGloryRagnarok-AssetFetcher/1.0',
      },
    });
    if (!res.ok) throw new Error(`HTTP ${res.status}`);
    const arrayBuf = await res.arrayBuffer();
    return Buffer.from(arrayBuf);
  } finally {
    clearTimeout(timer);
  }
}

const MODEL_SPECS = [
  {
    key: 'warrior',
    filename: 'warrior.glb',
    targetHeight: 0.78,
    rotationY: 0,
    license: 'CC0-1.0',
    urls: [
      'https://mint.gg/free-3d-models/download/low-poly-viking.glb',
      'https://raw.githubusercontent.com/trebeljahr/quaternius-showcase/main/public/glb/single_knight_pack/KnightCharacter.glb',
    ],
  },
  {
    key: 'leader',
    filename: 'leader.glb',
    targetHeight: 1.05,
    rotationY: 0,
    license: 'CC0-1.0',
    urls: [
      'https://mint.gg/free-3d-models/download/odin-norse-god.glb',
      'https://raw.githubusercontent.com/trebeljahr/quaternius-showcase/main/public/glb/modular_men/King.glb',
    ],
  },
  {
    key: 'ship',
    filename: 'ship.glb',
    targetHeight: 0.72,
    rotationY: Math.PI / 2,
    license: 'CC0-1.0',
    urls: [
      'https://raw.githubusercontent.com/trebeljahr/quaternius-showcase/main/public/glb/ships_pack/Viking_boat.glb',
      'https://mint.gg/free-3d-models/download/viking-longship.glb',
    ],
  },
  {
    key: 'troll',
    filename: 'troll.glb',
    targetHeight: 1.25,
    rotationY: 0,
    license: 'CC0-1.0',
    urls: ['https://mint.gg/free-3d-models/download/low-poly-troll.glb'],
  },
  {
    key: 'mountain_giant',
    filename: 'mountain_giant.glb',
    targetHeight: 1.48,
    rotationY: 0,
    license: 'CC0-1.0',
    urls: ['https://mint.gg/free-3d-models/download/low-poly-golem.glb'],
  },
  {
    key: 'fenrir',
    filename: 'fenrir.glb',
    targetHeight: 0.92,
    rotationY: 0,
    license: 'CC0-1.0',
    urls: [
      'https://raw.githubusercontent.com/trebeljahr/quaternius-showcase/main/public/glb/animals_pack/Wolf.glb',
      'https://mint.gg/free-3d-models/download/low-poly-wolf.glb',
    ],
  },
  {
    key: 'sea_serpent',
    filename: 'sea_serpent.glb',
    targetHeight: 1.15,
    rotationY: 0,
    license: 'CC0-1.0',
    urls: [
      'https://raw.githubusercontent.com/trebeljahr/quaternius-showcase/main/public/glb/easy_enemies_pack/Snake_angry.glb',
    ],
  },
  {
    key: 'valkyrie',
    filename: 'valkyrie.glb',
    targetHeight: 1.18,
    rotationY: 0,
    license: 'CC0-1.0',
    urls: [
      'https://mint.gg/free-3d-models/download/valkyrie-warrior.glb',
      'https://raw.githubusercontent.com/trebeljahr/quaternius-showcase/main/public/glb/modular_women/Soldier.glb',
    ],
  },
  {
    key: 'fire_giant',
    filename: 'fire_giant.glb',
    targetHeight: 1.56,
    rotationY: 0,
    license: 'CC0-1.0',
    urls: ['https://mint.gg/free-3d-models/download/armored-demon-lord.glb'],
  },
];

async function fetchModels() {
  const modelsManifest = {};
  for (const spec of MODEL_SPECS) {
    const outPath = path.join(MODELS_DIR, spec.filename);
    const relUrl = `/assets/models/${spec.filename}`;

    if (fs.existsSync(outPath) && !FORCE) {
      const existing = fs.readFileSync(outPath);
      if (isValidGlb(existing)) {
        console.log(`  [KEEP] ${spec.key} (${(existing.length / 1024).toFixed(1)} KB existing)`);
        modelsManifest[spec.key] = {
          url: relUrl,
          targetHeight: spec.targetHeight,
          rotationY: spec.rotationY,
          license: spec.license,
          source: 'local-existing',
          available: true,
          bytes: existing.length,
          sha256: sha256(existing),
          proceduralFallback: true,
        };
        continue;
      }
    }

    let downloaded = false;
    let lastError = 'no-url';
    for (const url of spec.urls) {
      try {
        process.stdout.write(`  [FETCH] ${spec.key} <- ${url} ... `);
        const buf = await downloadWithTimeout(url, 22000);
        if (!isValidGlb(buf)) {
          throw new Error(`Invalid GLB header (${buf.length} bytes)`);
        }
        fs.writeFileSync(outPath, buf);
        console.log(`OK (${(buf.length / 1024).toFixed(1)} KB)`);
        modelsManifest[spec.key] = {
          url: relUrl,
          targetHeight: spec.targetHeight,
          rotationY: spec.rotationY,
          license: spec.license,
          source: url,
          available: true,
          bytes: buf.length,
          sha256: sha256(buf),
          proceduralFallback: true,
        };
        downloaded = true;
        break;
      } catch (err) {
        lastError = err instanceof Error ? err.message : String(err);
        console.log(`FAIL (${lastError})`);
      }
    }

    if (!downloaded) {
      console.log(`  [FALLBACK] ${spec.key} -> procedural Three.js mesh`);
      modelsManifest[spec.key] = {
        url: relUrl,
        targetHeight: spec.targetHeight,
        rotationY: spec.rotationY,
        license: 'Procedural-MIT',
        source: `fallback:${lastError}`,
        available: false,
        bytes: 0,
        sha256: null,
        proceduralFallback: true,
      };
    }
  }
  return modelsManifest;
}

// =============================================================================
// High-resolution Board & Clan Sheet SVG Generators (explicit px width/height)
// =============================================================================

function writeSvgIfNeeded(outPath, content) {
  if (fs.existsSync(outPath) && !FORCE) {
    const existing = fs.readFileSync(outPath);
    return { bytes: existing.length, sha256: sha256(existing), kept: true };
  }
  fs.writeFileSync(outPath, content, 'utf8');
  const buf = Buffer.from(content, 'utf8');
  return { bytes: buf.length, sha256: sha256(buf), kept: false };
}

function worldToMapPx(x, z) {
  return [((x + 5) / 10) * 2048, ((z + 5) / 10) * 2048];
}

function makeWedgePath(cx, cy, rInner, rOuter, startDeg, endDeg, steps = 16, seed = 1) {
  const pts = [];
  const toRad = (d) => (d * Math.PI) / 180;
  for (let i = 0; i <= steps; i++) {
    const t = i / steps;
    const deg = startDeg + (endDeg - startDeg) * t;
    const wobble = Math.sin(t * Math.PI * 5 + seed * 1.7) * 22 + Math.cos(t * Math.PI * 3 + seed) * 14;
    const r = rOuter + wobble * (i === 0 || i === steps ? 0.2 : 1);
    pts.push(`${(cx + Math.cos(toRad(deg)) * r).toFixed(1)},${(cy + Math.sin(toRad(deg)) * r).toFixed(1)}`);
  }
  for (let i = steps; i >= 0; i--) {
    const t = i / steps;
    const deg = startDeg + (endDeg - startDeg) * t;
    const r = rInner + Math.sin(t * Math.PI * 3 + seed * 2.1) * 8;
    pts.push(`${(cx + Math.cos(toRad(deg)) * r).toFixed(1)},${(cy + Math.sin(toRad(deg)) * r).toFixed(1)}`);
  }
  return `M ${pts[0]} L ${pts.slice(1).join(' L ')} Z`;
}

function buildMidgardMapSvg() {
  const cx = 1024;
  const cy = 1024;

  const provinces = [
    { id: 'alfheim_west', label: 'SKOGHOLM', region: 'ALFHEIM', a0: -180, a1: -135, x: -2.7, z: -1.12, fill: 'url(#alfheimGrad)', accent: '#62b37c', rune: 'ᚲ', seed: 1 },
    { id: 'alfheim_north', label: 'NORDFELL', region: 'ALFHEIM', a0: -135, a1: -90, x: -1.12, z: -2.7, fill: 'url(#alfheimGrad)', accent: '#62b37c', rune: 'ᛟ', seed: 2 },
    { id: 'alfheim_east', label: 'ELVENDALE', region: 'ALFHEIM', a0: -90, a1: -45, x: 1.12, z: -2.7, fill: 'url(#alfheimGrad)', accent: '#62b37c', rune: 'ᛇ', seed: 3 },
    { id: 'jotun_north', label: 'HRIMCRAG', region: 'JOTUNHEIM', a0: -45, a1: 0, x: 2.7, z: -1.12, fill: 'url(#jotunGrad)', accent: '#7fb3d5', rune: 'ᛁ', seed: 4 },
    { id: 'jotun_east', label: 'FROSTPEAK', region: 'JOTUNHEIM', a0: 0, a1: 45, x: 2.7, z: 1.12, fill: 'url(#jotunGrad)', accent: '#7fb3d5', rune: 'ᚺ', seed: 5 },
    { id: 'jotun_south', label: 'GLACIERHOLD', region: 'JOTUNHEIM', a0: 45, a1: 90, x: 1.12, z: 2.7, fill: 'url(#jotunGrad)', accent: '#7fb3d5', rune: 'ᛏ', seed: 6 },
    { id: 'muspel_east', label: 'ASHREACH', region: 'MUSPELHEIM', a0: 90, a1: 135, x: -1.12, z: 2.7, fill: 'url(#muspelGrad)', accent: '#e06c4d', rune: 'ᛊ', seed: 7 },
    { id: 'muspel_south', label: 'SURTRS GATE', region: 'MUSPELHEIM', a0: 135, a1: 180, x: -2.7, z: 1.12, fill: 'url(#muspelGrad)', accent: '#e06c4d', rune: 'ᚦ', seed: 8 },
  ];

  const fjords = [
    { label: 'WOLF FJORD', x: -3.01, z: -3.01 },
    { label: 'FROST FJORD', x: 3.01, z: -3.01 },
    { label: 'STORM FJORD', x: 3.01, z: 3.01 },
    { label: 'ASH FJORD', x: -3.01, z: 3.01 },
  ];

  const runesRing = 'ᚠᚢᚦᚨᚱᚲᚷᚹᚺᚾᛁᛃᛇᛈᛉᛊᛏᛒᛖᛗᛚᛜᛞᛟᚠᚢᚦᚨᚱᚲᚷᚹᚺᚾᛁᛃ';
  let runeMarks = '';
  for (let i = 0; i < runesRing.length; i++) {
    const angle = (i / runesRing.length) * Math.PI * 2 - Math.PI / 2;
    const rx = cx + Math.cos(angle) * 972;
    const ry = cy + Math.sin(angle) * 972;
    const deg = (angle * 180) / Math.PI + 90;
    runeMarks += `<text x="${rx.toFixed(1)}" y="${ry.toFixed(1)}" transform="rotate(${deg.toFixed(1)} ${rx.toFixed(1)} ${ry.toFixed(1)})" fill="#c9a255" font-size="30" font-family="serif" text-anchor="middle" opacity="0.72">${runesRing[i]}</text>`;
  }

  let waveLines = '';
  for (let r = 820; r <= 930; r += 36) {
    waveLines += `<circle cx="${cx}" cy="${cy}" r="${r}" fill="none" stroke="#3c6782" stroke-width="2" stroke-dasharray="28 18 10 18" opacity="0.45"/>`;
  }

  let wedgesSvg = '';
  for (const p of provinces) {
    const pathD = makeWedgePath(cx, cy, 290, 775, p.a0, p.a1, 18, p.seed);
    const [px, py] = worldToMapPx(p.x, p.z);
    // Decorative mountain / tree glyphs around province label
    const ridgeX = px + (px > cx ? 75 : -75);
    const ridgeY = py - 88;
    wedgesSvg += `
      <g>
        <path d="${pathD}" fill="${p.fill}" stroke="#d6b26a" stroke-width="5" stroke-linejoin="round" opacity="0.96"/>
        <path d="${makeWedgePath(cx, cy, 305, 750, p.a0 + 2, p.a1 - 2, 12, p.seed)}" fill="none" stroke="#1a120c" stroke-width="3" stroke-dasharray="14 10" opacity="0.45"/>
        <!-- Decorative hills/peaks -->
        <g opacity="0.38" stroke="#e8dcc4" fill="none" stroke-width="2.5">
          <path d="M ${ridgeX - 42} ${ridgeY + 26} L ${ridgeX - 10} ${ridgeY - 18} L ${ridgeX + 18} ${ridgeY + 26}"/>
          <path d="M ${ridgeX - 4} ${ridgeY + 26} L ${ridgeX + 26} ${ridgeY - 10} L ${ridgeX + 54} ${ridgeY + 26}"/>
        </g>
        <!-- Village ring halo -->
        <circle cx="${px.toFixed(1)}" cy="${py.toFixed(1)}" r="102" fill="rgba(18,13,9,0.38)" stroke="${p.accent}" stroke-width="4" stroke-dasharray="12 8"/>
        <circle cx="${px.toFixed(1)}" cy="${py.toFixed(1)}" r="88" fill="none" stroke="#e2b659" stroke-width="1.5" opacity="0.55"/>
        <text x="${px.toFixed(1)}" y="${(py - 118).toFixed(1)}" fill="${p.accent}" font-family="serif" font-size="22" font-weight="700" letter-spacing="4" text-anchor="middle">${p.region}</text>
        <text x="${px.toFixed(1)}" y="${(py + 136).toFixed(1)}" fill="#f2e4c6" font-family="serif" font-size="28" font-weight="700" letter-spacing="2.5" text-anchor="middle">${p.label}</text>
        <text x="${px.toFixed(1)}" y="${(py + 12).toFixed(1)}" fill="${p.accent}" font-family="serif" font-size="68" opacity="0.42" text-anchor="middle">${p.rune}</text>
      </g>`;
  }

  let fjordSvg = '';
  for (const f of fjords) {
    const [fx, fy] = worldToMapPx(f.x, f.z);
    fjordSvg += `
      <g>
        <circle cx="${fx.toFixed(1)}" cy="${fy.toFixed(1)}" r="138" fill="url(#fjordGlow)" stroke="#7ab3d4" stroke-width="3" stroke-dasharray="10 10" opacity="0.88"/>
        <path d="M ${fx - 52} ${fy - 12} Q ${fx - 26} ${fy - 26} ${fx} ${fy - 12} T ${fx + 52} ${fy - 12}" fill="none" stroke="#b3daf0" stroke-width="3" opacity="0.55"/>
        <path d="M ${fx - 40} ${fy + 16} Q ${fx - 20} ${fy + 4} ${fx} ${fy + 16} T ${fx + 40} ${fy + 16}" fill="none" stroke="#b3daf0" stroke-width="2.5" opacity="0.45"/>
        <text x="${fx.toFixed(1)}" y="${(fy + 84).toFixed(1)}" fill="#d3ebf8" font-family="serif" font-size="24" font-weight="700" letter-spacing="3" text-anchor="middle">${f.label}</text>
      </g>`;
  }

  // Golden Yggdrasil roots radiating out to all 8 provinces
  let rootsSvg = '';
  for (let i = 0; i < 8; i++) {
    const a = ((i * 45 - 157.5) * Math.PI) / 180;
    const x2 = cx + Math.cos(a) * 320;
    const y2 = cy + Math.sin(a) * 320;
    const cpx = cx + Math.cos(a + 0.14) * 195;
    const cpy = cy + Math.sin(a + 0.14) * 195;
    rootsSvg += `<path d="M ${cx} ${cy} Q ${cpx.toFixed(1)} ${cpy.toFixed(1)} ${x2.toFixed(1)} ${y2.toFixed(1)}" stroke="#cfa05c" stroke-width="11" stroke-linecap="round" fill="none" opacity="0.72"/>`;
    rootsSvg += `<path d="M ${cx} ${cy} Q ${cpx.toFixed(1)} ${cpy.toFixed(1)} ${x2.toFixed(1)} ${y2.toFixed(1)}" stroke="#f0ce7c" stroke-width="3.5" stroke-linecap="round" fill="none" opacity="0.85"/>`;
  }

  return `<?xml version="1.0" encoding="UTF-8"?>
<svg xmlns="http://www.w3.org/2000/svg" width="2048" height="2048" viewBox="0 0 2048 2048">
  <defs>
    <radialGradient id="seaGrad" cx="50%" cy="50%" r="70%">
      <stop offset="0%" stop-color="#1e3c52"/>
      <stop offset="65%" stop-color="#14293a"/>
      <stop offset="100%" stop-color="#0b1824"/>
    </radialGradient>
    <radialGradient id="alfheimGrad" cx="50%" cy="50%" r="65%">
      <stop offset="0%" stop-color="#2e4d36"/>
      <stop offset="100%" stop-color="#1d3222"/>
    </radialGradient>
    <radialGradient id="jotunGrad" cx="50%" cy="50%" r="65%">
      <stop offset="0%" stop-color="#354b5c"/>
      <stop offset="100%" stop-color="#1f2f3d"/>
    </radialGradient>
    <radialGradient id="muspelGrad" cx="50%" cy="50%" r="65%">
      <stop offset="0%" stop-color="#4e2e24"/>
      <stop offset="100%" stop-color="#2c1914"/>
    </radialGradient>
    <radialGradient id="yggGrad" cx="50%" cy="50%" r="55%">
      <stop offset="0%" stop-color="#4e3f24"/>
      <stop offset="55%" stop-color="#2b2619"/>
      <stop offset="100%" stop-color="#1a1711"/>
    </radialGradient>
    <radialGradient id="fjordGlow" cx="50%" cy="50%" r="55%">
      <stop offset="0%" stop-color="#275573" stop-opacity="0.9"/>
      <stop offset="100%" stop-color="#0f2333" stop-opacity="0.35"/>
    </radialGradient>
    <linearGradient id="frameGold" x1="0%" y1="0%" x2="100%" y2="100%">
      <stop offset="0%" stop-color="#b88946"/>
      <stop offset="50%" stop-color="#f0ce7c"/>
      <stop offset="100%" stop-color="#7c5622"/>
    </linearGradient>
    <filter id="grain" x="0%" y="0%" width="100%" height="100%">
      <feTurbulence type="fractalNoise" baseFrequency="0.65" numOctaves="3" stitchTiles="stitch" result="noise"/>
      <feColorMatrix type="saturate" values="0" in="noise" result="gray"/>
      <feBlend mode="multiply" in="SourceGraphic" in2="gray"/>
    </filter>
  </defs>

  <!-- Deep Nordic Sea Background -->
  <rect width="2048" height="2048" fill="url(#seaGrad)"/>
  ${waveLines}

  <!-- Faint Compass Rose Lines -->
  <g stroke="#4b728c" stroke-width="2" opacity="0.24">
    <line x1="0" y1="${cy}" x2="2048" y2="${cy}"/>
    <line x1="${cx}" y1="0" x2="${cx}" y2="2048"/>
    <line x1="0" y1="0" x2="2048" y2="2048"/>
    <line x1="2048" y1="0" x2="0" y2="2048"/>
  </g>

  <!-- Midgard Shoreline Shadow -->
  <circle cx="${cx}" cy="${cy}" r="802" fill="rgba(5,12,18,0.68)"/>

  <!-- Outer Land Provinces -->
  ${wedgesSvg}

  <!-- Corner Fjord Docks -->
  ${fjordSvg}

  <!-- Central Yggdrasil Sanctuary -->
  <circle cx="${cx}" cy="${cy}" r="292" fill="url(#yggGrad)" stroke="#e2b659" stroke-width="8"/>
  <circle cx="${cx}" cy="${cy}" r="258" fill="none" stroke="#9b7534" stroke-width="3" stroke-dasharray="16 10"/>
  ${rootsSvg}
  <!-- World Tree Crown -->
  <circle cx="${cx}" cy="${cy}" r="118" fill="#1e3523" stroke="#e2b659" stroke-width="4" opacity="0.92"/>
  <circle cx="${cx}" cy="${cy}" r="76" fill="#2c4e31" stroke="#f0ce7c" stroke-width="2.5" opacity="0.92"/>
  <circle cx="${cx}" cy="${cy}" r="28" fill="#d9a646" opacity="0.95"/>
  <text x="${cx}" y="${cy + 195}" fill="#f0ce7c" font-family="serif" font-size="36" font-weight="800" letter-spacing="8" text-anchor="middle">YGGDRASIL</text>

  <!-- Outer Runic Frame Border -->
  <rect x="24" y="24" width="2000" height="2000" fill="none" stroke="url(#frameGold)" stroke-width="18"/>
  <rect x="52" y="52" width="1944" height="1944" fill="none" stroke="#85622a" stroke-width="4"/>
  <circle cx="${cx}" cy="${cy}" r="946" fill="none" stroke="url(#frameGold)" stroke-width="5" opacity="0.65"/>
  ${runeMarks}

  <!-- Corner Brass Medallions -->
  <g fill="#2b2016" stroke="#e2b659" stroke-width="6">
    <circle cx="96" cy="96" r="44"/><circle cx="1952" cy="96" r="44"/>
    <circle cx="96" cy="1952" r="44"/><circle cx="1952" cy="1952" r="44"/>
  </g>
  <g fill="#e2b659" font-family="serif" font-size="34" font-weight="700" text-anchor="middle">
    <text x="96" y="108">N</text><text x="1952" y="108">E</text>
    <text x="96" y="1964">W</text><text x="1952" y="1964">S</text>
  </g>
</svg>`;
}

function buildValhallaBoardSvg() {
  let arches = '';
  for (let i = 0; i < 6; i++) {
    const x = 110 + i * 140;
    arches += `<path d="M ${x} 500 L ${x} 245 Q ${x + 56} 175 ${x + 112} 245 L ${x + 112} 500 Z" fill="rgba(255,215,130,0.12)" stroke="#e6ba64" stroke-width="3"/>`;
  }
  return `<?xml version="1.0" encoding="UTF-8"?>
<svg xmlns="http://www.w3.org/2000/svg" width="1024" height="640" viewBox="0 0 1024 640">
  <defs>
    <linearGradient id="bifrostSky" x1="0%" y1="0%" x2="100%" y2="100%">
      <stop offset="0%" stop-color="#f0c878"/>
      <stop offset="32%" stop-color="#a86a28"/>
      <stop offset="72%" stop-color="#3c2614"/>
      <stop offset="100%" stop-color="#140e09"/>
    </linearGradient>
    <radialGradient id="bifrostSun" cx="22%" cy="38%" r="58%">
      <stop offset="0%" stop-color="#fff1bd" stop-opacity="0.88"/>
      <stop offset="45%" stop-color="#e09a3c" stop-opacity="0.45"/>
      <stop offset="100%" stop-color="#2e1d0e" stop-opacity="0"/>
    </radialGradient>
  </defs>
  <rect width="1024" height="640" fill="url(#bifrostSky)"/>
  <rect width="1024" height="640" fill="url(#bifrostSun)"/>
  <path d="M 0 380 Q 320 260 1024 310 L 1024 640 L 0 640 Z" fill="rgba(22,15,9,0.72)"/>
  <rect x="20" y="20" width="984" height="600" rx="14" fill="none" stroke="#e2b659" stroke-width="9"/>
  <rect x="38" y="38" width="948" height="564" rx="10" fill="none" stroke="#5e401d" stroke-width="3"/>
  ${arches}
  <text x="512" y="114" fill="#fff0c7" font-family="serif" font-size="68" font-weight="800" letter-spacing="16" text-anchor="middle">VALHALLA</text>
  <text x="512" y="152" fill="#f0d599" font-family="serif" font-size="22" letter-spacing="5" text-anchor="middle">HALL OF THE SLAIN · RELEASED AT AGE END</text>
  <text x="512" y="562" fill="#e2b659" font-family="serif" font-size="24" letter-spacing="6" text-anchor="middle">ᚠ ᚢ ᚦ ᚨ ᚱ ᚲ ᚷ ᚹ ᚺ ᚾ ᛁ ᛃ ᛇ ᛈ ᛉ ᛊ ᛏ</text>
</svg>`;
}

function buildAgeRagnarokSvg() {
  const ages = [
    { roman: 'I', label: 'FIRST AGE', doom: '+2 GLORY / FIG', x: 185, bg: '#5a4326' },
    { roman: 'II', label: 'SECOND AGE', doom: '+3 GLORY / FIG', x: 512, bg: '#6e281d' },
    { roman: 'III', label: 'THIRD AGE', doom: '+4 GLORY / FIG', x: 839, bg: '#261816' },
  ];
  const slots = ages
    .map(
      (a) => `
    <g>
      <rect x="${a.x - 138}" y="175" width="276" height="316" rx="14" fill="${a.bg}" fill-opacity="0.92" stroke="#d4aa5a" stroke-width="4"/>
      <circle cx="${a.x}" cy="272" r="64" fill="#1e140e" stroke="#e06c4d" stroke-width="5"/>
      <text x="${a.x}" y="294" fill="#f2d68f" font-family="serif" font-size="64" font-weight="800" text-anchor="middle">${a.roman}</text>
      <text x="${a.x}" y="384" fill="#f5e8cf" font-family="serif" font-size="25" font-weight="700" letter-spacing="3" text-anchor="middle">${a.label}</text>
      <text x="${a.x}" y="428" fill="#ffb38a" font-family="serif" font-size="20" font-weight="700" letter-spacing="1.5" text-anchor="middle">${a.doom}</text>
      <text x="${a.x}" y="462" fill="#d9c6a3" font-family="serif" font-size="16" letter-spacing="2" text-anchor="middle">RAGNAROK</text>
    </g>`
    )
    .join('');
  return `<?xml version="1.0" encoding="UTF-8"?>
<svg xmlns="http://www.w3.org/2000/svg" width="1024" height="640" viewBox="0 0 1024 640">
  <defs>
    <radialGradient id="ragBg" cx="50%" cy="50%" r="72%">
      <stop offset="0%" stop-color="#3c2618"/>
      <stop offset="100%" stop-color="#120d09"/>
    </radialGradient>
  </defs>
  <rect width="1024" height="640" fill="url(#ragBg)"/>
  <rect x="20" y="20" width="984" height="600" rx="16" fill="none" stroke="#c99f52" stroke-width="8"/>
  <rect x="38" y="38" width="948" height="564" rx="10" fill="none" stroke="#8f3626" stroke-width="3"/>
  <text x="512" y="108" fill="#f5d98e" font-family="serif" font-size="50" font-weight="800" letter-spacing="10" text-anchor="middle">AGE &amp; RAGNAROK</text>
  <text x="512" y="144" fill="#e6b08a" font-family="serif" font-size="20" letter-spacing="4" text-anchor="middle">THREE AGES OF BLOOD &amp; GLORY</text>
  ${slots}
  <text x="512" y="558" fill="#e2b659" font-family="serif" font-size="21" letter-spacing="3.5" text-anchor="middle">END-GAME STAT MILESTONES: 8–9 = +10 GLORY · 10 = +20 GLORY</text>
</svg>`;
}

function buildClanMatSvg(clan) {
  const { name, rune, color, dark, crestPath } = clan;
  const drawTrack = (label, y, start, count, colorHex) => {
    let boxes = '';
    for (let i = 0; i < count; i++) {
      const val = start + i;
      const bx = 260 + i * 70;
      const isMilestone = val >= 8 && label !== 'RAGE';
      boxes += `
        <circle cx="${bx + 28}" cy="${y + 29}" r="26" fill="${isMilestone ? 'rgba(226,182,89,0.28)' : 'rgba(18,14,11,0.82)'}" stroke="${isMilestone ? '#f0ce7c' : colorHex}" stroke-width="3"/>
        <text x="${bx + 28}" y="${y + 38}" fill="${isMilestone ? '#f5dca0' : '#f0e5cf'}" font-family="serif" font-size="24" font-weight="700" text-anchor="middle">${val}</text>`;
    }
    return `
      <rect x="48" y="${y + 4}" width="194" height="50" rx="6" fill="rgba(16,12,9,0.78)" stroke="${colorHex}" stroke-width="2"/>
      <text x="145" y="${y + 38}" fill="${colorHex}" font-family="serif" font-size="24" font-weight="800" letter-spacing="3" text-anchor="middle">${label}</text>
      ${boxes}`;
  };

  const slotLabels = ['WARRIOR', 'LEADER', 'SHIP', 'CLAN I', 'CLAN II', 'MONSTERS'];
  let slots = '';
  for (let i = 0; i < 6; i++) {
    const sx = 64 + i * 182;
    slots += `
      <rect x="${sx}" y="476" width="162" height="260" rx="10" fill="rgba(22,18,14,0.82)" stroke="${color}" stroke-width="3" stroke-dasharray="${i >= 3 ? '8 5' : 'none'}"/>
      <text x="${sx + 81}" y="616" fill="#e6d6b5" font-family="serif" font-size="18" font-weight="700" letter-spacing="2" text-anchor="middle">${slotLabels[i]}</text>`;
  }

  return `<?xml version="1.0" encoding="UTF-8"?>
<svg xmlns="http://www.w3.org/2000/svg" width="1200" height="800" viewBox="0 0 1200 800">
  <defs>
    <linearGradient id="matBg-${name}" x1="0%" y1="0%" x2="100%" y2="100%">
      <stop offset="0%" stop-color="${dark}"/>
      <stop offset="50%" stop-color="#2b241d"/>
      <stop offset="100%" stop-color="#14100d"/>
    </linearGradient>
  </defs>
  <rect width="1200" height="800" fill="url(#matBg-${name})"/>
  <rect x="0" y="182" width="1200" height="78" fill="rgba(130,30,22,0.55)"/>
  <rect x="20" y="20" width="1160" height="760" rx="18" fill="none" stroke="${color}" stroke-width="10"/>
  <rect x="38" y="38" width="1124" height="724" rx="12" fill="none" stroke="#c9a255" stroke-width="3"/>

  <!-- Clan Emblem -->
  <circle cx="132" cy="112" r="64" fill="#18120e" stroke="#e2b659" stroke-width="5"/>
  <g transform="translate(132,112) scale(1.08)" fill="${color}" stroke="#f0ce7c" stroke-width="2">
    <path d="${crestPath}"/>
  </g>
  <text x="228" y="110" fill="#f7ebd2" font-family="serif" font-size="52" font-weight="800" letter-spacing="8">${name} CLAN</text>
  <text x="230" y="148" fill="${color}" font-family="serif" font-size="22" font-weight="700" letter-spacing="4">${rune}  BLOOD RAGE · CLAN SHEET</text>

  <!-- Stat Tracks -->
  ${drawTrack('RAGE', 194, 0, 13, '#f07154')}
  ${drawTrack('AXES', 278, 3, 8, '#f0ce7c')}
  ${drawTrack('HORNS', 362, 4, 7, '#75c0e8')}

  <!-- Upgrade Slots -->
  <text x="64" y="458" fill="#ebd9b0" font-family="serif" font-size="20" font-weight="700" letter-spacing="4">UPGRADES &amp; BOUND MONSTERS</text>
  ${slots}
</svg>`;
}

const CLAN_MATS = [
  {
    key: 'wolf',
    filename: 'clan-mat-wolf.svg',
    name: 'WOLF',
    rune: 'ᚹ',
    color: '#d14332',
    dark: '#3d1915',
    crestPath: 'M -24 22 L -30 -8 L -18 -30 L -6 -10 L 6 -10 L 18 -30 L 30 -8 L 24 22 L 0 34 Z',
  },
  {
    key: 'bear',
    filename: 'clan-mat-bear.svg',
    name: 'BEAR',
    rune: 'ᛒ',
    color: '#d48d37',
    dark: '#3a2511',
    crestPath: 'M -28 -6 C -34 -24 -14 -34 -4 -22 L 4 -22 C 14 -34 34 -24 28 -6 L 26 20 L 0 34 L -26 20 Z',
  },
  {
    key: 'raven',
    filename: 'clan-mat-raven.svg',
    name: 'RAVEN',
    rune: 'ᚱ',
    color: '#4686e8',
    dark: '#142642',
    crestPath: 'M 0 -30 L 24 -4 L 34 22 L 10 10 L 0 32 L -10 10 L -34 22 L -24 -4 Z',
  },
  {
    key: 'serpent',
    filename: 'clan-mat-serpent.svg',
    name: 'SERPENT',
    rune: 'ᛊ',
    color: '#2fb07e',
    dark: '#113025',
    crestPath: 'M -18 -26 C 18 -32 32 -4 14 10 C -4 22 6 32 22 28 C -4 36 -30 22 -18 0 C -8 -16 -26 -18 -18 -26 Z',
  },
];

// =============================================================================
// Stylized Norse Woodcut Card Artwork SVG Generator
// =============================================================================

function buildCardArtSvg({ title, bg1, bg2, accent, rune, glyph }) {
  return `<?xml version="1.0" encoding="UTF-8"?>
<svg xmlns="http://www.w3.org/2000/svg" width="512" height="360" viewBox="0 0 512 360">
  <defs>
    <radialGradient id="cbg" cx="50%" cy="42%" r="72%">
      <stop offset="0%" stop-color="${bg1}"/>
      <stop offset="100%" stop-color="${bg2}"/>
    </radialGradient>
    <linearGradient id="accentG" x1="0%" y1="0%" x2="100%" y2="100%">
      <stop offset="0%" stop-color="#f5e1a4"/>
      <stop offset="50%" stop-color="${accent}"/>
      <stop offset="100%" stop-color="#6b4420"/>
    </linearGradient>
  </defs>
  <rect width="512" height="360" fill="url(#cbg)"/>
  <!-- Woodcut sunburst lines -->
  <g stroke="${accent}" stroke-width="2" opacity="0.16">
    <line x1="256" y1="180" x2="0" y2="0"/><line x1="256" y1="180" x2="256" y2="0"/><line x1="256" y1="180" x2="512" y2="0"/>
    <line x1="256" y1="180" x2="512" y2="180"/><line x1="256" y1="180" x2="512" y2="360"/><line x1="256" y1="180" x2="256" y2="360"/>
    <line x1="256" y1="180" x2="0" y2="360"/><line x1="256" y1="180" x2="0" y2="180"/>
  </g>
  <!-- Carved ring halo -->
  <circle cx="256" cy="176" r="118" fill="none" stroke="${accent}" stroke-width="4" stroke-dasharray="14 8" opacity="0.55"/>
  <circle cx="256" cy="176" r="96" fill="rgba(10,8,6,0.34)" stroke="#f0ce7c" stroke-width="2" opacity="0.72"/>
  <!-- Custom woodcut silhouette -->
  <g transform="translate(256,176)">${glyph}</g>
  <!-- Corner runes -->
  <text x="36" y="48" fill="${accent}" font-family="serif" font-size="30" opacity="0.75">${rune}</text>
  <text x="476" y="48" fill="${accent}" font-family="serif" font-size="30" text-anchor="end" opacity="0.75">${rune}</text>
  <!-- Bottom vignette -->
  <rect x="0" y="296" width="512" height="64" fill="rgba(8,6,5,0.58)"/>
  <text x="256" y="336" fill="#e8dcc4" font-family="serif" font-size="22" font-weight="700" letter-spacing="6" text-anchor="middle">${title}</text>
  <rect x="10" y="10" width="492" height="340" rx="8" fill="none" stroke="${accent}" stroke-width="3" opacity="0.65"/>
</svg>`;
}

const CARD_ART_SPECS = [
  { key: 'battle-odin', title: 'ODIN', bg1: '#3a4a63', bg2: '#131924', accent: '#e2b659', rune: 'ᛟ', glyph: `<circle r="48" fill="none" stroke="#f0ce7c" stroke-width="5"/><line x1="0" y1="-78" x2="0" y2="78" stroke="#f0ce7c" stroke-width="7"/><polygon points="0,-96 -14,-66 14,-66" fill="#f0ce7c"/><path d="M -52 10 Q 0 -30 52 10 Q 0 38 -52 10 Z" fill="#182230" stroke="#e2b659" stroke-width="4"/><circle r="13" fill="#f0ce7c"/>` },
  { key: 'battle-thor', title: 'THOR', bg1: '#692a21', bg2: '#1b0d0b', accent: '#f0b859', rune: 'ᚦ', glyph: `<rect x="-10" y="-12" width="20" height="90" rx="4" fill="#c9a255" stroke="#24150a" stroke-width="3"/><rect x="-56" y="-66" width="112" height="58" rx="10" fill="#cbd5e1" stroke="#f0ce7c" stroke-width="4"/><path d="M -78 -36 L -50 -62 L -26 -42 L -60 -10" stroke="#fde08d" stroke-width="4" fill="none"/><path d="M 78 -36 L 50 -62 L 26 -42 L 60 -10" stroke="#fde08d" stroke-width="4" fill="none"/>` },
  { key: 'battle-tyr', title: 'TYR', bg1: '#6b3224', bg2: '#1a0e0b', accent: '#df6c48', rune: 'ᛏ', glyph: `<path d="M 0 -86 L 0 80 M -42 -42 L 0 -86 L 42 -42" stroke="#f0ce7c" stroke-width="11" stroke-linecap="round" stroke-linejoin="round" fill="none"/><path d="M -56 18 A 56 56 0 0 1 56 18" fill="none" stroke="#e06c4d" stroke-width="5"/><circle cy="30" r="18" fill="#b93829" stroke="#f0ce7c" stroke-width="3"/>` },
  { key: 'battle-loki', title: 'LOKI', bg1: '#234a3a', bg2: '#0d1a14', accent: '#5fd4a0', rune: 'ᛚ', glyph: `<path d="M -42 -78 C -10 -50 -10 -10 -22 10 C -40 42 40 42 22 10 C 10 -10 10 -50 42 -78" fill="none" stroke="#7ae6b6" stroke-width="8" stroke-linecap="round"/><path d="M -60 52 C -20 12 20 82 60 40" fill="none" stroke="#e2b659" stroke-width="6"/><polygon points="0,-54 20,-18 0,6 -20,-18" fill="#e05d44" stroke="#f0ce7c" stroke-width="3"/>` },
  { key: 'battle-heimdall', title: 'HEIMDALL', bg1: '#4d4126', bg2: '#17130c', accent: '#f0ce7c', rune: 'ᚺ', glyph: `<path d="M -68 48 C -20 48 -4 -20 26 -62 C 42 -80 68 -52 50 -32 C 18 4 0 58 -68 68 Z" fill="#e2b659" stroke="#2c1f0e" stroke-width="4"/><circle cx="38" cy="-48" r="10" fill="#1b140d"/><path d="M -82 -10 Q -20 -82 82 -10" fill="none" stroke="#78c2e8" stroke-width="4" stroke-dasharray="10 6"/>` },
  { key: 'battle-frigg', title: 'FRIGG', bg1: '#2c4257', bg2: '#101820', accent: '#8fc9eb', rune: 'ᛒ', glyph: `<polygon points="0,-78 62,0 0,78 -62,0" fill="#1e364a" stroke="#f0ce7c" stroke-width="5"/><circle r="28" fill="none" stroke="#8fc9eb" stroke-width="5"/><circle r="10" fill="#f0ce7c"/>` },
  { key: 'upgrade-warrior', title: 'BERSERKERS', bg1: '#59291f', bg2: '#1a0e0b', accent: '#e08b4f', rune: 'ᚢ', glyph: `<path d="M -62 66 L 54 -56" stroke="#c9a255" stroke-width="10" stroke-linecap="round"/><path d="M 62 66 L -54 -56" stroke="#c9a255" stroke-width="10" stroke-linecap="round"/><path d="M 28 -68 C 72 -58 76 -20 44 -14 Z" fill="#d8dee9" stroke="#f0ce7c" stroke-width="3"/><path d="M -28 -68 C -72 -58 -76 -20 -44 -14 Z" fill="#d8dee9" stroke="#f0ce7c" stroke-width="3"/>` },
  { key: 'upgrade-leader', title: 'JARL', bg1: '#5c4119', bg2: '#1a1208', accent: '#f0ce7c', rune: 'ᚨ', glyph: `<path d="M -52 14 C -84 -10 -78 -56 -48 -70 C -58 -36 -38 -20 -26 -14" fill="#e8dcc4" stroke="#f0ce7c" stroke-width="3"/><path d="M 52 14 C 84 -10 78 -56 48 -70 C 58 -36 38 -20 26 -14" fill="#e8dcc4" stroke="#f0ce7c" stroke-width="3"/><path d="M -42 30 A 42 46 0 0 1 42 30 Z" fill="#b88946" stroke="#f0ce7c" stroke-width="4"/><line x1="0" y1="-22" x2="0" y2="30" stroke="#2a1d11" stroke-width="7"/><circle cy="44" r="14" fill="#b93829"/>` },
  { key: 'upgrade-ship', title: 'LONGSHIP', bg1: '#1d445c', bg2: '#0c1b24', accent: '#79c2e6', rune: 'ᚱ', glyph: `<path d="M -84 18 Q -70 -48 -46 -40 L -46 18 L 48 18 L 62 -32 L 76 -24 L 68 38 Q 0 64 -76 38 Z" fill="#7a4b25" stroke="#f0ce7c" stroke-width="3"/><rect x="-26" y="-68" width="52" height="68" fill="#b93829" stroke="#f0ce7c" stroke-width="3"/><line x1="-8" y1="-68" x2="-8" y2="0" stroke="#f0ce7c" stroke-width="4"/><line x1="10" y1="-68" x2="10" y2="0" stroke="#f0ce7c" stroke-width="4"/>` },
  { key: 'upgrade-clan', title: 'CLAN BOON', bg1: '#4a3d24', bg2: '#17120a', accent: '#e2b659', rune: 'ᚷ', glyph: `<circle r="62" fill="#6b2219" stroke="#f0ce7c" stroke-width="7"/><circle r="18" fill="#e2b659" stroke="#29190d" stroke-width="4"/><line x1="-62" y1="0" x2="-18" y2="0" stroke="#f0ce7c" stroke-width="4"/><line x1="18" y1="0" x2="62" y2="0" stroke="#f0ce7c" stroke-width="4"/><line x1="0" y1="-62" x2="0" y2="-18" stroke="#f0ce7c" stroke-width="4"/><line x1="0" y1="18" x2="0" y2="62" stroke="#f0ce7c" stroke-width="4"/>` },
  { key: 'monster-troll', title: 'TROLL', bg1: '#354531', bg2: '#121810', accent: '#8fc96e', rune: 'ᚦ', glyph: `<ellipse cx="0" cy="18" rx="48" ry="52" fill="#4f6647" stroke="#c9a255" stroke-width="3"/><circle cx="0" cy="-42" r="26" fill="#5e7855" stroke="#c9a255" stroke-width="3"/><path d="M 48 -68 L 78 -56 L 56 42 L 38 36 Z" fill="#6e4b2a" stroke="#f0ce7c" stroke-width="3"/>` },
  { key: 'monster-mountain-giant', title: 'FROST GIANT', bg1: '#2e475c', bg2: '#0f1821', accent: '#8cc6e8', rune: 'ᛁ', glyph: `<polygon points="-58,64 -44,-26 0,-78 44,-26 58,64" fill="#52748f" stroke="#b9e2fa" stroke-width="4"/><polygon points="-32,-12 0,-42 32,-12 0,24" fill="#9fd7f7" opacity="0.72"/><circle cx="-16" cy="-42" r="6" fill="#e6f7ff"/><circle cx="16" cy="-42" r="6" fill="#e6f7ff"/>` },
  { key: 'monster-fenrir', title: 'FENRIR', bg1: '#4a2323', bg2: '#170c0c', accent: '#e0674c', rune: 'ᚹ', glyph: `<polygon points="-56,48 -64,-24 -36,-72 -10,-30 10,-30 36,-72 64,-24 56,48 0,76" fill="#2c2e33" stroke="#e0674c" stroke-width="4"/><circle cx="-22" cy="-6" r="8" fill="#f0b859"/><circle cx="22" cy="-6" r="8" fill="#f0b859"/><polygon points="-16,32 0,48 16,32" fill="#e8dcc4"/>` },
  { key: 'monster-sea-serpent', title: 'SERPENT', bg1: '#154742', bg2: '#081b1a', accent: '#5cd1b5', rune: 'ᛊ', glyph: `<path d="M -70 52 C -70 -20 -10 -78 24 -34 C 52 2 -12 36 22 66 C 48 86 78 52 66 20" fill="none" stroke="#3aa88f" stroke-width="24" stroke-linecap="round"/><path d="M -70 52 C -70 -20 -10 -78 24 -34" fill="none" stroke="#b8f5e6" stroke-width="4"/><circle cx="18" cy="-42" r="7" fill="#f0ce7c"/>` },
  { key: 'monster-valkyrie', title: 'VALKYRIE', bg1: '#4d4129', bg2: '#1a150c', accent: '#f7d683', rune: 'ᛉ', glyph: `<path d="M -16 0 C -72 -58 -88 -26 -72 22 C -50 18 -32 22 -16 14 Z" fill="#e8dcc4" stroke="#f0ce7c" stroke-width="3"/><path d="M 16 0 C 72 -58 88 -26 72 22 C 50 18 32 22 16 14 Z" fill="#e8dcc4" stroke="#f0ce7c" stroke-width="3"/><line x1="0" y1="-82" x2="0" y2="76" stroke="#f0ce7c" stroke-width="6"/><circle cy="-30" r="18" fill="#c99738" stroke="#f7e8bd" stroke-width="3"/>` },
  { key: 'monster-fire-giant', title: 'FIRE GIANT', bg1: '#6e2315', bg2: '#1c0805', accent: '#ff964f', rune: 'ᚲ', glyph: `<polygon points="-50,74 -62,-16 -28,-46 0,-84 28,-46 62,-16 50,74" fill="#3a1610" stroke="#ff964f" stroke-width="4"/><path d="M -32 54 L 0 -58 L 32 54 Z" fill="#e05128" opacity="0.88"/><circle cx="-18" cy="-24" r="6" fill="#fff099"/><circle cx="18" cy="-24" r="6" fill="#fff099"/>` },
  { key: 'quest-alfheim', title: 'ALFHEIM', bg1: '#234a31', bg2: '#0d1a11', accent: '#6fd18f', rune: 'ᛇ', glyph: `<polygon points="0,-78 -56,28 56,28" fill="#2e6b42" stroke="#9be8b4" stroke-width="4"/><polygon points="0,-42 -42,56 42,56" fill="#215232" stroke="#9be8b4" stroke-width="3"/><rect x="-10" y="56" width="20" height="26" fill="#6b4423"/>` },
  { key: 'quest-jotunheim', title: 'JOTUNHEIM', bg1: '#233c52', bg2: '#0c161f', accent: '#83c0eb', rune: 'ᛁ', glyph: `<polygon points="-76,58 -24,-68 28,58" fill="#466987" stroke="#d0ecff" stroke-width="4"/><polygon points="-16,58 30,-42 78,58" fill="#33516b" stroke="#d0ecff" stroke-width="3"/><polygon points="-24,-68 -40,-28 -8,-28" fill="#e8f5ff"/>` },
  { key: 'quest-muspelheim', title: 'MUSPELHEIM', bg1: '#5e2318', bg2: '#1a0a07', accent: '#f0784d', rune: 'ᛊ', glyph: `<path d="M 0 -78 C 46 -32 62 12 40 54 C 24 78 -24 78 -40 54 C -62 12 -46 -32 0 -78 Z" fill="#d94e2b" stroke="#ffd27d" stroke-width="4"/><path d="M 0 -36 C 24 -4 30 22 18 46 C 8 60 -8 60 -18 46 C -30 22 -24 -4 0 -36 Z" fill="#f7c859"/>` },
  { key: 'quest-valhalla', title: 'VALHALLA', bg1: '#59441e', bg2: '#1a1308', accent: '#f5d27a', rune: 'ᛖ', glyph: `<path d="M -56 64 L -56 -16 Q 0 -76 56 -16 L 56 64 Z" fill="#2c2112" stroke="#f5d27a" stroke-width="5"/><line x1="0" y1="-44" x2="0" y2="64" stroke="#f5d27a" stroke-width="4"/><circle cy="-8" r="18" fill="#e2b659"/>` },
  { key: 'quest-yggdrasil', title: 'YGGDRASIL', bg1: '#2e4a2a', bg2: '#101a0e', accent: '#e2b659', rune: 'ᛟ', glyph: `<circle cy="-24" r="54" fill="#2d5731" stroke="#e2b659" stroke-width="4"/><rect x="-12" y="-12" width="24" height="72" fill="#6b4423"/><path d="M -12 52 Q -46 56 -64 76 M 12 52 Q 46 56 64 76 M 0 56 L 0 80" stroke="#e2b659" stroke-width="6" fill="none" stroke-linecap="round"/>` },
];

function buildCardBackSvg(age, roman, color1, color2, accent) {
  return `<?xml version="1.0" encoding="UTF-8"?>
<svg xmlns="http://www.w3.org/2000/svg" width="512" height="720" viewBox="0 0 512 720">
  <defs>
    <radialGradient id="cb-${age}" cx="50%" cy="50%" r="70%">
      <stop offset="0%" stop-color="${color1}"/>
      <stop offset="100%" stop-color="${color2}"/>
    </radialGradient>
  </defs>
  <rect width="512" height="720" rx="28" fill="url(#cb-${age})"/>
  <rect x="18" y="18" width="476" height="684" rx="20" fill="none" stroke="${accent}" stroke-width="8"/>
  <rect x="38" y="38" width="436" height="644" rx="12" fill="none" stroke="${accent}" stroke-width="2" stroke-dasharray="14 8" opacity="0.7"/>
  <circle cx="256" cy="360" r="142" fill="rgba(10,7,5,0.42)" stroke="${accent}" stroke-width="6"/>
  <circle cx="256" cy="360" r="110" fill="none" stroke="${accent}" stroke-width="2" opacity="0.65"/>
  <text x="256" y="394" fill="#f0ce7c" font-family="serif" font-size="112" font-weight="800" text-anchor="middle">${roman}</text>
  <text x="256" y="128" fill="${accent}" font-family="serif" font-size="30" font-weight="700" letter-spacing="8" text-anchor="middle">BLOOD &amp; GLORY</text>
  <text x="256" y="614" fill="${accent}" font-family="serif" font-size="26" font-weight="700" letter-spacing="6" text-anchor="middle">AGE ${roman} GIFT</text>
</svg>`;
}

function generateBoardAssets() {
  const boardManifest = {};

  const mapPath = path.join(BOARD_DIR, 'midgard-map.svg');
  writeSvgIfNeeded(mapPath, buildMidgardMapSvg());
  boardManifest.midgard = '/assets/board/midgard-map.svg';

  const tileFiles = ['midgard-q00.webp', 'midgard-q10.webp', 'midgard-q01.webp', 'midgard-q11.webp'];
  if (tileFiles.every((f) => fs.existsSync(path.join(BOARD_DIR, f)))) {
    boardManifest.midgardTiles = tileFiles.map((f) => `/assets/board/${f}`);
    console.log('  [BOARD] Registered 4 physical Midgard WebP tiles in manifest');
  }

  const valPath = path.join(BOARD_DIR, 'valhalla-board.svg');
  fs.writeFileSync(valPath, buildValhallaBoardSvg(), 'utf8');
  boardManifest.valhalla = '/assets/board/valhalla-board.svg';

  const agePath = path.join(BOARD_DIR, 'age-ragnarok-track.svg');
  fs.writeFileSync(agePath, buildAgeRagnarokSvg(), 'utf8');
  boardManifest.ageTrack = '/assets/board/age-ragnarok-track.svg';

  boardManifest.clanMats = {};
  for (const clan of CLAN_MATS) {
    const outPath = path.join(BOARD_DIR, clan.filename);
    fs.writeFileSync(outPath, buildClanMatSvg(clan), 'utf8');
    boardManifest.clanMats[clan.key] = `/assets/board/${clan.filename}`;
  }

  console.log(`  [SVG] Generated board & clan mat textures in public/assets/board/`);
  return boardManifest;
}

function generateCardAssets() {
  const cardsManifest = { art: {}, backs: {}, overrides: {} };

  for (const spec of CARD_ART_SPECS) {
    const filename = `art-${spec.key}.svg`;
    writeSvgIfNeeded(path.join(CARDS_DIR, filename), buildCardArtSvg(spec));
    cardsManifest.art[spec.key] = `/assets/cards/${filename}`;
  }

  const backs = [
    { age: 1, roman: 'I', c1: '#3a3428', c2: '#14110c', accent: '#c9a255' },
    { age: 2, roman: 'II', c1: '#3d2420', c2: '#140b09', accent: '#e08b4f' },
    { age: 3, roman: 'III', c1: '#4f1e1a', c2: '#140807', accent: '#f0ce7c' },
  ];
  for (const b of backs) {
    const filename = `card-back-age-${b.age}.svg`;
    writeSvgIfNeeded(path.join(CARDS_DIR, filename), buildCardBackSvg(b.age, b.roman, b.c1, b.c2, b.accent));
    cardsManifest.backs[String(b.age)] = `/assets/cards/${filename}`;
  }

  // Scan for any user-added custom overrides placed in public/assets/cards/custom-*
  for (const file of fs.readdirSync(CARDS_DIR)) {
    if (file.startsWith('override-') && /\.(png|jpg|jpeg|webp|svg)$/i.test(file)) {
      const cardId = file.replace(/^override-/, '').replace(/\.(png|jpg|jpeg|webp|svg)$/i, '');
      cardsManifest.overrides[cardId] = `/assets/cards/${file}`;
    }
  }

  console.log(`  [SVG] Generated ${CARD_ART_SPECS.length} card artworks & 3 age backs in public/assets/cards/`);
  return cardsManifest;
}

async function main() {
  console.log('=== Blood & Glory: Ragnarok — Asset Pipeline ===');
  const models = await fetchModels();
  const board = generateBoardAssets();
  const cards = generateCardAssets();

  const manifest = {
    version: '1.0.0',
    generatedAt: new Date().toISOString(),
    models,
    board,
    cards,
  };

  fs.writeFileSync(MANIFEST_PATH, JSON.stringify(manifest, null, 2), 'utf8');
  const okCount = Object.values(models).filter((m) => m.available).length;
  console.log(`=== Done! ${okCount}/${MODEL_SPECS.length} GLB models available locally; manifest written to public/assets/manifest.json ===`);
}

main().catch((err) => {
  console.error('Asset pipeline failed:', err);
  process.exit(1);
});
