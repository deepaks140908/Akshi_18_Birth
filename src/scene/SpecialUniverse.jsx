import { memo, useEffect, useMemo, useRef, useState } from 'react';
import { useFrame } from '@react-three/fiber';
import { RoundedBox, Text } from '@react-three/drei';
import * as THREE from 'three';
import { PHASES } from '../config/phases';
import { SPECIAL_QUALITIES } from '../data/specialQualities';
import { useExperience } from '../context/ExperienceContext';
import { useReducedMotion } from '../hooks/useReducedMotion';
import { useViewport } from '../hooks/useViewport';
import SpecialDisplayObject from './SpecialDisplays';
import { SculptedHeart3D } from './shared/RealisticModels';

/**
 * Individual wooden-and-ivory museum exhibition plinth with plaque and 3D diorama.
 */
const MuseumExhibition = memo(function MuseumExhibition({
  quality,
  index,
  isSelected,
  isDimmed,
  isSceneActive,
  onSelect,
}) {
  const [hovered, setHovered] = useState(false);
  const active = isSelected || hovered;

  useEffect(() => {
    document.body.style.cursor = hovered ? 'pointer' : 'auto';
    return () => {
      document.body.style.cursor = 'auto';
    };
  }, [hovered]);

  return (
    <group
      position={quality.position}
      onPointerOver={(e) => {
        e.stopPropagation();
        setHovered(true);
      }}
      onPointerOut={(e) => {
        e.stopPropagation();
        setHovered(false);
      }}
      onClick={(e) => {
        e.stopPropagation();
        onSelect(index);
      }}
    >
      {/* Warm Wooden Museum Pedestal */}
      <mesh position={[0, -0.18, 0]}>
        <cylinderGeometry args={[0.68, 0.74, 0.36, 22]} />
        <meshStandardMaterial color="#8F5C38" roughness={0.68} />
      </mesh>
      {/* Ivory Marble Top */}
      <mesh position={[0, 0.04, 0]}>
        <cylinderGeometry args={[0.72, 0.7, 0.08, 22]} />
        <meshStandardMaterial color="#FFF8EC" roughness={0.48} />
      </mesh>
      {/* Subtle Golden Rim */}
      <mesh position={[0, 0.085, 0]} rotation={[Math.PI / 2, 0, 0]}>
        <torusGeometry args={[0.71, active ? 0.018 : 0.01, 8, 36]} />
        <meshStandardMaterial
          color="#D6B779"
          emissive="#D6B779"
          emissiveIntensity={isSelected ? 1.1 : hovered ? 0.75 : isDimmed ? 0.1 : 0.35}
        />
      </mesh>

      {active && (
        <pointLight position={[0, 0.95, 0.35]} color="#FFE8B6" intensity={1.5} distance={4.0} decay={2} />
      )}

      {/* Unique Exhibition 3D Diorama */}
      <SpecialDisplayObject type={quality.visual} isActive={active} isSceneActive={isSceneActive} />

      {/* Small Wooden Museum Plaque */}
      <group position={[0, -0.22, 0.76]} rotation={[-0.35, 0, 0]}>
        <RoundedBox args={[0.92, 0.18, 0.03]} radius={0.01}>
          <meshStandardMaterial color="#5E3924" roughness={0.65} />
        </RoundedBox>
        <mesh position={[0, 0, 0.016]}>
          <boxGeometry args={[0.84, 0.13, 0.008]} />
          <meshStandardMaterial color="#FFF9EC" roughness={0.55} />
        </mesh>
        <Text
          position={[0, 0, 0.025]}
          fontSize={0.052}
          maxWidth={0.78}
          textAlign="center"
          color="#18442C"
          anchorX="center"
          anchorY="middle"
        >
          {`${quality.letter} · ${quality.title}`}
        </Text>
      </group>
    </group>
  );
});

/**
 * Phase 4 3D Scene: "THE MAGICAL FRIENDSHIP MUSEUM" ("WHY YOU'RE SO SPECIAL").
 * Features welcoming wooden double doors, curved meadow entrance pathway,
 * 3D museum nameboard, five unique exhibitions, and central friendship sculpture.
 */
export default function SpecialUniverse() {
  const { currentPhase, selectedQualityIndex, selectQuality } = useExperience();
  const prefersReducedMotion = useReducedMotion();
  const { isMobile } = useViewport();

  const isActive = currentPhase === PHASES.SPECIAL;
  const hasSelection = isActive && selectedQualityIndex !== null;

  const leftDoorRef = useRef(null);
  const rightDoorRef = useRef(null);
  const centerSculptureRef = useRef(null);
  const centerGlowRef = useRef(null);
  const visitedMaskRef = useRef(new Set());

  // Track if visitor has viewed the 5th exhibition to illuminate the central sculpture
  const [hasCompletedTour, setHasCompletedTour] = useState(false);

  if (isActive && selectedQualityIndex !== null) {
    visitedMaskRef.current.add(selectedQualityIndex);
    if (selectedQualityIndex === SPECIAL_QUALITIES.length - 1 && !hasCompletedTour) {
      setHasCompletedTour(true);
    }
  }

  // Curved entrance pathway geometry
  const entrancePathGeo = useMemo(() => {
    const curve = new THREE.CatmullRomCurve3([
      new THREE.Vector3(-0.35, -0.73, -46.8),
      new THREE.Vector3(0.25, -0.73, -48.6),
      new THREE.Vector3(0.0, -0.73, -50.6),
    ]);
    return new THREE.TubeGeometry(curve, 24, 0.55, 6, false);
  }, []);

  useEffect(() => {
    return () => {
      entrancePathGeo.dispose();
    };
  }, [entrancePathGeo]);

  useFrame(({ clock }, delta) => {
    if (!isActive) return;
    const t = clock.getElapsedTime();
    const dt = Math.min(delta, 0.05);
    const smooth = prefersReducedMotion ? 1 : 1 - Math.exp(-3.5 * dt);

    // Welcoming entrance wooden double doors swing open when entering the museum
    if (leftDoorRef.current && rightDoorRef.current) {
      leftDoorRef.current.rotation.y = THREE.MathUtils.lerp(leftDoorRef.current.rotation.y, -1.45, smooth);
      rightDoorRef.current.rotation.y = THREE.MathUtils.lerp(rightDoorRef.current.rotation.y, 1.45, smooth);
    }

    // Gentle rotation & illumination for central friendship sculpture
    if (centerSculptureRef.current && !prefersReducedMotion) {
      centerSculptureRef.current.rotation.y = Math.sin(t * 0.45) * 0.25;
    }
    if (centerGlowRef.current) {
      const targetIntensity = hasCompletedTour && !hasSelection ? 2.4 : 0.85;
      centerGlowRef.current.intensity = THREE.MathUtils.lerp(
        centerGlowRef.current.intensity,
        targetIntensity,
        smooth
      );
    }
  });

  return (
    <group>
      {/* Meadow Grass Surroundings */}
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, -0.76, -52.5]}>
        <circleGeometry args={[12, 36]} />
        <meshStandardMaterial color="#83B96B" roughness={0.88} />
      </mesh>

      {/* Curved Pathway Leading Inside Museum */}
      <mesh geometry={entrancePathGeo} scale={[1, 0.06, 1]}>
        <meshStandardMaterial color="#E6D5B8" roughness={0.82} />
      </mesh>

      {/* Museum Warm Wooden Floor Platform */}
      <mesh position={[0, -0.72, -53.6]}>
        <cylinderGeometry args={[4.85, 5.05, 0.14, 36]} />
        <meshStandardMaterial color="#A6744C" roughness={0.68} />
      </mesh>
      <mesh position={[0, -0.648, -53.6]} rotation={[Math.PI / 2, 0, 0]}>
        <torusGeometry args={[4.82, 0.035, 6, 48]} />
        <meshStandardMaterial color="#D6B779" metalness={0.55} roughness={0.35} />
      </mesh>

      {/* Museum Entrance Archway, Windows, Double Doors & Elevated Nameboard */}
      <group position={[0, -0.65, -49.5]}>
        {/* Left & Right Ivory Pillars + Windows */}
        {[-1.55, 1.55].map((px) => (
          <group key={px} position={[px, 0.85, 0]}>
            <RoundedBox args={[0.95, 1.7, 0.22]} radius={0.02}>
              <meshStandardMaterial color="#FFF6E5" roughness={0.72} />
            </RoundedBox>
            {/* Sunlit Window */}
            <mesh position={[0, 0.1, 0.115]}>
              <boxGeometry args={[0.52, 0.85, 0.02]} />
              <meshStandardMaterial color="#FFF4D2" emissive="#FFE5A3" emissiveIntensity={0.55} />
            </mesh>
          </group>
        ))}

        {/* Top Lintel Beam */}
        <RoundedBox args={[4.2, 0.36, 0.26]} radius={0.02} position={[0, 1.85, 0]}>
          <meshStandardMaterial color="#8F5C38" roughness={0.68} />
        </RoundedBox>

        {/* Clear 3D Museum Nameboard Above Entrance */}
        <group position={[0, 2.34, 0.08]}>
          {/* 4-Piece Wooden Outer Frame (no brown crossbars behind text) */}
          <mesh position={[0, 0.21, 0]}>
            <boxGeometry args={[3.16, 0.05, 0.07]} />
            <meshStandardMaterial color="#5E3924" roughness={0.62} />
          </mesh>
          <mesh position={[0, -0.21, 0]}>
            <boxGeometry args={[3.16, 0.05, 0.07]} />
            <meshStandardMaterial color="#5E3924" roughness={0.62} />
          </mesh>
          <mesh position={[-1.555, 0, 0]}>
            <boxGeometry args={[0.05, 0.47, 0.07]} />
            <meshStandardMaterial color="#5E3924" roughness={0.62} />
          </mesh>
          <mesh position={[1.555, 0, 0]}>
            <boxGeometry args={[0.05, 0.47, 0.07]} />
            <meshStandardMaterial color="#5E3924" roughness={0.62} />
          </mesh>
          <mesh position={[0, 0, 0]}>
            <boxGeometry args={[3.06, 0.37, 0.03]} />
            <meshStandardMaterial color="#FFF9EC" roughness={0.54} />
          </mesh>
          <Text
            position={[0, 0, 0.03]}
            fontSize={0.145}
            fontWeight={700}
            letterSpacing={0.03}
            maxWidth={5.5}
            textAlign="center"
            color="#18442C"
            anchorX="center"
            anchorY="middle"
          >
            THE MAGICAL FRIENDSHIP MUSEUM
          </Text>
        </group>

        {/* Welcoming Wooden Double Doors */}
        <group ref={leftDoorRef} position={[-1.02, 0.8, 0]}>
          <RoundedBox args={[0.98, 1.56, 0.06]} radius={0.015} position={[0.49, 0, 0]}>
            <meshStandardMaterial color="#7C5234" roughness={0.65} />
          </RoundedBox>
          <mesh position={[0.86, 0, 0.045]}>
            <sphereGeometry args={[0.032, 8, 8]} />
            <meshStandardMaterial color="#D6B779" metalness={0.8} roughness={0.25} />
          </mesh>
        </group>
        <group ref={rightDoorRef} position={[1.02, 0.8, 0]}>
          <RoundedBox args={[0.98, 1.56, 0.06]} radius={0.015} position={[-0.49, 0, 0]}>
            <meshStandardMaterial color="#7C5234" roughness={0.65} />
          </RoundedBox>
          <mesh position={[-0.86, 0, 0.045]}>
            <sphereGeometry args={[0.032, 8, 8]} />
            <meshStandardMaterial color="#D6B779" metalness={0.8} roughness={0.25} />
          </mesh>
        </group>
      </group>

      {/* Central Friendship Sculpture (Illuminates on Final Museum Moment) */}
      <group position={[0, -0.65, -52.8]}>
        <mesh position={[0, 0.18, 0]}>
          <cylinderGeometry args={[0.46, 0.54, 0.36, 20]} />
          <meshStandardMaterial color="#FFF8EC" roughness={0.5} />
        </mesh>
        <mesh position={[0, 0.37, 0]} rotation={[Math.PI / 2, 0, 0]}>
          <torusGeometry args={[0.46, 0.016, 8, 32]} />
          <meshStandardMaterial color="#D6B779" metalness={0.7} roughness={0.28} />
        </mesh>
        <group ref={centerSculptureRef} position={[0, 0.62, 0]}>
          <SculptedHeart3D scale={0.78} color="#3B8256" />
          <mesh rotation={[Math.PI / 2.4, 0.3, 0]}>
            <torusGeometry args={[0.32, 0.018, 8, 32]} />
            <meshStandardMaterial color="#E7CC91" metalness={0.75} roughness={0.25} />
          </mesh>
        </group>
        <pointLight
          ref={centerGlowRef}
          position={[0, 1.35, 0.4]}
          color="#FFE8B6"
          intensity={0.85}
          distance={6}
          decay={2}
        />
      </group>

      {/* Five Unique Museum Exhibitions (on mobile, focus cleanly on selected one if open) */}
      {SPECIAL_QUALITIES.map((quality, index) => {
        if (isMobile && hasSelection && selectedQualityIndex !== index) return null;
        return (
          <MuseumExhibition
            key={quality.id}
            quality={quality}
            index={index}
            isSelected={isActive && selectedQualityIndex === index}
            isDimmed={hasSelection && selectedQualityIndex !== index}
            isSceneActive={isActive}
            onSelect={selectQuality}
          />
        );
      })}

      {/* Warm Museum Interior Sunlight */}
      <pointLight position={[0, 2.8, -51.5]} color="#FFF5DF" intensity={1.5} distance={18} decay={2} />
    </group>
  );
}
