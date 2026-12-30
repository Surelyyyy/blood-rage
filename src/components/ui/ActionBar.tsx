import React, { useState } from 'react';
import {
  Anchor,
  Crown,
  Flame,
  Footprints,
  ShieldAlert,
  SkipForward,
  Swords,
  Users,
  X,
} from 'lucide-react';
import {
  getPlayerFiguresOnBoard,
  getPlayerReserveFigures,
  getUnitInvadeCost,
  getValidInvadeTargets,
  getValidPillageTargets,
} from '../../engine/gameEngine';
import { CLAN_META, type UnitType } from '../../engine/types';
import { useGameStore } from '../../store/gameStore';

export const ActionBar: React.FC = () => {
  const game = useGameStore((s) => s.game);
  const mode = useGameStore((s) => s.selectedActionMode);
  const invadeUnit = useGameStore((s) => s.selectedInvadeUnit);
  const selectedFigureIds = useGameStore((s) => s.selectedFigureIds);
  const selectedCardId = useGameStore((s) => s.selectedCardId);
  const setActionMode = useGameStore((s) => s.setActionMode);
  const setSelectedInvadeUnit = useGameStore((s) => s.setSelectedInvadeUnit);
  const clearSelection = useGameStore((s) => s.clearSelection);
  const dispatch = useGameStore((s) => s.dispatch);
  const [dragOver, setDragOver] = useState(false);

  if (!game || game.phase !== 'ACTION') return null;

  const active = game.players[game.activePlayerIndex];
  const clan = CLAN_META[active.clanId];
  const isHuman = !active.isAI;
  const onBoard = getPlayerFiguresOnBoard(game, active.id).length;

  const handleDropCard = (e: React.DragEvent) => {
    e.preventDefault();
    setDragOver(false);
    if (!isHuman) return;
    const cardId = e.dataTransfer.getData('text/plain');
    const card = active.hand.find((c) => c.id === cardId);
    if (!card) return;
    if (card.type === 'quest') {
      dispatch({ type: 'COMMIT_QUEST', playerId: active.id, cardId: card.id });
    } else if (card.type === 'upgrade' && active.rage >= card.rageCost) {
      if (card.subtype === 'monster' && card.monsterUnitType) {
        setActionMode('summon_monster', card.monsterUnitType, card.id);
      } else {
        dispatch({ type: 'PLAY_UPGRADE', playerId: active.id, cardId: card.id });
      }
    }
  };

  const promptText = (() => {
    if (!isHuman) return `${clan.title} (AI) is deliberating...`;
    if (mode === 'invade') {
      const valid = getValidInvadeTargets(game, active.id, invadeUnit);
      return valid.length > 0
        ? `Click a glowing ${invadeUnit === 'ship' ? 'Fjord' : 'Province'} on Midgard to Invade with ${invadeUnit.toUpperCase()}.`
        : `No valid ${invadeUnit} targets (check Rage, Horns cap, or reserve).`;
    }
    if (mode === 'summon_monster' && selectedCardId) {
      const card = active.hand.find((c) => c.id === selectedCardId);
      return `Click a glowing slot on Midgard to unleash ${card?.name || 'Monster'}!`;
    }
    if (mode === 'march') {
      return selectedFigureIds.length > 0
        ? `${selectedFigureIds.length} figure(s) ready — click a glowing destination province/fjord (including Yggdrasil!).`
        : 'Click one or more of your figures on the 3D board to march them.';
    }
    if (mode === 'pillage') {
      const valid = getValidPillageTargets(game, active.id);
      return valid.length > 0
        ? 'Click a crimson-ringed province containing your forces to call a Pillage!'
        : 'No unpillaged provinces with your forces.';
    }
    return 'Choose an action below, or click/drag an Upgrade or Quest card from your hand.';
  })();

  const unitChoices: Array<{ id: UnitType; label: string; icon: React.ReactNode }> = [
    { id: 'warrior', label: 'Warrior', icon: <Swords className="h-3.5 w-3.5" /> },
    { id: 'leader', label: 'Leader', icon: <Crown className="h-3.5 w-3.5" /> },
    { id: 'ship', label: 'Ship', icon: <Anchor className="h-3.5 w-3.5" /> },
  ];

  return (
    <div
      id="action-bar"
      onDragOver={(e) => {
        if (!isHuman) return;
        e.preventDefault();
        setDragOver(true);
      }}
      onDragLeave={() => setDragOver(false)}
      onDrop={handleDropCard}
      className={`pointer-events-auto mx-auto mb-1 flex w-full max-w-4xl flex-col gap-1.5 rounded-xl px-3 py-2 transition ${
        dragOver
          ? 'border-2 border-runegold-300 bg-bronze-700/60 shadow-magnifier'
          : 'norse-panel'
      }`}
    >
      {/* Top Row: Active Clan Stats & Prompt */}
      <div className="flex flex-wrap items-center justify-between gap-2 text-xs">
        <div className="flex items-center gap-2">
          <span
            className="inline-block h-3 w-3 rounded-full border border-white/50"
            style={{ backgroundColor: clan.color }}
          />
          <span className="font-display font-bold tracking-wide text-parchment-100">
            {clan.title}
          </span>
          <span className="flex items-center gap-1 rounded bg-black/45 px-1.5 py-0.5 font-semibold text-orange-300">
            <Flame className="h-3 w-3" /> {active.rage}/{active.stats.rage}
          </span>
          <span className="flex items-center gap-1 rounded bg-black/45 px-1.5 py-0.5 font-semibold text-runegold-300">
            <Swords className="h-3 w-3" /> {active.stats.axes}
          </span>
          <span className="flex items-center gap-1 rounded bg-black/45 px-1.5 py-0.5 font-semibold text-sky-300">
            <Users className="h-3 w-3" /> {onBoard}/{active.stats.horns}
          </span>
        </div>
        <span className="truncate rounded bg-black/35 px-2 py-0.5 text-[11px] font-medium text-parchment-100">
          {promptText}
        </span>
      </div>

      {/* Bottom Row: Action Buttons */}
      {isHuman && (
        <div className="flex flex-wrap items-center justify-between gap-1.5">
          <div className="flex flex-wrap items-center gap-1.5">
            <button
              id="btn-action-invade"
              type="button"
              onClick={() => setActionMode('invade', invadeUnit)}
              className={`norse-btn px-3 py-1.5 text-xs ${
                mode === 'invade' ? 'norse-btn-gold' : 'norse-btn-ghost'
              }`}
            >
              <Swords className="h-3.5 w-3.5" /> Invade
            </button>

            {mode === 'invade' && (
              <div className="flex items-center gap-1 rounded-lg border border-bronze-500/40 bg-black/50 p-0.5">
                {unitChoices.map((u) => {
                  const res = getPlayerReserveFigures(game, active.id, u.id).length;
                  const cost = getUnitInvadeCost(active, u.id);
                  const canAfford = res > 0 && active.rage >= cost && onBoard < active.stats.horns;
                  return (
                    <button
                      key={u.id}
                      id={`btn-invade-${u.id}`}
                      type="button"
                      disabled={!canAfford}
                      onClick={() => setSelectedInvadeUnit(u.id)}
                      className={`flex items-center gap-1 rounded px-2 py-1 text-[11px] font-semibold transition ${
                        invadeUnit === u.id
                          ? 'bg-emerald-700 text-white'
                          : canAfford
                          ? 'text-parchment-200 hover:bg-oak-700'
                          : 'text-parchment-400/50 cursor-not-allowed'
                      }`}
                    >
                      {u.icon}
                      {u.label}
                      <span className="text-orange-300">{cost}R</span>
                      <span className="opacity-70">({res})</span>
                    </button>
                  );
                })}
              </div>
            )}

            <button
              id="btn-action-march"
              type="button"
              disabled={onBoard === 0}
              onClick={() => setActionMode('march')}
              className={`norse-btn px-3 py-1.5 text-xs ${
                mode === 'march' ? 'norse-btn-gold' : 'norse-btn-ghost'
              }`}
            >
              <Footprints className="h-3.5 w-3.5" /> March (1R)
            </button>

            <button
              id="btn-action-pillage"
              type="button"
              disabled={getValidPillageTargets(game, active.id).length === 0}
              onClick={() => setActionMode('pillage')}
              className={`norse-btn px-3 py-1.5 text-xs ${
                mode === 'pillage' ? 'norse-btn-primary' : 'norse-btn-ghost'
              }`}
            >
              <ShieldAlert className="h-3.5 w-3.5" /> Pillage (0R)
            </button>

            {mode !== 'idle' && (
              <button
                id="btn-action-cancel"
                type="button"
                onClick={clearSelection}
                className="norse-btn norse-btn-ghost px-2 py-1.5 text-xs text-parchment-300"
              >
                <X className="h-3.5 w-3.5" /> Cancel
              </button>
            )}
          </div>

          <button
            id="btn-pass-turn"
            type="button"
            onClick={() => dispatch({ type: 'PASS_TURN', playerId: active.id })}
            className="norse-btn norse-btn-ghost border-crimson-500/45 px-3 py-1.5 text-xs text-crimson-200 hover:bg-crimson-900/60"
          >
            <SkipForward className="h-3.5 w-3.5" /> Pass Turn
          </button>
        </div>
      )}
    </div>
  );
};
