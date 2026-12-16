import { memo, useMemo, useRef } from 'react';
import { useFrame } from '@react-three/fiber';
import { RoundedBox } from '@react-three/drei';
import { THEME } from '../config/theme';
import { useReducedMotion } from '../hooks/useReducedMotion';

/**
 * Five lightweight procedural 3D quality displays, each with its own unique subtle animation.
 */
const SpecialDisplayObject = memo(function SpecialDisplayObject({ type, isActive }) {
  const animRef = useRef();
  const ring1Ref = useRef();
  const ring2Ref = useRef();
  const prefersReducedMotion = useReducedMotion();
  const glow = isActive ? 1.55 : 0.9;

  const outerPetals = useMemo(() => [0, 1, 2, 3, 4, 5].map((i) => (i * Math.PI * 2) / 6), []);
  const innerPetals = useMemo(() => [0, 1, 2, 3, 4].map((i) => (i * Math.PI * 2) / 5), []);

  useFrame(({ clock }) => {
    if (prefersReducedMotion) return;
    const t = clock.getElapsedTime();

    if (type === 'emeraldFlower' && animRef.current) {
      animRef.current.rotation.y = t * 0.25;
      const breath = 1 + Math.sin(t * 1.4) * 0.045;
      animRef.current.scale.setScalar(breath);
    } else if (type === 'protectiveLight') {
      if (ring1Ref.current) ring1Ref.current.rotation.y = t * 0.55;
      if (ring2Ref.current) ring2Ref.current.rotation.x = -t * 0.42;
    } else if (type === 'connectedObjects' && animRef.current) {
      animRef.current.rotation.y = Math.sin(t * 0.7) * 0.28;
      animRef.current.position.y = 0.42 + Math.sin(t * 1.3) * 0.04;
    } else if (type === 'plushTeddy' && animRef.current) {
      animRef.current.position.y = 0.14 + Math.abs(Math.sin(t * 1.8)) * 0.04;
      animRef.current.rotation.z = Math.sin(t * 1.4) * 0.05;
    } else if (type === 'twinPillars' && animRef.current) {
      animRef.current.position.y = 0.14 + Math.sin(t * 0.9) * 0.025;
    }
  });

  switch (type) {
    /* A. A BEAUTIFUL HEART – Glowing emerald flower */
    case 'emeraldFlower':
      return (
        <group ref={animRef} position={[0, 0.28, 0]}>
          {outerPetals.map((angle, idx) => (
            <mesh
              key={`outer-${idx}`}
              position={[Math.cos(angle) * 0.19, 0.04, Math.sin(angle) * 0.19]}
              rotation={[0.72, -angle, 0]}
            >
              <coneGeometry args={[0.09, 0.28, 5]} />
              <meshStandardMaterial
                color={THEME.colors.emeraldHighlight}
                emissive={THEME.colors.deepEmerald}
                emissiveIntensity={glow * 0.85}
                roughness={0.22}
                transparent
                opacity={0.92}
              />
            </mesh>
          ))}
          {innerPetals.map((angle, idx) => (
            <mesh
              key={`inner-${idx}`}
              position={[Math.cos(angle) * 0.1, 0.11, Math.sin(angle) * 0.1]}
              rotation={[0.42, -angle, 0]}
            >
              <coneGeometry args={[0.065, 0.22, 5]} />
              <meshStandardMaterial
                color={THEME.colors.aqua}
                emissive={THEME.colors.emeraldHighlight}
                emissiveIntensity={glow}
                roughness={0.2}
                transparent
                opacity={0.95}
                toneMapped={false}
              />
            </mesh>
          ))}
          <mesh position={[0, 0.16, 0]}>
            <sphereGeometry args={[0.065, 16, 16]} />
            <meshStandardMaterial
              color={THEME.colors.champagneGold}
              emissive={THEME.colors.champagneGold}
              emissiveIntensity={glow * 1.25}
              toneMapped={false}
            />
          </mesh>
        </group>
      );

    /* B. MY SECOND MOTHER – Warm glowing protective light around a delicate glass object */
    case 'protectiveLight':
      return (
        <group position={[0, 0.44, 0]}>
          {/* Delicate glass core */}
          <mesh>
            <octahedronGeometry args={[0.17, 2]} />
            <meshPhysicalMaterial
              color={THEME.colors.aqua}
              transmission={0.82}
              transparent
              roughness={0.08}
              ior={1.5}
              thickness={0.5}
            />
          </mesh>
          {/* Warm inner glow */}
          <mesh>
            <sphereGeometry args={[0.075, 14, 14]} />
            <meshStandardMaterial
              color={THEME.colors.champagneGold}
              emissive={THEME.colors.champagneGold}
              emissiveIntensity={glow * 1.3}
              toneMapped={false}
            />
          </mesh>
          {/* Protective halo rings */}
          <mesh ref={ring1Ref} rotation={[0.45, 0, 0.2]}>
            <torusGeometry args={[0.32, 0.012, 8, 40]} />
            <meshStandardMaterial
              color={THEME.colors.champagneGold}
              emissive={THEME.colors.champagneGold}
              emissiveIntensity={glow * 0.95}
              toneMapped={false}
            />
          </mesh>
          <mesh ref={ring2Ref} rotation={[-0.5, 0.3, -0.25]}>
            <torusGeometry args={[0.26, 0.01, 8, 36]} />
            <meshStandardMaterial
              color={THEME.colors.aqua}
              emissive={THEME.colors.emeraldHighlight}
              emissiveIntensity={glow * 0.85}
              toneMapped={false}
            />
          </mesh>
        </group>
      );

    /* C. A GOOD SISTER – Two elegant connected glowing objects */
    case 'connectedObjects':
      return (
        <group ref={animRef} position={[0, 0.42, 0]}>
          <mesh position={[-0.19, 0.05, 0]}>
            <octahedronGeometry args={[0.13, 1]} />
            <meshStandardMaterial
              color={THEME.colors.champagneGold}
              emissive={THEME.colors.champagneGold}
              emissiveIntensity={glow * 1.05}
              roughness={0.2}
              toneMapped={false}
            />
          </mesh>
          <mesh position={[0.19, -0.02, 0]}>
            <octahedronGeometry args={[0.12, 1]} />
            <meshStandardMaterial
              color={THEME.colors.aqua}
              emissive={THEME.colors.emeraldHighlight}
              emissiveIntensity={glow * 1.05}
              roughness={0.2}
              toneMapped={false}
            />
          </mesh>
          {/* Connecting golden bridge */}
          <mesh rotation={[0, 0, Math.PI / 2 - 0.18]}>
            <cylinderGeometry args={[0.012, 0.012, 0.36, 8]} />
            <meshStandardMaterial
              color={THEME.colors.champagneGold}
              emissive={THEME.colors.champagneGold}
              emissiveIntensity={glow * 0.9}
              toneMapped={false}
            />
          </mesh>
        </group>
      );

    /* D. OUR LITTLE CHILD – Cute 3D plush teddy bear with a tiny emerald gift */
    case 'plushTeddy':
      return (
        <group ref={animRef} position={[0, 0.14, 0]}>
          {/* Body */}
          <mesh position={[0, 0.16, 0]} scale={[1, 1.08, 0.92]} castShadow>
            <sphereGeometry args={[0.16, 16, 16]} />
            <meshStandardMaterial color="#C8A97E" roughness={0.78} />
          </mesh>
          {/* Head */}
          <mesh position={[0, 0.39, 0.02]} castShadow>
            <sphereGeometry args={[0.145, 16, 16]} />
            <meshStandardMaterial color="#D6B98C" roughness={0.75} />
          </mesh>
          {/* Ears */}
          {[-0.11, 0.11].map((x) => (
            <mesh key={x} position={[x, 0.51, 0.01]}>
              <sphereGeometry args={[0.048, 12, 12]} />
              <meshStandardMaterial color="#C8A97E" roughness={0.78} />
            </mesh>
          ))}
          {/* Snout */}
          <mesh position={[0, 0.36, 0.14]} scale={[1.1, 0.85, 0.8]}>
            <sphereGeometry args={[0.045, 12, 12]} />
            <meshStandardMaterial color="#F3EDE2" roughness={0.7} />
          </mesh>
          {/* Eyes */}
          {[-0.052, 0.052].map((x) => (
            <mesh key={x} position={[x, 0.42, 0.138]}>
              <sphereGeometry args={[0.016, 8, 8]} />
              <meshStandardMaterial color="#071C1B" roughness={0.2} />
            </mesh>
          ))}
          {/* Arms holding tiny emerald gift */}
          {[-0.15, 0.15].map((x) => (
            <mesh key={x} position={[x, 0.2, 0.08]} rotation={[0.4, 0, x > 0 ? -0.45 : 0.45]}>
              <capsuleGeometry args={[0.038, 0.09, 6, 10]} />
              <meshStandardMaterial color="#C8A97E" roughness={0.78} />
            </mesh>
          ))}
          {/* Tiny emerald gift */}
          <group position={[0, 0.19, 0.17]}>
            <RoundedBox args={[0.13, 0.11, 0.13]} radius={0.015} smoothness={3}>
              <meshStandardMaterial
                color={THEME.colors.deepEmerald}
                emissive={THEME.colors.emeraldHighlight}
                emissiveIntensity={glow * 0.75}
                roughness={0.2}
              />
            </RoundedBox>
            <mesh>
              <boxGeometry args={[0.135, 0.115, 0.022]} />
              <meshStandardMaterial
                color={THEME.colors.champagneGold}
                emissive={THEME.colors.champagneGold}
                emissiveIntensity={glow * 0.6}
                metalness={0.85}
              />
            </mesh>
          </group>
        </group>
      );

    /* E. MY BIGGEST SUPPORT – Two glowing structures standing together */
    case 'twinPillars':
      return (
        <group ref={animRef} position={[0, 0.14, 0]}>
          {[
            { x: -0.15, h: 0.48, color: THEME.colors.emeraldHighlight },
            { x: 0.15, h: 0.44, color: THEME.colors.champagneGold },
          ].map((pillar, idx) => (
            <group key={idx} position={[pillar.x, pillar.h / 2, 0]}>
              <RoundedBox args={[0.13, pillar.h, 0.13]} radius={0.025} smoothness={3} castShadow>
                <meshPhysicalMaterial
                  color={THEME.colors.deepEmerald}
                  transmission={0.68}
                  transparent
                  roughness={0.12}
                  ior={1.48}
                />
              </RoundedBox>
              <mesh position={[0, pillar.h / 2 + 0.04, 0]}>
                <octahedronGeometry args={[0.055, 0]} />
                <meshStandardMaterial
                  color={pillar.color}
                  emissive={pillar.color}
                  emissiveIntensity={glow * 1.15}
                  toneMapped={false}
                />
              </mesh>
            </group>
          ))}
        </group>
      );

    default:
      return null;
  }
});

export default SpecialDisplayObject;
