import { EffectComposer, Bloom, Vignette } from '@react-three/postprocessing';

export default function PostProcessingEffects({ isDimmed }) {
  return (
    <EffectComposer multisampling={0}>
      <Bloom
        mipmapBlur
        luminanceThreshold={0.82}
        luminanceSmoothing={0.35}
        intensity={isDimmed ? 0.35 : 0.62}
      />
      <Vignette eskil={false} offset={0.18} darkness={isDimmed ? 0.68 : 0.52} />
    </EffectComposer>
  );
}
