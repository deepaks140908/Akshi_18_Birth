import { memo, useMemo, useRef, useState } from 'react';
import { useFrame } from '@react-three/fiber';
import { RoundedBox } from '@react-three/drei';
import * as THREE from 'three';
import { useReducedMotion } from '../../hooks/useReducedMotion';
import { createSeededRandom } from '../../utils/random';

/**
 * Reusable 3D heart built from spheres & cone-like rounded profile for lightweight rendering.
 */
function MiniHeart3D({ position = [0, 0, 0], scale = 1, color = '#E85D75' }) {
  return (
    <group position={position} scale={scale}>
      <mesh position={[-0.14, 0.12, 0]} castShadow>
        <sphereGeometry args={[0.18, 14, 14]} />
        <meshStandardMaterial color={color} roughness={0.28} metalness={0.12} />
      </mesh>
      <mesh position={[0.14, 0.12, 0]} castShadow>
        <sphereGeometry args={[0.18, 14, 14]} />
        <meshStandardMaterial color={color} roughness={0.28} metalness={0.12} />
      </mesh>
      <mesh position={[0, -0.08, 0]} rotation={[0, 0, Math.PI]} castShadow>
        <coneGeometry args={[0.3, 0.38, 14]} />
        <meshStandardMaterial color={color} roughness={0.28} metalness={0.12} />
      </mesh>
    </group>
  );
}

/**
 * 27 lightweight procedural 3D hero illustrations (A–Z + Final Birthday Cake).
 */
const PageHero3DModel = memo(function PageHero3DModel({ letter, accentColor }) {
  const rootRef = useRef();
  const sparklesRef = useRef();
  const confettiRef = useRef();
  const [hovered, setHovered] = useState(false);
  const prefersReducedMotion = useReducedMotion();

  const sparkleData = useMemo(() => {
    const rand = createSeededRandom((letter ? letter.charCodeAt(0) : 99) * 31);
    const count = letter === '★' ? 36 : 16;
    const positions = new Float32Array(count * 3);
    for (let i = 0; i < count; i++) {
      positions[i * 3] = (rand() - 0.5) * 2.4;
      positions[i * 3 + 1] = (rand() - 0.5) * 1.8;
      positions[i * 3 + 2] = (rand() - 0.5) * 1.2;
    }
    const geo = new THREE.BufferGeometry();
    geo.setAttribute('position', new THREE.BufferAttribute(positions, 3));
    return geo;
  }, [letter]);

  const confettiItems = useMemo(() => {
    if (letter !== '★') return [];
    const rand = createSeededRandom(2026);
    const colors = ['#E85D75', '#548CCB', '#4C9B76', '#D69A32', '#9670BD'];
    return Array.from({ length: 18 }, (_, i) => ({
      pos: [(rand() - 0.5) * 2.6, 0.2 + rand() * 1.4, (rand() - 0.5) * 1.2],
      rot: [rand() * Math.PI, rand() * Math.PI, 0],
      color: colors[i % colors.length],
    }));
  }, [letter]);

  useFrame(({ clock, pointer }, delta) => {
    const t = clock.getElapsedTime();
    const smooth = prefersReducedMotion ? 1 : 1 - Math.exp(-5 * delta);

    if (rootRef.current) {
      const floatY = prefersReducedMotion ? 0 : Math.sin(t * 1.4) * 0.08;
      rootRef.current.position.y = THREE.MathUtils.lerp(rootRef.current.position.y, floatY, smooth);

      const targetRotY = prefersReducedMotion ? 0.25 : pointer.x * 0.45 + Math.sin(t * 0.55) * 0.22;
      const targetRotX = prefersReducedMotion ? 0.1 : -pointer.y * 0.2 + 0.08;
      rootRef.current.rotation.y = THREE.MathUtils.lerp(rootRef.current.rotation.y, targetRotY, smooth);
      rootRef.current.rotation.x = THREE.MathUtils.lerp(rootRef.current.rotation.x, targetRotX, smooth);

      const targetScale = hovered ? 1.07 : 1.0;
      const s = THREE.MathUtils.lerp(rootRef.current.scale.x, targetScale, smooth);
      rootRef.current.scale.setScalar(s);
    }

    if (sparklesRef.current && !prefersReducedMotion) {
      sparklesRef.current.rotation.y = t * 0.25;
    }

    if (confettiRef.current && !prefersReducedMotion) {
      confettiRef.current.rotation.y = -t * 0.2;
      confettiRef.current.position.y = Math.sin(t * 1.2) * 0.06;
    }
  });

  const renderObject = () => {
    switch (letter) {
      case 'A': // Floating glowing heart and helping hands
        return (
          <group>
            <MiniHeart3D position={[0, 0.25, 0]} scale={1.05} color={accentColor} />
            {[-0.48, 0.48].map((x, i) => (
              <mesh key={i} position={[x, -0.25, 0]} rotation={[0, 0, i === 0 ? -0.55 : 0.55]} castShadow>
                <capsuleGeometry args={[0.1, 0.48, 6, 12]} />
                <meshStandardMaterial color="#E6BC92" roughness={0.45} />
              </mesh>
            ))}
          </group>
        );
      case 'B': // 3D flower bouquet with tiny butterflies
        return (
          <group>
            {[
              [0, 0.25, 0, accentColor],
              [-0.36, 0.08, 0.12, '#FAD2DC'],
              [0.36, 0.08, 0.12, '#548CCB'],
            ].map(([x, y, z, col], i) => (
              <group key={i} position={[x, y, z]}>
                <mesh position={[0, -0.32, 0]}>
                  <cylinderGeometry args={[0.03, 0.03, 0.62, 8]} />
                  <meshStandardMaterial color="#4C9B76" roughness={0.5} />
                </mesh>
                <mesh castShadow>
                  <dodecahedronGeometry args={[0.2, 0]} />
                  <meshStandardMaterial color={col} roughness={0.3} />
                </mesh>
              </group>
            ))}
            <mesh position={[0.45, 0.52, 0.2]} rotation={[0.3, 0.4, 0.2]}>
              <octahedronGeometry args={[0.1, 0]} />
              <meshStandardMaterial color="#D69A32" emissive="#D69A32" emissiveIntensity={0.4} />
            </mesh>
          </group>
        );
      case 'C': // Cute teddy bear sitting on a floating pastel cloud
        return (
          <group>
            {/* Pastel cloud */}
            {[
              [0, -0.45, 0, 0.35],
              [-0.3, -0.48, 0.05, 0.26],
              [0.3, -0.48, 0.05, 0.26],
            ].map(([x, y, z, r], i) => (
              <mesh key={i} position={[x, y, z]} receiveShadow>
                <sphereGeometry args={[r, 14, 14]} />
                <meshStandardMaterial color="#FAD2DC" roughness={0.65} />
              </mesh>
            ))}
            {/* Teddy */}
            <mesh position={[0, -0.05, 0]} castShadow>
              <sphereGeometry args={[0.26, 16, 16]} />
              <meshStandardMaterial color="#D8A77A" roughness={0.7} />
            </mesh>
            <mesh position={[0, 0.34, 0.03]} castShadow>
              <sphereGeometry args={[0.23, 16, 16]} />
              <meshStandardMaterial color="#E6BC92" roughness={0.7} />
            </mesh>
            {[-0.18, 0.18].map((x) => (
              <mesh key={x} position={[x, 0.54, 0]}>
                <sphereGeometry args={[0.08, 10, 10]} />
                <meshStandardMaterial color="#D8A77A" roughness={0.7} />
              </mesh>
            ))}
          </group>
        );
      case 'D': // 3D sleeping moon, pillow and floating stars
        return (
          <group>
            <RoundedBox args={[0.95, 0.26, 0.55]} radius={0.1} position={[0, -0.35, 0]} castShadow>
              <meshStandardMaterial color="#FAD2DC" roughness={0.55} />
            </RoundedBox>
            <mesh position={[0.15, 0.25, 0]} rotation={[0, 0, -0.4]} castShadow>
              <torusGeometry args={[0.32, 0.1, 12, 24, Math.PI * 1.35]} />
              <meshStandardMaterial color="#D69A32" emissive="#D69A32" emissiveIntensity={0.35} />
            </mesh>
            {[
              [-0.48, 0.45, 0.1],
              [0.52, 0.12, 0.2],
            ].map((p, i) => (
              <mesh key={i} position={p}>
                <octahedronGeometry args={[0.09, 0]} />
                <meshStandardMaterial color={accentColor} emissive={accentColor} emissiveIntensity={0.5} />
              </mesh>
            ))}
          </group>
        );
      case 'E': // Tiny gift boxes and sparkling objects
        return (
          <group>
            <RoundedBox args={[0.56, 0.48, 0.56]} radius={0.04} position={[-0.18, -0.15, 0]} castShadow>
              <meshStandardMaterial color={accentColor} roughness={0.3} />
            </RoundedBox>
            <RoundedBox args={[0.36, 0.32, 0.36]} radius={0.03} position={[0.34, -0.22, 0.2]} castShadow>
              <meshStandardMaterial color="#D69A32" roughness={0.3} />
            </RoundedBox>
            <mesh position={[0.1, 0.42, 0.1]}>
              <octahedronGeometry args={[0.14, 0]} />
              <meshStandardMaterial color="#FCE9C2" emissive="#D69A32" emissiveIntensity={0.55} />
            </mesh>
          </group>
        );
      case 'F': // Friendship bracelet and glowing heart
      case 'R':
        return (
          <group>
            <mesh rotation={[0.45, 0.2, 0]} castShadow>
              <torusGeometry args={[0.48, 0.08, 12, 28]} />
              <meshStandardMaterial color={accentColor} roughness={0.35} />
            </mesh>
            {[0, 1, 2, 3].map((i) => {
              const ang = (i * Math.PI) / 2;
              return (
                <mesh key={i} position={[Math.cos(ang) * 0.48, Math.sin(ang) * 0.42, 0.15]}>
                  <sphereGeometry args={[0.09, 10, 10]} />
                  <meshStandardMaterial color={['#E85D75', '#D69A32', '#4C9B76', '#9670BD'][i]} />
                </mesh>
              );
            })}
            <MiniHeart3D position={[0, 0.05, 0]} scale={0.62} color="#E85D75" />
          </group>
        );
      case 'G': // Cute smiling flower garden
        return (
          <group>
            {[-0.42, 0, 0.42].map((x, idx) => (
              <group key={idx} position={[x, idx === 1 ? 0.12 : -0.08, 0]}>
                <mesh position={[0, -0.25, 0]}>
                  <cylinderGeometry args={[0.03, 0.03, 0.42, 8]} />
                  <meshStandardMaterial color="#4C9B76" />
                </mesh>
                <mesh castShadow>
                  <sphereGeometry args={[0.18, 14, 14]} />
                  <meshStandardMaterial color={idx === 1 ? '#D69A32' : accentColor} roughness={0.3} />
                </mesh>
              </group>
            ))}
          </group>
        );
      case 'H': // Floating sunshine and rainbow
      case 'W':
        return (
          <group>
            <mesh position={[0.25, 0.22, 0]} castShadow>
              <sphereGeometry args={[0.28, 18, 18]} />
              <meshStandardMaterial color="#D69A32" emissive="#D69A32" emissiveIntensity={0.4} />
            </mesh>
            {['#E85D75', '#D69A32', '#548CCB'].map((col, idx) => (
              <mesh key={col} position={[-0.15, -0.25, -0.1]}>
                <torusGeometry args={[0.52 - idx * 0.08, 0.035, 8, 24, Math.PI]} />
                <meshStandardMaterial color={col} roughness={0.4} />
              </mesh>
            ))}
          </group>
        );
      case 'I': // Small innocent character with stars
      case 'T':
        return (
          <group>
            <mesh position={[0, -0.12, 0]} castShadow>
              <capsuleGeometry args={[0.2, 0.26, 8, 14]} />
              <meshStandardMaterial color={accentColor} roughness={0.4} />
            </mesh>
            <mesh position={[0, 0.3, 0]} castShadow>
              <sphereGeometry args={[0.22, 16, 16]} />
              <meshStandardMaterial color="#FFE6D5" roughness={0.45} />
            </mesh>
            {[-0.48, 0.48].map((x, i) => (
              <mesh key={i} position={[x, 0.38, 0.1]}>
                <octahedronGeometry args={[0.11, 0]} />
                <meshStandardMaterial color="#D69A32" emissive="#D69A32" emissiveIntensity={0.45} />
              </mesh>
            ))}
          </group>
        );
      case 'J': // Butterfly and floating ribbons
        return (
          <group>
            {[-0.28, 0.28].map((x, i) => (
              <mesh key={i} position={[x, 0.12, 0]} rotation={[0.2, i === 0 ? 0.35 : -0.35, 0]} castShadow>
                <sphereGeometry args={[0.26, 14, 14]} scale={[1, 0.75, 0.2]} />
                <meshStandardMaterial color={accentColor} roughness={0.35} />
              </mesh>
            ))}
            <mesh position={[0, 0.05, 0.05]}>
              <capsuleGeometry args={[0.04, 0.38, 6, 10]} />
              <meshStandardMaterial color="#174B45" />
            </mesh>
          </group>
        );
      case 'K': // Miniature green garden with leaves
        return (
          <group>
            <mesh position={[0, -0.36, 0]} receiveShadow>
              <cylinderGeometry args={[0.58, 0.5, 0.14, 20]} />
              <meshStandardMaterial color="#4C9B76" roughness={0.4} />
            </mesh>
            {[-0.24, 0, 0.24].map((x, idx) => (
              <mesh key={idx} position={[x, 0.02 + (idx === 1 ? 0.15 : 0), 0]} rotation={[0.2, idx * 0.8, 0]} castShadow>
                <coneGeometry args={[0.16, 0.52, 6]} />
                <meshStandardMaterial color={idx === 1 ? '#75B9A7' : accentColor} roughness={0.35} />
              </mesh>
            ))}
          </group>
        );
      case 'L': // Tiny gifts, flowers and cute collectibles
        return (
          <group>
            <RoundedBox args={[0.45, 0.4, 0.45]} radius={0.04} position={[-0.2, -0.15, 0]} castShadow>
              <meshStandardMaterial color={accentColor} roughness={0.3} />
            </RoundedBox>
            <mesh position={[0.32, 0.12, 0.1]} castShadow>
              <octahedronGeometry args={[0.22, 0]} />
              <meshStandardMaterial color="#E85D75" roughness={0.2} />
            </mesh>
          </group>
        );
      case 'M': // Two supporting hands with a glowing heart
        return (
          <group>
            <MiniHeart3D position={[0, 0.28, 0]} scale={0.95} color="#E85D75" />
            <RoundedBox args={[0.92, 0.16, 0.42]} radius={0.06} position={[0, -0.26, 0]} castShadow>
              <meshStandardMaterial color={accentColor} roughness={0.35} />
            </RoundedBox>
          </group>
        );
      case 'N': // Floating chat bubbles
        return (
          <group>
            <RoundedBox args={[0.72, 0.44, 0.18]} radius={0.12} position={[-0.18, 0.22, 0]} castShadow>
              <meshStandardMaterial color={accentColor} roughness={0.35} />
            </RoundedBox>
            <RoundedBox args={[0.68, 0.42, 0.18]} radius={0.12} position={[0.22, -0.22, 0.18]} castShadow>
              <meshStandardMaterial color="#D69A32" roughness={0.35} />
            </RoundedBox>
          </group>
        );
      case 'O': // Two connected glowing rings
      case 'S':
        return (
          <group>
            <mesh position={[-0.24, 0.08, 0]} rotation={[0.3, 0.4, 0]} castShadow>
              <torusGeometry args={[0.3, 0.075, 12, 24]} />
              <meshStandardMaterial color={accentColor} roughness={0.25} />
            </mesh>
            <mesh position={[0.24, -0.05, 0.1]} rotation={[-0.3, -0.4, 0]} castShadow>
              <torusGeometry args={[0.3, 0.075, 12, 24]} />
              <meshStandardMaterial color="#E85D75" roughness={0.25} />
            </mesh>
          </group>
        );
      case 'P': // 3D gift box with a ribbon
      case 'X':
        return (
          <group>
            <RoundedBox args={[0.64, 0.56, 0.64]} radius={0.05} position={[0, -0.08, 0]} castShadow>
              <meshStandardMaterial color={accentColor} roughness={0.28} />
            </RoundedBox>
            <mesh position={[0, -0.08, 0]}>
              <boxGeometry args={[0.66, 0.58, 0.12]} />
              <meshStandardMaterial color="#D6B98C" metalness={0.65} roughness={0.25} />
            </mesh>
            <mesh position={[0, 0.28, 0]}>
              <torusGeometry args={[0.14, 0.04, 8, 16]} />
              <meshStandardMaterial color="#D6B98C" metalness={0.65} roughness={0.25} />
            </mesh>
          </group>
        );
      case 'Q': // Mini TV, headphones and popcorn
        return (
          <group>
            <RoundedBox args={[0.85, 0.56, 0.36]} radius={0.06} position={[0, 0.05, 0]} castShadow>
              <meshStandardMaterial color="#174B45" roughness={0.35} />
            </RoundedBox>
            <mesh position={[0, 0.05, 0.19]}>
              <planeGeometry args={[0.66, 0.4]} />
              <meshStandardMaterial color="#548CCB" emissive="#548CCB" emissiveIntensity={0.45} />
            </mesh>
            <mesh position={[0.52, -0.2, 0.22]} castShadow>
              <cylinderGeometry args={[0.14, 0.1, 0.24, 12]} />
              <meshStandardMaterial color="#E85D75" />
            </mesh>
          </group>
        );
      case 'U': // Two cute friendship characters
        return (
          <group>
            {[
              [-0.28, accentColor],
              [0.28, '#E85D75'],
            ].map(([x, col], idx) => (
              <group key={idx} position={[x, 0, 0]}>
                <mesh position={[0, -0.15, 0]} castShadow>
                  <capsuleGeometry args={[0.16, 0.24, 6, 12]} />
                  <meshStandardMaterial color={col} roughness={0.4} />
                </mesh>
                <mesh position={[0, 0.22, 0]} castShadow>
                  <sphereGeometry args={[0.18, 14, 14]} />
                  <meshStandardMaterial color="#FFE6D5" roughness={0.45} />
                </mesh>
              </group>
            ))}
          </group>
        );
      case 'V': // Glowing emerald star
        return (
          <mesh castShadow>
            <octahedronGeometry args={[0.48, 0]} />
            <meshStandardMaterial color="#4C9B76" emissive={accentColor} emissiveIntensity={0.45} roughness={0.2} />
          </mesh>
        );
      case 'Y': // Smiling cloud with a rainbow
        return (
          <group>
            {['#E85D75', '#D69A32', '#548CCB'].map((col, idx) => (
              <mesh key={col} position={[0, -0.1, -0.12]}>
                <torusGeometry args={[0.56 - idx * 0.08, 0.035, 8, 24, Math.PI]} />
                <meshStandardMaterial color={col} />
              </mesh>
            ))}
            {[
              [0, -0.22, 0.1, 0.28],
              [-0.24, -0.26, 0.1, 0.21],
              [0.24, -0.26, 0.1, 0.21],
            ].map(([x, y, z, r], i) => (
              <mesh key={i} position={[x, y, z]} castShadow>
                <sphereGeometry args={[r, 14, 14]} />
                <meshStandardMaterial color="#FFFFFF" roughness={0.5} />
              </mesh>
            ))}
          </group>
        );
      case 'Z': // Heart inside a decorative ribbon
        return (
          <group>
            <MiniHeart3D position={[0, 0.06, 0]} scale={0.95} color={accentColor} />
            <mesh rotation={[0.4, 0, -0.3]} castShadow>
              <torusGeometry args={[0.52, 0.04, 8, 32]} />
              <meshStandardMaterial color="#D69A32" metalness={0.65} roughness={0.25} />
            </mesh>
          </group>
        );
      case '★': // Elaborate 3D Birthday Cake + Balloons + Confetti + Stars
        return (
          <group>
            {/* Cake plate */}
            <mesh position={[0, -0.42, 0]} receiveShadow>
              <cylinderGeometry args={[0.72, 0.72, 0.06, 24]} />
              <meshStandardMaterial color="#D6B98C" metalness={0.55} roughness={0.28} />
            </mesh>
            {/* Bottom cake tier */}
            <mesh position={[0, -0.22, 0]} castShadow>
              <cylinderGeometry args={[0.54, 0.56, 0.34, 24]} />
              <meshStandardMaterial color="#FCE9C2" roughness={0.45} />
            </mesh>
            {/* Top cake tier */}
            <mesh position={[0, 0.08, 0]} castShadow>
              <cylinderGeometry args={[0.38, 0.4, 0.28, 24]} />
              <meshStandardMaterial color="#FAD2DC" roughness={0.42} />
            </mesh>
            {/* 3 Lit Candles */}
            {[-0.14, 0, 0.14].map((x, idx) => (
              <group key={idx} position={[x, 0.34, 0]}>
                <mesh>
                  <cylinderGeometry args={[0.025, 0.025, 0.22, 8]} />
                  <meshStandardMaterial color={['#548CCB', '#E85D75', '#4C9B76'][idx]} />
                </mesh>
                <mesh position={[0, 0.15, 0]}>
                  <sphereGeometry args={[0.036, 8, 8]} />
                  <meshStandardMaterial color="#D69A32" emissive="#D69A32" emissiveIntensity={1.2} />
                </mesh>
              </group>
            ))}
            {/* Floating Balloons */}
            {[
              [-0.78, 0.45, -0.15, '#E85D75'],
              [0.78, 0.52, -0.1, '#548CCB'],
              [0.58, 0.72, -0.25, '#9670BD'],
            ].map(([x, y, z, col], i) => (
              <mesh key={i} position={[x, y, z]} scale={[0.85, 1.08, 0.85]} castShadow>
                <sphereGeometry args={[0.17, 14, 14]} />
                <meshStandardMaterial color={col} roughness={0.25} />
              </mesh>
            ))}
            {/* Animated Confetti */}
            <group ref={confettiRef}>
              {confettiItems.map((item, idx) => (
                <mesh key={idx} position={item.pos} rotation={item.rot}>
                  <boxGeometry args={[0.055, 0.035, 0.01]} />
                  <meshStandardMaterial color={item.color} />
                </mesh>
              ))}
            </group>
          </group>
        );
      default:
        return null;
    }
  };

  return (
    <group>
      <group
        ref={rootRef}
        onPointerOver={() => setHovered(true)}
        onPointerOut={() => setHovered(false)}
      >
        {renderObject()}
      </group>

      <points ref={sparklesRef} geometry={sparkleData}>
        <pointsMaterial
          color={accentColor}
          size={0.055}
          transparent
          opacity={0.75}
          depthWrite={false}
        />
      </points>
    </group>
  );
});

export default PageHero3DModel;
