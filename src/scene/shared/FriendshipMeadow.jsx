import { memo, useEffect, useMemo, useRef } from 'react';
import { useFrame } from '@react-three/fiber';
import * as THREE from 'three';
import { THEME } from '../../config/theme';
import { useReducedMotion } from '../../hooks/useReducedMotion';
import { getWoodTexture } from '../../utils/proceduralTextures';
import { createSeededRandom } from '../../utils/random';

/**
 * Detailed 3D Wooden Bench — the central landmark representing "First Bench".
 */
function WoodenBench({ position = [-1.85, -0.82, -2.5], rotation = [0, 0.28, 0] }) {
  const woodTex = useMemo(() => getWoodTexture(), []);

  return (
    <group position={position} rotation={rotation}>
      {/* Timber & Deep-Forest Legs */}
      {[-0.86, 0.86].map((lx, idx) => (
        <group key={idx} position={[lx, 0, 0]}>
          {/* Front Leg */}
          <mesh position={[0, 0.24, 0.22]}>
            <boxGeometry args={[0.08, 0.48, 0.08]} />
            <meshStandardMaterial color={THEME.colors.deepForest} roughness={0.62} />
          </mesh>
          {/* Back Leg (angled up into backrest) */}
          <mesh position={[0, 0.52, -0.24]} rotation={[-0.14, 0, 0]}>
            <boxGeometry args={[0.08, 1.04, 0.08]} />
            <meshStandardMaterial color={THEME.colors.deepForest} roughness={0.62} />
          </mesh>
          {/* Side Cross Brace */}
          <mesh position={[0, 0.22, -0.01]}>
            <boxGeometry args={[0.06, 0.06, 0.48]} />
            <meshStandardMaterial color={THEME.colors.deepForest} roughness={0.62} />
          </mesh>
          {/* Rounded Wooden Armrest */}
          <mesh position={[0, 0.68, -0.02]}>
            <boxGeometry args={[0.1, 0.055, 0.56]} />
            <meshStandardMaterial map={woodTex} color={THEME.colors.woodenBrown} roughness={0.68} />
          </mesh>
        </group>
      ))}

      {/* Slatted Wooden Seat (4 rounded planks) */}
      {[-0.16, -0.04, 0.08, 0.2].map((sz, idx) => (
        <mesh key={`seat-${idx}`} position={[0, 0.48, sz]}>
          <boxGeometry args={[1.92, 0.055, 0.1]} />
          <meshStandardMaterial map={woodTex} color={THEME.colors.woodenBrown} roughness={0.66} />
        </mesh>
      ))}

      {/* Slatted Backrest (3 angled planks) */}
      {[0.68, 0.84, 1.0].map((by, idx) => (
        <mesh
          key={`back-${idx}`}
          position={[0, by, -0.26 - idx * 0.025]}
          rotation={[-0.14, 0, 0]}
        >
          <boxGeometry args={[1.92, 0.11, 0.048]} />
          <meshStandardMaterial map={woodTex} color={THEME.colors.woodenBrown} roughness={0.66} />
        </mesh>
      ))}
    </group>
  );
}

/**
 * Large Shady Stylized Tree beside the First Bench with gently swaying canopy.
 */
function ShadyMeadowTree({ position = [-3.6, -0.82, -4.4], scale = 1 }) {
  const canopyRef = useRef(null);
  const woodTex = useMemo(() => getWoodTexture(), []);
  const prefersReducedMotion = useReducedMotion();

  useFrame(({ clock }) => {
    if (!canopyRef.current || prefersReducedMotion) return;
    const t = clock.getElapsedTime();
    canopyRef.current.rotation.z = Math.sin(t * 0.55) * 0.022;
    canopyRef.current.rotation.x = Math.cos(t * 0.42) * 0.014;
  });

  return (
    <group position={position} scale={scale}>
      {/* Tapered Trunk */}
      <mesh position={[0, 1.45, 0]}>
        <cylinderGeometry args={[0.24, 0.44, 2.9, 12]} />
        <meshStandardMaterial map={woodTex} color="#7A5236" roughness={0.85} />
      </mesh>
      {/* Spreading Branches */}
      <mesh position={[0.55, 2.55, 0.15]} rotation={[0, 0, -0.58]}>
        <cylinderGeometry args={[0.1, 0.16, 1.45, 8]} />
        <meshStandardMaterial map={woodTex} color="#7A5236" roughness={0.85} />
      </mesh>
      <mesh position={[-0.45, 2.45, -0.15]} rotation={[0, 0, 0.52]}>
        <cylinderGeometry args={[0.1, 0.15, 1.2, 8]} />
        <meshStandardMaterial map={woodTex} color="#7A5236" roughness={0.85} />
      </mesh>

      {/* Layered Sunlit Foliage Clusters */}
      <group ref={canopyRef} position={[0, 3.2, 0]}>
        <mesh position={[0, 0.3, 0]}>
          <dodecahedronGeometry args={[1.55, 1]} />
          <meshStandardMaterial color={THEME.colors.freshGrass} roughness={0.82} />
        </mesh>
        <mesh position={[1.15, -0.1, 0.35]}>
          <dodecahedronGeometry args={[1.1, 1]} />
          <meshStandardMaterial color={THEME.colors.meadowGreen} roughness={0.82} />
        </mesh>
        <mesh position={[-1.05, 0.05, -0.25]}>
          <dodecahedronGeometry args={[1.15, 1]} />
          <meshStandardMaterial color="#6EA45B" roughness={0.84} />
        </mesh>
        <mesh position={[0.25, 1.05, -0.2]}>
          <dodecahedronGeometry args={[1.05, 1]} />
          <meshStandardMaterial color={THEME.colors.meadowGreen} roughness={0.8} />
        </mesh>
      </group>
    </group>
  );
}

/**
 * Optimized single-draw-call Instanced Grass Tufts for smooth i3 / 8GB RAM performance.
 */
function InstancedMeadowGrass({ count = 110 }) {
  const meshRef = useRef(null);
  const prefersReducedMotion = useReducedMotion();

  const instances = useMemo(() => {
    const rand = createSeededRandom(517);
    const list = [];
    for (let i = 0; i < count; i += 1) {
      const angle = rand() * Math.PI * 2;
      const radius = 2.6 + rand() * 14.5;
      list.push({
        x: Math.cos(angle) * radius,
        z: Math.sin(angle) * radius - 3.5,
        s: 0.65 + rand() * 0.75,
        rotY: rand() * Math.PI,
      });
    }
    return list;
  }, [count]);

  useEffect(() => {
    if (!meshRef.current) return;
    const dummy = new THREE.Object3D();
    instances.forEach((item, idx) => {
      dummy.position.set(item.x, -0.74, item.z);
      dummy.rotation.set(0, item.rotY, 0);
      dummy.scale.set(item.s, item.s, item.s);
      dummy.updateMatrix();
      meshRef.current.setMatrixAt(idx, dummy.matrix);
    });
    meshRef.current.instanceMatrix.needsUpdate = true;
  }, [instances]);

  useFrame(({ clock }) => {
    if (!meshRef.current || prefersReducedMotion) return;
    meshRef.current.rotation.z = Math.sin(clock.getElapsedTime() * 0.8) * 0.008;
  });

  return (
    <instancedMesh ref={meshRef} args={[null, null, count]}>
      <coneGeometry args={[0.065, 0.28, 4]} />
      <meshStandardMaterial color="#6DA458" roughness={0.85} />
    </instancedMesh>
  );
}

/**
 * Our Little Friendship Meadow — shared bright outdoor world with:
 * First Bench, shady tree, rolling distant green hills, instanced grass,
 * colourful wildflowers, and drifting soft white clouds.
 */
const FriendshipMeadow = memo(function FriendshipMeadow() {
  const cloudsRef = useRef(null);
  const prefersReducedMotion = useReducedMotion();

  const flowers = useMemo(() => {
    const rand = createSeededRandom(2026);
    const colors = [THEME.colors.flowerYellow, THEME.colors.softOrange, THEME.colors.cloudWhite];
    return Array.from({ length: 28 }, (_, i) => {
      const ang = rand() * Math.PI * 2;
      const r = 2.2 + rand() * 7.8;
      return {
        x: Math.cos(ang) * r,
        z: Math.sin(ang) * r - 2.6,
        color: colors[i % colors.length],
        scale: 0.8 + rand() * 0.5,
      };
    });
  }, []);

  useFrame(({ clock }) => {
    if (!cloudsRef.current || prefersReducedMotion) return;
    const t = clock.getElapsedTime();
    cloudsRef.current.position.x = Math.sin(t * 0.05) * 2.2;
  });

  return (
    <group>
      {/* Central Meaningful Wooden Bench + Shady Tree */}
      <WoodenBench position={[-1.95, -0.82, -2.55]} rotation={[0, 0.34, 0]} />
      <ShadyMeadowTree position={[-3.55, -0.82, -4.45]} scale={1.08} />
      <ShadyMeadowTree position={[5.6, -0.82, -10.2]} scale={0.92} />

      {/* Distant Rolling Green Hills (kept far beyond all chapter coordinates so they never bury objects) */}
      {[
        { pos: [-34, -1.8, -58], scale: [18, 4.2, 12], color: '#78AD62' },
        { pos: [34, -1.6, -62], scale: [20, 4.6, 13], color: '#8CC072' },
        { pos: [0, -2.2, -138], scale: [46, 7.5, 16], color: '#9AC980' },
      ].map((hill, idx) => (
        <mesh key={idx} position={hill.pos} scale={hill.scale}>
          <sphereGeometry args={[1, 20, 12]} />
          <meshStandardMaterial color={hill.color} roughness={0.92} />
        </mesh>
      ))}

      {/* Instanced Swaying Grass */}
      <InstancedMeadowGrass count={110} />

      {/* Colourful Wildflowers */}
      {flowers.map((f, idx) => (
        <group key={idx} position={[f.x, -0.78, f.z]} scale={f.scale}>
          <mesh position={[0, 0.09, 0]}>
            <cylinderGeometry args={[0.012, 0.014, 0.18, 5]} />
            <meshStandardMaterial color={THEME.colors.deepForest} roughness={0.85} />
          </mesh>
          <mesh position={[0, 0.19, 0]}>
            <dodecahedronGeometry args={[0.055, 0]} />
            <meshStandardMaterial color={f.color} roughness={0.62} />
          </mesh>
        </group>
      ))}

      {/* Soft Drifting White Clouds */}
      <group ref={cloudsRef}>
        {[
          [-6.5, 6.8, -16, 1.2],
          [0.5, 7.6, -20, 1.5],
          [7.2, 6.2, -17, 1.15],
        ].map(([x, y, z, s], idx) => (
          <group key={idx} position={[x, y, z]} scale={s}>
            <mesh position={[0, 0, 0]}>
              <sphereGeometry args={[1.1, 12, 10]} />
              <meshBasicMaterial color={THEME.colors.cloudWhite} transparent opacity={0.9} />
            </mesh>
            <mesh position={[0.95, -0.18, 0.1]}>
              <sphereGeometry args={[0.78, 10, 8]} />
              <meshBasicMaterial color={THEME.colors.cloudWhite} transparent opacity={0.88} />
            </mesh>
            <mesh position={[-0.92, -0.2, -0.05]}>
              <sphereGeometry args={[0.82, 10, 8]} />
              <meshBasicMaterial color={THEME.colors.cloudWhite} transparent opacity={0.88} />
            </mesh>
          </group>
        ))}
      </group>
    </group>
  );
});

export default FriendshipMeadow;
