import { memo, useMemo, useState } from 'react';
import { Canvas } from '@react-three/fiber';
import { isWebGLAvailable } from '../../utils/webgl';
import { useExperience } from '../../context/ExperienceContext';
import { useReducedMotion } from '../../hooks/useReducedMotion';
import PageHero3DModel from './PageHero3DModel';
import { LetterSticker, BirthdayCakeSticker } from './ScrapbookStickers';

/**
 * Lightweight hero stage for the active scrapbook page.
 * Uses CSS 3D transforms in low-spec PERFORMANCE mode (or when WebGL is unavailable)
 * to avoid creating multiple WebGL contexts on integrated graphics.
 */
const PageHero3D = memo(function PageHero3D({ letter, accentColor, isFinalNote }) {
  const { perfSettings } = useExperience();
  const webglSupported = useMemo(() => isWebGLAvailable(), []);
  const prefersReducedMotion = useReducedMotion();
  const [tilt, setTilt] = useState({ rx: 0, ry: 0 });

  if (!webglSupported || !perfSettings.use3DBookHero) {
    return (
      <div
        className="page-hero-3d is-fallback"
        onMouseMove={(e) => {
          if (prefersReducedMotion) return;
          const rect = e.currentTarget.getBoundingClientRect();
          const nx = (e.clientX - rect.left) / rect.width - 0.5;
          const ny = (e.clientY - rect.top) / rect.height - 0.5;
          setTilt({ rx: -ny * 14, ry: nx * 16 });
        }}
        onMouseLeave={() => setTilt({ rx: 0, ry: 0 })}
      >
        <div
          style={{
            transform: prefersReducedMotion
              ? undefined
              : `perspective(700px) rotateX(${tilt.rx}deg) rotateY(${tilt.ry}deg) scale(1.45)`,
            transition: 'transform 0.2s ease-out',
          }}
        >
          {isFinalNote ? (
            <BirthdayCakeSticker />
          ) : (
            <LetterSticker letter={letter} accentColor={accentColor} />
          )}
        </div>
      </div>
    );
  }

  return (
    <div className="page-hero-3d" aria-label={`3D illustration for ${letter}`}>
      <Canvas
        shadows={perfSettings.shadows}
        dpr={perfSettings.dpr}
        frameloop={prefersReducedMotion ? 'demand' : 'always'}
        camera={{ position: [0, 0.25, 2.85], fov: 38, near: 0.1, far: 20 }}
        gl={{ antialias: true, alpha: true, powerPreference: 'low-power' }}
      >
        <ambientLight intensity={0.72} />
        <directionalLight position={[2.2, 3.2, 2.5]} intensity={1.15} castShadow={perfSettings.shadows} />
        <pointLight position={[-1.8, 1.2, 1.8]} intensity={0.65} color={accentColor} />
        <PageHero3DModel letter={letter} accentColor={accentColor} />
      </Canvas>
    </div>
  );
});

export default PageHero3D;
