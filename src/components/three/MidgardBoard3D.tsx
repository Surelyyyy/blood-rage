import React, { useEffect, useMemo, useRef, useState } from 'react';
import { useFrame } from '@react-three/fiber';
import * as THREE from 'three';
import { getManifestSync } from '../../assets/assetManifest';
import { loadSvgCanvasTexture } from '../../assets/svgTextureLoader';
import {
  ALL_FJORD_IDS,
  ALL_PROVINCE_IDS,
  FJORD_DEFS,
  MIDGARD_SIZE,
  PROVINCE_DEFS,
} from '../../engine/boardData';
import {
  getValidInvadeTargets,
  getValidMarchTargets,
  getValidPillageTargets,
} from '../../engine/gameEngine';
import type { GameState, LocationId, ProvinceId } from '../../engine/types';
import { useGameStore } from '../../store/gameStore';

const BOARD_TOP_Y = 0.26;

const YggdrasilTree: React.FC = () => {
  return (
    <group position={[0, BOARD_TOP_Y, 0]}>
      {/* Golden-rooted stone dais */}
      <mesh position={[0, 0.04, 0]} receiveShadow>
        <cylinderGeometry args={[0.56, 0.64, 0.08, 12]} />
        <meshStandardMaterial color="#3c3428" roughness={0.85} />
      </mesh>
      {/* Twisted Trunk */}
      <mesh position={[0, 0.56, 0]} castShadow>
        <cylinderGeometry args={[0.14, 0.28, 1.05, 8]} />
        <meshStandardMaterial color="#593e25" roughness={0.92} />
      </mesh>
      {/* Roots */}
      {[0, 1, 2, 3, 4, 5].map((i) => {
        const a = (i / 6) * Math.PI * 2;
        return (
          <mesh
            key={i}
            position={[Math.cos(a) * 0.28, 0.12, Math.sin(a) * 0.28]}
            rotation={[Math.sin(a) * 0.45, -a, -Math.cos(a) * 0.45]}
            castShadow
          >
            <cylinderGeometry args={[0.045, 0.09, 0.36, 6]} />
            <meshStandardMaterial color="#6b4a2b" roughness={0.88} />
          </mesh>
        );
      })}
      {/* Canopy Clusters */}
      <mesh position={[0, 1.18, 0]} castShadow>
        <dodecahedronGeometry args={[0.52, 1]} />
        <meshStandardMaterial color="#2f5936" roughness={0.78} />
      </mesh>
      <mesh position={[0.32, 1.06, 0.2]} castShadow>
        <dodecahedronGeometry args={[0.34, 0]} />
        <meshStandardMaterial color="#3b6b3e" roughness={0.78} />
      </mesh>
      <mesh position={[-0.3, 1.08, -0.22]} castShadow>
        <dodecahedronGeometry args={[0.32, 0]} />
        <meshStandardMaterial color="#274b2d" roughness={0.78} />
      </mesh>
      {/* Golden runic aura crystal */}
      <mesh position={[0, 1.72, 0]}>
        <octahedronGeometry args={[0.12, 0]} />
        <meshStandardMaterial color="#f0ce7c" emissive="#d99d26" emissiveIntensity={0.9} metalness={0.6} roughness={0.2} />
      </mesh>
    </group>
  );
};

const DoomBrazier: React.FC<{ x: number; z: number }> = ({ x, z }) => {
  const flameRef = useRef<THREE.Mesh>(null);
  const lightRef = useRef<THREE.PointLight>(null);

  useFrame(({ clock }) => {
    const t = clock.getElapsedTime();
    if (flameRef.current) {
      const s = 0.88 + Math.sin(t * 7.2) * 0.14 + Math.cos(t * 11.4) * 0.07;
      flameRef.current.scale.set(1, s, 1);
      flameRef.current.rotation.y = t * 1.4;
    }
    if (lightRef.current) {
      lightRef.current.intensity = 2.0 + Math.sin(t * 8.1) * 0.45;
    }
  });

  return (
    <group position={[x, BOARD_TOP_Y + 0.02, z]}>
      <mesh position={[0, 0.16, 0]} castShadow>
        <cylinderGeometry args={[0.16, 0.11, 0.32, 8]} />
        <meshStandardMaterial color="#2e2926" metalness={0.75} roughness={0.4} />
      </mesh>
      <mesh ref={flameRef} position={[0, 0.42, 0]}>
        <coneGeometry args={[0.15, 0.38, 7]} />
        <meshBasicMaterial color="#ff6e24" />
      </mesh>
      <pointLight ref={lightRef} position={[0, 0.65, 0]} color="#ff6e24" distance={3.5} intensity={2.0} />
    </group>
  );
};

const TargetPulseRing: React.FC<{
  x: number;
  z: number;
  radius: number;
  color: string;
  hovered: boolean;
}> = ({ x, z, radius, color, hovered }) => {
  const ref = useRef<THREE.Mesh>(null);
  useFrame(({ clock }) => {
    if (!ref.current) return;
    const t = clock.getElapsedTime();
    const s = 1 + Math.sin(t * 4.5) * 0.05;
    ref.current.scale.setScalar(hovered ? s * 1.07 : s);
  });
  return (
    <mesh ref={ref} position={[x, BOARD_TOP_Y + 0.03, z]} rotation={[-Math.PI / 2, 0, 0]}>
      <ringGeometry args={[radius * 0.84, radius, 32]} />
      <meshBasicMaterial color={color} transparent opacity={hovered ? 0.92 : 0.65} side={THREE.DoubleSide} />
    </mesh>
  );
};

export const MidgardBoard3D: React.FC<{ game: GameState | null }> = ({ game }) => {
  const [mapTex, setMapTex] = useState<THREE.CanvasTexture | null>(null);
  const [hoveredLoc, setHoveredLoc] = useState<LocationId | null>(null);

  const selectedActionMode = useGameStore((s) => s.selectedActionMode);
  const selectedInvadeUnit = useGameStore((s) => s.selectedInvadeUnit);
  const selectedCardId = useGameStore((s) => s.selectedCardId);
  const selectedFigureIds = useGameStore((s) => s.selectedFigureIds);
  const dispatch = useGameStore((s) => s.dispatch);

  useEffect(() => {
    const manifest = getManifestSync();
    loadSvgCanvasTexture(manifest.board.midgard, 2048, 2048, 'MIDGARD', '#132535').then(setMapTex);
  }, []);

  const activePlayer = game && game.phase === 'ACTION' ? game.players[game.activePlayerIndex] : null;
  const activeIsHuman = Boolean(activePlayer && !activePlayer.isAI);

  const highlightedTargets = useMemo(() => {
    const map = new Map<LocationId, string>();
    if (!game || !activePlayer || !activeIsHuman) return map;

    if (selectedActionMode === 'invade') {
      for (const loc of getValidInvadeTargets(game, activePlayer.id, selectedInvadeUnit)) {
        map.set(loc, '#5fd48e');
      }
    } else if (selectedActionMode === 'summon_monster' && selectedCardId) {
      const card = activePlayer.hand.find((c) => c.id === selectedCardId);
      if (card?.monsterUnitType) {
        for (const loc of getValidInvadeTargets(game, activePlayer.id, card.monsterUnitType, { ignoreCost: true })) {
          map.set(loc, '#f0ce7c');
        }
      }
    } else if (selectedActionMode === 'march' && selectedFigureIds.length > 0) {
      for (const loc of getValidMarchTargets(game, activePlayer.id, selectedFigureIds)) {
        map.set(loc, '#64b8f0');
      }
    } else if (selectedActionMode === 'pillage') {
      for (const pid of getValidPillageTargets(game, activePlayer.id)) {
        map.set(pid, '#f06148');
      }
    }
    return map;
  }, [game, activePlayer, activeIsHuman, selectedActionMode, selectedInvadeUnit, selectedCardId, selectedFigureIds]);

  const handleLocationClick = (locId: LocationId) => {
    if (!game || !activePlayer || !activeIsHuman) return;
    if (!highlightedTargets.has(locId)) return;

    if (selectedActionMode === 'invade') {
      dispatch({ type: 'INVADE', playerId: activePlayer.id, unitType: selectedInvadeUnit, targetId: locId });
    } else if (selectedActionMode === 'summon_monster' && selectedCardId) {
      dispatch({
        type: 'PLAY_UPGRADE',
        playerId: activePlayer.id,
        cardId: selectedCardId,
        targetLocationId: locId,
      });
    } else if (selectedActionMode === 'march' && selectedFigureIds.length > 0) {
      dispatch({ type: 'MARCH', playerId: activePlayer.id, figureIds: selectedFigureIds, targetId: locId });
    } else if (selectedActionMode === 'pillage') {
      dispatch({ type: 'START_PILLAGE', playerId: activePlayer.id, provinceId: locId as ProvinceId });
    }
  };

  const currentDoomId = game ? game.doomedProvinces[game.age - 1] : null;

  return (
    <group>
      {/* Heavy Wooden Frame Base */}
      <mesh position={[0, BOARD_TOP_Y / 2, 0]} receiveShadow castShadow>
        <boxGeometry args={[MIDGARD_SIZE + 0.36, BOARD_TOP_Y, MIDGARD_SIZE + 0.36]} />
        <meshStandardMaterial color="#3d291a" roughness={0.78} metalness={0.08} />
      </mesh>
      {/* Brass Corner Reinforcements */}
      {[[-1, -1], [1, -1], [1, 1], [-1, 1]].map(([sx, sz], i) => (
        <mesh key={i} position={[sx * (MIDGARD_SIZE / 2 + 0.14), BOARD_TOP_Y / 2 + 0.02, sz * (MIDGARD_SIZE / 2 + 0.14)]}>
          <boxGeometry args={[0.38, BOARD_TOP_Y + 0.04, 0.38]} />
          <meshStandardMaterial color="#b88946" metalness={0.78} roughness={0.32} />
        </mesh>
      ))}
      {/* Map Top Surface */}
      <mesh position={[0, BOARD_TOP_Y + 0.004, 0]} rotation={[-Math.PI / 2, 0, 0]} receiveShadow>
        <planeGeometry args={[MIDGARD_SIZE, MIDGARD_SIZE]} />
        <meshStandardMaterial
          key={mapTex ? mapTex.uuid : 'map-loading'}
          map={mapTex ?? undefined}
          color={mapTex ? '#ffffff' : '#1b3142'}
          roughness={0.72}
          metalness={0.06}
        />
      </mesh>

      {/* Center World Tree */}
      <YggdrasilTree />

      {/* Province Markers, Pillage Tokens, Doom & Ruins */}
      {ALL_PROVINCE_IDS.map((pid) => {
        const def = PROVINCE_DEFS[pid];
        const ps = game?.provinces[pid];
        const isDestroyed = Boolean(ps?.destroyed);
        const isPillaged = Boolean(ps?.pillaged);
        const isDoomed = currentDoomId === pid && !isDestroyed;
        const highlight = highlightedTargets.get(pid);
        const rewardColor =
          def.reward.kind === 'rage'
            ? '#e05d44'
            : def.reward.kind === 'axes'
            ? '#e2b659'
            : def.reward.kind === 'horns'
            ? '#64b8f0'
            : def.reward.kind === 'all_stats'
            ? '#ffe07d'
            : '#c7a4e8';

        // Offset pillage token cleanly outside miniature ring center
        const angle = Math.atan2(def.z, def.x);
        const tokX = pid === 'yggdrasil' ? 0.92 : def.x + Math.cos(angle) * 0.72;
        const tokZ = pid === 'yggdrasil' ? 0.88 : def.z + Math.sin(angle) * 0.72;

        return (
          <group key={pid}>
            {/* Invisible Hit Cylinder */}
            <mesh
              position={[def.x, BOARD_TOP_Y + 0.04, def.z]}
              onPointerOver={(e) => {
                e.stopPropagation();
                setHoveredLoc(pid);
                if (highlight) document.body.style.cursor = 'pointer';
              }}
              onPointerOut={() => {
                setHoveredLoc((cur) => (cur === pid ? null : cur));
                document.body.style.cursor = 'auto';
              }}
              onClick={(e) => {
                e.stopPropagation();
                handleLocationClick(pid);
              }}
            >
              <cylinderGeometry args={[def.radius, def.radius, 0.14, 24]} />
              <meshBasicMaterial transparent opacity={0} />
            </mesh>

            {/* Valid Action Highlight Ring */}
            {highlight && (
              <TargetPulseRing
                x={def.x}
                z={def.z}
                radius={def.radius * 0.96}
                color={highlight}
                hovered={hoveredLoc === pid}
              />
            )}

            {/* Pillage Token Disc */}
            {!isDestroyed && (
              <group position={[tokX, BOARD_TOP_Y + 0.04, tokZ]}>
                <mesh castShadow receiveShadow>
                  <cylinderGeometry args={[0.17, 0.19, 0.06, 16]} />
                  <meshStandardMaterial
                    color={isPillaged ? '#2b2420' : rewardColor}
                    metalness={isPillaged ? 0.15 : 0.72}
                    roughness={isPillaged ? 0.92 : 0.28}
                  />
                </mesh>
              </group>
            )}

            {/* Doom Brazier */}
            {isDoomed && <DoomBrazier x={def.x - Math.cos(angle) * 0.65} z={def.z - Math.sin(angle) * 0.65} />}

            {/* Destroyed Obsidian Crater */}
            {isDestroyed && (
              <group position={[def.x, BOARD_TOP_Y + 0.015, def.z]}>
                <mesh rotation={[-Math.PI / 2, 0, 0]}>
                  <circleGeometry args={[def.radius * 0.88, 16]} />
                  <meshStandardMaterial color="#181210" roughness={0.95} />
                </mesh>
                <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, 0.01, 0]}>
                  <ringGeometry args={[def.radius * 0.25, def.radius * 0.34, 8]} />
                  <meshBasicMaterial color="#c9401a" transparent opacity={0.78} />
                </mesh>
              </group>
            )}
          </group>
        );
      })}

      {/* Coastal Fjord Hit Zones & Highlights */}
      {ALL_FJORD_IDS.map((fid) => {
        const def = FJORD_DEFS[fid];
        const highlight = highlightedTargets.get(fid);
        return (
          <group key={fid}>
            <mesh
              position={[def.x, BOARD_TOP_Y + 0.04, def.z]}
              onPointerOver={(e) => {
                e.stopPropagation();
                setHoveredLoc(fid);
                if (highlight) document.body.style.cursor = 'pointer';
              }}
              onPointerOut={() => {
                setHoveredLoc((cur) => (cur === fid ? null : cur));
                document.body.style.cursor = 'auto';
              }}
              onClick={(e) => {
                e.stopPropagation();
                handleLocationClick(fid);
              }}
            >
              <cylinderGeometry args={[0.78, 0.78, 0.14, 18]} />
              <meshBasicMaterial transparent opacity={0} />
            </mesh>
            {highlight && (
              <TargetPulseRing
                x={def.x}
                z={def.z}
                radius={0.72}
                color={highlight}
                hovered={hoveredLoc === fid}
              />
            )}
          </group>
        );
      })}
    </group>
  );
};
