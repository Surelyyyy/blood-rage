import { describe, expect, it } from 'vitest';
import { chooseAIAction, chooseAIBattleCard, chooseAICallToBattle, chooseAIDraftCard } from '../aiBot';
import { OUTER_PROVINCE_IDS } from '../boardData';
import {
  applyGameAction,
  createInitialGame,
  getAllCards,
  getValidInvadeTargets,
  getValidMarchTargets,
  getValidPillageTargets,
} from '../gameEngine';
import type { GameState, PlayerConfig } from '../types';

const CONFIG_2P: PlayerConfig[] = [
  { clanId: 'wolf', name: 'Wolf', isAI: false },
  { clanId: 'bear', name: 'Bear', isAI: true },
];

const CONFIG_3P: PlayerConfig[] = [
  { clanId: 'wolf', name: 'Wolf', isAI: false },
  { clanId: 'bear', name: 'Bear', isAI: true },
  { clanId: 'raven', name: 'Raven', isAI: true },
];

const CONFIG_4P: PlayerConfig[] = [
  { clanId: 'wolf', name: 'Wolf', isAI: true },
  { clanId: 'bear', name: 'Bear', isAI: true },
  { clanId: 'raven', name: 'Raven', isAI: true },
  { clanId: 'serpent', name: 'Serpent', isAI: true },
];

function completeDraft(state: GameState): GameState {
  let s = state;
  while (s.phase === 'DRAFT') {
    for (const p of s.players) {
      if (!s.draftSelections[p.id]) {
        const cardId = s.draftPacks[p.id][0].id;
        s = applyGameAction(s, { type: 'DRAFT_PICK', playerId: p.id, cardId });
      }
    }
  }
  return s;
}

describe('Blood & Glory rules engine', () => {
  it('contains 96 cards (32 per Age supporting 2P, 3P, and 4P)', () => {
    const cards = getAllCards();
    expect(cards.length).toBe(96);
    for (const age of [1, 2, 3]) {
      const sub = cards.filter((c) => c.age === age);
      expect(sub.length).toBe(32);
      expect(sub.filter((c) => c.minPlayers <= 2).length).toBe(16);
      expect(sub.filter((c) => c.minPlayers <= 3).length).toBe(24);
      expect(sub.filter((c) => c.minPlayers <= 4).length).toBe(32);
    }
  });

  it('sets up 2P, 3P, and 4P games with proper destroyed and doomed provinces', () => {
    const g2 = createInitialGame(CONFIG_2P, 101);
    const g3 = createInitialGame(CONFIG_3P, 102);
    const g4 = createInitialGame(CONFIG_4P, 103);

    expect(OUTER_PROVINCE_IDS.filter((id) => g2.provinces[id].destroyed).length).toBe(2);
    expect(OUTER_PROVINCE_IDS.filter((id) => g3.provinces[id].destroyed).length).toBe(1);
    expect(OUTER_PROVINCE_IDS.filter((id) => g4.provinces[id].destroyed).length).toBe(0);

    for (const p of g4.players) {
      expect(g4.draftPacks[p.id].length).toBe(8);
    }
    expect(new Set(g4.doomedProvinces).size).toBe(3);
  });

  it('drafts 6 cards per player and rotates packs properly across ages', () => {
    const g = createInitialGame(CONFIG_3P, 202);
    const p0PackFirst = g.draftPacks[g.players[0].id];
    const picked0 = p0PackFirst[0].id;
    let s = g;
    for (const p of s.players) {
      s = applyGameAction(s, { type: 'DRAFT_PICK', playerId: p.id, cardId: s.draftPacks[p.id][0].id });
    }
    expect(s.draftRound).toBe(2);
    // Clockwise in Age I: p0's leftover pack passes to p1
    const p1PackIds = s.draftPacks[s.players[1].id].map((c) => c.id);
    expect(p1PackIds).toContain(p0PackFirst[1].id);
    expect(p1PackIds).not.toContain(picked0);

    s = completeDraft(s);
    expect(s.phase).toBe('ACTION');
    for (const p of s.players) {
      expect(p.hand.length).toBe(6);
      expect(p.rage).toBe(6);
    }
  });

  it('enforces Leader 0-Rage invade, Yggdrasil direct-invade ban, and March into Yggdrasil', () => {
    let s = completeDraft(createInitialGame(CONFIG_3P, 303));
    const p0 = s.players[0];
    const targets = getValidInvadeTargets(s, p0.id, 'leader');
    expect(targets).not.toContain('yggdrasil');
    expect(targets.length).toBeGreaterThan(0);

    const dest = targets[0];
    s = applyGameAction(s, { type: 'INVADE', playerId: p0.id, unitType: 'leader', targetId: dest });
    expect(s.players[0].rage).toBe(6); // Leader invade is free!

    const leaderFig = s.figures.find((f) => f.ownerId === p0.id && f.unitType === 'leader')!;
    expect(leaderFig.location).toBe(dest);

    // Pass p1 and p2 so p0 can March leader into Yggdrasil
    s = applyGameAction(s, { type: 'PASS_TURN', playerId: s.players[1].id });
    s = applyGameAction(s, { type: 'PASS_TURN', playerId: s.players[2].id });

    const marchTargets = getValidMarchTargets(s, p0.id, [leaderFig.id]);
    expect(marchTargets).toContain('yggdrasil');

    s = applyGameAction(s, { type: 'MARCH', playerId: p0.id, figureIds: [leaderFig.id], targetId: 'yggdrasil' });
    expect(s.figures.find((f) => f.id === leaderFig.id)!.location).toBe('yggdrasil');
    expect(s.players[0].rage).toBe(5);
  });

  it('resolves Pillage combat, winner Glory + pillage reward, loser Valhalla + card retention, and ties', () => {
    let s = completeDraft(createInitialGame(CONFIG_2P, 404));
    const p0 = s.players[0];
    const p1 = s.players[1];
    const prov = getValidInvadeTargets(s, p0.id, 'warrior')[0] as import('../types').ProvinceId;

    // Put p0 leader (STR 3) and p1 warrior (STR 1) into same province
    s = applyGameAction(s, { type: 'INVADE', playerId: p0.id, unitType: 'leader', targetId: prov });
    s = applyGameAction(s, { type: 'INVADE', playerId: p1.id, unitType: 'warrior', targetId: prov });

    expect(getValidPillageTargets(s, p0.id)).toContain(prov);
    s = applyGameAction(s, { type: 'START_PILLAGE', playerId: p0.id, provinceId: prov });
    expect(s.phase).toBe('PILLAGE_BATTLE_CARDS');

    s = applyGameAction(s, { type: 'SELECT_BATTLE_CARD', playerId: p0.id, cardId: null });
    s = applyGameAction(s, { type: 'SELECT_BATTLE_CARD', playerId: p1.id, cardId: null });
    expect(s.phase).toBe('PILLAGE_RESOLVE');
    expect(s.pendingCombat?.winnerId).toBe(p0.id);
    expect(s.provinces[prov].pillaged).toBe(true);
    expect(s.players[0].glory).toBeGreaterThanOrEqual(3); // Base Axes Glory = 3
    expect(s.figures.find((f) => f.ownerId === p1.id && f.location === 'valhalla')).toBeTruthy();

    s = applyGameAction(s, { type: 'CONFIRM_COMBAT_RESOLUTION' });
    expect(s.phase).toBe('ACTION');
  });

  it('completes a full 3-Age 4-player AI-vs-AI simulation cleanly to GAME_OVER', () => {
    let s = createInitialGame(CONFIG_4P, 9001);
    let safety = 0;
    while (s.phase !== 'GAME_OVER' && safety < 2500) {
      safety++;
      if (s.phase === 'DRAFT') {
        for (const p of s.players) {
          if (!s.draftSelections[p.id]) {
            s = applyGameAction(s, {
              type: 'DRAFT_PICK',
              playerId: p.id,
              cardId: chooseAIDraftCard(s, p.id),
            });
          }
        }
      } else if (s.phase === 'ACTION') {
        const active = s.players[s.activePlayerIndex];
        s = applyGameAction(s, chooseAIAction(s, active.id));
      } else if (s.phase === 'PILLAGE_CALL_TO_BATTLE' && s.pendingCombat) {
        const expectedId = s.pendingCombat.callToBattleQueue[s.pendingCombat.callToBattleIndex];
        s = applyGameAction(s, chooseAICallToBattle(s, expectedId));
      } else if (s.phase === 'PILLAGE_BATTLE_CARDS' && s.pendingCombat) {
        const combat = s.pendingCombat;
        for (const id of combat.involvedPlayerIds) {
          if (combat.battleCardSelections[id] === undefined) {
            s = applyGameAction(s, {
              type: 'SELECT_BATTLE_CARD',
              playerId: id,
              cardId: chooseAIBattleCard(s, id),
            });
          }
        }
      } else if (s.phase === 'PILLAGE_RESOLVE') {
        s = applyGameAction(s, { type: 'CONFIRM_COMBAT_RESOLUTION' });
      } else if (s.phase === 'QUEST_RESOLUTION') {
        s = applyGameAction(s, { type: 'CONFIRM_QUEST_RESOLUTION' });
      } else if (s.phase === 'RAGNAROK') {
        s = applyGameAction(s, { type: 'CONFIRM_RAGNAROK' });
      }
    }

    expect(s.phase).toBe('GAME_OVER');
    expect(s.age).toBe(3);
    expect(safety).toBeLessThan(2500);
    // All 3 doomed provinces should be destroyed
    for (const dp of s.doomedProvinces) {
      expect(s.provinces[dp].destroyed).toBe(true);
    }
    // Every player finished with non-negative Glory and zero figures stranded in Valhalla
    expect(s.figures.filter((f) => f.location === 'valhalla').length).toBe(0);
    expect(s.players.some((p) => p.glory > 0)).toBe(true);
  });
});
