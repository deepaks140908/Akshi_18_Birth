import { MeshReflectorMaterial } from '@react-three/drei';
import { THEME } from '../config/theme';
import { useExperience } from '../context/ExperienceContext';

/**
 * Reflective midnight-emerald ground plane.
 * Uses MeshReflectorMaterial on capable GPUs and a zero-overhead
 * metallic emerald surface in low-spec PERFORMANCE mode.
 */
export default function ReflectiveGround() {
  const { perfSettings } = useExperience();

  return (
    <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, -0.82, 0]} receiveShadow={perfSettings.shadows}>
      <circleGeometry args={[36, 64]} />
      {perfSettings.enableReflector ? (
        <MeshReflectorMaterial
          blur={[240, 80]}
          resolution={perfSettings.reflectorResolution}
          mixBlur={0.85}
          mixStrength={2.1}
          roughness={0.28}
          depthScale={1.1}
          minDepthThreshold={0.4}
          maxDepthThreshold={1.4}
          color={THEME.colors.bgPrimary}
          metalness={0.65}
          mirror={0.72}
        />
      ) : (
        <meshStandardMaterial
          color={THEME.colors.bgPrimary}
          metalness={0.78}
          roughness={0.22}
          envMapIntensity={1.4}
        />
      )}
    </mesh>
  );
}
