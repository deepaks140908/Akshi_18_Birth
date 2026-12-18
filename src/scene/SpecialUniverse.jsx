import { memo, useRef, useState } from 'react';
import { useFrame } from '@react-three/fiber';
import { Text } from '@react-three/drei';
import { THEME } from '../config/theme';
import { PHASES } from '../config/phases';
import { SPECIAL_QUALITIES } from '../data/specialQualities';
import { useExperience } from '../context/ExperienceContext';
import { useReducedMotion } from '../hooks/useReducedMotion';
import SpecialDisplayObject from './SpecialDisplays';
import GalaDecor from './shared/GalaDecor';

/**
 * Individual floating glass display platform for a Special Quality.
 */
const SpecialPlatform = memo(function SpecialPlatform({
  quality,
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
      quality.position[1] + Math.sin(t * 0.9 + index * 1.25) * 0.04;
  });

  const active = isSelected || hovered;

  return (
    <group
      ref={groupRef}
      position={quality.position}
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
      {/* Floating Glass Display Platform */}
      <mesh position={[0, 0.04, 0]} receiveShadow>
        <cylinderGeometry args={[0.82, 0.76, 0.1, 28]} />
        <meshPhysicalMaterial
          color={THEME.colors.deepEmerald}
          transmission={0.62}
          transparent
          opacity={isDimmed ? 0.5 : 0.92}
          roughness={0.14}
          metalness={0.15}
          ior={1.48}
          thickness={0.35}
        />
      </mesh>

      {/* Champagne-gold rim ring */}
      <mesh position={[0, 0.095, 0]} rotation={[Math.PI / 2, 0, 0]}>
        <torusGeometry args={[0.8, active ? 0.017 : 0.01, 8, 48]} />
        <meshStandardMaterial
          color={THEME.colors.champagneGold}
          emissive={THEME.colors.champagneGold}
          emissiveIntensity={isSelected ? 1.45 : hovered ? 1.15 : isDimmed ? 0.2 : 0.65}
          toneMapped={false}
        />
      </mesh>

      {/* Soft highlight light on hover or selection */}
      {active && (
        <pointLight
          position={[0, 0.9, 0.3]}
          color={THEME.colors.champagneGold}
          intensity={isSelected ? 1.8 : 1.0}
          distance={4.2}
          decay={2}
        />
      )}

      {/* Unique 3D Display Object */}
      <SpecialDisplayObject type={quality.visual} isActive={active} />

      {/* Minimal Label */}
      <Text
        position={[0, -0.2, 0.86]}
        fontSize={0.095}
        color={THEME.colors.champagneGold}
        anchorX="center"
        anchorY="middle"
        fillOpacity={isDimmed ? 0.35 : 0.92}
      >
        {quality.title}
      </Text>
    </group>
  );
});

/**
 * Phase 4 3D Scene: "WHY YOU'RE SO SPECIAL"
 * Five floating glass display platforms in an emerald garden sanctuary.
 */
export default function SpecialUniverse() {
  const { currentPhase, selectedQualityIndex, selectQuality } = useExperience();
  const isActive = currentPhase === PHASES.SPECIAL;
  const hasSelection = isActive && selectedQualityIndex !== null;

  return (
    <group>
      <GalaDecor position={[0, 0, -53.5]} scale={1.2} variant="garden" />
      {SPECIAL_QUALITIES.map((quality, index) => (
        <SpecialPlatform
          key={quality.id}
          quality={quality}
          index={index}
          isSelected={isActive && selectedQualityIndex === index}
          isDimmed={hasSelection && selectedQualityIndex !== index}
          onSelect={selectQuality}
        />
      ))}

      {/* Soft sanctuary ambient accent */}
      <pointLight
        position={[0, 3.0, -52.5]}
        color={THEME.colors.emeraldHighlight}
        intensity={hasSelection ? 0.55 : 1.45}
        distance={18}
        decay={2}
      />
    </group>
  );
}
