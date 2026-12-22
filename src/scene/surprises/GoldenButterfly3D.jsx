import { useEffect, useMemo, useRef, useState } from 'react';
import { useFrame } from '@react-three/fiber';
import * as THREE from 'three';
import { THEME } from '../../config/theme';
import { useExperience } from '../../context/ExperienceContext';
import { GOLDEN_BUTTERFLIES } from '../../data/adventure';

function createWingGeometry(isUpper = true) {
  const shape = new THREE.Shape();
  if (isUpper) {
    shape.moveTo(0, 0);
    shape.bezierCurveTo(0.11, 0.14, 0.24, 0.18, 0.26, 0.06);
    shape.bezierCurveTo(0.27, -0.02, 0.15, -0.06, 0, -0.02);
  } else {
    shape.moveTo(0, -0.02);
    shape.bezierCurveTo(0.14, -0.03, 0.21, -0.13, 0.13, -0.2);
    shape.bezierCurveTo(0.06, -0.22, 0.02, -0.13, 0, -0.06);
  }
  shape.closePath();
  return new THREE.ShapeGeometry(shape, 10);
}

function ButterflyItem({ butterfly, isCollected, onCollect, reducedMotion }) {
  const rootRef = useRef(null);
  const leftWingRef = useRef(null);
  const rightWingRef = useRef(null);
  const [hovered, setHovered] = useState(false);

  const upperWingGeom = useMemo(() => createWingGeometry(true), []);
  const lowerWingGeom = useMemo(() => createWingGeometry(false), []);

  useEffect(() => {
    return () => {
      upperWingGeom.dispose();
      lowerWingGeom.dispose();
    };
  }, [upperWingGeom, lowerWingGeom]);

  useFrame(({ clock }) => {
    const t = clock.getElapsedTime();
    if (rootRef.current) {
      const bob = reducedMotion ? 0 : Math.sin(t * 2.2 + butterfly.position[0]) * 0.08;
      const sway = reducedMotion ? 0 : Math.cos(t * 1.3 + butterfly.position[2]) * 0.05;
      rootRef.current.position.set(
        butterfly.position[0] + sway,
        butterfly.position[1] + bob,
        butterfly.position[2]
      );
      rootRef.current.rotation.y = Math.sin(t * 0.8) * 0.45 + 0.35;
      const targetScale = isCollected ? 0.52 : hovered ? 1.25 : 1;
      rootRef.current.scale.lerp(
        new THREE.Vector3(targetScale, targetScale, targetScale),
        0.14
      );
    }

    const flap = reducedMotion ? 0.35 : Math.sin(t * (hovered ? 12 : 7.5)) * 0.65 + 0.25;
    if (leftWingRef.current) leftWingRef.current.rotation.z = flap;
    if (rightWingRef.current) rightWingRef.current.rotation.z = -flap;
  });

  return (
    <group
      ref={rootRef}
      position={butterfly.position}
      rotation={[0.25, 0.35, 0]}
      onClick={(e) => {
        e.stopPropagation();
        onCollect(butterfly);
      }}
      onPointerOver={(e) => {
        e.stopPropagation();
        setHovered(true);
        document.body.style.cursor = 'pointer';
      }}
      onPointerOut={() => {
        setHovered(false);
        document.body.style.cursor = 'auto';
      }}
    >
      {/* Body */}
      <mesh rotation={[Math.PI / 2, 0, 0]}>
        <capsuleGeometry args={[0.018, 0.14, 4, 8]} />
        <meshStandardMaterial
          color={THEME.colors.velvetBlack}
          metalness={0.35}
          roughness={0.4}
        />
      </mesh>

      {/* Right Wings */}
      <group ref={rightWingRef} position={[0.012, 0, 0]}>
        <mesh geometry={upperWingGeom} rotation={[-Math.PI / 2, 0, 0]}>
          <meshStandardMaterial
            color={isCollected ? THEME.colors.roseGold : THEME.colors.liquidGold}
            emissive={THEME.colors.champagneGold}
            emissiveIntensity={isCollected ? 0.2 : hovered ? 0.9 : 0.48}
            metalness={0.86}
            roughness={0.18}
            side={THREE.DoubleSide}
            transparent
            opacity={isCollected ? 0.48 : 0.96}
          />
        </mesh>
        <mesh geometry={lowerWingGeom} rotation={[-Math.PI / 2, 0, 0]}>
          <meshStandardMaterial
            color={THEME.colors.champagneGold}
            emissive={THEME.colors.antiqueGold}
            emissiveIntensity={isCollected ? 0.15 : 0.38}
            metalness={0.82}
            roughness={0.22}
            side={THREE.DoubleSide}
            transparent
            opacity={isCollected ? 0.45 : 0.94}
          />
        </mesh>
      </group>

      {/* Left Wings (mirrored) */}
      <group ref={leftWingRef} position={[-0.012, 0, 0]} scale={[-1, 1, 1]}>
        <mesh geometry={upperWingGeom} rotation={[-Math.PI / 2, 0, 0]}>
          <meshStandardMaterial
            color={isCollected ? THEME.colors.roseGold : THEME.colors.liquidGold}
            emissive={THEME.colors.champagneGold}
            emissiveIntensity={isCollected ? 0.2 : hovered ? 0.9 : 0.48}
            metalness={0.86}
            roughness={0.18}
            side={THREE.DoubleSide}
            transparent
            opacity={isCollected ? 0.48 : 0.96}
          />
        </mesh>
        <mesh geometry={lowerWingGeom} rotation={[-Math.PI / 2, 0, 0]}>
          <meshStandardMaterial
            color={THEME.colors.champagneGold}
            emissive={THEME.colors.antiqueGold}
            emissiveIntensity={isCollected ? 0.15 : 0.38}
            metalness={0.82}
            roughness={0.22}
            side={THREE.DoubleSide}
            transparent
            opacity={isCollected ? 0.45 : 0.94}
          />
        </mesh>
      </group>

      {!isCollected && (
        <pointLight
          position={[0, 0.08, 0]}
          intensity={hovered ? 1.1 : 0.55}
          distance={2.2}
          color={THEME.colors.liquidGold}
        />
      )}
    </group>
  );
}

/**
 * Renders the active phase's collectible 3D golden butterfly.
 */
export default function GoldenButterfly3D() {
  const { currentPhase, collectedButterflyIds, collectButterfly, perfSettings } =
    useExperience();

  const phaseButterflies = useMemo(
    () => GOLDEN_BUTTERFLIES.filter((b) => b.phase === currentPhase),
    [currentPhase]
  );

  if (phaseButterflies.length === 0) return null;

  return (
    <group>
      {phaseButterflies.map((bf) => (
        <ButterflyItem
          key={bf.id}
          butterfly={bf}
          isCollected={collectedButterflyIds.includes(bf.id)}
          onCollect={collectButterfly}
          reducedMotion={perfSettings.reducedMotion}
        />
      ))}
    </group>
  );
}
