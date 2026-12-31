export interface ModelAssetEntry {
  url: string;
  targetHeight: number;
  rotationY: number;
  license: string;
  source: string;
  available: boolean;
  bytes?: number;
  sha256?: string | null;
  proceduralFallback: boolean;
}

export interface AssetManifest {
  version: string;
  generatedAt: string;
  models: Record<string, ModelAssetEntry>;
  board: {
    midgard: string;
    midgardTiles?: string[];
    valhalla: string;
    ageTrack: string;
    clanMats: Record<string, string>;
  };
  cards: {
    art: Record<string, string>;
    backs: Record<string, string>;
    overrides: Record<string, string>;
  };
}

const DEFAULT_MANIFEST: AssetManifest = {
  version: '1.0.0',
  generatedAt: '',
  models: {
    warrior: { url: '/assets/models/warrior.glb', targetHeight: 0.78, rotationY: 0, license: 'Procedural-MIT', source: 'default', available: false, proceduralFallback: true },
    leader: { url: '/assets/models/leader.glb', targetHeight: 1.05, rotationY: 0, license: 'Procedural-MIT', source: 'default', available: false, proceduralFallback: true },
    ship: { url: '/assets/models/ship.glb', targetHeight: 0.72, rotationY: Math.PI / 2, license: 'Procedural-MIT', source: 'default', available: false, proceduralFallback: true },
    troll: { url: '/assets/models/troll.glb', targetHeight: 1.25, rotationY: 0, license: 'Procedural-MIT', source: 'default', available: false, proceduralFallback: true },
    mountain_giant: { url: '/assets/models/mountain_giant.glb', targetHeight: 1.48, rotationY: 0, license: 'Procedural-MIT', source: 'default', available: false, proceduralFallback: true },
    fenrir: { url: '/assets/models/fenrir.glb', targetHeight: 0.92, rotationY: 0, license: 'Procedural-MIT', source: 'default', available: false, proceduralFallback: true },
    sea_serpent: { url: '/assets/models/sea_serpent.glb', targetHeight: 1.15, rotationY: 0, license: 'Procedural-MIT', source: 'default', available: false, proceduralFallback: true },
    valkyrie: { url: '/assets/models/valkyrie.glb', targetHeight: 1.18, rotationY: 0, license: 'Procedural-MIT', source: 'default', available: false, proceduralFallback: true },
    fire_giant: { url: '/assets/models/fire_giant.glb', targetHeight: 1.56, rotationY: 0, license: 'Procedural-MIT', source: 'default', available: false, proceduralFallback: true },
  },
  board: {
    midgard: '/assets/board/midgard-map.svg',
    midgardTiles: [
      '/assets/board/midgard-q00.webp',
      '/assets/board/midgard-q10.webp',
      '/assets/board/midgard-q01.webp',
      '/assets/board/midgard-q11.webp',
    ],
    valhalla: '/assets/board/valhalla-board.svg',
    ageTrack: '/assets/board/age-ragnarok-track.svg',
    clanMats: {
      wolf: '/assets/board/clan-mat-wolf.svg',
      bear: '/assets/board/clan-mat-bear.svg',
      raven: '/assets/board/clan-mat-raven.svg',
      serpent: '/assets/board/clan-mat-serpent.svg',
    },
  },
  cards: {
    art: {},
    backs: {
      '1': '/assets/cards/card-back-age-1.svg',
      '2': '/assets/cards/card-back-age-2.svg',
      '3': '/assets/cards/card-back-age-3.svg',
    },
    overrides: {},
  },
};

let cachedManifest: AssetManifest = DEFAULT_MANIFEST;
let manifestPromise: Promise<AssetManifest> | null = null;

export function getManifestSync(): AssetManifest {
  return cachedManifest;
}

export async function loadAssetManifest(): Promise<AssetManifest> {
  if (manifestPromise) return manifestPromise;
  manifestPromise = fetch('/assets/manifest.json')
    .then((res) => (res.ok ? res.json() : DEFAULT_MANIFEST))
    .then((data: AssetManifest) => {
      cachedManifest = {
        ...DEFAULT_MANIFEST,
        ...data,
        models: { ...DEFAULT_MANIFEST.models, ...(data.models || {}) },
        board: {
          ...DEFAULT_MANIFEST.board,
          ...(data.board || {}),
          clanMats: { ...DEFAULT_MANIFEST.board.clanMats, ...(data.board?.clanMats || {}) },
        },
        cards: {
          art: { ...(data.cards?.art || {}) },
          backs: { ...DEFAULT_MANIFEST.cards.backs, ...(data.cards?.backs || {}) },
          overrides: { ...(data.cards?.overrides || {}) },
        },
      };
      return cachedManifest;
    })
    .catch(() => DEFAULT_MANIFEST);
  return manifestPromise;
}

export function resolveModelAsset(unitType: string): ModelAssetEntry {
  return cachedManifest.models[unitType] || DEFAULT_MANIFEST.models.warrior;
}

export function resolveCardArt(cardId: string, artKey: string): string {
  if (cachedManifest.cards.overrides[cardId]) {
    return cachedManifest.cards.overrides[cardId];
  }
  if (cachedManifest.cards.art[artKey]) {
    return cachedManifest.cards.art[artKey];
  }
  return `/assets/cards/art-${artKey}.svg`;
}

export function resolveCardBack(age: 1 | 2 | 3): string {
  return cachedManifest.cards.backs[String(age)] || `/assets/cards/card-back-age-${age}.svg`;
}
