import { memo, useMemo, useRef, useState } from 'react';
import { useFrame } from '@react-three/fiber';
import { Text } from '@react-three/drei';
import * as THREE from 'three';
import { THEME } from '../config/theme';
import { useReducedMotion } from '../hooks/useReducedMotion';
import { createSeededRandom } from '../utils/random';

/**
 * Symbolic 3D icon crowning or glowing inside each lantern.
 */
function LanternSymbol({ symbol, color, intensity }) {
  switch (symbol) {
    case 'shield':
      return (
        <mesh position={[0, 0.34, 0]}>
          <cylinderGeometry args={[0.08, 0.03, 0.14, 6]} />
          <meshStandardMaterial color={color} emissive={color} emissiveIntensity={intensity} toneMapped={false} />
        </mesh>
      );
    case 'sun':
      return (
        <mesh position={[0, 0.34, 0]}>
          <sphereGeometry args={[0.075, 12, 12]} />
          <meshStandardMaterial color={color} emissive={color} emissiveIntensity={intensity} toneMapped={false} />
        </mesh>
      );
    case 'star':
    case 'spark':
      return (
        <mesh position={[0, 0.34, 0]}>
          <octahedronGeometry args={[0.085, 0]} />
          <meshStandardMaterial color={color} emissive={color} emissiveIntensity={intensity} toneMapped={false} />
        </mesh>
      );
    case 'wave':
      return (
        <mesh position={[0, 0.34, 0]} rotation={[Math.PI / 3, 0, 0]}>
          <torusGeometry args={[0.07, 0.018, 8, 20]} />
          <meshStandardMaterial color={color} emissive={color} emissiveIntensity={intensity} toneMapped={false} />
        </mesh>
      );
    case 'wing':
      return (
        <mesh position={[0, 0.34, 0]} rotation={[0, 0, Math.PI / 4]}>
          <coneGeometry args={[0.07, 0.16, 4]} />
          <meshStandardMaterial color={color} emissive={color} emissiveIntensity={intensity} toneMapped={false} />
        </mesh>
      );
    case 'heart':
    default:
      return (
        <mesh position={[0, 0.34, 0]}>
          <dodecahedronGeometry args={[0.08, 0]} />
          <meshStandardMaterial color={color} emissive={color} emissiveIntensity={intensity} toneMapped={false} />
        </mesh>
      );
  }
}

/**
 * Individual interactive 3D Promise Lantern with unique silhouette,
 * symbolic icon, floating animation, emerging particles, and focus-to-camera glide.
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
    ? 1.75
    : hovered
      ? 1.35
      : isOpened
        ? 1.05
        : isDimmed
          ? 0.28
          : 0.72;

  const renderShape = () => {
    switch (promise.shape) {
      case 'cylinder':
        return <cylinderGeometry args={[0.19, 0.19, 0.44, 14]} />;
      case 'sphere':
        return <sphereGeometry args={[0.24, 16, 16]} />;
      case 'octahedron':
        return <octahedronGeometry args={[0.26, 0]} />;
      case 'prism':
        return <cylinderGeometry args={[0.22, 0.22, 0.44, 6]} />;
      case 'diamond':
        return <coneGeometry args={[0.24, 0.48, 6]} />;
      case 'pagoda':
        return <cylinderGeometry args={[0.14, 0.25, 0.46, 8]} />;
      case 'lotus':
      default:
        return <dodecahedronGeometry args={[0.24, 0]} />;
    }
  };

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
      {/* Top & Bottom Champagne-Gold Caps */}
      <mesh position={[0, 0.25, 0]}>
        <cylinderGeometry args={[0.16, 0.22, 0.05, 12]} />
        <meshStandardMaterial color={THEME.colors.champagneGold} metalness={0.85} roughness={0.25} />
      </mesh>
      <mesh position={[0, -0.25, 0]}>
        <cylinderGeometry args={[0.2, 0.14, 0.05, 12]} />
        <meshStandardMaterial color={THEME.colors.champagneGold} metalness={0.85} roughness={0.25} />
      </mesh>

      {/* Unique Glowing Lantern Body */}
      <mesh castShadow>
        {renderShape()}
        <meshStandardMaterial
          color={promise.color}
          emissive={promise.color}
          emissiveIntensity={emissiveIntensity}
          roughness={0.22}
          transparent
          opacity={isDimmed ? 0.45 : 0.92}
          toneMapped={false}
        />
      </mesh>

      {/* Symbolic Top Icon */}
      <LanternSymbol symbol={promise.symbol} color={THEME.colors.champagneGold} intensity={emissiveIntensity} />

      {/* Number Badge */}
      <Text
        position={[0, -0.4, 0.18]}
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

      {/* Dynamic Lantern PointLight when Hovered or Selected */}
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
