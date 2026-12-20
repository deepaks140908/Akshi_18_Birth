import { memo, useEffect, useMemo, useRef, useState } from 'react';
import { useFrame } from '@react-three/fiber';
import * as THREE from 'three';
import { THEME } from '../../config/theme';
import { useReducedMotion } from '../../hooks/useReducedMotion';

/**
 * Upgraded, expressive, plush-styled 3D animated cartoon mascot ("Lumi").
 * Features:
 * - Soft plush body materials (non-plastic roughness)
 * - Big expressive eyes with irises, dual catchlights & natural blinking eyelids
 * - Animated eyebrows & articulated talking mouth synced to speech state
 * - Rounded hands, legs, cuffed feet, tiny fluffy tail, lined floppy ears, crown & bow
 * - Single reusable rig across Welcome Dance (15s), Talking Birthday Dance (30s),
 *   Main World greeting, Little World, and Finale farewell.
 */
const RoyalMascot3D = memo(function RoyalMascot3D({
  visible = true,
  mode = 'idle_greet',
  position = [0, -0.35, 0],
  scale = 1,
  isTalking = false,
  onTapMessage,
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
  const mouthOpenRef = useRef(null);
  const sparklesRef = useRef(null);

  const elapsedRef = useRef(0);
  const tapBoostRef = useRef(0);
  const [hovered, setHovered] = useState(false);
  const prefersReducedMotion = useReducedMotion();

  const materials = useMemo(
    () => ({
      plushIvory: new THREE.MeshStandardMaterial({
        color: THEME.colors.softIvory,
        roughness: 0.78,
        metalness: 0.02,
      }),
      plushWarm: new THREE.MeshStandardMaterial({
        color: '#F3DFBE',
        roughness: 0.76,
        metalness: 0.03,
      }),
      earInner: new THREE.MeshStandardMaterial({
        color: THEME.colors.lavenderBlue,
        roughness: 0.72,
        metalness: 0.04,
      }),
      cheekGlow: new THREE.MeshStandardMaterial({
        color: THEME.colors.tangerine,
        roughness: 0.74,
        metalness: 0.02,
      }),
      iris: new THREE.MeshStandardMaterial({
        color: THEME.colors.magicalTeal,
        roughness: 0.28,
        metalness: 0.1,
      }),
      pupil: new THREE.MeshStandardMaterial({
        color: '#0D1726',
        roughness: 0.12,
        metalness: 0.18,
      }),
      eyeCatch: new THREE.MeshBasicMaterial({
        color: '#FFFFFF',
      }),
      mouthDark: new THREE.MeshStandardMaterial({
        color: '#2A1D29',
        roughness: 0.65,
        metalness: 0.02,
      }),
      tongue: new THREE.MeshStandardMaterial({
        color: THEME.colors.tangerine,
        roughness: 0.6,
        metalness: 0.02,
      }),
      brow: new THREE.MeshStandardMaterial({
        color: '#2B3E56',
        roughness: 0.7,
        metalness: 0.04,
      }),
      gold: new THREE.MeshStandardMaterial({
        color: THEME.colors.warmGold,
        emissive: THEME.colors.antiqueGold,
        emissiveIntensity: 0.22,
        metalness: 0.86,
        roughness: 0.2,
      }),
      bowTeal: new THREE.MeshStandardMaterial({
        color: THEME.colors.magicalTeal,
        roughness: 0.42,
        metalness: 0.16,
      }),
      shoeNavy: new THREE.MeshStandardMaterial({
        color: THEME.colors.deepOcean,
        roughness: 0.56,
        metalness: 0.12,
      }),
    }),
    []
  );

  useEffect(() => {
    return () => {
      Object.values(materials).forEach((m) => m.dispose());
    };
  }, [materials]);

  useEffect(() => {
    elapsedRef.current = 0;
  }, [mode, visible]);

  useFrame((_, delta) => {
    if (!visible || !rootRef.current) return;

    if (prefersReducedMotion) {
      rootRef.current.position.set(position[0], position[1], position[2]);
      rootRef.current.rotation.set(0, 0, 0);
      return;
    }

    const dt = Math.min(delta, 0.05);
    elapsedRef.current += dt;
    const t = elapsedRef.current;

    if (tapBoostRef.current > 0) {
      tapBoostRef.current = Math.max(0, tapBoostRef.current - dt * 1.4);
    }

    let posX = position[0];
    let posY = position[1];
    let posZ = position[2];
    let rootRotY = 0;
    let bodyTiltZ = 0;
    let headRotY = 0;
    let headRotX = 0;
    let headRotZ = 0;
    let lArmZ = 0.26;
    let rArmZ = -0.26;
    let lArmX = 0;
    let rArmX = 0;
    let lLegX = 0;
    let rLegX = 0;
    let browLift = 0;
    let browTilt = 0;
    let showSparkles = false;

    if (mode === 'welcome_dance') {
      // Preserved 15-second Welcome Dance choreography
      if (t < 3) {
        const p = Math.min(t / 2.2, 1);
        const ease = 1 - Math.pow(1 - p, 3);
        posZ = position[2] - (1 - ease) * 2.2;
        posY = position[1] + Math.abs(Math.sin(t * 5.2)) * 0.08 * (1 - ease * 0.5);
        headRotY = Math.sin(t * 2.3) * 0.28;
        browLift = 0.015;
        lArmZ = 0.35 + Math.sin(t * 4) * 0.1;
        rArmZ = -0.35 - Math.sin(t * 4) * 0.1;
      } else if (t < 6) {
        posY = position[1] + Math.abs(Math.sin(t * 6.5)) * 0.18;
        lArmZ = 2.25 + Math.sin(t * 11) * 0.35;
        rArmZ = -2.25 - Math.sin(t * 11) * 0.35;
        headRotX = -0.08 + Math.sin(t * 6.5) * 0.06;
        browLift = 0.02;
      } else if (t < 10) {
        posX = position[0] + Math.sin((t - 6) * 2.4) * 0.36;
        posY = position[1] + Math.abs(Math.sin(t * 5.5)) * 0.1;
        bodyTiltZ = Math.sin((t - 6) * 2.4) * 0.14;
        lArmZ = 1.1 + Math.sin(t * 7.5) * 0.65;
        rArmZ = -1.1 + Math.sin(t * 7.5) * 0.65;
        lLegX = Math.sin(t * 5.5) * 0.28;
        rLegX = -Math.sin(t * 5.5) * 0.28;
      } else if (t < 13) {
        const spinP = Math.min((t - 10) / 2.2, 1);
        rootRotY = spinP * Math.PI * 2;
        posY = position[1] + Math.sin(spinP * Math.PI) * 0.16;
        lArmZ = 1.85;
        rArmZ = -1.85;
        showSparkles = true;
      } else {
        const exitP = Math.min((t - 13) / 2.0, 1);
        posX = position[0] + exitP * 1.65;
        posY = position[1] + Math.abs(Math.sin(t * 5)) * 0.07;
        rArmZ = -2.1 + Math.sin(t * 10) * 0.3;
        rArmX = -0.45;
        headRotY = -0.22 * exitP;
      }
    } else if (mode === 'birthday_dance') {
      // 30-second Talking + Dance 4-stage celebration sequence
      if (t < 2.5) {
        // Stage 1: Entry & cute surprised wave
        const p = Math.min(t / 1.8, 1);
        const ease = 1 - Math.pow(1 - p, 3);
        posZ = position[2] - (1 - ease) * 1.3;
        posY = position[1] + Math.abs(Math.sin(t * 5.8)) * 0.1 * (1 - ease * 0.4);
        rArmZ = -2.0 + Math.sin(t * 9) * 0.3;
        lArmZ = 0.4;
        browLift = 0.028;
        headRotZ = 0.08;
      } else if (t < 9.5) {
        // Stage 2: Talking to Akshi (expressive hand gestures, head tilts, nodding)
        posY = position[1] + Math.sin(t * 3.2) * 0.03;
        headRotY = Math.sin(t * 1.8) * 0.14;
        headRotZ = Math.sin(t * 2.2) * 0.08;
        headRotX = Math.sin(t * 4.5) * 0.05;
        lArmZ = 0.85 + Math.sin(t * 4.2) * 0.35;
        lArmX = -0.55;
        rArmZ = -1.05 + Math.cos(t * 3.8) * 0.42;
        rArmX = -0.5;
        browLift = 0.015 + Math.abs(Math.sin(t * 3.5)) * 0.015;
        browTilt = 0.12;
      } else if (t < 25.5) {
        // Stage 3: Proper 3D dance routine (4 distinct blended 4s phrases)
        const dtDance = t - 9.5;
        const phrase = Math.floor(dtDance / 4) % 4;
        if (phrase === 0) {
          // Side-to-side groove + alternating arm sway
          posX = position[0] + Math.sin(dtDance * 3.1) * 0.28;
          posY = position[1] + Math.abs(Math.sin(dtDance * 6.2)) * 0.11;
          bodyTiltZ = Math.sin(dtDance * 3.1) * 0.14;
          lArmZ = 1.0 + Math.sin(dtDance * 6.2) * 0.65;
          rArmZ = -1.0 + Math.sin(dtDance * 6.2) * 0.65;
          lLegX = Math.sin(dtDance * 6.2) * 0.32;
          rLegX = -Math.sin(dtDance * 6.2) * 0.32;
          browLift = 0.014;
        } else if (phrase === 1) {
          // Joyful twin-arm hops
          posY = position[1] + Math.abs(Math.sin(dtDance * 7.0)) * 0.18;
          lArmZ = 2.15 + Math.sin(dtDance * 9.5) * 0.32;
          rArmZ = -2.15 - Math.sin(dtDance * 9.5) * 0.32;
          headRotX = -0.06 + Math.sin(dtDance * 7.0) * 0.06;
          browLift = 0.024;
          showSparkles = true;
        } else if (phrase === 2) {
          // Gentle celebratory spin & cute pose
          const local = (dtDance % 4) / 4;
          rootRotY = Math.min(local * 1.45, 1) * Math.PI * 2;
          posY = position[1] + Math.sin(Math.min(local * 1.45, 1) * Math.PI) * 0.14;
          lArmZ = 1.75;
          rArmZ = -1.75;
          showSparkles = true;
        } else {
          // Playful bunny shimmy & forward bounce
          posX = position[0] + Math.sin(dtDance * 4.4) * 0.2;
          posY = position[1] + Math.abs(Math.sin(dtDance * 6.5)) * 0.12;
          headRotZ = Math.sin(dtDance * 4.4) * 0.12;
          lArmX = -0.65;
          rArmX = -0.65;
          lArmZ = 0.45 + Math.sin(dtDance * 10) * 0.28;
          rArmZ = -0.45 - Math.sin(dtDance * 10) * 0.28;
          lLegX = Math.sin(dtDance * 6.5) * 0.2;
          rLegX = -Math.sin(dtDance * 6.5) * 0.2;
          browLift = 0.02;
        }
      } else {
        // Stage 4: Final greeting pose + goodbye wave
        posY = position[1] + Math.sin(t * 2.8) * 0.035;
        rArmZ = -2.25 + Math.sin(t * 9.5) * 0.3;
        lArmZ = 0.45;
        lArmX = -0.35;
        headRotZ = -0.08;
        browLift = 0.022;
        showSparkles = true;
      }
    } else {
      const hop = tapBoostRef.current > 0 ? Math.sin(tapBoostRef.current * Math.PI) * 0.24 : 0;
      posY = position[1] + Math.sin(t * 1.9) * 0.045 + hop;
      rootRotY = tapBoostRef.current * Math.PI * 2;
      headRotY = Math.sin(t * 1.1) * 0.14;
      rArmZ = -1.9 + Math.sin(t * (mode === 'farewell' ? 7 : 4.5)) * 0.28;
      lArmZ = 0.35 + Math.sin(t * 2.2) * 0.08;
      showSparkles = tapBoostRef.current > 0.1;
    }

    rootRef.current.position.set(posX, posY, posZ);
    rootRef.current.rotation.y = rootRotY;

    if (bodyRef.current) {
      bodyRef.current.rotation.z = THREE.MathUtils.lerp(bodyRef.current.rotation.z, bodyTiltZ, 0.2);
    }
    if (headRef.current) {
      headRef.current.rotation.y = THREE.MathUtils.lerp(headRef.current.rotation.y, headRotY, 0.2);
      headRef.current.rotation.x = THREE.MathUtils.lerp(headRef.current.rotation.x, headRotX, 0.2);
      headRef.current.rotation.z = THREE.MathUtils.lerp(headRef.current.rotation.z, headRotZ, 0.2);
    }
    if (leftEarRef.current && rightEarRef.current) {
      const earBounce = Math.sin(t * 5.2) * 0.085;
      leftEarRef.current.rotation.z = 0.2 + earBounce;
      rightEarRef.current.rotation.z = -0.2 - earBounce;
    }
    if (leftArmRef.current && rightArmRef.current) {
      leftArmRef.current.rotation.z = THREE.MathUtils.lerp(leftArmRef.current.rotation.z, lArmZ, 0.22);
      rightArmRef.current.rotation.z = THREE.MathUtils.lerp(rightArmRef.current.rotation.z, rArmZ, 0.22);
      leftArmRef.current.rotation.x = THREE.MathUtils.lerp(leftArmRef.current.rotation.x, lArmX, 0.22);
      rightArmRef.current.rotation.x = THREE.MathUtils.lerp(rightArmRef.current.rotation.x, rArmX, 0.22);
    }
    if (leftLegRef.current && rightLegRef.current) {
      leftLegRef.current.rotation.x = THREE.MathUtils.lerp(leftLegRef.current.rotation.x, lLegX, 0.22);
      rightLegRef.current.rotation.x = THREE.MathUtils.lerp(rightLegRef.current.rotation.x, rLegX, 0.22);
    }

    // Natural eye blinking every ~3.6 seconds
    const blinkCycle = t % 3.6;
    const isBlinking = blinkCycle > 3.42 && blinkCycle < 3.58;
    const lidScaleY = isBlinking ? 1.0 : 0.05;
    if (leftLidRef.current && rightLidRef.current) {
      leftLidRef.current.scale.y = THREE.MathUtils.lerp(leftLidRef.current.scale.y, lidScaleY, 0.45);
      rightLidRef.current.scale.y = THREE.MathUtils.lerp(rightLidRef.current.scale.y, lidScaleY, 0.45);
    }

    // Cute expressive eyebrows
    if (leftBrowRef.current && rightBrowRef.current) {
      leftBrowRef.current.position.y = THREE.MathUtils.lerp(leftBrowRef.current.position.y, 0.145 + browLift, 0.25);
      rightBrowRef.current.position.y = THREE.MathUtils.lerp(rightBrowRef.current.position.y, 0.145 + browLift, 0.25);
      leftBrowRef.current.rotation.z = THREE.MathUtils.lerp(leftBrowRef.current.rotation.z, 0.16 + browTilt, 0.25);
      rightBrowRef.current.rotation.z = THREE.MathUtils.lerp(rightBrowRef.current.rotation.z, -0.16 - browTilt, 0.25);
    }

    // Clearly visible articulated talking mouth synced to speech state
    if (mouthOpenRef.current) {
      const targetMouthY = isTalking
        ? 0.55 + Math.abs(Math.sin(t * 13.5)) * 0.85
        : mode === 'birthday_dance'
          ? 0.52 + Math.abs(Math.sin(t * 5.0)) * 0.15
          : 0.38;
      mouthOpenRef.current.scale.y = THREE.MathUtils.lerp(
        mouthOpenRef.current.scale.y,
        targetMouthY,
        0.38
      );
    }

    if (sparklesRef.current) {
      sparklesRef.current.visible = showSparkles;
      if (showSparkles) {
        sparklesRef.current.rotation.y = t * 1.4;
      }
    }
  });

  if (!visible) return null;

  return (
    <group
      ref={rootRef}
      position={position}
      scale={hovered ? scale * 1.06 : scale}
      onClick={(e) => {
        e.stopPropagation();
        tapBoostRef.current = 1;
        onTapMessage?.();
      }}
      onPointerOver={(e) => {
        if (!onTapMessage) return;
        e.stopPropagation();
        setHovered(true);
        document.body.style.cursor = 'pointer';
      }}
      onPointerOut={() => {
        setHovered(false);
        document.body.style.cursor = 'auto';
      }}
    >
      <group ref={bodyRef}>
        {/* Rounded Plush Torso */}
        <mesh position={[0, 0.42, 0]} scale={[1.04, 1.06, 0.96]} material={materials.plushIvory}>
          <sphereGeometry args={[0.31, 20, 18]} />
        </mesh>
        {/* Warm Soft Belly Patch */}
        <mesh position={[0, 0.4, 0.22]} scale={[0.74, 0.84, 0.48]} material={materials.plushWarm}>
          <sphereGeometry args={[0.22, 16, 14]} />
        </mesh>

        {/* Tiny Fluffy Tail */}
        <mesh position={[0, 0.28, -0.3]} material={materials.plushIvory}>
          <sphereGeometry args={[0.1, 12, 10]} />
        </mesh>

        {/* Magical Teal Satin Bow Tie with Warm Gold Center */}
        <group position={[0, 0.67, 0.24]}>
          <mesh position={[-0.085, 0, 0]} rotation={[0, 0, 0.28]} material={materials.bowTeal}>
            <coneGeometry args={[0.06, 0.12, 10]} />
          </mesh>
          <mesh position={[0.085, 0, 0]} rotation={[0, 0, -0.28]} material={materials.bowTeal}>
            <coneGeometry args={[0.06, 0.12, 10]} />
          </mesh>
          <mesh material={materials.gold}>
            <sphereGeometry args={[0.036, 10, 10]} />
          </mesh>
        </group>

        {/* Articulated Expressive Head */}
        <group ref={headRef} position={[0, 0.94, 0]}>
          <mesh scale={[1.06, 1.0, 0.98]} material={materials.plushIvory}>
            <sphereGeometry args={[0.34, 22, 18]} />
          </mesh>

          {/* Rounded Plush Snout */}
          <mesh position={[0, -0.075, 0.28]} scale={[1.22, 0.86, 0.68]} material={materials.plushWarm}>
            <sphereGeometry args={[0.125, 16, 12]} />
          </mesh>

          {/* Cute Nose */}
          <mesh position={[0, -0.025, 0.365]} scale={[1.25, 0.9, 0.8]} material={materials.cheekGlow}>
            <sphereGeometry args={[0.034, 12, 10]} />
          </mesh>

          {/* Clearly Visible Articulated Talking Mouth */}
          <group ref={mouthOpenRef} position={[0, -0.1, 0.345]} scale={[1, 0.38, 1]}>
            <mesh scale={[1.25, 0.9, 0.55]} material={materials.mouthDark}>
              <sphereGeometry args={[0.055, 14, 12]} />
            </mesh>
            <mesh position={[0, -0.022, 0.014]} scale={[0.9, 0.55, 0.5]} material={materials.tongue}>
              <sphereGeometry args={[0.038, 10, 8]} />
            </mesh>
          </group>

          {/* Big Expressive Eyes with Irises, Pupils, Dual Catchlights & Blinking Eyelids */}
          {[-0.125, 0.125].map((ex, idx) => (
            <group key={idx} position={[ex, 0.05, 0.28]}>
              {/* Iris */}
              <mesh material={materials.iris}>
                <sphereGeometry args={[0.068, 16, 14]} />
              </mesh>
              {/* Pupil */}
              <mesh position={[0, 0, 0.024]} material={materials.pupil}>
                <sphereGeometry args={[0.048, 14, 12]} />
              </mesh>
              {/* Dual Glossy Catchlights */}
              <mesh position={[0.018, 0.022, 0.06]} material={materials.eyeCatch}>
                <sphereGeometry args={[0.018, 8, 8]} />
              </mesh>
              <mesh position={[-0.016, -0.014, 0.06]} material={materials.eyeCatch}>
                <sphereGeometry args={[0.009, 8, 8]} />
              </mesh>
              {/* Blinking Plush Eyelid */}
              <mesh
                ref={idx === 0 ? leftLidRef : rightLidRef}
                position={[0, 0.01, 0.022]}
                scale={[1.08, 0.05, 1.08]}
                material={materials.plushIvory}
              >
                <sphereGeometry args={[0.072, 12, 10]} />
              </mesh>
            </group>
          ))}

          {/* Cute Expressive Eyebrows */}
          <mesh
            ref={leftBrowRef}
            position={[-0.13, 0.145, 0.305]}
            rotation={[0, 0, 0.16]}
            material={materials.brow}
          >
            <capsuleGeometry args={[0.015, 0.068, 6, 8]} />
          </mesh>
          <mesh
            ref={rightBrowRef}
            position={[0.13, 0.145, 0.305]}
            rotation={[0, 0, -0.16]}
            material={materials.brow}
          >
            <capsuleGeometry args={[0.015, 0.068, 6, 8]} />
          </mesh>

          {/* Warm Cheek Blush */}
          {[-0.205, 0.205].map((cx, idx) => (
            <mesh
              key={idx}
              position={[cx, -0.045, 0.25]}
              scale={[1.25, 0.72, 0.45]}
              material={materials.cheekGlow}
            >
              <sphereGeometry args={[0.046, 12, 10]} />
            </mesh>
          ))}

          {/* Floppy Lined Ears */}
          <group ref={leftEarRef} position={[-0.19, 0.29, 0]}>
            <mesh position={[0, 0.18, 0]} material={materials.plushIvory}>
              <capsuleGeometry args={[0.072, 0.24, 8, 12]} />
            </mesh>
            <mesh position={[0, 0.17, 0.045]} scale={[0.56, 0.76, 0.45]} material={materials.earInner}>
              <capsuleGeometry args={[0.056, 0.19, 6, 10]} />
            </mesh>
          </group>
          <group ref={rightEarRef} position={[0.19, 0.29, 0]}>
            <mesh position={[0, 0.18, 0]} material={materials.plushIvory}>
              <capsuleGeometry args={[0.072, 0.24, 8, 12]} />
            </mesh>
            <mesh position={[0, 0.17, 0.045]} scale={[0.56, 0.76, 0.45]} material={materials.earInner}>
              <capsuleGeometry args={[0.056, 0.19, 6, 10]} />
            </mesh>
          </group>

          {/* Miniature Champagne-Gold Crown with Tangerine Gem */}
          <group position={[0, 0.355, 0.02]}>
            <mesh material={materials.gold}>
              <cylinderGeometry args={[0.1, 0.08, 0.085, 14]} />
            </mesh>
            {[0, 1, 2, 3].map((p) => {
              const ang = (p * Math.PI) / 2;
              return (
                <mesh
                  key={p}
                  position={[Math.cos(ang) * 0.074, 0.058, Math.sin(ang) * 0.074]}
                  material={materials.gold}
                >
                  <coneGeometry args={[0.026, 0.058, 6]} />
                </mesh>
              );
            })}
            <mesh position={[0, 0.01, 0.095]} material={materials.cheekGlow}>
              <octahedronGeometry args={[0.024, 0]} />
            </mesh>
          </group>
        </group>

        {/* Left & Right Articulated Arms + Rounded Hands */}
        <group ref={leftArmRef} position={[-0.31, 0.56, 0]}>
          <mesh position={[-0.085, -0.1, 0]} material={materials.plushIvory}>
            <capsuleGeometry args={[0.074, 0.19, 8, 12]} />
          </mesh>
          <mesh position={[-0.085, -0.23, 0]} material={materials.plushWarm}>
            <sphereGeometry args={[0.08, 12, 10]} />
          </mesh>
        </group>
        <group ref={rightArmRef} position={[0.31, 0.56, 0]}>
          <mesh position={[0.085, -0.1, 0]} material={materials.plushIvory}>
            <capsuleGeometry args={[0.074, 0.19, 8, 12]} />
          </mesh>
          <mesh position={[0.085, -0.23, 0]} material={materials.plushWarm}>
            <sphereGeometry args={[0.08, 12, 10]} />
          </mesh>
        </group>

        {/* Left & Right Articulated Legs + Cuffed Shoes */}
        <group ref={leftLegRef} position={[-0.14, 0.14, 0]}>
          <mesh position={[0, -0.08, 0.01]} material={materials.plushIvory}>
            <capsuleGeometry args={[0.086, 0.14, 8, 12]} />
          </mesh>
          <mesh position={[0, -0.18, 0.055]} scale={[1.05, 0.68, 1.38]} material={materials.shoeNavy}>
            <sphereGeometry args={[0.09, 12, 10]} />
          </mesh>
        </group>
        <group ref={rightLegRef} position={[0.14, 0.14, 0]}>
          <mesh position={[0, -0.08, 0.01]} material={materials.plushIvory}>
            <capsuleGeometry args={[0.086, 0.14, 8, 12]} />
          </mesh>
          <mesh position={[0, -0.18, 0.055]} scale={[1.05, 0.68, 1.38]} material={materials.shoeNavy}>
            <sphereGeometry args={[0.09, 12, 10]} />
          </mesh>
        </group>
      </group>

      {/* Subtle Golden Spin/Pose Sparkles */}
      <group ref={sparklesRef} visible={false}>
        {[
          [-0.65, 0.9, 0.2],
          [0.65, 0.95, 0.2],
          [-0.5, 1.35, -0.1],
          [0.52, 1.32, -0.1],
          [0, 1.55, 0.15],
        ].map((pos, idx) => (
          <mesh key={idx} position={pos}>
            <octahedronGeometry args={[0.045, 0]} />
            <meshBasicMaterial color={THEME.colors.warmGold} />
          </mesh>
        ))}
      </group>
    </group>
  );
});

export default RoyalMascot3D;
