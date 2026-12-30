import React from 'react';
import {
  BookOpen,
  Box,
  Camera,
  Flame,
  ScrollText,
  Shield,
  Sparkles,
  Swords,
  Volume2,
  VolumeX,
  RotateCcw,
} from 'lucide-react';
import { CLAN_META } from '../../engine/types';
import { useGameStore, type CameraPreset } from '../../store/gameStore';

const PHASE_LABELS: Record<string, string> = {
  DRAFT: "GODS' GIFTS DRAFT",
  ACTION: 'ACTION PHASE',
  PILLAGE_CALL_TO_BATTLE: 'CALL TO BATTLE',
  PILLAGE_BATTLE_CARDS: 'CHOOSE BATTLE CARDS',
  PILLAGE_RESOLVE: 'CLASH RESOLVED',
  QUEST_RESOLUTION: 'QUEST RESOLUTION',
  RAGNAROK: 'RAGNAROK',
  GAME_OVER: 'SAGA ENDED',
};

const ROMAN_AGE = { 1: 'I', 2: 'II', 3: 'III' } as const;

export const TopBar: React.FC = () => {
  const game = useGameStore((s) => s.game);
  const cameraPreset = useGameStore((s) => s.cameraPreset);
  const setCameraPreset = useGameStore((s) => s.setCameraPreset);
  const meshMode = useGameStore((s) => s.meshMode);
  const setMeshMode = useGameStore((s) => s.setMeshMode);
  const soundEnabled = useGameStore((s) => s.soundEnabled);
  const toggleSound = useGameStore((s) => s.toggleSound);
  const showChronicle = useGameStore((s) => s.showChronicle);
  const setShowChronicle = useGameStore((s) => s.setShowChronicle);
  const setShowRules = useGameStore((s) => s.setShowRules);
  const setInspectedClanId = useGameStore((s) => s.setInspectedClanId);
  const returnToLobby = useGameStore((s) => s.returnToLobby);

  if (!game) return null;
  const activePlayer = game.players[game.activePlayerIndex];

  const camButtons: Array<{ id: CameraPreset; label: string }> = [
    { id: 'overview', label: 'Overview' },
    { id: 'clan_mat', label: 'My Mat' },
    { id: 'battle', label: 'Battle' },
    { id: 'valhalla', label: 'Valhalla' },
  ];

  return (
    <header
      id="game-topbar"
      className="wood-grain-bar fixed left-0 right-0 top-0 z-30 flex h-12 items-center justify-between gap-2 border-b border-bronze-500/40 px-2.5 backdrop-blur-sm"
    >
      {/* Left: Title + Age/Phase */}
      <div className="flex shrink-0 items-center gap-1.5">
        <div className="flex items-center gap-1 whitespace-nowrap rounded-lg border border-bronze-500/45 bg-oak-900/90 px-2 py-1">
          <Swords className="h-3.5 w-3.5 shrink-0 text-runegold-400" />
          <span className="font-display text-[11px] font-bold tracking-wider text-runegold-300">
            AGE {ROMAN_AGE[game.age]}/III
          </span>
        </div>
        <div className="hidden whitespace-nowrap rounded-lg border border-crimson-500/40 bg-crimson-900/55 px-2 py-1 text-[10px] font-bold tracking-wider text-parchment-100 lg:block">
          {PHASE_LABELS[game.phase] || game.phase}
        </div>
      </div>

      {/* Center: 4-Clan Scoreboard Pills */}
      <div className="flex min-w-0 items-center gap-1 py-0.5">
        {game.players.map((p) => {
          const clan = CLAN_META[p.clanId];
          const isTurn = game.phase === 'ACTION' && activePlayer.id === p.id;
          return (
            <button
              key={p.id}
              id={`clan-pill-${p.clanId}`}
              type="button"
              onClick={() => setInspectedClanId(p.clanId)}
              title={`Inspect ${clan.title} Mat (${p.isAI ? 'AI' : 'Human'})`}
              className={`flex shrink-0 items-center gap-1 whitespace-nowrap rounded-lg border px-1.5 py-0.5 text-[11px] transition-all ${
                isTurn
                  ? 'border-runegold-300 bg-oak-700/95 shadow-[0_0_10px_rgba(226,182,89,0.45)]'
                  : 'border-bronze-500/30 bg-oak-900/80 hover:border-runegold-400/70'
              } ${p.passed ? 'opacity-60' : ''}`}
            >
              <span
                className="inline-block h-2 w-2 shrink-0 rounded-full border border-white/40"
                style={{ backgroundColor: clan.color }}
              />
              <span className="font-display hidden font-bold text-parchment-100 md:inline">
                {clan.name}
              </span>
              <span className="flex items-center gap-0.5 font-bold text-runegold-300" title="Glory">
                <Sparkles className="h-2.5 w-2.5" />
                {p.glory}
              </span>
              <span className="flex items-center gap-0.5 text-orange-300" title="Rage">
                <Flame className="h-2.5 w-2.5" />
                {p.rage}
              </span>
            </button>
          );
        })}
      </div>

      {/* Right: Camera Presets + Utility Controls */}
      <div className="flex shrink-0 items-center gap-1">
        <div className="hidden items-center gap-0.5 whitespace-nowrap rounded-lg border border-bronze-500/30 bg-oak-950/70 p-0.5 lg:flex">
          <Camera className="ml-1 h-3 w-3 shrink-0 text-bronze-400" />
          {camButtons.map((cb) => (
            <button
              key={cb.id}
              id={`btn-cam-${cb.id}`}
              type="button"
              onClick={() => setCameraPreset(cb.id)}
              className={`whitespace-nowrap rounded px-1.5 py-0.5 text-[10px] font-semibold transition ${
                cameraPreset === cb.id
                  ? 'bg-bronze-600 text-parchment-100'
                  : 'text-parchment-300 hover:bg-oak-700 hover:text-parchment-100'
              }`}
            >
              {cb.label}
            </button>
          ))}
        </div>

        <button
          id="btn-toggle-mesh"
          type="button"
          onClick={() => setMeshMode(meshMode === 'glb' ? 'procedural' : 'glb')}
          title="Toggle GLB 3D miniatures vs sculpted procedural meshes"
          className="norse-btn norse-btn-ghost hidden px-2 py-1 text-[11px] xl:inline-flex"
        >
          <Box className="h-3.5 w-3.5 text-runegold-400" />
          {meshMode === 'glb' ? 'GLB' : 'Sculpt'}
        </button>

        <button
          id="btn-open-my-mat"
          type="button"
          onClick={() => setInspectedClanId(activePlayer.clanId)}
          title="Open Clan Mat (M)"
          className="norse-btn norse-btn-ghost px-2 py-1 text-[11px]"
        >
          <Shield className="h-3.5 w-3.5 text-runegold-400" />
          <span className="hidden sm:inline">Mat</span>
        </button>

        <button
          id="btn-toggle-chronicle"
          type="button"
          onClick={() => setShowChronicle(!showChronicle)}
          title="Open Saga Chronicle Log (L)"
          className={`norse-btn px-2 py-1 text-[11px] ${
            showChronicle ? 'norse-btn-gold' : 'norse-btn-ghost'
          }`}
        >
          <ScrollText className="h-3.5 w-3.5" />
          <span className="hidden sm:inline">Log</span>
        </button>

        <button
          id="btn-open-rules"
          type="button"
          onClick={() => setShowRules(true)}
          title="Rules Quick-Reference"
          className="norse-btn norse-btn-ghost px-2 py-1 text-[11px]"
        >
          <BookOpen className="h-3.5 w-3.5" />
          <span className="hidden sm:inline">Rules</span>
        </button>

        <button
          id="btn-toggle-sound"
          type="button"
          onClick={toggleSound}
          title={soundEnabled ? 'Mute Audio' : 'Enable Audio'}
          className="norse-btn norse-btn-ghost p-1.5"
        >
          {soundEnabled ? <Volume2 className="h-3.5 w-3.5" /> : <VolumeX className="h-3.5 w-3.5 text-parchment-400" />}
        </button>

        <button
          id="btn-new-game"
          type="button"
          onClick={returnToLobby}
          title="New Saga / Lobby"
          className="norse-btn norse-btn-ghost px-2 py-1 text-[11px]"
        >
          <RotateCcw className="h-3.5 w-3.5" />
        </button>
      </div>
    </header>
  );
};
