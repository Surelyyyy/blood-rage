import React, { useEffect, useMemo, useState } from 'react';
import * as THREE from 'three';
import { getManifestSync } from '../../assets/assetManifest';
import { createWoodTableTexture, loadSvgCanvasTexture } from '../../assets/svgTextureLoader';
import { CLAN_META, type ClanId, type GameState, type PlayerState } from '../../engine/types';
import { useGameStore } from '../../store/gameStore';

export const SEAT_TRANSFORMS: Record<
  ClanId,
  { pos: [number, number, number]; rotY: number }
> = {
  wolf: { pos: [0, 0.06, 7.2], rotY: 0 },
  bear: { pos: [-7.5, 0.06, 0], rotY: Math.PI / 2 },
  raven: { pos: [0, 0.06, -7.2], rotY: Math.PI },
  serpent: { pos: [7.5, 0.06, 0], rotY: -Math.PI / 2 },
};

const MAT_W = 4.2;
const MAT_D = 2.8;

const ClanMat3D: React.FC<{ player: PlayerState }> = ({ player }) => {
  const [tex, setTex] = useState<THREE.CanvasTexture | null>(null);
  const setInspectedClanId = useGameStore((s) => s.setInspectedClanId);
  const t = SEAT_TRANSFORMS[player.clanId];
  const clan = CLAN_META[player.clanId];

  useEffect(() => {
    const manifest = getManifestSync();
    const url = manifest.board.clanMats[player.clanId] || `/assets/board/clan-mat-${player.clanId}.svg`;
    loadSvgCanvasTexture(url, 1200, 800, `${clan.name} CLAN`, clan.darkColor).then(setTex);
  }, [player.clanId, clan.name, clan.darkColor]);

  // Compute physical peg positions on the 3 stat tracks
  const rageX = -1.19 + (player.rage / 12) * 3.1;
  const axesX = -1.19 + ((player.stats.axes - 3) / 7) * 2.15;
  const hornsX = -1.19 + ((player.stats.horns - 4) / 6) * 1.95;

  return (
    <group
      position={t.pos}
      rotation={[0, t.rotY, 0]}
      onClick={(e) => {
        e.stopPropagation();
        setInspectedClanId(player.clanId);
      }}
      onPointerOver={() => {
        document.body.style.cursor = 'pointer';
      }}
      onPointerOut={() => {
        document.body.style.cursor = 'auto';
      }}
    >
      {/* Mat Thickness */}
      <mesh position={[0, 0.04, 0]} castShadow receiveShadow>
        <boxGeometry args={[MAT_W, 0.08, MAT_D]} />
        <meshStandardMaterial color="#1f1712" roughness={0.85} />
      </mesh>
      {/* Mat Surface Texture */}
      <mesh position={[0, 0.084, 0]} rotation={[-Math.PI / 2, 0, 0]} receiveShadow>
        <planeGeometry args={[MAT_W - 0.08, MAT_D - 0.08]} />
        <meshStandardMaterial
          key={tex ? tex.uuid : 'clan-loading'}
          map={tex ?? undefined}
          color={tex ? '#ffffff' : clan.darkColor}
          roughness={0.68}
        />
      </mesh>
      {/* Active Stat Track Cubes */}
      <mesh position={[rageX, 0.14, -0.58]} castShadow>
        <boxGeometry args={[0.16, 0.12, 0.16]} />
        <meshStandardMaterial color="#e05d44" emissive="#8f2414" emissiveIntensity={0.4} roughness={0.4} />
      </mesh>
      <mesh position={[axesX, 0.14, -0.28]} castShadow>
        <boxGeometry args={[0.16, 0.12, 0.16]} />
        <meshStandardMaterial color="#e2b659" emissive="#7d5916" emissiveIntensity={0.35} roughness={0.35} />
      </mesh>
      <mesh position={[hornsX, 0.14, 0.02]} castShadow>
        <boxGeometry args={[0.16, 0.12, 0.16]} />
        <meshStandardMaterial color="#67b0d6" emissive="#1c5678" emissiveIntensity={0.35} roughness={0.4} />
      </mesh>
      {/* Face-down Quest Slabs */}
      {player.activeQuests.map((q, idx) => (
        <mesh key={q.id} position={[-1.4 + idx * 0.42, 0.11, 0.86]} castShadow>
          <boxGeometry args={[0.34, 0.03, 0.48]} />
          <meshStandardMaterial color="#38472e" roughness={0.75} />
        </mesh>
      ))}
    </group>
  );
};

export const TableEnvironment3D: React.FC<{ game: GameState | null }> = ({ game }) => {
  const woodTex = useMemo(() => createWoodTableTexture(), []);
  const [valhallaTex, setValhallaTex] = useState<THREE.CanvasTexture | null>(null);
  const [ageTex, setAgeTex] = useState<THREE.CanvasTexture | null>(null);

  useEffect(() => {
    const m = getManifestSync();
    loadSvgCanvasTexture(m.board.valhalla, 1024, 640, 'VALHALLA', '#2b1e0e').then(setValhallaTex);
    loadSvgCanvasTexture(m.board.ageTrack, 1024, 640, 'AGES & RAGNAROK', '#291410').then(setAgeTex);
  }, []);

  const ageX = game ? (game.age - 2) * 1.15 : -1.15;

  return (
    <group>
      {/* Mead Hall Lighting */}
      <ambientLight intensity={0.42} color="#f5e1c0" />
      <hemisphereLight args={['#a9c3e0', '#382414', 0.45]} />
      <directionalLight
        position={[9, 16, 11]}
        intensity={1.55}
        color="#ffe8c2"
        castShadow
        shadow-mapSize-width={1024}
        shadow-mapSize-height={1024}
        shadow-camera-left={-12}
        shadow-camera-right={12}
        shadow-camera-top={12}
        shadow-camera-bottom={-12}
        shadow-bias={-0.0004}
      />
      <pointLight position={[-9, 6, -8]} intensity={1.1} distance={24} color="#ff9d52" />
      <pointLight position={[9, 5, 7]} intensity={0.7} distance={20} color="#7eb2de" />

      {/* Great Carved Oak Tabletop */}
      <mesh position={[0, -0.35, 0]} receiveShadow>
        <boxGeometry args={[28, 0.7, 22]} />
        <meshStandardMaterial map={woodTex} roughness={0.78} metalness={0.05} />
      </mesh>
      {/* Forged Bronze Table Edge Trim */}
      <mesh position={[0, 0.02, -10.9]}>
        <boxGeometry args={[28, 0.14, 0.25]} />
        <meshStandardMaterial color="#3c2818" roughness={0.7} />
      </mesh>
      <mesh position={[0, 0.02, 10.9]}>
        <boxGeometry args={[28, 0.14, 0.25]} />
        <meshStandardMaterial color="#3c2818" roughness={0.7} />
      </mesh>
      <mesh position={[-13.9, 0.02, 0]}>
        <boxGeometry args={[0.25, 0.14, 22]} />
        <meshStandardMaterial color="#3c2818" roughness={0.7} />
      </mesh>
      <mesh position={[13.9, 0.02, 0]}>
        <boxGeometry args={[0.25, 0.14, 22]} />
        <meshStandardMaterial color="#3c2818" roughness={0.7} />
      </mesh>

      {/* Physical Valhalla Board (East-North Corner) */}
      <group position={[7.4, 0.06, -6.4]} rotation={[0, -0.32, 0]}>
        <mesh position={[0, 0.05, 0]} castShadow receiveShadow>
          <boxGeometry args={[4.2, 0.1, 2.6]} />
          <meshStandardMaterial color="#2b1e10" roughness={0.8} />
        </mesh>
        <mesh position={[0, 0.105, 0]} rotation={[-Math.PI / 2, 0, 0]} receiveShadow>
          <planeGeometry args={[4.1, 2.5]} />
          <meshStandardMaterial
            key={valhallaTex ? valhallaTex.uuid : 'valhalla-loading'}
            map={valhallaTex ?? undefined}
            color={valhallaTex ? '#ffffff' : '#3a2815'}
            roughness={0.62}
          />
        </mesh>
      </group>

      {/* Physical Age & Ragnarok Board (West-North Corner) */}
      <group position={[-7.4, 0.06, -6.4]} rotation={[0, 0.32, 0]}>
        <mesh position={[0, 0.05, 0]} castShadow receiveShadow>
          <boxGeometry args={[4.2, 0.1, 2.6]} />
          <meshStandardMaterial color="#261510" roughness={0.8} />
        </mesh>
        <mesh position={[0, 0.105, 0]} rotation={[-Math.PI / 2, 0, 0]} receiveShadow>
          <planeGeometry args={[4.1, 2.5]} />
          <meshStandardMaterial
            key={ageTex ? ageTex.uuid : 'age-loading'}
            map={ageTex ?? undefined}
            color={ageTex ? '#ffffff' : '#2e1612'}
            roughness={0.62}
          />
        </mesh>
        {/* Glowing Age Ring Marker */}
        <mesh position={[ageX, 0.13, 0.05]} rotation={[-Math.PI / 2, 0, 0]}>
          <ringGeometry args={[0.38, 0.48, 24]} />
          <meshBasicMaterial color="#ff9d42" side={THREE.DoubleSide} />
        </mesh>
      </group>

      {/* 4 Clan Mats */}
      {game?.players.map((p) => (
        <ClanMat3D key={p.id} player={p} />
      ))}
    </group>
  );
};
