import { useEffect, useMemo, useRef } from 'react';
import { useFrame, useThree } from '@react-three/fiber';
import gsap from 'gsap';
import * as THREE from 'three';
import { PHASES, OPENING_STAGES } from '../config/phases';
import { JOURNEY_MILESTONES } from '../data/journey';
import { SPECIAL_QUALITIES } from '../data/specialQualities';
import { WORLD_ZONES } from '../data/littleWorld';
import { useExperience } from '../context/ExperienceContext';
import { useReducedMotion } from '../hooks/useReducedMotion';
import { useViewport } from '../hooks/useViewport';

/**
 * Manages the cinematic GSAP intro camera glide, phase-based camera transitions,
 * responsive mobile/tablet/orientation framing, and subtle pointer parallax.
 */
export default function CameraRig() {
  const { camera } = useThree();
  const { isMobile, isSmallPhone, isTablet, isLandscape } = useViewport();
  const {
    currentPhase,
    phaseConfig,
    setIsReady,
    selectedMemoryIndex,
    selectedMilestoneIndex,
    selectedQualityIndex,
    isBookOpen,
    activeWorldZone,
    selectedPromiseIndex,
    finaleStage,
    openingStage,
    cakeCutDone,
    cakeCelebrationStage,
  } = useExperience();
  const prefersReducedMotion = useReducedMotion();
  const basePos = useRef(new THREE.Vector3(0, 2.2, 8.2));
  const targetLookAt = useRef(new THREE.Vector3(0, 0.55, 0));
  const hasMounted = useRef(false);

  const desiredCamera = useMemo(() => {
    const zPull = isSmallPhone ? 2.6 : isMobile ? 2.0 : isTablet ? 1.0 : isLandscape ? 1.2 : 0;

    if (currentPhase === PHASES.OPENING) {
      if (openingStage === OPENING_STAGES.ROYAL_DOOR_INTRO) {
        return {
          position: isSmallPhone
            ? [0, 0.95, 9.5]
            : isMobile
              ? [0, 1.0, 8.7]
              : [0, 1.05, 7.6],
          target: [0, 0.85, 3.35],
          isFocused: false,
        };
      }
      if (openingStage === OPENING_STAGES.DOOR_OPENING) {
        return {
          position: isMobile ? [0, 1.35, 3.9] : [0, 1.35, 3.5],
          target: [0, 0.55, 0],
          isFocused: false,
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
          position: isMobile ? [-0.35, 1.85, 6.8 + (isSmallPhone ? 0.6 : 0)] : [-0.35, 1.55, 5.1],
          target: [-0.35, 0.2, 0],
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
        position: isMobile ? [0, 1.9, 7.9 + (isSmallPhone ? 0.6 : 0)] : [0, 1.65, 6.4],
        target: [0.15, 0.25, 0],
        isFocused: false,
      };
    }
    if (currentPhase === PHASES.JOURNEY && selectedMilestoneIndex !== null) {
      const m = JOURNEY_MILESTONES[selectedMilestoneIndex];
      if (m) {
        return {
          position: [
            m.position[0] + m.cameraOffset[0],
            m.position[1] + m.cameraOffset[1],
            m.position[2] + m.cameraOffset[2] + (isMobile ? 1.1 : 0),
          ],
          target: [m.position[0], m.position[1] + 0.45, m.position[2]],
          isFocused: true,
        };
      }
    }
    if (currentPhase === PHASES.SPECIAL && selectedQualityIndex !== null) {
      const q = SPECIAL_QUALITIES[selectedQualityIndex];
      if (q) {
        return {
          position: [
            q.position[0] + q.cameraOffset[0],
            q.position[1] + q.cameraOffset[1],
            q.position[2] + q.cameraOffset[2] + (isMobile ? 0.9 : 0),
          ],
          target: [q.position[0], q.position[1] + 0.48, q.position[2]],
          isFocused: true,
        };
      }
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
            z.cameraPosition[1],
            z.cameraPosition[2] + (isMobile ? 1.6 : 0),
          ],
          target: z.cameraTarget,
          isFocused: true,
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
    selectedMilestoneIndex,
    selectedQualityIndex,
    isBookOpen,
    activeWorldZone,
    openingStage,
    cakeCutDone,
    cakeCelebrationStage,
    isMobile,
    isSmallPhone,
    isTablet,
    isLandscape,
  ]);

  // Adapt FOV on narrow portrait phones so wide 3D scenes stay framed
  useEffect(() => {
    const targetFov = isSmallPhone ? 52 : isMobile ? 48 : phaseConfig.fov || 42;
    if (camera.fov !== targetFov) {
      camera.fov = targetFov;
      camera.updateProjectionMatrix();
    }
  }, [camera, isMobile, isSmallPhone, phaseConfig.fov]);

  useEffect(() => {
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

  useFrame(({ pointer }, delta) => {
    const isFocused =
      selectedMemoryIndex !== null ||
      selectedMilestoneIndex !== null ||
      selectedQualityIndex !== null ||
      isBookOpen ||
      selectedPromiseIndex !== null ||
      finaleStage !== 'closed';
    const parallaxScale = prefersReducedMotion || isFocused ? 0 : 1;
    const parallaxX = pointer.x * 0.28 * parallaxScale;
    const parallaxY = pointer.y * 0.14 * parallaxScale;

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
