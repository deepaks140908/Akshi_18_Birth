import { memo, useMemo, useRef, useState } from 'react';
import { useFrame } from '@react-three/fiber';
import { Text } from '@react-three/drei';
import * as THREE from 'three';
import { THEME } from '../config/theme';
import { useReducedMotion } from '../hooks/useReducedMotion';
import { createSeededRandom } from '../utils/random';
import { RealisticRose3D, SculptedHeart3D, Star5Point3D } from './shared/RealisticModels';

/**
 * Symbolic 3D finial crowning each decorative lantern.
 */
function LanternSymbol({ symbol, color, intensity }) {
  switch (symbol) {
    case 'star':
    case 'spark':
      return <Star5Point3D position={[0, 0.42, 0]} scale={0.42} color={color} emissiveIntensity={intensity * 0.6} />;
    case 'heart':
      return <SculptedHeart3D position={[0, 0.42, 0]} scale={0.38} color={color} emissiveIntensity={intensity * 0.6} />;
    case 'sun':
      return <RealisticRose3D position={[0, 0.4, 0]} scale={0.45} petalColor={color} withStem={false} />;
    default:
      return (
        <mesh position={[0, 0.4, 0]}>
          <torusGeometry args={[0.075, 0.016, 8, 20]} />
          <meshStandardMaterial color={color} metalness={0.85} roughness={0.2} />
        </mesh>
      );
  }
}

/**
 * Realistic decorative 3D Promise Lantern with framed glass cage, vertical ribs,
 * beveled roof & base, symbolic finial, and emerging golden particles.
 */
const PromiseLantern = memo(function PromiseLantern({
  promise,
  index,
  isPhaseActive,
  isSelected,
  isOpened,
  isDimmed,
  onSelect,
}) {
  const groupRef = useRef();
  const particlesRef = useRef();
  const [hovered, setHovered] = useState(false);
  const prefersReducedMotion = useReducedMotion();

  const particleGeo = useMemo(() => {
    const rand = createSeededRandom(700 + index * 17);
    const count = 22;
    const pos = new Float32Array(count * 3);
    for (let i = 0; i < count; i++) {
      pos[i * 3] = (rand() - 0.5) * 0.95;
      pos[i * 3 + 1] = (rand() - 0.5) * 0.95;
      pos[i * 3 + 2] = (rand() - 0.5) * 0.95;
    }
    const geo = new THREE.BufferGeometry();
    geo.setAttribute('position', new THREE.BufferAttribute(pos, 3));
    return geo;
  }, [index]);

  useFrame(({ clock }, delta) => {
    if (!groupRef.current) return;
    const t = clock.getElapsedTime();

    const floatY =
      !isPhaseActive || prefersReducedMotion
        ? 0
        : Math.sin(t * 1.15 + index * 1.1) * 0.065;

    const targetPos = isSelected
      ? [0, 1.38, -96.2]
      : [promise.position[0], promise.position[1] + floatY, promise.position[2]];

    const smooth = prefersReducedMotion ? 1 : 1 - Math.exp(-5.0 * delta);
    groupRef.current.position.x = THREE.MathUtils.lerp(groupRef.current.position.x, targetPos[0], smooth);
    groupRef.current.position.y = THREE.MathUtils.lerp(groupRef.current.position.y, targetPos[1], smooth);
    groupRef.current.position.z = THREE.MathUtils.lerp(groupRef.current.position.z, targetPos[2], smooth);

    const targetScale = isSelected ? 1.22 : hovered ? 1.08 : isDimmed ? 0.9 : 1.0;
    const s = THREE.MathUtils.lerp(groupRef.current.scale.x, targetScale, smooth);
    groupRef.current.scale.setScalar(s);

    if (isPhaseActive && !prefersReducedMotion) {
      groupRef.current.rotation.y += delta * (isSelected ? 0.45 : 0.16);
    }

    if (particlesRef.current && isSelected && !prefersReducedMotion) {
      particlesRef.current.rotation.y = t * 0.6;
      particlesRef.current.position.y = Math.sin(t * 1.6) * 0.06;
    }
  });

  const emissiveIntensity = isSelected
    ? 1.5
    : hovered
      ? 1.2
      : isOpened
        ? 0.95
        : isDimmed
          ? 0.25
          : 0.68;

  return (
    <group
      ref={groupRef}
      position={promise.position}
      onPointerOver={(e) => {
        if (!isPhaseActive) return;
        e.stopPropagation();
        setHovered(true);
        document.body.style.cursor = 'pointer';
      }}
      onPointerOut={(e) => {
        e.stopPropagation();
        setHovered(false);
        document.body.style.cursor = 'auto';
      }}
      onClick={(e) => {
        if (!isPhaseActive) return;
        e.stopPropagation();
        onSelect(index);
      }}
    >
      {/* Pagoda Roof & Finial */}
      <mesh position={[0, 0.28, 0]}>
        <coneGeometry args={[0.28, 0.14, 6]} />
        <meshStandardMaterial color={THEME.colors.deepEmerald} roughness={0.35} metalness={0.25} />
      </mesh>
      <mesh position={[0, 0.22, 0]}>
        <cylinderGeometry args={[0.25, 0.26, 0.04, 6]} />
        <meshStandardMaterial color={THEME.colors.champagneGold} metalness={0.85} roughness={0.25} />
      </mesh>

      {/* Base */}
      <mesh position={[0, -0.25, 0]}>
        <cylinderGeometry args={[0.24, 0.18, 0.06, 6]} />
        <meshStandardMaterial color={THEME.colors.champagneGold} metalness={0.85} roughness={0.25} />
      </mesh>

      {/* 6 Vertical Golden Frame Ribs */}
      {[0, 1, 2, 3, 4, 5].map((i) => {
        const ang = (i * Math.PI * 2) / 6;
        return (
          <mesh key={i} position={[Math.cos(ang) * 0.21, 0, Math.sin(ang) * 0.21]}>
            <cylinderGeometry args={[0.012, 0.012, 0.44, 6]} />
            <meshStandardMaterial color={THEME.colors.champagneGold} metalness={0.85} roughness={0.22} />
          </mesh>
        );
      })}

      {/* Warm Glowing Inner Glass Core */}
      <mesh>
        <cylinderGeometry args={[0.17, 0.17, 0.38, 12]} />
        <meshStandardMaterial
          color={promise.color}
          emissive={promise.color}
          emissiveIntensity={emissiveIntensity}
          roughness={0.2}
          transparent
          opacity={isDimmed ? 0.42 : 0.9}
          toneMapped={false}
        />
      </mesh>

      {/* Symbolic Finial */}
      <LanternSymbol symbol={promise.symbol} color={THEME.colors.champagneGold} intensity={emissiveIntensity} />

      {/* Number Badge */}
      <Text
        position={[0, -0.4, 0.2]}
        fontSize={0.09}
        color={THEME.colors.textMain}
        anchorX="center"
        fillOpacity={isDimmed ? 0.3 : 0.9}
      >
        {promise.number}
      </Text>

      {/* Emerging Golden Particles on Open */}
      {isSelected && (
        <points ref={particlesRef} geometry={particleGeo}>
          <pointsMaterial
            color={THEME.colors.champagneGold}
            size={0.055}
            transparent
            opacity={0.88}
            depthWrite={false}
            blending={THREE.AdditiveBlending}
          />
        </points>
      )}

      {(isSelected || hovered) && (
        <pointLight
          position={[0, 0, 0.25]}
          color={promise.color}
          intensity={isSelected ? 2.1 : 1.1}
          distance={5}
          decay={2}
        />
      )}
    </group>
  );
});

export default PromiseLantern;
