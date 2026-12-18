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
          mixStrength={2.1}
          roughness={0.26}
          depthScale={1.1}
          minDepthThreshold={0.4}
          maxDepthThreshold={1.4}
          color={THEME.colors.midnightBlack}
          metalness={0.68}
          mirror={0.72}
        />
      ) : (
        <meshStandardMaterial
          map={marbleTex}
          color="#121117"
          metalness={0.76}
          roughness={0.22}
          envMapIntensity={1.4}
        />
      )}
    </mesh>
  );
}
