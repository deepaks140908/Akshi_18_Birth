import { memo, useRef } from 'react';
import { useFrame } from '@react-three/fiber';
import { THEME } from '../../config/theme';
import { useReducedMotion } from '../../hooks/useReducedMotion';
import { RealisticRose3D } from './RealisticModels';

/**
 * Reusable Royal Golden Gala architectural backdrop:
 * Champagne-gold ballroom arches, crystal chandelier drops, warm bokeh lights,
 * and ruby/rose-gold floral pedestals.
 */
const GalaDecor = memo(function GalaDecor({ position = [0, 0, 0], scale = 1 }) {
  const crystalsRef = useRef();
  const prefersReducedMotion = useReducedMotion();

  useFrame(({ clock }) => {
    if (!crystalsRef.current || prefersReducedMotion) return;
    const t = clock.getElapsedTime();
    crystalsRef.current.position.y = Math.sin(t * 0.65) * 0.04;
  });

  return (
    <group position={position} scale={scale}>
      {/* Champagne-Gold Architectural Ballroom Arch */}
      <mesh position={[0, -0.45, -4.2]}>
        <torusGeometry args={[4.4, 0.045, 8, 48, Math.PI]} />
        <meshStandardMaterial
          color={THEME.colors.antiqueGold}
          metalness={0.85}
          roughness={0.22}
          emissive={THEME.colors.deepGold}
          emissiveIntensity={0.25}
        />
      </mesh>
      <mesh position={[0, -0.45, -4.35]}>
        <torusGeometry args={[4.68, 0.02, 8, 48, Math.PI]} />
        <meshStandardMaterial
          color={THEME.colors.champagneGold}
          metalness={0.88}
          roughness={0.18}
        />
      </mesh>

      {/* Crystal Chandelier Drops & Warm Bokeh Lights */}
      <group ref={crystalsRef}>
        {[
          [-2.8, 3.1, -3.5],
          [-1.5, 3.6, -3.8],
          [0, 3.9, -4.0],
          [1.5, 3.6, -3.8],
          [2.8, 3.1, -3.5],
        ].map(([x, y, z], idx) => (
          <group key={idx} position={[x, y, z]}>
            <mesh position={[0, 0.25, 0]}>
              <cylinderGeometry args={[0.008, 0.008, 0.5, 6]} />
              <meshStandardMaterial color={THEME.colors.champagneGold} metalness={0.85} />
            </mesh>
            <mesh>
              <octahedronGeometry args={[0.13, 0]} />
              <meshPhysicalMaterial
                color={THEME.colors.pearlIvory}
                transmission={0.78}
                transparent
                roughness={0.08}
                ior={1.55}
              />
            </mesh>
            <mesh position={[0, -0.22, 0]}>
              <sphereGeometry args={[0.045, 8, 8]} />
              <meshStandardMaterial
                color={THEME.colors.liquidGold}
                emissive={THEME.colors.liquidGold}
                emissiveIntensity={1.4}
                toneMapped={false}
              />
            </mesh>
          </group>
        ))}
      </group>

      {/* Ruby & Rose-Gold Floral Marble Plinths */}
      {[-3.4, 3.4].map((x, idx) => (
        <group key={idx} position={[x, -0.55, -2.4]}>
          <mesh position={[0, 0.2, 0]}>
            <cylinderGeometry args={[0.32, 0.36, 0.55, 16]} />
            <meshStandardMaterial color={THEME.colors.velvetBlack} metalness={0.45} roughness={0.3} />
          </mesh>
          <mesh position={[0, 0.49, 0]} rotation={[Math.PI / 2, 0, 0]}>
            <torusGeometry args={[0.32, 0.015, 8, 24]} />
            <meshStandardMaterial color={THEME.colors.champagneGold} metalness={0.85} />
          </mesh>
          <RealisticRose3D position={[0, 0.65, 0]} scale={0.9} petalColor={THEME.colors.rubyBurgundy} />
          <RealisticRose3D position={[0.16, 0.58, 0.1]} scale={0.68} petalColor={THEME.colors.roseGold} />
        </group>
      ))}
    </group>
  );
});

export default GalaDecor;
