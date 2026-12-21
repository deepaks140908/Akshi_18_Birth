import { memo, useMemo, useRef, useState } from 'react';
import { useFrame } from '@react-three/fiber';
import { Text } from '@react-three/drei';
import * as THREE from 'three';
import { THEME } from '../config/theme';
import { PHASES } from '../config/phases';
import { JOURNEY_MILESTONES } from '../data/journey';
import { useExperience } from '../context/ExperienceContext';
import { useReducedMotion } from '../hooks/useReducedMotion';
import JourneySymbol from './JourneySymbols';

/**
 * Individual floating emerald stepping stone with symbolic illustration,
 * subtle golden highlight on hover/selection, and milestone label.
 */
const MilestonePlatform = memo(function MilestonePlatform({
  milestone,
  index,
  isSelected,
  isDimmed,
  onSelect,
}) {
  const groupRef = useRef();
  const [hovered, setHovered] = useState(false);
  const prefersReducedMotion = useReducedMotion();

  useFrame(({ clock }) => {
    if (!groupRef.current || prefersReducedMotion) return;
    const t = clock.getElapsedTime();
    groupRef.current.position.y =
      milestone.position[1] + Math.sin(t * 0.85 + index * 1.1) * 0.045;
  });

  const active = isSelected || hovered;

  return (
    <group
      ref={groupRef}
      position={milestone.position}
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
      {/* Faceted floating emerald stone underside */}
      <mesh position={[0, -0.32, 0]} rotation={[Math.PI, index * 0.9, 0]} castShadow receiveShadow>
        <coneGeometry args={[0.82, 0.72, 7]} />
        <meshStandardMaterial color={THEME.colors.bgSecondary} roughness={0.55} metalness={0.25} />
      </mesh>

      {/* Reflective emerald stepping stone surface */}
      <mesh position={[0, 0.04, 0]} receiveShadow>
        <cylinderGeometry args={[0.86, 0.82, 0.1, 24]} />
        <meshStandardMaterial
          color={THEME.colors.deepEmerald}
          roughness={0.24}
          metalness={0.45}
          emissive={active ? THEME.colors.emeraldHighlight : '#000000'}
          emissiveIntensity={active ? 0.25 : 0}
        />
      </mesh>

      {/* Champagne-gold halo ring */}
      <mesh position={[0, 0.095, 0]} rotation={[Math.PI / 2, 0, 0]}>
        <torusGeometry args={[0.84, active ? 0.018 : 0.011, 8, 48]} />
        <meshStandardMaterial
          color={THEME.colors.champagneGold}
          emissive={THEME.colors.champagneGold}
          emissiveIntensity={isSelected ? 1.5 : hovered ? 1.15 : isDimmed ? 0.2 : 0.65}
          toneMapped={false}
        />
      </mesh>

      {/* Subtle golden glow light when selected or hovered */}
      {active && (
        <pointLight
          position={[0, 0.75, 0]}
          color={THEME.colors.champagneGold}
          intensity={isSelected ? 1.8 : 1.0}
          distance={4}
          decay={2}
        />
      )}

      {/* Symbolic 3D Illustration */}
      <JourneySymbol type={milestone.symbol} isActive={active} />

      {/* Minimal Floating Milestone Number + Title (hidden when selected so panel shows it cleanly) */}
      {!isSelected && (
        <Text
          position={[0, -0.52, 0.96]}
          fontSize={0.105}
          maxWidth={1.65}
          lineHeight={1.18}
          textAlign="center"
          color={THEME.colors.champagneGold}
          anchorX="center"
          anchorY="middle"
          fillOpacity={isDimmed ? 0.22 : 0.92}
        >
          {`${milestone.number} · ${milestone.title}`}
        </Text>
      )}
    </group>
  );
});

/**
 * Phase 3 3D Scene: "HOW OUR LITTLE STORY BEGAN"
 * Curved glowing pathway, champagne-gold light trails, and 7 interactive milestones.
 */
export default function JourneyUniverse() {
  const { currentPhase, selectedMilestoneIndex, selectMilestone } = useExperience();
  const isActive = currentPhase === PHASES.JOURNEY;
  const hasSelection = isActive && selectedMilestoneIndex !== null;

  const { mainPathGeo, trailGeo } = useMemo(() => {
    const points = [
      new THREE.Vector3(0, -0.58, -19.5),
      ...JOURNEY_MILESTONES.map(
        (m) => new THREE.Vector3(m.position[0], m.position[1] - 0.14, m.position[2])
      ),
    ];
    const curve = new THREE.CatmullRomCurve3(points);
    return {
      mainPathGeo: new THREE.TubeGeometry(curve, 96, 0.028, 8, false),
      trailGeo: new THREE.TubeGeometry(curve, 96, 0.009, 6, false),
    };
  }, []);

  return (
    <group>
      {/* Curved glowing emerald-gold pathway */}
      <mesh geometry={mainPathGeo}>
        <meshStandardMaterial
          color={THEME.colors.deepEmerald}
          emissive={THEME.colors.emeraldHighlight}
          emissiveIntensity={hasSelection ? 0.25 : 0.65}
          transparent
          opacity={hasSelection ? 0.45 : 0.82}
        />
      </mesh>

      {/* Champagne-gold light trail */}
      <mesh geometry={trailGeo} position={[0, 0.03, 0]}>
        <meshStandardMaterial
          color={THEME.colors.champagneGold}
          emissive={THEME.colors.champagneGold}
          emissiveIntensity={hasSelection ? 0.35 : 1.05}
          toneMapped={false}
        />
      </mesh>

      {/* Seven Interactive Milestones */}
      {JOURNEY_MILESTONES.map((milestone, index) => (
        <MilestonePlatform
          key={milestone.id}
          milestone={milestone}
          index={index}
          isSelected={isActive && selectedMilestoneIndex === index}
          isDimmed={hasSelection && selectedMilestoneIndex !== index}
          onSelect={selectMilestone}
        />
      ))}

      {/* Soft journey atmospheric lighting */}
      <pointLight
        position={[0, 3.2, -30]}
        color={THEME.colors.emeraldHighlight}
        intensity={hasSelection ? 0.6 : 1.5}
        distance={24}
        decay={2}
      />
    </group>
  );
}
