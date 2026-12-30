import React from 'react';
import { CheckCircle2, Flame, Sparkles, XCircle } from 'lucide-react';
import { CLAN_META } from '../../engine/types';
import { useGameStore } from '../../store/gameStore';

export const PhaseTransitionModal: React.FC = () => {
  const game = useGameStore((s) => s.game);
  const dispatch = useGameStore((s) => s.dispatch);

  if (!game) return null;

  if (game.phase === 'QUEST_RESOLUTION' && game.lastQuestSummary) {
    return (
      <div id="phase-modal" className="fixed inset-0 z-40 flex items-center justify-center bg-black/70 p-4 backdrop-blur-[2px]">
        <div className="norse-panel max-w-xl rounded-2xl p-6">
          <Sparkles className="mx-auto h-8 w-8 text-emerald-400" />
          <h2 className="font-display mt-2 text-center text-2xl font-bold text-runegold-300">
            Age {game.age} Quest Resolution
          </h2>
          <div className="mt-4 space-y-2">
            {game.lastQuestSummary.length === 0 ? (
              <p className="text-center text-xs italic text-parchment-400">
                No clans committed quests this Age.
              </p>
            ) : (
              game.lastQuestSummary.map((entry, i) => {
                const clan = CLAN_META[entry.clanId];
                return (
                  <div
                    key={i}
                    className={`flex items-center justify-between gap-2 rounded-lg border p-2.5 text-xs ${
                      entry.completed
                        ? 'border-emerald-500/45 bg-emerald-950/45'
                        : 'border-bronze-500/25 bg-black/40 opacity-75'
                    }`}
                  >
                    <div className="flex items-center gap-2">
                      {entry.completed ? (
                        <CheckCircle2 className="h-4 w-4 text-emerald-400" />
                      ) : (
                        <XCircle className="h-4 w-4 text-crimson-400" />
                      )}
                      <span className="font-bold" style={{ color: clan.color }}>
                        {clan.name}
                      </span>
                      <span className="text-parchment-100">{entry.card.name}</span>
                    </div>
                    {entry.completed ? (
                      <span className="font-bold text-emerald-300">
                        +{entry.gloryAwarded} Glory · +1 {entry.statAwarded?.toUpperCase()}
                      </span>
                    ) : (
                      <span className="text-parchment-400">Failed</span>
                    )}
                  </div>
                );
              })
            )}
          </div>
          <button
            id="btn-confirm-quests"
            type="button"
            onClick={() => dispatch({ type: 'CONFIRM_QUEST_RESOLUTION' })}
            className="norse-btn norse-btn-primary mt-5 w-full py-2.5 text-sm"
          >
            Unleash Ragnarok!
          </button>
        </div>
      </div>
    );
  }

  if (game.phase === 'RAGNAROK' && game.lastRagnarokSummary) {
    const rag = game.lastRagnarokSummary;
    return (
      <div id="phase-modal" className="fixed inset-0 z-40 flex items-center justify-center bg-black/62 p-4 backdrop-blur-[2px]">
        <div className="norse-panel max-w-lg rounded-2xl border-crimson-500/70 p-6 text-center">
          <Flame className="mx-auto h-10 w-10 animate-rune-pulse text-orange-400" />
          <h2 className="font-display mt-2 text-2xl font-bold text-orange-300">
            Ragnarok Consumes {rag.provinceName}!
          </h2>
          <p className="mt-1 text-xs text-parchment-300">
            All figures there fall to Valhalla for <strong>+{rag.gloryPerFigure} Glory</strong> each.
          </p>
          <div className="mt-4 space-y-2">
            {rag.casualties.length === 0 ? (
              <p className="text-xs italic text-parchment-400">
                No warriors perished in the flames.
              </p>
            ) : (
              rag.casualties.map((c) => (
                <div
                  key={c.playerId}
                  className="flex items-center justify-between rounded-lg border border-orange-500/35 bg-black/50 px-3 py-2 text-xs"
                >
                  <span className="font-bold" style={{ color: CLAN_META[c.clanId].color }}>
                    {CLAN_META[c.clanId].title}
                  </span>
                  <span className="text-parchment-200">
                    {c.count} figure(s) → <strong className="text-runegold-300">+{c.glory} Glory</strong>
                  </span>
                </div>
              ))
            )}
          </div>
          <button
            id="btn-confirm-ragnarok"
            type="button"
            onClick={() => dispatch({ type: 'CONFIRM_RAGNAROK' })}
            className="norse-btn norse-btn-gold mt-5 w-full py-2.5 text-sm"
          >
            {game.age === 3 ? 'Release Valhalla & Crown Victor' : `Release Valhalla → Age ${game.age === 1 ? 'II' : 'III'}`}
          </button>
        </div>
      </div>
    );
  }

  return null;
};
