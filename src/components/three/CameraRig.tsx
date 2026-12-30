import React, { useEffect, useRef } from 'react';
import { useFrame, useThree } from '@react-three/fiber';
import { OrbitControls } from '@react-three/drei';
import type { OrbitControls as OrbitControlsImpl } from 'three-stdlib';
import * as THREE from 'three';
import { getLocationCoords } from '../../engine/boardData';
import type { GameState } from '../../engine/types';
import { useGameStore } from '../../store/gameStore';
import { SEAT_TRANSFORMS } from './TableEnvironment3D';

export const CameraRig: React.FC<{ game: GameState | null }> = ({ game }) => {
  const controlsRef = useRef<OrbitControlsImpl>(null);
  const { camera } = useThree();
  const cameraPreset = useGameStore((s) => s.cameraPreset);
  const activeCombatFocusId = useGameStore((s) => s.activeCombatFocusId);

  const desiredPos = useRef(new THREE.Vector3(0, 12.2, 11.4));
  const desiredTarget = useRef(new THREE.Vector3(0, 0.25, 0.3));
  const isTransitioning = useRef(false);

  useEffect(() => {
    if (cameraPreset === 'overview') {
      desiredPos.current.set(0, 12.2, 11.4);
      desiredTarget.current.set(0, 0.25, 0.3);
    } else if (cameraPreset === 'clan_mat') {
      const p = game?.players[game.activePlayerIndex] ?? game?.players[0];
      const seat = p ? SEAT_TRANSFORMS[p.clanId] : SEAT_TRANSFORMS.wolf;
      const offsetX = seat.pos[0] * 1.48;
      const offsetZ = seat.pos[2] * 1.48 + (seat.pos[0] === 0 && seat.pos[2] === 0 ? 4 : 0);
      desiredPos.current.set(offsetX, 4.9, offsetZ === 0 ? 0.5 : offsetZ);
      desiredTarget.current.set(seat.pos[0], 0.2, seat.pos[2]);
    } else if (cameraPreset === 'battle') {
      const focusId = activeCombatFocusId ?? (game ? game.doomedProvinces[game.age - 1] : 'yggdrasil');
      const coords = getLocationCoords(focusId);
      desiredPos.current.set(coords.x + 1.8, 5.4, coords.z + 4.4);
      desiredTarget.current.set(coords.x, 0.35, coords.z);
    } else if (cameraPreset === 'valhalla') {
      desiredPos.current.set(5.2, 5.6, -2.2);
      desiredTarget.current.set(7.2, 0.2, -6.2);
    }
    isTransitioning.current = true;
  }, [cameraPreset, activeCombatFocusId, game?.activePlayerIndex, game?.age]);

  useFrame((_, rawDelta) => {
    if (!isTransitioning.current || !controlsRef.current) return;
    const alpha = 1 - Math.exp(-Math.min(rawDelta, 0.05) * 5.2);
    camera.position.lerp(desiredPos.current, alpha);
    controlsRef.current.target.lerp(desiredTarget.current, alpha);
    controlsRef.current.update();

    if (
      camera.position.distanceTo(desiredPos.current) < 0.06 &&
      controlsRef.current.target.distanceTo(desiredTarget.current) < 0.06
    ) {
      isTransitioning.current = false;
    }
  });

  return (
    <OrbitControls
      ref={controlsRef}
      makeDefault
      enableDamping
      dampingFactor={0.08}
      minDistance={3.6}
      maxDistance={26}
      maxPolarAngle={Math.PI / 2.18}
      onStart={() => {
        isTransitioning.current = false;
      }}
    />
  );
};
