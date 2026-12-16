import { memo, useMemo, useRef } from 'react';
import { useFrame } from '@react-three/fiber';
import { MeshReflectorMaterial } from '@react-three/drei';
import * as THREE from 'three';
import { THEME } from '../config/theme';
import { PHASES } from '../config/phases';
import { FRIENDSHIP_PROMISES } from '../data/promises';
import { useExperience } from '../context/ExperienceContext';
import { useReducedMotion } from '../hooks/useReducedMotion';
import { createSeededRandom } from '../utils/random';
import PromiseLantern from './PromiseLantern';

/**
 * Central Glowing Friendship Tree with completion heart & golden convergence particles.
 */
const FriendshipTree = memo(function FriendshipTree({ isCompleted, isPhaseActive }) {
  const heartRef = useRef();
  const particlesRef = useRef();
  const treeLightRef = useRef();
  const prefersReducedMotion = useReducedMotion();

  const particleData = useMemo(() => {
    const rand = createSeededRandom(777);
    const count = 48;
    const positions = new Float32Array(count * 3);
    const angles = [];
    const radii = [];
    const heights = [];
    for (let i = 0; i < count; i++) {
      const angle = rand() * Math.PI * 2;
      const radius = 1.2 + rand() * 3.2;
      const y = 0.2 + rand() * 2.4;
      angles.push(angle);
      radii.push(radius);
      heights.push(y);
      positions[i * 3] = Math.cos(angle) * radius;
      positions[i * 3 + 1] = y;
      positions[i * 3 + 2] = Math.sin(angle) * radius;
    }
    const geo = new THREE.BufferGeometry();
    geo.setAttribute('position', new THREE.BufferAttribute(positions, 3));
    return { geo, angles, radii, heights, count };
  }, []);

  useFrame(({ clock }, delta) => {
    if (!isPhaseActive) return;
    const t = clock.getElapsedTime();

    if (treeLightRef.current) {
      const targetIntensity = isCompleted ? 3.2 : 1.3;
      treeLightRef.current.intensity = THREE.MathUtils.lerp(
        treeLightRef.current.intensity,
        targetIntensity,
        1 - Math.exp(-2.5 * delta)
      );
    }

    if (heartRef.current && isCompleted && !prefersReducedMotion) {
      const pulse = 1 + Math.sin(t * 2.2) * 0.08;
      heartRef.current.scale.setScalar(pulse);
    }

    if (particlesRef.current && isCompleted && !prefersReducedMotion) {
      const posAttr = particlesRef.current.geometry.attributes.position;
      for (let i = 0; i < particleData.count; i++) {
        // Spiral golden particles inward toward the tree center
        const progress = ((t * 0.35 + i * 0.07) % 1);
        const r = particleData.radii[i] * (1 - progress * 0.85);
        const a = particleData.angles[i] + progress * 1.4;
        const y = THREE.MathUtils.lerp(particleData.heights[i], 1.45, progress);
        posAttr.setXYZ(i, Math.cos(a) * r, y, Math.sin(a) * r);
      }
      posAttr.needsUpdate = true;
    }
  });

  const canopyEmissive = isCompleted ? 0.85 : 0.28;

  return (
    <group position={[0, -0.55, -101.8]}>
      {/* Trunk */}
      <mesh position={[0, 0.85, 0]} castShadow>
        <cylinderGeometry args={[0.16, 0.28, 1.75, 10]} />
        <meshStandardMaterial color="#123934" roughness={0.75} />
      </mesh>

      {/* Layered Emerald & Aqua Canopy */}
      {[
        { pos: [0, 2.05, 0], r: 0.92, c: THEME.colors.deepEmerald },
        { pos: [-0.62, 1.78, 0.22], r: 0.62, c: THEME.colors.emeraldHighlight },
        { pos: [0.64, 1.8, -0.18], r: 0.64, c: THEME.colors.emeraldHighlight },
        { pos: [0.1, 2.48, 0.12], r: 0.56, c: THEME.colors.aqua },
      ].map((leaf, idx) => (
        <mesh key={idx} position={leaf.pos} castShadow>
          <icosahedronGeometry args={[leaf.r, 1]} />
          <meshStandardMaterial
            color={leaf.c}
            emissive={isCompleted ? THEME.colors.champagneGold : THEME.colors.deepEmerald}
            emissiveIntensity={canopyEmissive}
            roughness={0.42}
            transparent
            opacity={0.94}
          />
        </mesh>
      ))}

      {/* Glowing Heart on the Tree when all 7 promises are opened */}
      {isCompleted && (
        <group ref={heartRef} position={[0, 1.45, 0.36]}>
          <mesh position={[-0.09, 0.08, 0]}>
            <sphereGeometry args={[0.11, 12, 12]} />
            <meshStandardMaterial
              color="#E85D75"
              emissive="#E85D75"
              emissiveIntensity={1.6}
              toneMapped={false}
            />
          </mesh>
          <mesh position={[0.09, 0.08, 0]}>
            <sphereGeometry args={[0.11, 12, 12]} />
            <meshStandardMaterial
              color="#E85D75"
              emissive="#E85D75"
              emissiveIntensity={1.6}
              toneMapped={false}
            />
          </mesh>
          <mesh position={[0, -0.04, 0]} rotation={[0, 0, Math.PI]}>
            <coneGeometry args={[0.18, 0.24, 12]} />
            <meshStandardMaterial
              color="#E85D75"
              emissive="#E85D75"
              emissiveIntensity={1.6}
              toneMapped={false}
            />
          </mesh>
        </group>
      )}

      {/* Golden Particles Traveling Toward the Tree on Completion */}
      {isCompleted && (
        <points ref={particlesRef} geometry={particleData.geo}>
          <pointsMaterial
            color={THEME.colors.champagneGold}
            size={0.075}
            transparent
            opacity={0.9}
            depthWrite={false}
            blending={THREE.AdditiveBlending}
          />
        </points>
      )}

      <pointLight
        ref={treeLightRef}
        position={[0, 2.0, 0.8]}
        color={isCompleted ? THEME.colors.champagneGold : THEME.colors.emeraldHighlight}
        intensity={1.3}
        distance={14}
        decay={2}
      />
    </group>
  );
});

/**
 * Phase 7 3D Scene: "Our Friendship Promises"
 * Central friendship tree, reflective emerald pond, curved stone pathway,
 * glowing flowers, and 7 uniquely shaped interactive Promise Lanterns.
 */
export default function PromisesUniverse() {
  const {
    currentPhase,
    selectedPromiseIndex,
    openedPromiseIds,
    selectPromise,
    isPromisesCompleted,
    perfSettings,
  } = useExperience();

  const isPhaseActive = currentPhase === PHASES.PROMISES;
  const hasSelection = isPhaseActive && selectedPromiseIndex !== null;

  const steppingStones = useMemo(
    () => [
      [-1.4, -0.68, -95.8],
      [-0.85, -0.68, -96.8],
      [-0.3, -0.68, -97.8],
      [0.2, -0.68, -98.8],
      [0.1, -0.68, -99.8],
    ],
    []
  );

  return (
    <group>
      {/* Reflective Emerald Pond */}
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, -0.72, -101.6]} receiveShadow={perfSettings.shadows}>
        <circleGeometry args={[4.4, 48]} />
        {perfSettings.enableReflector ? (
          <MeshReflectorMaterial
            blur={[240, 80]}
            resolution={perfSettings.reflectorResolution}
            mixBlur={0.8}
            mixStrength={1.8}
            roughness={0.22}
            color="#0a2926"
            metalness={0.65}
            mirror={0.7}
          />
        ) : (
          <meshStandardMaterial color="#0a2926" metalness={0.78} roughness={0.22} envMapIntensity={1.3} />
        )}
      </mesh>

      {/* Pond Champagne-Gold Rim */}
      <mesh rotation={[Math.PI / 2, 0, 0]} position={[0, -0.7, -101.6]}>
        <torusGeometry args={[4.42, 0.02, 8, 64]} />
        <meshStandardMaterial
          color={THEME.colors.champagneGold}
          emissive={THEME.colors.champagneGold}
          emissiveIntensity={0.45}
        />
      </mesh>

      {/* Curved Stone Pathway */}
      {steppingStones.map((pos, idx) => (
        <mesh key={idx} position={pos} receiveShadow>
          <cylinderGeometry args={[0.32, 0.36, 0.08, 12]} />
          <meshStandardMaterial color={THEME.colors.bgSecondary} roughness={0.6} />
        </mesh>
      ))}

      {/* Glowing Pond-Edge Flowers */}
      {[
        [-3.4, -0.65, -100.8],
        [-2.8, -0.65, -102.8],
        [2.8, -0.65, -102.8],
        [3.4, -0.65, -100.8],
      ].map((pos, idx) => (
        <mesh key={idx} position={pos}>
          <dodecahedronGeometry args={[0.12, 0]} />
          <meshStandardMaterial
            color={THEME.colors.aqua}
            emissive={THEME.colors.emeraldHighlight}
            emissiveIntensity={0.85}
            toneMapped={false}
          />
        </mesh>
      ))}

      {/* Central Friendship Tree */}
      <FriendshipTree
        isCompleted={isPromisesCompleted && !hasSelection}
        isPhaseActive={isPhaseActive}
      />

      {/* Seven Interactive Promise Lanterns */}
      {FRIENDSHIP_PROMISES.map((promise, index) => (
        <PromiseLantern
          key={promise.id}
          promise={promise}
          index={index}
          isPhaseActive={isPhaseActive}
          isSelected={isPhaseActive && selectedPromiseIndex === index}
          isOpened={openedPromiseIds.includes(promise.id)}
          isDimmed={hasSelection && selectedPromiseIndex !== index}
          onSelect={selectPromise}
        />
      ))}
    </group>
  );
}
