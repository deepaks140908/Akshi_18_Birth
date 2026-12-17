import { memo, useEffect, useMemo, useRef } from 'react';
import { useFrame } from '@react-three/fiber';
import { Center, Text3D } from '@react-three/drei';
import gsap from 'gsap';
import * as THREE from 'three';
import gentilisBold from '../../assets/fonts/gentilis_bold.typeface.json';
import { THEME } from '../../config/theme';
import { useReducedMotion } from '../../hooks/useReducedMotion';
import { useViewport } from '../../hooks/useViewport';
import { SculptedHeart3D } from '../shared/RealisticModels';

/**
 * Grand 3D Extruded Bevelled Birthday Title:
 * "HAPPY BIRTHDAY" / "AKSHI!" + Sculpted 3D Heart.
 * Scales responsively for 320px+ portrait phones, landscape, tablets, and desktop.
 */
const CakeCutTitle3D = memo(function CakeCutTitle3D({ visible, fading }) {
  const rootRef = useRef(null);
  const sparklesRef = useRef(null);
  const prefersReducedMotion = useReducedMotion();
  const { isSmallPhone, isMobile, isTablet, isLandscape } = useViewport();

  const responsiveScale = useMemo(() => {
    if (isSmallPhone) return 0.46;
    if (isMobile) return isLandscape ? 0.56 : 0.54;
    if (isTablet) return 0.78;
    return 0.96;
  }, [isSmallPhone, isMobile, isTablet, isLandscape]);

  const titlePos = useMemo(() => {
    // Positioned cleanly above the cake in a clear visual layer
    if (isMobile) return [-0.28, isLandscape ? 1.85 : 2.15, -1.2];
    return [-0.25, 1.95, -1.1];
  }, [isMobile, isLandscape]);

  const goldMaterial = useMemo(
    () =>
      new THREE.MeshStandardMaterial({
        color: THEME.colors.champagneGold,
        emissive: THEME.colors.antiqueGold,
        emissiveIntensity: 0.35,
        metalness: 0.9,
        roughness: 0.16,
      }),
    []
  );

  const akshiMaterial = useMemo(
    () =>
      new THREE.MeshStandardMaterial({
        color: THEME.colors.liquidGold,
        emissive: THEME.colors.champagneGold,
        emissiveIntensity: 0.48,
        metalness: 0.94,
        roughness: 0.12,
      }),
    []
  );

  useEffect(
    () => () => {
      goldMaterial.dispose();
      akshiMaterial.dispose();
    },
    [goldMaterial, akshiMaterial]
  );

  // Smooth GSAP entrance and graceful fade-out
  useEffect(() => {
    if (!rootRef.current) return undefined;

    if (!visible) {
      rootRef.current.scale.setScalar(0.001);
      return undefined;
    }

    if (prefersReducedMotion) {
      rootRef.current.scale.setScalar(fading ? 0.92 : responsiveScale);
      return undefined;
    }

    const targetScale = fading ? responsiveScale * 0.88 : responsiveScale;
    const tween = gsap.fromTo(
      rootRef.current.scale,
      {
        x: fading ? responsiveScale : 0.1,
        y: fading ? responsiveScale : 0.1,
        z: fading ? responsiveScale : 0.1,
      },
      {
        x: targetScale,
        y: targetScale,
        z: targetScale,
        duration: fading ? 0.85 : 1.05,
        ease: fading ? 'power2.inOut' : 'back.out(1.35)',
      }
    );

    return () => tween.kill();
  }, [visible, fading, responsiveScale, prefersReducedMotion]);

  useFrame(({ clock }) => {
    if (!visible || prefersReducedMotion) return;
    const t = clock.getElapsedTime();
    if (rootRef.current) {
      rootRef.current.position.y = titlePos[1] + Math.sin(t * 1.6) * 0.035;
    }
    if (sparklesRef.current) {
      sparklesRef.current.rotation.z = t * 0.35;
    }
  });

  if (!visible) return null;

  return (
    <group ref={rootRef} position={titlePos} scale={0.001}>
      {/* Warm Golden Rim & Key Illumination */}
      <pointLight
        position={[0, 0.25, 1.4]}
        intensity={fading ? 0.6 : 1.8}
        distance={6}
        color={THEME.colors.liquidGold}
      />

      {/* Line 1: HAPPY BIRTHDAY */}
      <Center position={[0, 0.42, 0]}>
        <Text3D
          font={gentilisBold}
          size={0.25}
          height={0.06}
          curveSegments={8}
          bevelEnabled
          bevelThickness={0.015}
          bevelSize={0.01}
          bevelSegments={3}
          material={goldMaterial}
          castShadow
        >
          HAPPY BIRTHDAY
        </Text3D>
      </Center>

      {/* Line 2: Prominent AKSHI! + Sculpted 3D Heart */}
      <group position={[-0.14, -0.08, 0]}>
        <Center>
          <Text3D
            font={gentilisBold}
            size={0.42}
            height={0.1}
            curveSegments={10}
            bevelEnabled
            bevelThickness={0.024}
            bevelSize={0.015}
            bevelSegments={4}
            material={akshiMaterial}
            castShadow
          >
            AKSHI!
          </Text3D>
        </Center>

        <group position={[1.28, 0.02, 0.02]}>
          <SculptedHeart3D scale={0.42} color={THEME.colors.rubyBurgundy} />
        </group>
      </group>

      {/* Small Orbiting Golden Sparkles around the Title */}
      <group ref={sparklesRef}>
        {[
          [-1.55, 0.55, 0.1],
          [1.62, 0.48, 0.1],
          [-1.42, -0.25, 0.12],
          [1.65, -0.28, 0.12],
          [0, 0.82, 0.08],
        ].map((pos, idx) => (
          <mesh key={idx} position={pos}>
            <octahedronGeometry args={[0.042, 0]} />
            <meshBasicMaterial color="#F4DFA9" transparent opacity={fading ? 0.25 : 0.9} />
          </mesh>
        ))}
      </group>
    </group>
  );
});

export default CakeCutTitle3D;
