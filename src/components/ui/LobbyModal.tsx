import React, { useState } from 'react';
import { Play, Shield, Swords, Users } from 'lucide-react';
import { CLAN_META, CLAN_ORDER, type AIDifficulty, type ClanId, type PlayerConfig } from '../../engine/types';
import { loadSavedGame, useGameStore } from '../../store/gameStore';

export const LobbyModal: React.FC = () => {
  const game = useGameStore((s) => s.game);
  const startNewGame = useGameStore((s) => s.startNewGame);
  const resumeSavedGame = useGameStore((s) => s.resumeSavedGame);

  const [slots, setSlots] = useState<Array<{ enabled: boolean; clanId: ClanId; isAI: boolean; aiDifficulty: AIDifficulty }>>([
    { enabled: true, clanId: 'wolf', isAI: false, aiDifficulty: 'normal' },
    { enabled: true, clanId: 'bear', isAI: true, aiDifficulty: 'normal' },
    { enabled: true, clanId: 'raven', isAI: true, aiDifficulty: 'normal' },
    { enabled: true, clanId: 'serpent', isAI: true, aiDifficulty: 'hard' },
  ]);

  if (game) return null;

  const hasSaved = Boolean(loadSavedGame());

  const handleLaunch = () => {
    const configs: PlayerConfig[] = slots
      .filter((s) => s.enabled)
      .map((s) => ({
        clanId: s.clanId,
        name: CLAN_META[s.clanId].name,
        isAI: s.isAI,
        aiDifficulty: s.aiDifficulty,
      }));
    if (configs.length < 2) return;
    startNewGame(configs);
  };

  const applyPreset = (preset: 'solo4' | 'duel2' | 'hotseat4') => {
    if (preset === 'solo4') {
      setSlots(CLAN_ORDER.map((cid, i) => ({ enabled: true, clanId: cid, isAI: i !== 0, aiDifficulty: i === 3 ? 'hard' : 'normal' })));
    } else if (preset === 'duel2') {
      setSlots(CLAN_ORDER.map((cid, i) => ({ enabled: i < 2, clanId: cid, isAI: i === 1, aiDifficulty: 'normal' })));
    } else {
      setSlots(CLAN_ORDER.map((cid, i) => ({ enabled: true, clanId: cid, isAI: i >= 2, aiDifficulty: 'normal' })));
    }
  };

  const enabledCount = slots.filter((s) => s.enabled).length;

  return (
    <div id="lobby-modal" className="fixed inset-0 z-50 flex items-center justify-center bg-black/52 p-4 backdrop-blur-[2px]">
      <div className="norse-panel w-full max-w-xl rounded-2xl p-6 sm:p-8">
        <div className="text-center">
          <Swords className="mx-auto h-10 w-10 text-runegold-400" />
          <h1 className="font-display mt-2 text-3xl font-extrabold tracking-widest text-runegold-300">
            Blood &amp; Glory
          </h1>
          <p className="font-display text-sm font-semibold tracking-[0.28em] text-crimson-500">
            RAGNAROK
          </p>
          <p className="mt-2 text-xs text-parchment-300">
            Command Viking clans across 3D Midgard. Draft Gods&apos; Gifts, summon monsters, pillage provinces, and claim eternal glory before Ragnarok falls.
          </p>
        </div>

        {/* Presets */}
        <div className="mt-5 flex flex-wrap justify-center gap-2">
          <button
            id="btn-preset-solo"
            type="button"
            onClick={() => applyPreset('solo4')}
            className="norse-btn norse-btn-ghost px-3 py-1.5 text-xs"
          >
            Solo vs 3 AI
          </button>
          <button
            id="btn-preset-duel"
            type="button"
            onClick={() => applyPreset('duel2')}
            className="norse-btn norse-btn-ghost px-3 py-1.5 text-xs"
          >
            2P Duel vs AI
          </button>
          <button
            id="btn-preset-hotseat"
            type="button"
            onClick={() => applyPreset('hotseat4')}
            className="norse-btn norse-btn-ghost px-3 py-1.5 text-xs"
          >
            <Users className="h-3.5 w-3.5" /> 2H + 2AI Hotseat
          </button>
        </div>

        {/* Seat Controls */}
        <div className="mt-4 space-y-2">
          {slots.map((slot, idx) => {
            const clan = CLAN_META[slot.clanId];
            return (
              <div
                key={slot.clanId}
                className={`flex items-center justify-between gap-2 rounded-xl border px-3 py-2 transition ${
                  slot.enabled
                    ? 'border-bronze-500/40 bg-black/45'
                    : 'border-bronze-500/15 bg-black/25 opacity-50'
                }`}
              >
                <div className="flex items-center gap-2.5">
                  <input
                    type="checkbox"
                    checked={slot.enabled}
                    onChange={(e) => {
                      const next = [...slots];
                      next[idx] = { ...slot, enabled: e.target.checked };
                      setSlots(next);
                    }}
                    className="h-4 w-4 accent-amber-500"
                  />
                  <span
                    className="inline-block h-3.5 w-3.5 rounded-full border border-white/50"
                    style={{ backgroundColor: clan.color }}
                  />
                  <span className="font-display text-sm font-bold text-parchment-100">
                    {clan.title}
                  </span>
                </div>

                {slot.enabled && (
                  <div className="flex items-center gap-1.5">
                    <button
                      type="button"
                      onClick={() => {
                        const next = [...slots];
                        next[idx] = { ...slot, isAI: !slot.isAI };
                        setSlots(next);
                      }}
                      className={`rounded px-2.5 py-1 text-[11px] font-bold ${
                        slot.isAI
                          ? 'bg-oak-700 text-parchment-200'
                          : 'bg-emerald-800 text-emerald-100'
                      }`}
                    >
                      {slot.isAI ? 'AI Bot' : 'Human'}
                    </button>
                    {slot.isAI && (
                      <button
                        type="button"
                        onClick={() => {
                          const next = [...slots];
                          next[idx] = {
                            ...slot,
                            aiDifficulty: slot.aiDifficulty === 'normal' ? 'hard' : 'normal',
                          };
                          setSlots(next);
                        }}
                        className="rounded bg-oak-800 px-2 py-1 text-[10px] font-semibold uppercase text-runegold-300"
                      >
                        {slot.aiDifficulty}
                      </button>
                    )}
                  </div>
                )}
              </div>
            );
          })}
        </div>

        {/* Actions */}
        <div className="mt-6 flex flex-col gap-2.5 sm:flex-row">
          <button
            id="btn-start-saga"
            type="button"
            disabled={enabledCount < 2}
            onClick={handleLaunch}
            className="norse-btn norse-btn-primary flex-1 py-3 text-sm tracking-wider"
          >
            <Play className="h-4 w-4" /> Begin the Saga ({enabledCount} Clans)
          </button>
          {hasSaved && (
            <button
              id="btn-resume-saga"
              type="button"
              onClick={() => resumeSavedGame()}
              className="norse-btn norse-btn-gold px-5 py-3 text-sm"
            >
              <Shield className="h-4 w-4" /> Resume
            </button>
          )}
        </div>
      </div>
    </div>
  );
};
