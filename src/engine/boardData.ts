import type { FjordDef, FjordId, LocationId, ProvinceDef, ProvinceId, RegionId } from './types';

export const MIDGARD_SIZE = 10;

export const PROVINCE_DEFS: Record<ProvinceId, ProvinceDef> = {
  yggdrasil: {
    id: 'yggdrasil',
    name: 'Yggdrasil',
    region: 'yggdrasil',
    x: 0,
    z: 0,
    radius: 1.25,
    capacity: 99,
    adjacentProvinces: [
      'alfheim_west',
      'alfheim_north',
      'alfheim_east',
      'jotun_north',
      'jotun_east',
      'jotun_south',
      'muspel_east',
      'muspel_south',
    ],
    adjacentFjords: [],
    reward: { kind: 'all_stats', label: '+1 Rage · +1 Axes · +1 Horns' },
    rune: 'ᛟ',
  },
  alfheim_west: {
    id: 'alfheim_west',
    name: 'Skogholm',
    region: 'alfheim',
    x: -2.7,
    z: -1.12,
    radius: 0.92,
    capacity: 4,
    adjacentProvinces: ['yggdrasil', 'muspel_south', 'alfheim_north'],
    adjacentFjords: ['fjord_nw'],
    reward: { kind: 'rage', label: '+1 Rage' },
    rune: 'ᚲ',
  },
  alfheim_north: {
    id: 'alfheim_north',
    name: 'Nordfell',
    region: 'alfheim',
    x: -1.12,
    z: -2.7,
    radius: 0.92,
    capacity: 3,
    adjacentProvinces: ['yggdrasil', 'alfheim_west', 'alfheim_east'],
    adjacentFjords: ['fjord_nw'],
    reward: { kind: 'glory_5', label: '+5 Glory' },
    rune: 'ᛟ',
  },
  alfheim_east: {
    id: 'alfheim_east',
    name: 'Elvendale',
    region: 'alfheim',
    x: 1.12,
    z: -2.7,
    radius: 0.92,
    capacity: 4,
    adjacentProvinces: ['yggdrasil', 'alfheim_north', 'jotun_north'],
    adjacentFjords: ['fjord_ne'],
    reward: { kind: 'axes', label: '+1 Axes' },
    rune: 'ᛇ',
  },
  jotun_north: {
    id: 'jotun_north',
    name: 'Hrimcrag',
    region: 'jotunheim',
    x: 2.7,
    z: -1.12,
    radius: 0.92,
    capacity: 4,
    adjacentProvinces: ['yggdrasil', 'alfheim_east', 'jotun_east'],
    adjacentFjords: ['fjord_ne'],
    reward: { kind: 'horns', label: '+1 Horns' },
    rune: 'ᛁ',
  },
  jotun_east: {
    id: 'jotun_east',
    name: 'Frostpeak',
    region: 'jotunheim',
    x: 2.7,
    z: 1.12,
    radius: 0.92,
    capacity: 3,
    adjacentProvinces: ['yggdrasil', 'jotun_north', 'jotun_south'],
    adjacentFjords: ['fjord_se'],
    reward: { kind: 'glory_5', label: '+5 Glory' },
    rune: 'ᚺ',
  },
  jotun_south: {
    id: 'jotun_south',
    name: 'Glacierhold',
    region: 'jotunheim',
    x: 1.12,
    z: 2.7,
    radius: 0.92,
    capacity: 4,
    adjacentProvinces: ['yggdrasil', 'jotun_east', 'muspel_east'],
    adjacentFjords: ['fjord_se'],
    reward: { kind: 'rage', label: '+1 Rage' },
    rune: 'ᛏ',
  },
  muspel_east: {
    id: 'muspel_east',
    name: 'Ashreach',
    region: 'muspelheim',
    x: -1.12,
    z: 2.7,
    radius: 0.92,
    capacity: 4,
    adjacentProvinces: ['yggdrasil', 'jotun_south', 'muspel_south'],
    adjacentFjords: ['fjord_sw'],
    reward: { kind: 'axes', label: '+1 Axes' },
    rune: 'ᛊ',
  },
  muspel_south: {
    id: 'muspel_south',
    name: 'Surtrs Gate',
    region: 'muspelheim',
    x: -2.7,
    z: 1.12,
    radius: 0.92,
    capacity: 3,
    adjacentProvinces: ['yggdrasil', 'muspel_east', 'alfheim_west'],
    adjacentFjords: ['fjord_sw'],
    reward: { kind: 'horns', label: '+1 Horns' },
    rune: 'ᚦ',
  },
};

export const OUTER_PROVINCE_IDS: ProvinceId[] = [
  'alfheim_west',
  'alfheim_north',
  'alfheim_east',
  'jotun_north',
  'jotun_east',
  'jotun_south',
  'muspel_east',
  'muspel_south',
];

export const ALL_PROVINCE_IDS: ProvinceId[] = ['yggdrasil', ...OUTER_PROVINCE_IDS];

export const FJORD_DEFS: Record<FjordId, FjordDef> = {
  fjord_nw: {
    id: 'fjord_nw',
    name: 'Wolf Fjord',
    x: -3.01,
    z: -3.01,
    capacity: 2,
    supportedProvinces: ['alfheim_west', 'alfheim_north'],
  },
  fjord_ne: {
    id: 'fjord_ne',
    name: 'Frost Fjord',
    x: 3.01,
    z: -3.01,
    capacity: 2,
    supportedProvinces: ['alfheim_east', 'jotun_north'],
  },
  fjord_se: {
    id: 'fjord_se',
    name: 'Storm Fjord',
    x: 3.01,
    z: 3.01,
    capacity: 2,
    supportedProvinces: ['jotun_east', 'jotun_south'],
  },
  fjord_sw: {
    id: 'fjord_sw',
    name: 'Ash Fjord',
    x: -3.01,
    z: 3.01,
    capacity: 2,
    supportedProvinces: ['muspel_east', 'muspel_south'],
  },
};

export const ALL_FJORD_IDS: FjordId[] = ['fjord_nw', 'fjord_ne', 'fjord_se', 'fjord_sw'];

export const REGION_LABELS: Record<RegionId, string> = {
  alfheim: 'Alfheim',
  jotunheim: 'Jotunheim',
  muspelheim: 'Muspelheim',
  yggdrasil: 'Yggdrasil',
};

export const REGION_COLORS: Record<RegionId, string> = {
  alfheim: '#62b37c',
  jotunheim: '#7fb3d5',
  muspelheim: '#e06c4d',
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
