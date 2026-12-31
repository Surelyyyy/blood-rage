import React, { useEffect, useMemo, useRef, useState } from 'react';
import { useFrame } from '@react-three/fiber';
import * as THREE from 'three';
import { getManifestSync } from '../../assets/assetManifest';
import { loadMidgardBoardTexture } from '../../assets/svgTextureLoader';
import {
  ALL_FJORD_IDS,
  ALL_PROVINCE_IDS,
  FJORD_DEFS,
  MIDGARD_SIZE,
  PROVINCE_DEFS,
  getGloryTrackPosition,
} from '../../engine/boardData';
import {
  getValidInvadeTargets,
  getValidMarchTargets,
  getValidPillageTargets,
} from '../../engine/gameEngine';
import { CLAN_META, type GameState, type LocationId, type ProvinceId } from '../../engine/types';
import { useGameStore } from '../../store/gameStore';

const BOARD_TOP_Y = 0.26;

const YggdrasilRunicCrest: React.FC = () => {
  const crystalRef = useRef<THREE.Mesh>(null);
  useFrame(({ clock }) => {
    if (!crystalRef.current) return;
    const t = clock.getElapsedTime();
    crystalRef.current.rotation.y = t * 0.9;
    crystalRef.current.position.y = 0.72 + Math.sin(t * 2.1) * 0.06;
  });

  return (
    <group position={[-0.07, BOARD_TOP_Y, 0.03]}>
      {/* Low-profile golden World-Tree boundary ring so painted artwork stays crisp */}
      <mesh position={[0, 0.014, 0]} rotation={[-Math.PI / 2, 0, 0]}>
        <ringGeometry args={[1.18, 1.25, 48]} />
        <meshStandardMaterial color="#e2b659" emissive="#805b16" emissiveIntensity={0.35} metalness={0.8} roughness={0.3} />
      </mesh>
      {/* Floating golden rune crystal */}
      <mesh ref={crystalRef} position={[0, 0.72, 0]}>
        <octahedronGeometry args={[0.14, 0]} />
        <meshStandardMaterial
          color="#ffe085"
          emissive="#d99d26"
          emissiveIntensity={0.85}
          metalness={0.75}
          roughness={0.2}
          transparent
          opacity={0.92}
        />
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
      lightRef.current.intensity = 1.9 + Math.sin(t * 8.1) * 0.45;
    }
  });

  return (
    <group position={[x, BOARD_TOP_Y + 0.04, z]}>
      <mesh position={[0, 0.12, 0]} castShadow>
        <cylinderGeometry args={[0.16, 0.12, 0.24, 8]} />
        <meshStandardMaterial color="#2e2926" metalness={0.75} roughness={0.4} />
      </mesh>
      <mesh ref={flameRef} position={[0, 0.36, 0]}>
        <coneGeometry args={[0.14, 0.34, 7]} />
        <meshBasicMaterial color="#ff6e24" />
      </mesh>
      <pointLight ref={lightRef} position={[0, 0.56, 0]} color="#ff6e24" distance={3.2} intensity={1.9} />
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
    const s = 1 + Math.sin(t * 4.5) * 0.045;
    ref.current.scale.setScalar(hovered ? s * 1.07 : s);
  });
  return (
    <mesh ref={ref} position={[x, BOARD_TOP_Y + 0.032, z]} rotation={[-Math.PI / 2, 0, 0]}>
      <ringGeometry args={[radius * 0.85, radius, 32]} />
      <meshBasicMaterial color={color} transparent opacity={hovered ? 0.94 : 0.68} side={THREE.DoubleSide} />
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
    loadMidgardBoardTexture(manifest.board.midgardTiles, manifest.board.midgard).then(setMapTex);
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

  // Stack Glory discs cleanly if multiple clans share the same Glory step
  const gloryMarkers = useMemo(() => {
    if (!game) return [];
    const counts = new Map<number, number>();
    return game.players.map((p) => {
      const slot = ((Math.max(0, Math.floor(p.glory)) % 100) + 100) % 100;
      const stackIdx = counts.get(slot) ?? 0;
      counts.set(slot, stackIdx + 1);
      return {
        playerId: p.id,
        clanId: p.clanId,
        pos: getGloryTrackPosition(p.glory, stackIdx),
      };
    });
  }, [game]);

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
      {/* Physical Blood Rage Map Top Surface */}
      <mesh position={[0, BOARD_TOP_Y + 0.004, 0]} rotation={[-Math.PI / 2, 0, 0]} receiveShadow>
        <planeGeometry args={[MIDGARD_SIZE, MIDGARD_SIZE]} />
        <meshStandardMaterial
          key={mapTex ? mapTex.uuid : 'map-loading'}
          map={mapTex ?? undefined}
          color={mapTex ? '#ffffff' : '#1b3142'}
          roughness={0.76}
          metalness={0.04}
        />
      </mesh>

      {/* Low-profile Yggdrasil Runic Crest (does not obscure printed map art) */}
      <YggdrasilRunicCrest />

      {/* Perimeter 0..99 Glory Track Clan Marker Discs */}
      {gloryMarkers.map((gm) => (
        <group key={gm.playerId} position={gm.pos}>
          <mesh castShadow receiveShadow>
            <cylinderGeometry args={[0.16, 0.17, 0.06, 18]} />
            <meshStandardMaterial
              color={CLAN_META[gm.clanId].color}
              roughness={0.35}
              metalness={0.28}
            />
          </mesh>
          <mesh position={[0, 0.032, 0]} rotation={[-Math.PI / 2, 0, 0]}>
            <ringGeometry args={[0.11, 0.15, 18]} />
            <meshStandardMaterial color="#e2b659" metalness={0.8} roughness={0.25} />
          </mesh>
        </group>
      ))}

      {/* Province Markers, Square Pillage Tokens, Doom & Ruins */}
      {ALL_PROVINCE_IDS.map((pid) => {
        const def = PROVINCE_DEFS[pid];
        const ps = game?.provinces[pid];
        const isDestroyed = Boolean(ps?.destroyed);
        const isPillaged = Boolean(ps?.pillaged);
        const isDoomed = currentDoomId === pid && !isDestroyed;
        const highlight = highlightedTargets.get(pid);
        const [tokX, tokZ] = def.pillageTokenPos;

        const rewardColor =
          def.reward.kind === 'rage'
            ? '#c93828'
            : def.reward.kind === 'axes'
            ? '#2d6fa8'
            : def.reward.kind === 'horns'
            ? '#5e6d75'
            : def.reward.kind === 'all_stats'
            ? '#708c3b'
            : '#e8dcc0';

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

            {/* Authentic Square Pillage Token Socket Tile */}
            {!isDestroyed && (
              <group position={[tokX, BOARD_TOP_Y + 0.032, tokZ]}>
                <mesh castShadow receiveShadow>
                  <boxGeometry args={[0.42, 0.052, 0.42]} />
                  <meshStandardMaterial
                    color={isPillaged ? '#241f1c' : rewardColor}
                    metalness={isPillaged ? 0.18 : 0.42}
                    roughness={isPillaged ? 0.92 : 0.38}
                  />
                </mesh>
                {/* Raised Inner Emblem Dot / Ring */}
                <mesh position={[0, 0.03, 0]} rotation={[-Math.PI / 2, 0, 0]}>
                  <ringGeometry args={[0.09, 0.14, 16]} />
                  <meshStandardMaterial
                    color={isPillaged ? '#4a3d35' : '#f0ce7c'}
                    metalness={0.75}
                    roughness={0.28}
                  />
                </mesh>
              </group>
            )}

            {/* Doom Brazier right above the doomed province's pillage slot */}
            {isDoomed && <DoomBrazier x={tokX} z={tokZ} />}

            {/* Destroyed Obsidian Ragnarok Crater */}
            {isDestroyed && (
              <group position={[tokX, BOARD_TOP_Y + 0.025, tokZ]}>
                <mesh castShadow receiveShadow>
                  <cylinderGeometry args={[0.56, 0.62, 0.05, 24]} />
                  <meshStandardMaterial color="#1f1410" roughness={0.94} />
                </mesh>
                <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, 0.028, 0]}>
                  <circleGeometry args={[0.44, 24]} />
                  <meshBasicMaterial color="#c94318" transparent opacity={0.86} />
                </mesh>
                <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, 0.03, 0]}>
                  <ringGeometry args={[0.36, 0.50, 24]} />
                  <meshStandardMaterial color="#3b1b12" roughness={0.85} />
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
