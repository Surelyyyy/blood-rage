import React, { useState } from 'react';
import { Crown, RotateCcw } from 'lucide-react';
import { CLAN_META } from '../../engine/types';
import { useGameStore } from '../../store/gameStore';

export const VictoryModal: React.FC = () => {
  const game = useGameStore((s) => s.game);
  const returnToLobby = useGameStore((s) => s.returnToLobby);
  const [hidden, setHidden] = useState(false);

  if (!game || game.phase !== 'GAME_OVER') return null;
  if (hidden) {
    return (
      <button
        type="button"
        onClick={() => setHidden(false)}
        className="norse-btn norse-btn-gold fixed bottom-4 right-4 z-40 px-4 py-2 text-xs"
      >
        <Crown className="h-4 w-4" /> Show Standings
      </button>
    );
  }

  const ranked = [...game.players].sort((a, b) => b.glory - a.glory);
  const champ = CLAN_META[ranked[0].clanId];

  return (
    <div id="victory-modal" className="fixed inset-0 z-50 flex items-center justify-center bg-black/78 p-4 backdrop-blur-sm">
      <div className="norse-panel w-full max-w-2xl rounded-2xl p-6">
        <div className="text-center">
          <Crown className="mx-auto h-11 w-11 text-runegold-300" />
          <h2 className="font-display mt-2 text-3xl font-extrabold tracking-wider text-runegold-300">
            {champ.title} Claims Eternal Glory!
          </h2>
          <p className="mt-1 text-xs text-parchment-300">Final Saga Standings after Age III</p>
        </div>

        <div className="mt-5 overflow-x-auto rounded-xl border border-bronze-500/35 bg-black/45">
          <table className="w-full text-left text-xs">
            <thead>
              <tr className="border-b border-bronze-500/30 font-display text-parchment-300">
                <th className="px-3 py-2">Clan</th>
                <th className="px-2 py-2 text-right">Combat</th>
                <th className="px-2 py-2 text-right">Pillage</th>
                <th className="px-2 py-2 text-right">Quests</th>
                <th className="px-2 py-2 text-right">Valhalla</th>
                <th className="px-2 py-2 text-right">Stats</th>
                <th className="px-3 py-2 text-right text-runegold-300">Total</th>
              </tr>
            </thead>
            <tbody>
              {ranked.map((p, idx) => {
                const clan = CLAN_META[p.clanId];
                return (
                  <tr key={p.id} className="border-b border-bronze-500/15 last:border-0">
                    <td className="px-3 py-2.5 font-bold" style={{ color: clan.color }}>
                      #{idx + 1} {clan.name}
                    </td>
                    <td className="px-2 py-2.5 text-right">{p.gloryBreakdown.combat}</td>
                    <td className="px-2 py-2.5 text-right">{p.gloryBreakdown.pillage}</td>
                    <td className="px-2 py-2.5 text-right">{p.gloryBreakdown.quests}</td>
                    <td className="px-2 py-2.5 text-right">{p.gloryBreakdown.valhalla}</td>
                    <td className="px-2 py-2.5 text-right">{p.gloryBreakdown.milestones}</td>
                    <td className="px-3 py-2.5 text-right font-display text-sm font-bold text-runegold-300">
                      {p.glory}
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>

        <div className="mt-5 flex justify-center gap-3">
          <button
            type="button"
            onClick={() => setHidden(true)}
            className="norse-btn norse-btn-ghost px-4 py-2 text-xs"
          >
            View Final Board
          </button>
          <button
            type="button"
            onClick={returnToLobby}
            className="norse-btn norse-btn-gold px-5 py-2 text-xs"
          >
            <RotateCcw className="h-3.5 w-3.5" /> New Saga
          </button>
        </div>
      </div>
    </div>
  );
};
