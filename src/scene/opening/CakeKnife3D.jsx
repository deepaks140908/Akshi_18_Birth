import { memo, useEffect, useRef, useState } from 'react';
import { useFrame } from '@react-three/fiber';
import { RoundedBox } from '@react-three/drei';
import gsap from 'gsap';
import * as THREE from 'three';
import { THEME } from '../../config/theme';
import { useReducedMotion } from '../../hooks/useReducedMotion';

/**
 * Interactive 3D Cake Knife with champagne-gold handle and metallic blade.
 * Supports mouse/touch dragging onto the cake cutting guide, plus auto-cut animation.
 */
const CakeKnife3D = memo(function CakeKnife3D({ visible, isCut, onCutTriggered }) {
  const knifeRef = useRef();
  const [dragging, setDragging] = useState(false);
  const prefersReducedMotion = useReducedMotion();

  useEffect(() => {
    if (!isCut || !knifeRef.current || prefersReducedMotion) return undefined;
    const tl = gsap.timeline();
    tl.to(knifeRef.current.position, {
      x: -0.25,
      y: 0.72,
      z: 0.75,
      duration: 0.45,
      ease: 'power2.out',
    })
      .to(knifeRef.current.position, {
        y: 0.22,
        duration: 0.35,
        ease: 'power2.inOut',
      })
      .to(knifeRef.current.position, {
        x: 0.65,
        y: 0.55,
        z: 1.05,
        duration: 0.45,
        ease: 'power2.out',
      });
    return () => tl.kill();
  }, [isCut, prefersReducedMotion]);

  useFrame(({ pointer }, delta) => {
    if (!knifeRef.current || !visible || isCut) return;
    if (dragging) {
      const targetX = THREE.MathUtils.clamp(pointer.x * 2.2, -1.6, 1.4);
      const targetY = THREE.MathUtils.clamp(0.65 + pointer.y * 1.1, 0.2, 1.4);
      const smooth = 1 - Math.exp(-10 * delta);
      knifeRef.current.position.x = THREE.MathUtils.lerp(knifeRef.current.position.x, targetX, smooth);
      knifeRef.current.position.y = THREE.MathUtils.lerp(knifeRef.current.position.y, targetY, smooth);
      knifeRef.current.position.z = THREE.MathUtils.lerp(knifeRef.current.position.z, 0.85, smooth);

      // Trigger cut when knife reaches the cake cutting zone
      if (targetX > -0.85 && targetX < 0.25 && targetY < 0.85) {
        setDragging(false);
        document.body.style.cursor = 'auto';
        onCutTriggered();
      }
    }
  });

  if (!visible) return null;

  return (
    <group
      ref={knifeRef}
      position={[0.68, 0.55, 0.95]}
      rotation={[0.15, -0.35, -0.45]}
      onPointerDown={(e) => {
        if (isCut) return;
        e.stopPropagation();
        setDragging(true);
        document.body.style.cursor = 'grabbing';
      }}
      onPointerUp={() => {
        setDragging(false);
        document.body.style.cursor = 'auto';
      }}
      onPointerOver={(e) => {
        if (isCut) return;
        e.stopPropagation();
        document.body.style.cursor = 'grab';
      }}
      onPointerOut={() => {
        if (!dragging) document.body.style.cursor = 'auto';
      }}
    >
      {/* Champagne-Gold Handle */}
      <RoundedBox args={[0.065, 0.34, 0.04]} radius={0.015} position={[0, 0.24, 0]}>
        <meshStandardMaterial color={THEME.colors.champagneGold} metalness={0.85} roughness={0.22} />
      </RoundedBox>
      {/* Decorative Pommel */}
      <mesh position={[0, 0.43, 0]}>
        <sphereGeometry args={[0.04, 10, 10]} />
        <meshStandardMaterial color={THEME.colors.champagneGold} metalness={0.88} roughness={0.2} />
      </mesh>
      {/* Metallic Blade */}
      <mesh position={[0, -0.18, 0]}>
        <boxGeometry args={[0.055, 0.52, 0.012]} />
        <meshStandardMaterial color="#E5ECE9" metalness={0.92} roughness={0.14} />
      </mesh>
    </group>
  );
});

export default CakeKnife3D;
