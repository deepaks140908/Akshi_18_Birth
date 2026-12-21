import { memo, useMemo, useRef, useState } from 'react';
import { useFrame } from '@react-three/fiber';
import { RoundedBox, Text } from '@react-three/drei';
import * as THREE from 'three';
import { THEME } from '../config/theme';
import { PHASES } from '../config/phases';
import { useExperience } from '../context/ExperienceContext';
import { useReducedMotion } from '../hooks/useReducedMotion';
import { useViewport } from '../hooks/useViewport';
import { createSeededRandom } from '../utils/random';
import { getLeatherTexture, getPaperTexture } from '../utils/proceduralTextures';

/**
 * Reusable 3D Magical Memory Book ("26 LITTLE THINGS ABOUT YOU").
 * Deep emerald hardcover, champagne-gold embossed title & trim,
 * realistic page thickness, smooth opening animation, and golden particles.
 */
const Book3D = memo(function Book3D({ position = [0, 0.42, -68.0] }) {
  const { currentPhase, isBookOpen, openBook } = useExperience();
  const prefersReducedMotion = useReducedMotion();
  const { isMobile, isSmallPhone } = useViewport();
  const [hovered, setHovered] = useState(false);

  const floatRef = useRef();
  const coverPivotRef = useRef();
  const topLeafRef = useRef();
  const particlesRef = useRef();

  const isActivePhase = currentPhase === PHASES.BOOK;
  const bookScale = isSmallPhone ? 0.78 : isMobile ? 0.86 : 1.0;

  // Subtle golden particles revealed when the book opens
  const particleGeometry = useMemo(() => {
    const rand = createSeededRandom(909);
    const count = 42;
    const positions = new Float32Array(count * 3);
    for (let i = 0; i < count; i++) {
      positions[i * 3] = (rand() - 0.5) * 1.8;
      positions[i * 3 + 1] = rand() * 1.4;
      positions[i * 3 + 2] = (rand() - 0.5) * 1.4;
    }
    const geo = new THREE.BufferGeometry();
    geo.setAttribute('position', new THREE.BufferAttribute(positions, 3));
    return geo;
  }, []);

  const leatherTex = useMemo(() => getLeatherTexture(), []);
  const paperTex = useMemo(() => getPaperTexture(), []);

  const coverMaterialProps = useMemo(
    () => ({
      map: leatherTex,
      color: '#1B344B',
      roughness: 0.36,
      metalness: 0.16,
      clearcoat: 0.48,
      clearcoatRoughness: 0.2,
      envMapIntensity: 1.45,
    }),
    [leatherTex]
  );

  const goldMaterialProps = useMemo(
    () => ({
      color: THEME.colors.champagneGold,
      metalness: 0.88,
      roughness: 0.22,
      emissive: THEME.colors.champagneGold,
      emissiveIntensity: hovered ? 0.35 : 0.15,
    }),
    [hovered]
  );

  useFrame(({ clock, pointer }, delta) => {
    if (!isActivePhase) return;
    const t = clock.getElapsedTime();
    const smooth = prefersReducedMotion ? 1 : 1 - Math.exp(-5.0 * delta);

    if (floatRef.current) {
      const floatY = prefersReducedMotion || isBookOpen ? 0 : Math.sin(t * 1.05) * 0.075;
      floatRef.current.position.y = THREE.MathUtils.lerp(
        floatRef.current.position.y,
        position[1] + floatY,
        smooth
      );

      const gentleYaw = !isBookOpen && !prefersReducedMotion ? Math.sin(t * 0.55) * 0.045 : 0;
      const targetRotY =
        isActivePhase && !isBookOpen && !prefersReducedMotion ? pointer.x * 0.2 + gentleYaw : 0;
      const targetRotX = isBookOpen ? -0.52 : -0.34;
      const targetRotZ = !isBookOpen && !prefersReducedMotion ? Math.sin(t * 0.72) * 0.024 : 0;

      floatRef.current.rotation.y = THREE.MathUtils.lerp(
        floatRef.current.rotation.y,
        targetRotY,
        smooth
      );
      floatRef.current.rotation.x = THREE.MathUtils.lerp(
        floatRef.current.rotation.x,
        targetRotX,
        smooth
      );
      floatRef.current.rotation.z = THREE.MathUtils.lerp(
        floatRef.current.rotation.z,
        targetRotZ,
        smooth
      );

      const targetScale = (hovered && !isBookOpen ? 1.035 : 1.0) * bookScale;
      const s = THREE.MathUtils.lerp(floatRef.current.scale.x, targetScale, smooth);
      floatRef.current.scale.setScalar(s);
    }

    if (coverPivotRef.current) {
      const targetOpenAngle = isBookOpen ? -Math.PI * 0.92 : 0;
      coverPivotRef.current.rotation.y = THREE.MathUtils.lerp(
        coverPivotRef.current.rotation.y,
        targetOpenAngle,
        prefersReducedMotion ? 1 : 1 - Math.exp(-4.2 * delta)
      );
    }

    // Subtle breeze ripple on the top paper leaf
    if (topLeafRef.current && !prefersReducedMotion) {
      topLeafRef.current.rotation.y = isBookOpen
        ? -0.06 + Math.sin(t * 1.6) * 0.03
        : 0.008 + Math.sin(t * 1.35) * 0.008;
    }

    if (particlesRef.current && isBookOpen && !prefersReducedMotion) {
      particlesRef.current.rotation.y = t * 0.18;
      particlesRef.current.position.y = 0.25 + Math.sin(t * 0.9) * 0.08;
    }
  });

  const handleClick = (e) => {
    e.stopPropagation();
    if (isActivePhase && !isBookOpen) {
      openBook();
    }
  };

  return (
    <group
      ref={floatRef}
      position={position}
      rotation={[-0.34, 0, 0]}
      onPointerOver={(e) => {
        if (!isActivePhase || isBookOpen) return;
        e.stopPropagation();
        setHovered(true);
        document.body.style.cursor = 'pointer';
      }}
      onPointerOut={(e) => {
        e.stopPropagation();
        setHovered(false);
        document.body.style.cursor = 'auto';
      }}
      onClick={handleClick}
    >
      {/* Back Hardcover */}
      <RoundedBox
        args={[1.64, 2.16, 0.055]}
        radius={0.02}
        smoothness={4}
        position={[0, 0, -0.145]}
        castShadow
        receiveShadow
      >
        <meshPhysicalMaterial {...coverMaterialProps} />
      </RoundedBox>

      {/* Spine */}
      <group position={[-0.81, 0, 0]}>
        <RoundedBox args={[0.07, 2.16, 0.34]} radius={0.025} smoothness={4} castShadow>
          <meshPhysicalMaterial {...coverMaterialProps} />
        </RoundedBox>
        {/* Embossed Champagne-Gold Spine Bands & Raised Hubs */}
        {[-0.68, -0.22, 0.22, 0.68].map((y) => (
          <mesh key={y} position={[-0.038, y, 0]}>
            <boxGeometry args={[0.016, 0.045, 0.34]} />
            <meshStandardMaterial {...goldMaterialProps} />
          </mesh>
        ))}
      </group>

      {/* Hanging Silk Bookmark Ribbon */}
      <mesh position={[0.25, -1.16, 0.02]} rotation={[0, 0, 0.06]}>
        <boxGeometry args={[0.075, 0.32, 0.008]} />
        <meshStandardMaterial color={THEME.colors.champagneGold} roughness={0.4} metalness={0.45} />
      </mesh>

      {/* Realistic Cream Paper Stack with Layered Page Edges (side, top & bottom) */}
      <group position={[0.01, 0, -0.005]}>
        <RoundedBox args={[1.54, 2.04, 0.22]} radius={0.01} smoothness={3}>
          <meshStandardMaterial map={paperTex} color="#FAF5E8" roughness={0.68} metalness={0.02} />
        </RoundedBox>
        {/* Stepped Paper Stack Ridges (Right, Top & Bottom) */}
        {[-0.06, 0, 0.06].map((zOff, idx) => (
          <group key={idx}>
            <mesh position={[0.768, 0, zOff]}>
              <boxGeometry args={[0.012, 2.01, 0.04]} />
              <meshStandardMaterial color="#EFE5D0" roughness={0.72} />
            </mesh>
            <mesh position={[0, 1.018, zOff]}>
              <boxGeometry args={[1.52, 0.012, 0.04]} />
              <meshStandardMaterial color="#EFE5D0" roughness={0.72} />
            </mesh>
            <mesh position={[0, -1.018, zOff]}>
              <boxGeometry args={[1.52, 0.012, 0.04]} />
              <meshStandardMaterial color="#EFE5D0" roughness={0.72} />
            </mesh>
          </group>
        ))}
        {/* Breeze-Responsive Flexible Top Page Leaf */}
        <group ref={topLeafRef} position={[-0.76, 0, 0.112]}>
          <mesh position={[0.76, 0, 0]}>
            <boxGeometry args={[1.51, 2.01, 0.006]} />
            <meshStandardMaterial map={paperTex} color="#FFFDF8" roughness={0.74} />
          </mesh>
        </group>
        {/* Subtle Gold Page Edge Accents */}
        <mesh position={[0.775, 0, 0]}>
          <boxGeometry args={[0.004, 2.02, 0.21]} />
          <meshStandardMaterial
            color={THEME.colors.champagneGold}
            metalness={0.78}
            roughness={0.28}
          />
        </mesh>
      </group>

      {/* Hinged Front Hardcover (pivots outside spine so it never passes through pages) */}
      <group ref={coverPivotRef} position={[-0.81, 0, 0.15]}>
        <group position={[0.81, 0, 0]}>
          <RoundedBox args={[1.64, 2.16, 0.055]} radius={0.02} smoothness={4} castShadow receiveShadow>
            <meshPhysicalMaterial {...coverMaterialProps} />
          </RoundedBox>

          {/* Embossed Champagne-Gold Border Frame */}
          <mesh position={[0, 0, 0.029]}>
            <ringGeometry args={[0.56, 0.575, 4]} />
            <meshStandardMaterial {...goldMaterialProps} />
          </mesh>
          {[
            [0, 0.94, 1.38, 0.014],
            [0, -0.94, 1.38, 0.014],
            [-0.69, 0, 0.014, 1.88],
            [0.69, 0, 0.014, 1.88],
          ].map(([x, y, w, h], idx) => (
            <mesh key={idx} position={[x, y, 0.029]}>
              <boxGeometry args={[w, h, 0.006]} />
              <meshStandardMaterial {...goldMaterialProps} />
            </mesh>
          ))}

          {/* Embossed Gold Corner Plates */}
          {[
            [-0.72, 0.97],
            [0.72, 0.97],
            [-0.72, -0.97],
            [0.72, -0.97],
          ].map(([cx, cy], idx) => (
            <mesh key={`corner-${idx}`} position={[cx, cy, 0.031]}>
              <boxGeometry args={[0.14, 0.14, 0.008]} />
              <meshStandardMaterial {...goldMaterialProps} />
            </mesh>
          ))}

          {/* Champagne-Gold Cover Title Typography */}
          <Text
            position={[0, 0.36, 0.034]}
            fontSize={0.125}
            maxWidth={1.18}
            lineHeight={1.25}
            textAlign="center"
            color={THEME.colors.champagneGold}
            anchorX="center"
            anchorY="middle"
          >
            {'26 LITTLE THINGS\nABOUT YOU'}
          </Text>

          <Text
            position={[0, -0.52, 0.034]}
            fontSize={0.075}
            letterSpacing={0.22}
            textAlign="center"
            color={THEME.colors.champagneGold}
            anchorX="center"
            anchorY="middle"
          >
            AKSHI
          </Text>
        </group>
      </group>

      {/* Subtle Golden Particles when Book is Open */}
      {isBookOpen && (
        <points ref={particlesRef} geometry={particleGeometry} position={[0, 0.2, 0.1]}>
          <pointsMaterial
            color={THEME.colors.champagneGold}
            size={0.045}
            transparent
            opacity={0.78}
            depthWrite={false}
            blending={THREE.AdditiveBlending}
          />
        </points>
      )}

      {/* Soft Book Highlight Light */}
      <pointLight
        position={[0, 1.2, 1.4]}
        color={THEME.colors.champagneGold}
        intensity={isBookOpen ? 1.8 : hovered ? 1.4 : 0.9}
        distance={5.5}
        decay={2}
      />
    </group>
  );
});

export default Book3D;
