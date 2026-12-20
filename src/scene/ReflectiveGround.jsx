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
          mixBlur={0.82}
          mixStrength={1.65}
          roughness={0.26}
          depthScale={1.05}
          minDepthThreshold={0.4}
          maxDepthThreshold={1.4}
          color={THEME.colors.midnightNavy}
          metalness={0.55}
          mirror={0.58}
        />
      ) : (
        <meshStandardMaterial
          map={marbleTex}
          color="#1B344B"
          metalness={0.58}
          roughness={0.24}
          envMapIntensity={1.45}
        />
      )}
    </mesh>
  );
}
