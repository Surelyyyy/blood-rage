import { useEffect } from 'react';
import { playGameSound } from './audio/soundEngine';
import { TabletopCanvas } from './components/three/TabletopCanvas';
import { ActionBar } from './components/ui/ActionBar';
import { CardInspector } from './components/ui/CardInspector';
import { ChronicleDrawer } from './components/ui/ChronicleDrawer';
import { ClanMatModal } from './components/ui/ClanMatModal';
import { CombatModal } from './components/ui/CombatModal';
import { DraftOverlay } from './components/ui/DraftOverlay';
import { HandFan } from './components/ui/HandFan';
import { LobbyModal } from './components/ui/LobbyModal';
import { PhaseTransitionModal } from './components/ui/PhaseTransitionModal';
import { RulesModal } from './components/ui/RulesModal';
import { TopBar } from './components/ui/TopBar';
import { VictoryModal } from './components/ui/VictoryModal';
import { registerSoundHook, useGameStore } from './store/gameStore';

export default function App() {
  const game = useGameStore((s) => s.game);

  useEffect(() => {
    registerSoundHook(playGameSound);
  }, []);

  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.target instanceof HTMLInputElement || e.target instanceof HTMLTextAreaElement) return;
      const store = useGameStore.getState();
      if (!store.game) return;

      if (e.key === 'r' || e.key === 'R') {
        store.setCameraPreset('overview');
      } else if (e.key === 'm' || e.key === 'M') {
        const active = store.game.players[store.game.activePlayerIndex];
        store.setInspectedClanId(store.inspectedClanId ? null : active.clanId);
      } else if (e.key === 'l' || e.key === 'L') {
        store.setShowChronicle(!store.showChronicle);
      } else if (e.key === 'Escape') {
        if (store.inspectedClanId) store.setInspectedClanId(null);
        else if (store.showRules) store.setShowRules(false);
        else if (store.showChronicle) store.setShowChronicle(false);
        else store.clearSelection();
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, []);

  return (
    <main className="relative h-full w-full overflow-hidden">
      {/* Live 3D Norse Tabletop Scene */}
      <TabletopCanvas game={game} />

      {/* Top HUD */}
      <TopBar />

      {/* Bottom Active Player Action Bar + Hand Fan */}
      {game && game.phase === 'ACTION' && (
        <div className="pointer-events-none fixed bottom-0 left-0 right-0 z-20 flex flex-col items-center px-2">
          <ActionBar />
          <HandFan />
        </div>
      )}

      {/* Phase Overlays & Modals */}
      <LobbyModal />
      <DraftOverlay />
      <CombatModal />
      <PhaseTransitionModal />
      <VictoryModal />
      <ClanMatModal />
      <ChronicleDrawer />
      <RulesModal />

      {/* Global Hover-to-Zoom Card Magnifier */}
      <CardInspector />
    </main>
  );
}
