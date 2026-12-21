import { memo, useEffect, useMemo, useRef, useState } from 'react';
import { useFrame } from '@react-three/fiber';
import { RoundedBox, Text } from '@react-three/drei';
import * as THREE from 'three';
import { THEME } from '../config/theme';
import { useReducedMotion } from '../hooks/useReducedMotion';

/**
 * Interactive 3D Floating Helium Promise Balloon with hanging string
 * and attached folded promise card.
 */
const PromiseBalloon = memo(function PromiseBalloon({
  promise,
  index,
  isSelected,
  isOpened,
  isDimmed,
  isCelebration,
  isPhaseActive,
  isMobileSingle = false,
  onSelect,
}) {
  const groupRef = useRef(null);
  const stringGroupRef = useRef(null);
  const cardRef = useRef(null);
  const [hovered, setHovered] = useState(false);
  const prefersReducedMotion = useReducedMotion();

  const targetPos = useMemo(() => new THREE.Vector3(), []);

  const materials = useMemo(
    () => ({
      balloon: new THREE.MeshPhysicalMaterial({
        color: promise.color,
        roughness: 0.22,
        metalness: 0.04,
        clearcoat: 0.88,
        clearcoatRoughness: 0.14,
        reflectivity: 0.75,
        transparent: true,
        opacity: 0.96,
      }),
      string: new THREE.MeshStandardMaterial({
        color: '#FFF9EC',
        roughness: 0.65,
        metalness: 0.1,
      }),
      card: new THREE.MeshStandardMaterial({
        color: '#FFFDF8',
        roughness: 0.7,
        metalness: 0.04,
      }),
      goldTrim: new THREE.MeshStandardMaterial({
        color: THEME.colors.champagneGold,
        metalness: 0.7,
        roughness: 0.28,
      }),
    }),
    [promise.color]
  );

  useEffect(() => {
    return () => {
      Object.values(materials).forEach((m) => m.dispose());
    };
  }, [materials]);

  useFrame(({ clock }, delta) => {
    if (!isPhaseActive || !groupRef.current) return;

    const t = clock.getElapsedTime();
    const phase = index * 1.15;
    const floatSpeed = isCelebration ? 1.45 : 0.95;
    const floatY = prefersReducedMotion ? 0 : Math.sin(t * floatSpeed + phase) * 0.14;
    const swayX = prefersReducedMotion ? 0 : Math.cos(t * 0.65 + phase) * 0.08;
    const swayZ = prefersReducedMotion ? 0 : Math.sin(t * 0.55 + phase) * 0.04;

    if (isMobileSingle) {
      targetPos.set(swayX * 0.6, 1.05 + floatY, -97.1);
    } else if (isSelected) {
      targetPos.set(
        promise.position[0] * 0.36 + swayX * 0.4,
        promise.position[1] + 0.15 + floatY,
        -97.4
      );
    } else {
      targetPos.set(
        promise.position[0] + swayX,
        promise.position[1] + floatY,
        promise.position[2] + swayZ
      );
    }

    const smooth = prefersReducedMotion ? 1 : 1 - Math.exp(-4.5 * delta);
    groupRef.current.position.lerp(targetPos, smooth);

    const targetScale = isMobileSingle
      ? 1.16
      : isSelected
        ? 1.14
        : hovered
          ? 1.07
          : isDimmed
            ? 0.88
            : 1.0;
    const nextScale = THREE.MathUtils.lerp(groupRef.current.scale.x, targetScale, smooth);
    groupRef.current.scale.setScalar(nextScale);

    // Subtle balloon tilt & natural string lag
    groupRef.current.rotation.z = prefersReducedMotion
      ? 0
      : Math.sin(t * 0.75 + phase) * 0.06;

    if (stringGroupRef.current && !prefersReducedMotion) {
      stringGroupRef.current.rotation.z = -Math.sin(t * 0.75 + phase) * 0.08;
      stringGroupRef.current.rotation.x = Math.cos(t * 0.6 + phase) * 0.04;
    }

    if (cardRef.current) {
      const targetCardRot = isSelected ? -0.18 : 0.08;
      cardRef.current.rotation.x = THREE.MathUtils.lerp(
        cardRef.current.rotation.x,
        targetCardRot,
        smooth
      );
    }

    materials.balloon.opacity = isDimmed ? 0.52 : 0.96;
  });

  return (
    <group
      ref={groupRef}
      position={isMobileSingle ? [0, 1.05, -97.1] : promise.position}
      onPointerOver={(e) => {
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
        e.stopPropagation();
        onSelect(index);
      }}
    >
      {/* Realistic Soft-Glossy Helium Balloon */}
      <mesh scale={[0.92, 1.14, 0.92]} material={materials.balloon}>
        <sphereGeometry args={[0.42, 24, 20]} />
      </mesh>

      {/* Subtle Soft Specular Highlight Patch */}
      <mesh position={[-0.12, 0.16, 0.28]} scale={[0.14, 0.22, 0.08]} rotation={[0.2, -0.3, 0.3]}>
        <sphereGeometry args={[0.5, 10, 8]} />
        <meshBasicMaterial color="#FFFFFF" transparent opacity={0.34} depthWrite={false} />
      </mesh>

      {/* Tied Balloon Knot */}
      <mesh position={[0, -0.49, 0]} material={materials.balloon}>
        <coneGeometry args={[0.055, 0.075, 10]} />
      </mesh>

      {/* Delicate Collar Ring */}
      <mesh position={[0, -0.52, 0]} rotation={[Math.PI / 2, 0, 0]} material={materials.goldTrim}>
        <torusGeometry args={[0.036, 0.008, 6, 16]} />
      </mesh>

      {/* Natural Hanging String + Attached Folded Promise Card */}
      <group ref={stringGroupRef} position={[0, -0.53, 0]}>
        <mesh position={[0, -0.46, 0]} material={materials.string}>
          <cylinderGeometry args={[0.005, 0.005, 0.92, 6]} />
        </mesh>

        {/* Small Folded Promise Card Attached to String */}
        <group ref={cardRef} position={[0, -0.96, 0.02]}>
          <RoundedBox args={[0.3, 0.2, 0.025]} radius={0.012} smoothness={2} material={materials.card} />
          <mesh position={[0, 0.05, 0.014]} material={materials.goldTrim}>
            <boxGeometry args={[0.22, 0.008, 0.004]} />
          </mesh>
          <Text
            position={[0, -0.015, 0.015]}
            fontSize={0.068}
            color={isOpened ? promise.color : THEME.colors.textMain}
            anchorX="center"
            anchorY="middle"
          >
            {promise.number}
          </Text>
        </group>
      </group>
    </group>
  );
});

export default PromiseBalloon;
