import { memo, useMemo, useRef } from 'react';
import { useFrame } from '@react-three/fiber';
import { RoundedBox } from '@react-three/drei';
import * as THREE from 'three';
import { THEME } from '../config/theme';
import { PHASES } from '../config/phases';
import { useReducedMotion } from '../hooks/useReducedMotion';

/**
 * Lightweight miniature LOD 3D hero objects for each of the 8 major sections.
 * Matches the visual identity of the full section environments while staying
 * fast on Intel i3 / integrated graphics.
 */
const SectionMiniature3D = memo(function SectionMiniature3D({ phaseId, isHovered }) {
  const rootRef = useRef();
  const prefersReducedMotion = useReducedMotion();

  const journeyPathGeo = useMemo(() => {
    const curve = new THREE.CatmullRomCurve3([
      new THREE.Vector3(-0.65, -0.15, 0.35),
      new THREE.Vector3(-0.15, 0.0, 0.05),
      new THREE.Vector3(0.3, 0.12, -0.15),
      new THREE.Vector3(0.68, 0.22, -0.35),
    ]);
    return new THREE.TubeGeometry(curve, 20, 0.028, 6, false);
  }, []);

  useFrame(({ clock }, delta) => {
    if (!rootRef.current || prefersReducedMotion) return;
    const t = clock.getElapsedTime();
    rootRef.current.position.y = Math.sin(t * 1.4) * 0.06;
    const targetSpeed = isHovered ? 0.95 : 0.32;
    rootRef.current.rotation.y += delta * targetSpeed;
  });

  const renderMiniature = () => {
    switch (phaseId) {
      /* 1. Birthday Opening: 3D Birthday Cake with Candles & Gift Box */
      case PHASES.OPENING:
        return (
          <group position={[-0.15, -0.2, 0]}>
            <mesh position={[0, 0.12, 0]}>
              <cylinderGeometry args={[0.48, 0.5, 0.24, 18]} />
              <meshStandardMaterial color="#F3EDE2" roughness={0.45} />
            </mesh>
            <mesh position={[0, 0.35, 0]}>
              <cylinderGeometry args={[0.34, 0.36, 0.22, 18]} />
              <meshStandardMaterial color={THEME.colors.deepEmerald} roughness={0.4} />
            </mesh>
            <mesh position={[0, 0.56, 0]}>
              <cylinderGeometry args={[0.025, 0.025, 0.18, 8]} />
              <meshStandardMaterial color="#FFFDF7" />
            </mesh>
            <mesh position={[0, 0.68, 0]}>
              <coneGeometry args={[0.03, 0.08, 8]} />
              <meshStandardMaterial color="#FFB347" emissive="#FF8C24" emissiveIntensity={1.6} />
            </mesh>
            {/* Tiny Emerald Gift Box Beside Cake */}
            <RoundedBox args={[0.32, 0.26, 0.32]} radius={0.03} position={[0.68, 0.12, 0.12]}>
              <meshStandardMaterial color={THEME.colors.deepEmerald} roughness={0.3} />
            </RoundedBox>
            <mesh position={[0.68, 0.12, 0.12]}>
              <boxGeometry args={[0.33, 0.27, 0.06]} />
              <meshStandardMaterial color={THEME.colors.champagneGold} metalness={0.85} roughness={0.2} />
            </mesh>
          </group>
        );

      /* 2. Our Memory Universe: Floating 3D Glass Photo Frame */
      case PHASES.MEMORIES:
      case PHASES.WELCOME:
        return (
          <group>
            <RoundedBox args={[0.88, 1.12, 0.08]} radius={0.05}>
              <meshPhysicalMaterial
                color={THEME.colors.deepEmerald}
                transmission={0.68}
                transparent
                roughness={0.12}
                ior={1.48}
              />
            </RoundedBox>
            <mesh position={[0, 0, 0.045]}>
              <planeGeometry args={[0.68, 0.92]} />
              <meshStandardMaterial color={THEME.colors.bgSecondary} roughness={0.4} />
            </mesh>
            <mesh position={[0, -0.48, 0.05]}>
              <boxGeometry args={[0.38, 0.015, 0.01]} />
              <meshStandardMaterial color={THEME.colors.champagneGold} emissive={THEME.colors.champagneGold} emissiveIntensity={0.6} />
            </mesh>
          </group>
        );

      /* 3. Our Friendship Journey: Miniature Golden Pathway & Glowing Milestones */
      case PHASES.JOURNEY:
        return (
          <group>
            <mesh geometry={journeyPathGeo}>
              <meshStandardMaterial
                color={THEME.colors.champagneGold}
                emissive={THEME.colors.champagneGold}
                emissiveIntensity={0.8}
              />
            </mesh>
            {[
              [-0.65, -0.15, 0.35],
              [-0.15, 0.0, 0.05],
              [0.3, 0.12, -0.15],
              [0.68, 0.22, -0.35],
            ].map((pos, idx) => (
              <mesh key={idx} position={pos}>
                <cylinderGeometry args={[0.14, 0.12, 0.06, 12]} />
                <meshStandardMaterial
                  color={THEME.colors.deepEmerald}
                  emissive={THEME.colors.emeraldHighlight}
                  emissiveIntensity={0.55}
                />
              </mesh>
            ))}
          </group>
        );

      /* 4. Why You're So Special: 3D Glass Heart Sculpture with Emerald Flowers */
      case PHASES.SPECIAL:
        return (
          <group>
            <mesh position={[-0.15, 0.15, 0]}>
              <sphereGeometry args={[0.2, 14, 14]} />
              <meshPhysicalMaterial color={THEME.colors.aqua} transmission={0.75} transparent roughness={0.1} />
            </mesh>
            <mesh position={[0.15, 0.15, 0]}>
              <sphereGeometry args={[0.2, 14, 14]} />
              <meshPhysicalMaterial color={THEME.colors.aqua} transmission={0.75} transparent roughness={0.1} />
            </mesh>
            <mesh position={[0, -0.1, 0]} rotation={[0, 0, Math.PI]}>
              <coneGeometry args={[0.33, 0.42, 14]} />
              <meshPhysicalMaterial color={THEME.colors.emeraldHighlight} transmission={0.75} transparent roughness={0.1} />
            </mesh>
            {[-0.45, 0.45].map((x, idx) => (
              <mesh key={idx} position={[x, -0.25, 0.15]}>
                <dodecahedronGeometry args={[0.12, 0]} />
                <meshStandardMaterial color={THEME.colors.champagneGold} emissive={THEME.colors.champagneGold} emissiveIntensity={0.5} />
              </mesh>
            ))}
          </group>
        );

      /* 5. A–Z Magical Book: Emerald Hardcover Book with Gold Embossed Trim */
      case PHASES.BOOK:
        return (
          <group rotation={[-0.3, 0.2, 0]}>
            <RoundedBox args={[0.88, 1.16, 0.18]} radius={0.03}>
              <meshStandardMaterial color="#12423B" roughness={0.28} metalness={0.2} />
            </RoundedBox>
            <mesh position={[0.445, 0, 0]}>
              <boxGeometry args={[0.01, 1.1, 0.14]} />
              <meshStandardMaterial color="#FAF8F3" />
            </mesh>
            <mesh position={[0, 0, 0.095]}>
              <ringGeometry args={[0.24, 0.27, 4]} />
              <meshStandardMaterial color={THEME.colors.champagneGold} metalness={0.85} roughness={0.2} />
            </mesh>
          </group>
        );

      /* 6. Akshi's Little World: Miniature Bed, Smartphone, TV & Star */
      case PHASES.LITTLE_WORLD:
        return (
          <group>
            <mesh position={[0, -0.24, 0]}>
              <cylinderGeometry args={[0.75, 0.65, 0.12, 20]} />
              <meshStandardMaterial color={THEME.colors.deepEmerald} roughness={0.4} />
            </mesh>
            {/* Bed */}
            <RoundedBox args={[0.42, 0.14, 0.34]} radius={0.03} position={[-0.3, -0.1, 0.15]}>
              <meshStandardMaterial color="#9670BD" />
            </RoundedBox>
            {/* Phone */}
            <RoundedBox args={[0.2, 0.36, 0.04]} radius={0.02} position={[0.28, 0.04, 0.15]}>
              <meshStandardMaterial color="#548CCB" emissive="#548CCB" emissiveIntensity={0.4} />
            </RoundedBox>
            {/* TV */}
            <RoundedBox args={[0.46, 0.28, 0.06]} radius={0.02} position={[0, 0.12, -0.25]}>
              <meshStandardMaterial color="#D69A32" emissive="#D69A32" emissiveIntensity={0.35} />
            </RoundedBox>
          </group>
        );

      /* 7. Our Friendship Promises: Glowing 3D Lantern */
      case PHASES.PROMISES:
        return (
          <group>
            <mesh position={[0, 0.28, 0]}>
              <cylinderGeometry args={[0.16, 0.24, 0.06, 12]} />
              <meshStandardMaterial color={THEME.colors.champagneGold} metalness={0.85} />
            </mesh>
            <mesh>
              <cylinderGeometry args={[0.22, 0.22, 0.48, 8]} />
              <meshStandardMaterial
                color={THEME.colors.champagneGold}
                emissive={THEME.colors.champagneGold}
                emissiveIntensity={1.1}
              />
            </mesh>
            <mesh position={[0, -0.28, 0]}>
              <cylinderGeometry args={[0.22, 0.14, 0.06, 12]} />
              <meshStandardMaterial color={THEME.colors.champagneGold} metalness={0.85} />
            </mesh>
          </group>
        );

      /* 8. Final Birthday Letter: Emerald Envelope, Gold Seal & Fountain Pen */
      case PHASES.FINALE:
        return (
          <group rotation={[-0.2, 0, 0]}>
            <RoundedBox args={[1.05, 0.7, 0.06]} radius={0.025}>
              <meshStandardMaterial color="#13423B" roughness={0.45} />
            </RoundedBox>
            <mesh position={[0, 0.05, 0.04]} rotation={[Math.PI / 2, 0, 0]}>
              <cylinderGeometry args={[0.1, 0.1, 0.03, 12]} />
              <meshStandardMaterial color={THEME.colors.champagneGold} metalness={0.8} />
            </mesh>
            {/* Pen */}
            <mesh position={[0.48, 0.15, 0.14]} rotation={[0, 0, -0.45]}>
              <cylinderGeometry args={[0.028, 0.02, 0.65, 10]} />
              <meshStandardMaterial color={THEME.colors.champagneGold} metalness={0.88} roughness={0.2} />
            </mesh>
          </group>
        );

      default:
        return null;
    }
  };

  return (
    <group ref={rootRef}>
      {renderMiniature()}
      <pointLight
        position={[0, 0.6, 0.8]}
        color={isHovered ? THEME.colors.aqua : THEME.colors.champagneGold}
        intensity={isHovered ? 1.8 : 1.0}
        distance={4}
        decay={2}
      />
    </group>
  );
});

export default SectionMiniature3D;
