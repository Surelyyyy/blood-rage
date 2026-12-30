import React from 'react';
import { getValidInvadeTargets } from '../../engine/gameEngine';
import type { Card } from '../../engine/types';
import { useGameStore } from '../../store/gameStore';
import { NorseCard } from './NorseCard';

export const HandFan: React.FC = () => {
  const game = useGameStore((s) => s.game);
  const selectedCardId = useGameStore((s) => s.selectedCardId);
  const setActionMode = useGameStore((s) => s.setActionMode);
  const dispatch = useGameStore((s) => s.dispatch);

  if (!game || game.phase !== 'ACTION') return null;

  const active = game.players[game.activePlayerIndex];
  // Show active human player's hand, or first human player's hand while AI moves
  const viewer = !active.isAI ? active : game.players.find((p) => !p.isAI) ?? active;
  const canPlayNow = !active.isAI;

  const handleCardClick = (card: Card) => {
    if (!canPlayNow) return;
    if (card.type === 'quest') {
      dispatch({ type: 'COMMIT_QUEST', playerId: active.id, cardId: card.id });
    } else if (card.type === 'upgrade') {
      if (active.rage < card.rageCost) return;
      if (card.subtype === 'monster' && card.monsterUnitType) {
        const targets = getValidInvadeTargets(game, active.id, card.monsterUnitType, { ignoreCost: true });
        if (targets.length > 0) {
          setActionMode('summon_monster', card.monsterUnitType, card.id);
        } else {
          dispatch({ type: 'PLAY_UPGRADE', playerId: active.id, cardId: card.id });
        }
      } else {
        dispatch({ type: 'PLAY_UPGRADE', playerId: active.id, cardId: card.id });
      }
    }
  };

  if (viewer.hand.length === 0) return null;

  const mid = (viewer.hand.length - 1) / 2;

  return (
    <div
      id="hand-fan-tray"
      className="pointer-events-none flex items-end justify-center px-4 pb-2.5"
    >
      <div className="pointer-events-auto flex items-end justify-center">
        {viewer.hand.map((card, idx) => {
          const offset = idx - mid;
          const rotate = offset * 1.8;
          const liftY = Math.abs(offset) * 2.2;
          const playable =
            canPlayNow &&
            (card.type === 'quest' || (card.type === 'upgrade' && active.rage >= card.rageCost));
          return (
            <div
              key={card.id}
              className="relative -mx-1.5 transition-transform duration-150 hover:z-30 hover:-translate-y-5 hover:rotate-0"
              style={{
                transform: `translateY(${liftY}px) rotate(${rotate}deg)`,
                zIndex: 10 + idx,
              }}
            >
              <NorseCard
                card={card}
                size="xs"
                selected={selectedCardId === card.id}
                disabled={canPlayNow && card.type === 'upgrade' && active.rage < card.rageCost}
                draggable={playable}
                onClick={() => handleCardClick(card)}
              />
            </div>
          );
        })}
      </div>
    </div>
  );
};
