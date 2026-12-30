import React from 'react';
import { Shield, Skull, Swords, Trophy } from 'lucide-react';
import { PROVINCE_DEFS } from '../../engine/boardData';
import { getAdjacentFiguresForCall } from '../../engine/gameEngine';
import { CLAN_META } from '../../engine/types';
import { getHumanPlayersCount, useGameStore } from '../../store/gameStore';
import { NorseCard } from './NorseCard';

export const CombatModal: React.FC = () => {
  const game = useGameStore((s) => s.game);
  const hotseatAck = useGameStore((s) => s.hotseatAcknowledgedFor);
  const acknowledgeHotseat = useGameStore((s) => s.acknowledgeHotseat);
  const dispatch = useGameStore((s) => s.dispatch);

  if (
    !game ||
    !game.pendingCombat ||
    (game.phase !== 'PILLAGE_CALL_TO_BATTLE' &&
      game.phase !== 'PILLAGE_BATTLE_CARDS' &&
      game.phase !== 'PILLAGE_RESOLVE')
  ) {
    return null;
  }

  const combat = game.pendingCombat;
  const provDef = PROVINCE_DEFS[combat.provinceId];

  // Phase A: Call to Battle
  if (game.phase === 'PILLAGE_CALL_TO_BATTLE') {
    const expectedId = combat.callToBattleQueue[combat.callToBattleIndex];
    const player = game.players.find((p) => p.id === expectedId);
    if (!player) return null;
    if (player.isAI) {
      return (
        <div className="pointer-events-none fixed left-1/2 top-20 z-40 -translate-x-1/2 rounded-xl px-5 py-2.5 norse-panel">
          <span className="font-display text-sm text-runegold-300">
            Call to Battle in {provDef.name}: {CLAN_META[player.clanId].title} (AI) deciding...
          </span>
        </div>
      );
    }

    const adjFigs = getAdjacentFiguresForCall(game, combat.provinceId, player.id);
    const clan = CLAN_META[player.clanId];

    return (
      <div id="combat-modal" className="fixed inset-0 z-40 flex items-center justify-center bg-black/68 p-4 backdrop-blur-[2px]">
        <div className="norse-panel max-w-lg rounded-2xl p-6 text-center">
          <Swords className="mx-auto h-8 w-8 text-crimson-500" />
          <h2 className="font-display mt-2 text-xl font-bold text-runegold-300">
            Call to Battle — {provDef.name}
          </h2>
          <p className="mt-1 text-xs text-parchment-300">
            {clan.title}, will you march 1 adjacent figure into {provDef.name} for free to contest the Pillage?
          </p>
          <div className="mt-4 flex flex-wrap justify-center gap-2">
            {adjFigs.map((fig) => (
              <button
                key={fig.id}
                type="button"
                onClick={() =>
                  dispatch({ type: 'CALL_TO_BATTLE_JOIN', playerId: player.id, figureId: fig.id })
                }
                className="norse-btn norse-btn-gold px-3 py-2 text-xs capitalize"
              >
                Send {fig.unitType.replace('_', ' ')} (STR {fig.baseStrength})
              </button>
            ))}
          </div>
          <button
            id="btn-ctb-decline"
            type="button"
            onClick={() => dispatch({ type: 'CALL_TO_BATTLE_DECLINE', playerId: player.id })}
            className="norse-btn norse-btn-ghost mt-4 px-5 py-2 text-xs"
          >
            Decline Battle
          </button>
        </div>
      </div>
    );
  }

  // Phase B: Secret Battle Card Selection
  if (game.phase === 'PILLAGE_BATTLE_CARDS') {
    const pendingHumanId = combat.involvedPlayerIds.find((id) => {
      const p = game.players.find((pl) => pl.id === id);
      return p && !p.isAI && combat.battleCardSelections[id] === undefined;
    });

    if (!pendingHumanId) {
      return (
        <div className="pointer-events-none fixed left-1/2 top-20 z-40 -translate-x-1/2 rounded-xl px-5 py-2.5 norse-panel">
          <span className="font-display text-sm text-runegold-300">
            Warriors in {provDef.name} lock battle cards...
          </span>
        </div>
      );
    }

    const player = game.players.find((p) => p.id === pendingHumanId)!;
    const clan = CLAN_META[player.clanId];
    const battleCards = player.hand.filter((c) => c.type === 'battle');
    const needHotseat = getHumanPlayersCount(game) > 1 && hotseatAck !== player.id;

    if (needHotseat) {
      return (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/80 p-4 backdrop-blur-sm">
          <div className="norse-panel max-w-md rounded-2xl p-8 text-center">
            <Shield className="mx-auto h-10 w-10 text-crimson-500" />
            <h2 className="font-display mt-3 text-2xl font-bold text-parchment-100">
              Secret Battle Card — {clan.title}
            </h2>
            <p className="mt-2 text-xs text-parchment-300">Pass the screen so rivals cannot see your card.</p>
            <button
              type="button"
              onClick={() => acknowledgeHotseat(player.id)}
              className="norse-btn norse-btn-primary mt-6 w-full py-2.5 text-sm"
            >
              Reveal My Battle Cards
            </button>
          </div>
        </div>
      );
    }

    return (
      <div id="combat-modal" className="fixed inset-0 z-40 flex items-center justify-center bg-black/72 p-4 backdrop-blur-[2px]">
        <div className="norse-panel flex max-h-[88vh] w-full max-w-3xl flex-col overflow-hidden rounded-2xl">
          <div className="border-b border-crimson-500/40 px-5 py-3 text-center">
            <h2 className="font-display text-lg font-bold text-runegold-300">
              Clash in {provDef.name} — {clan.title}
            </h2>
            <p className="text-xs text-parchment-300">
              Select 1 Battle Card face-down (Winner discards played card; losers keep non-Loki cards).
            </p>
          </div>
          <div className="norse-scroll flex flex-wrap justify-center gap-3 overflow-y-auto p-5">
            {battleCards.map((c) => (
              <NorseCard
                key={c.id}
                card={c}
                size="md"
                onClick={() =>
                  dispatch({ type: 'SELECT_BATTLE_CARD', playerId: player.id, cardId: c.id })
                }
              />
            ))}
            {battleCards.length === 0 && (
              <p className="text-xs italic text-parchment-400">No Battle Cards in hand.</p>
            )}
          </div>
          <div className="flex justify-center border-t border-bronze-500/30 bg-black/40 p-3">
            <button
              id="btn-battle-no-card"
              type="button"
              onClick={() =>
                dispatch({ type: 'SELECT_BATTLE_CARD', playerId: player.id, cardId: null })
              }
              className="norse-btn norse-btn-ghost px-4 py-1.5 text-xs"
            >
              Fight With Steel Alone (No Card)
            </button>
          </div>
        </div>
      </div>
    );
  }

  // Phase C: Resolution Reveal
  return (
    <div id="combat-modal" className="fixed inset-0 z-40 flex items-center justify-center bg-black/72 p-4 backdrop-blur-[2px]">
      <div className="norse-panel max-w-2xl rounded-2xl p-6">
        <div className="text-center">
          {combat.isTie ? (
            <Skull className="mx-auto h-9 w-9 text-crimson-500" />
          ) : (
            <Trophy className="mx-auto h-9 w-9 text-runegold-400" />
          )}
          <h2 className="font-display mt-2 text-2xl font-bold text-runegold-300">
            {combat.uncontested
              ? `${provDef.name} Pillaged Unopposed!`
              : combat.isTie
              ? `Stalemate in ${provDef.name}!`
              : `Victory in ${provDef.name}!`}
          </h2>
          {combat.pillageRewardApplied && (
            <p className="mt-1 text-xs font-semibold text-emerald-300">
              Pillage Reward: {combat.pillageRewardApplied}
            </p>
          )}
        </div>

        <div className="mt-4 space-y-2.5">
          {combat.summaries.map((s) => {
            const clan = CLAN_META[s.clanId];
            const isWin = !combat.isTie && combat.winnerId === s.playerId;
            return (
              <div
                key={s.playerId}
                className={`rounded-xl border p-3 ${
                  isWin
                    ? 'border-runegold-400 bg-bronze-700/25'
                    : 'border-bronze-500/25 bg-black/45'
                }`}
              >
                <div className="flex items-center justify-between gap-2">
                  <div className="flex items-center gap-2">
                    <span
                      className="inline-block h-3 w-3 rounded-full"
                      style={{ backgroundColor: clan.color }}
                    />
                    <span className="font-display text-sm font-bold text-parchment-100">
                      {clan.title} {isWin ? '— VICTOR' : ''}
                    </span>
                  </div>
                  <span className="font-display text-lg font-bold text-runegold-300">
                    STR {s.totalStrength}
                  </span>
                </div>
                <div className="mt-1 flex flex-wrap gap-x-3 gap-y-0.5 text-[11px] text-parchment-300">
                  <span>Units: {s.figureStrength}</span>
                  {s.shipSupportStrength > 0 && <span>Ships: +{s.shipSupportStrength}</span>}
                  <span>
                    Card: {s.cardName ? `${s.cardName} (+${s.cardStrength})` : 'None'}
                  </span>
                </div>
                {s.notes.length > 0 && (
                  <p className="mt-1 text-[11px] font-medium text-amber-200/90">
                    {s.notes.join(' · ')}
                  </p>
                )}
              </div>
            );
          })}
        </div>

        <button
          id="btn-confirm-combat"
          type="button"
          onClick={() => dispatch({ type: 'CONFIRM_COMBAT_RESOLUTION' })}
          className="norse-btn norse-btn-gold mt-5 w-full py-2.5 text-sm"
        >
          Continue Saga
        </button>
      </div>
    </div>
  );
};
