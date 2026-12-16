import { memo, useEffect, useMemo, useRef } from 'react';
import { useFrame } from '@react-three/fiber';
import { MeshReflectorMaterial } from '@react-three/drei';
import gsap from 'gsap';
import * as THREE from 'three';
import { THEME } from '../config/theme';
import { PHASES } from '../config/phases';
import { useExperience } from '../context/ExperienceContext';
import { useReducedMotion } from '../hooks/useReducedMotion';
import { createSeededRandom } from '../utils/random';
import Envelope3D from './Envelope3D';
import Letter3DProps from './Letter3DProps';

/**
 * 3D Celebration Scene: Rising 3D Birthday Cake on a glowing platform,
 * Floating Balloons, Falling Golden Confetti, Butterflies, Stars & Friendship Tree.
 */
const CelebrationStage = memo(function CelebrationStage() {
  const cakeRef = useRef();
  const balloonsRef = useRef();
  const confettiRef = useRef();
  const butterfliesRef = useRef();
  const prefersReducedMotion = useReducedMotion();

  // Rising cake entrance
  useEffect(() => {
    if (!cakeRef.current) return undefined;
    if (prefersReducedMotion) {
      cakeRef.current.position.y = -0.18;
      return undefined;
    }
    const tween = gsap.fromTo(
      cakeRef.current.position,
      { y: -1.15 },
      { y: -0.18, duration: 1.4, ease: 'power3.out' }
    );
    return () => tween.kill();
  }, [prefersReducedMotion]);

  const confettiData = useMemo(() => {
    const rand = createSeededRandom(991);
    const count = 56;
    const positions = new Float32Array(count * 3);
    for (let i = 0; i < count; i++) {
      positions[i * 3] = (rand() - 0.5) * 6.5;
      positions[i * 3 + 1] = rand() * 4.5;
      positions[i * 3 + 2] = -116.5 + (rand() - 0.5) * 4.0;
    }
    const geo = new THREE.BufferGeometry();
    geo.setAttribute('position', new THREE.BufferAttribute(positions, 3));
    return { geo, count };
  }, []);

  const balloonSpecs = useMemo(
    () => [
      { x: -2.2, z: -116.2, color: '#E85D75', offset: 0 },
      { x: -1.3, z: -117.4, color: '#548CCB', offset: 1.2 },
      { x: 1.4, z: -117.2, color: '#9670BD', offset: 2.4 },
      { x: 2.3, z: -116.0, color: '#D69A32', offset: 3.1 },
      { x: 0.4, z: -118.0, color: '#75B9A7', offset: 0.7 },
    ],
    []
  );

  useFrame(({ clock }, delta) => {
    if (prefersReducedMotion) return;
    const t = clock.getElapsedTime();

    // Balloons float upward
    if (balloonsRef.current) {
      balloonsRef.current.children.forEach((child, idx) => {
        const spec = balloonSpecs[idx];
        if (!spec) return;
        const cycle = ((t * 0.45 + spec.offset) % 4.5) - 0.4;
        child.position.y = cycle;
        child.position.x = spec.x + Math.sin(t * 1.1 + spec.offset) * 0.12;
      });
    }

    // Golden confetti falls gently
    if (confettiRef.current) {
      const posAttr = confettiRef.current.geometry.attributes.position;
      for (let i = 0; i < confettiData.count; i++) {
        let y = posAttr.getY(i) - delta * 0.65;
        if (y < -0.6) y = 3.8;
        posAttr.setY(i, y);
      }
      posAttr.needsUpdate = true;
    }

    if (butterfliesRef.current) {
      butterfliesRef.current.rotation.y = Math.sin(t * 0.35) * 0.25;
      butterfliesRef.current.position.y = Math.sin(t * 1.4) * 0.08;
    }
  });

  return (
    <group>
      {/* Glowing Friendship Tree */}
      <group position={[0, -0.55, -118.6]}>
        <mesh position={[0, 0.9, 0]} castShadow>
          <cylinderGeometry args={[0.16, 0.28, 1.8, 10]} />
          <meshStandardMaterial color="#123934" roughness={0.7} />
        </mesh>
        {[
          { pos: [0, 2.15, 0], r: 0.95, c: THEME.colors.deepEmerald },
          { pos: [-0.65, 1.85, 0.2], r: 0.65, c: THEME.colors.emeraldHighlight },
          { pos: [0.65, 1.85, -0.15], r: 0.65, c: THEME.colors.aqua },
        ].map((leaf, idx) => (
          <mesh key={idx} position={leaf.pos}>
            <icosahedronGeometry args={[leaf.r, 1]} />
            <meshStandardMaterial
              color={leaf.c}
              emissive={THEME.colors.champagneGold}
              emissiveIntensity={0.68}
              roughness={0.35}
            />
          </mesh>
        ))}
      </group>

      {/* Glowing Cake Pedestal */}
      <mesh position={[0, -0.68, -115.6]} receiveShadow>
        <cylinderGeometry args={[1.05, 1.15, 0.12, 28]} />
        <meshStandardMaterial
          color={THEME.colors.deepEmerald}
          emissive={THEME.colors.champagneGold}
          emissiveIntensity={0.35}
        />
      </mesh>

      {/* Rising 3D Birthday Cake */}
      <group ref={cakeRef} position={[0, -0.18, -115.6]}>
        <mesh position={[0, -0.36, 0]} receiveShadow>
          <cylinderGeometry args={[0.78, 0.78, 0.06, 24]} />
          <meshStandardMaterial color={THEME.colors.champagneGold} metalness={0.6} roughness={0.25} />
        </mesh>
        <mesh position={[0, -0.16, 0]} castShadow>
          <cylinderGeometry args={[0.58, 0.6, 0.34, 24]} />
          <meshStandardMaterial color="#FCE9C2" roughness={0.45} />
        </mesh>
        <mesh position={[0, 0.14, 0]} castShadow>
          <cylinderGeometry args={[0.4, 0.42, 0.28, 24]} />
          <meshStandardMaterial color="#FAD2DC" roughness={0.42} />
        </mesh>
        {[-0.14, 0, 0.14].map((x, idx) => (
          <group key={idx} position={[x, 0.4, 0]}>
            <mesh>
              <cylinderGeometry args={[0.025, 0.025, 0.22, 8]} />
              <meshStandardMaterial color={['#548CCB', '#E85D75', '#4C9B76'][idx]} />
            </mesh>
            <mesh position={[0, 0.15, 0]}>
              <sphereGeometry args={[0.04, 8, 8]} />
              <meshStandardMaterial
                color="#D69A32"
                emissive="#D69A32"
                emissiveIntensity={1.6}
                toneMapped={false}
              />
            </mesh>
          </group>
        ))}
      </group>

      {/* Upward-Floating Balloons */}
      <group ref={balloonsRef}>
        {balloonSpecs.map((b, idx) => (
          <mesh key={idx} position={[b.x, 1.0, b.z]} scale={[0.85, 1.1, 0.85]} castShadow>
            <sphereGeometry args={[0.2, 14, 14]} />
            <meshStandardMaterial color={b.color} roughness={0.25} />
          </mesh>
        ))}
      </group>

      {/* Falling Golden Confetti */}
      <points ref={confettiRef} geometry={confettiData.geo}>
        <pointsMaterial
          color={THEME.colors.champagneGold}
          size={0.095}
          transparent
          opacity={0.92}
          depthWrite={false}
          blending={THREE.AdditiveBlending}
        />
      </points>

      {/* Butterflies & Glowing Stars */}
      <group ref={butterfliesRef}>
        {[
          [-1.5, 1.25, -115.8, '#A5E6D3'],
          [1.55, 1.35, -115.8, '#D6B98C'],
          [-1.1, 1.85, -116.8, '#D6B98C'],
          [1.1, 1.9, -116.8, '#E85D75'],
        ].map(([x, y, z, col], idx) => (
          <mesh key={idx} position={[x, y, z]}>
            <octahedronGeometry args={[0.12, 0]} />
            <meshStandardMaterial
              color={col}
              emissive={col}
              emissiveIntensity={1.15}
              toneMapped={false}
            />
          </mesh>
        ))}
      </group>
    </group>
  );
});

/**
 * Phase 8 3D Scene: "The Final Surprise"
 * Midnight emerald reflective garden, floating 3D writing props,
 * interactive 3D envelope + parchment, and final birthday celebration stage.
 */
export default function FinaleUniverse() {
  const { currentPhase, finaleStage, perfSettings } = useExperience();
  const isPhaseActive = currentPhase === PHASES.FINALE;
  const isCelebration = isPhaseActive && finaleStage === 'celebration';

  return (
    <group>
      {/* Reflective Midnight Emerald Floor */}
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, -0.74, -116.5]} receiveShadow={perfSettings.shadows}>
        <circleGeometry args={[5.4, 48]} />
        {perfSettings.enableReflector ? (
          <MeshReflectorMaterial
            blur={[240, 80]}
            resolution={perfSettings.reflectorResolution}
            mixBlur={0.8}
            mixStrength={1.9}
            roughness={0.2}
            color="#092421"
            metalness={0.68}
            mirror={0.74}
          />
        ) : (
          <meshStandardMaterial color="#092421" metalness={0.78} roughness={0.2} envMapIntensity={1.35} />
        )}
      </mesh>

      {/* Glowing Garden Flowers */}
      {[
        [-2.8, -0.64, -115.6],
        [-2.1, -0.64, -117.8],
        [2.1, -0.64, -117.8],
        [2.8, -0.64, -115.6],
      ].map((pos, idx) => (
        <mesh key={idx} position={pos}>
          <dodecahedronGeometry args={[0.14, 0]} />
          <meshStandardMaterial
            color={THEME.colors.aqua}
            emissive={THEME.colors.emeraldHighlight}
            emissiveIntensity={isCelebration ? 1.4 : 0.85}
            toneMapped={false}
          />
        </mesh>
      ))}

      {!isCelebration && (
        <>
          <Envelope3D />
          <Letter3DProps
            isPhaseActive={isPhaseActive}
            isWriting={finaleStage === 'reading'}
          />
        </>
      )}

      {isCelebration && <CelebrationStage />}

      <pointLight
        position={[0, 2.8, -114.5]}
        color={isCelebration ? THEME.colors.champagneGold : THEME.colors.emeraldHighlight}
        intensity={isCelebration ? 2.9 : 1.4}
        distance={16}
        decay={2}
      />
    </group>
  );
}
