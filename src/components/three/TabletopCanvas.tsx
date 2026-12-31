import React, { useEffect, useMemo } from 'react';
import { Canvas, type ThreeEvent } from '@react-three/fiber';
import * as THREE from 'three';
import { loadAssetManifest } from '../../assets/assetManifest';
import { PROVINCE_DEFS, getLocationCoords, isFjordId, isProvinceId } from '../../engine/boardData';
import type { FigureInstance, GameState } from '../../engine/types';
import { useGameStore } from '../../store/gameStore';
import { CameraRig } from './CameraRig';
import { MidgardBoard3D } from './MidgardBoard3D';
import { Miniature3D } from './Miniature3D';
import { SEAT_TRANSFORMS, TableEnvironment3D } from './TableEnvironment3D';

function computeFigureTargetPos(
  fig: FigureInstance,
  siblingIndex: number,
  siblingCount: number
): [number, number, number] {
  if (fig.location === 'reserve') {
    const seat = SEAT_TRANSFORMS[fig.clanId];
    const localX = -1.6 + (siblingIndex % 6) * 0.52;
    const localZ = 2.0 + Math.floor(siblingIndex / 6) * 0.52;
    const cos = Math.cos(seat.rotY);
    const sin = Math.sin(seat.rotY);
    return [
      seat.pos[0] + localX * cos + localZ * sin,
      0.06,
      seat.pos[2] - localX * sin + localZ * cos,
    ];
  }

  if (fig.location === 'valhalla') {
    const col = siblingIndex % 6;
    const row = Math.floor(siblingIndex / 6);
    const lx = -1.35 + col * 0.54;
    const lz = -0.35 + row * 0.56;
    const rot = -0.32;
    const cos = Math.cos(rot);
    const sin = Math.sin(rot);
    return [7.4 + lx * cos + lz * sin, 0.16, -6.4 - lx * sin + lz * cos];
  }

  if (isProvinceId(fig.location)) {
    const slots = PROVINCE_DEFS[fig.location].villageSlots;
    if (siblingIndex < slots.length) {
      return [slots[siblingIndex][0], 0.27, slots[siblingIndex][1]];
    }
  }

  const base = getLocationCoords(fig.location);
  const spread = isFjordId(fig.location) ? 0.34 : fig.location === 'yggdrasil' ? 0.88 : 0.42;
  if (siblingCount <= 1) return [base.x, 0.27, base.z];
  const angle = (siblingIndex / siblingCount) * Math.PI * 2;
  return [base.x + Math.cos(angle) * spread, 0.27, base.z + Math.sin(angle) * spread];
}

export const TabletopCanvas: React.FC<{ game: GameState | null }> = ({ game }) => {
  const meshMode = useGameStore((s) => s.meshMode);
  const selectedActionMode = useGameStore((s) => s.selectedActionMode);
  const selectedFigureIds = useGameStore((s) => s.selectedFigureIds);
  const toggleFigureSelection = useGameStore((s) => s.toggleFigureSelection);
  const setActionMode = useGameStore((s) => s.setActionMode);

  useEffect(() => {
    loadAssetManifest();
  }, []);

  const placedFigures = useMemo(() => {
    if (!game) return [];
    const grouped = new Map<string, FigureInstance[]>();
    for (const f of game.figures) {
      const key = f.location === 'reserve' ? `reserve-${f.clanId}` : f.location;
      const arr = grouped.get(key) ?? [];
      arr.push(f);
      grouped.set(key, arr);
    }
    const out: Array<{ fig: FigureInstance; pos: [number, number, number]; scale: number }> = [];
    for (const [key, list] of grouped.entries()) {
      const isReserve = key.startsWith('reserve-');
      list.forEach((fig, idx) => {
        out.push({
          fig,
          pos: computeFigureTargetPos(fig, idx, list.length),
          scale: isReserve ? 0.72 : 0.92,
        });
      });
    }
    return out;
  }, [game]);

  const activePlayer = game && game.phase === 'ACTION' ? game.players[game.activePlayerIndex] : null;

  const handleFigureClick = (_e: ThreeEvent<MouseEvent>, fig: FigureInstance) => {
    if (!game || !activePlayer || activePlayer.isAI) return;
    if (fig.location === 'reserve' || fig.location === 'valhalla') return;
    if (fig.ownerId === activePlayer.id) {
      if (selectedActionMode === 'pillage' && fig.location !== 'fjord_nw' && fig.location !== 'fjord_ne' && fig.location !== 'fjord_se' && fig.location !== 'fjord_sw') {
        useGameStore.getState().dispatch({
          type: 'START_PILLAGE',
          playerId: activePlayer.id,
          provinceId: fig.location,
        });
      } else {
        setActionMode('march');
        toggleFigureSelection(fig.id);
      }
    }
  };

  return (
    <div className="fixed inset-0 h-full w-full">
      <Canvas
        shadows
        dpr={[1, 1.5]}
        camera={{ position: [0, 12.2, 11.4], fov: 42, near: 0.2, far: 90 }}
        gl={{
          antialias: true,
          toneMapping: THREE.ACESFilmicToneMapping,
          toneMappingExposure: 1.08,
        }}
      >
        <color attach="background" args={['#100b08']} />
        <fog attach="fog" args={['#100b08', 24, 48]} />
        <TableEnvironment3D game={game} />
        <MidgardBoard3D game={game} />
        {placedFigures.map(({ fig, pos, scale }) => (
          <Miniature3D
            key={fig.id}
            figure={fig}
            targetPos={pos}
            meshMode={meshMode}
            selected={selectedFigureIds.includes(fig.id)}
            onClick={handleFigureClick}
            scale={scale}
          />
        ))}
        <CameraRig game={game} />
      </Canvas>
    </div>
  );
};
