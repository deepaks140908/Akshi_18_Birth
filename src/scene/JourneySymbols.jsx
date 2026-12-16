import { memo, useMemo, useRef } from 'react';
import { useFrame } from '@react-three/fiber';
import * as THREE from 'three';
import { THEME } from '../config/theme';
import { useReducedMotion } from '../hooks/useReducedMotion';

/**
 * Lightweight procedural 3D symbolic illustrations for each of the 7 milestones.
 */
const JourneySymbol = memo(function JourneySymbol({ type, isActive }) {
  const groupRef = useRef();
  const prefersReducedMotion = useReducedMotion();
  const glow = isActive ? 1.5 : 0.85;

  const joiningGeos = useMemo(() => {
    if (type !== 'joiningPaths') return null;
    const c1 = new THREE.CatmullRomCurve3([
      new THREE.Vector3(-0.32, 0.05, 0.28),
      new THREE.Vector3(-0.14, 0.14, 0.04),
      new THREE.Vector3(0, 0.22, -0.26),
    ]);
    const c2 = new THREE.CatmullRomCurve3([
      new THREE.Vector3(0.32, 0.05, 0.28),
      new THREE.Vector3(0.14, 0.14, 0.04),
      new THREE.Vector3(0, 0.22, -0.26),
    ]);
    return [
      new THREE.TubeGeometry(c1, 20, 0.022, 8, false),
      new THREE.TubeGeometry(c2, 20, 0.022, 8, false),
    ];
  }, [type]);

  useFrame(({ clock }) => {
    if (!groupRef.current || prefersReducedMotion) return;
    const t = clock.getElapsedTime();
    if (type === 'twoLights' || type === 'familyBond') {
      groupRef.current.rotation.y = t * 0.45;
    } else if (type === 'emeraldTree') {
      groupRef.current.rotation.y = Math.sin(t * 0.4) * 0.08;
    }
  });

  switch (type) {
    case 'bench':
      return (
        <group ref={groupRef} position={[0, 0.12, 0]}>
          {/* Seat */}
          <mesh position={[0, 0.18, 0.03]} castShadow>
            <boxGeometry args={[0.68, 0.045, 0.26]} />
            <meshStandardMaterial color={THEME.colors.deepEmerald} roughness={0.3} metalness={0.35} />
          </mesh>
          {/* Backrest */}
          <mesh position={[0, 0.36, -0.09]} rotation={[-0.12, 0, 0]} castShadow>
            <boxGeometry args={[0.68, 0.14, 0.04]} />
            <meshStandardMaterial color={THEME.colors.deepEmerald} roughness={0.3} metalness={0.35} />
          </mesh>
          {/* Champagne-gold legs */}
          {[-0.26, 0.26].map((x) => (
            <group key={x} position={[x, 0.1, 0]}>
              <mesh position={[0, 0, 0.1]}>
                <cylinderGeometry args={[0.016, 0.016, 0.22, 8]} />
                <meshStandardMaterial
                  color={THEME.colors.champagneGold}
                  emissive={THEME.colors.champagneGold}
                  emissiveIntensity={glow * 0.35}
                  metalness={0.85}
                  roughness={0.22}
                />
              </mesh>
              <mesh position={[0, 0.11, -0.09]}>
                <cylinderGeometry args={[0.016, 0.016, 0.44, 8]} />
                <meshStandardMaterial
                  color={THEME.colors.champagneGold}
                  emissive={THEME.colors.champagneGold}
                  emissiveIntensity={glow * 0.35}
                  metalness={0.85}
                  roughness={0.22}
                />
              </mesh>
            </group>
          ))}
        </group>
      );

    case 'twoLights':
      return (
        <group ref={groupRef} position={[0, 0.38, 0]}>
          <mesh position={[-0.16, 0.04, 0]}>
            <sphereGeometry args={[0.095, 16, 16]} />
            <meshStandardMaterial
              color={THEME.colors.champagneGold}
              emissive={THEME.colors.champagneGold}
              emissiveIntensity={glow * 1.15}
              toneMapped={false}
            />
          </mesh>
          <mesh position={[0.16, -0.02, 0]}>
            <sphereGeometry args={[0.088, 16, 16]} />
            <meshStandardMaterial
              color={THEME.colors.aqua}
              emissive={THEME.colors.aqua}
              emissiveIntensity={glow * 1.15}
              toneMapped={false}
            />
          </mesh>
        </group>
      );

    case 'joiningPaths':
      return (
        <group ref={groupRef} position={[0, 0.14, 0]}>
          {joiningGeos && (
            <>
              <mesh geometry={joiningGeos[0]}>
                <meshStandardMaterial
                  color={THEME.colors.champagneGold}
                  emissive={THEME.colors.champagneGold}
                  emissiveIntensity={glow}
                  toneMapped={false}
                />
              </mesh>
              <mesh geometry={joiningGeos[1]}>
                <meshStandardMaterial
                  color={THEME.colors.aqua}
                  emissive={THEME.colors.emeraldHighlight}
                  emissiveIntensity={glow}
                  toneMapped={false}
                />
              </mesh>
            </>
          )}
          <mesh position={[0, 0.22, -0.26]}>
            <sphereGeometry args={[0.055, 14, 14]} />
            <meshStandardMaterial
              color={THEME.colors.champagneGold}
              emissive={THEME.colors.champagneGold}
              emissiveIntensity={glow * 1.2}
              toneMapped={false}
            />
          </mesh>
        </group>
      );

    case 'sideBySide':
      return (
        <group ref={groupRef} position={[0, 0.12, 0]}>
          {[
            { x: -0.14, h: 0.44, color: THEME.colors.champagneGold },
            { x: 0.14, h: 0.42, color: THEME.colors.aqua },
          ].map((item, idx) => (
            <group key={idx} position={[item.x, item.h / 2, 0]}>
              <mesh castShadow>
                <cylinderGeometry args={[0.055, 0.08, item.h, 12]} />
                <meshPhysicalMaterial
                  color={THEME.colors.deepEmerald}
                  transmission={0.6}
                  transparent
                  roughness={0.15}
                  ior={1.45}
                />
              </mesh>
              <mesh position={[0, item.h / 2 + 0.06, 0]}>
                <sphereGeometry args={[0.065, 14, 14]} />
                <meshStandardMaterial
                  color={item.color}
                  emissive={item.color}
                  emissiveIntensity={glow}
                  toneMapped={false}
                />
              </mesh>
            </group>
          ))}
        </group>
      );

    case 'safeShelter':
      return (
        <group ref={groupRef} position={[0, 0.12, 0]}>
          {/* Glass sanctuary dome */}
          <mesh position={[0, 0.05, 0]}>
            <sphereGeometry args={[0.36, 20, 14, 0, Math.PI * 2, 0, Math.PI * 0.52]} />
            <meshPhysicalMaterial
              color={THEME.colors.emeraldHighlight}
              transmission={0.78}
              transparent
              roughness={0.1}
              ior={1.48}
              thickness={0.4}
            />
          </mesh>
          {/* Champagne-gold base ring */}
          <mesh position={[0, 0.05, 0]} rotation={[Math.PI / 2, 0, 0]}>
            <torusGeometry args={[0.36, 0.015, 8, 32]} />
            <meshStandardMaterial
              color={THEME.colors.champagneGold}
              emissive={THEME.colors.champagneGold}
              emissiveIntensity={glow * 0.8}
              toneMapped={false}
            />
          </mesh>
          {/* Warm inner core light */}
          <mesh position={[0, 0.16, 0]}>
            <octahedronGeometry args={[0.09, 0]} />
            <meshStandardMaterial
              color={THEME.colors.champagneGold}
              emissive={THEME.colors.champagneGold}
              emissiveIntensity={glow * 1.2}
              toneMapped={false}
            />
          </mesh>
        </group>
      );

    case 'familyBond':
      return (
        <group ref={groupRef} position={[0, 0.36, 0]}>
          {[
            { pos: [0, 0.14, 0], r: 0.08, color: THEME.colors.champagneGold },
            { pos: [-0.17, -0.06, 0.08], r: 0.072, color: THEME.colors.aqua },
            { pos: [0.17, -0.06, -0.08], r: 0.064, color: THEME.colors.emeraldHighlight },
          ].map((node, idx) => (
            <mesh key={idx} position={node.pos}>
              <octahedronGeometry args={[node.r, 1]} />
              <meshStandardMaterial
                color={node.color}
                emissive={node.color}
                emissiveIntensity={glow * 1.1}
                toneMapped={false}
              />
            </mesh>
          ))}
          <mesh rotation={[Math.PI / 2, 0, 0]}>
            <torusGeometry args={[0.18, 0.009, 8, 32]} />
            <meshStandardMaterial
              color={THEME.colors.champagneGold}
              emissive={THEME.colors.champagneGold}
              emissiveIntensity={glow * 0.75}
              toneMapped={false}
            />
          </mesh>
        </group>
      );

    case 'emeraldTree':
      return (
        <group ref={groupRef} position={[0, 0.12, 0]}>
          {/* Sculpted trunk */}
          <mesh position={[0, 0.22, 0]} castShadow>
            <cylinderGeometry args={[0.035, 0.065, 0.44, 8]} />
            <meshStandardMaterial color={THEME.colors.deepEmerald} roughness={0.6} />
          </mesh>
          {/* Canopy clusters */}
          {[
            { pos: [0, 0.56, 0], r: 0.22, c: THEME.colors.emeraldHighlight },
            { pos: [-0.15, 0.44, 0.08], r: 0.15, c: THEME.colors.aqua },
            { pos: [0.16, 0.45, -0.06], r: 0.15, c: THEME.colors.emeraldHighlight },
          ].map((leaf, idx) => (
            <mesh key={idx} position={leaf.pos}>
              <icosahedronGeometry args={[leaf.r, 1]} />
              <meshStandardMaterial
                color={leaf.c}
                emissive={THEME.colors.deepEmerald}
                emissiveIntensity={glow * 0.45}
                roughness={0.35}
                transparent
                opacity={0.92}
              />
            </mesh>
          ))}
          {/* Golden leaves */}
          {[
            [-0.2, 0.58, 0.12],
            [0.19, 0.56, 0.1],
            [0.02, 0.72, -0.08],
            [-0.08, 0.46, -0.16],
          ].map((pos, idx) => (
            <mesh key={idx} position={pos}>
              <sphereGeometry args={[0.034, 8, 8]} />
              <meshStandardMaterial
                color={THEME.colors.champagneGold}
                emissive={THEME.colors.champagneGold}
                emissiveIntensity={glow * 1.25}
                toneMapped={false}
              />
            </mesh>
          ))}
        </group>
      );

    default:
      return null;
  }
});

export default JourneySymbol;
