import { useMemo } from 'react';
import { MeshReflectorMaterial } from '@react-three/drei';
import { THEME } from '../config/theme';
import { useExperience } from '../context/ExperienceContext';
import { getBlackMarbleTexture } from '../utils/proceduralTextures';

/**
 * Reflective black-marble ground plane with subtle champagne-gold veins.
 */
export default function ReflectiveGround() {
  const { perfSettings } = useExperience();
  const marbleTex = useMemo(() => getBlackMarbleTexture(), []);

  return (
    <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, -0.82, 0]} receiveShadow={perfSettings.shadows}>
      <circleGeometry args={[36, 64]} />
      {perfSettings.enableReflector ? (
        <MeshReflectorMaterial
          map={marbleTex}
          blur={[240, 80]}
          resolution={perfSettings.reflectorResolution}
          mixBlur={0.85}
          mixStrength={0.95}
          roughness={0.34}
          depthScale={1.0}
          minDepthThreshold={0.4}
          maxDepthThreshold={1.4}
          color={THEME.colors.warmIvory}
          metalness={0.22}
          mirror={0.38}
        />
      ) : (
        <meshStandardMaterial
          map={marbleTex}
          color={THEME.colors.warmIvory}
          metalness={0.18}
          roughness={0.32}
          envMapIntensity={1.05}
        />
      )}
    </mesh>
  );
}
