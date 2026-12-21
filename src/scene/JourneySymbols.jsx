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
    /* 1. FIRST BENCH: Clearly visible wooden bench with legs above terrain + spaced flower garden */
    case 'bench':
      return (
        <group ref={groupRef} position={[0, 0.06, 0]} scale={1.12}>
          {/* Wooden Park / Classroom Bench with clearly visible legs */}
          <group position={[0, 0, -0.04]}>
            {/* Four Bench Legs */}
            {[-0.46, 0.46].map((lx) =>
              [-0.14, 0.16].map((lz, idx) => (
                <mesh key={`leg-${lx}-${idx}`} position={[lx, 0.17, lz]} castShadow>
                  <boxGeometry args={[0.055, 0.34, 0.055]} />
                  <meshStandardMaterial color={THEME.colors.deepForest} roughness={0.62} />
                </mesh>
              ))
            )}
            {/* Slatted Wooden Seat */}
            {[-0.08, 0.02, 0.12].map((sz, idx) => (
              <RoundedBox
                key={`seat-${idx}`}
                args={[1.06, 0.042, 0.085]}
                radius={0.008}
                position={[0, 0.35, sz]}
                castShadow
              >
                <meshStandardMaterial map={woodTex} color={THEME.colors.woodenBrown} roughness={0.64} />
              </RoundedBox>
            ))}
            {/* Slatted Backrest + Supports */}
            {[-0.44, 0.44].map((bx) => (
              <mesh key={`backpost-${bx}`} position={[bx, 0.54, -0.18]} rotation={[-0.14, 0, 0]}>
                <boxGeometry args={[0.048, 0.42, 0.048]} />
                <meshStandardMaterial color={THEME.colors.deepForest} roughness={0.62} />
              </mesh>
            ))}
            {[0.52, 0.66].map((by, idx) => (
              <RoundedBox
                key={`back-${idx}`}
                args={[1.06, 0.085, 0.04]}
                radius={0.008}
                position={[0, by, -0.19 - idx * 0.02]}
                rotation={[-0.14, 0, 0]}
                castShadow
              >
                <meshStandardMaterial map={woodTex} color={THEME.colors.woodenBrown} roughness={0.64} />
              </RoundedBox>
            ))}
          </group>

          {/* Spaced Flowers Around Bench (never intersecting bench legs) */}
          <RealisticRose3D position={[-0.76, 0.18, 0.34]} scale={0.62} petalColor={THEME.colors.flowerYellow} />
          <RealisticRose3D position={[0.76, 0.18, 0.34]} scale={0.6} petalColor={THEME.colors.softOrange} />
          <RealisticRose3D position={[-0.72, 0.18, -0.38]} scale={0.55} petalColor={THEME.colors.roseGold} />
          <RealisticButterfly3D position={[0.52, 0.84, 0.24]} scale={0.62} color={THEME.colors.flowerYellow} />
        </group>
      );

    /* 2. BEAUTIFUL BEGINNING: Charming flower arrangement with growing plant & butterflies */
    case 'twoLights':
      return (
        <group ref={groupRef} position={[0, 0.22, 0]} scale={1.18}>
          <RealisticRose3D position={[-0.28, 0.08, 0.14]} scale={0.95} petalColor={THEME.colors.roseGold} />
          <RealisticRose3D position={[0.28, 0.12, -0.08]} scale={0.9} petalColor={THEME.colors.flowerYellow} />
          <RealisticRose3D position={[0.0, 0.16, 0.24]} scale={0.82} petalColor={THEME.colors.cloudWhite} />
          <RealisticButterfly3D position={[-0.18, 0.56, 0.22]} scale={0.78} color={THEME.colors.champagneGold} />
          <RealisticButterfly3D position={[0.26, 0.64, 0.12]} scale={0.72} color={THEME.colors.roseGold} />
        </group>
      );

    /* 3. GROWING CLOSER: Two connected natural elements symbolizing friendship */
    case 'joiningPaths':
      return (
        <group ref={groupRef} position={[0, 0.44, 0]} scale={1.24}>
          <mesh position={[-0.16, 0, 0]} rotation={[0.4, 0.35, 0]} castShadow>
            <torusGeometry args={[0.25, 0.044, 12, 32]} />
            <meshStandardMaterial
              color={THEME.colors.champagneGold}
              metalness={0.88}
              roughness={0.18}
              emissive={THEME.colors.champagneGold}
              emissiveIntensity={glow * 0.25}
            />
          </mesh>
          <mesh position={[0.16, 0, 0.05]} rotation={[-0.4, -0.35, 0]} castShadow>
            <torusGeometry args={[0.25, 0.044, 12, 32]} />
            <meshStandardMaterial
              color={THEME.colors.emeraldHighlight}
              metalness={0.75}
              roughness={0.2}
              emissive={THEME.colors.emeraldHighlight}
              emissiveIntensity={glow * 0.25}
            />
          </mesh>
          <RealisticRose3D position={[0, -0.18, 0.22]} scale={0.62} petalColor={THEME.colors.roseGold} />
        </group>
      );

    /* 4. ALWAYS BY MY SIDE: Supporting hands sculpture */
    case 'sideBySide':
      return (
        <group ref={groupRef} position={[0, 0.34, 0]} scale={1.28}>
          <SupportingHands3D scale={1.15} />
          <SculptedHeart3D position={[0, 0.2, 0.04]} scale={0.46} color={THEME.colors.champagneGold} emissiveIntensity={glow * 0.45} />
        </group>
      );

    /* 5. MY SAFE SPACE: Peaceful little garden with resting spot & glass heart */
    case 'safeShelter':
      return (
        <group ref={groupRef} position={[0, 0.06, 0]} scale={1.15}>
          {/* Cozy Garden Resting Seat */}
          <RoundedBox args={[0.68, 0.06, 0.34]} radius={0.015} position={[0, 0.22, -0.14]} castShadow>
            <meshStandardMaterial map={woodTex} color={THEME.colors.woodenBrown} roughness={0.62} />
          </RoundedBox>
          {[-0.26, 0.26].map((sx) => (
            <mesh key={sx} position={[sx, 0.11, -0.14]}>
              <boxGeometry args={[0.06, 0.22, 0.28]} />
              <meshStandardMaterial color={THEME.colors.deepForest} roughness={0.6} />
            </mesh>
          ))}
          {/* Sculpted Glass Heart resting safely above */}
          <SculptedHeart3D position={[0, 0.56, 0.08]} scale={0.85} color={THEME.colors.aqua} glass />
          <RealisticRose3D position={[-0.64, 0.16, 0.24]} scale={0.58} petalColor={THEME.colors.cloudWhite} />
          <RealisticRose3D position={[0.64, 0.16, 0.24]} scale={0.58} petalColor={THEME.colors.flowerYellow} />
        </group>
      );

    /* 6. A BOND LIKE FAMILY: Warm interconnected family heart arrangement */
    case 'familyBond':
      return (
        <group ref={groupRef} position={[0, 0.44, 0]} scale={1.25}>
          <SculptedHeart3D position={[0, 0.18, 0]} scale={0.62} color={THEME.colors.champagneGold} emissiveIntensity={glow * 0.4} />
          <SculptedHeart3D position={[-0.24, -0.08, 0.08]} scale={0.5} color={THEME.colors.aqua} emissiveIntensity={glow * 0.4} />
          <SculptedHeart3D position={[0.24, -0.08, -0.06]} scale={0.46} color="#E85D75" emissiveIntensity={glow * 0.4} />
        </group>
      );

    /* 7. STRONGER EVERY DAY: Growing friendship tree with wildflowers */
    case 'emeraldTree':
      return (
        <group ref={groupRef} position={[0, 0.06, 0]}>
          <RealisticTree3D scale={1.06} glowIntensity={glow * 0.35} />
          <RealisticRose3D position={[-0.62, 0.16, 0.38]} scale={0.58} petalColor={THEME.colors.flowerYellow} />
          <RealisticRose3D position={[0.62, 0.16, 0.36]} scale={0.58} petalColor={THEME.colors.roseGold} />
        </group>
      );

    default:
      return null;
  }
});

export default JourneySymbol;
