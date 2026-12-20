import { memo, useEffect, useMemo, useRef, useState } from 'react';
import { useFrame } from '@react-three/fiber';
import * as THREE from 'three';
import { THEME } from '../../config/theme';
import { useReducedMotion } from '../../hooks/useReducedMotion';

/**
 * Reusable, hardware-friendly 3D cartoon mascot ("Lumi").
 * - Single lightweight articulated rig (<3k triangles, shared materials/geometries).
 * - Supports modes: 'welcome_dance' (15s), 'birthday_dance' (30s),
 *   'idle_greet', 'little_world', and 'farewell'.
 * - Pauses frame updates when not visible and respects prefers-reduced-motion.
 */
const RoyalMascot3D = memo(function RoyalMascot3D({
  visible = true,
  mode = 'idle_greet',
  position = [0, -0.35, 0],
  scale = 1,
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
  const sparklesRef = useRef(null);

  const elapsedRef = useRef(0);
  const tapBoostRef = useRef(0);
  const [hovered, setHovered] = useState(false);
  const prefersReducedMotion = useReducedMotion();

  const materials = useMemo(
    () => ({
      furCream: new THREE.MeshStandardMaterial({
        color: '#FFF3E2',
        roughness: 0.62,
        metalness: 0.04,
      }),
      furPeach: new THREE.MeshStandardMaterial({
        color: '#E7CC91',
        roughness: 0.55,
        metalness: 0.1,
      }),
      blush: new THREE.MeshStandardMaterial({
        color: '#C58C86',
        roughness: 0.6,
        metalness: 0.05,
      }),
      eyeDark: new THREE.MeshStandardMaterial({
        color: '#141117',
        roughness: 0.15,
        metalness: 0.2,
      }),
      eyeCatch: new THREE.MeshBasicMaterial({
        color: '#FFF3E2',
      }),
      gold: new THREE.MeshStandardMaterial({
        color: THEME.colors.champagneGold,
        emissive: THEME.colors.antiqueGold,
        emissiveIntensity: 0.22,
        metalness: 0.88,
        roughness: 0.18,
      }),
      rubyBow: new THREE.MeshStandardMaterial({
        color: THEME.colors.rubyBurgundy,
        roughness: 0.42,
        metalness: 0.18,
      }),
    }),
    []
  );

  useEffect(() => {
    return () => {
      Object.values(materials).forEach((m) => m.dispose());
    };
  }, [materials]);

  // Reset dance clock when mode changes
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
    let lArmZ = 0.28;
    let rArmZ = -0.28;
    let lArmX = 0;
    let rArmX = 0;
    let lLegX = 0;
    let rLegX = 0;
    let showSparkles = false;

    if (mode === 'welcome_dance') {
      // 15-second Welcome Dance choreography
      if (t < 3) {
        // 0–3s: Grand Entry & curious look around
        const p = Math.min(t / 2.2, 1);
        const ease = 1 - Math.pow(1 - p, 3);
        posZ = position[2] - (1 - ease) * 2.2;
        posY = position[1] + Math.abs(Math.sin(t * 5.2)) * 0.08 * (1 - ease * 0.5);
        headRotY = Math.sin(t * 2.3) * 0.28;
        lArmZ = 0.35 + Math.sin(t * 4) * 0.1;
        rArmZ = -0.35 - Math.sin(t * 4) * 0.1;
      } else if (t < 6) {
        // 3–6s: Welcome — waves both hands + small jumps
        posY = position[1] + Math.abs(Math.sin(t * 6.5)) * 0.18;
        lArmZ = 2.25 + Math.sin(t * 11) * 0.35;
        rArmZ = -2.25 - Math.sin(t * 11) * 0.35;
        headRotX = -0.08 + Math.sin(t * 6.5) * 0.06;
      } else if (t < 10) {
        // 6–10s: Playful side-to-side dance
        posX = position[0] + Math.sin((t - 6) * 2.4) * 0.38;
        posY = position[1] + Math.abs(Math.sin(t * 5.5)) * 0.1;
        bodyTiltZ = Math.sin((t - 6) * 2.4) * 0.14;
        lArmZ = 1.1 + Math.sin(t * 7.5) * 0.65;
        rArmZ = -1.1 + Math.sin(t * 7.5) * 0.65;
        lLegX = Math.sin(t * 5.5) * 0.28;
        rLegX = -Math.sin(t * 5.5) * 0.28;
      } else if (t < 13) {
        // 10–13s: Gentle Spin + cute pose + sparkles
        const spinP = Math.min((t - 10) / 2.2, 1);
        rootRotY = spinP * Math.PI * 2;
        posY = position[1] + Math.sin(spinP * Math.PI) * 0.16;
        lArmZ = 1.85;
        rArmZ = -1.85;
        showSparkles = true;
      } else {
        // 13–15s: Flying-kiss gesture + wave & move aside
        const exitP = Math.min((t - 13) / 2.0, 1);
        posX = position[0] + exitP * 1.65;
        posY = position[1] + Math.abs(Math.sin(t * 5)) * 0.07;
        rArmZ = -2.1 + Math.sin(t * 10) * 0.3;
        rArmX = -0.45;
        headRotY = -0.22 * exitP;
      }
    } else if (mode === 'birthday_dance') {
      // 30-second Birthday Dance: 6 distinct 5s phrases
      const phrase = Math.floor((t % 30) / 5);
      if (t < 2.0) {
        // Quick joyful hop into position
        const enterP = Math.min(t / 1.5, 1);
        posX = position[0] + (1 - enterP) * 1.4;
        posY = position[1] + Math.abs(Math.sin(t * 6)) * 0.14;
      } else if (t >= 27.0) {
        // Final cute pose + goodbye wave
        posY = position[1] + Math.sin(t * 3) * 0.04;
        rArmZ = -2.25 + Math.sin(t * 10) * 0.32;
        lArmZ = 0.45;
        headRotX = -0.1;
        showSparkles = true;
      } else if (phrase === 0) {
        // Phrase 1: Cheerful bounce & twin wave
        posY = position[1] + Math.abs(Math.sin(t * 6.8)) * 0.16;
        lArmZ = 1.9 + Math.sin(t * 9) * 0.4;
        rArmZ = -1.9 - Math.sin(t * 9) * 0.4;
      } else if (phrase === 1) {
        // Phrase 2: Side-to-side sway & foot tap
        posX = position[0] + Math.sin(t * 3.0) * 0.32;
        bodyTiltZ = Math.sin(t * 3.0) * 0.15;
        lArmZ = 0.8 + Math.cos(t * 6) * 0.55;
        rArmZ = -0.8 + Math.cos(t * 6) * 0.55;
        lLegX = Math.sin(t * 6) * 0.3;
        rLegX = -Math.sin(t * 6) * 0.3;
      } else if (phrase === 2) {
        // Phrase 3: Playful spin & sparkles
        const local = (t % 5) / 5;
        rootRotY = Math.min(local * 1.4, 1) * Math.PI * 2;
        posY = position[1] + Math.abs(Math.sin(t * 5)) * 0.12;
        lArmZ = 1.65;
        rArmZ = -1.65;
        showSparkles = true;
      } else if (phrase === 3) {
        // Phrase 4: Alternating disco-bunny arms & hops
        posY = position[1] + Math.abs(Math.sin(t * 7.2)) * 0.14;
        lArmZ = Math.sin(t * 6) > 0 ? 2.15 : 0.45;
        rArmZ = Math.sin(t * 6) < 0 ? -2.15 : -0.45;
        headRotY = Math.sin(t * 3) * 0.2;
      } else {
        // Phrase 5: Cute happy shimmy & clap-like forward arms
        posX = position[0] + Math.sin(t * 4.2) * 0.2;
        posY = position[1] + Math.abs(Math.sin(t * 6.0)) * 0.1;
        lArmX = -0.75;
        rArmX = -0.75;
        lArmZ = 0.35 + Math.sin(t * 10) * 0.25;
        rArmZ = -0.35 - Math.sin(t * 10) * 0.25;
        showSparkles = true;
      }
    } else {
      // Idle greet / Little World / Farewell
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
    }
    if (leftEarRef.current && rightEarRef.current) {
      const earBounce = Math.sin(t * 5.5) * 0.09;
      leftEarRef.current.rotation.z = 0.18 + earBounce;
      rightEarRef.current.rotation.z = -0.18 - earBounce;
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
        {/* Rounded Torso */}
        <mesh position={[0, 0.42, 0]} material={materials.furCream}>
          <sphereGeometry args={[0.31, 16, 14]} />
        </mesh>
        {/* Warm Champagne Belly Patch */}
        <mesh position={[0, 0.4, 0.22]} scale={[0.72, 0.82, 0.5]} material={materials.furPeach}>
          <sphereGeometry args={[0.22, 12, 12]} />
        </mesh>

        {/* Ruby Burgundy Satin Bow Tie */}
        <group position={[0, 0.66, 0.23]}>
          <mesh position={[-0.075, 0, 0]} rotation={[0, 0, 0.28]} material={materials.rubyBow}>
            <coneGeometry args={[0.055, 0.11, 8]} />
          </mesh>
          <mesh position={[0.075, 0, 0]} rotation={[0, 0, -0.28]} material={materials.rubyBow}>
            <coneGeometry args={[0.055, 0.11, 8]} />
          </mesh>
          <mesh material={materials.gold}>
            <sphereGeometry args={[0.032, 8, 8]} />
          </mesh>
        </group>

        {/* Articulated Head */}
        <group ref={headRef} position={[0, 0.92, 0]}>
          <mesh material={materials.furCream}>
            <sphereGeometry args={[0.32, 18, 16]} />
          </mesh>

          {/* Rounded Snout */}
          <mesh position={[0, -0.06, 0.27]} scale={[1.15, 0.85, 0.7]} material={materials.furPeach}>
            <sphereGeometry args={[0.11, 12, 10]} />
          </mesh>
          {/* Cute Nose */}
          <mesh position={[0, -0.02, 0.34]} material={materials.blush}>
            <sphereGeometry args={[0.034, 10, 8]} />
          </mesh>

          {/* Big Expressive Eyes + Catchlights */}
          {[-0.115, 0.115].map((ex, idx) => (
            <group key={idx} position={[ex, 0.04, 0.27]}>
              <mesh material={materials.eyeDark}>
                <sphereGeometry args={[0.052, 12, 10]} />
              </mesh>
              <mesh position={[0.016, 0.018, 0.04]} material={materials.eyeCatch}>
                <sphereGeometry args={[0.016, 8, 8]} />
              </mesh>
            </group>
          ))}

          {/* Rosy Cheeks */}
          {[-0.18, 0.18].map((cx, idx) => (
            <mesh
              key={idx}
              position={[cx, -0.04, 0.24]}
              scale={[1.2, 0.75, 0.5]}
              material={materials.blush}
            >
              <sphereGeometry args={[0.045, 10, 8]} />
            </mesh>
          ))}

          {/* Floppy Royal Bunny-Bear Ears */}
          <group ref={leftEarRef} position={[-0.18, 0.27, 0]}>
            <mesh position={[0, 0.16, 0]} material={materials.furCream}>
              <capsuleGeometry args={[0.068, 0.22, 6, 10]} />
            </mesh>
            <mesh position={[0, 0.16, 0.04]} scale={[0.55, 0.75, 0.5]} material={materials.blush}>
              <capsuleGeometry args={[0.055, 0.18, 4, 8]} />
            </mesh>
          </group>
          <group ref={rightEarRef} position={[0.18, 0.27, 0]}>
            <mesh position={[0, 0.16, 0]} material={materials.furCream}>
              <capsuleGeometry args={[0.068, 0.22, 6, 10]} />
            </mesh>
            <mesh position={[0, 0.16, 0.04]} scale={[0.55, 0.75, 0.5]} material={materials.blush}>
              <capsuleGeometry args={[0.055, 0.18, 4, 8]} />
            </mesh>
          </group>

          {/* Miniature Champagne-Gold Royal Crown */}
          <group position={[0, 0.33, 0]}>
            <mesh material={materials.gold}>
              <cylinderGeometry args={[0.095, 0.075, 0.08, 12]} />
            </mesh>
            {[0, 1, 2, 3].map((p) => {
              const ang = (p * Math.PI) / 2;
              return (
                <mesh
                  key={p}
                  position={[Math.cos(ang) * 0.07, 0.055, Math.sin(ang) * 0.07]}
                  material={materials.gold}
                >
                  <coneGeometry args={[0.025, 0.055, 6]} />
                </mesh>
              );
            })}
          </group>
        </group>

        {/* Left & Right Articulated Arms */}
        <group ref={leftArmRef} position={[-0.3, 0.56, 0]}>
          <mesh position={[-0.08, -0.1, 0]} material={materials.furCream}>
            <capsuleGeometry args={[0.072, 0.18, 6, 10]} />
          </mesh>
          <mesh position={[-0.08, -0.22, 0]} material={materials.furPeach}>
            <sphereGeometry args={[0.075, 10, 8]} />
          </mesh>
        </group>
        <group ref={rightArmRef} position={[0.3, 0.56, 0]}>
          <mesh position={[0.08, -0.1, 0]} material={materials.furCream}>
            <capsuleGeometry args={[0.072, 0.18, 6, 10]} />
          </mesh>
          <mesh position={[0.08, -0.22, 0]} material={materials.furPeach}>
            <sphereGeometry args={[0.075, 10, 8]} />
          </mesh>
        </group>

        {/* Left & Right Articulated Legs */}
        <group ref={leftLegRef} position={[-0.14, 0.14, 0]}>
          <mesh position={[0, -0.09, 0.02]} material={materials.furCream}>
            <capsuleGeometry args={[0.085, 0.14, 6, 10]} />
          </mesh>
          <mesh position={[0, -0.18, 0.06]} scale={[1, 0.65, 1.3]} material={materials.furPeach}>
            <sphereGeometry args={[0.088, 10, 8]} />
          </mesh>
        </group>
        <group ref={rightLegRef} position={[0.14, 0.14, 0]}>
          <mesh position={[0, -0.09, 0.02]} material={materials.furCream}>
            <capsuleGeometry args={[0.085, 0.14, 6, 10]} />
          </mesh>
          <mesh position={[0, -0.18, 0.06]} scale={[1, 0.65, 1.3]} material={materials.furPeach}>
            <sphereGeometry args={[0.088, 10, 8]} />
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
            <meshBasicMaterial color="#F4DFA9" />
          </mesh>
        ))}
      </group>
    </group>
  );
});

export default RoyalMascot3D;
