import { useEffect, useMemo, useRef } from 'react';
import { useFrame, useThree } from '@react-three/fiber';
import gsap from 'gsap';
import * as THREE from 'three';
import { PHASES, OPENING_STAGES } from '../config/phases';
import { MEMORIES } from '../data/memories';
import { JOURNEY_MILESTONES, journeyTrainState } from '../data/journey';
import { SPECIAL_QUALITIES, getCircularCameraPose, museumCameraState } from '../data/specialQualities';
import { wonderlandGateState } from './opening/RoyalGoldenDoorIntro';
import { WORLD_ZONES } from '../data/littleWorld';
import { FRIENDSHIP_PROMISES } from '../data/promises';
import { useExperience } from '../context/ExperienceContext';
import { useReducedMotion } from '../hooks/useReducedMotion';
import { useViewport } from '../hooks/useViewport';

/**
 * Manages the cinematic GSAP intro camera glide, phase-based camera transitions,
 * responsive mobile/tablet/orientation framing, and subtle pointer parallax.
 */
export default function CameraRig() {
  const { camera, size } = useThree();
  const { isMobile, isSmallPhone, isTablet, isLandscape } = useViewport();
  const {
    currentPhase,
    phaseConfig,
    setIsReady,
    selectedMemoryIndex,
    selectedMilestoneIndex,
    journeyStationIndex,
    isTrainTravelling,
    selectedQualityIndex,
    museumStage,
    isBookOpen,
    activeWorldZone,
    selectedPromiseIndex,
    finaleStage,
    openingStage,
    cakeCutDone,
    cakeCelebrationStage,
    perfSettings,
  } = useExperience();
  const prefersReducedMotion = useReducedMotion();
  const basePos = useRef(new THREE.Vector3(0, 2.2, 8.2));
  const targetLookAt = useRef(new THREE.Vector3(0, 0.55, 0));
  const touchPanRef = useRef({ x: 0, y: 0, active: false, startX: 0, startY: 0 });
  const tempLookVec = useMemo(() => new THREE.Vector3(), []);
  const hasMounted = useRef(false);

  const desiredCamera = useMemo(() => {
    const zPull = isSmallPhone ? 2.6 : isMobile ? 2.0 : isTablet ? 1.0 : isLandscape ? 1.2 : 0;

    if (currentPhase === PHASES.OPENING) {
      if (openingStage === OPENING_STAGES.ROYAL_DOOR_INTRO) {
        return {
          position: isSmallPhone
            ? [0, 1.05, 11.2]
            : isMobile
              ? [0, 1.08, 10.2]
              : [0, 1.12, 8.8],
          target: [0, 0.95, 3.35],
          isFocused: false,
        };
      }
      if (openingStage === OPENING_STAGES.DOOR_OPENING) {
        return {
          position: isMobile ? [0, 1.35, 4.9] : [0, 1.35, 4.4],
          target: [0, 0.45, 1.2],
          isFocused: false,
        };
      }
      if (openingStage === OPENING_STAGES.MASCOT_WELCOME_DANCE) {
        return {
          position: isSmallPhone
            ? [0, 1.35, 5.9]
            : isMobile
              ? [0, 1.3, 5.3]
              : [0, 1.25, 4.65],
          target: [0, 0.35, 1.45],
          isFocused: true,
        };
      }
      if (
        openingStage === OPENING_STAGES.CAKE_CUT &&
        cakeCutDone &&
        cakeCelebrationStage === 'mascot_dance'
      ) {
        return {
          position: isSmallPhone
            ? [0, 1.25, 6.45]
            : isMobile
              ? isLandscape
                ? [0, 1.2, 5.45]
                : [0, 1.2, 5.85]
              : [0.55, 1.48, 6.35],
          target: isMobile ? [0, 0.56, 1.85] : [0.52, 0.52, 0.35],
          isFocused: true,
        };
      }
      if (
        openingStage === OPENING_STAGES.CAKE_CUT &&
        cakeCutDone &&
        cakeCelebrationStage !== 'done'
      ) {
        return {
          position: isSmallPhone
            ? [-0.25, 1.85, 7.6]
            : isMobile
              ? [-0.25, 1.75, 6.9]
              : [-0.25, 1.65, 5.85],
          target: [-0.25, isMobile ? 1.05 : 0.95, -0.35],
          isFocused: true,
        };
      }
      if (openingStage === OPENING_STAGES.CANDLE_BLOW || openingStage === OPENING_STAGES.CAKE_CUT) {
        return {
          position: isMobile ? [-0.35, 2.02, 7.25 + (isSmallPhone ? 0.6 : 0)] : [-0.35, 1.72, 5.65],
          target: [-0.35, 0.42, 0],
          isFocused: true,
        };
      }
      if (openingStage === OPENING_STAGES.GIFT_BOX) {
        return {
          position: isMobile ? [1.2, 1.55, 6.4] : [1.15, 1.28, 4.8],
          target: [1.35, 0.12, 0.2],
          isFocused: true,
        };
      }
      if (openingStage === OPENING_STAGES.PORTAL_TRANSITION) {
        return {
          position: [0.1, 0.65, 2.4],
          target: [0.1, 0.55, 0],
          isFocused: true,
        };
      }
      // INTRO / CAKE
      return {
        position: isMobile ? [0, 2.05, 8.2 + (isSmallPhone ? 0.6 : 0)] : [0, 1.8, 6.8],
        target: [0.15, 0.42, 0],
        isFocused: false,
      };
    }
    if (currentPhase === PHASES.MEMORIES) {
      if (selectedMemoryIndex !== null) {
        const mem = MEMORIES[selectedMemoryIndex];
        if (mem) {
          return {
            position: [
              mem.position[0] * 0.72,
              mem.position[1] + 0.35,
              mem.position[2] + (isMobile ? 4.2 : 3.2),
            ],
            target: [mem.position[0], mem.position[1], mem.position[2]],
            isFocused: true,
          };
        }
      }
      return {
        position: isSmallPhone
          ? [0, 1.85, 4.8]
          : isMobile
            ? isLandscape
              ? [0, 1.55, -2.6]
              : [0, 1.78, 4.2]
            : isTablet
              ? [0, 1.56, -1.8]
              : [0, 1.48, -3.4],
        target: [0, isMobile && !isLandscape ? 0.65 : 0.72, -12.1],
        isFocused: false,
      };
    }
    if (currentPhase === PHASES.JOURNEY) {
      const idx = selectedMilestoneIndex !== null ? selectedMilestoneIndex : journeyStationIndex;
      if (idx < 0) {
        return {
          position: isMobile ? [-2.85, 1.48, -12.9] : [-3.45, 1.15, -14.7],
          target: [-5.35, isMobile ? 0.25 : 0.28, -19.2],
          isFocused: true,
        };
      }
      const m = JOURNEY_MILESTONES[idx] || JOURNEY_MILESTONES[0];
      return {
        position: [
          m.position[0] + m.cameraOffset[0] * (isMobile ? 0.82 : 1),
          m.position[1] + m.cameraOffset[1] + (isMobile ? 0.48 : 0.1),
          m.position[2] + m.cameraOffset[2] + (isMobile ? 1.45 : 0.2),
        ],
        target: [m.position[0], m.position[1] + (isMobile ? 0.2 : 0.32), m.position[2]],
        isFocused: true,
      };
    }
    if (currentPhase === PHASES.SPECIAL) {
      if (museumStage === 'INSIDE') {
        const idx = selectedQualityIndex ?? 0;
        const pose = getCircularCameraPose(SPECIAL_QUALITIES[idx]?.angle ?? 0, isMobile);
        return {
          position: pose.camPos,
          target: pose.lookAt,
          isFocused: true,
        };
      }
      return {
        position: [0, isMobile ? 1.45 : 1.55, isMobile ? -43.5 : -44.8],
        target: [0, 0.85, -49.5],
        isFocused: false,
      };
    }
    if (currentPhase === PHASES.BOOK && isBookOpen) {
      return {
        position: [0, 1.55, -65.4 + (isMobile ? 1.2 : 0)],
        target: [0, 0.44, -68.0],
        isFocused: true,
      };
    }
    if (currentPhase === PHASES.LITTLE_WORLD && activeWorldZone) {
      const z = WORLD_ZONES.find((item) => item.id === activeWorldZone);
      if (z) {
        return {
          position: [
            z.cameraPosition[0],
            z.cameraPosition[1] + (isMobile ? 0.25 : 0),
            z.cameraPosition[2] + (isMobile ? 1.85 : 0),
          ],
          target: z.cameraTarget,
          isFocused: true,
        };
      }
    }

    if (currentPhase === PHASES.PROMISES && selectedPromiseIndex !== null) {
      const pr = FRIENDSHIP_PROMISES[selectedPromiseIndex];
      if (pr) {
        if (isMobile) {
          return {
            position: [0, 0.95, -92.6],
            target: [0, 0.25, -97.1],
            isFocused: true,
          };
        }
        return {
          position: [pr.position[0] * 0.32, pr.position[1] + 0.15, -93.6],
          target: [pr.position[0] * 0.36, pr.position[1] - 0.15, -97.4],
          isFocused: true,
        };
      }
    }
    if (currentPhase === PHASES.FINALE) {
      if (finaleStage === 'opening' || finaleStage === 'reading') {
        return {
          position: [0, 1.28, -111.35 + (isMobile ? 1.35 : 0)],
          target: [0, 0.45, -115.6],
          isFocused: true,
        };
      }
      if (finaleStage === 'folding_to_bench') {
        return {
          position: [0.85, 1.05, -110.6 + (isMobile ? 1.4 : 0)],
          target: [0, 0.3, -116.4],
          isFocused: false,
        };
      }
      if (finaleStage === 'celebration') {
        return {
          position: isMobile ? [1.55, 0.72, -110.25] : [1.65, 0.58, -111.55],
          target: [0, isMobile ? 0.22 : 0.15, -116.65],
          isFocused: false,
        };
      }
    }

    const [px, py, pz] = phaseConfig.cameraPosition;
    return {
      position: [px, py + (isMobile ? 0.2 : 0), pz + zPull],
      target: phaseConfig.cameraTarget,
      isFocused: false,
    };
  }, [
    currentPhase,
    phaseConfig,
    selectedMemoryIndex,
    selectedMilestoneIndex,
    journeyStationIndex,
    isTrainTravelling,
    selectedQualityIndex,
    museumStage,
    isBookOpen,
    activeWorldZone,
    selectedPromiseIndex,
    finaleStage,
    openingStage,
    cakeCutDone,
    cakeCelebrationStage,
    isMobile,
    isSmallPhone,
    isTablet,
    isLandscape,
  ]);

  // Sync aspect ratio on resize and adapt FOV per viewport/phase so scenes never stretch
  useEffect(() => {
    const aspect = size.width / Math.max(size.height, 1);
    const memoriesFov = isSmallPhone ? 54 : isMobile ? (isLandscape ? 40 : 52) : 38;
    const defaultFov = isSmallPhone
      ? 56
      : isMobile
        ? isLandscape
          ? 44
          : 52
        : phaseConfig.fov || 42;
    const targetFov = currentPhase === PHASES.MEMORIES ? memoriesFov : defaultFov;

    let needsUpdate = false;
    if (Math.abs(camera.aspect - aspect) > 0.001) {
      camera.aspect = aspect;
      needsUpdate = true;
    }
    if (camera.fov !== targetFov) {
      camera.fov = targetFov;
      needsUpdate = true;
    }
    if (needsUpdate) {
      camera.updateProjectionMatrix();
    }
  }, [camera, size.width, size.height, isMobile, isSmallPhone, isLandscape, currentPhase, phaseConfig.fov]);

  useEffect(() => {
    if (currentPhase === PHASES.JOURNEY && isTrainTravelling) {
      return undefined;
    }
    if (
      currentPhase === PHASES.SPECIAL &&
      (museumStage === 'ENTERING' || museumStage === 'WALKING' || museumStage === 'EXITING')
    ) {
      return undefined;
    }

    const [tx, ty, tz] = desiredCamera.position;
    const [lx, ly, lz] = desiredCamera.target;

    const duration = prefersReducedMotion
      ? 0.05
      : !hasMounted.current
        ? 2.4
        : desiredCamera.isFocused
          ? 1.3
          : 2.0;
    const ease = !hasMounted.current ? 'power3.out' : 'power3.inOut';
    hasMounted.current = true;

    const animPos = {
      x: basePos.current.x,
      y: basePos.current.y,
      z: basePos.current.z,
    };

    touchPanRef.current.x = 0;
    touchPanRef.current.y = 0;

    const posTween = gsap.to(animPos, {
      x: tx,
      y: ty,
      z: tz,
      duration,
      ease,
      onUpdate: () => {
        basePos.current.set(animPos.x, animPos.y, animPos.z);
      },
      onComplete: () => {
        setIsReady(true);
      },
    });

    const lookTween = gsap.to(targetLookAt.current, {
      x: lx,
      y: ly,
      z: lz,
      duration: prefersReducedMotion ? 0.05 : duration * 0.9,
      ease,
    });

    return () => {
      posTween.kill();
      lookTween.kill();
    };
  }, [desiredCamera, setIsReady, prefersReducedMotion]);

  // Subtle mobile touch pan on background (never blocks vertical scroll or UI controls)
  useEffect(() => {
    if (prefersReducedMotion) return undefined;

    const onTouchStart = (e) => {
      if (e.touches.length !== 1) return;
      const target = e.target;
      if (
        target instanceof Element &&
        target.closest(
          'button, a, input, textarea, select, .memory-viewer-card, .journey-panel, .quality-panel, .book-reader-shell, .promise-panel, .letter-paper-wrap, .surprise-modal-card, .universe-map-modal'
        )
      ) {
        return;
      }
      touchPanRef.current.active = true;
      touchPanRef.current.startX = e.touches[0].clientX;
      touchPanRef.current.startY = e.touches[0].clientY;
    };

    const onTouchMove = (e) => {
      if (!touchPanRef.current.active || e.touches.length !== 1) return;
      const dx = (e.touches[0].clientX - touchPanRef.current.startX) / Math.max(window.innerWidth, 320);
      const dy = (e.touches[0].clientY - touchPanRef.current.startY) / Math.max(window.innerHeight, 480);
      touchPanRef.current.x = THREE.MathUtils.clamp(-dx * 0.85, -0.42, 0.42);
      touchPanRef.current.y = THREE.MathUtils.clamp(dy * 0.35, -0.18, 0.18);
    };

    const onTouchEnd = () => {
      touchPanRef.current.active = false;
    };

    window.addEventListener('touchstart', onTouchStart, { passive: true });
    window.addEventListener('touchmove', onTouchMove, { passive: true });
    window.addEventListener('touchend', onTouchEnd, { passive: true });
    return () => {
      window.removeEventListener('touchstart', onTouchStart);
      window.removeEventListener('touchmove', onTouchMove);
      window.removeEventListener('touchend', onTouchEnd);
    };
  }, [prefersReducedMotion]);

  useFrame(({ pointer }, delta) => {
    const dt = Math.min(delta, 0.05);
    if (currentPhase === PHASES.JOURNEY && (isTrainTravelling || journeyTrainState.isTravelling)) {
      const wp = journeyTrainState.worldPos;
      const followSmooth = prefersReducedMotion ? 1 : 1 - Math.exp(-5.0 * dt);
      // Smooth continuous side offset (never flips across wp.x === 0)
      const sideX = Math.tanh(-wp.x * 0.42) * 1.75;
      const targetCamX = wp.x + sideX * (isMobile ? 0.72 : 1);
      const targetCamY = wp.y + (isMobile ? 2.0 : 1.58);
      const targetCamZ = wp.z + (isMobile ? 4.35 : 3.25);

      basePos.current.set(targetCamX, targetCamY, targetCamZ);
      tempLookVec.set(wp.x, wp.y + 0.32, wp.z);
      targetLookAt.current.lerp(tempLookVec, followSmooth);
      camera.position.x = THREE.MathUtils.lerp(camera.position.x, targetCamX, followSmooth);
      camera.position.y = THREE.MathUtils.lerp(camera.position.y, targetCamY, followSmooth);
      camera.position.z = THREE.MathUtils.lerp(camera.position.z, targetCamZ, followSmooth);
      camera.lookAt(targetLookAt.current);
      return;
    }

    if (
      currentPhase === PHASES.SPECIAL &&
      (museumStage === 'ENTERING' ||
        museumStage === 'WALKING' ||
        museumStage === 'EXITING' ||
        museumCameraState.isMoving)
    ) {
      const [cx, cy, cz] = museumCameraState.camPos;
      const [lx, ly, lz] = museumCameraState.lookAt;
      const followSmooth = prefersReducedMotion ? 1 : 1 - Math.exp(-8.5 * dt);

      basePos.current.set(cx, cy, cz);
      tempLookVec.set(lx, ly, lz);
      targetLookAt.current.lerp(tempLookVec, followSmooth);
      camera.position.x = THREE.MathUtils.lerp(camera.position.x, cx, followSmooth);
      camera.position.y = THREE.MathUtils.lerp(camera.position.y, cy, followSmooth);
      camera.position.z = THREE.MathUtils.lerp(camera.position.z, cz, followSmooth);
      camera.lookAt(targetLookAt.current);
      return;
    }

    if (currentPhase === PHASES.OPENING && openingStage === OPENING_STAGES.DOOR_OPENING) {
      const startZ = isSmallPhone ? 11.2 : isMobile ? 10.2 : 8.8;
      const startY = isSmallPhone ? 1.05 : isMobile ? 1.08 : 1.12;
      const endZ = isMobile ? 4.9 : 4.4;
      const endY = 1.35;
      const gp = prefersReducedMotion ? 1 : wonderlandGateState.cameraProgress;

      const cx = 0;
      const cy = THREE.MathUtils.lerp(startY, endY, gp);
      const cz = THREE.MathUtils.lerp(startZ, endZ, gp);
      const lx = 0;
      const ly = THREE.MathUtils.lerp(0.95, 0.45, gp);
      const lz = THREE.MathUtils.lerp(3.35, 1.2, gp);

      const followSmooth = prefersReducedMotion ? 1 : 1 - Math.exp(-7.5 * dt);
      basePos.current.set(cx, cy, cz);
      tempLookVec.set(lx, ly, lz);
      targetLookAt.current.lerp(tempLookVec, followSmooth);
      camera.position.x = THREE.MathUtils.lerp(camera.position.x, cx, followSmooth);
      camera.position.y = THREE.MathUtils.lerp(camera.position.y, cy, followSmooth);
      camera.position.z = THREE.MathUtils.lerp(camera.position.z, cz, followSmooth);
      camera.lookAt(targetLookAt.current);
      return;
    }

    const isFocused =
      selectedMemoryIndex !== null ||
      selectedMilestoneIndex !== null ||
      selectedQualityIndex !== null ||
      isBookOpen ||
      selectedPromiseIndex !== null ||
      finaleStage !== 'closed';
    const perfFactor = perfSettings.tier === 'performance' ? 0.55 : 1;
    const parallaxScale = prefersReducedMotion || isFocused ? 0 : perfFactor;

    if (!touchPanRef.current.active) {
      const spring = 1 - Math.exp(-4.0 * delta);
      touchPanRef.current.x = THREE.MathUtils.lerp(touchPanRef.current.x, 0, spring);
      touchPanRef.current.y = THREE.MathUtils.lerp(touchPanRef.current.y, 0, spring);
    }

    const parallaxX = pointer.x * 0.28 * parallaxScale + touchPanRef.current.x * parallaxScale;
    const parallaxY = pointer.y * 0.14 * parallaxScale + touchPanRef.current.y * parallaxScale;

    const desiredX = basePos.current.x + parallaxX;
    const desiredY = basePos.current.y + parallaxY;
    const desiredZ = basePos.current.z;

    const smooth = prefersReducedMotion ? 1 : 1 - Math.exp(-3.2 * delta);
    camera.position.x = THREE.MathUtils.lerp(camera.position.x, desiredX, smooth);
    camera.position.y = THREE.MathUtils.lerp(camera.position.y, desiredY, smooth);
    camera.position.z = THREE.MathUtils.lerp(camera.position.z, desiredZ, smooth);
    camera.lookAt(targetLookAt.current);
  });

  return null;
}
