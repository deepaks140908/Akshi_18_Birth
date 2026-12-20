import { memo, useEffect, useMemo, useRef, useState } from 'react';
import { useFrame } from '@react-three/fiber';
import { RoundedBox } from '@react-three/drei';
import * as THREE from 'three';
import { MEMORIES } from '../data/memories';
import { THEME } from '../config/theme';
import { useReducedMotion } from '../hooks/useReducedMotion';
import { useViewport } from '../hooks/useViewport';

const HOME_POS = new THREE.Vector3(0, -0.52, -9.85);
const PRESENT_POS_DESKTOP = new THREE.Vector3(-0.92, -0.45, -8.55);
const PRESENT_POS_MOBILE = new THREE.Vector3(0, -0.55, -8.9);

/**
 * Cute, expressive 3D Memory Rabbit that notices a clicked photograph,
 * walks to it, picks it up with both paws, carries it closer to present
 * the memory, waits smiling while MemoryViewer opens, and walks home on close.
 */
const MemoryRabbit3D = memo(function MemoryRabbit3D({
  isActive,
  rabbitState = 'IDLE',
  targetMemoryIndex = null,
  onStateChange,
  onPresentComplete,
  onPlaceComplete,
  onReturnComplete,
}) {
  const rootRef = useRef(null);
  const bodyRef = useRef(null);
  const headRef = useRef(null);
  const leftEarRef = useRef(null);
  const rightEarRef = useRef(null);
  const leftArmRef = useRef(null);
  const rightArmRef = useRef(null);
  const leftLegRef = useRef(null);
  const rightLegRef = useRef(null);
  const leftLidRef = useRef(null);
  const rightLidRef = useRef(null);
  const leftBrowRef = useRef(null);
  const rightBrowRef = useRef(null);
  const carriedFrameRef = useRef(null);

  const stageTimeRef = useRef(0);
  const currentPosRef = useRef(HOME_POS.clone());
  const startPosRef = useRef(HOME_POS.clone());
  const goalPosRef = useRef(HOME_POS.clone());
  const transitionedKeyRef = useRef('');

  const prefersReducedMotion = useReducedMotion();
  const { isMobile, isSmallPhone } = useViewport();
  const rabbitScale = isSmallPhone ? 0.62 : isMobile ? 0.72 : 0.82;

  const [carriedTexture, setCarriedTexture] = useState(null);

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
      brow: new THREE.MeshStandardMaterial({
        color: '#5C4435',
        roughness: 0.7,
      }),
      scarf: new THREE.MeshStandardMaterial({
        color: THEME.colors.flowerYellow,
        roughness: 0.52,
        metalness: 0.06,
      }),
      frameGold: new THREE.MeshStandardMaterial({
        color: THEME.colors.woodenBrown,
        roughness: 0.45,
        metalness: 0.22,
      }),
      frameEmpty: new THREE.MeshStandardMaterial({
        color: '#FFF9EC',
        roughness: 0.55,
      }),
    }),
    []
  );

  useEffect(() => {
    return () => {
      Object.values(materials).forEach((m) => m.dispose());
    };
  }, [materials]);

  // Lazy-load the selected photo onto the carried frame held by the rabbit
  useEffect(() => {
    if (!isActive || targetMemoryIndex === null) return undefined;
    const memory = MEMORIES[targetMemoryIndex];
    if (!memory?.src) {
      const id = setTimeout(() => setCarriedTexture(null), 0);
      return () => clearTimeout(id);
    }

    let cancelled = false;
    const loader = new THREE.TextureLoader();
    loader.load(
      memory.src,
      (tex) => {
        if (cancelled) {
          tex.dispose();
          return;
        }
        tex.colorSpace = THREE.SRGBColorSpace;
        setCarriedTexture(tex);
      },
      undefined,
      () => {
        if (!cancelled) setCarriedTexture(null);
      }
    );

    return () => {
      cancelled = true;
    };
  }, [isActive, targetMemoryIndex]);

  useEffect(() => {
    return () => {
      if (carriedTexture) carriedTexture.dispose();
    };
  }, [carriedTexture]);

  // Drive rabbit movement goals & reduced-motion shortcuts from strict state machine
  useEffect(() => {
    stageTimeRef.current = 0;
    transitionedKeyRef.current = '';

    if (!isActive || rabbitState === 'IDLE') {
      currentPosRef.current.copy(HOME_POS);
      startPosRef.current.copy(HOME_POS);
      goalPosRef.current.copy(HOME_POS);
      return;
    }

    const mem = targetMemoryIndex !== null ? MEMORIES[targetMemoryIndex] : null;
    const presentPos = isMobile ? PRESENT_POS_MOBILE : PRESENT_POS_DESKTOP;

    if (rabbitState === 'WALKING_TO_PHOTO' || rabbitState === 'WALKING_TO_NEXT_PHOTO') {
      if (!mem) {
        onReturnComplete?.();
        return;
      }
      if (prefersReducedMotion) {
        currentPosRef.current.copy(presentPos);
        onPresentComplete?.(targetMemoryIndex);
        return;
      }
      startPosRef.current.copy(currentPosRef.current);
      goalPosRef.current.set(mem.position[0], -0.52, mem.position[2] + 0.55);
      return;
    }

    if (rabbitState === 'CARRYING_PHOTO') {
      startPosRef.current.copy(currentPosRef.current);
      goalPosRef.current.copy(presentPos);
      return;
    }

    if (rabbitState === 'RETURNING_CURRENT_PHOTO') {
      if (prefersReducedMotion || !mem) {
        currentPosRef.current.copy(HOME_POS);
        onPlaceComplete?.();
        return;
      }
      startPosRef.current.copy(currentPosRef.current);
      goalPosRef.current.set(mem.position[0], -0.52, mem.position[2] + 0.55);
      return;
    }

    if (rabbitState === 'RETURNING_TO_IDLE') {
      startPosRef.current.copy(currentPosRef.current);
      goalPosRef.current.copy(HOME_POS);
    }
  }, [
    isActive,
    rabbitState,
    targetMemoryIndex,
    prefersReducedMotion,
    isMobile,
    onPresentComplete,
    onPlaceComplete,
    onReturnComplete,
  ]);

  useFrame(({ clock }, delta) => {
    if (!isActive || !rootRef.current) return;

    const dt = Math.min(delta, 0.05);
    const t = clock.getElapsedTime();
    stageTimeRef.current += dt;
    const st = stageTimeRef.current;

    const stateKey = `${rabbitState}-${targetMemoryIndex}`;
    const triggerOnce = (fn) => {
      if (transitionedKeyRef.current === stateKey) return;
      transitionedKeyRef.current = stateKey;
      fn?.();
    };

    let bodyPitch = 0;
    let bodyRotY = 0;
    let headRotY = 0;
    let headRotX = 0;
    let lArmX = 0;
    let rArmX = 0;
    let lLegX = 0;
    let rLegX = 0;
    let bobY = Math.sin(t * 2.0) * 0.025;
    let browLift = 0;
    let showCarried = false;
    let carriedScale = 0.72;
    let carriedY = 0.6;

    const mem = targetMemoryIndex !== null ? MEMORIES[targetMemoryIndex] : null;

    if (rabbitState === 'WALKING_TO_PHOTO' || rabbitState === 'WALKING_TO_NEXT_PHOTO') {
      const dur = 1.25;
      const p = Math.min(st / dur, 1);
      currentPosRef.current.lerpVectors(startPosRef.current, goalPosRef.current, p);
      bodyRotY = Math.atan2(
        goalPosRef.current.x - startPosRef.current.x,
        goalPosRef.current.z - startPosRef.current.z
      );
      bobY = Math.abs(Math.sin(st * 11)) * 0.09;
      lLegX = Math.sin(st * 11) * 0.36;
      rLegX = -Math.sin(st * 11) * 0.36;
      lArmX = -Math.sin(st * 11) * 0.28;
      rArmX = Math.sin(st * 11) * 0.28;
      browLift = 0.02;

      if (p >= 1) {
        triggerOnce(() => onStateChange?.('PICKING_UP_PHOTO'));
      }
    } else if (rabbitState === 'PICKING_UP_PHOTO') {
      const dur = 0.72;
      const p = Math.min(st / dur, 1);
      if (mem) {
        bodyRotY = Math.atan2(
          mem.position[0] - currentPosRef.current.x,
          mem.position[2] - currentPosRef.current.z
        );
      }
      bodyPitch = Math.sin(p * Math.PI) * 0.28;
      lArmX = -1.08;
      rArmX = -1.08;
      showCarried = p > 0.25;
      carriedScale = 0.56 + p * 0.2;

      if (p >= 1) {
        triggerOnce(() => onStateChange?.('CARRYING_PHOTO'));
      }
    } else if (rabbitState === 'CARRYING_PHOTO') {
      const dur = 1.15;
      const p = Math.min(st / dur, 1);
      currentPosRef.current.lerpVectors(startPosRef.current, goalPosRef.current, p);
      bodyRotY = THREE.MathUtils.lerp(0.22, 0, p);
      bobY = Math.abs(Math.sin(st * 9.5)) * 0.06;
      lLegX = Math.sin(st * 9.5) * 0.26;
      rLegX = -Math.sin(st * 9.5) * 0.26;
      lArmX = -1.12;
      rArmX = -1.12;
      showCarried = true;
      carriedScale = 0.76 + p * 0.28;

      if (p >= 1) {
        triggerOnce(() => onStateChange?.('PRESENTING_PHOTO'));
      }
    } else if (rabbitState === 'PRESENTING_PHOTO') {
      const pauseDur = 0.9;
      const p = Math.min(st / pauseDur, 1);
      const lift = Math.sin(Math.min(p * 2, 1) * (Math.PI / 2));
      lArmX = -1.22 - lift * 0.12;
      rArmX = -1.22 - lift * 0.12;
      headRotY = Math.sin(t * 2.2) * 0.08 + 0.08;
      headRotX = -0.05;
      browLift = 0.022;
      showCarried = true;
      carriedScale = 1.04 + lift * 0.1;
      carriedY = 0.6 + lift * 0.12;

      if (st >= pauseDur) {
        triggerOnce(() => onPresentComplete?.(targetMemoryIndex));
      }
    } else if (rabbitState === 'VIEWER_OPEN') {
      lArmX = -1.05;
      rArmX = -1.05;
      headRotY = Math.sin(t * 1.1) * 0.12 + 0.1;
      headRotX = -0.04;
      browLift = 0.012;
      showCarried = false;
    } else if (rabbitState === 'RETURNING_CURRENT_PHOTO') {
      const dur = 1.05;
      const p = Math.min(st / dur, 1);
      currentPosRef.current.lerpVectors(startPosRef.current, goalPosRef.current, p);
      bodyRotY = Math.atan2(
        goalPosRef.current.x - startPosRef.current.x,
        goalPosRef.current.z - startPosRef.current.z
      );
      bobY = Math.abs(Math.sin(st * 9.5)) * 0.06;
      lLegX = Math.sin(st * 9.5) * 0.28;
      rLegX = -Math.sin(st * 9.5) * 0.28;
      lArmX = -1.1;
      rArmX = -1.1;
      showCarried = true;
      carriedScale = 1.0 - p * 0.24;

      if (p >= 1) {
        triggerOnce(() => onStateChange?.('PLACING_CURRENT_PHOTO'));
      }
    } else if (rabbitState === 'PLACING_CURRENT_PHOTO') {
      const dur = 0.65;
      const p = Math.min(st / dur, 1);
      if (mem) {
        bodyRotY = Math.atan2(
          mem.position[0] - currentPosRef.current.x,
          mem.position[2] - currentPosRef.current.z
        );
      }
      bodyPitch = Math.sin(p * Math.PI) * 0.26;
      lArmX = THREE.MathUtils.lerp(-1.05, 0, p);
      rArmX = THREE.MathUtils.lerp(-1.05, 0, p);
      showCarried = false;

      if (p >= 1) {
        triggerOnce(() => onPlaceComplete?.());
      }
    } else if (rabbitState === 'RETURNING_TO_IDLE') {
      const dur = 1.1;
      const p = Math.min(st / dur, 1);
      currentPosRef.current.lerpVectors(startPosRef.current, HOME_POS, p);
      bodyRotY = Math.atan2(
        HOME_POS.x - startPosRef.current.x,
        HOME_POS.z - startPosRef.current.z
      );
      bobY = Math.abs(Math.sin(st * 10)) * 0.07;
      lLegX = Math.sin(st * 10) * 0.32;
      rLegX = -Math.sin(st * 10) * 0.32;

      if (p >= 1) {
        triggerOnce(() => onReturnComplete?.());
      }
    } else {
      // IDLE gentle breathing & look around
      headRotY = Math.sin(t * 0.8) * 0.16;
    }

    rootRef.current.position.set(
      currentPosRef.current.x,
      currentPosRef.current.y + bobY,
      currentPosRef.current.z
    );
    rootRef.current.rotation.y = THREE.MathUtils.lerp(
      rootRef.current.rotation.y,
      bodyRotY,
      0.18
    );

    if (bodyRef.current) {
      bodyRef.current.rotation.x = THREE.MathUtils.lerp(bodyRef.current.rotation.x, bodyPitch, 0.2);
    }
    if (headRef.current) {
      headRef.current.rotation.y = THREE.MathUtils.lerp(headRef.current.rotation.y, headRotY, 0.18);
      headRef.current.rotation.x = THREE.MathUtils.lerp(headRef.current.rotation.x, headRotX, 0.18);
    }
    if (leftEarRef.current && rightEarRef.current) {
      const isWalking =
        rabbitState === 'WALKING_TO_PHOTO' ||
        rabbitState === 'WALKING_TO_NEXT_PHOTO' ||
        rabbitState === 'CARRYING_PHOTO' ||
        rabbitState === 'RETURNING_CURRENT_PHOTO' ||
        rabbitState === 'RETURNING_TO_IDLE';
      const earBounce = isWalking ? Math.sin(t * 11) * 0.16 : Math.sin(t * 3.0) * 0.06;
      leftEarRef.current.rotation.z = 0.14 + earBounce;
      rightEarRef.current.rotation.z = -0.14 - earBounce;
    }
    if (leftArmRef.current && rightArmRef.current) {
      leftArmRef.current.rotation.x = THREE.MathUtils.lerp(leftArmRef.current.rotation.x, lArmX, 0.22);
      rightArmRef.current.rotation.x = THREE.MathUtils.lerp(rightArmRef.current.rotation.x, rArmX, 0.22);
    }
    if (leftLegRef.current && rightLegRef.current) {
      leftLegRef.current.rotation.x = THREE.MathUtils.lerp(leftLegRef.current.rotation.x, lLegX, 0.24);
      rightLegRef.current.rotation.x = THREE.MathUtils.lerp(rightLegRef.current.rotation.x, rLegX, 0.24);
    }

    // Natural eye blinking
    const blinkCycle = t % 3.8;
    const lidY = blinkCycle > 3.6 && blinkCycle < 3.76 ? 1.0 : 0.05;
    if (leftLidRef.current && rightLidRef.current) {
      leftLidRef.current.scale.y = THREE.MathUtils.lerp(leftLidRef.current.scale.y, lidY, 0.45);
      rightLidRef.current.scale.y = THREE.MathUtils.lerp(rightLidRef.current.scale.y, lidY, 0.45);
    }
    if (leftBrowRef.current && rightBrowRef.current) {
      leftBrowRef.current.position.y = THREE.MathUtils.lerp(
        leftBrowRef.current.position.y,
        0.135 + browLift,
        0.25
      );
      rightBrowRef.current.position.y = THREE.MathUtils.lerp(
        rightBrowRef.current.position.y,
        0.135 + browLift,
        0.25
      );
    }

    if (carriedFrameRef.current) {
      carriedFrameRef.current.visible = showCarried;
      carriedFrameRef.current.scale.setScalar(carriedScale);
      carriedFrameRef.current.position.y = carriedY;
    }
  });

  if (!isActive) return null;

  return (
    <group ref={rootRef} position={HOME_POS.toArray()} scale={rabbitScale}>
      <group ref={bodyRef}>
        {/* Rounded Plush Torso */}
        <mesh position={[0, 0.36, 0]} scale={[1, 1.08, 0.94]} material={materials.furWhite}>
          <sphereGeometry args={[0.28, 18, 16]} />
        </mesh>
        <mesh position={[0, 0.35, 0.2]} scale={[0.72, 0.8, 0.44]} material={materials.furCream}>
          <sphereGeometry args={[0.2, 14, 12]} />
        </mesh>

        {/* Fluffy Cotton Tail */}
        <mesh position={[0, 0.22, -0.28]} material={materials.furWhite}>
          <sphereGeometry args={[0.105, 12, 10]} />
        </mesh>

        {/* Cheerful Flower-Yellow Neck Scarf */}
        <mesh position={[0, 0.61, 0]} rotation={[Math.PI / 2, 0, 0]} material={materials.scarf}>
          <torusGeometry args={[0.2, 0.04, 10, 22]} />
        </mesh>

        {/* Expressive Rabbit Head */}
        <group ref={headRef} position={[0, 0.84, 0]}>
          <mesh scale={[1.05, 0.98, 0.98]} material={materials.furWhite}>
            <sphereGeometry args={[0.31, 20, 16]} />
          </mesh>
          <mesh position={[0, -0.07, 0.25]} scale={[1.18, 0.82, 0.64]} material={materials.furCream}>
            <sphereGeometry args={[0.115, 14, 12]} />
          </mesh>
          {/* Small Cute Nose */}
          <mesh position={[0, -0.02, 0.33]} material={materials.nose}>
            <sphereGeometry args={[0.03, 10, 8]} />
          </mesh>

          {/* Shiny Eyes + Catchlights + Blinking Lids */}
          {[-0.115, 0.115].map((ex, idx) => (
            <group key={idx} position={[ex, 0.045, 0.26]}>
              <mesh material={materials.iris}>
                <sphereGeometry args={[0.06, 14, 12]} />
              </mesh>
              <mesh position={[0, 0, 0.02]} material={materials.pupil}>
                <sphereGeometry args={[0.042, 12, 10]} />
              </mesh>
              <mesh position={[0.016, 0.018, 0.052]} material={materials.catchlight}>
                <sphereGeometry args={[0.016, 8, 8]} />
              </mesh>
              <mesh
                ref={idx === 0 ? leftLidRef : rightLidRef}
                position={[0, 0.01, 0.018]}
                scale={[1.08, 0.05, 1.08]}
                material={materials.furWhite}
              >
                <sphereGeometry args={[0.064, 10, 8]} />
              </mesh>
            </group>
          ))}

          {/* Cute Eyebrows */}
          <mesh
            ref={leftBrowRef}
            position={[-0.12, 0.135, 0.285]}
            rotation={[0, 0, 0.16]}
            material={materials.brow}
          >
            <capsuleGeometry args={[0.013, 0.06, 4, 8]} />
          </mesh>
          <mesh
            ref={rightBrowRef}
            position={[0.12, 0.135, 0.285]}
            rotation={[0, 0, -0.16]}
            material={materials.brow}
          >
            <capsuleGeometry args={[0.013, 0.06, 4, 8]} />
          </mesh>

          {/* Long Expressive Rabbit Ears */}
          <group ref={leftEarRef} position={[-0.14, 0.27, 0]}>
            <mesh position={[0, 0.28, 0]} material={materials.furWhite}>
              <capsuleGeometry args={[0.065, 0.38, 6, 10]} />
            </mesh>
            <mesh position={[0, 0.27, 0.04]} scale={[0.55, 0.78, 0.42]} material={materials.earInner}>
              <capsuleGeometry args={[0.05, 0.3, 4, 8]} />
            </mesh>
          </group>
          <group ref={rightEarRef} position={[0.14, 0.27, 0]}>
            <mesh position={[0, 0.28, 0]} material={materials.furWhite}>
              <capsuleGeometry args={[0.065, 0.38, 6, 10]} />
            </mesh>
            <mesh position={[0, 0.27, 0.04]} scale={[0.55, 0.78, 0.42]} material={materials.earInner}>
              <capsuleGeometry args={[0.05, 0.3, 4, 8]} />
            </mesh>
          </group>
        </group>

        {/* Short Arms + Paws (aligned to hold the carried photograph) */}
        <group ref={leftArmRef} position={[-0.27, 0.52, 0.04]}>
          <mesh position={[-0.04, -0.12, 0.04]} material={materials.furWhite}>
            <capsuleGeometry args={[0.062, 0.18, 6, 10]} />
          </mesh>
          <mesh position={[-0.04, -0.24, 0.06]} material={materials.furCream}>
            <sphereGeometry args={[0.068, 10, 8]} />
          </mesh>
        </group>
        <group ref={rightArmRef} position={[0.27, 0.52, 0.04]}>
          <mesh position={[0.04, -0.12, 0.04]} material={materials.furWhite}>
            <capsuleGeometry args={[0.062, 0.18, 6, 10]} />
          </mesh>
          <mesh position={[0.04, -0.24, 0.06]} material={materials.furCream}>
            <sphereGeometry args={[0.068, 10, 8]} />
          </mesh>
        </group>

        {/* Short Legs + Rounded Feet */}
        <group ref={leftLegRef} position={[-0.13, 0.12, 0]}>
          <mesh position={[0, -0.07, 0.02]} material={materials.furWhite}>
            <capsuleGeometry args={[0.076, 0.12, 6, 10]} />
          </mesh>
          <mesh position={[0, -0.15, 0.06]} scale={[1.05, 0.65, 1.38]} material={materials.furCream}>
            <sphereGeometry args={[0.08, 10, 8]} />
          </mesh>
        </group>
        <group ref={rightLegRef} position={[0.13, 0.12, 0]}>
          <mesh position={[0, -0.07, 0.02]} material={materials.furWhite}>
            <capsuleGeometry args={[0.076, 0.12, 6, 10]} />
          </mesh>
          <mesh position={[0, -0.15, 0.06]} scale={[1.05, 0.65, 1.38]} material={materials.furCream}>
            <sphereGeometry args={[0.08, 10, 8]} />
          </mesh>
        </group>

        {/* Carried Photo Frame Held Between Both Paws */}
        <group ref={carriedFrameRef} position={[0, 0.6, 0.44]} rotation={[-0.14, 0, 0]} visible={false}>
          <RoundedBox args={[0.66, 0.82, 0.045]} radius={0.025} smoothness={3} material={materials.frameGold} />
          <mesh position={[0, 0, 0.025]}>
            <planeGeometry args={[0.56, 0.72]} />
            {carriedTexture ? (
              <meshBasicMaterial map={carriedTexture} />
            ) : (
              <meshStandardMaterial color="#FFF9EC" roughness={0.6} />
            )}
          </mesh>
        </group>
      </group>
    </group>
  );
});

export default MemoryRabbit3D;
