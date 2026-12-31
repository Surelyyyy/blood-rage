import React, { Suspense, useMemo, useRef } from 'react';
import { useFrame, ThreeEvent } from '@react-three/fiber';
import { useGLTF } from '@react-three/drei';
import * as THREE from 'three';
import { clone as cloneSkinned } from 'three/examples/jsm/utils/SkeletonUtils.js';
import { resolveModelAsset } from '../../assets/assetManifest';
import { CLAN_META, type FigureInstance } from '../../engine/types';
import { ModelErrorBoundary } from './ModelErrorBoundary';
import { ProceduralMiniature } from './ProceduralMiniatures';

interface GlbModelInnerProps {
  url: string;
  targetHeight: number;
  rotationY: number;
  castShadow?: boolean;
}

const GlbModelInner: React.FC<GlbModelInnerProps> = ({
  url,
  targetHeight,
  rotationY,
  castShadow = true,
}) => {
  const gltf = useGLTF(url);

  const normalized = useMemo(() => {
    const cloned = cloneSkinned(gltf.scene);
    cloned.traverse((obj) => {
      if ((obj as THREE.Mesh).isMesh) {
        const mesh = obj as THREE.Mesh;
        mesh.castShadow = castShadow;
        mesh.receiveShadow = false;
      }
    });

    const box = new THREE.Box3().setFromObject(cloned);
    const size = new THREE.Vector3();
    const center = new THREE.Vector3();
    box.getSize(size);
    box.getCenter(center);

    const maxAxis = Math.max(size.y, 0.001);
    const scale = targetHeight / maxAxis;
    cloned.scale.setScalar(scale);

    // Recompute bounds after scaling so model sits flush at y = 0 centered at (0, 0)
    cloned.updateMatrixWorld(true);
    const scaledBox = new THREE.Box3().setFromObject(cloned);
    const scaledCenter = new THREE.Vector3();
    scaledBox.getCenter(scaledCenter);
    cloned.position.x -= scaledCenter.x;
    cloned.position.z -= scaledCenter.z;
    cloned.position.y -= scaledBox.min.y;

    return cloned;
  }, [gltf.scene, targetHeight, castShadow]);

  return (
    <group rotation={[0, rotationY, 0]}>
      <primitive object={normalized} />
    </group>
  );
};

interface Miniature3DProps {
  figure: FigureInstance;
  targetPos: [number, number, number];
  meshMode: 'glb' | 'procedural';
  selected?: boolean;
  onClick?: (e: ThreeEvent<MouseEvent>, figure: FigureInstance) => void;
  scale?: number;
}

export const Miniature3D: React.FC<Miniature3DProps> = ({
  figure,
  targetPos,
  meshMode,
  selected = false,
  onClick,
  scale = 1,
}) => {
  const groupRef = useRef<THREE.Group>(null);
  const startPosRef = useRef(new THREE.Vector3(targetPos[0], targetPos[1], targetPos[2]));
  const currentTargetRef = useRef(new THREE.Vector3(targetPos[0], targetPos[1], targetPos[2]));
  const hopProgressRef = useRef(1);

  const clan = CLAN_META[figure.clanId];
  const asset = resolveModelAsset(figure.unitType);
  const isMonster = figure.unitType !== 'warrior' && figure.unitType !== 'leader' && figure.unitType !== 'ship';
  const isLeader = figure.unitType === 'leader';
  const isShip = figure.unitType === 'ship';

  const baseRadius = isShip ? 0.34 : isMonster ? 0.34 : isLeader ? 0.27 : 0.22;
  const baseHeight = isLeader ? 0.09 : 0.075;

  useFrame((_, rawDelta) => {
    const g = groupRef.current;
    if (!g) return;
    const dt = Math.min(rawDelta, 0.05);

    // Detect target change for hop animation
    const nextT = targetPos;
    if (
      Math.abs(currentTargetRef.current.x - nextT[0]) > 0.02 ||
      Math.abs(currentTargetRef.current.y - nextT[1]) > 0.02 ||
      Math.abs(currentTargetRef.current.z - nextT[2]) > 0.02
    ) {
      startPosRef.current.copy(g.position);
      currentTargetRef.current.set(nextT[0], nextT[1], nextT[2]);
      hopProgressRef.current = 0;
    }

    if (hopProgressRef.current < 1) {
      hopProgressRef.current = Math.min(1, hopProgressRef.current + dt * 2.6);
      const t = hopProgressRef.current;
      const ease = 1 - Math.pow(1 - t, 3);
      const x = THREE.MathUtils.lerp(startPosRef.current.x, currentTargetRef.current.x, ease);
      const z = THREE.MathUtils.lerp(startPosRef.current.z, currentTargetRef.current.z, ease);
      const y = THREE.MathUtils.lerp(startPosRef.current.y, currentTargetRef.current.y, ease) + Math.sin(t * Math.PI) * 0.72;
      g.position.set(x, y, z);
    } else {
      g.position.set(currentTargetRef.current.x, currentTargetRef.current.y, currentTargetRef.current.z);
    }
  });

  const fallback = <ProceduralMiniature unitType={figure.unitType} clanColor={clan.color} />;

  return (
    <group
      ref={groupRef}
      position={targetPos}
      scale={scale}
      onClick={(e) => {
        if (onClick) {
          e.stopPropagation();
          onClick(e, figure);
        }
      }}
    >
      {/* Authentic CMON Clip-On Colored Clan Collar Ring + Charcoal Pedestal */}
      <mesh position={[0, baseHeight / 2, 0]} castShadow receiveShadow>
        <cylinderGeometry args={[baseRadius * 0.88, baseRadius * 0.92, baseHeight, 20]} />
        <meshStandardMaterial color="#34312e" roughness={0.62} metalness={0.18} />
      </mesh>
      <mesh position={[0, baseHeight * 0.45, 0]} rotation={[Math.PI / 2, 0, 0]} castShadow receiveShadow>
        <torusGeometry args={[baseRadius * 0.96, baseHeight * 0.56, 10, 24]} />
        <meshStandardMaterial
          color={clan.color}
          roughness={0.34}
          metalness={0.16}
          emissive={selected ? '#f0ce7c' : clan.color}
          emissiveIntensity={selected ? 0.55 : 0.08}
        />
      </mesh>
      {/* Metallic Rim Accent (Gold crown for Leader, Bronze for Monsters) */}
      {(isLeader || isMonster || selected) && (
        <mesh position={[0, baseHeight + 0.009, 0]} rotation={[Math.PI / 2, 0, 0]}>
          <torusGeometry args={[baseRadius * 0.92, selected ? 0.026 : 0.017, 8, 24]} />
          <meshStandardMaterial
            color={selected ? '#ffe07d' : isLeader ? '#e2b659' : '#b88946'}
            emissive={selected ? '#ffcf4d' : isLeader ? '#755312' : '#000000'}
            emissiveIntensity={selected ? 0.7 : 0.2}
            metalness={0.85}
            roughness={0.25}
          />
        </mesh>
      )}

      {/* Miniature Sitting Flush on Base Top */}
      <group position={[0, baseHeight, 0]}>
        {meshMode === 'glb' && asset.available ? (
          <ModelErrorBoundary fallback={fallback}>
            <Suspense fallback={fallback}>
              <GlbModelInner
                url={asset.url}
                targetHeight={asset.targetHeight}
                rotationY={asset.rotationY}
                castShadow={figure.location !== 'reserve'}
              />
            </Suspense>
          </ModelErrorBoundary>
        ) : (
          fallback
        )}
      </group>
    </group>
  );
};
