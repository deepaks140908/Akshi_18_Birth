import { useMemo } from 'react';
import { THEME } from '../config/theme';
import { useExperience } from '../context/ExperienceContext';
import { getBlackMarbleTexture } from '../utils/proceduralTextures';

/**
 * Bright, sunlit fresh green grassland ground plane for Our Little Friendship Meadow.
 */
export default function ReflectiveGround() {
  const { perfSettings } = useExperience();
  const grassTex = useMemo(() => getBlackMarbleTexture(), []);

  return (
    <mesh
      rotation={[-Math.PI / 2, 0, 0]}
      position={[0, -0.82, -55]}
      receiveShadow={perfSettings.shadows}
    >
      <circleGeometry args={[125, 64]} />
      <meshStandardMaterial
        map={grassTex}
        color={THEME.colors.freshGrass}
        roughness={0.88}
        metalness={0.02}
      />
    </mesh>
  );
}
