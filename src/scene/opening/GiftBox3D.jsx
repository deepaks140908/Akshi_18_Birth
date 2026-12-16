import { memo, useEffect, useMemo, useRef, useState } from 'react';
import { useFrame } from '@react-three/fiber';
import { RoundedBox } from '@react-three/drei';
import gsap from 'gsap';
import * as THREE from 'three';
import { THEME } from '../../config/theme';
import { useReducedMotion } from '../../hooks/useReducedMotion';
import { createSeededRandom } from '../../utils/random';
import WaxSeal from './WaxSeal';

/**
 * Luxury 3D Emerald Gift Box beside the birthday cake.
 * Features champagne-gold ribbon, decorative bow, heart wax seal, glowing outline,
 * idle float, and full opening sequence (ribbon loosen -> bow untie -> seal crack -> lid open).
 */
const GiftBox3D = memo(function GiftBox3D({
  position = [1.55, 0.05, 0.2],
  isHighlighted,
  isInteractive,
  isOpening,
  onOpenStart,
  onOpenComplete,
}) {
  const rootRef = useRef();
  const lidRef = useRef();
  const bowRef = useRef();
  const ribbonRef = useRef();
  const particlesRef = useRef();

  const [hovered, setHovered] = useState(false);
  const [sealCracked, setSealCracked] = useState(false);
  const hasTriggeredRef = useRef(false);
  const prefersReducedMotion = useReducedMotion();

  const edgeGeo = useMemo(() => {
    const box = new THREE.BoxGeometry(0.97, 0.73, 0.97);
    const edges = new THREE.EdgesGeometry(box);
    box.dispose();
    return edges;
  }, []);

  const sparkleGeo = useMemo(() => {
    const rand = createSeededRandom(515);
    const count = 24;
    const pos = new Float32Array(count * 3);
    for (let i = 0; i < count; i++) {
      pos[i * 3] = (rand() - 0.5) * 1.4;
      pos[i * 3 + 1] = rand() * 1.2;
      pos[i * 3 + 2] = (rand() - 0.5) * 1.4;
    }
    const geo = new THREE.BufferGeometry();
    geo.setAttribute('position', new THREE.BufferAttribute(pos, 3));
    return geo;
  }, []);

  useEffect(() => {
    return () => {
      edgeGeo.dispose();
      sparkleGeo.dispose();
    };
  }, [edgeGeo, sparkleGeo]);

  // Reset when replaying
  useEffect(() => {
    if (isOpening) return;
    hasTriggeredRef.current = false;
    setSealCracked(false);
    if (rootRef.current) {
      rootRef.current.position.set(position[0], position[1], position[2]);
    }
    if (lidRef.current) lidRef.current.rotation.set(0, 0, 0);
    if (bowRef.current) {
      bowRef.current.scale.setScalar(1);
      bowRef.current.position.set(0, 0.14, 0);
    }
    if (ribbonRef.current) ribbonRef.current.scale.setScalar(1);
  }, [isOpening, position]);

  // Opening sequence timeline
  useEffect(() => {
    if (!isOpening) return undefined;

    if (prefersReducedMotion) {
      setSealCracked(true);
      onOpenComplete();
      return undefined;
    }

    const tl = gsap.timeline({
      onComplete: () => onOpenComplete(),
    });

    if (rootRef.current) {
      tl.to(rootRef.current.position, {
        x: 0.1,
        y: 0.25,
        z: 2.0,
        duration: 0.9,
        ease: 'power3.out',
      });
    }

    // Loosen ribbon & untie bow
    if (ribbonRef.current && bowRef.current) {
      tl.to(ribbonRef.current.scale, { x: 1.08, z: 1.08, duration: 0.4 }, '-=0.2')
        .to(bowRef.current.scale, { x: 0.01, y: 0.01, z: 0.01, duration: 0.4 }, '<')
        .call(() => setSealCracked(true));
    }

    // Open lid & reveal inner golden glow
    if (lidRef.current) {
      tl.to(lidRef.current.rotation, {
        x: -Math.PI * 0.68,
        duration: 0.85,
        ease: 'power2.inOut',
      });
    }

    return () => tl.kill();
  }, [isOpening, prefersReducedMotion, onOpenComplete]);

  useFrame(({ clock }, delta) => {
    if (!rootRef.current || isOpening) return;
    const t = clock.getElapsedTime();

    if (!prefersReducedMotion) {
      const floatY = Math.sin(t * 1.2) * 0.055;
      rootRef.current.position.y = position[1] + floatY;
      rootRef.current.rotation.y = Math.sin(t * 0.45) * 0.18;
    }

    const targetScale = hovered && isInteractive ? 1.06 : isHighlighted ? 1.02 : 1.0;
    const smooth = prefersReducedMotion ? 1 : 1 - Math.exp(-5 * delta);
    const s = THREE.MathUtils.lerp(rootRef.current.scale.x, targetScale, smooth);
    rootRef.current.scale.setScalar(s);

    if (particlesRef.current && !prefersReducedMotion) {
      particlesRef.current.rotation.y = t * 0.3;
    }
  });

  const handleClick = (e) => {
    if (!isInteractive || isOpening || hasTriggeredRef.current) return;
    e.stopPropagation();
    hasTriggeredRef.current = true;
    onOpenStart();
  };

  return (
    <group
      ref={rootRef}
      position={position}
      onPointerOver={(e) => {
        if (!isInteractive || isOpening) return;
        e.stopPropagation();
        setHovered(true);
        document.body.style.cursor = 'pointer';
      }}
      onPointerOut={() => {
        setHovered(false);
        document.body.style.cursor = 'auto';
      }}
      onClick={handleClick}
    >
      {/* Emerald Gift Box Body */}
      <RoundedBox args={[0.96, 0.72, 0.96]} radius={0.04} smoothness={4}>
        <meshStandardMaterial
          color={THEME.colors.deepEmerald}
          roughness={0.32}
          metalness={0.18}
        />
      </RoundedBox>

      {/* Subtle Glowing Outline */}
      <lineSegments geometry={edgeGeo}>
        <lineBasicMaterial
          color={isHighlighted || hovered ? THEME.colors.champagneGold : THEME.colors.aqua}
          transparent
          opacity={isHighlighted || hovered ? 0.85 : 0.35}
          toneMapped={false}
        />
      </lineSegments>

      {/* Champagne-Gold Ribbon Bands */}
      <group ref={ribbonRef}>
        <mesh>
          <boxGeometry args={[0.98, 0.73, 0.14]} />
          <meshStandardMaterial color={THEME.colors.champagneGold} metalness={0.85} roughness={0.22} />
        </mesh>
        <mesh>
          <boxGeometry args={[0.14, 0.73, 0.98]} />
          <meshStandardMaterial color={THEME.colors.champagneGold} metalness={0.85} roughness={0.22} />
        </mesh>
      </group>

      {/* Heart-Shaped Wax Seal */}
      <WaxSeal position={[0, 0.08, 0.49]} isCracked={sealCracked} />

      {/* Hinged Lid + Decorative Bow */}
      <group ref={lidRef} position={[0, 0.38, -0.48]}>
        <group position={[0, 0, 0.48]}>
          <RoundedBox args={[1.04, 0.18, 1.04]} radius={0.035} smoothness={4}>
            <meshStandardMaterial color="#181620" roughness={0.3} metalness={0.22} />
          </RoundedBox>
          <mesh>
            <boxGeometry args={[1.05, 0.19, 0.14]} />
            <meshStandardMaterial color={THEME.colors.champagneGold} metalness={0.85} roughness={0.22} />
          </mesh>
          <mesh>
            <boxGeometry args={[0.14, 0.19, 1.05]} />
            <meshStandardMaterial color={THEME.colors.champagneGold} metalness={0.85} roughness={0.22} />
          </mesh>

          {/* Decorative Bow */}
          <group ref={bowRef} position={[0, 0.14, 0]}>
            <mesh position={[-0.14, 0.04, 0]} rotation={[0, 0, 0.35]}>
              <torusGeometry args={[0.12, 0.032, 8, 16]} />
              <meshStandardMaterial color={THEME.colors.champagneGold} metalness={0.85} roughness={0.22} />
            </mesh>
            <mesh position={[0.14, 0.04, 0]} rotation={[0, 0, -0.35]}>
              <torusGeometry args={[0.12, 0.032, 8, 16]} />
              <meshStandardMaterial color={THEME.colors.champagneGold} metalness={0.85} roughness={0.22} />
            </mesh>
          </group>
        </group>
      </group>

      {/* Inner Golden Light Emerging on Open */}
      {isOpening && (
        <pointLight
          position={[0, 0.4, 0]}
          color="#FFD98E"
          intensity={4.5}
          distance={7}
          decay={2}
        />
      )}

      {/* Ambient Sparkles Around Box */}
      {(isHighlighted || isOpening) && (
        <points ref={particlesRef} geometry={sparkleGeo}>
          <pointsMaterial
            color={THEME.colors.champagneGold}
            size={0.055}
            transparent
            opacity={0.85}
            depthWrite={false}
            blending={THREE.AdditiveBlending}
          />
        </points>
      )}

      {isHighlighted && !isOpening && (
        <pointLight
          position={[0, 0.9, 0.8]}
          color={THEME.colors.champagneGold}
          intensity={1.6}
          distance={4.5}
          decay={2}
        />
      )}
    </group>
  );
});

export default GiftBox3D;
