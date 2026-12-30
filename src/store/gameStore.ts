import { create } from 'zustand';
import { chooseAIAction, chooseAIBattleCard, chooseAICallToBattle, chooseAIDraftCard } from '../engine/aiBot';
import { applyGameAction, createInitialGame } from '../engine/gameEngine';
import type {
  Card,
  ClanId,
  GameAction,
  GameState,
  LocationId,
  PlayerConfig,
  UnitType,
} from '../engine/types';

export type ActionMode = 'idle' | 'invade' | 'march' | 'pillage' | 'summon_monster';
export type CameraPreset = 'overview' | 'clan_mat' | 'battle' | 'valhalla';
export type MeshMode = 'glb' | 'procedural';

export interface HoveredCardInfo {
  card: Card;
  x: number;
  y: number;
}

const STORAGE_KEY = 'blood-and-glory-save-v1';

type SoundCallback = (event: 'horn' | 'clash' | 'thud' | 'card' | 'ragnarok' | 'quest' | 'victory') => void;
let soundHook: SoundCallback = () => {};
export function registerSoundHook(cb: SoundCallback) {
  soundHook = cb;
}

let aiTimer: ReturnType<typeof setTimeout> | null = null;
function clearAITimer() {
  if (aiTimer) {
    clearTimeout(aiTimer);
    aiTimer = null;
  }
}

function saveStateToStorage(gs: GameState | null) {
  try {
    if (!gs) return;
    localStorage.setItem(STORAGE_KEY, JSON.stringify(gs));
  } catch {
    // Ignore quota / privacy mode errors
  }
}

export function loadSavedGame(): GameState | null {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) return null;
    const parsed = JSON.parse(raw) as GameState;
    if (!parsed || !parsed.players || !parsed.provinces) return null;
    return parsed;
  } catch {
    return null;
  }
}

export function getHumanPlayersCount(gs: GameState | null): number {
  if (!gs) return 0;
  return gs.players.filter((p) => !p.isAI).length;
}

export interface GameStore {
  game: GameState | null;
  selectedActionMode: ActionMode;
  selectedInvadeUnit: UnitType;
  selectedCardId: string | null;
  selectedFigureIds: string[];
  hoveredCard: HoveredCardInfo | null;
  inspectedClanId: ClanId | null;
  cameraPreset: CameraPreset;
  activeCombatFocusId: LocationId | null;
  meshMode: MeshMode;
  soundEnabled: boolean;
  showChronicle: boolean;
  showRules: boolean;
  draftPeekBoard: boolean;
  hotseatAcknowledgedFor: string | null;

  startNewGame: (configs: PlayerConfig[], seed?: number) => void;
  resumeSavedGame: () => boolean;
  returnToLobby: () => void;
  dispatch: (action: GameAction) => void;

  setActionMode: (mode: ActionMode, unit?: UnitType, cardId?: string | null) => void;
  setSelectedInvadeUnit: (unit: UnitType) => void;
  toggleFigureSelection: (figureId: string) => void;
  clearSelection: () => void;
  setHoveredCard: (info: HoveredCardInfo | null) => void;
  setInspectedClanId: (clanId: ClanId | null) => void;
  setCameraPreset: (preset: CameraPreset) => void;
  setMeshMode: (mode: MeshMode) => void;
  toggleSound: () => void;
  setShowChronicle: (v: boolean) => void;
  setShowRules: (v: boolean) => void;
  setDraftPeekBoard: (v: boolean) => void;
  acknowledgeHotseat: (playerId: string) => void;
  scheduleAIIfNeeded: () => void;
}

export const useGameStore = create<GameStore>((set, get) => ({
  game: null,
  selectedActionMode: 'idle',
  selectedCardId: null,
  selectedInvadeUnit: 'warrior',
  selectedFigureIds: [],
  hoveredCard: null,
  inspectedClanId: null,
  cameraPreset: 'overview',
  activeCombatFocusId: null,
  meshMode: 'glb',
  soundEnabled: true,
  showChronicle: false,
  showRules: false,
  draftPeekBoard: false,
  hotseatAcknowledgedFor: null,

  startNewGame: (configs, seed) => {
    clearAITimer();
    const gs = createInitialGame(configs, seed ?? Date.now() & 0xffffff);
    saveStateToStorage(gs);
    soundHook('horn');
    set({
      game: gs,
      selectedActionMode: 'idle',
      selectedCardId: null,
      selectedFigureIds: [],
      inspectedClanId: null,
      cameraPreset: 'overview',
      activeCombatFocusId: null,
      draftPeekBoard: false,
      hotseatAcknowledgedFor: null,
      showChronicle: false,
      showRules: false,
    });
    get().scheduleAIIfNeeded();
  },

  resumeSavedGame: () => {
    clearAITimer();
    const gs = loadSavedGame();
    if (!gs) return false;
    set({
      game: gs,
      selectedActionMode: 'idle',
      selectedCardId: null,
      selectedFigureIds: [],
      cameraPreset: 'overview',
      draftPeekBoard: false,
      hotseatAcknowledgedFor: null,
    });
    get().scheduleAIIfNeeded();
    return true;
  },

  returnToLobby: () => {
    clearAITimer();
    set({
      game: null,
      selectedActionMode: 'idle',
      selectedCardId: null,
      selectedFigureIds: [],
      hoveredCard: null,
      inspectedClanId: null,
      cameraPreset: 'overview',
    });
  },

  dispatch: (action) => {
    const prev = get().game;
    if (!prev) return;
    const next = applyGameAction(prev, action);
    if (next === prev) return;

    saveStateToStorage(next);

    // Sound triggers
    if (get().soundEnabled) {
      if (action.type === 'DRAFT_PICK' || action.type === 'COMMIT_QUEST' || action.type === 'PLAY_UPGRADE') {
        soundHook('card');
      } else if (action.type === 'INVADE' || action.type === 'MARCH') {
        soundHook('thud');
      } else if (action.type === 'START_PILLAGE') {
        soundHook('horn');
      } else if (next.phase === 'PILLAGE_RESOLVE' && prev.phase !== 'PILLAGE_RESOLVE') {
        soundHook('clash');
      } else if (next.phase === 'RAGNAROK' && prev.phase !== 'RAGNAROK') {
        soundHook('ragnarok');
      } else if (next.phase === 'QUEST_RESOLUTION' && prev.phase !== 'QUEST_RESOLUTION') {
        soundHook('quest');
      } else if (next.phase === 'GAME_OVER' && prev.phase !== 'GAME_OVER') {
        soundHook('victory');
      }
    }

    // Automatic camera hints
    let nextCam = get().cameraPreset;
    let nextFocus = get().activeCombatFocusId;
    if (next.phase === 'PILLAGE_CALL_TO_BATTLE' || next.phase === 'PILLAGE_BATTLE_CARDS' || next.phase === 'PILLAGE_RESOLVE') {
      nextFocus = next.pendingCombat?.provinceId ?? null;
      nextCam = 'battle';
    } else if (next.phase === 'RAGNAROK') {
      nextFocus = next.doomedProvinces[next.age - 1];
      nextCam = 'battle';
    } else if (prev.phase === 'RAGNAROK') {
      nextFocus = null;
      nextCam = 'overview';
    } else if (prev.phase === 'PILLAGE_RESOLVE' && next.phase === 'ACTION') {
      nextFocus = null;
      nextCam = 'overview';
    }

    const shouldResetSelection =
      action.type === 'INVADE' ||
      action.type === 'MARCH' ||
      action.type === 'PLAY_UPGRADE' ||
      action.type === 'COMMIT_QUEST' ||
      action.type === 'START_PILLAGE' ||
      action.type === 'PASS_TURN' ||
      action.type === 'CONFIRM_COMBAT_RESOLUTION';

    set({
      game: next,
      cameraPreset: nextCam,
      activeCombatFocusId: nextFocus,
      hoveredCard: null,
      ...(shouldResetSelection
        ? { selectedActionMode: 'idle', selectedCardId: null, selectedFigureIds: [] }
        : {}),
      ...(action.type === 'DRAFT_PICK' || action.type === 'SELECT_BATTLE_CARD'
        ? { hotseatAcknowledgedFor: null }
        : {}),
    });

    get().scheduleAIIfNeeded();
  },

  setActionMode: (mode, unit, cardId) =>
    set((s) => ({
      selectedActionMode: mode,
      selectedInvadeUnit: unit ?? s.selectedInvadeUnit,
      selectedCardId: cardId !== undefined ? cardId : s.selectedCardId,
      selectedFigureIds: mode === 'march' ? s.selectedFigureIds : [],
    })),

  setSelectedInvadeUnit: (unit) => set({ selectedInvadeUnit: unit, selectedActionMode: 'invade' }),

  toggleFigureSelection: (figureId) =>
    set((s) => {
      const exists = s.selectedFigureIds.includes(figureId);
      const fig = s.game?.figures.find((f) => f.id === figureId);
      if (!fig) return s;
      // Ensure all selected figures share the same location
      const firstFig = s.selectedFigureIds.length
        ? s.game?.figures.find((f) => f.id === s.selectedFigureIds[0])
        : null;
      if (firstFig && firstFig.location !== fig.location) {
        return { selectedFigureIds: [figureId], selectedActionMode: 'march' };
      }
      return {
        selectedFigureIds: exists
          ? s.selectedFigureIds.filter((id) => id !== figureId)
          : [...s.selectedFigureIds, figureId],
        selectedActionMode: 'march',
      };
    }),

  clearSelection: () => set({ selectedActionMode: 'idle', selectedCardId: null, selectedFigureIds: [] }),
  setHoveredCard: (info) => set({ hoveredCard: info }),
  setInspectedClanId: (clanId) => set({ inspectedClanId: clanId, hoveredCard: null }),
  setCameraPreset: (preset) => set({ cameraPreset: preset }),
  setMeshMode: (mode) => set({ meshMode: mode }),
  toggleSound: () => set((s) => ({ soundEnabled: !s.soundEnabled })),
  setShowChronicle: (v) => set({ showChronicle: v, hoveredCard: null }),
  setShowRules: (v) => set({ showRules: v, hoveredCard: null }),
  setDraftPeekBoard: (v) => set({ draftPeekBoard: v, hoveredCard: null }),
  acknowledgeHotseat: (playerId) => set({ hotseatAcknowledgedFor: playerId, hoveredCard: null }),

  scheduleAIIfNeeded: () => {
    clearAITimer();
    const gs = get().game;
    if (!gs || gs.phase === 'GAME_OVER' || gs.phase === 'LOBBY') return;

    if (gs.phase === 'DRAFT') {
      const pendingAI = gs.players.find((p) => p.isAI && !gs.draftSelections[p.id]);
      if (pendingAI) {
        aiTimer = setTimeout(() => {
          const cur = get().game;
          if (!cur || cur.phase !== 'DRAFT' || cur.draftSelections[pendingAI.id]) return;
          const cardId = chooseAIDraftCard(cur, pendingAI.id);
          get().dispatch({ type: 'DRAFT_PICK', playerId: pendingAI.id, cardId });
        }, 180);
      }
      return;
    }

    if (gs.phase === 'ACTION') {
      const active = gs.players[gs.activePlayerIndex];
      if (active.isAI && !active.passed) {
        aiTimer = setTimeout(() => {
          const cur = get().game;
          if (!cur || cur.phase !== 'ACTION') return;
          const actPlayer = cur.players[cur.activePlayerIndex];
          if (!actPlayer.isAI || actPlayer.passed) return;
          get().dispatch(chooseAIAction(cur, actPlayer.id));
        }, 620);
      }
      return;
    }

    if (gs.phase === 'PILLAGE_CALL_TO_BATTLE' && gs.pendingCombat) {
      const expectedId = gs.pendingCombat.callToBattleQueue[gs.pendingCombat.callToBattleIndex];
      const expected = gs.players.find((p) => p.id === expectedId);
      if (expected?.isAI) {
        aiTimer = setTimeout(() => {
          const cur = get().game;
          if (!cur || cur.phase !== 'PILLAGE_CALL_TO_BATTLE') return;
          get().dispatch(chooseAICallToBattle(cur, expected.id));
        }, 520);
      }
      return;
    }

    if (gs.phase === 'PILLAGE_BATTLE_CARDS' && gs.pendingCombat) {
      const pendingAIId = gs.pendingCombat.involvedPlayerIds.find((id) => {
        const p = gs.players.find((pl) => pl.id === id);
        return p?.isAI && gs.pendingCombat!.battleCardSelections[id] === undefined;
      });
      if (pendingAIId) {
        aiTimer = setTimeout(() => {
          const cur = get().game;
          if (!cur || cur.phase !== 'PILLAGE_BATTLE_CARDS' || !cur.pendingCombat) return;
          if (cur.pendingCombat.battleCardSelections[pendingAIId] !== undefined) return;
          const cardId = chooseAIBattleCard(cur, pendingAIId);
          get().dispatch({ type: 'SELECT_BATTLE_CARD', playerId: pendingAIId, cardId });
        }, 380);
      }
    }
  },
}));
