import React from 'react';
import { useGameStore } from '../../store/gameStore';
import { NorseCard } from './NorseCard';

export const CardInspector: React.FC = () => {
  const hovered = useGameStore((s) => s.hoveredCard);
  const phase = useGameStore((s) => s.game?.phase);
  if (!hovered) return null;
  if (phase === 'PILLAGE_RESOLVE' || phase === 'QUEST_RESOLUTION' || phase === 'RAGNAROK' || phase === 'GAME_OVER') {
    return null;
  }

  const vw = typeof window !== 'undefined' ? window.innerWidth : 1280;
  const vh = typeof window !== 'undefined' ? window.innerHeight : 720;
  const cardW = 248;
  const cardH = 356;

  // Dock cleanly beside cursor, always inside viewport bounds
  let left = hovered.x + 24;
  if (left + cardW + 20 > vw) left = hovered.x - cardW - 24;
  left = Math.max(16, Math.min(vw - cardW - 16, left));

  let top = hovered.y - cardH / 2;
  top = Math.max(66, Math.min(vh - cardH - 16, top));

  return (
    <div
      className="pointer-events-none fixed z-[80] transition-opacity duration-100"
      style={{ left, top }}
      aria-hidden="true"
    >
      <div className="rounded-xl shadow-magnifier">
        <NorseCard card={hovered.card} size="lg" disableInspector />
      </div>
    </div>
  );
};
