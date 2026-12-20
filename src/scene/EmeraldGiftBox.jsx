import { useMemo, useRef, useState } from 'react';
import { useFrame } from '@react-three/fiber';
import { RoundedBox } from '@react-three/drei';
import * as THREE from 'three';
import { THEME } from '../config/theme';
import RoyalMascot3D from './shared/RoyalMascot3D';

/**
 * Hero centerpiece: Emerald glass gift box with champagne-gold ribbon & bow,
 * soft glowing edges, inner luminescence, idle floating, and pointer-driven rotation.
 */
export default function EmeraldGiftBox({ position = [0, 0.28, 0] }) {
  const floatGroupRef = useRef();
  const pointerGroupRef = useRef();
  const innerCoreRef = useRef();
  const [hovered, setHovered] = useState(false);

  // Subtle glowing edge wireframes for base and lid
  const { baseEdges, lidEdges } = useMemo(() => {
    const baseBox = new THREE.BoxGeometry(1.385, 1.055, 1.385);
    const lidBox = new THREE.BoxGeometry(1.485, 0.265, 1.485);
    return {
      baseEdges: new THREE.EdgesGeometry(baseBox),
      lidEdges: new THREE.EdgesGeometry(lidBox),
    };
  }, []);

  // Sculpted 3D ribbon bow loops and flowing tails using smooth splines
  const { bowLoopGeos, tailGeos } = useMemo(() => {
    const createLoop = (angleY, tilt) => {
      const curve = new THREE.CatmullRomCurve3(
        [
          new THREE.Vector3(0, 0, 0),
          new THREE.Vector3(0.22, 0.22, 0.08),
          new THREE.Vector3(0.42, 0.16, 0),
          new THREE.Vector3(0.24, -0.01, -0.07),
          new THREE.Vector3(0, 0, 0),
        ],
        true
      );
      const geo = new THREE.TubeGeometry(curve, 36, 0.042, 12, true);
      geo.rotateZ(tilt);
      geo.rotateY(angleY);
      return geo;
    };

    const createTail = (dirX, dirZ) => {
      const curve = new THREE.CatmullRomCurve3([
        new THREE.Vector3(0, 0.01, 0),
        new THREE.Vector3(dirX * 0.24, 0.03, dirZ * 0.24),
        new THREE.Vector3(dirX * 0.52, -0.04, dirZ * 0.52),
        new THREE.Vector3(dirX * 0.68, -0.14, dirZ * 0.64),
      ]);
      return new THREE.TubeGeometry(curve, 24, 0.032, 10, false);
    };

    return {
      bowLoopGeos: [
        createLoop(0.35, 0.08),
        createLoop(Math.PI + 0.35, 0.08),
        createLoop(Math.PI * 0.5 + 0.35, -0.05),
        createLoop(Math.PI * 1.5 + 0.35, -0.05),
      ],
      tailGeos: [createTail(1, 0.7), createTail(-0.9, -0.8)],
    };
  }, []);

  const glassMaterialProps = useMemo(
    () => ({
      color: '#181620',
      transmission: 0.78,
      opacity: 1,
      transparent: true,
      ior: 1.52,
      thickness: 1.35,
      roughness: 0.09,
      metalness: 0.08,
      clearcoat: 1,
      clearcoatRoughness: 0.06,
      attenuationColor: THEME.colors.champagneGold,
      attenuationDistance: 1.5,
      envMapIntensity: 1.85,
    }),
    []
  );

  const goldRibbonProps = useMemo(
    () => ({
      color: THEME.colors.champagneGold,
      metalness: 0.88,
      roughness: 0.22,
      envMapIntensity: 1.6,
      emissive: THEME.colors.champagneGold,
      emissiveIntensity: 0.09,
    }),
    []
  );

  useFrame(({ clock, pointer }, delta) => {
    const t = clock.getElapsedTime();

    if (floatGroupRef.current) {
      // Smooth idle floating animation
      floatGroupRef.current.position.y = position[1] + Math.sin(t * 1.15) * 0.085;
      floatGroupRef.current.rotation.z = Math.sin(t * 0.7) * 0.018;
    }

    if (pointerGroupRef.current) {
      // Gentle rotation on pointer movement + subtle ambient drift
      const targetRotY = pointer.x * 0.48 + Math.sin(t * 0.35) * 0.14;
      const targetRotX = -pointer.y * 0.18 + 0.06;

      pointerGroupRef.current.rotation.y = THREE.MathUtils.lerp(
        pointerGroupRef.current.rotation.y,
        targetRotY,
        1 - Math.exp(-3.5 * delta)
      );
      pointerGroupRef.current.rotation.x = THREE.MathUtils.lerp(
        pointerGroupRef.current.rotation.x,
        targetRotX,
        1 - Math.exp(-3.5 * delta)
      );

      const targetScale = hovered ? 1.03 : 1.0;
      pointerGroupRef.current.scale.setScalar(
        THREE.MathUtils.lerp(pointerGroupRef.current.scale.x, targetScale, 1 - Math.exp(-5 * delta))
      );
    }

    if (innerCoreRef.current) {
      innerCoreRef.current.rotation.y = t * 0.4;
      innerCoreRef.current.rotation.x = t * 0.25;
      const pulse = 1.15 + Math.sin(t * 1.8) * 0.25;
      innerCoreRef.current.material.emissiveIntensity = hovered ? pulse + 0.35 : pulse;
    }
  });

  return (
    <group
      ref={floatGroupRef}
      position={position}
      onPointerOver={() => {
        setHovered(true);
        document.body.style.cursor = 'pointer';
      }}
      onPointerOut={() => {
        setHovered(false);
        document.body.style.cursor = 'auto';
      }}
    >
      <group ref={pointerGroupRef}>
        {/* Inner mysterious emerald-aqua core refracting inside the glass */}
        <mesh ref={innerCoreRef} position={[0, 0.02, 0]}>
          <octahedronGeometry args={[0.34, 1]} />
          <meshStandardMaterial
            color={THEME.colors.aqua}
            emissive={THEME.colors.emeraldHighlight}
            emissiveIntensity={1.2}
            roughness={0.2}
            metalness={0.3}
            toneMapped={false}
          />
        </mesh>
        <pointLight
          position={[0, 0.05, 0]}
          color={THEME.colors.aqua}
          intensity={1.3}
          distance={3.2}
          decay={2}
        />

        {/* Gift Box Base (Emerald Glass) */}
        <RoundedBox args={[1.38, 1.05, 1.38]} radius={0.05} smoothness={5} castShadow receiveShadow>
          <meshPhysicalMaterial {...glassMaterialProps} />
        </RoundedBox>

        {/* Soft Glowing Edges on Base */}
        <lineSegments geometry={baseEdges}>
          <lineBasicMaterial
            color={THEME.colors.aqua}
            transparent
            opacity={hovered ? 0.55 : 0.32}
            toneMapped={false}
          />
        </lineSegments>

        {/* Champagne-Gold Ribbon Bands on Base */}
        <mesh castShadow receiveShadow>
          <boxGeometry args={[1.402, 1.056, 0.16]} />
          <meshStandardMaterial {...goldRibbonProps} />
        </mesh>
        <mesh castShadow receiveShadow>
          <boxGeometry args={[0.16, 1.056, 1.402]} />
          <meshStandardMaterial {...goldRibbonProps} />
        </mesh>

        {/* Gift Box Lid */}
        <group position={[0, 0.57, 0]}>
          <RoundedBox args={[1.48, 0.26, 1.48]} radius={0.045} smoothness={5} castShadow receiveShadow>
            <meshPhysicalMaterial {...glassMaterialProps} />
          </RoundedBox>

          {/* Soft Glowing Edges on Lid */}
          <lineSegments geometry={lidEdges}>
            <lineBasicMaterial
              color={THEME.colors.aqua}
              transparent
              opacity={hovered ? 0.65 : 0.38}
              toneMapped={false}
            />
          </lineSegments>

          {/* Champagne-Gold Ribbon Bands on Lid */}
          <mesh castShadow receiveShadow>
            <boxGeometry args={[1.502, 0.272, 0.165]} />
            <meshStandardMaterial {...goldRibbonProps} />
          </mesh>
          <mesh castShadow receiveShadow>
            <boxGeometry args={[0.165, 0.272, 1.502]} />
            <meshStandardMaterial {...goldRibbonProps} />
          </mesh>

          {/* Sculpted Champagne-Gold Bow on Top */}
          <group position={[0, 0.15, 0]}>
            {/* Center knot */}
            <mesh castShadow scale={[1.1, 0.72, 1.1]}>
              <sphereGeometry args={[0.105, 20, 20]} />
              <meshStandardMaterial {...goldRibbonProps} />
            </mesh>

            {/* 4 Bow Loops */}
            {bowLoopGeos.map((geo, idx) => (
              <mesh key={`loop-${idx}`} geometry={geo} castShadow>
                <meshStandardMaterial {...goldRibbonProps} />
              </mesh>
            ))}

            {/* 2 Flowing Tails */}
            {tailGeos.map((geo, idx) => (
              <mesh key={`tail-${idx}`} geometry={geo} castShadow>
                <meshStandardMaterial {...goldRibbonProps} />
              </mesh>
            ))}
          </group>
        </group>
      </group>

      {/* Selective Main World Greeting Mascot */}
      <RoyalMascot3D visible mode="idle_greet" position={[1.45, -0.58, 0.35]} scale={0.62} />
    </group>
  );
}
