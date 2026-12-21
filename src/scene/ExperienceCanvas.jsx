import { lazy, Suspense, useEffect } from 'react';
import { Canvas, useThree } from '@react-three/fiber';
import { Environment, Lightformer } from '@react-three/drei';
import { EffectComposer, Bloom, Vignette } from '@react-three/postprocessing';
import * as THREE from 'three';
import { THEME } from '../config/theme';
import { PHASES } from '../config/phases';
import { useExperience } from '../context/ExperienceContext';
import CameraRig from './CameraRig';
import MidnightSky from './MidnightSky';
import Fireflies from './Fireflies';
import ReflectiveGround from './ReflectiveGround';
import EmeraldGiftBox from './EmeraldGiftBox';
import FriendshipMeadow from './shared/FriendshipMeadow';
import BenchBunny3D from './shared/BenchBunny3D';
import PaperPlane3D from './shared/PaperPlane3D';
import BicycleRabbit3D from './shared/BicycleRabbit3D';

// Lazy-load major 3D phase environments so only the active phase is retained in memory
const BirthdayOpeningScene = lazy(() => import('./opening/BirthdayOpeningScene'));
const MemoryUniverse = lazy(() => import('./MemoryUniverse'));
const JourneyUniverse = lazy(() => import('./JourneyUniverse'));
const SpecialUniverse = lazy(() => import('./SpecialUniverse'));
const Book3D = lazy(() => import('./Book3D'));
const LittleWorldUniverse = lazy(() => import('./littleWorld/LittleWorldUniverse'));
const PromisesUniverse = lazy(() => import('./PromisesUniverse'));
const FinaleUniverse = lazy(() => import('./FinaleUniverse'));
const HiddenSurprise3D = lazy(() => import('./surprises/HiddenSurprise3D'));
const GoldenButterfly3D = lazy(() => import('./surprises/GoldenButterfly3D'));

/**
 * Throttles rendering to ~30 FPS on low-spec hardware and pauses when tab is hidden.
 */
function FrameRateController({ targetFps, paused }) {
  const { invalidate } = useThree();

  useEffect(() => {
    if (paused) return undefined;
    const intervalMs = Math.round(1000 / targetFps);
    const id = setInterval(() => {
      if (!document.hidden) {
        invalidate();
      }
    }, intervalMs);
    return () => clearInterval(id);
  }, [invalidate, targetFps, paused]);

  return null;
}

/**
 * Root 3D Canvas for Akshi's World.
 * Renders only one major 3D environment at a time, adapts DPR/shadows/post-processing
 * to hardware capabilities, and handles WebGL context loss gracefully.
 */
export default function ExperienceCanvas() {
  const {
    currentPhase,
    selectedMemoryIndex,
    selectedMilestoneIndex,
    selectedQualityIndex,
    isBookOpen,
    selectedPromiseIndex,
    finaleStage,
    cakeCelebrationStage,
    perfSettings,
    setWebglContextLost,
    isNavigatorOpen,
  } = useExperience();

  const isDimmed =
    selectedMemoryIndex !== null ||
    selectedMilestoneIndex !== null ||
    selectedQualityIndex !== null ||
    isBookOpen ||
    selectedPromiseIndex !== null ||
    finaleStage === 'reading' ||
    cakeCelebrationStage === 'fireworks' ||
    cakeCelebrationStage === 'title';

  const fogDensity =
    currentPhase === PHASES.JOURNEY ||
    currentPhase === PHASES.SPECIAL ||
    currentPhase === PHASES.BOOK ||
    currentPhase === PHASES.LITTLE_WORLD ||
    currentPhase === PHASES.PROMISES ||
    currentPhase === PHASES.FINALE
      ? isDimmed
        ? 0.025
        : 0.013
      : isDimmed
        ? 0.044
        : THEME.fog.density;

  // Pause main canvas while BookReader's 3D hero or SectionNavigator's preview is open
  const isMainCanvasPaused =
    isNavigatorOpen || (currentPhase === PHASES.BOOK && isBookOpen && perfSettings.use3DBookHero);

  return (
    <div className="canvas-wrapper">
      <Canvas
        shadows={perfSettings.shadows}
        dpr={perfSettings.dpr}
        frameloop={isMainCanvasPaused ? 'never' : perfSettings.targetFps < 60 ? 'demand' : 'always'}
        camera={{ position: [0, 2.2, 8.2], fov: 42, near: 0.1, far: 120 }}
        gl={{
          antialias: perfSettings.tier === 'quality',
          powerPreference: perfSettings.tier === 'quality' ? 'high-performance' : 'low-power',
          toneMapping: THREE.ACESFilmicToneMapping,
          toneMappingExposure: isDimmed ? 0.85 : 1.06,
        }}
        onCreated={({ gl }) => {
          const dom = gl.domElement;
          dom.addEventListener(
            'webglcontextlost',
            (e) => {
              e.preventDefault();
              setWebglContextLost(true);
            },
            false
          );
          dom.addEventListener(
            'webglcontextrestored',
            () => {
              setWebglContextLost(false);
            },
            false
          );
        }}
      >
        <color attach="background" args={[THEME.colors.bgPrimary]} />
        <fogExp2 attach="fog" args={[THEME.fog.color, fogDensity]} />

        {perfSettings.targetFps < 60 && (
          <FrameRateController targetFps={perfSettings.targetFps} paused={isMainCanvasPaused} />
        )}

        {/* Warm Natural Meadow Sunlight */}
        <ambientLight
          intensity={isDimmed ? 0.58 : THEME.lighting.ambientIntensity}
          color={THEME.colors.cloudWhite}
        />
        <directionalLight
          position={[6, 10, 6]}
          intensity={isDimmed ? 0.72 : 1.4}
          color={THEME.colors.warmSunlight}
        />
        <pointLight
          position={[2.8, 2.5, 3.0]}
          intensity={isDimmed ? 0.7 : THEME.lighting.goldAccentIntensity}
          color={THEME.lighting.goldAccentColor}
          distance={16}
          decay={2}
        />
        <pointLight
          position={[-2.8, 1.6, 2.4]}
          intensity={isDimmed ? 0.55 : THEME.lighting.emeraldFillIntensity}
          color={THEME.colors.skyBlue}
          distance={14}
          decay={2}
        />

        {/* Procedural Studio Environment for Crystal, Black Marble & Liquid Gold Reflections */}
        <Environment resolution={perfSettings.tier === 'quality' ? 256 : 128}>
          <group rotation={[-Math.PI / 4, 0, 0]}>
            <Lightformer
              form="rect"
              intensity={2.4}
              color={THEME.colors.liquidGold}
              scale={[8, 2, 1]}
              position={[-3, 5, -4]}
            />
            <Lightformer
              form="rect"
              intensity={2.0}
              color={THEME.colors.champagneGold}
              scale={[6, 1.5, 1]}
              position={[4, 3, 2]}
              rotation={[0, -Math.PI / 3, 0]}
            />
            <Lightformer
              form="ring"
              intensity={1.5}
              color={THEME.colors.pearlIvory}
              scale={4}
              position={[0, 6, 0]}
              rotation={[Math.PI / 2, 0, 0]}
            />
            <Lightformer
              form="rect"
              intensity={1.25}
              color={THEME.colors.magicalTeal}
              scale={[12, 4, 1]}
              position={[0, -3, 4]}
            />
          </group>
        </Environment>

        <Suspense fallback={null}>
          <CameraRig />
          <MidnightSky />
          <Fireflies />
          <ReflectiveGround />
          <FriendshipMeadow />
          <BenchBunny3D />
          <PaperPlane3D />
          <BicycleRabbit3D />

          {/* Active-Only Lazy-Loaded 3D Environment */}
          {currentPhase === PHASES.OPENING && <BirthdayOpeningScene />}
          {currentPhase === PHASES.WELCOME && <EmeraldGiftBox />}
          {currentPhase === PHASES.MEMORIES && <MemoryUniverse />}
          {currentPhase === PHASES.JOURNEY && <JourneyUniverse />}
          {currentPhase === PHASES.SPECIAL && <SpecialUniverse />}
          {currentPhase === PHASES.BOOK && <Book3D />}
          {currentPhase === PHASES.LITTLE_WORLD && <LittleWorldUniverse />}
          {currentPhase === PHASES.PROMISES && <PromisesUniverse />}
          {currentPhase === PHASES.FINALE && <FinaleUniverse />}
          <HiddenSurprise3D />
          <GoldenButterfly3D />

          {perfSettings.enablePostProcessing && (
            <EffectComposer multisampling={0}>
              <Bloom
                mipmapBlur
                luminanceThreshold={0.82}
                luminanceSmoothing={0.35}
                intensity={isDimmed ? 0.35 : 0.62}
              />
              <Vignette eskil={false} offset={0.18} darkness={isDimmed ? 0.68 : 0.52} />
            </EffectComposer>
          )}
        </Suspense>
      </Canvas>
    </div>
  );
}
