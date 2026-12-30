import cardsJson from '../data/cards.json';
import {
  ALL_FJORD_IDS,
  ALL_PROVINCE_IDS,
  FJORD_DEFS,
  OUTER_PROVINCE_IDS,
  PROVINCE_DEFS,
  getLocationName,
  isFjordId,
  isProvinceId,
} from './boardData';
import type {
  Card,
  ClanId,
  CombatParticipantSummary,
  FigureInstance,
  FjordId,
  GameAction,
  GamePhase,
  GameState,
  LocationId,
  LogEntry,
  PendingCombatState,
  PillageReward,
  PlayerConfig,
  PlayerState,
  ProvinceId,
  ProvinceState,
  QuestResolutionEntry,
  RagnarokSummary,
  UnitType,
} from './types';

export const MAX_STAT_RAGE = 12;
export const MAX_STAT_AXES = 10;
export const MAX_STAT_HORNS = 10;
export const STARTING_WARRIORS = 8;
export const STARTING_SHIPS = 2;

const ALL_CARDS = cardsJson as Card[];

export function getAllCards(): Card[] {
  return ALL_CARDS;
}

export function isNavalUnit(unitType: UnitType): boolean {
  return unitType === 'ship' || unitType === 'sea_serpent';
}

export function isMonsterUnit(unitType: UnitType): boolean {
  return unitType !== 'warrior' && unitType !== 'leader' && unitType !== 'ship';
}

export function seededNext(seed: number): [number, number] {
  const next = (Math.imul(seed, 1664525) + 1013904223) >>> 0;
  return [next / 0xffffffff, next];
}

export function seededShuffle<T>(items: T[], seed: number): [T[], number] {
  const arr = [...items];
  let s = seed >>> 0;
  for (let i = arr.length - 1; i > 0; i--) {
    const [r, ns] = seededNext(s);
    s = ns;
    const j = Math.floor(r * (i + 1));
    [arr[i], arr[j]] = [arr[j], arr[i]];
  }
  return [arr, s];
}

function addLog(
  state: GameState,
  text: string,
  opts?: { clanId?: ClanId; kind?: LogEntry['kind']; phase?: GamePhase }
): LogEntry[] {
  const entry: LogEntry = {
    id: `log-${state.age}-${state.actionCount}-${state.log.length}`,
    age: state.age,
    phase: opts?.phase ?? state.phase,
    text,
    clanId: opts?.clanId,
    kind: opts?.kind ?? 'info',
    timestamp: Date.now(),
  };
  return [entry, ...state.log].slice(0, 120);
}

function clampStat(stat: 'rage' | 'axes' | 'horns', val: number): number {
  const max = stat === 'rage' ? MAX_STAT_RAGE : stat === 'axes' ? MAX_STAT_AXES : MAX_STAT_HORNS;
  return Math.max(0, Math.min(max, val));
}

function applyStatIncrease(player: PlayerState, stat: 'rage' | 'axes' | 'horns', delta: number): PlayerState {
  const nextVal = clampStat(stat, player.stats[stat] + delta);
  const gained = nextVal - player.stats[stat];
  const nextStats = { ...player.stats, [stat]: nextVal };
  return {
    ...player,
    stats: nextStats,
    rage: stat === 'rage' ? clampStat('rage', player.rage + gained) : player.rage,
  };
}

function addGlory(
  player: PlayerState,
  amount: number,
  bucket: keyof PlayerState['gloryBreakdown']
): PlayerState {
  if (amount <= 0) return player;
  return {
    ...player,
    glory: player.glory + amount,
    gloryBreakdown: {
      ...player.gloryBreakdown,
      [bucket]: player.gloryBreakdown[bucket] + amount,
    },
  };
}

export function hasUpgradeEffect(player: PlayerState, effectId: string): boolean {
  if (player.upgrades.warrior?.effectId === effectId) return true;
  if (player.upgrades.leader?.effectId === effectId) return true;
  if (player.upgrades.ship?.effectId === effectId) return true;
  if (player.upgrades.clan.some((c) => c.effectId === effectId)) return true;
  if (player.upgrades.monsters.some((c) => c.effectId === effectId)) return true;
  return false;
}

export function getPlayerUpgradeStrengthBonus(player: PlayerState, unitType: UnitType): number {
  let bonus = 0;
  if (unitType === 'warrior') {
    const e = player.upgrades.warrior?.effectId;
    if (e === 'warrior_str_plus_1') bonus += 1;
    if (e === 'warrior_str_plus_2') bonus += 2;
    if (e === 'warrior_str_plus_3') bonus += 3;
  } else if (unitType === 'leader') {
    const e = player.upgrades.leader?.effectId;
    if (e === 'leader_str_plus_2') bonus += 2;
    if (e === 'leader_str_plus_3') bonus += 3;
    if (e === 'leader_str_plus_4') bonus += 4;
  } else if (unitType === 'ship') {
    const e = player.upgrades.ship?.effectId;
    if (e === 'ship_cost_1_str_1') bonus += 1;
    if (e === 'ship_str_plus_2_win_2') bonus += 2;
    if (e === 'ship_str_plus_3') bonus += 3;
  }
  return bonus;
}

export function getUnitTotalStrength(player: PlayerState, fig: FigureInstance): number {
  return fig.baseStrength + getPlayerUpgradeStrengthBonus(player, fig.unitType);
}

export function getUnitInvadeCost(player: PlayerState, unitType: UnitType): number {
  if (unitType === 'leader') return 0;
  if (unitType === 'warrior') return 1;
  if (unitType === 'ship') {
    return player.upgrades.ship?.effectId === 'ship_cost_1_str_1' ? 1 : 2;
  }
  return 2; // Monsters summoned from reserve cost 2 Rage (playing the upgrade card spawns them for 0 extra!)
}

export function getPlayerFiguresOnBoard(state: GameState, playerId: string): FigureInstance[] {
  return state.figures.filter(
    (f) => f.ownerId === playerId && f.location !== 'reserve' && f.location !== 'valhalla'
  );
}

export function getPlayerFiguresInValhalla(state: GameState, playerId: string): FigureInstance[] {
  return state.figures.filter((f) => f.ownerId === playerId && f.location === 'valhalla');
}

export function getPlayerReserveFigures(state: GameState, playerId: string, unitType?: UnitType): FigureInstance[] {
  return state.figures.filter(
    (f) => f.ownerId === playerId && f.location === 'reserve' && (!unitType || f.unitType === unitType)
  );
}

export function getProvinceFigures(state: GameState, provinceId: ProvinceId): FigureInstance[] {
  return state.figures.filter((f) => f.location === provinceId);
}

export function getFjordFigures(state: GameState, fjordId: FjordId): FigureInstance[] {
  return state.figures.filter((f) => f.location === fjordId);
}

export function getAdjacentSupportingShips(
  state: GameState,
  provinceId: ProvinceId,
  playerId?: string
): FigureInstance[] {
  const fjords = PROVINCE_DEFS[provinceId].adjacentFjords;
  if (!fjords.length) return [];
  return state.figures.filter(
    (f) =>
      fjords.includes(f.location as FjordId) &&
      isNavalUnit(f.unitType) &&
      (!playerId || f.ownerId === playerId)
  );
}

export function hasOpenSlot(state: GameState, targetId: LocationId): boolean {
  if (isFjordId(targetId)) {
    return getFjordFigures(state, targetId).length < FJORD_DEFS[targetId].capacity;
  }
  if (state.provinces[targetId].destroyed) return false;
  if (targetId === 'yggdrasil') return true;
  return getProvinceFigures(state, targetId).length < PROVINCE_DEFS[targetId].capacity;
}

export function getValidInvadeTargets(
  state: GameState,
  playerId: string,
  unitType: UnitType,
  opts?: { freeBonus?: boolean; ignoreCost?: boolean }
): LocationId[] {
  const player = state.players.find((p) => p.id === playerId);
  if (!player) return [];
  if (!opts?.ignoreCost && !opts?.freeBonus && player.rage < getUnitInvadeCost(player, unitType)) {
    return [];
  }
  // Check Horns board limit (ships/sea serpents in fjords still count toward Horns in Blood Rage)
  if (getPlayerFiguresOnBoard(state, playerId).length >= player.stats.horns) {
    return [];
  }
  if (!isMonsterUnit(unitType) && getPlayerReserveFigures(state, playerId, unitType).length === 0) {
    return [];
  }
  if (isNavalUnit(unitType)) {
    return ALL_FJORD_IDS.filter((fid) => hasOpenSlot(state, fid));
  }
  // Yggdrasil cannot be directly invaded — must be marched into!
  return OUTER_PROVINCE_IDS.filter((pid) => hasOpenSlot(state, pid));
}

export function getValidMarchSources(state: GameState, playerId: string): LocationId[] {
  const locs = new Set<LocationId>();
  for (const f of getPlayerFiguresOnBoard(state, playerId)) {
    locs.add(f.location as LocationId);
  }
  return Array.from(locs);
}

export function getMarchCost(player: PlayerState, figures: FigureInstance[]): number {
  if (
    player.upgrades.leader?.effectId === 'free_leader_march' &&
    figures.some((f) => f.unitType === 'leader')
  ) {
    return 0;
  }
  return 1;
}

export function getValidMarchTargets(
  state: GameState,
  playerId: string,
  figureIds: string[]
): LocationId[] {
  const player = state.players.find((p) => p.id === playerId);
  if (!player || figureIds.length === 0) return [];
  const figs = state.figures.filter((f) => figureIds.includes(f.id) && f.ownerId === playerId);
  if (figs.length !== figureIds.length) return [];
  if (player.rage < getMarchCost(player, figs)) return [];

  const sourceLoc = figs[0].location;
  if (sourceLoc === 'reserve' || sourceLoc === 'valhalla') return [];
  if (!figs.every((f) => f.location === sourceLoc)) return [];

  const naval = isNavalUnit(figs[0].unitType);
  if (figs.some((f) => isNavalUnit(f.unitType) !== naval)) return [];

  if (naval) {
    return ALL_FJORD_IDS.filter(
      (fid) => fid !== sourceLoc && getFjordFigures(state, fid).length + figs.length <= FJORD_DEFS[fid].capacity
    );
  }
  return ALL_PROVINCE_IDS.filter((pid) => {
    if (pid === sourceLoc || state.provinces[pid].destroyed) return false;
    if (pid === 'yggdrasil') return true;
    return getProvinceFigures(state, pid).length + figs.length <= PROVINCE_DEFS[pid].capacity;
  });
}

export function getValidPillageTargets(state: GameState, playerId: string): ProvinceId[] {
  return ALL_PROVINCE_IDS.filter((pid) => {
    const ps = state.provinces[pid];
    if (ps.destroyed || ps.pillaged) return false;
    return state.figures.some((f) => f.location === pid && f.ownerId === playerId);
  });
}

export function hasAnyLegalAction(state: GameState, playerId: string): boolean {
  const player = state.players.find((p) => p.id === playerId);
  if (!player || player.passed) return false;
  if (getValidPillageTargets(state, playerId).length > 0) return true;
  if (player.hand.some((c) => c.type === 'quest')) return true;
  if (player.hand.some((c) => c.type === 'upgrade' && player.rage >= c.rageCost)) return true;
  if (getValidInvadeTargets(state, playerId, 'leader').length > 0) return true;
  if (getValidInvadeTargets(state, playerId, 'warrior').length > 0) return true;
  if (getValidInvadeTargets(state, playerId, 'ship').length > 0) return true;
  if (player.rage >= 1 && getValidMarchSources(state, playerId).length > 0) return true;
  return false;
}

function getAgeDraftDeck(age: 1 | 2 | 3, numPlayers: number, seed: number): [Card[], number] {
  const eligible = ALL_CARDS.filter((c) => c.age === age && c.minPlayers <= numPlayers);
  return seededShuffle(eligible, seed);
}

function dealDraftPacks(players: PlayerState[], age: 1 | 2 | 3, seed: number): [Record<string, Card[]>, number] {
  const [deck, nextSeed] = getAgeDraftDeck(age, players.length, seed);
  const packs: Record<string, Card[]> = {};
  const cardsPerPlayer = 8;
  players.forEach((p, idx) => {
    packs[p.id] = deck.slice(idx * cardsPerPlayer, (idx + 1) * cardsPerPlayer);
  });
  return [packs, nextSeed];
}

function createStartingFigures(players: PlayerState[]): FigureInstance[] {
  const figs: FigureInstance[] = [];
  for (const p of players) {
    for (let i = 0; i < STARTING_WARRIORS; i++) {
      figs.push({
        id: `${p.clanId}-warrior-${i + 1}`,
        ownerId: p.id,
        clanId: p.clanId,
        unitType: 'warrior',
        location: 'reserve',
        baseStrength: 1,
      });
    }
    figs.push({
      id: `${p.clanId}-leader-1`,
      ownerId: p.id,
      clanId: p.clanId,
      unitType: 'leader',
      location: 'reserve',
      baseStrength: 3,
    });
    for (let i = 0; i < STARTING_SHIPS; i++) {
      figs.push({
        id: `${p.clanId}-ship-${i + 1}`,
        ownerId: p.id,
        clanId: p.clanId,
        unitType: 'ship',
        location: 'reserve',
        baseStrength: 2,
      });
    }
  }
  return figs;
}

export function createInitialGame(configs: PlayerConfig[], seed = 133742): GameState {
  if (configs.length < 2 || configs.length > 4) {
    throw new Error('Blood & Glory supports 2 to 4 players.');
  }
  let s = seed >>> 0;
  const players: PlayerState[] = configs.map((cfg) => ({
    id: `p-${cfg.clanId}`,
    name: cfg.name,
    clanId: cfg.clanId,
    isAI: cfg.isAI,
    aiDifficulty: cfg.aiDifficulty ?? 'normal',
    stats: { rage: 6, axes: 3, horns: 4 },
    rage: 6,
    glory: 0,
    gloryBreakdown: { combat: 0, pillage: 0, quests: 0, valhalla: 0, milestones: 0 },
    hand: [],
    activeQuests: [],
    completedQuests: [],
    upgrades: { warrior: null, leader: null, ship: null, clan: [], monsters: [] },
    passed: false,
    usedFreeWarriorThisAge: false,
    discard: [],
  }));

  const [shuffledOuter, nextSeed1] = seededShuffle([...OUTER_PROVINCE_IDS], s);
  s = nextSeed1;

  const preDestroyedCount = players.length === 2 ? 2 : players.length === 3 ? 1 : 0;
  const preDestroyed = new Set(shuffledOuter.slice(0, preDestroyedCount));
  const surviving = shuffledOuter.slice(preDestroyedCount);
  const doomedProvinces: [ProvinceId, ProvinceId, ProvinceId] = [surviving[0], surviving[1], surviving[2]];

  const provinces = {} as Record<ProvinceId, ProvinceState>;
  for (const pid of ALL_PROVINCE_IDS) {
    provinces[pid] = {
      id: pid,
      pillaged: false,
      destroyed: preDestroyed.has(pid),
    };
  }

  const [draftPacks, nextSeed2] = dealDraftPacks(players, 1, s);
  s = nextSeed2;

  const draftSelections: Record<string, string | null> = {};
  for (const p of players) draftSelections[p.id] = null;

  const state: GameState = {
    version: 1,
    seed: s,
    age: 1,
    phase: 'DRAFT',
    players,
    figures: createStartingFigures(players),
    provinces,
    doomedProvinces,
    firstPlayerIndex: 0,
    activePlayerIndex: 0,
    draftRound: 1,
    draftPacks,
    draftSelections,
    pendingCombat: null,
    lastQuestSummary: null,
    lastRagnarokSummary: null,
    log: [],
    actionCount: 0,
  };

  state.log = addLog(
    state,
    `Age I begins! Ragnarok threatens ${PROVINCE_DEFS[doomedProvinces[0]].name}. Draft your Gods' Gifts!`,
    { kind: 'draft' }
  );
  if (preDestroyedCount > 0) {
    const names = Array.from(preDestroyed).map((p) => PROVINCE_DEFS[p].name).join(', ');
    state.log = addLog(state, `Starting ruins (${players.length}P): ${names} begin destroyed.`, { kind: 'info' });
  }
  return state;
}

function sendFigureToValhalla(
  state: GameState,
  figureId: string,
  reasonBucket: 'valhalla' | 'combat' = 'valhalla'
): GameState {
  const fig = state.figures.find((f) => f.id === figureId);
  if (!fig || fig.location === 'valhalla' || fig.location === 'reserve') return state;
  const figures = state.figures.map((f) =>
    f.id === figureId ? { ...f, location: 'valhalla' as const } : f
  );
  let players = state.players;
  let log = state.log;
  const owner = players.find((p) => p.id === fig.ownerId);
  if (owner && hasUpgradeEffect(owner, 'valhalla_glory_2')) {
    players = players.map((p) => (p.id === owner.id ? addGlory(p, 2, reasonBucket) : p));
    log = addLog(state, `${owner.name} earns +2 Glory (Loki's Blessing) as ${fig.unitType} enters Valhalla.`, {
      clanId: owner.clanId,
      kind: 'combat',
    });
  }
  return { ...state, figures, players, log };
}

function applyPillageReward(state: GameState, playerId: string, reward: PillageReward, provinceName: string): GameState {
  let players = state.players.map((p) => {
    if (p.id !== playerId) return p;
    let np = p;
    if (reward.kind === 'rage') np = applyStatIncrease(np, 'rage', 1);
    else if (reward.kind === 'axes') np = applyStatIncrease(np, 'axes', 1);
    else if (reward.kind === 'horns') np = applyStatIncrease(np, 'horns', 1);
    else if (reward.kind === 'glory_5') np = addGlory(np, 5, 'pillage');
    else if (reward.kind === 'all_stats') {
      np = applyStatIncrease(np, 'rage', 1);
      np = applyStatIncrease(np, 'axes', 1);
      np = applyStatIncrease(np, 'horns', 1);
    }
    return np;
  });
  const owner = players.find((p) => p.id === playerId)!;
  return {
    ...state,
    players,
    log: addLog(state, `${owner.name} pillages ${provinceName}: ${reward.label}!`, {
      clanId: owner.clanId,
      kind: 'pillage',
    }),
  };
}

function advanceTurnOrEndAge(state: GameState): GameState {
  const n = state.players.length;
  for (let step = 1; step <= n; step++) {
    const idx = (state.activePlayerIndex + step) % n;
    if (!state.players[idx].passed) {
      return { ...state, activePlayerIndex: idx, phase: 'ACTION' };
    }
  }
  // All players passed -> Quest Resolution
  return runQuestResolution(state);
}

function getEligibleCallToBattlePlayers(state: GameState, provinceId: ProvinceId, pillagerId: string): string[] {
  if (!hasOpenSlot(state, provinceId)) return [];
  const adjProvs = PROVINCE_DEFS[provinceId].adjacentProvinces.filter((p) => !state.provinces[p].destroyed);
  const pillagerIdx = state.players.findIndex((p) => p.id === pillagerId);
  const queue: string[] = [];
  for (let step = 1; step < state.players.length; step++) {
    const p = state.players[(pillagerIdx + step) % state.players.length];
    const hasAdjacent = state.figures.some(
      (f) => f.ownerId === p.id && adjProvs.includes(f.location as ProvinceId)
    );
    if (hasAdjacent) queue.push(p.id);
  }
  return queue;
}

export function getAdjacentFiguresForCall(state: GameState, provinceId: ProvinceId, playerId: string): FigureInstance[] {
  const adjProvs = PROVINCE_DEFS[provinceId].adjacentProvinces.filter((p) => !state.provinces[p].destroyed);
  return state.figures.filter(
    (f) => f.ownerId === playerId && adjProvs.includes(f.location as ProvinceId)
  );
}

function getInvolvedCombatPlayerIds(state: GameState, provinceId: ProvinceId): string[] {
  const ids = new Set<string>();
  for (const f of getProvinceFigures(state, provinceId)) ids.add(f.ownerId);
  for (const s of getAdjacentSupportingShips(state, provinceId)) ids.add(s.ownerId);
  return Array.from(ids);
}

export function calculateCombatStrengths(
  state: GameState,
  provinceId: ProvinceId,
  cardSelections: Record<string, string | null | undefined>,
  involvedIds?: string[]
): CombatParticipantSummary[] {
  const participants = involvedIds ?? getInvolvedCombatPlayerIds(state, provinceId);
  return participants.map((playerId) => {
    const player = state.players.find((p) => p.id === playerId)!;
    const figs = getProvinceFigures(state, provinceId).filter((f) => f.ownerId === playerId);
    const ships = getAdjacentSupportingShips(state, provinceId, playerId);

    const figureStrength = figs.reduce((sum, f) => sum + getUnitTotalStrength(player, f), 0);
    const shipSupportStrength = ships.reduce((sum, s) => sum + getUnitTotalStrength(player, s), 0);
    const upgradeBonus = 0; // already folded into getUnitTotalStrength

    const cardId = cardSelections[playerId] ?? null;
    const card = cardId ? player.hand.find((c) => c.id === cardId) ?? null : null;
    const cardStrength = card ? card.strengthBonus : 0;

    return {
      playerId,
      clanId: player.clanId,
      figureIds: figs.map((f) => f.id),
      supportingShipIds: ships.map((s) => s.id),
      figureStrength,
      shipSupportStrength,
      upgradeBonus,
      cardId: card?.id ?? null,
      cardName: card?.name ?? null,
      cardStrength,
      totalStrength: figureStrength + shipSupportStrength + cardStrength,
      notes: [],
    };
  });
}

function beginBattleCardsOrUncontested(state: GameState, combat: PendingCombatState): GameState {
  const involved = getInvolvedCombatPlayerIds(state, combat.provinceId);
  const enemies = involved.filter((id) => id !== combat.pillagerId);

  if (enemies.length === 0) {
    // Uncontested pillage!
    const provDef = PROVINCE_DEFS[combat.provinceId];
    let next: GameState = {
      ...state,
      provinces: {
        ...state.provinces,
        [combat.provinceId]: { ...state.provinces[combat.provinceId], pillaged: true },
      },
      pendingCombat: {
        ...combat,
        involvedPlayerIds: involved,
        resolved: true,
        winnerId: combat.pillagerId,
        isTie: false,
        uncontested: true,
        summaries: calculateCombatStrengths(state, combat.provinceId, {}, involved),
        pillageRewardApplied: provDef.reward.label,
      },
      phase: 'PILLAGE_RESOLVE',
    };
    next = applyPillageReward(next, combat.pillagerId, provDef.reward, provDef.name);
    return next;
  }

  const selections: Record<string, string | null | undefined> = {};
  for (const id of involved) selections[id] = undefined;

  return {
    ...state,
    pendingCombat: {
      ...combat,
      involvedPlayerIds: involved,
      battleCardSelections: selections,
      callToBattleQueue: [],
      callToBattleIndex: 0,
    },
    phase: 'PILLAGE_BATTLE_CARDS',
    log: addLog(state, `Battle erupts in ${PROVINCE_DEFS[combat.provinceId].name}! Choose battle cards.`, {
      kind: 'combat',
      phase: 'PILLAGE_BATTLE_CARDS',
    }),
  };
}

function resolveBattle(state: GameState): GameState {
  const combat = state.pendingCombat;
  if (!combat) return state;
  const provDef = PROVINCE_DEFS[combat.provinceId];
  const summaries = calculateCombatStrengths(
    state,
    combat.provinceId,
    combat.battleCardSelections,
    combat.involvedPlayerIds
  );

  const maxStr = Math.max(...summaries.map((s) => s.totalStrength));
  const winners = summaries.filter((s) => s.totalStrength === maxStr);
  const isTie = winners.length > 1;
  const winnerId = isTie ? null : winners[0].playerId;

  let next: GameState = { ...state };

  if (isTie) {
    // Everyone inside the province goes to Valhalla; province NOT pillaged
    for (const s of summaries) {
      for (const fid of s.figureIds) {
        next = sendFigureToValhalla(next, fid, 'valhalla');
      }
      s.notes.push('Tie! Figures slain to Valhalla.');
      if (s.cardId) {
        const pl = next.players.find((p) => p.id === s.playerId)!;
        const card = pl.hand.find((c) => c.id === s.cardId);
        if (card && card.effectId.startsWith('lose_')) {
          s.notes.push(`${card.name} discarded on tie.`);
          next = {
            ...next,
            players: next.players.map((p) =>
              p.id === pl.id
                ? { ...p, hand: p.hand.filter((c) => c.id !== card.id), discard: [...p.discard, card] }
                : p
            ),
          };
        }
      }
    }
    next = {
      ...next,
      log: addLog(next, `Stalemate in ${provDef.name} (STR ${maxStr})! All warriors fall to Valhalla.`, {
        kind: 'combat',
      }),
    };
  } else if (winnerId) {
    const winnerSummary = summaries.find((s) => s.playerId === winnerId)!;
    const winnerBefore = next.players.find((p) => p.id === winnerId)!;
    const winnerCard = winnerSummary.cardId
      ? winnerBefore.hand.find((c) => c.id === winnerSummary.cardId) ?? null
      : null;

    // Discard winner's played card
    if (winnerCard) {
      next = {
        ...next,
        players: next.players.map((p) =>
          p.id === winnerId
            ? {
                ...p,
                hand: p.hand.filter((c) => c.id !== winnerCard.id),
                discard: [...p.discard, winnerCard],
              }
            : p
        ),
      };
    }

    // Winner base Axes Glory
    let winGlory = winnerBefore.stats.axes;
    winnerSummary.notes.push(`+${winnerBefore.stats.axes} Glory (Axes)`);

    // Winner card win bonus
    if (winnerCard) {
      if (winnerCard.effectId === 'win_glory_1') {
        winGlory += 1;
        winnerSummary.notes.push('+1 Glory (Card)');
      } else if (winnerCard.effectId === 'win_glory_2') {
        winGlory += 2;
        winnerSummary.notes.push('+2 Glory (Card)');
      } else if (winnerCard.effectId === 'win_glory_3') {
        winGlory += 3;
        winnerSummary.notes.push('+3 Glory (Card)');
      } else if (winnerCard.effectId === 'win_glory_4') {
        winGlory += 4;
        winnerSummary.notes.push('+4 Glory (Card)');
      } else if (winnerCard.effectId === 'win_gain_rage_1') {
        next = {
          ...next,
          players: next.players.map((p) => (p.id === winnerId ? applyStatIncrease(p, 'rage', 1) : p)),
        };
        winnerSummary.notes.push('+1 Rage (Heimdall)');
      }
    }

    // Clan upgrade win bonuses
    if (hasUpgradeEffect(winnerBefore, 'win_extra_glory_2')) {
      winGlory += 2;
      winnerSummary.notes.push('+2 Glory (Skald)');
    }
    // Supporting ship upgrade win bonus
    if (winnerSummary.supportingShipIds.length > 0 && hasUpgradeEffect(winnerBefore, 'ship_str_plus_2_win_2')) {
      winGlory += 2;
      winnerSummary.notes.push('+2 Glory (Fjord Raiders)');
    }
    // Monster win bonuses
    for (const fid of winnerSummary.figureIds) {
      const fig = next.figures.find((f) => f.id === fid);
      if (!fig?.monsterCardId) continue;
      const mc = winnerBefore.upgrades.monsters.find((m) => m.id === fig.monsterCardId);
      if (!mc) continue;
      if (mc.effectId === 'monster_win_glory_2') {
        winGlory += 2;
        winnerSummary.notes.push(`+2 Glory (${mc.name})`);
      } else if (mc.effectId === 'monster_win_glory_3') {
        winGlory += 3;
        winnerSummary.notes.push(`+3 Glory (${mc.name})`);
      } else if (mc.effectId === 'monster_win_glory_4') {
        winGlory += 4;
        winnerSummary.notes.push(`+4 Glory (${mc.name})`);
      }
    }

    next = {
      ...next,
      players: next.players.map((p) => (p.id === winnerId ? addGlory(p, winGlory, 'combat') : p)),
      log: addLog(
        next,
        `${winnerBefore.name} wins battle in ${provDef.name} (STR ${maxStr}) for +${winGlory} Glory!`,
        { clanId: winnerBefore.clanId, kind: 'combat' }
      ),
    };

    // Process losers
    for (const s of summaries) {
      if (s.playerId === winnerId) continue;
      const loserBefore = next.players.find((p) => p.id === s.playerId)!;
      const loserCard = s.cardId ? loserBefore.hand.find((c) => c.id === s.cardId) ?? null : null;

      let saveOne = loserCard?.effectId === 'lose_save_1';
      let sentToValhalla = 0;

      for (const fid of s.figureIds) {
        const fig = next.figures.find((f) => f.id === fid)!;
        if (saveOne && (fig.unitType === 'warrior' || fig.unitType === 'leader')) {
          saveOne = false;
          next = {
            ...next,
            figures: next.figures.map((f) => (f.id === fid ? { ...f, location: 'reserve' as const } : f)),
          };
          s.notes.push(`Spared 1 ${fig.unitType} to reserve.`);
          continue;
        }
        next = sendFigureToValhalla(next, fid, 'valhalla');
        sentToValhalla += 1;
      }

      if (loserCard) {
        let discardLoserCard = false;
        if (loserCard.effectId === 'lose_steal_rage_1') {
          discardLoserCard = true;
          next = stealRage(next, winnerId, loserBefore.id, 1);
          next = {
            ...next,
            players: next.players.map((p) => (p.id === loserBefore.id ? addGlory(p, 2, 'combat') : p)),
          };
          s.notes.push(`${loserCard.name}: Stole 1 Rage & +2 Glory!`);
        } else if (loserCard.effectId === 'lose_steal_rage_2') {
          discardLoserCard = true;
          next = stealRage(next, winnerId, loserBefore.id, 2);
          const bonus = loserCard.age === 3 ? 6 : 4;
          next = {
            ...next,
            players: next.players.map((p) => (p.id === loserBefore.id ? addGlory(p, bonus, 'combat') : p)),
          };
          s.notes.push(`${loserCard.name}: Stole 2 Rage & +${bonus} Glory!`);
        } else if (loserCard.effectId === 'lose_glory_per_dead_2') {
          discardLoserCard = true;
          const g = sentToValhalla * 2;
          next = {
            ...next,
            players: next.players.map((p) => (p.id === loserBefore.id ? addGlory(p, g, 'valhalla') : p)),
          };
          s.notes.push(`${loserCard.name}: +${g} Glory (${sentToValhalla} slain)!`);
        } else if (loserCard.effectId === 'lose_glory_per_dead_3') {
          discardLoserCard = true;
          const g = sentToValhalla * 3;
          next = {
            ...next,
            players: next.players.map((p) => (p.id === loserBefore.id ? addGlory(p, g, 'valhalla') : p)),
          };
          s.notes.push(`${loserCard.name}: +${g} Glory (${sentToValhalla} slain)!`);
        } else if (loserCard.effectId === 'lose_glory_per_dead_4') {
          discardLoserCard = true;
          const g = sentToValhalla * 4;
          next = {
            ...next,
            players: next.players.map((p) => (p.id === loserBefore.id ? addGlory(p, g, 'valhalla') : p)),
          };
          s.notes.push(`${loserCard.name}: +${g} Glory (${sentToValhalla} slain)!`);
        } else if (loserCard.effectId === 'lose_save_1') {
          discardLoserCard = false; // Returns to hand!
          s.notes.push(`${loserCard.name} returns to hand.`);
        } else {
          s.notes.push('Card returns to hand.');
        }

        if (discardLoserCard) {
          next = {
            ...next,
            players: next.players.map((p) =>
              p.id === loserBefore.id
                ? { ...p, hand: p.hand.filter((c) => c.id !== loserCard.id), discard: [...p.discard, loserCard] }
                : p
            ),
          };
        }
      }
    }

    // Pillager reward if pillager won
    let pillageRewardApplied: string | null = null;
    if (winnerId === combat.pillagerId) {
      pillageRewardApplied = provDef.reward.label;
      next = {
        ...next,
        provinces: {
          ...next.provinces,
          [combat.provinceId]: { ...next.provinces[combat.provinceId], pillaged: true },
        },
      };
      next = applyPillageReward(next, winnerId, provDef.reward, provDef.name);
    }

    return {
      ...next,
      pendingCombat: {
        ...combat,
        resolved: true,
        winnerId,
        isTie,
        uncontested: false,
        summaries,
        pillageRewardApplied,
      },
      phase: 'PILLAGE_RESOLVE',
    };
  }

  return {
    ...next,
    pendingCombat: {
      ...combat,
      resolved: true,
      winnerId: null,
      isTie: true,
      uncontested: false,
      summaries,
      pillageRewardApplied: null,
    },
    phase: 'PILLAGE_RESOLVE',
  };
}

function stealRage(state: GameState, victimId: string, thiefId: string, amount: number): GameState {
  const victim = state.players.find((p) => p.id === victimId);
  if (!victim) return state;
  const stolen = Math.min(amount, victim.rage);
  if (stolen <= 0) return state;
  return {
    ...state,
    players: state.players.map((p) => {
      if (p.id === victimId) return { ...p, rage: Math.max(0, p.rage - stolen) };
      if (p.id === thiefId) return { ...p, rage: clampStat('rage', p.rage + stolen) };
      return p;
    }),
  };
}

function getRegionStrengthByPlayer(state: GameState, region: string): Record<string, number> {
  const scores: Record<string, number> = {};
  for (const p of state.players) scores[p.id] = 0;

  for (const pid of ALL_PROVINCE_IDS) {
    const def = PROVINCE_DEFS[pid];
    if (def.region !== region || state.provinces[pid].destroyed) continue;
    for (const f of getProvinceFigures(state, pid)) {
      const owner = state.players.find((p) => p.id === f.ownerId)!;
      scores[f.ownerId] += getUnitTotalStrength(owner, f);
    }
  }
  return scores;
}

function runQuestResolution(state: GameState): GameState {
  const entries: QuestResolutionEntry[] = [];
  let players = [...state.players];
  let log = state.log;

  for (let i = 0; i < players.length; i++) {
    let p = players[i];
    const completedCards: Card[] = [];

    for (const q of p.activeQuests) {
      const target = q.questTarget;
      let completed = false;
      if (target?.kind === 'valhalla') {
        completed = getPlayerFiguresInValhalla(state, p.id).length >= target.minCount;
      } else if (target?.kind === 'region' && target.region === 'yggdrasil') {
        completed = state.figures.some((f) => f.ownerId === p.id && f.location === 'yggdrasil');
      } else if (target?.kind === 'region' && target.region) {
        const regScores = getRegionStrengthByPlayer(state, target.region);
        const myStr = regScores[p.id] ?? 0;
        const maxStr = Math.max(...Object.values(regScores));
        completed = myStr > 0 && myStr === maxStr && Object.values(regScores).filter((v) => v === maxStr).length === 1;
      }

      if (completed && target) {
        p = addGlory(p, target.gloryReward, 'quests');
        p = applyStatIncrease(p, target.statReward, 1);
        completedCards.push(q);
        log = addLog(
          state,
          `${p.name} fulfills quest "${q.name}" for +${target.gloryReward} Glory & +1 ${target.statReward.toUpperCase()}!`,
          { clanId: p.clanId, kind: 'quest', phase: 'QUEST_RESOLUTION' }
        );
        entries.push({
          playerId: p.id,
          clanId: p.clanId,
          card: q,
          completed: true,
          gloryAwarded: target.gloryReward,
          statAwarded: target.statReward,
        });
      } else {
        entries.push({
          playerId: p.id,
          clanId: p.clanId,
          card: q,
          completed: false,
          gloryAwarded: 0,
          statAwarded: null,
        });
      }
    }

    // Discard excess hand cards down to keepLimit (1 normally, 2 with Frigg's Bounty)
    const keepLimit = hasUpgradeEffect(p, 'gain_horns_1') ? 2 : 1;
    const kept = p.hand.slice(0, keepLimit);
    const discarded = p.hand.slice(keepLimit);

    players[i] = {
      ...p,
      hand: kept,
      discard: [...p.discard, ...discarded, ...p.activeQuests.filter((q) => !completedCards.includes(q))],
      completedQuests: [...p.completedQuests, ...completedCards],
      activeQuests: [],
    };
  }

  return {
    ...state,
    players,
    phase: 'QUEST_RESOLUTION',
    lastQuestSummary: entries,
    log,
  };
}

function runRagnarok(state: GameState): GameState {
  const doomedId = state.doomedProvinces[state.age - 1];
  const def = PROVINCE_DEFS[doomedId];
  const gloryPerFig = state.age === 1 ? 2 : state.age === 2 ? 3 : 4;
  const victims = getProvinceFigures(state, doomedId);

  let next: GameState = {
    ...state,
    provinces: {
      ...state.provinces,
      [doomedId]: { ...state.provinces[doomedId], destroyed: true, pillaged: true },
    },
  };

  const countByPlayer: Record<string, number> = {};
  for (const fig of victims) {
    countByPlayer[fig.ownerId] = (countByPlayer[fig.ownerId] ?? 0) + 1;
    next = sendFigureToValhalla(next, fig.id, 'valhalla');
  }

  const casualties: RagnarokSummary['casualties'] = [];
  next = {
    ...next,
    players: next.players.map((p) => {
      const cnt = countByPlayer[p.id] ?? 0;
      if (cnt === 0) return p;
      const g = cnt * gloryPerFig;
      casualties.push({ playerId: p.id, clanId: p.clanId, count: cnt, glory: g });
      return addGlory(p, g, 'valhalla');
    }),
  };

  const summary: RagnarokSummary = {
    age: state.age,
    provinceId: doomedId,
    provinceName: def.name,
    gloryPerFigure: gloryPerFig,
    casualties,
  };

  return {
    ...next,
    phase: 'RAGNAROK',
    lastRagnarokSummary: summary,
    log: addLog(
      next,
      `RAGNAROK consumes ${def.name}! ${victims.length} figure(s) ascend to Valhalla (+${gloryPerFig} Glory each).`,
      { kind: 'ragnarok', phase: 'RAGNAROK' }
    ),
  };
}

function advanceAgeOrEndGame(state: GameState): GameState {
  // Release all figures from Valhalla back to owner reserves
  const figures = state.figures.map((f) => (f.location === 'valhalla' ? { ...f, location: 'reserve' as const } : f));

  if (state.age === 3) {
    // End of game stat milestones: 8-9 -> +10 Glory, 10+ -> +20 Glory
    const players = state.players.map((p) => {
      let np = p;
      let bonus = 0;
      for (const val of [p.stats.rage, p.stats.axes, p.stats.horns]) {
        if (val >= 10) bonus += 20;
        else if (val >= 8) bonus += 10;
      }
      np = addGlory(np, bonus, 'milestones');
      return { ...np, passed: true };
    });

    const winner = [...players].sort((a, b) => b.glory - a.glory)[0];
    return {
      ...state,
      figures,
      players,
      phase: 'GAME_OVER',
      log: addLog(
        state,
        `The Saga ends! ${winner.name} claims eternal glory with ${winner.glory} Glory!`,
        { clanId: winner.clanId, kind: 'quest', phase: 'GAME_OVER' }
      ),
    };
  }

  const nextAge = (state.age + 1) as 1 | 2 | 3;
  const nextFirst = (state.firstPlayerIndex + 1) % state.players.length;
  const provinces = { ...state.provinces };
  for (const pid of ALL_PROVINCE_IDS) {
    if (!provinces[pid].destroyed) {
      provinces[pid] = { ...provinces[pid], pillaged: false };
    }
  }

  const players = state.players.map((p) => ({
    ...p,
    rage: p.stats.rage,
    passed: false,
    usedFreeWarriorThisAge: false,
  }));

  const [draftPacks, nextSeed] = dealDraftPacks(players, nextAge, state.seed);
  const draftSelections: Record<string, string | null> = {};
  for (const p of players) draftSelections[p.id] = null;

  return {
    ...state,
    seed: nextSeed,
    age: nextAge,
    figures,
    provinces,
    players,
    firstPlayerIndex: nextFirst,
    activePlayerIndex: nextFirst,
    phase: 'DRAFT',
    draftRound: 1,
    draftPacks,
    draftSelections,
    pendingCombat: null,
    lastQuestSummary: null,
    lastRagnarokSummary: null,
    log: addLog(
      state,
      `Age ${nextAge === 2 ? 'II' : 'III'} dawns! Valhalla releases the slain. Doom approaches ${PROVINCE_DEFS[state.doomedProvinces[nextAge - 1]].name}.`,
      { kind: 'draft', phase: 'DRAFT' }
    ),
  };
}

export function applyGameAction(state: GameState, action: GameAction): GameState {
  const base: GameState = { ...state, actionCount: state.actionCount + 1 };

  switch (action.type) {
    case 'DRAFT_PICK': {
      if (state.phase !== 'DRAFT') return state;
      const pack = state.draftPacks[action.playerId];
      if (!pack || !pack.some((c) => c.id === action.cardId)) return state;
      if (state.draftSelections[action.playerId]) return state;

      const draftSelections = { ...state.draftSelections, [action.playerId]: action.cardId };
      const allSelected = state.players.every((p) => Boolean(draftSelections[p.id]));
      if (!allSelected) {
        return { ...base, draftSelections };
      }

      // Resolve simultaneous pick & rotate remaining packs
      const remainingPacks: Card[][] = [];
      const players = state.players.map((p) => {
        const pickedId = draftSelections[p.id]!;
        const pPack = state.draftPacks[p.id];
        const card = pPack.find((c) => c.id === pickedId)!;
        remainingPacks.push(pPack.filter((c) => c.id !== pickedId));
        return { ...p, hand: [...p.hand, card] };
      });

      if (state.draftRound >= 6) {
        // Discard remaining 2 cards, enter ACTION phase!
        const nextPlayers = players.map((p) => ({
          ...p,
          rage: p.stats.rage,
          passed: false,
          usedFreeWarriorThisAge: false,
        }));
        return {
          ...base,
          players: nextPlayers,
          phase: 'ACTION',
          draftPacks: {},
          draftSelections: {},
          activePlayerIndex: state.firstPlayerIndex,
          log: addLog(base, `Gods' Gifts draft complete! Action Phase begins (Age ${state.age}).`, {
            kind: 'draft',
            phase: 'ACTION',
          }),
        };
      }

      // Rotate packs: Age I & III clockwise (+1), Age II counter-clockwise (-1)
      const dir = state.age === 2 ? -1 : 1;
      const nextPacks: Record<string, Card[]> = {};
      const nextSelections: Record<string, string | null> = {};
      players.forEach((p, idx) => {
        const srcIdx = (idx - dir + players.length) % players.length;
        nextPacks[p.id] = remainingPacks[srcIdx];
        nextSelections[p.id] = null;
      });

      return {
        ...base,
        players,
        draftRound: state.draftRound + 1,
        draftPacks: nextPacks,
        draftSelections: nextSelections,
      };
    }

    case 'INVADE': {
      if (state.phase !== 'ACTION') return state;
      const active = state.players[state.activePlayerIndex];
      if (active.id !== action.playerId || active.passed) return state;
      const valid = getValidInvadeTargets(state, action.playerId, action.unitType, {
        freeBonus: action.freeBonus,
      });
      if (!valid.includes(action.targetId)) return state;

      const reserveFig = getPlayerReserveFigures(state, action.playerId, action.unitType)[0];
      if (!reserveFig) return state;

      const cost = action.freeBonus ? 0 : getUnitInvadeCost(active, action.unitType);
      const figures = state.figures.map((f) =>
        f.id === reserveFig.id ? { ...f, location: action.targetId } : f
      );
      const players = state.players.map((p) =>
        p.id === active.id
          ? {
              ...p,
              rage: Math.max(0, p.rage - cost),
              usedFreeWarriorThisAge: action.freeBonus ? true : p.usedFreeWarriorThisAge,
            }
          : p
      );

      let next: GameState = {
        ...base,
        figures,
        players,
        log: addLog(
          base,
          `${active.name} invades ${getLocationName(action.targetId)} with a ${action.unitType.replace('_', ' ')}${cost > 0 ? ` (${cost} Rage)` : ' (Free)'}.`,
          { clanId: active.clanId }
        ),
      };

      // Trigger Troll / Giant / Fire Giant slay effect on re-invasion from reserve
      if (isMonsterUnit(action.unitType) && reserveFig.monsterCardId && isProvinceId(action.targetId)) {
        const mc = active.upgrades.monsters.find((m) => m.id === reserveFig.monsterCardId);
        if (mc?.effectId === 'monster_invade_slay_1') {
          next = triggerMonsterSlayOnInvade(next, action.targetId, active.id, mc.name);
        }
      }

      // Free bonus warrior from Freyja's Mead Hall stays on active player's turn if eligible
      if (
        !action.freeBonus &&
        action.unitType === 'warrior' &&
        hasUpgradeEffect(active, 'invade_bonus_warrior') &&
        !active.usedFreeWarriorThisAge &&
        getValidInvadeTargets(next, active.id, 'warrior', { freeBonus: true }).length > 0
      ) {
        // Place one bonus warrior automatically in same or open province for smooth flow
        const bonusTargets = getValidInvadeTargets(next, active.id, 'warrior', { freeBonus: true });
        const bestTarget = bonusTargets.includes(action.targetId) ? action.targetId : bonusTargets[0];
        return applyGameAction(next, {
          type: 'INVADE',
          playerId: active.id,
          unitType: 'warrior',
          targetId: bestTarget,
          freeBonus: true,
        });
      }

      return advanceTurnOrEndAge(next);
    }

    case 'MARCH': {
      if (state.phase !== 'ACTION') return state;
      const active = state.players[state.activePlayerIndex];
      if (active.id !== action.playerId || active.passed) return state;
      const valid = getValidMarchTargets(state, action.playerId, action.figureIds);
      if (!valid.includes(action.targetId)) return state;

      const moving = state.figures.filter((f) => action.figureIds.includes(f.id));
      const cost = getMarchCost(active, moving);
      const figures = state.figures.map((f) =>
        action.figureIds.includes(f.id) ? { ...f, location: action.targetId } : f
      );
      const players = state.players.map((p) =>
        p.id === active.id ? { ...p, rage: Math.max(0, p.rage - cost) } : p
      );

      return advanceTurnOrEndAge({
        ...base,
        figures,
        players,
        log: addLog(
          base,
          `${active.name} marches ${moving.length} figure(s) to ${getLocationName(action.targetId)} (${cost} Rage).`,
          { clanId: active.clanId }
        ),
      });
    }

    case 'PLAY_UPGRADE': {
      if (state.phase !== 'ACTION') return state;
      const active = state.players[state.activePlayerIndex];
      if (active.id !== action.playerId || active.passed) return state;
      const card = active.hand.find((c) => c.id === action.cardId);
      if (!card || card.type !== 'upgrade' || active.rage < card.rageCost) return state;

      let nextFigures = [...state.figures];
      let replacedMonsterIds: string[] = [];

      let nextUpgrades = {
        ...active.upgrades,
        clan: [...active.upgrades.clan],
        monsters: [...active.upgrades.monsters],
      };

      if (card.subtype === 'warrior') nextUpgrades.warrior = card;
      else if (card.subtype === 'leader') nextUpgrades.leader = card;
      else if (card.subtype === 'ship') nextUpgrades.ship = card;
      else if (card.subtype === 'clan') {
        if (nextUpgrades.clan.length >= 3) {
          const dropIdx = action.replaceClanSlotIndex ?? 0;
          nextUpgrades.clan.splice(dropIdx, 1);
        }
        nextUpgrades.clan.push(card);
      } else if (card.subtype === 'monster' && card.monsterUnitType) {
        if (nextUpgrades.monsters.length >= 2) {
          const evicted = nextUpgrades.monsters.shift()!;
          replacedMonsterIds.push(evicted.id);
          nextFigures = nextFigures.filter((f) => f.monsterCardId !== evicted.id);
        }
        nextUpgrades.monsters.push(card);
      }

      let updatedPlayer: PlayerState = {
        ...active,
        rage: Math.max(0, active.rage - card.rageCost),
        hand: active.hand.filter((c) => c.id !== card.id),
        upgrades: nextUpgrades,
      };

      // Immediate stat upgrade effects
      if (card.effectId === 'gain_axes_1') updatedPlayer = applyStatIncrease(updatedPlayer, 'axes', 1);
      else if (card.effectId === 'gain_axes_2') updatedPlayer = applyStatIncrease(updatedPlayer, 'axes', 2);
      else if (card.effectId === 'gain_rage_1') updatedPlayer = applyStatIncrease(updatedPlayer, 'rage', 1);
      else if (card.effectId === 'gain_rage_2') updatedPlayer = applyStatIncrease(updatedPlayer, 'rage', 2);
      else if (card.effectId === 'gain_horns_1') updatedPlayer = applyStatIncrease(updatedPlayer, 'horns', 1);
      else if (card.effectId === 'gain_horns_2') updatedPlayer = applyStatIncrease(updatedPlayer, 'horns', 2);

      // Spawn monster miniature
      let spawnedLoc: LocationId | null = null;
      if (card.subtype === 'monster' && card.monsterUnitType) {
        const mType = card.monsterUnitType;
        const mFig: FigureInstance = {
          id: `${active.clanId}-${card.id}`,
          ownerId: active.id,
          clanId: active.clanId,
          unitType: mType,
          location: 'reserve',
          baseStrength: card.monsterStrength ?? 3,
          monsterCardId: card.id,
        };
        const tempState: GameState = {
          ...base,
          figures: [...nextFigures, mFig],
          players: state.players.map((p) => (p.id === active.id ? updatedPlayer : p)),
        };
        const validLocs = getValidInvadeTargets(tempState, active.id, mType, { ignoreCost: true });
        if (action.targetLocationId && validLocs.includes(action.targetLocationId)) {
          mFig.location = action.targetLocationId;
          spawnedLoc = action.targetLocationId;
        } else if (validLocs.length > 0) {
          mFig.location = validLocs[0];
          spawnedLoc = validLocs[0];
        }
        nextFigures = [...nextFigures, mFig];
      }

      let next: GameState = {
        ...base,
        figures: nextFigures,
        players: state.players.map((p) => (p.id === active.id ? updatedPlayer : p)),
        log: addLog(
          base,
          `${active.name} upgrades with "${card.name}" (${card.rageCost} Rage)${spawnedLoc ? `, summoning it to ${getLocationName(spawnedLoc)}` : ''}.`,
          { clanId: active.clanId }
        ),
      };

      if (spawnedLoc && isProvinceId(spawnedLoc) && card.effectId === 'monster_invade_slay_1') {
        next = triggerMonsterSlayOnInvade(next, spawnedLoc, active.id, card.name);
      }

      return advanceTurnOrEndAge(next);
    }

    case 'COMMIT_QUEST': {
      if (state.phase !== 'ACTION') return state;
      const active = state.players[state.activePlayerIndex];
      if (active.id !== action.playerId || active.passed) return state;
      const card = active.hand.find((c) => c.id === action.cardId);
      if (!card || card.type !== 'quest') return state;

      const players = state.players.map((p) =>
        p.id === active.id
          ? {
              ...p,
              hand: p.hand.filter((c) => c.id !== card.id),
              activeQuests: [...p.activeQuests, card],
            }
          : p
      );

      return advanceTurnOrEndAge({
        ...base,
        players,
        log: addLog(base, `${active.name} commits a secret Quest face-down (0 Rage).`, {
          clanId: active.clanId,
          kind: 'quest',
        }),
      });
    }

    case 'START_PILLAGE': {
      if (state.phase !== 'ACTION') return state;
      const active = state.players[state.activePlayerIndex];
      if (active.id !== action.playerId || active.passed) return state;
      if (!getValidPillageTargets(state, action.playerId).includes(action.provinceId)) return state;

      const queue = getEligibleCallToBattlePlayers(state, action.provinceId, active.id);
      const combat: PendingCombatState = {
        provinceId: action.provinceId,
        pillagerId: active.id,
        callToBattleQueue: queue,
        callToBattleIndex: 0,
        involvedPlayerIds: getInvolvedCombatPlayerIds(state, action.provinceId),
        battleCardSelections: {},
        resolved: false,
        winnerId: null,
        isTie: false,
        uncontested: false,
        summaries: [],
        pillageRewardApplied: null,
      };

      const logged: GameState = {
        ...base,
        pendingCombat: combat,
        log: addLog(
          base,
          `${active.name} calls a PILLAGE in ${PROVINCE_DEFS[action.provinceId].name}!`,
          { clanId: active.clanId, kind: 'pillage' }
        ),
      };

      if (queue.length === 0) {
        return beginBattleCardsOrUncontested(logged, combat);
      }

      return { ...logged, phase: 'PILLAGE_CALL_TO_BATTLE' };
    }

    case 'CALL_TO_BATTLE_JOIN': {
      if (state.phase !== 'PILLAGE_CALL_TO_BATTLE' || !state.pendingCombat) return state;
      const combat = state.pendingCombat;
      const expectedId = combat.callToBattleQueue[combat.callToBattleIndex];
      if (expectedId !== action.playerId) return state;
      const validFigs = getAdjacentFiguresForCall(state, combat.provinceId, action.playerId);
      if (!validFigs.some((f) => f.id === action.figureId)) return state;
      if (!hasOpenSlot(state, combat.provinceId)) {
        return beginBattleCardsOrUncontested(base, combat);
      }

      const figures = state.figures.map((f) =>
        f.id === action.figureId ? { ...f, location: combat.provinceId } : f
      );
      const player = state.players.find((p) => p.id === action.playerId)!;
      const fig = validFigs.find((f) => f.id === action.figureId)!;
      const nextState: GameState = {
        ...base,
        figures,
        log: addLog(
          base,
          `${player.name} answers Call to Battle in ${PROVINCE_DEFS[combat.provinceId].name} with a ${fig.unitType.replace('_', ' ')}!`,
          { clanId: player.clanId, kind: 'combat' }
        ),
      };

      const nextIdx = combat.callToBattleIndex + 1;
      if (!hasOpenSlot(nextState, combat.provinceId) || nextIdx >= combat.callToBattleQueue.length) {
        return beginBattleCardsOrUncontested(nextState, { ...combat, callToBattleIndex: nextIdx });
      }
      return {
        ...nextState,
        pendingCombat: { ...combat, callToBattleIndex: nextIdx },
      };
    }

    case 'CALL_TO_BATTLE_DECLINE': {
      if (state.phase !== 'PILLAGE_CALL_TO_BATTLE' || !state.pendingCombat) return state;
      const combat = state.pendingCombat;
      const expectedId = combat.callToBattleQueue[combat.callToBattleIndex];
      if (expectedId !== action.playerId) return state;

      const nextIdx = combat.callToBattleIndex + 1;
      if (nextIdx >= combat.callToBattleQueue.length) {
        return beginBattleCardsOrUncontested(base, { ...combat, callToBattleIndex: nextIdx });
      }
      return {
        ...base,
        pendingCombat: { ...combat, callToBattleIndex: nextIdx },
      };
    }

    case 'SELECT_BATTLE_CARD': {
      if (state.phase !== 'PILLAGE_BATTLE_CARDS' || !state.pendingCombat) return state;
      const combat = state.pendingCombat;
      if (!combat.involvedPlayerIds.includes(action.playerId)) return state;
      if (combat.battleCardSelections[action.playerId] !== undefined) return state;

      const player = state.players.find((p) => p.id === action.playerId)!;
      if (action.cardId !== null && !player.hand.some((c) => c.id === action.cardId)) return state;

      const nextSelections = { ...combat.battleCardSelections, [action.playerId]: action.cardId };
      const nextState: GameState = {
        ...base,
        pendingCombat: { ...combat, battleCardSelections: nextSelections },
      };

      const allChosen = combat.involvedPlayerIds.every((id) => nextSelections[id] !== undefined);
      if (allChosen) {
        return resolveBattle(nextState);
      }
      return nextState;
    }

    case 'CONFIRM_COMBAT_RESOLUTION': {
      if (state.phase !== 'PILLAGE_RESOLVE') return state;
      return advanceTurnOrEndAge({ ...base, pendingCombat: null });
    }

    case 'PASS_TURN': {
      if (state.phase !== 'ACTION') return state;
      const active = state.players[state.activePlayerIndex];
      if (active.id !== action.playerId) return state;
      const players = state.players.map((p) => (p.id === active.id ? { ...p, passed: true } : p));
      return advanceTurnOrEndAge({
        ...base,
        players,
        log: addLog(base, `${active.name} passes for the remainder of Age ${state.age}.`, {
          clanId: active.clanId,
        }),
      });
    }

    case 'CONFIRM_QUEST_RESOLUTION': {
      if (state.phase !== 'QUEST_RESOLUTION') return state;
      return runRagnarok({ ...base, lastQuestSummary: null });
    }

    case 'CONFIRM_RAGNAROK': {
      if (state.phase !== 'RAGNAROK') return state;
      return advanceAgeOrEndGame({ ...base, lastRagnarokSummary: null });
    }

    default:
      return state;
  }
}

function triggerMonsterSlayOnInvade(
  state: GameState,
  provinceId: ProvinceId,
  attackerId: string,
  monsterName: string
): GameState {
  const victim = getProvinceFigures(state, provinceId).find(
    (f) => f.ownerId !== attackerId && f.unitType === 'warrior'
  );
  if (!victim) return state;
  const victimOwner = state.players.find((p) => p.id === victim.ownerId)!;
  const after = sendFigureToValhalla(state, victim.id, 'valhalla');
  return {
    ...after,
    log: addLog(
      after,
      `${monsterName} slays a ${victimOwner.name} Warrior in ${PROVINCE_DEFS[provinceId].name}!`,
      { clanId: victimOwner.clanId, kind: 'combat' }
    ),
  };
}
