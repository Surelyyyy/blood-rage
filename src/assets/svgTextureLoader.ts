import * as THREE from 'three';

const textureCache = new Map<string, THREE.CanvasTexture>();
const pendingCache = new Map<string, Promise<THREE.CanvasTexture>>();

function createFallbackCanvas(width: number, height: number, label: string, bg: string): THREE.CanvasTexture {
  const canvas = document.createElement('canvas');
  canvas.width = width;
  canvas.height = height;
  const ctx = canvas.getContext('2d')!;
  ctx.fillStyle = bg;
  ctx.fillRect(0, 0, width, height);
  ctx.strokeStyle = '#c9a255';
  ctx.lineWidth = Math.max(4, width * 0.01);
  ctx.strokeRect(12, 12, width - 24, height - 24);
  ctx.fillStyle = '#e8dcc4';
  ctx.font = `bold ${Math.round(height * 0.08)}px Georgia, serif`;
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillText(label, width / 2, height / 2);

  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.anisotropy = 4;
  tex.needsUpdate = true;
  return tex;
}

export function loadSvgCanvasTexture(
  url: string,
  width: number,
  height: number,
  fallbackLabel = 'MIDGARD',
  fallbackBg = '#241b14'
): Promise<THREE.CanvasTexture> {
  const key = `${url}:${width}x${height}`;
  const hit = textureCache.get(key);
  if (hit) return Promise.resolve(hit);
  const pending = pendingCache.get(key);
  if (pending) return pending;

  const p = new Promise<THREE.CanvasTexture>((resolve) => {
    const img = new Image();
    img.crossOrigin = 'anonymous';
    img.onload = () => {
      try {
        const canvas = document.createElement('canvas');
        canvas.width = width;
        canvas.height = height;
        const ctx = canvas.getContext('2d')!;
        ctx.fillStyle = fallbackBg;
        ctx.fillRect(0, 0, width, height);
        ctx.drawImage(img, 0, 0, width, height);
        const tex = new THREE.CanvasTexture(canvas);
        tex.colorSpace = THREE.SRGBColorSpace;
        tex.anisotropy = 8;
        tex.needsUpdate = true;
        textureCache.set(key, tex);
        resolve(tex);
      } catch {
        const fb = createFallbackCanvas(width, height, fallbackLabel, fallbackBg);
        textureCache.set(key, fb);
        resolve(fb);
      }
    };
    img.onerror = () => {
      const fb = createFallbackCanvas(width, height, fallbackLabel, fallbackBg);
      textureCache.set(key, fb);
      resolve(fb);
    };
    img.src = url;
  });

  pendingCache.set(key, p);
  return p;
}

export function createWoodTableTexture(): THREE.CanvasTexture {
  const key = '__procedural_wood_table__';
  const hit = textureCache.get(key);
  if (hit) return hit;

  const canvas = document.createElement('canvas');
  canvas.width = 1024;
  canvas.height = 1024;
  const ctx = canvas.getContext('2d')!;
  ctx.fillStyle = '#2a1d14';
  ctx.fillRect(0, 0, 1024, 1024);

  // Carved oak planks
  const plankCount = 8;
  const plankH = 1024 / plankCount;
  for (let i = 0; i < plankCount; i++) {
    const shade = 34 + ((i * 13) % 14);
    ctx.fillStyle = `rgb(${shade + 12}, ${Math.round(shade * 0.78)}, ${Math.round(shade * 0.52)})`;
    ctx.fillRect(0, i * plankH, 1024, plankH - 3);

    // Subtle grain streaks
    for (let g = 0; g < 24; g++) {
      ctx.strokeStyle = g % 2 === 0 ? 'rgba(15, 9, 5, 0.22)' : 'rgba(195, 148, 92, 0.06)';
      ctx.lineWidth = 1 + (g % 2);
      ctx.beginPath();
      const yBase = i * plankH + (g / 24) * (plankH - 4);
      ctx.moveTo(0, yBase);
      for (let x = 64; x <= 1024; x += 64) {
        ctx.lineTo(x, yBase + Math.sin(x * 0.015 + i * 2 + g) * 3.5);
      }
      ctx.stroke();
    }

    // Plank seam groove
    ctx.fillStyle = '#120b07';
    ctx.fillRect(0, (i + 1) * plankH - 3, 1024, 3);
  }

  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.wrapS = THREE.RepeatWrapping;
  tex.wrapT = THREE.RepeatWrapping;
  tex.repeat.set(2, 1.5);
  tex.anisotropy = 8;
  tex.needsUpdate = true;
  textureCache.set(key, tex);
  return tex;
}

function loadImage(url: string): Promise<HTMLImageElement> {
  return new Promise((resolve, reject) => {
    const img = new Image();
    img.crossOrigin = 'anonymous';
    img.onload = () => resolve(img);
    img.onerror = () => reject(new Error(`Failed to load ${url}`));
    img.src = url;
  });
}

export function loadMidgardBoardTexture(
  tiles?: string[],
  fallbackSvg = '/assets/board/midgard-map.svg'
): Promise<THREE.CanvasTexture> {
  if (!tiles || tiles.length !== 4) {
    return loadSvgCanvasTexture(fallbackSvg, 2048, 2048, 'MIDGARD', '#132535');
  }
  const key = `__midgard_tiles__:${tiles.join('|')}`;
  const hit = textureCache.get(key);
  if (hit) return Promise.resolve(hit);
  const pending = pendingCache.get(key);
  if (pending) return pending;

  const p = Promise.all(tiles.map((u) => loadImage(u)))
    .then(([q00, q10, q01, q11]) => {
      const canvas = document.createElement('canvas');
      canvas.width = 2048;
      canvas.height = 2048;
      const ctx = canvas.getContext('2d')!;
      ctx.drawImage(q00, 0, 0, 1024, 1024);
      ctx.drawImage(q10, 1024, 0, 1024, 1024);
      ctx.drawImage(q01, 0, 1024, 1024, 1024);
      ctx.drawImage(q11, 1024, 1024, 1024, 1024);
      const tex = new THREE.CanvasTexture(canvas);
      tex.colorSpace = THREE.SRGBColorSpace;
      tex.anisotropy = 8;
      tex.needsUpdate = true;
      textureCache.set(key, tex);
      return tex;
    })
    .catch(() => loadSvgCanvasTexture(fallbackSvg, 2048, 2048, 'MIDGARD', '#132535'));

  pendingCache.set(key, p);
  return p;
}
