import type { FjordDef, FjordId, LocationId, ProvinceDef, ProvinceId, RegionId } from './types';

export const MIDGARD_SIZE = 10;

export const PROVINCE_DEFS: Record<ProvinceId, ProvinceDef> = {
  yggdrasil: {
    id: 'yggdrasil',
    name: 'Yggdrasil',
    region: 'yggdrasil',
    x: -0.07,
    z: 0.03,
    radius: 1.35,
    capacity: 99,
    pillageTokenPos: [-0.20, 0.14],
    villageSlots: [
      [-0.78, -0.45],
      [0.10, -0.68],
      [0.72, -0.22],
      [0.64, 0.56],
      [-0.08, 0.86],
      [-0.84, 0.58],
      [-0.96, 0.05],
      [0.24, 0.12],
    ],
    adjacentProvinces: [
      'myrkulor',
      'elvagar',
      'angerboda',
      'muspelheim',
      'horgr',
      'utgard',
      'andlang',
      'gimle',
    ],
    adjacentFjords: [],
    reward: { kind: 'all_stats', label: '+1 Rage · +1 Axes · +1 Horns' },
    rune: 'ᛟ',
  },
  myrkulor: {
    id: 'myrkulor',
    name: 'Myrkulor',
    region: 'manheim',
    x: -1.95,
    z: -2.08,
    radius: 0.88,
    capacity: 3,
    pillageTokenPos: [-1.95, -2.13],
    villageSlots: [
      [-2.68, -2.32],
      [-1.60, -2.70],
      [-1.92, -1.46],
    ],
    adjacentProvinces: ['yggdrasil', 'gimle', 'elvagar'],
    adjacentFjords: ['fjord_nw'],
    reward: { kind: 'axes', label: '+1 Axes' },
    rune: 'ᚲ',
  },
  elvagar: {
    id: 'elvagar',
    name: 'Elvagar',
    region: 'manheim',
    x: -0.45,
    z: -3.15,
    radius: 0.92,
    capacity: 4,
    pillageTokenPos: [-0.38, -3.19],
    villageSlots: [
      [-1.53, -3.49],
      [-1.04, -4.04],
      [-0.14, -3.91],
      [-0.35, -2.07],
    ],
    adjacentProvinces: ['yggdrasil', 'myrkulor', 'angerboda'],
    adjacentFjords: ['fjord_ne'],
    reward: { kind: 'horns', label: '+1 Horns' },
    rune: 'ᛟ',
  },
  angerboda: {
    id: 'angerboda',
    name: 'Angerboda',
    region: 'manheim',
    x: 1.72,
    z: -2.22,
    radius: 1.02,
    capacity: 5,
    pillageTokenPos: [1.82, -2.22],
    villageSlots: [
      [1.50, -3.24],
      [2.40, -2.91],
      [0.91, -2.21],
      [2.37, -1.99],
      [1.72, -1.33],
    ],
    adjacentProvinces: ['yggdrasil', 'elvagar', 'muspelheim'],
    adjacentFjords: ['fjord_ne'],
    reward: { kind: 'glory_5', label: '+5 Glory' },
    rune: 'ᛇ',
  },
  muspelheim: {
    id: 'muspelheim',
    name: 'Muspelheim',
    region: 'jotunheim',
    x: 2.52,
    z: 0.22,
    radius: 1.02,
    capacity: 5,
    pillageTokenPos: [2.58, 0.19],
    villageSlots: [
      [2.21, -0.66],
      [3.01, -0.31],
      [1.60, 0.20],
      [3.36, 0.45],
      [2.23, 0.98],
    ],
    adjacentProvinces: ['yggdrasil', 'angerboda', 'horgr'],
    adjacentFjords: ['fjord_se'],
    reward: { kind: 'axes', label: '+1 Axes' },
    rune: 'ᛁ',
  },
  horgr: {
    id: 'horgr',
    name: 'Horgr',
    region: 'jotunheim',
    x: 1.30,
    z: 2.32,
    radius: 0.95,
    capacity: 4,
    pillageTokenPos: [1.33, 2.14],
    villageSlots: [
      [0.91, 1.43],
      [2.21, 2.17],
      [0.25, 2.68],
      [1.27, 3.13],
    ],
    adjacentProvinces: ['yggdrasil', 'muspelheim', 'utgard'],
    adjacentFjords: ['fjord_se'],
    reward: { kind: 'rage', label: '+1 Rage' },
    rune: 'ᚺ',
  },
  utgard: {
    id: 'utgard',
    name: 'Utgard',
    region: 'jotunheim',
    x: -0.78,
    z: 2.76,
    radius: 0.86,
    capacity: 3,
    pillageTokenPos: [-0.80, 2.70],
    villageSlots: [
      [-0.68, 1.99],
      [-1.50, 2.77],
      [-0.39, 3.34],
    ],
    adjacentProvinces: ['yggdrasil', 'horgr', 'andlang'],
    adjacentFjords: ['fjord_sw'],
    reward: { kind: 'horns', label: '+1 Horns' },
    rune: 'ᛏ',
  },
  andlang: {
    id: 'andlang',
    name: 'Andlang',
    region: 'alfheim',
    x: -2.42,
    z: 1.72,
    radius: 0.88,
    capacity: 3,
    pillageTokenPos: [-2.39, 1.51],
    villageSlots: [
      [-3.16, 1.37],
      [-1.78, 1.45],
      [-2.70, 2.56],
    ],
    adjacentProvinces: ['yggdrasil', 'utgard', 'gimle'],
    adjacentFjords: ['fjord_sw'],
    reward: { kind: 'glory_5', label: '+5 Glory' },
    rune: 'ᛊ',
  },
  gimle: {
    id: 'gimle',
    name: 'Gimle',
    region: 'alfheim',
    x: -2.80,
    z: -0.18,
    radius: 0.98,
    capacity: 5,
    pillageTokenPos: [-2.81, -0.21],
    villageSlots: [
      [-2.97, -0.92],
      [-3.96, -0.49],
      [-1.84, -0.66],
      [-3.52, 0.23],
      [-2.64, 0.45],
    ],
    adjacentProvinces: ['yggdrasil', 'andlang', 'myrkulor'],
    adjacentFjords: ['fjord_nw'],
    reward: { kind: 'rage', label: '+1 Rage' },
    rune: 'ᚦ',
  },
};

export const OUTER_PROVINCE_IDS: ProvinceId[] = [
  'myrkulor',
  'elvagar',
  'angerboda',
  'muspelheim',
  'horgr',
  'utgard',
  'andlang',
  'gimle',
];

export const ALL_PROVINCE_IDS: ProvinceId[] = ['yggdrasil', ...OUTER_PROVINCE_IDS];

export const FJORD_DEFS: Record<FjordId, FjordDef> = {
  fjord_nw: {
    id: 'fjord_nw',
    name: 'West Fjord',
    x: -3.46,
    z: -1.62,
    capacity: 2,
    supportedProvinces: ['gimle', 'myrkulor'],
  },
  fjord_ne: {
    id: 'fjord_ne',
    name: 'North Fjord',
    x: 0.92,
    z: -3.74,
    capacity: 2,
    supportedProvinces: ['elvagar', 'angerboda'],
  },
  fjord_se: {
    id: 'fjord_se',
    name: 'East Fjord',
    x: 3.42,
    z: 2.07,
    capacity: 2,
    supportedProvinces: ['muspelheim', 'horgr'],
  },
  fjord_sw: {
    id: 'fjord_sw',
    name: 'South Fjord',
    x: -2.21,
    z: 3.82,
    capacity: 2,
    supportedProvinces: ['andlang', 'utgard'],
  },
};

export const ALL_FJORD_IDS: FjordId[] = ['fjord_nw', 'fjord_ne', 'fjord_se', 'fjord_sw'];

export const REGION_LABELS: Record<RegionId, string> = {
  manheim: 'Manheim',
  alfheim: 'Alfheim',
  jotunheim: 'Jotunheim',
  yggdrasil: 'Yggdrasil',
};

export const REGION_COLORS: Record<RegionId, string> = {
  manheim: '#e09a4f',
  alfheim: '#8fb86c',
  jotunheim: '#7fb3d5',
  yggdrasil: '#e2b659',
};

export function isFjordId(id: string): id is FjordId {
  return id in FJORD_DEFS;
}

export function isProvinceId(id: string): id is ProvinceId {
  return id in PROVINCE_DEFS;
}

export function getLocationCoords(id: LocationId): { x: number; z: number } {
  if (isFjordId(id)) {
    return { x: FJORD_DEFS[id].x, z: FJORD_DEFS[id].z };
  }
  return { x: PROVINCE_DEFS[id].x, z: PROVINCE_DEFS[id].z };
}

export function getLocationName(id: LocationId): string {
  if (isFjordId(id)) return FJORD_DEFS[id].name;
  return PROVINCE_DEFS[id].name;
}

export function getLocationCapacity(id: LocationId): number {
  if (isFjordId(id)) return FJORD_DEFS[id].capacity;
  return PROVINCE_DEFS[id].capacity;
}

/**
 * Maps a player's Glory score (0..99 wrapping) onto the physical printed
 * perimeter Glory Track of the Midgard board photo.
 */
export function getGloryTrackPosition(glory: number, stackIndex = 0): [number, number, number] {
  const step = ((Math.max(0, Math.floor(glory)) % 100) + 100) % 100;
  const y = 0.30 + stackIndex * 0.068;

  if (step === 0) return [-4.55, y, -4.55];
  if (step < 25) {
    const t = step / 25;
    return [-4.55 + t * 9.08, y, -4.68];
  }
  if (step === 25) return [4.53, y, -4.55];
  if (step < 50) {
    const t = (step - 25) / 25;
    return [4.68, y, -4.55 + t * 9.08];
  }
  if (step === 50) return [4.53, y, 4.53];
  if (step < 75) {
    const t = (step - 50) / 25;
    return [4.53 - t * 9.08, y, 4.68];
  }
  if (step === 75) return [-4.55, y, 4.53];
  const t = (step - 75) / 25;
  return [-4.68, y, 4.53 - t * 9.08];
}
