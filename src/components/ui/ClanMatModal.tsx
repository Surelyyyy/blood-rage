import React from 'react';
import { Flame, Shield, Skull, Swords, Users, X } from 'lucide-react';
import { getManifestSync } from '../../assets/assetManifest';
import {
  getPlayerFiguresInValhalla,
  getPlayerFiguresOnBoard,
  getPlayerReserveFigures,
} from '../../engine/gameEngine';
import { CLAN_META } from '../../engine/types';
import { useGameStore } from '../../store/gameStore';
import { NorseCard } from './NorseCard';

export const ClanMatModal: React.FC = () => {
  const game = useGameStore((s) => s.game);
  const inspectedClanId = useGameStore((s) => s.inspectedClanId);
  const setInspectedClanId = useGameStore((s) => s.setInspectedClanId);

  if (!game || !inspectedClanId) return null;
  const player = game.players.find((p) => p.clanId === inspectedClanId);
  if (!player) return null;

  const clan = CLAN_META[player.clanId];
  const matUrl =
    getManifestSync().board.clanMats[player.clanId] || `/assets/board/clan-mat-${player.clanId}.svg`;
  const onBoard = getPlayerFiguresOnBoard(game, player.id).length;
  const inValhalla = getPlayerFiguresInValhalla(game, player.id).length;
  const resWarriors = getPlayerReserveFigures(game, player.id, 'warrior').length;
  const resLeaders = getPlayerReserveFigures(game, player.id, 'leader').length;
  const resShips = getPlayerReserveFigures(game, player.id, 'ship').length;

  const activePlayer = game.players[game.activePlayerIndex];
  const canPeekQuests = !player.isAI && (activePlayer.id === player.id || game.players.filter((p) => !p.isAI).length === 1);

  return (
    <div
      id="clan-mat-modal"
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/75 p-4 backdrop-blur-sm"
      onClick={() => setInspectedClanId(null)}
    >
      <div
        className="norse-panel flex max-h-[90vh] w-full max-w-4xl flex-col overflow-hidden rounded-2xl"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-center justify-between border-b border-bronze-500/35 px-5 py-3">
          <div className="flex items-center gap-2">
            <span
              className="inline-block h-3.5 w-3.5 rounded-full border border-white/50"
              style={{ backgroundColor: clan.color }}
            />
            <h2 className="font-display text-lg font-bold text-runegold-300">
              {clan.title} Sheet {player.isAI ? '(AI)' : '(Human)'}
            </h2>
          </div>
          <div className="flex items-center gap-1.5">
            {game.players.map((p) => (
              <button
                key={p.id}
                type="button"
                onClick={() => setInspectedClanId(p.clanId)}
                className={`rounded px-2 py-1 text-[11px] font-bold transition ${
                  p.clanId === player.clanId
                    ? 'bg-bronze-600 text-parchment-100'
                    : 'bg-oak-800 text-parchment-300 hover:bg-oak-700'
                }`}
              >
                {CLAN_META[p.clanId].name}
              </button>
            ))}
            <button
              id="btn-close-clan-mat"
              type="button"
              onClick={() => setInspectedClanId(null)}
              className="norse-btn norse-btn-ghost ml-2 p-1.5"
            >
              <X className="h-4 w-4" />
            </button>
          </div>
        </div>

        <div className="norse-scroll flex-1 space-y-4 overflow-y-auto p-5">
          {/* Stat Tracks Header Card */}
          <div
            className="relative overflow-hidden rounded-xl border border-bronze-500/40 bg-cover bg-center p-4"
            style={{ backgroundImage: `linear-gradient(rgba(16,12,9,0.72), rgba(16,12,9,0.88)), url(${matUrl})` }}
          >
            <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
              <div className="rounded-lg border border-orange-500/40 bg-black/55 p-2.5 text-center">
                <div className="flex items-center justify-center gap-1 text-[11px] font-bold text-orange-300">
                  <Flame className="h-3.5 w-3.5" /> RAGE
                </div>
                <div className="font-display mt-0.5 text-xl font-bold text-parchment-100">
                  {player.rage} / {player.stats.rage}
                </div>
              </div>
              <div className="rounded-lg border border-runegold-500/40 bg-black/55 p-2.5 text-center">
                <div className="flex items-center justify-center gap-1 text-[11px] font-bold text-runegold-300">
                  <Swords className="h-3.5 w-3.5" /> AXES (GLORY/WIN)
                </div>
                <div className="font-display mt-0.5 text-xl font-bold text-parchment-100">
                  {player.stats.axes}
                </div>
              </div>
              <div className="rounded-lg border border-sky-400/40 bg-black/55 p-2.5 text-center">
                <div className="flex items-center justify-center gap-1 text-[11px] font-bold text-sky-300">
                  <Users className="h-3.5 w-3.5" /> HORNS (CAP)
                </div>
                <div className="font-display mt-0.5 text-xl font-bold text-parchment-100">
                  {onBoard} / {player.stats.horns}
                </div>
              </div>
              <div className="rounded-lg border border-amber-400/40 bg-black/55 p-2.5 text-center">
                <div className="flex items-center justify-center gap-1 text-[11px] font-bold text-amber-200">
                  <Skull className="h-3.5 w-3.5" /> VALHALLA
                </div>
                <div className="font-display mt-0.5 text-xl font-bold text-parchment-100">
                  {inValhalla}
                </div>
              </div>
            </div>
            <div className="mt-3 flex flex-wrap items-center justify-center gap-4 text-xs text-parchment-200">
              <span>Reserves: <strong>{resWarriors}</strong> Warriors</span>
              <span><strong>{resLeaders}</strong> Leader</span>
              <span><strong>{resShips}</strong> Ships</span>
              <span>Glory: <strong className="text-runegold-300">{player.glory}</strong></span>
            </div>
          </div>

          {/* Equipped Upgrades */}
          <div>
            <h3 className="font-display mb-2 flex items-center gap-1.5 text-sm font-bold tracking-wider text-parchment-200">
              <Shield className="h-4 w-4 text-runegold-400" /> Equipped Upgrades &amp; Monsters
            </h3>
            <div className="flex flex-wrap gap-2.5">
              {[
                player.upgrades.warrior,
                player.upgrades.leader,
                player.upgrades.ship,
                ...player.upgrades.clan,
                ...player.upgrades.monsters,
              ]
                .filter(Boolean)
                .map((card) => (
                  <NorseCard key={card!.id} card={card!} size="sm" />
                ))}
              {!player.upgrades.warrior &&
                !player.upgrades.leader &&
                !player.upgrades.ship &&
                player.upgrades.clan.length === 0 &&
                player.upgrades.monsters.length === 0 && (
                  <p className="text-xs italic text-parchment-400">No upgrades equipped yet.</p>
                )}
            </div>
          </div>

          {/* Committed Quests */}
          <div>
            <h3 className="font-display mb-2 text-sm font-bold tracking-wider text-emerald-300">
              Committed Quests ({player.activeQuests.length})
            </h3>
            {player.activeQuests.length === 0 ? (
              <p className="text-xs italic text-parchment-400">No active face-down quests this Age.</p>
            ) : canPeekQuests ? (
              <div className="flex flex-wrap gap-2.5">
                {player.activeQuests.map((q) => (
                  <NorseCard key={q.id} card={q} size="sm" />
                ))}
              </div>
            ) : (
              <p className="text-xs text-parchment-300">
                {player.activeQuests.length} secret face-down quest(s) awaiting Age end reveal.
              </p>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};
