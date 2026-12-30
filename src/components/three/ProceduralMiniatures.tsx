import React from 'react';
import '@react-three/fiber';

interface ProceduralProps {
  unitType: string;
  clanColor: string;
}

const IRON = '#5b626c';
const DARK_IRON = '#363b42';
const BRONZE = '#b88946';
const GOLD = '#e2b659';
const WOOD = '#6f4827';
const SKIN = '#d9b595';
const BONE = '#e8dcc4';

export const ProceduralMiniature: React.FC<ProceduralProps> = ({ unitType, clanColor }) => {
  switch (unitType) {
    case 'warrior':
      return (
        <group>
          {/* Legs */}
          <mesh position={[-0.08, 0.14, 0]} castShadow>
            <cylinderGeometry args={[0.055, 0.06, 0.28, 8]} />
            <meshStandardMaterial color="#3c2b1e" roughness={0.85} />
          </mesh>
          <mesh position={[0.08, 0.14, 0]} castShadow>
            <cylinderGeometry args={[0.055, 0.06, 0.28, 8]} />
            <meshStandardMaterial color="#3c2b1e" roughness={0.85} />
          </mesh>
          {/* Torso & Clan Tunic */}
          <mesh position={[0, 0.38, 0]} castShadow>
            <cylinderGeometry args={[0.13, 0.16, 0.3, 10]} />
            <meshStandardMaterial color={clanColor} roughness={0.72} metalness={0.1} />
          </mesh>
          {/* Fur cloak shoulder mantle */}
          <mesh position={[0, 0.51, -0.02]} castShadow>
            <torusGeometry args={[0.14, 0.045, 8, 12]} />
            <meshStandardMaterial color="#5c4738" roughness={0.95} />
          </mesh>
          {/* Head & Iron Helm */}
          <mesh position={[0, 0.62, 0]} castShadow>
            <sphereGeometry args={[0.1, 12, 10]} />
            <meshStandardMaterial color={SKIN} roughness={0.75} />
          </mesh>
          <mesh position={[0, 0.66, 0]} castShadow>
            <sphereGeometry args={[0.108, 12, 8, 0, Math.PI * 2, 0, Math.PI * 0.55]} />
            <meshStandardMaterial color={IRON} metalness={0.75} roughness={0.35} />
          </mesh>
          {/* Round Viking Shield */}
          <group position={[-0.19, 0.38, 0.08]} rotation={[0.1, 0.5, 0]}>
            <mesh rotation={[Math.PI / 2, 0, 0]} castShadow>
              <cylinderGeometry args={[0.17, 0.17, 0.035, 14]} />
              <meshStandardMaterial color={clanColor} roughness={0.6} />
            </mesh>
            <mesh position={[0, 0, 0.022]} rotation={[Math.PI / 2, 0, 0]}>
              <cylinderGeometry args={[0.045, 0.055, 0.03, 10]} />
              <meshStandardMaterial color={BRONZE} metalness={0.8} roughness={0.28} />
            </mesh>
          </group>
          {/* Battle Axe */}
          <group position={[0.2, 0.44, 0.06]} rotation={[0.35, 0, -0.18]}>
            <mesh castShadow>
              <cylinderGeometry args={[0.018, 0.02, 0.46, 6]} />
              <meshStandardMaterial color={WOOD} roughness={0.85} />
            </mesh>
            <mesh position={[0.06, 0.17, 0]} castShadow>
              <boxGeometry args={[0.12, 0.12, 0.025]} />
              <meshStandardMaterial color="#b4bec9" metalness={0.85} roughness={0.22} />
            </mesh>
          </group>
        </group>
      );

    case 'leader':
      return (
        <group>
          {/* Cape sweeping back */}
          <mesh position={[0, 0.44, -0.14]} rotation={[0.28, 0, 0]} castShadow>
            <boxGeometry args={[0.36, 0.72, 0.04]} />
            <meshStandardMaterial color={clanColor} roughness={0.7} />
          </mesh>
          {/* Armored Boots */}
          <mesh position={[-0.1, 0.17, 0]} castShadow>
            <cylinderGeometry args={[0.065, 0.075, 0.34, 8]} />
            <meshStandardMaterial color={DARK_IRON} metalness={0.6} roughness={0.4} />
          </mesh>
          <mesh position={[0.1, 0.17, 0]} castShadow>
            <cylinderGeometry args={[0.065, 0.075, 0.34, 8]} />
            <meshStandardMaterial color={DARK_IRON} metalness={0.6} roughness={0.4} />
          </mesh>
          {/* Bronze Cuirass */}
          <mesh position={[0, 0.5, 0]} castShadow>
            <cylinderGeometry args={[0.17, 0.19, 0.38, 12]} />
            <meshStandardMaterial color={BRONZE} metalness={0.72} roughness={0.32} />
          </mesh>
          {/* Pauldrons */}
          <mesh position={[-0.2, 0.64, 0]} castShadow>
            <sphereGeometry args={[0.095, 10, 8]} />
            <meshStandardMaterial color={GOLD} metalness={0.8} roughness={0.28} />
          </mesh>
          <mesh position={[0.2, 0.64, 0]} castShadow>
            <sphereGeometry args={[0.095, 10, 8]} />
            <meshStandardMaterial color={GOLD} metalness={0.8} roughness={0.28} />
          </mesh>
          {/* Head & Horned Crown Helm */}
          <mesh position={[0, 0.78, 0]} castShadow>
            <sphereGeometry args={[0.125, 12, 10]} />
            <meshStandardMaterial color={SKIN} roughness={0.72} />
          </mesh>
          <mesh position={[0, 0.84, 0]} castShadow>
            <coneGeometry args={[0.145, 0.18, 10]} />
            <meshStandardMaterial color={GOLD} metalness={0.82} roughness={0.25} />
          </mesh>
          <mesh position={[-0.17, 0.86, 0]} rotation={[0, 0, 0.95]} castShadow>
            <coneGeometry args={[0.036, 0.22, 8]} />
            <meshStandardMaterial color={BONE} roughness={0.5} />
          </mesh>
          <mesh position={[0.17, 0.86, 0]} rotation={[0, 0, -0.95]} castShadow>
            <coneGeometry args={[0.036, 0.22, 8]} />
            <meshStandardMaterial color={BONE} roughness={0.5} />
          </mesh>
          {/* Great Banner Spear */}
          <group position={[0.27, 0.52, 0.05]} rotation={[0.08, 0, -0.08]}>
            <mesh castShadow>
              <cylinderGeometry args={[0.02, 0.022, 1.04, 8]} />
              <meshStandardMaterial color={WOOD} roughness={0.8} />
            </mesh>
            <mesh position={[0, 0.54, 0]} castShadow>
              <coneGeometry args={[0.05, 0.14, 6]} />
              <meshStandardMaterial color={GOLD} metalness={0.9} roughness={0.2} />
            </mesh>
            <mesh position={[0.14, 0.34, 0]} castShadow>
              <boxGeometry args={[0.24, 0.22, 0.02]} />
              <meshStandardMaterial color={clanColor} roughness={0.72} />
            </mesh>
          </group>
        </group>
      );

    case 'ship':
      return (
        <group>
          {/* Clinker Hull */}
          <mesh position={[0, 0.14, 0]} scale={[1, 0.55, 0.52]} castShadow>
            <boxGeometry args={[0.96, 0.36, 0.58]} />
            <meshStandardMaterial color="#6a3e1f" roughness={0.78} />
          </mesh>
          <mesh position={[0, 0.24, 0]} scale={[1, 0.25, 0.58]}>
            <boxGeometry args={[0.92, 0.22, 0.5]} />
            <meshStandardMaterial color="#422612" roughness={0.9} />
          </mesh>
          {/* Dragon Prow & Stern */}
          <mesh position={[0.52, 0.34, 0]} rotation={[0, 0, -0.65]} castShadow>
            <boxGeometry args={[0.12, 0.38, 0.09]} />
            <meshStandardMaterial color={BRONZE} metalness={0.65} roughness={0.35} />
          </mesh>
          <mesh position={[0.62, 0.5, 0]} rotation={[0, 0, -0.2]} castShadow>
            <coneGeometry args={[0.07, 0.16, 6]} />
            <meshStandardMaterial color={GOLD} metalness={0.8} roughness={0.25} />
          </mesh>
          <mesh position={[-0.52, 0.31, 0]} rotation={[0, 0, 0.65]} castShadow>
            <boxGeometry args={[0.1, 0.32, 0.08]} />
            <meshStandardMaterial color={BRONZE} metalness={0.65} roughness={0.35} />
          </mesh>
          {/* Side Shields */}
          {[-0.26, 0, 0.26].map((sx) => (
            <React.Fragment key={sx}>
              <mesh position={[sx, 0.22, 0.18]} rotation={[Math.PI / 2, 0, 0]}>
                <cylinderGeometry args={[0.068, 0.068, 0.02, 10]} />
                <meshStandardMaterial color={clanColor} roughness={0.6} />
              </mesh>
              <mesh position={[sx, 0.22, -0.18]} rotation={[Math.PI / 2, 0, 0]}>
                <cylinderGeometry args={[0.068, 0.068, 0.02, 10]} />
                <meshStandardMaterial color={clanColor} roughness={0.6} />
              </mesh>
            </React.Fragment>
          ))}
          {/* Mast & Billowing Striped Sail */}
          <mesh position={[0, 0.48, 0]} castShadow>
            <cylinderGeometry args={[0.024, 0.028, 0.72, 8]} />
            <meshStandardMaterial color={WOOD} roughness={0.82} />
          </mesh>
          <mesh position={[0, 0.56, 0.06]} castShadow>
            <boxGeometry args={[0.42, 0.42, 0.035]} />
            <meshStandardMaterial color={clanColor} roughness={0.85} />
          </mesh>
          <mesh position={[0, 0.56, 0.065]}>
            <boxGeometry args={[0.14, 0.42, 0.04]} />
            <meshStandardMaterial color={BONE} roughness={0.88} />
          </mesh>
        </group>
      );

    case 'troll':
      return (
        <group>
          <mesh position={[-0.14, 0.22, 0]} castShadow>
            <cylinderGeometry args={[0.11, 0.13, 0.44, 8]} />
            <meshStandardMaterial color="#4e6346" roughness={0.88} />
          </mesh>
          <mesh position={[0.14, 0.22, 0]} castShadow>
            <cylinderGeometry args={[0.11, 0.13, 0.44, 8]} />
            <meshStandardMaterial color="#4e6346" roughness={0.88} />
          </mesh>
          <mesh position={[0, 0.64, 0]} castShadow>
            <sphereGeometry args={[0.3, 12, 10]} />
            <meshStandardMaterial color="#58704e" roughness={0.86} />
          </mesh>
          <mesh position={[0, 0.94, 0.06]} castShadow>
            <sphereGeometry args={[0.18, 10, 10]} />
            <meshStandardMaterial color="#627d57" roughness={0.84} />
          </mesh>
          {/* Massive Stone Club */}
          <mesh position={[0.34, 0.72, 0.12]} rotation={[0.4, 0, -0.35]} castShadow>
            <cylinderGeometry args={[0.09, 0.04, 0.85, 8]} />
            <meshStandardMaterial color="#6c6962" roughness={0.9} />
          </mesh>
        </group>
      );

    case 'mountain_giant':
      return (
        <group>
          <mesh position={[-0.18, 0.28, 0]} castShadow>
            <boxGeometry args={[0.24, 0.56, 0.24]} />
            <meshStandardMaterial color="#53738c" roughness={0.7} metalness={0.18} />
          </mesh>
          <mesh position={[0.18, 0.28, 0]} castShadow>
            <boxGeometry args={[0.24, 0.56, 0.24]} />
            <meshStandardMaterial color="#53738c" roughness={0.7} metalness={0.18} />
          </mesh>
          <mesh position={[0, 0.82, 0]} castShadow>
            <dodecahedronGeometry args={[0.38, 0]} />
            <meshStandardMaterial color="#678ca8" roughness={0.62} metalness={0.22} />
          </mesh>
          <mesh position={[0, 1.24, 0]} castShadow>
            <octahedronGeometry args={[0.22, 0]} />
            <meshStandardMaterial color="#a7daf7" emissive="#2a688c" emissiveIntensity={0.4} roughness={0.35} />
          </mesh>
        </group>
      );

    case 'fenrir':
      return (
        <group>
          {/* Lupine torso */}
          <mesh position={[0, 0.42, 0]} rotation={[Math.PI / 2, 0, 0]} castShadow>
            <capsuleGeometry args={[0.19, 0.46, 6, 10]} />
            <meshStandardMaterial color="#2f3238" roughness={0.85} />
          </mesh>
          {/* Four paws */}
          {[[-0.14, 0.16, 0.22], [0.14, 0.16, 0.22], [-0.14, 0.16, -0.22], [0.14, 0.16, -0.22]].map((p, i) => (
            <mesh key={i} position={[p[0], p[1], p[2]]} castShadow>
              <cylinderGeometry args={[0.055, 0.048, 0.32, 6]} />
              <meshStandardMaterial color="#25282e" roughness={0.85} />
            </mesh>
          ))}
          {/* Snarling Head & Ears */}
          <mesh position={[0, 0.62, 0.34]} castShadow>
            <boxGeometry args={[0.24, 0.22, 0.3]} />
            <meshStandardMaterial color="#3c4047" roughness={0.78} />
          </mesh>
          <mesh position={[-0.08, 0.78, 0.28]} castShadow>
            <coneGeometry args={[0.05, 0.14, 5]} />
            <meshStandardMaterial color="#22252b" />
          </mesh>
          <mesh position={[0.08, 0.78, 0.28]} castShadow>
            <coneGeometry args={[0.05, 0.14, 5]} />
            <meshStandardMaterial color="#22252b" />
          </mesh>
          {/* Glowing ember eyes */}
          <mesh position={[-0.06, 0.65, 0.49]}>
            <sphereGeometry args={[0.025, 6, 6]} />
            <meshBasicMaterial color="#ff9d42" />
          </mesh>
          <mesh position={[0.06, 0.65, 0.49]}>
            <sphereGeometry args={[0.025, 6, 6]} />
            <meshBasicMaterial color="#ff9d42" />
          </mesh>
          {/* Broken chain collar */}
          <mesh position={[0, 0.56, 0.22]} rotation={[Math.PI / 2.2, 0, 0]}>
            <torusGeometry args={[0.16, 0.028, 6, 12]} />
            <meshStandardMaterial color={GOLD} metalness={0.85} roughness={0.28} />
          </mesh>
        </group>
      );

    case 'sea_serpent':
      return (
        <group>
          <mesh position={[0, 0.14, 0]} rotation={[Math.PI / 2, 0, 0]} castShadow>
            <torusGeometry args={[0.26, 0.095, 10, 20]} />
            <meshStandardMaterial color="#2b8f7a" roughness={0.48} metalness={0.2} />
          </mesh>
          <mesh position={[0, 0.52, -0.06]} castShadow>
            <cylinderGeometry args={[0.11, 0.14, 0.62, 10]} />
            <meshStandardMaterial color="#34ab91" roughness={0.45} metalness={0.2} />
          </mesh>
          <mesh position={[0, 0.88, 0.08]} castShadow>
            <coneGeometry args={[0.16, 0.36, 8]} />
            <meshStandardMaterial color="#44c4a8" roughness={0.4} metalness={0.25} />
          </mesh>
          <mesh position={[0, 0.85, -0.04]} castShadow>
            <coneGeometry args={[0.08, 0.26, 6]} />
            <meshStandardMaterial color={GOLD} metalness={0.75} roughness={0.3} />
          </mesh>
        </group>
      );

    case 'valkyrie':
      return (
        <group>
          {/* Flowing armored skirt */}
          <mesh position={[0, 0.32, 0]} castShadow>
            <coneGeometry args={[0.2, 0.64, 12]} />
            <meshStandardMaterial color={BONE} roughness={0.55} />
          </mesh>
          <mesh position={[0, 0.68, 0]} castShadow>
            <cylinderGeometry args={[0.12, 0.14, 0.3, 10]} />
            <meshStandardMaterial color={GOLD} metalness={0.82} roughness={0.25} />
          </mesh>
          <mesh position={[0, 0.92, 0]} castShadow>
            <sphereGeometry args={[0.11, 10, 10]} />
            <meshStandardMaterial color={SKIN} roughness={0.7} />
          </mesh>
          {/* Great Wings */}
          <mesh position={[-0.28, 0.82, -0.1]} rotation={[0, -0.35, 0.45]} castShadow>
            <boxGeometry args={[0.42, 0.26, 0.035]} />
            <meshStandardMaterial color="#f5ebd6" roughness={0.55} />
          </mesh>
          <mesh position={[0.28, 0.82, -0.1]} rotation={[0, 0.35, -0.45]} castShadow>
            <boxGeometry args={[0.42, 0.26, 0.035]} />
            <meshStandardMaterial color="#f5ebd6" roughness={0.55} />
          </mesh>
          {/* Radiant Spear */}
          <mesh position={[0.22, 0.62, 0.06]} castShadow>
            <cylinderGeometry args={[0.018, 0.018, 1.1, 6]} />
            <meshStandardMaterial color={GOLD} metalness={0.9} roughness={0.2} />
          </mesh>
        </group>
      );

    case 'fire_giant':
    default:
      return (
        <group>
          <mesh position={[-0.2, 0.32, 0]} castShadow>
            <cylinderGeometry args={[0.12, 0.15, 0.64, 8]} />
            <meshStandardMaterial color="#3b1b16" roughness={0.62} metalness={0.35} />
          </mesh>
          <mesh position={[0.2, 0.32, 0]} castShadow>
            <cylinderGeometry args={[0.12, 0.15, 0.64, 8]} />
            <meshStandardMaterial color="#3b1b16" roughness={0.62} metalness={0.35} />
          </mesh>
          <mesh position={[0, 0.86, 0]} castShadow>
            <dodecahedronGeometry args={[0.4, 0]} />
            <meshStandardMaterial color="#4a1e16" emissive="#d94e1f" emissiveIntensity={0.45} roughness={0.5} />
          </mesh>
          <mesh position={[0, 1.32, 0]} castShadow>
            <coneGeometry args={[0.2, 0.34, 6]} />
            <meshStandardMaterial color="#ff9233" emissive="#ff5c1a" emissiveIntensity={0.75} roughness={0.3} />
          </mesh>
          {/* Flaming Greatsword */}
          <mesh position={[0.42, 0.9, 0.14]} rotation={[0.25, 0, -0.22]} castShadow>
            <boxGeometry args={[0.09, 1.18, 0.03]} />
            <meshStandardMaterial color="#ff9d42" emissive="#ff4e14" emissiveIntensity={0.95} roughness={0.2} />
          </mesh>
        </group>
      );
  }
};
