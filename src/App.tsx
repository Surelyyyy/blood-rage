import { useGameStore } from './store/gameStore';
import { TabletopCanvas } from './components/three/TabletopCanvas';

export default function App() {
  const game = useGameStore((s) => s.game);

  return (
    <main className="relative h-full w-full overflow-hidden">
      <TabletopCanvas game={game} />
      <div className="pointer-events-none fixed left-4 top-4 z-10 rounded-xl px-4 py-2 norse-panel-soft">
        <h1 className="font-display text-lg font-bold tracking-wider text-runegold-400">
          Blood &amp; Glory: Ragnarok
        </h1>
      </div>
    </main>
  );
}
