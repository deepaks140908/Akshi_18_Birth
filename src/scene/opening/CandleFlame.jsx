import { memo, useEffect, useMemo, useRef, useState } from 'react';
import { useFrame } from '@react-three/fiber';
import * as THREE from 'three';
import { THEME } from '../../config/theme';
import { useReducedMotion } from '../../hooks/useReducedMotion';
import { createSeededRandom } from '../../utils/random';

/**
 * Animated 3D candle with flickering flame, click-to-extinguish support,
 * and rising smoke particles when blown out.
 */
const CandleFlame = memo(function CandleFlame({
  position,
  index,
  isLit,
  canExtinguish,
  onExtinguish,
  scale = 1,
}) {
  const flameRef = useRef();
  const smokeRef = useRef();
  const [showSmoke, setShowSmoke] = useState(false);
  const wasLitRef = useRef(isLit);
  const smokeProgressRef = useRef(0);
  const prefersReducedMotion = useReducedMotion();

  const smokeGeo = useMemo(() => {
    const rand = createSeededRandom(300 + index * 19);
    const count = 10;
    const pos = new Float32Array(count * 3);
    for (let i = 0; i < count; i++) {
      pos[i * 3] = (rand() - 0.5) * 0.08;
      pos[i * 3 + 1] = rand() * 0.25;
      pos[i * 3 + 2] = (rand() - 0.5) * 0.08;
    }
    const geo = new THREE.BufferGeometry();
    geo.setAttribute('position', new THREE.BufferAttribute(pos, 3));
    return geo;
  }, [index]);

  useEffect(() => {
    return () => smokeGeo.dispose();
  }, [smokeGeo]);

  useEffect(() => {
    if (wasLitRef.current && !isLit) {
      smokeProgressRef.current = 0;
      setShowSmoke(true);
    }
    wasLitRef.current = isLit;
  }, [isLit]);

  useFrame(({ clock }, delta) => {
    const t = clock.getElapsedTime();

    if (flameRef.current && isLit && !prefersReducedMotion) {
      const flicker = 1 + Math.sin(t * 14 + index * 2.1) * 0.1 + Math.cos(t * 9 + index) * 0.06;
      flameRef.current.scale.set(0.95, flicker, 0.95);
      flameRef.current.rotation.z = Math.sin(t * 7 + index) * 0.08;
    }

    if (showSmoke && smokeRef.current) {
      smokeProgressRef.current += delta * 0.7;
      smokeRef.current.position.y = 0.26 + smokeProgressRef.current * 0.55;
      smokeRef.current.material.opacity = Math.max(0, 0.65 - smokeProgressRef.current * 0.6);
      if (smokeProgressRef.current >= 1.1) {
        setShowSmoke(false);
      }
    }
  });

  return (
    <group
      position={position}
      scale={scale}
      onClick={(e) => {
        if (!canExtinguish || !isLit) return;
        e.stopPropagation();
        onExtinguish(index);
      }}
      onPointerOver={(e) => {
        if (!canExtinguish || !isLit) return;
        e.stopPropagation();
        document.body.style.cursor = 'pointer';
      }}
      onPointerOut={() => {
        document.body.style.cursor = 'auto';
      }}
    >
      {/* Candle Body */}
      <mesh position={[0, 0.11, 0]}>
        <cylinderGeometry args={[0.028, 0.03, 0.22, 10]} />
        <meshStandardMaterial color={THEME.colors.textMain} roughness={0.4} />
      </mesh>
      {/* Gold Accent Band */}
      <mesh position={[0, 0.11, 0]}>
        <cylinderGeometry args={[0.031, 0.031, 0.03, 10]} />
        <meshStandardMaterial color={THEME.colors.champagneGold} metalness={0.8} roughness={0.25} />
      </mesh>
      {/* Wick */}
      <mesh position={[0, 0.235, 0]}>
        <cylinderGeometry args={[0.004, 0.004, 0.03, 6]} />
        <meshStandardMaterial color="#1f1f1f" />
      </mesh>

      {/* Flickering Flame */}
      {isLit && (
        <group ref={flameRef} position={[0, 0.29, 0]}>
          <mesh>
            <coneGeometry args={[0.032, 0.095, 8]} />
            <meshStandardMaterial
              color="#FFB347"
              emissive="#FF8C24"
              emissiveIntensity={1.8}
              toneMapped={false}
            />
          </mesh>
          <mesh position={[0, -0.012, 0]}>
            <sphereGeometry args={[0.018, 8, 8]} />
            <meshStandardMaterial
              color="#FFF6D6"
              emissive="#FFF6D6"
              emissiveIntensity={2.0}
              toneMapped={false}
            />
          </mesh>
        </group>
      )}

      {/* Rising Smoke Particles */}
      {showSmoke && (
        <points ref={smokeRef} geometry={smokeGeo} position={[0, 0.26, 0]}>
          <pointsMaterial
            color="#E9DDC8"
            size={0.032}
            transparent
            opacity={0.65}
            depthWrite={false}
          />
        </points>
      )}
    </group>
  );
});

export default CandleFlame;
