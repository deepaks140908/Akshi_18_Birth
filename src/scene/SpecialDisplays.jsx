import { memo, useRef } from 'react';
import { useFrame } from '@react-three/fiber';
import { THEME } from '../config/theme';
import { useReducedMotion } from '../hooks/useReducedMotion';
import {
  FriendshipBracelet3D,
  RealisticRose3D,
  RealisticTeddy3D,
  SculptedHeart3D,
  SupportingHands3D,
} from './shared/RealisticModels';

/**
 * Five realistic, meaningful 3D quality displays for "WHY YOU'RE SO SPECIAL",
 * each with its own subtle independent animation.
 */
const SpecialDisplayObject = memo(function SpecialDisplayObject({ type, isActive }) {
  const animRef = useRef();
  const ringRef = useRef();
  const prefersReducedMotion = useReducedMotion();
  const glow = isActive ? 1.15 : 0.65;

  useFrame(({ clock }) => {
    if (prefersReducedMotion) return;
    const t = clock.getElapsedTime();

    if (type === 'emeraldFlower' && animRef.current) {
      animRef.current.rotation.y = Math.sin(t * 0.4) * 0.25;
      animRef.current.position.y = 0.36 + Math.sin(t * 1.2) * 0.035;
    } else if (type === 'protectiveLight' && ringRef.current) {
      ringRef.current.rotation.y = t * 0.5;
    } else if (type === 'connectedObjects' && animRef.current) {
      animRef.current.rotation.y = Math.sin(t * 0.65) * 0.28;
      animRef.current.position.y = 0.4 + Math.sin(t * 1.2) * 0.035;
    } else if (type === 'plushTeddy' && animRef.current) {
      animRef.current.position.y = 0.14 + Math.abs(Math.sin(t * 1.6)) * 0.03;
      animRef.current.rotation.z = Math.sin(t * 1.2) * 0.04;
    } else if (type === 'twinPillars' && animRef.current) {
      animRef.current.position.y = 0.32 + Math.sin(t * 1.0) * 0.03;
    }
  });

  switch (type) {
    /* A. A BEAUTIFUL HEART – Realistic crystal heart with rose-gold & ivory flowers */
    case 'emeraldFlower':
      return (
        <group ref={animRef} position={[0, 0.36, 0]}>
          <SculptedHeart3D position={[0, 0.12, 0]} scale={0.85} color={THEME.colors.warmIvory} glass />
          <RealisticRose3D position={[-0.32, -0.06, 0.12]} scale={0.68} petalColor={THEME.colors.roseGold} />
          <RealisticRose3D position={[0.32, -0.06, 0.12]} scale={0.68} petalColor={THEME.colors.champagneGold} />
        </group>
      );

    /* B. MY SECOND MOTHER – Warm protective hands cradling a glowing heart/orb */
    case 'protectiveLight':
      return (
        <group position={[0, 0.32, 0]}>
          <SupportingHands3D scale={1.15} />
          <mesh position={[0, 0.16, 0]}>
            <sphereGeometry args={[0.14, 16, 16]} />
            <meshPhysicalMaterial color={THEME.colors.aqua} transmission={0.8} transparent roughness={0.08} />
          </mesh>
          <mesh ref={ringRef} position={[0, 0.16, 0]} rotation={[0.4, 0, 0.2]}>
            <torusGeometry args={[0.28, 0.012, 8, 32]} />
            <meshStandardMaterial color={THEME.colors.champagneGold} emissive={THEME.colors.champagneGold} emissiveIntensity={glow} />
          </mesh>
        </group>
      );

    /* C. A GOOD SISTER – Elegant intertwined friendship bracelets */
    case 'connectedObjects':
      return (
        <group ref={animRef} position={[0, 0.4, 0]}>
          <FriendshipBracelet3D
            position={[-0.14, 0.02, 0]}
            rotation={[0.35, 0.4, 0]}
            scale={0.78}
            beadColor={THEME.colors.roseGold}
          />
          <FriendshipBracelet3D
            position={[0.14, -0.02, 0.08]}
            rotation={[-0.35, -0.4, 0]}
            scale={0.78}
            beadColor={THEME.colors.warmIvory}
          />
        </group>
      );

    /* D. OUR LITTLE CHILD – Realistic teddy bear with soft fabric texture & tiny emerald gift */
    case 'plushTeddy':
      return (
        <group ref={animRef} position={[0, 0.14, 0]}>
          <RealisticTeddy3D scale={0.92} withGift />
        </group>
      );

    /* E. MY BIGGEST SUPPORT – Realistic supporting hands and glowing heart */
    case 'twinPillars':
      return (
        <group ref={animRef} position={[0, 0.32, 0]}>
          <SupportingHands3D scale={1.18} />
          <SculptedHeart3D
            position={[0, 0.2, 0.04]}
            scale={0.55}
            color={THEME.colors.champagneGold}
            emissiveIntensity={glow * 0.55}
          />
        </group>
      );

    default:
      return null;
  }
});

export default SpecialDisplayObject;
