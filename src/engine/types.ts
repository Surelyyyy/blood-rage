export type ClanId = 'wolf' | 'bear' | 'raven' | 'serpent';

export interface ClanMeta {
  id: ClanId;
  name: string;
  title: string;
  color: string;
  darkColor: string;
  rune: string;
  seat: 'south' | 'west' | 'north' | 'east';
}

export const CLAN_META: Record<ClanId, ClanMeta> = {
  wolf: {
    id: 'wolf',
    name: 'Wolf',
    title: 'Wolf Clan',
    color: '#d14332',
    darkColor: '#4f1812',
    rune: 'ᚹ',
    seat: 'south',
  },
  bear: {
    id: 'bear',
    name: 'Bear',
    title: 'Bear Clan',
    color: '#d48d37',
    darkColor: '#4f3210',
    rune: 'ᛒ',
    seat: 'west',
  },
  raven: {
    id: 'raven',
    name: 'Raven',
    title: 'Raven Clan',
    color: '#4686e8',
    darkColor: '#152e54',
    rune: 'ᚱ',
    seat: 'north',
  },
  serpent: {
    id: 'serpent',
    name: 'Serpent',
    title: 'Serpent Clan',
    color: '#2fb07e',
    darkColor: '#113e2d',
    rune: 'ᛊ',
    seat: 'east',
  },
};

export const CLAN_ORDER: ClanId[] = ['wolf', 'bear', 'raven', 'serpent'];

export type UnitType =
  | 'warrior'
  | 'leader'
  | 'ship'
  | 'troll'
  | 'mountain_giant'
  | 'fenrir'
  | 'sea_serpent'
  | 'valkyrie'
  | 'fire_giant';

export type MonsterUnitType = Exclude<UnitType, 'warrior' | 'leader' | 'ship'>;

export type RegionId = 'manheim' | 'alfheim' | 'jotunheim' | 'yggdrasil';

export type ProvinceId =
  | 'yggdrasil'
  | 'myrkulor'
  | 'elvagar'
  | 'angerboda'
  | 'muspelheim'
  | 'horgr'
  | 'utgard'
  | 'andlang'
  | 'gimle';

export type FjordId = 'fjord_nw' | 'fjord_ne' | 'fjord_se' | 'fjord_sw';

export type LocationId = ProvinceId | FjordId;

export type PillageRewardKind = 'rage' | 'axes' | 'horns' | 'glory_5' | 'all_stats';

export interface PillageReward {
  kind: PillageRewardKind;
  label: string;
}

export interface ProvinceDef {
  id: ProvinceId;
  name: string;
  region: RegionId;
  x: number;
  z: number;
  radius: number;
  capacity: number;
  pillageTokenPos: [number, number];
  villageSlots: Array<[number, number]>;
  adjacentProvinces: ProvinceId[];
  adjacentFjords: FjordId[];
  reward: PillageReward;
  rune: string;
}

export interface FjordDef {
  id: FjordId;
  name: string;
  x: number;
  z: number;
  capacity: number;
  supportedProvinces: ProvinceId[];
}

export type CardType = 'battle' | 'upgrade' | 'quest';

export type CardSubtype =
  | 'combat'
  | 'warrior'
  | 'leader'
  | 'ship'
  | 'clan'
  | 'monster'
  | 'region'
  | 'valhalla';

export type DeityId = 'Odin' | 'Thor' | 'Tyr' | 'Loki' | 'Frigg' | 'Heimdall' | 'Norse';

export interface QuestTarget {
  kind: 'region' | 'valhalla';
  region?: RegionId;
  minCount: number;
  gloryReward: number;
  statReward: 'rage' | 'axes' | 'horns';
}

export interface Card {
  id: string;
  name: string;
  age: 1 | 2 | 3;
  minPlayers: 2 | 3 | 4;
  type: CardType;
  subtype: CardSubtype;
  deity: DeityId;
  rageCost: number;
  strengthBonus: number;
  monsterUnitType?: MonsterUnitType;
  monsterStrength?: number;
  questTarget?: QuestTarget;
  effectId: string;
  rulesText: string;
  artKey: string;
}

export interface FigureInstance {
  id: string;
  ownerId: string;
  clanId: ClanId;
  unitType: UnitType;
  location: LocationId | 'reserve' | 'valhalla';
  baseStrength: number;
  monsterCardId?: string;
}

export interface PlayerStats {
  rage: number;
  axes: number;
  horns: number;
}

export interface GloryBreakdown {
  combat: number;
  pillage: number;
  quests: number;
  valhalla: number;
  milestones: number;
}

export interface PlayerUpgrades {
  warrior: Card | null;
  leader: Card | null;
  ship: Card | null;
  clan: Card[];
  monsters: Card[];
}

export type AIDifficulty = 'normal' | 'hard';

export interface PlayerState {
  id: string;
  name: string;
  clanId: ClanId;
  isAI: boolean;
  aiDifficulty: AIDifficulty;
  stats: PlayerStats;
  rage: number;
  glory: number;
  gloryBreakdown: GloryBreakdown;
  hand: Card[];
  activeQuests: Card[];
  completedQuests: Card[];
  upgrades: PlayerUpgrades;
  passed: boolean;
  usedFreeWarriorThisAge: boolean;
  discard: Card[];
}

export interface PlayerConfig {
  clanId: ClanId;
  name: string;
  isAI: boolean;
  aiDifficulty?: AIDifficulty;
}

export interface CombatParticipantSummary {
  playerId: string;
  clanId: ClanId;
  figureIds: string[];
  supportingShipIds: string[];
  figureStrength: number;
  shipSupportStrength: number;
  upgradeBonus: number;
  cardId: string | null;
  cardName: string | null;
  cardStrength: number;
  totalStrength: number;
  notes: string[];
}

export interface PendingCombatState {
  provinceId: ProvinceId;
  pillagerId: string;
  callToBattleQueue: string[];
  callToBattleIndex: number;
  involvedPlayerIds: string[];
  battleCardSelections: Record<string, string | null | undefined>;
  resolved: boolean;
  winnerId: string | null; // null if tie
  isTie: boolean;
  uncontested: boolean;
  summaries: CombatParticipantSummary[];
  pillageRewardApplied: string | null;
}

export interface QuestResolutionEntry {
  playerId: string;
  clanId: ClanId;
  card: Card;
  completed: boolean;
  gloryAwarded: number;
  statAwarded: 'rage' | 'axes' | 'horns' | null;
}

export interface RagnarokSummary {
  age: 1 | 2 | 3;
  provinceId: ProvinceId;
  provinceName: string;
  gloryPerFigure: number;
  casualties: Array<{ playerId: string; clanId: ClanId; count: number; glory: number }>;
}

export type GamePhase =
  | 'LOBBY'
  | 'DRAFT'
  | 'ACTION'
  | 'PILLAGE_CALL_TO_BATTLE'
  | 'PILLAGE_BATTLE_CARDS'
  | 'PILLAGE_RESOLVE'
  | 'QUEST_RESOLUTION'
  | 'RAGNAROK'
  | 'GAME_OVER';

export interface LogEntry {
  id: string;
  age: 1 | 2 | 3;
  phase: GamePhase;
  text: string;
  clanId?: ClanId;
  kind?: 'info' | 'combat' | 'pillage' | 'quest' | 'ragnarok' | 'draft';
  timestamp: number;
}

export interface ProvinceState {
  id: ProvinceId;
  pillaged: boolean;
  destroyed: boolean;
}

export interface GameState {
  version: number;
  seed: number;
  age: 1 | 2 | 3;
  phase: GamePhase;
  players: PlayerState[];
  figures: FigureInstance[];
  provinces: Record<ProvinceId, ProvinceState>;
  doomedProvinces: [ProvinceId, ProvinceId, ProvinceId];
  firstPlayerIndex: number;
  activePlayerIndex: number;
  draftRound: number; // 1..6
  draftPacks: Record<string, Card[]>;
  draftSelections: Record<string, string | null>;
  pendingCombat: PendingCombatState | null;
  lastQuestSummary: QuestResolutionEntry[] | null;
  lastRagnarokSummary: RagnarokSummary | null;
  log: LogEntry[];
  actionCount: number;
}

export type GameAction =
  | { type: 'DRAFT_PICK'; playerId: string; cardId: string }
  | { type: 'INVADE'; playerId: string; unitType: UnitType; targetId: LocationId; freeBonus?: boolean }
  | { type: 'MARCH'; playerId: string; figureIds: string[]; targetId: LocationId }
  | { type: 'PLAY_UPGRADE'; playerId: string; cardId: string; targetLocationId?: LocationId; replaceClanSlotIndex?: number }
  | { type: 'COMMIT_QUEST'; playerId: string; cardId: string }
  | { type: 'START_PILLAGE'; playerId: string; provinceId: ProvinceId }
  | { type: 'CALL_TO_BATTLE_JOIN'; playerId: string; figureId: string }
  | { type: 'CALL_TO_BATTLE_DECLINE'; playerId: string }
  | { type: 'SELECT_BATTLE_CARD'; playerId: string; cardId: string | null }
  | { type: 'CONFIRM_COMBAT_RESOLUTION' }
  | { type: 'PASS_TURN'; playerId: string }
  | { type: 'CONFIRM_QUEST_RESOLUTION' }
  | { type: 'CONFIRM_RAGNAROK' };
