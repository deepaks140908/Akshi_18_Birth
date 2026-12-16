import { memo, useMemo, useRef } from 'react';
import { useFrame } from '@react-three/fiber';
import * as THREE from 'three';
import { THEME } from '../config/theme';
import { useReducedMotion } from '../hooks/useReducedMotion';

const ISLANDS = [
  { position: [-2.75, -0.38, -11.4], radius: 1.05, height: 0.95, seed: 1.1 },
  { position: [-0.95, -0.1, -13.1], radius: 1.12, height: 1.05, seed: 2.3 },
  { position: [0.95, -0.1, -13.1], radius: 1.12, height: 1.05, seed: 3.7 },
  { position: [2.75, -0.38, -11.4], radius: 1.05, height: 0.95, seed: 4.9 },
  // Central sanctuary anchor island
  { position: [0, -0.58, -9.8], radius: 1.25, height: 0.85, seed: 0.5 },
];

/**
 * Lightweight procedural bioluminescent flower + slender reeds.
 */
const GlowingFlora = memo(function GlowingFlora({ position, scale = 1, dimmed = false }) {
  const petalAngles = useMemo(() => [0, 1, 2, 3, 4].map((i) => (i * Math.PI * 2) / 5), []);

  return (
    <group position={position} scale={scale}>
      {/* Slender glowing reeds */}
      <mesh position={[-0.08, 0.14, 0.04]} rotation={[0.12, 0, 0.22]}>
        <coneGeometry args={[0.022, 0.34, 5]} />
        <meshStandardMaterial
          color={THEME.colors.deepEmerald}
          emissive={THEME.colors.emeraldHighlight}
          emissiveIntensity={dimmed ? 0.15 : 0.45}
          roughness={0.4}
        />
      </mesh>
      <mesh position={[0.07, 0.11, -0.05]} rotation={[-0.1, 0, -0.25]}>
        <coneGeometry args={[0.018, 0.28, 5]} />
        <meshStandardMaterial
          color={THEME.colors.deepEmerald}
          emissive={THEME.colors.aqua}
          emissiveIntensity={dimmed ? 0.15 : 0.4}
          roughness={0.4}
        />
      </mesh>

      {/* Luminous lotus blossom */}
      <group position={[0, 0.06, 0]}>
        {petalAngles.map((angle, idx) => (
          <mesh
            key={idx}
            position={[Math.cos(angle) * 0.055, 0.02, Math.sin(angle) * 0.055]}
            rotation={[0.55, -angle, 0]}
          >
            <coneGeometry args={[0.032, 0.11, 4]} />
            <meshStandardMaterial
              color={THEME.colors.aqua}
              emissive={THEME.colors.emeraldHighlight}
              emissiveIntensity={dimmed ? 0.2 : 0.85}
              roughness={0.25}
              transparent
              opacity={0.9}
              toneMapped={false}
            />
          </mesh>
        ))}
        {/* Champagne-gold stamen */}
        <mesh position={[0, 0.045, 0]}>
          <sphereGeometry args={[0.026, 8, 8]} />
          <meshStandardMaterial
            color={THEME.colors.champagneGold}
            emissive={THEME.colors.champagneGold}
            emissiveIntensity={dimmed ? 0.25 : 1.1}
            toneMapped={false}
          />
        </mesh>
      </group>
    </group>
  );
});

/**
 * Individual floating emerald island with faceted rock underside,
 * reflective emerald top surface, champagne-gold rim, and glowing flora.
 */
const MemoryIsland = memo(function MemoryIsland({ position, radius, height, seed, dimmed }) {
  const groupRef = useRef();
  const prefersReducedMotion = useReducedMotion();

  useFrame(({ clock }) => {
    if (!groupRef.current || prefersReducedMotion) return;
    const t = clock.getElapsedTime();
    groupRef.current.position.y = position[1] + Math.sin(t * 0.75 + seed) * 0.045;
  });

  return (
    <group ref={groupRef} position={position}>
      {/* Faceted floating emerald-obsidian rock base */}
      <mesh position={[0, -height * 0.48, 0]} rotation={[Math.PI, seed, 0]} castShadow receiveShadow>
        <coneGeometry args={[radius * 0.96, height, 7]} />
        <meshStandardMaterial
          color={THEME.colors.bgSecondary}
          roughness={0.55}
          metalness={0.25}
        />
      </mesh>

      {/* Top emerald surface */}
      <mesh position={[0, 0.02, 0]} receiveShadow>
        <cylinderGeometry args={[radius, radius * 0.96, 0.12, 24]} />
        <meshStandardMaterial
          color={THEME.colors.deepEmerald}
          roughness={0.22}
          metalness={0.45}
          envMapIntensity={1.2}
        />
      </mesh>

      {/* Subtle champagne-gold rim accent */}
      <mesh position={[0, 0.085, 0]} rotation={[Math.PI / 2, 0, 0]}>
        <torusGeometry args={[radius * 0.97, 0.012, 8, 48]} />
        <meshStandardMaterial
          color={THEME.colors.champagneGold}
          emissive={THEME.colors.champagneGold}
          emissiveIntensity={dimmed ? 0.15 : 0.75}
          roughness={0.25}
          metalness={0.85}
          toneMapped={false}
        />
      </mesh>

      {/* Glowing flora accents along island edges */}
      <GlowingFlora
        position={[-radius * 0.62, 0.08, radius * 0.42]}
        scale={0.95}
        dimmed={dimmed}
      />
      <GlowingFlora
        position={[radius * 0.58, 0.08, -radius * 0.35]}
        scale={0.8}
        dimmed={dimmed}
      />
    </group>
  );
});

/**
 * Glowing champagne-gold spline pathways connecting the central sanctuary
 * to each floating memory island.
 */
const GoldenPathways = memo(function GoldenPathways({ dimmed }) {
  const pathGeometries = useMemo(() => {
    const start = new THREE.Vector3(0, -0.49, -9.8);
    return ISLANDS.slice(0, 4).map((island) => {
      const end = new THREE.Vector3(island.position[0], island.position[1] + 0.07, island.position[2]);
      const mid = start.clone().lerp(end, 0.5);
      mid.y -= 0.18;
      const curve = new THREE.CatmullRomCurve3([start, mid, end]);
      return new THREE.TubeGeometry(curve, 24, 0.016, 6, false);
    });
  }, []);

  return (
    <group>
      {pathGeometries.map((geo, idx) => (
        <mesh key={idx} geometry={geo}>
          <meshStandardMaterial
            color={THEME.colors.champagneGold}
            emissive={THEME.colors.champagneGold}
            emissiveIntensity={dimmed ? 0.15 : 0.9}
            transparent
            opacity={dimmed ? 0.28 : 0.75}
            toneMapped={false}
          />
        </mesh>
      ))}
    </group>
  );
});

/**
 * Complete 3D Memory Garden environment: floating emerald islands,
 * glowing champagne-gold pathways, and bioluminescent flora.
 */
export default function MemoryGarden({ dimmed = false }) {
  return (
    <group>
      {ISLANDS.map((island, idx) => (
        <MemoryIsland key={idx} {...island} dimmed={dimmed} />
      ))}
      <GoldenPathways dimmed={dimmed} />

      {/* Soft garden accent lights */}
      <pointLight
        position={[0, 1.8, -11.8]}
        color={THEME.colors.emeraldHighlight}
        intensity={dimmed ? 0.35 : 1.4}
        distance={11}
        decay={2}
      />
      <pointLight
        position={[0, 0.6, -9.8]}
        color={THEME.colors.champagneGold}
        intensity={dimmed ? 0.25 : 0.9}
        distance={8}
        decay={2}
      />
    </group>
  );
}
