import { memo, useMemo, useRef } from 'react';
import { useFrame } from '@react-three/fiber';
import { RoundedBox } from '@react-three/drei';
import { THEME } from '../config/theme';
import { useReducedMotion } from '../hooks/useReducedMotion';
import { getWoodTexture } from '../utils/proceduralTextures';
import {
  RealisticButterfly3D,
  RealisticRose3D,
  RealisticTree3D,
  SculptedHeart3D,
  SupportingHands3D,
} from './shared/RealisticModels';

/**
 * Realistic 3D symbolic sculptures for each of the 7 Friendship Journey milestones.
 */
const JourneySymbol = memo(function JourneySymbol({ type, isActive }) {
  const groupRef = useRef();
  const prefersReducedMotion = useReducedMotion();
  const woodTex = useMemo(() => getWoodTexture(), []);
  const glow = isActive ? 1.2 : 0.65;

  useFrame(({ clock }) => {
    if (!groupRef.current || prefersReducedMotion) return;
    const t = clock.getElapsedTime();
    if (type === 'twoLights' || type === 'familyBond' || type === 'joiningPaths') {
      groupRef.current.rotation.y = Math.sin(t * 0.6) * 0.22;
    } else if (type === 'emeraldTree') {
      groupRef.current.rotation.y = Math.sin(t * 0.4) * 0.06;
    }
  });

  switch (type) {
    /* 1. FIRST BENCH: Realistic classroom desk and chairs */
    case 'bench':
      return (
        <group ref={groupRef} position={[0, 0.12, 0]}>
          {/* Wooden Classroom Desk */}
          <RoundedBox args={[0.76, 0.045, 0.36]} radius={0.01} position={[0, 0.32, 0.08]} castShadow>
            <meshStandardMaterial map={woodTex} color="#7c563a" roughness={0.65} />
          </RoundedBox>
          {/* Tiny Closed Notebook on Desk */}
          <RoundedBox args={[0.18, 0.02, 0.22]} radius={0.005} position={[-0.14, 0.355, 0.08]} rotation={[0, 0.18, 0]}>
            <meshStandardMaterial color={THEME.colors.deepEmerald} roughness={0.45} />
          </RoundedBox>
          {/* Desk Metal Legs */}
          {[-0.32, 0.32].map((x) =>
            [-0.04, 0.2].map((z, idx) => (
              <mesh key={`${x}-${idx}`} position={[x, 0.16, z]}>
                <cylinderGeometry args={[0.014, 0.014, 0.32, 8]} />
                <meshStandardMaterial color={THEME.colors.champagneGold} metalness={0.8} roughness={0.28} />
              </mesh>
            ))
          )}
          {/* Two Classroom Chairs Behind Desk */}
          {[-0.2, 0.2].map((x) => (
            <group key={x} position={[x, 0.18, -0.22]}>
              <RoundedBox args={[0.24, 0.03, 0.22]} radius={0.008}>
                <meshStandardMaterial map={woodTex} color="#6b4830" roughness={0.65} />
              </RoundedBox>
              <RoundedBox args={[0.24, 0.18, 0.025]} radius={0.008} position={[0, 0.15, -0.1]}>
                <meshStandardMaterial map={woodTex} color="#6b4830" roughness={0.65} />
              </RoundedBox>
              {[-0.09, 0.09].map((lx) => (
                <mesh key={lx} position={[lx, -0.09, 0]}>
                  <cylinderGeometry args={[0.01, 0.01, 0.18, 6]} />
                  <meshStandardMaterial color={THEME.colors.champagneGold} metalness={0.75} />
                </mesh>
              ))}
            </group>
          ))}
        </group>
      );

    /* 2. BEAUTIFUL BEGINNING: Realistic flowers and butterflies */
    case 'twoLights':
      return (
        <group ref={groupRef} position={[0, 0.24, 0]}>
          <RealisticRose3D position={[-0.18, 0.04, 0.06]} scale={0.9} petalColor={THEME.colors.roseGold} />
          <RealisticRose3D position={[0.18, 0.08, -0.05]} scale={0.85} petalColor={THEME.colors.warmIvory} />
          <RealisticButterfly3D position={[-0.1, 0.34, 0.14]} scale={0.75} color={THEME.colors.champagneGold} />
          <RealisticButterfly3D position={[0.2, 0.38, 0.08]} scale={0.68} color={THEME.colors.roseGold} />
        </group>
      );

    /* 3. GROWING CLOSER: Interlinked friendship rings */
    case 'joiningPaths':
      return (
        <group ref={groupRef} position={[0, 0.34, 0]}>
          <mesh position={[-0.14, 0, 0]} rotation={[0.4, 0.35, 0]} castShadow>
            <torusGeometry args={[0.22, 0.038, 12, 32]} />
            <meshStandardMaterial
              color={THEME.colors.champagneGold}
              metalness={0.88}
              roughness={0.18}
              emissive={THEME.colors.champagneGold}
              emissiveIntensity={glow * 0.25}
            />
          </mesh>
          <mesh position={[0.14, 0, 0.05]} rotation={[-0.4, -0.35, 0]} castShadow>
            <torusGeometry args={[0.22, 0.038, 12, 32]} />
            <meshStandardMaterial
              color={THEME.colors.emeraldHighlight}
              metalness={0.75}
              roughness={0.2}
              emissive={THEME.colors.emeraldHighlight}
              emissiveIntensity={glow * 0.25}
            />
          </mesh>
        </group>
      );

    /* 4. ALWAYS BY MY SIDE: Supporting hands sculpture */
    case 'sideBySide':
      return (
        <group ref={groupRef} position={[0, 0.28, 0]}>
          <SupportingHands3D scale={1.15} />
          <SculptedHeart3D position={[0, 0.18, 0.04]} scale={0.42} color={THEME.colors.champagneGold} emissiveIntensity={glow * 0.45} />
        </group>
      );

    /* 5. MY SAFE SPACE: Elegant glass heart */
    case 'safeShelter':
      return (
        <group ref={groupRef} position={[0, 0.38, 0]}>
          <SculptedHeart3D scale={0.95} color={THEME.colors.aqua} glass />
          <mesh position={[0, -0.24, 0]} rotation={[Math.PI / 2, 0, 0]}>
            <torusGeometry args={[0.34, 0.015, 8, 32]} />
            <meshStandardMaterial color={THEME.colors.champagneGold} metalness={0.85} roughness={0.22} />
          </mesh>
        </group>
      );

    /* 6. A BOND LIKE FAMILY: Interconnected heart sculpture */
    case 'familyBond':
      return (
        <group ref={groupRef} position={[0, 0.36, 0]}>
          <SculptedHeart3D position={[0, 0.14, 0]} scale={0.55} color={THEME.colors.champagneGold} emissiveIntensity={glow * 0.4} />
          <SculptedHeart3D position={[-0.2, -0.08, 0.08]} scale={0.46} color={THEME.colors.aqua} emissiveIntensity={glow * 0.4} />
          <SculptedHeart3D position={[0.2, -0.08, -0.06]} scale={0.42} color="#E85D75" emissiveIntensity={glow * 0.4} />
        </group>
      );

    /* 7. STRONGER EVERY DAY: Realistic tree with detailed leaves and roots */
    case 'emeraldTree':
      return (
        <group ref={groupRef} position={[0, 0.1, 0]}>
          <RealisticTree3D scale={0.72} glowIntensity={glow * 0.3} />
        </group>
      );

    default:
      return null;
  }
});

export default JourneySymbol;
