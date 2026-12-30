import React, { useState } from 'react';
import { ScrollText, X } from 'lucide-react';
import { CLAN_META } from '../../engine/types';
import { useGameStore } from '../../store/gameStore';

export const ChronicleDrawer: React.FC = () => {
  const game = useGameStore((s) => s.game);
  const show = useGameStore((s) => s.showChronicle);
  const setShow = useGameStore((s) => s.setShowChronicle);
  const [ageFilter, setAgeFilter] = useState<'all' | 1 | 2 | 3>('all');

  if (!game || !show) return null;

  const entries =
    ageFilter === 'all' ? game.log : game.log.filter((e) => e.age === ageFilter);

  return (
    <aside
      id="chronicle-drawer"
      className="norse-panel fixed bottom-0 right-0 top-12 z-40 flex w-80 flex-col border-l border-bronze-500/45 shadow-2xl"
    >
      <div className="flex items-center justify-between border-b border-bronze-500/35 px-4 py-3">
        <div className="flex items-center gap-2">
          <ScrollText className="h-4 w-4 text-runegold-400" />
          <h2 className="font-display text-sm font-bold tracking-wider text-runegold-300">
            Chronicle
          </h2>
        </div>
        <button
          id="btn-close-chronicle"
          type="button"
          onClick={() => setShow(false)}
          className="norse-btn norse-btn-ghost p-1"
        >
          <X className="h-4 w-4" />
        </button>
      </div>

      <div className="flex gap-1 border-b border-bronze-500/25 px-3 py-2">
        {(['all', 1, 2, 3] as const).map((a) => (
          <button
            key={a}
            type="button"
            onClick={() => setAgeFilter(a)}
            className={`rounded px-2 py-0.5 text-[11px] font-semibold ${
              ageFilter === a
                ? 'bg-bronze-600 text-parchment-100'
                : 'bg-oak-800 text-parchment-300 hover:bg-oak-700'
            }`}
          >
            {a === 'all' ? 'All' : `Age ${a}`}
          </button>
        ))}
      </div>

      <div className="norse-scroll flex-1 space-y-2 overflow-y-auto p-3 text-xs">
        {entries.map((entry) => (
          <div
            key={entry.id}
            className="rounded-lg border border-bronze-500/20 bg-black/40 p-2 leading-snug"
          >
            <div className="mb-0.5 flex items-center justify-between text-[10px] text-parchment-400">
              <span>AGE {entry.age}</span>
              {entry.clanId && (
                <span className="font-bold" style={{ color: CLAN_META[entry.clanId].color }}>
                  {CLAN_META[entry.clanId].name}
                </span>
              )}
            </div>
            <p className="text-parchment-200">{entry.text}</p>
          </div>
        ))}
      </div>
    </aside>
  );
};
