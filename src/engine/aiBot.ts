import { PROVINCE_DEFS, isProvinceId } from './boardData';
import {
  calculateCombatStrengths,
  getAdjacentFiguresForCall,
  getPlayerFiguresOnBoard,
  getValidInvadeTargets,
  getValidMarchSources,
  getValidMarchTargets,
  getValidPillageTargets,
} from './gameEngine';
import type { Card, GameAction, GameState, LocationId, ProvinceId } from './types';

function scoreCardForDraft(card: Card, hand: Card[], difficulty: 'normal' | 'hard'): number {
  let score = 0;
  if (card.type === 'upgrade') {
    if (card.subtype === 'monster') score += 9 + (card.monsterStrength ?? 2);
    else if (card.effectId.startsWith('gain_axes')) score += 8.5;
    else if (card.effectId.startsWith('gain_rage')) score += 8;
    else if (card.effectId === 'valhalla_glory_2') score += 7.5;
    else score += 6.5;
  } else if (card.type === 'battle') {
    score += card.strengthBonus * 1.4;
    if (card.effectId.startsWith('win_glory')) score += 2.5;
    if (card.effectId.startsWith('lose_')) score += difficulty === 'hard' ? 3 : 2;
  } else if (card.type === 'quest') {
    score += card.questTarget?.region === 'yggdrasil' ? 6.5 : 5;
  }
  const sameType = hand.filter((c) => c.type === card.type).length;
  score -= sameType * 0.8;
  return score;
}

export function chooseAIDraftCard(state: GameState, playerId: string): string {
  const player = state.players.find((p) => p.id === playerId)!;
  const pack = state.draftPacks[playerId] || [];
  if (pack.length === 0) throw new Error('AI draft pack is empty');
  const sorted = [...pack].sort(
    (a, b) =>
      scoreCardForDraft(b, player.hand, player.aiDifficulty) -
      scoreCardForDraft(a, player.hand, player.aiDifficulty)
  );
  return sorted[0].id;
}

function chooseBestProvinceForAI(state: GameState, playerId: string, targets: LocationId[]): LocationId {
  const player = state.players.find((p) => p.id === playerId)!;
  const doomedId = state.doomedProvinces[state.age - 1];
  const questRegions = new Set(
    player.activeQuests.map((q) => q.questTarget?.region).filter(Boolean)
  );
  const likesValhalla =
    player.upgrades.clan.some((c) => c.effectId === 'valhalla_glory_2') ||
    player.activeQuests.some((q) => q.questTarget?.kind === 'valhalla');

  return [...targets].sort((a, b) => scoreLoc(b) - scoreLoc(a))[0];

  function scoreLoc(loc: LocationId): number {
    if (!isProvinceId(loc)) return 1.5;
    const def = PROVINCE_DEFS[loc];
    let s = state.provinces[loc].pillaged ? 0 : 4;
    if (def.reward.kind === 'all_stats') s += 6;
    else if (def.reward.kind === 'axes' || def.reward.kind === 'rage') s += 3.5;
    else if (def.reward.kind === 'glory_5') s += 3;
    else s += 2;
    if (questRegions.has(def.region)) s += 3;
    if (loc === doomedId && likesValhalla) s += 4;
    else if (loc === doomedId && !likesValhalla && state.provinces[loc].pillaged) s -= 2;
    return s;
  }
}

export function chooseAIAction(state: GameState, playerId: string): GameAction {
  const player = state.players.find((p) => p.id === playerId)!;

  // 1. Commit any Quest card first (0 Rage!)
  const questCard = player.hand.find((c) => c.type === 'quest');
  if (questCard) {
    return { type: 'COMMIT_QUEST', playerId, cardId: questCard.id };
  }

  // 2. Play affordable Upgrade / Monster cards early while board has room
  const upgrades = player.hand
    .filter((c) => c.type === 'upgrade' && player.rage >= c.rageCost)
    .sort((a, b) => (b.subtype === 'monster' ? 2 : 1) - (a.subtype === 'monster' ? 2 : 1));
  if (upgrades.length > 0 && (player.upgrades.monsters.length < 2 || upgrades[0].subtype !== 'monster')) {
    const card = upgrades[0];
    let targetLocationId: LocationId | undefined;
    if (card.subtype === 'monster' && card.monsterUnitType) {
      const valid = getValidInvadeTargets(state, playerId, card.monsterUnitType, { ignoreCost: true });
      if (valid.length > 0) {
        targetLocationId = chooseBestProvinceForAI(state, playerId, valid);
      }
    }
    return { type: 'PLAY_UPGRADE', playerId, cardId: card.id, targetLocationId };
  }

  // 3. Invade with free Leader if in reserve and Horns allow
  const leaderTargets = getValidInvadeTargets(state, playerId, 'leader');
  if (leaderTargets.length > 0) {
    return {
      type: 'INVADE',
      playerId,
      unitType: 'leader',
      targetId: chooseBestProvinceForAI(state, playerId, leaderTargets),
    };
  }

  // 4. Pillage unpillaged provinces if we have figures there and decent presence (0 Rage!)
  const pillageTargets = getValidPillageTargets(state, playerId);
  if (pillageTargets.length > 0) {
    const bestPillage = [...pillageTargets].sort((a, b) => scorePillage(b) - scorePillage(a))[0];
    const hasBoardMoreToAdd =
      player.rage >= 1 && getValidInvadeTargets(state, playerId, 'warrior').length > 0;
    if (!hasBoardMoreToAdd || player.rage <= 2 || Math.random() < 0.55) {
      return { type: 'START_PILLAGE', playerId, provinceId: bestPillage };
    }
  }

  // 5. Invade with Warrior or Ship
  const warriorTargets = getValidInvadeTargets(state, playerId, 'warrior');
  if (warriorTargets.length > 0) {
    return {
      type: 'INVADE',
      playerId,
      unitType: 'warrior',
      targetId: chooseBestProvinceForAI(state, playerId, warriorTargets),
    };
  }

  const shipTargets = getValidInvadeTargets(state, playerId, 'ship');
  if (shipTargets.length > 0 && player.rage >= 2) {
    return {
      type: 'INVADE',
      playerId,
      unitType: 'ship',
      targetId: shipTargets[0],
    };
  }

  // 6. March into Yggdrasil or an unpillaged province
  if (player.rage >= 1) {
    const sources = getValidMarchSources(state, playerId);
    for (const src of sources) {
      const figs = getPlayerFiguresOnBoard(state, playerId).filter((f) => f.location === src);
      if (figs.length === 0) continue;
      const moveIds = [figs[0].id];
      const targets = getValidMarchTargets(state, playerId, moveIds);
      const ygg = targets.find((t) => t === 'yggdrasil');
      if (ygg && src !== 'yggdrasil' && isProvinceId(src) && state.provinces[src].pillaged) {
        return { type: 'MARCH', playerId, figureIds: moveIds, targetId: ygg };
      }
      const unpillaged = targets.filter((t) => isProvinceId(t) && !state.provinces[t].pillaged);
      if (unpillaged.length > 0 && isProvinceId(src) && state.provinces[src].pillaged) {
        return {
          type: 'MARCH',
          playerId,
          figureIds: moveIds,
          targetId: chooseBestProvinceForAI(state, playerId, unpillaged),
        };
      }
    }
  }

  return { type: 'PASS_TURN', playerId };

  function scorePillage(pid: ProvinceId): number {
    const def = PROVINCE_DEFS[pid];
    const myFigs = state.figures.filter((f) => f.ownerId === playerId && f.location === pid).length;
    const enemyFigs = state.figures.filter((f) => f.ownerId !== playerId && f.location === pid).length;
    let sc = myFigs * 2 - enemyFigs + (def.reward.kind === 'all_stats' ? 5 : 2);
    if (enemyFigs === 0) sc += 2;
    return sc;
  }
}

export function chooseAICallToBattle(state: GameState, playerId: string): GameAction {
  const combat = state.pendingCombat!;
  const adjFigs = getAdjacentFiguresForCall(state, combat.provinceId, playerId);
  if (adjFigs.length === 0) return { type: 'CALL_TO_BATTLE_DECLINE', playerId };

  const player = state.players.find((p) => p.id === playerId)!;
  const hasBattleCard = player.hand.some((c) => c.type === 'battle');
  const strongest = [...adjFigs].sort((a, b) => b.baseStrength - a.baseStrength)[0];

  if (hasBattleCard || strongest.baseStrength >= 2 || combat.provinceId === 'yggdrasil') {
    return { type: 'CALL_TO_BATTLE_JOIN', playerId, figureId: strongest.id };
  }
  return { type: 'CALL_TO_BATTLE_DECLINE', playerId };
}

export function chooseAIBattleCard(state: GameState, playerId: string): string | null {
  const player = state.players.find((p) => p.id === playerId)!;
  const combat = state.pendingCombat!;
  const battleCards = player.hand.filter((c) => c.type === 'battle');
  if (battleCards.length === 0) return null;

  const baseSummaries = calculateCombatStrengths(state, combat.provinceId, {}, combat.involvedPlayerIds);
  const myBase = baseSummaries.find((s) => s.playerId === playerId)?.totalStrength ?? 0;
  const enemyMax = Math.max(
    0,
    ...baseSummaries.filter((s) => s.playerId !== playerId).map((s) => s.totalStrength)
  );
  const myFigsCount = baseSummaries.find((s) => s.playerId === playerId)?.figureIds.length ?? 0;

  // Prefer Loki card if outnumbered with multiple figures
  const lokiCard = battleCards.find((c) => c.effectId.startsWith('lose_glory_per_dead'));
  if (lokiCard && myBase + 2 < enemyMax && myFigsCount >= 2) {
    return lokiCard.id;
  }

  // Otherwise pick strongest card if winnable, else weakest card
  const sorted = [...battleCards].sort((a, b) => b.strengthBonus - a.strengthBonus);
  if (myBase + sorted[0].strengthBonus >= enemyMax) {
    return sorted[0].id;
  }
  const stealCard = battleCards.find((c) => c.effectId.startsWith('lose_steal_rage'));
  if (stealCard) return stealCard.id;
  return sorted[sorted.length - 1].id;
}
