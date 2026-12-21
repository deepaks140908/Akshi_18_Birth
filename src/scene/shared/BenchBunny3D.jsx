import { memo, useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { useFrame } from '@react-three/fiber';
import * as THREE from 'three';
import { PHASES } from '../../config/phases';
import { THEME } from '../../config/theme';
import { useExperience } from '../../context/ExperienceContext';
import { useReducedMotion } from '../../hooks/useReducedMotion';
import { useViewport } from '../../hooks/useViewport';
import { playBunnyClip, stopBunnyClip } from '../../utils/audioEngine';

const BUNNY_DIALOGUES = [
  { text: 'Hey Akshi! Hehe! ❤️', src: '/audio/bunny-1.mp3' },
  { text: 'Hiiii! What are you doing?', src: '/audio/bunny-2.mp3' },
  { text: "You're here! Yayyy!", src: '/audio/bunny-3.mp3' },
  { text: "Don't forget to smile!", src: '/audio/bunny-4.mp3' },
  { text: "Come, let's play!", src: '/audio/bunny-5.mp3' },
  { text: "You're my favourite human today! Hehe!", src: '/audio/bunny-6.mp3' },
];

/**
 * Interactive 3D Talking Bunny Companion living in the Friendship Meadow.
 * Sits on the wooden bench in Chapter I and rests in calm side spots in
 * selected outdoor chapters, blinking, looking around, yawning when idle,
 * reacting to surprises, and speaking synchronized local voice clips on tap.
 */
const BenchBunny3D = memo(function BenchBunny3D() {
  const {
    currentPhase,
    activeWorldZone,
    worldMessage,
    isAudioEnabled,
    setBunnySpeech,
    discoveredSurprises,
    foundStarIds,
    openedGiftIds,
    isBookOpen,
    isNavigatorOpen,
    selectedMemoryIndex,
    selectedMilestoneIndex,
    selectedQualityIndex,
    selectedPromiseIndex,
  } = useExperience();

  const prefersReducedMotion = useReducedMotion();
  const { isMobile, isSmallPhone } = useViewport();

  const rootRef = useRef(null);
  const bodyRef = useRef(null);
  const headRef = useRef(null);
  const leftEarRef = useRef(null);
  const rightEarRef = useRef(null);
  const leftArmRef = useRef(null);
  const rightArmRef = useRef(null);
  const leftLidRef = useRef(null);
  const rightLidRef = useRef(null);
  const leftBrowRef = useRef(null);
  const rightBrowRef = useRef(null);
  const mouthRef = useRef(null);

  const [hovered, setHovered] = useState(false);

  const clipIndexRef = useRef(0);
  const stopAudioRef = useRef(null);
  const lastActivityRef = useRef(0);
  const isSpeakingRef = useRef(false);
  const jumpTimeRef = useRef(-1);
  const waveTimeRef = useRef(-1);
  const surpriseTimeRef = useRef(-1);
  const lookTargetYRef = useRef(0);
  const lookTimerRef = useRef(0);
  const prevSurpriseCountRef = useRef(
    discoveredSurprises.length + foundStarIds.length + openedGiftIds.length
  );

  // Only appear in calm outdoor meadow scenes where the bunny won't obstruct content
  // and never duplicate the MemoryRabbit3D in MEMORIES.
  const placement = useMemo(() => {
    if (currentPhase === PHASES.WELCOME) {
      return {
        position: isMobile ? [-1.18, -0.31, -2.25] : [-1.41, -0.31, -2.58],
        rotationY: 0.38,
        scale: isSmallPhone ? 0.66 : isMobile ? 0.72 : 0.78,
      };
    }
    if (currentPhase === PHASES.SPECIAL) {
      return {
        position: isMobile ? [-2.2, -0.76, -50.6] : [-3.1, -0.76, -50.8],
        rotationY: 0.45,
        scale: isSmallPhone ? 0.62 : isMobile ? 0.68 : 0.74,
      };
    }
    if (currentPhase === PHASES.PROMISES) {
      return {
        position: isMobile ? [2.15, -0.76, -96.3] : [2.95, -0.76, -96.5],
        rotationY: -0.45,
        scale: isSmallPhone ? 0.62 : isMobile ? 0.68 : 0.74,
      };
    }
    if (currentPhase === PHASES.LITTLE_WORLD && activeWorldZone === 'little-things') {
      return {
        position: isMobile ? [3.85, -0.64, -81.0] : [3.55, -0.64, -81.15],
        rotationY: 0.65,
        scale: isSmallPhone ? 0.56 : isMobile ? 0.62 : 0.68,
      };
    }
    return null;
  }, [currentPhase, activeWorldZone, isMobile, isSmallPhone]);

  const isVisible =
    Boolean(placement) &&
    !isNavigatorOpen &&
    !isBookOpen &&
    selectedMemoryIndex === null &&
    selectedMilestoneIndex === null &&
    selectedQualityIndex === null &&
    selectedPromiseIndex === null;

  const materials = useMemo(
    () => ({
      furWhite: new THREE.MeshStandardMaterial({
        color: '#FFFDF8',
        roughness: 0.78,
        metalness: 0.02,
      }),
      furCream: new THREE.MeshStandardMaterial({
        color: '#FFF1DC',
        roughness: 0.76,
        metalness: 0.02,
      }),
      earInner: new THREE.MeshStandardMaterial({
        color: '#F4D8CE',
        roughness: 0.72,
        metalness: 0.03,
      }),
      nose: new THREE.MeshStandardMaterial({
        color: '#ECA06A',
        roughness: 0.62,
        metalness: 0.04,
      }),
      iris: new THREE.MeshStandardMaterial({
        color: THEME.colors.deepForest,
        roughness: 0.25,
        metalness: 0.08,
      }),
      pupil: new THREE.MeshStandardMaterial({
        color: '#18241C',
        roughness: 0.12,
        metalness: 0.18,
      }),
      catchlight: new THREE.MeshBasicMaterial({ color: '#FFFFFF' }),
      brow: new THREE.MeshStandardMaterial({ color: '#5C4435', roughness: 0.7 }),
      mouth: new THREE.MeshStandardMaterial({ color: '#7A463B', roughness: 0.55 }),
      scarf: new THREE.MeshStandardMaterial({
        color: THEME.colors.flowerYellow,
        roughness: 0.52,
        metalness: 0.06,
      }),
    }),
    []
  );

  useEffect(() => {
    return () => {
      Object.values(materials).forEach((m) => m.dispose());
    };
  }, [materials]);

  // Track user pointer activity to trigger gentle sleepy/yawn behaviour when idle
  useEffect(() => {
    lastActivityRef.current = performance.now();
    const markActive = () => {
      lastActivityRef.current = performance.now();
    };
    window.addEventListener('pointermove', markActive, { passive: true });
    window.addEventListener('pointerdown', markActive, { passive: true });
    return () => {
      window.removeEventListener('pointermove', markActive);
      window.removeEventListener('pointerdown', markActive);
    };
  }, []);

  // React excitedly when Akshi opens a surprise or finds a star
  useEffect(() => {
    const total = discoveredSurprises.length + foundStarIds.length + openedGiftIds.length;
    if (total > prevSurpriseCountRef.current) {
      surpriseTimeRef.current = 0;
    }
    prevSurpriseCountRef.current = total;
  }, [discoveredSurprises.length, foundStarIds.length, openedGiftIds.length]);

  // Look toward and react to clicked tabletop objects in "Little Things She Loves"
  useEffect(() => {
    if (currentPhase !== PHASES.LITTLE_WORLD || activeWorldZone !== 'little-things') return;
    if (!worldMessage?.title) return;
    const lookMap = {
      'Cute Teddy': 0.36,
      'Mini Smartphone': 0.16,
      'Flower Pot': 0,
      'Mini Diary': -0.18,
      'Surprise Gift Box': -0.36,
    };
    if (Object.prototype.hasOwnProperty.call(lookMap, worldMessage.title)) {
      lookTargetYRef.current = lookMap[worldMessage.title];
      lookTimerRef.current = 2.8;
      jumpTimeRef.current = 0;
      waveTimeRef.current = 0;
    }
  }, [currentPhase, activeWorldZone, worldMessage]);

  // Clean up speech when leaving visible phase
  useEffect(() => {
    if (!isVisible) {
      stopAudioRef.current?.();
      stopBunnyClip();
      isSpeakingRef.current = false;
      setBunnySpeech(null);
    }
  }, [isVisible, setBunnySpeech]);

  useEffect(() => {
    return () => {
      stopAudioRef.current?.();
      stopBunnyClip();
    };
  }, []);

  const handleTap = useCallback(
    (e) => {
      e.stopPropagation();
      lastActivityRef.current = performance.now();

      const item = BUNNY_DIALOGUES[clipIndexRef.current % BUNNY_DIALOGUES.length];
      clipIndexRef.current += 1;

      const words = item.text.split(' ');
      stopAudioRef.current?.();

      jumpTimeRef.current = 0;
      waveTimeRef.current = 0;
      isSpeakingRef.current = true;

      stopAudioRef.current = playBunnyClip(item.src, isAudioEnabled, {
        onStart: () => {
          setBunnySpeech({
            visible: true,
            words,
            revealedCount: 1,
            error: null,
          });
        },
        onProgress: (currentTime, duration) => {
          const ratio = duration > 0 ? Math.min(currentTime / duration, 1) : 1;
          const count = Math.max(1, Math.min(words.length, Math.ceil(ratio * words.length)));
          setBunnySpeech((prev) =>
            prev ? { ...prev, revealedCount: count } : { visible: true, words, revealedCount: count, error: null }
          );
        },
        onEnd: () => {
          isSpeakingRef.current = false;
          setBunnySpeech((prev) =>
            prev ? { ...prev, revealedCount: words.length } : null
          );
          setTimeout(() => {
            if (!isSpeakingRef.current) setBunnySpeech(null);
          }, 1400);
        },
        onError: (msg) => {
          isSpeakingRef.current = false;
          setBunnySpeech({
            visible: true,
            words: [],
            revealedCount: 0,
            error: msg,
          });
          setTimeout(() => {
            if (!isSpeakingRef.current) setBunnySpeech(null);
          }, 2600);
        },
      });
    },
    [isAudioEnabled, setBunnySpeech]
  );

  useFrame(({ clock, pointer }, delta) => {
    if (!isVisible || !placement || !rootRef.current) return;

    const dt = Math.min(delta, 0.05);
    const t = clock.getElapsedTime();
    const idleSecs = (performance.now() - lastActivityRef.current) / 1000;
    const isSleepy = !isSpeakingRef.current && idleSecs > 16;

    // Advance short reaction timers
    let jumpOffset = 0;
    if (jumpTimeRef.current >= 0) {
      jumpTimeRef.current += dt;
      const jp = jumpTimeRef.current / 0.55;
      if (jp < 1) {
        jumpOffset = Math.sin(jp * Math.PI) * 0.24;
      } else {
        jumpTimeRef.current = -1;
      }
    }

    if (waveTimeRef.current >= 0) {
      waveTimeRef.current += dt;
      if (waveTimeRef.current > 1.8) waveTimeRef.current = -1;
    }

    if (surpriseTimeRef.current >= 0) {
      surpriseTimeRef.current += dt;
      if (surpriseTimeRef.current < 0.7) {
        jumpOffset = Math.max(jumpOffset, Math.sin((surpriseTimeRef.current / 0.7) * Math.PI) * 0.2);
      } else {
        surpriseTimeRef.current = -1;
      }
    }

    // Occasional spontaneous idle wave (~every 14s)
    const autoWave = !isSleepy && Math.sin(t * 0.45) > 0.96;
    const isWaving = waveTimeRef.current >= 0 || autoWave;

    // Yawn cycle when sleepy
    const yawnCycle = isSleepy ? t % 6.5 : 0;
    const isYawning = isSleepy && yawnCycle > 4.2 && yawnCycle < 5.5;

    // Position & gentle breathing
    const breathe = prefersReducedMotion ? 0 : Math.sin(t * 2.1) * 0.015;
    rootRef.current.position.set(
      placement.position[0],
      placement.position[1] + jumpOffset + breathe,
      placement.position[2]
    );

    const targetBodyRotY =
      isSpeakingRef.current || hovered ? placement.rotationY * 0.35 : placement.rotationY;
    rootRef.current.rotation.y = THREE.MathUtils.lerp(
      rootRef.current.rotation.y,
      targetBodyRotY,
      0.12
    );

    if (bodyRef.current) {
      const pitch = isYawning ? 0.08 : isSleepy ? 0.05 : 0;
      bodyRef.current.rotation.x = THREE.MathUtils.lerp(bodyRef.current.rotation.x, pitch, 0.12);
    }

    // Head follows pointer gently when awake, or looks at clicked tabletop item
    if (lookTimerRef.current > 0) {
      lookTimerRef.current = Math.max(0, lookTimerRef.current - dt);
    }
    if (headRef.current) {
      const lookY =
        lookTimerRef.current > 0
          ? lookTargetYRef.current
          : isSleepy
            ? Math.sin(t * 0.4) * 0.08
            : isSpeakingRef.current
              ? Math.sin(t * 3.5) * 0.08
              : THREE.MathUtils.clamp(pointer.x * 0.28, -0.3, 0.3) + Math.sin(t * 0.55) * 0.09;
      const lookX =
        lookTimerRef.current > 0
          ? 0.08
          : isSleepy
            ? 0.12
            : THREE.MathUtils.clamp(-pointer.y * 0.14, -0.15, 0.15);
      headRef.current.rotation.y = THREE.MathUtils.lerp(headRef.current.rotation.y, lookY, 0.12);
      headRef.current.rotation.x = THREE.MathUtils.lerp(headRef.current.rotation.x, lookX, 0.12);
    }

    // Occasional ear twitch
    if (leftEarRef.current && rightEarRef.current) {
      const twitch = Math.sin(t * 1.9) > 0.92 ? Math.sin(t * 14) * 0.12 : 0;
      const baseEar = isSleepy ? 0.24 : 0.14;
      leftEarRef.current.rotation.z = baseEar + Math.sin(t * 2.2) * 0.04 + twitch;
      rightEarRef.current.rotation.z = -baseEar - Math.sin(t * 2.2) * 0.04;
    }

    // Right paw waves happily on click or occasional idle greeting
    if (leftArmRef.current && rightArmRef.current) {
      leftArmRef.current.rotation.x = THREE.MathUtils.lerp(leftArmRef.current.rotation.x, -0.25, 0.15);
      if (isWaving && !prefersReducedMotion) {
        rightArmRef.current.rotation.x = THREE.MathUtils.lerp(rightArmRef.current.rotation.x, -2.15, 0.22);
        rightArmRef.current.rotation.z = Math.sin(t * 11) * 0.32 - 0.18;
      } else {
        rightArmRef.current.rotation.x = THREE.MathUtils.lerp(rightArmRef.current.rotation.x, -0.25, 0.15);
        rightArmRef.current.rotation.z = THREE.MathUtils.lerp(rightArmRef.current.rotation.z, 0, 0.15);
      }
    }

    // Natural eye blinking + sleepy droop
    const blinkCycle = t % 4.1;
    const isBlink = blinkCycle > 3.9 && blinkCycle < 4.06;
    const lidScaleY = isBlink ? 1.0 : isYawning ? 0.78 : isSleepy ? 0.48 : 0.05;
    if (leftLidRef.current && rightLidRef.current) {
      leftLidRef.current.scale.y = THREE.MathUtils.lerp(leftLidRef.current.scale.y, lidScaleY, 0.35);
      rightLidRef.current.scale.y = THREE.MathUtils.lerp(rightLidRef.current.scale.y, lidScaleY, 0.35);
    }

    // Eyebrows express excitement or sleepiness
    const browLift = isSpeakingRef.current || surpriseTimeRef.current >= 0 ? 0.022 : isSleepy ? -0.01 : 0;
    if (leftBrowRef.current && rightBrowRef.current) {
      leftBrowRef.current.position.y = THREE.MathUtils.lerp(leftBrowRef.current.position.y, 0.135 + browLift, 0.2);
      rightBrowRef.current.position.y = THREE.MathUtils.lerp(rightBrowRef.current.position.y, 0.135 + browLift, 0.2);
    }

    // Mouth synchronized with speech or yawning
    if (mouthRef.current) {
      const mouthY = isSpeakingRef.current
        ? 0.45 + Math.abs(Math.sin(t * 16)) * 1.15
        : isYawning
          ? 1.35
          : 0.28;
      mouthRef.current.scale.y = THREE.MathUtils.lerp(mouthRef.current.scale.y, mouthY, 0.35);
    }
  });

  if (!isVisible || !placement) return null;

  return (
    <group
      ref={rootRef}
      position={placement.position}
      rotation={[0, placement.rotationY, 0]}
      scale={placement.scale}
    >
      {/* Generous invisible tap/click target for easy mobile interaction */}
      <mesh
        position={[0, 0.52, 0]}
        onPointerOver={(e) => {
          e.stopPropagation();
          setHovered(true);
          document.body.style.cursor = 'pointer';
        }}
        onPointerOut={(e) => {
          e.stopPropagation();
          setHovered(false);
          document.body.style.cursor = 'auto';
        }}
        onClick={handleTap}
      >
        <sphereGeometry args={[0.72, 10, 8]} />
        <meshBasicMaterial transparent opacity={0} depthWrite={false} />
      </mesh>

      <group ref={bodyRef}>
        {/* Rounded Plush Sitting Torso */}
        <mesh position={[0, 0.32, 0]} scale={[1.02, 1.04, 0.96]} material={materials.furWhite}>
          <sphereGeometry args={[0.27, 18, 16]} />
        </mesh>
        <mesh position={[0, 0.31, 0.19]} scale={[0.72, 0.78, 0.44]} material={materials.furCream}>
          <sphereGeometry args={[0.2, 14, 12]} />
        </mesh>

        {/* Fluffy Cotton Tail */}
        <mesh position={[0, 0.18, -0.26]} material={materials.furWhite}>
          <sphereGeometry args={[0.1, 12, 10]} />
        </mesh>

        {/* Cheerful Flower-Yellow Neck Scarf */}
        <mesh position={[0, 0.56, 0]} rotation={[Math.PI / 2, 0, 0]} material={materials.scarf}>
          <torusGeometry args={[0.19, 0.038, 10, 22]} />
        </mesh>

        {/* Expressive Rabbit Head */}
        <group ref={headRef} position={[0, 0.78, 0]}>
          <mesh scale={[1.05, 0.98, 0.98]} material={materials.furWhite}>
            <sphereGeometry args={[0.3, 20, 16]} />
          </mesh>
          <mesh position={[0, -0.07, 0.24]} scale={[1.18, 0.82, 0.64]} material={materials.furCream}>
            <sphereGeometry args={[0.112, 14, 12]} />
          </mesh>
          {/* Small Cute Nose */}
          <mesh position={[0, -0.02, 0.32]} material={materials.nose}>
            <sphereGeometry args={[0.028, 10, 8]} />
          </mesh>
          {/* Animated Mouth */}
          <mesh ref={mouthRef} position={[0, -0.08, 0.3]} scale={[1.1, 0.28, 0.5]} material={materials.mouth}>
            <sphereGeometry args={[0.036, 10, 8]} />
          </mesh>

          {/* Shiny Eyes + Catchlights + Blinking Lids */}
          {[-0.112, 0.112].map((ex, idx) => (
            <group key={idx} position={[ex, 0.045, 0.25]}>
              <mesh material={materials.iris}>
                <sphereGeometry args={[0.058, 14, 12]} />
              </mesh>
              <mesh position={[0, 0, 0.019]} material={materials.pupil}>
                <sphereGeometry args={[0.04, 12, 10]} />
              </mesh>
              <mesh position={[0.015, 0.017, 0.05]} material={materials.catchlight}>
                <sphereGeometry args={[0.015, 8, 8]} />
              </mesh>
              <mesh
                ref={idx === 0 ? leftLidRef : rightLidRef}
                position={[0, 0.01, 0.017]}
                scale={[1.08, 0.05, 1.08]}
                material={materials.furWhite}
              >
                <sphereGeometry args={[0.062, 10, 8]} />
              </mesh>
            </group>
          ))}

          {/* Cute Eyebrows */}
          <mesh
            ref={leftBrowRef}
            position={[-0.115, 0.135, 0.275]}
            rotation={[0, 0, 0.16]}
            material={materials.brow}
          >
            <capsuleGeometry args={[0.012, 0.056, 4, 8]} />
          </mesh>
          <mesh
            ref={rightBrowRef}
            position={[0.115, 0.135, 0.275]}
            rotation={[0, 0, -0.16]}
            material={materials.brow}
          >
            <capsuleGeometry args={[0.012, 0.056, 4, 8]} />
          </mesh>

          {/* Long Expressive Rabbit Ears */}
          <group ref={leftEarRef} position={[-0.135, 0.26, 0]}>
            <mesh position={[0, 0.27, 0]} material={materials.furWhite}>
              <capsuleGeometry args={[0.062, 0.36, 6, 10]} />
            </mesh>
            <mesh position={[0, 0.26, 0.038]} scale={[0.55, 0.78, 0.42]} material={materials.earInner}>
              <capsuleGeometry args={[0.048, 0.28, 4, 8]} />
            </mesh>
          </group>
          <group ref={rightEarRef} position={[0.135, 0.26, 0]}>
            <mesh position={[0, 0.27, 0]} material={materials.furWhite}>
              <capsuleGeometry args={[0.062, 0.36, 6, 10]} />
            </mesh>
            <mesh position={[0, 0.26, 0.038]} scale={[0.55, 0.78, 0.42]} material={materials.earInner}>
              <capsuleGeometry args={[0.048, 0.28, 4, 8]} />
            </mesh>
          </group>
        </group>

        {/* Short Arms + Paws */}
        <group ref={leftArmRef} position={[-0.25, 0.46, 0.04]}>
          <mesh position={[-0.03, -0.11, 0.04]} material={materials.furWhite}>
            <capsuleGeometry args={[0.058, 0.16, 6, 10]} />
          </mesh>
          <mesh position={[-0.03, -0.21, 0.06]} material={materials.furCream}>
            <sphereGeometry args={[0.062, 10, 8]} />
          </mesh>
        </group>
        <group ref={rightArmRef} position={[0.25, 0.46, 0.04]}>
          <mesh position={[0.03, -0.11, 0.04]} material={materials.furWhite}>
            <capsuleGeometry args={[0.058, 0.16, 6, 10]} />
          </mesh>
          <mesh position={[0.03, -0.21, 0.06]} material={materials.furCream}>
            <sphereGeometry args={[0.062, 10, 8]} />
          </mesh>
        </group>

        {/* Sitting Legs + Forward Paws resting comfortably on bench */}
        {[-0.14, 0.14].map((lx, idx) => (
          <group key={idx} position={[lx, 0.1, 0.14]} rotation={[Math.PI / 2.2, 0, 0]}>
            <mesh material={materials.furWhite}>
              <capsuleGeometry args={[0.072, 0.12, 6, 10]} />
            </mesh>
            <mesh position={[0, 0.11, 0.02]} scale={[1.05, 0.72, 1.32]} material={materials.furCream}>
              <sphereGeometry args={[0.076, 10, 8]} />
            </mesh>
          </group>
        ))}
      </group>
    </group>
  );
});

export default BenchBunny3D;
