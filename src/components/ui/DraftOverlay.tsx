import React from 'react';
import { Eye, EyeOff, RotateCcw, RotateCw, Shield } from 'lucide-react';
import { CLAN_META } from '../../engine/types';
import { getHumanPlayersCount, useGameStore } from '../../store/gameStore';
import { NorseCard } from './NorseCard';

export const DraftOverlay: React.FC = () => {
  const game = useGameStore((s) => s.game);
  const draftPeekBoard = useGameStore((s) => s.draftPeekBoard);
  const setDraftPeekBoard = useGameStore((s) => s.setDraftPeekBoard);
  const hotseatAck = useGameStore((s) => s.hotseatAcknowledgedFor);
  const acknowledgeHotseat = useGameStore((s) => s.acknowledgeHotseat);
  const dispatch = useGameStore((s) => s.dispatch);

  if (!game || game.phase !== 'DRAFT') return null;

  const pendingHuman = game.players.find((p) => !p.isAI && !game.draftSelections[p.id]);
  if (!pendingHuman) {
    return (
      <div className="pointer-events-none fixed left-1/2 top-20 z-40 -translate-x-1/2 rounded-xl px-5 py-2.5 norse-panel">
        <span className="font-display text-sm tracking-wide text-runegold-300">
          AI clans are choosing their Gods&apos; Gifts...
        </span>
      </div>
    );
  }

  const clan = CLAN_META[pendingHuman.clanId];
  const pack = game.draftPacks[pendingHuman.id] || [];
  const needHotseatCurtain = getHumanPlayersCount(game) > 1 && hotseatAck !== pendingHuman.id;
  const passDir = game.age === 2 ? 'Counter-Clockwise' : 'Clockwise';

  if (draftPeekBoard) {
    return (
      <div className="fixed left-1/2 top-16 z-40 flex -translate-x-1/2 items-center gap-3 rounded-xl px-4 py-2 norse-panel">
        <span className="font-display text-xs font-bold text-runegold-300">
          Peeking Midgard · {clan.title} (Pick {game.draftRound} / 6)
        </span>
        <button
          id="btn-draft-resume"
          type="button"
          onClick={() => setDraftPeekBoard(false)}
          className="norse-btn norse-btn-gold px-3 py-1 text-xs"
        >
          <Eye className="h-3.5 w-3.5" /> Return to Draft
        </button>
      </div>
    );
  }

  if (needHotseatCurtain) {
    return (
      <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/80 p-4 backdrop-blur-sm">
        <div className="norse-panel max-w-md rounded-2xl p-8 text-center">
          <Shield className="mx-auto h-10 w-10 text-runegold-400" />
          <h2 className="font-display mt-3 text-2xl font-bold text-parchment-100">
            Pass Device to {clan.title}
          </h2>
          <p className="mt-2 text-sm text-parchment-300">
            Secret Gods&apos; Gifts draft — pick {game.draftRound} of 6.
          </p>
          <button
            id="btn-hotseat-ready"
            type="button"
            onClick={() => acknowledgeHotseat(pendingHuman.id)}
            className="norse-btn norse-btn-gold mt-6 w-full py-2.5 text-sm"
          >
            I Am {pendingHuman.name} — Reveal Pack
          </button>
        </div>
      </div>
    );
  }

  return (
    <div
      id="draft-overlay"
      className="fixed inset-0 z-40 flex items-center justify-center bg-black/62 p-4 pt-16 backdrop-blur-[2px]"
    >
      <div className="norse-panel flex max-h-[88vh] w-full max-w-5xl flex-col overflow-hidden rounded-2xl">
        {/* Header */}
        <div className="flex flex-wrap items-center justify-between gap-2 border-b border-bronze-500/35 px-5 py-3">
          <div>
            <div className="flex items-center gap-2">
              <span
                className="inline-block h-3 w-3 rounded-full"
                style={{ backgroundColor: clan.color }}
              />
              <h2 className="font-display text-lg font-bold tracking-wider text-runegold-300">
                Gods&apos; Gifts — Age {game.age === 1 ? 'I' : game.age === 2 ? 'II' : 'III'}
              </h2>
            </div>
            <p className="mt-0.5 flex items-center gap-2 text-xs text-parchment-300">
              <span>
                {clan.title} · Pick <strong>{game.draftRound} / 6</strong>
              </span>
              <span className="flex items-center gap-1 text-bronze-400">
                {game.age === 2 ? <RotateCcw className="h-3 w-3" /> : <RotateCw className="h-3 w-3" />}
                Pass {passDir}
              </span>
            </p>
          </div>
          <button
            id="btn-draft-peek"
            type="button"
            onClick={() => setDraftPeekBoard(true)}
            className="norse-btn norse-btn-ghost px-3 py-1.5 text-xs"
          >
            <EyeOff className="h-3.5 w-3.5 text-runegold-400" /> Peek Board &amp; Mat
          </button>
        </div>

        {/* Pack Grid */}
        <div className="norse-scroll flex-1 overflow-y-auto p-5">
          <p className="mb-3 text-center text-xs text-parchment-300">
            Hover any card to magnify. Click 1 card to draft it into your hand — remaining cards pass to your neighbor.
          </p>
          <div className="flex flex-wrap items-center justify-center gap-3">
            {pack.map((card) => (
              <NorseCard
                key={card.id}
                card={card}
                size="md"
                onClick={() => dispatch({ type: 'DRAFT_PICK', playerId: pendingHuman.id, cardId: card.id })}
              />
            ))}
          </div>
        </div>

        {/* Already Drafted Strip */}
        {pendingHuman.hand.length > 0 && (
          <div className="flex items-center gap-2 overflow-x-auto border-t border-bronze-500/30 bg-black/45 px-5 py-2">
            <span className="shrink-0 font-display text-[11px] font-bold tracking-wider text-parchment-300">
              DRAFTED ({pendingHuman.hand.length}):
            </span>
            {pendingHuman.hand.map((c) => (
              <span
                key={c.id}
                className="shrink-0 rounded border border-bronze-500/40 bg-oak-800 px-2 py-0.5 text-[11px] text-parchment-100"
              >
                {c.name}
              </span>
            ))}
          </div>
        )}
      </div>
    </div>
  );
};
