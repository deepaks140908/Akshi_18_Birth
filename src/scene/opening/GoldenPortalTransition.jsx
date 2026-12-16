import { memo, useEffect, useMemo, useRef } from 'react';
import { useFrame } from '@react-three/fiber';
import gsap from 'gsap';
import * as THREE from 'three';
import { THEME } from '../../config/theme';
import { useReducedMotion } from '../../hooks/useReducedMotion';
import { createSeededRandom } from '../../utils/random';

/**
 * Dramatic Golden Light Explosion & Volumetric Portal Tunnel Transition.
 * Expands golden particles, light rays, and portal rings, then completes into MAIN_WORLD.
 */
const GoldenPortalTransition = memo(function GoldenPortalTransition({
  active,
  particleCount = 140,
  onComplete,
}) {
  const burstRef = useRef();
  const coreRef = useRef();
  const portalRef = useRef();
  const prefersReducedMotion = useReducedMotion();

  const burstGeo = useMemo(() => {
    const rand = createSeededRandom(2027);
    const positions = new Float32Array(particleCount * 3);
    for (let i = 0; i < particleCount; i++) {
      const theta = rand() * Math.PI * 2;
      const phi = Math.acos(rand() * 2 - 1);
      const r = 0.2 + rand() * 3.8;
      positions[i * 3] = r * Math.sin(phi) * Math.cos(theta);
      positions[i * 3 + 1] = r * Math.cos(phi);
      positions[i * 3 + 2] = r * Math.sin(phi) * Math.sin(theta);
    }
    const geo = new THREE.BufferGeometry();
    geo.setAttribute('position', new THREE.BufferAttribute(positions, 3));
    return geo;
  }, [particleCount]);

  useEffect(() => {
    return () => burstGeo.dispose();
  }, [burstGeo]);

  useEffect(() => {
    if (!active) return undefined;

    if (prefersReducedMotion) {
      const timer = setTimeout(() => onComplete(), 150);
      return () => clearTimeout(timer);
    }

    const tl = gsap.timeline({
      onComplete: () => onComplete(),
    });

    if (coreRef.current) {
      tl.fromTo(
        coreRef.current.scale,
        { x: 0.1, y: 0.1, z: 0.1 },
        { x: 8.5, y: 8.5, z: 8.5, duration: 1.9, ease: 'power2.inOut' }
      );
    }

    if (burstRef.current) {
      tl.fromTo(
        burstRef.current.scale,
        { x: 0.15, y: 0.15, z: 0.15 },
        { x: 2.6, y: 2.6, z: 2.6, duration: 2.0, ease: 'power3.out' },
        '<'
      );
    }

    if (portalRef.current) {
      tl.fromTo(
        portalRef.current.scale,
        { x: 0.2, y: 0.2, z: 0.2 },
        { x: 4.5, y: 4.5, z: 4.5, duration: 1.8, ease: 'power2.in' },
        '-=1.6'
      );
    }

    return () => tl.kill();
  }, [active, prefersReducedMotion, onComplete]);

  useFrame((_, delta) => {
    if (!active || prefersReducedMotion) return;
    if (burstRef.current) burstRef.current.rotation.z += delta * 0.4;
    if (portalRef.current) portalRef.current.rotation.z -= delta * 0.7;
  });

  if (!active) return null;

  return (
    <group position={[0.1, 0.55, 2.0]}>
      {/* Expanding Golden Light Core */}
      <mesh ref={coreRef}>
        <sphereGeometry args={[0.35, 20, 20]} />
        <meshBasicMaterial
          color="#FFE3A3"
          transparent
          opacity={0.75}
          blending={THREE.AdditiveBlending}
          depthWrite={false}
        />
      </mesh>

      {/* Glowing Portal Tunnel Rings */}
      <group ref={portalRef}>
        {[0.8, 1.25, 1.75].map((r, idx) => (
          <mesh key={idx} position={[0, 0, idx * 0.35]}>
            <torusGeometry args={[r, 0.03, 8, 36]} />
            <meshBasicMaterial
              color={THEME.colors.champagneGold}
              transparent
              opacity={0.85}
              blending={THREE.AdditiveBlending}
            />
          </mesh>
        ))}
      </group>

      {/* Golden Particle Burst */}
      <points ref={burstRef} geometry={burstGeo}>
        <pointsMaterial
          color={THEME.colors.champagneGold}
          size={0.11}
          transparent
          opacity={0.92}
          depthWrite={false}
          blending={THREE.AdditiveBlending}
        />
      </points>

      <pointLight color="#FFD98E" intensity={6} distance={18} decay={1.5} />
    </group>
  );
});

export default GoldenPortalTransition;
