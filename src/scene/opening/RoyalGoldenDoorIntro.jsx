import { memo, useEffect, useMemo, useRef } from 'react';
import { useFrame } from '@react-three/fiber';
import gsap from 'gsap';
import * as THREE from 'three';
import { THEME } from '../../config/theme';
import { useReducedMotion } from '../../hooks/useReducedMotion';
import { createSeededRandom } from '../../utils/random';

function DoorLeaf({ side, materials }) {
  const isLeft = side === 'left';
  const xCenter = isLeft ? 0.62 : -0.62;
  const handleX = isLeft ? 1.06 : -1.06;
  const crestX = isLeft ? 1.24 : -1.24;

  return (
    <group>
      {/* Main Velvet Obsidian Door Slab */}
      <mesh position={[xCenter, 0, 0]} material={materials.velvetDoor} castShadow receiveShadow>
        <boxGeometry args={[1.24, 3.3, 0.12]} />
      </mesh>

      {/* Outer Champagne-Gold Frame Trim */}
      <mesh position={[xCenter, 1.59, 0.065]} material={materials.champagneGold}>
        <boxGeometry args={[1.22, 0.09, 0.03]} />
      </mesh>
      <mesh position={[xCenter, -1.59, 0.065]} material={materials.champagneGold}>
        <boxGeometry args={[1.22, 0.09, 0.03]} />
      </mesh>
      <mesh
        position={[isLeft ? 0.045 : -0.045, 0, 0.065]}
        material={materials.champagneGold}
      >
        <boxGeometry args={[0.08, 3.24, 0.03]} />
      </mesh>
      <mesh
        position={[isLeft ? 1.195 : -1.195, 0, 0.065]}
        material={materials.champagneGold}
      >
        <boxGeometry args={[0.07, 3.24, 0.03]} />
      </mesh>

      {/* Upper & Lower Recessed Ornamental Panels */}
      {[0.72, -0.78].map((py, idx) => (
        <group key={idx} position={[xCenter, py, 0.068]}>
          <mesh material={materials.plumPanel}>
            <boxGeometry args={[0.88, idx === 0 ? 1.18 : 1.06, 0.025]} />
          </mesh>
          <mesh position={[0, 0, 0.016]} material={materials.liquidGold}>
            <boxGeometry args={[0.92, 0.03, 0.02]} />
          </mesh>
          <mesh position={[0, idx === 0 ? 0.58 : 0.52, 0.016]} material={materials.liquidGold}>
            <boxGeometry args={[0.92, 0.03, 0.02]} />
          </mesh>
          <mesh position={[0, idx === 0 ? -0.58 : -0.52, 0.016]} material={materials.liquidGold}>
            <boxGeometry args={[0.92, 0.03, 0.02]} />
          </mesh>
          {/* Ornamental Medallion Ring */}
          <mesh position={[0, 0, 0.02]} material={materials.champagneGold}>
            <torusGeometry args={[0.24, 0.018, 10, 28]} />
          </mesh>
          <mesh position={[0, 0, 0.022]} material={materials.liquidGold}>
            <octahedronGeometry args={[0.075, 0]} />
          </mesh>
        </group>
      ))}

      {/* Central Royal Crest Half-Arc */}
      <mesh
        position={[crestX, 0.02, 0.078]}
        rotation={[0, 0, isLeft ? Math.PI / 2 : -Math.PI / 2]}
        material={materials.liquidGold}
      >
        <torusGeometry args={[0.32, 0.022, 10, 24, Math.PI]} />
      </mesh>

      {/* Luxury Palace Door Handle */}
      <group position={[handleX, -0.06, 0.085]}>
        <mesh material={materials.antiqueGold}>
          <cylinderGeometry args={[0.045, 0.055, 0.36, 14]} />
        </mesh>
        <mesh position={[0, 0, 0.045]} material={materials.liquidGold}>
          <torusGeometry args={[0.075, 0.016, 10, 22]} />
        </mesh>
      </group>
    </group>
  );
}

/**
 * Full-screen 3D Royal Golden Double Doors placed in front of the birthday cake stage.
 * Conceals the cake initially, then swings outward with emerging golden light rays & particles.
 */
const RoyalGoldenDoorIntro = memo(function RoyalGoldenDoorIntro({
  isOpening,
  visible,
  onOpenComplete,
  particleCount = 56,
}) {
  const leftDoorRef = useRef(null);
  const rightDoorRef = useRef(null);
  const raysRef = useRef(null);
  const emergingLightRef = useRef(null);
  const dustRef = useRef(null);
  const prefersReducedMotion = useReducedMotion();

  const materials = useMemo(
    () => ({
      velvetDoor: new THREE.MeshStandardMaterial({
        color: THEME.colors.velvetBlack,
        roughness: 0.58,
        metalness: 0.18,
      }),
      plumPanel: new THREE.MeshStandardMaterial({
        color: THEME.colors.blackPlum,
        roughness: 0.52,
        metalness: 0.22,
      }),
      obsidianArch: new THREE.MeshStandardMaterial({
        color: THEME.colors.bgPrimary,
        roughness: 0.72,
        metalness: 0.15,
      }),
      champagneGold: new THREE.MeshStandardMaterial({
        color: THEME.colors.champagneGold,
        metalness: 0.88,
        roughness: 0.2,
      }),
      liquidGold: new THREE.MeshStandardMaterial({
        color: THEME.colors.liquidGold,
        emissive: THEME.colors.antiqueGold,
        emissiveIntensity: 0.25,
        metalness: 0.92,
        roughness: 0.14,
      }),
      antiqueGold: new THREE.MeshStandardMaterial({
        color: THEME.colors.antiqueGold,
        metalness: 0.85,
        roughness: 0.26,
      }),
    }),
    []
  );

  const dustGeo = useMemo(() => {
    const rand = createSeededRandom(318);
    const positions = new Float32Array(particleCount * 3);
    for (let i = 0; i < particleCount; i += 1) {
      positions[i * 3] = (rand() - 0.5) * 4.4;
      positions[i * 3 + 1] = (rand() - 0.35) * 3.6;
      positions[i * 3 + 2] = (rand() - 0.5) * 1.4;
    }
    const geo = new THREE.BufferGeometry();
    geo.setAttribute('position', new THREE.BufferAttribute(positions, 3));
    return geo;
  }, [particleCount]);

  useEffect(() => {
    return () => {
      Object.values(materials).forEach((m) => m.dispose());
      dustGeo.dispose();
    };
  }, [materials, dustGeo]);

  // Reset closed state or animate outward opening
  useEffect(() => {
    if (!visible) return undefined;

    if (!isOpening) {
      if (leftDoorRef.current) leftDoorRef.current.rotation.y = 0;
      if (rightDoorRef.current) rightDoorRef.current.rotation.y = 0;
      if (emergingLightRef.current) emergingLightRef.current.intensity = 0.2;
      if (raysRef.current) raysRef.current.scale.setScalar(0.01);
      return undefined;
    }

    if (prefersReducedMotion) {
      if (leftDoorRef.current) leftDoorRef.current.rotation.y = -1.7;
      if (rightDoorRef.current) rightDoorRef.current.rotation.y = 1.7;
      const t = setTimeout(() => onOpenComplete?.(), 250);
      return () => clearTimeout(t);
    }

    const tl = gsap.timeline({
      onComplete: () => {
        onOpenComplete?.();
      },
    });

    tl.to(
      leftDoorRef.current.rotation,
      { y: -1.78, duration: 2.05, ease: 'power3.inOut' },
      0
    )
      .to(
        rightDoorRef.current.rotation,
        { y: 1.78, duration: 2.05, ease: 'power3.inOut' },
        0
      )
      .to(
        emergingLightRef.current,
        { intensity: 4.5, duration: 1.7, ease: 'power2.out' },
        0.2
      )
      .to(
        raysRef.current.scale,
        { x: 1, y: 1, z: 1, duration: 1.6, ease: 'power2.out' },
        0.25
      );

    return () => tl.kill();
  }, [isOpening, visible, prefersReducedMotion, onOpenComplete]);

  useFrame(({ clock }, delta) => {
    if (!visible || prefersReducedMotion) return;
    const t = clock.getElapsedTime();
    if (dustRef.current) {
      dustRef.current.rotation.y = Math.sin(t * 0.22) * 0.08;
      dustRef.current.position.y = Math.sin(t * 0.8) * 0.06;
    }
    if (raysRef.current && isOpening) {
      raysRef.current.rotation.z += delta * 0.12;
    }
  });

  if (!visible) return null;

  return (
    <group position={[0, 0.85, 3.35]}>
      {/* Warm Front Key Light for Door Engravings */}
      <pointLight position={[0, 1.35, 2.8]} intensity={2.1} distance={9} color="#FFF3E2" />
      <pointLight position={[-1.8, 0.4, 2.2]} intensity={1.1} distance={6} color="#E7CC91" />
      <pointLight position={[1.8, 0.4, 2.2]} intensity={1.1} distance={6} color="#E7CC91" />

      {/* Emerging Golden Light Behind the Doors */}
      <pointLight
        ref={emergingLightRef}
        position={[0, 0.2, -0.8]}
        intensity={0.2}
        distance={10}
        color={THEME.colors.liquidGold}
      />

      {/* Subtle Volumetric Light Rays Emerging as Doors Open */}
      <group ref={raysRef} position={[0, 0.1, -0.5]} scale={0.01}>
        <mesh rotation={[Math.PI / 2, 0, 0]}>
          <coneGeometry args={[2.1, 4.2, 24, 1, true]} />
          <meshBasicMaterial
            color="#F4DFA9"
            transparent
            opacity={0.14}
            side={THREE.DoubleSide}
            depthWrite={false}
            blending={THREE.AdditiveBlending}
          />
        </mesh>
      </group>

      {/* Dark Velvet Surroundings & Royal Archway (Conceals Cake Behind Closed Doors) */}
      <mesh position={[-3.35, 0, -0.05]} material={materials.obsidianArch}>
        <boxGeometry args={[4.2, 6.2, 0.3]} />
      </mesh>
      <mesh position={[3.35, 0, -0.05]} material={materials.obsidianArch}>
        <boxGeometry args={[4.2, 6.2, 0.3]} />
      </mesh>
      <mesh position={[0, 2.85, -0.05]} material={materials.obsidianArch}>
        <boxGeometry args={[6.8, 2.3, 0.3]} />
      </mesh>
      <mesh position={[0, -2.25, -0.05]} material={materials.obsidianArch}>
        <boxGeometry args={[6.8, 1.2, 0.3]} />
      </mesh>

      {/* Champagne-Gold Architectural Pillars & Top Arch Lintel */}
      <mesh position={[-1.34, 0, 0.08]} material={materials.champagneGold}>
        <boxGeometry args={[0.16, 3.45, 0.24]} />
      </mesh>
      <mesh position={[1.34, 0, 0.08]} material={materials.champagneGold}>
        <boxGeometry args={[0.16, 3.45, 0.24]} />
      </mesh>
      <mesh position={[0, 1.76, 0.1]} material={materials.liquidGold}>
        <boxGeometry args={[2.95, 0.18, 0.28]} />
      </mesh>

      {/* Hinged Left & Right Palace Doors */}
      <group ref={leftDoorRef} position={[-1.25, 0, 0]}>
        <DoorLeaf side="left" materials={materials} />
      </group>
      <group ref={rightDoorRef} position={[1.25, 0, 0]}>
        <DoorLeaf side="right" materials={materials} />
      </group>

      {/* Restrained Atmospheric Golden Particles */}
      <points ref={dustRef} geometry={dustGeo} position={[0, 0, 0.9]}>
        <pointsMaterial
          size={0.045}
          color="#F4DFA9"
          transparent
          opacity={0.75}
          depthWrite={false}
          blending={THREE.AdditiveBlending}
        />
      </points>
    </group>
  );
});

export default RoyalGoldenDoorIntro;
