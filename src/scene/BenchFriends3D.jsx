import { memo, useRef } from 'react';
import { useFrame } from '@react-three/fiber';
import { useReducedMotion } from '../hooks/useReducedMotion';

const BOY_SKIN = '#D7A382';
const GIRL_SKIN = '#E3B294';
const HAIR_BOY = '#1E1612';
const HAIR_GIRL = '#2B1B14';

/**
 * Reusable natural seated human legs & shoes resting cleanly on the bench seat
 * and planted on the meadow ground (y = 0 local).
 */
function SeatedLowerBody({ trouserColor, shoeColor, hipSpread = 0.064, legScale = 1 }) {
  return (
    <group scale={[legScale, legScale, legScale]}>
      {/* Seated Pelvis */}
      <mesh position={[0, 0, -0.01]} scale={[1.15, 0.72, 0.92]}>
        <sphereGeometry args={[0.09, 14, 12]} />
        <meshStandardMaterial color={trouserColor} roughness={0.78} />
      </mesh>

      {[-hipSpread, hipSpread].map((hx, idx) => (
        <group key={idx} position={[hx, -0.006, 0.01]}>
          {/* Thigh resting flush on bench seat */}
          <mesh position={[0, 0, 0.11]} rotation={[Math.PI / 2, 0, 0]}>
            <cylinderGeometry args={[0.038, 0.044, 0.22, 12]} />
            <meshStandardMaterial color={trouserColor} roughness={0.78} />
          </mesh>
          {/* Knee */}
          <mesh position={[0, -0.004, 0.22]}>
            <sphereGeometry args={[0.036, 10, 10]} />
            <meshStandardMaterial color={trouserColor} roughness={0.78} />
          </mesh>
          {/* Calf dropping down to ground */}
          <mesh position={[0, -0.205, 0.226]} rotation={[0.04, 0, 0]}>
            <cylinderGeometry args={[0.034, 0.026, 0.39, 12]} />
            <meshStandardMaterial color={trouserColor} roughness={0.78} />
          </mesh>
          {/* Shoe planted on meadow ground */}
          <group position={[0, -0.432, 0.25]}>
            <mesh scale={[0.92, 0.62, 1.52]}>
              <sphereGeometry args={[0.032, 12, 10]} />
              <meshStandardMaterial color={shoeColor} roughness={0.55} />
            </mesh>
          </group>
        </group>
      ))}
    </group>
  );
}

/**
 * Natural sculpted human face with subtle realistic proportions, eyebrows,
 * blinking eyes, nose, ears, and expressive warm smile.
 */
function NaturalHumanFace({ skinColor, lipColor, leftEyeRef, rightEyeRef, mouthRef }) {
  return (
    <group>
      {/* Cranium & Face */}
      <mesh scale={[0.92, 1.06, 0.96]}>
        <sphereGeometry args={[0.075, 20, 18]} />
        <meshStandardMaterial color={skinColor} roughness={0.56} />
      </mesh>
      {/* Subtle Chin / Jaw Contour */}
      <mesh position={[0, -0.042, 0.015]} scale={[0.74, 0.7, 0.78]}>
        <sphereGeometry args={[0.048, 14, 12]} />
        <meshStandardMaterial color={skinColor} roughness={0.56} />
      </mesh>

      {/* Ears */}
      <mesh position={[-0.07, -0.004, -0.005]} scale={[0.45, 0.92, 0.66]}>
        <sphereGeometry args={[0.017, 8, 8]} />
        <meshStandardMaterial color={skinColor} roughness={0.58} />
      </mesh>
      <mesh position={[0.07, -0.004, -0.005]} scale={[0.45, 0.92, 0.66]}>
        <sphereGeometry args={[0.017, 8, 8]} />
        <meshStandardMaterial color={skinColor} roughness={0.58} />
      </mesh>

      {/* Natural Eyes with Sclera, Iris, Catchlight & Blink */}
      {[
        { ref: leftEyeRef, x: -0.025 },
        { ref: rightEyeRef, x: 0.025 },
      ].map(({ ref, x }, idx) => (
        <group key={idx} ref={ref} position={[x, 0.006, 0.066]}>
          <mesh scale={[1.15, 0.74, 0.55]}>
            <sphereGeometry args={[0.0108, 10, 10]} />
            <meshStandardMaterial color="#FAF8F5" roughness={0.3} />
          </mesh>
          <mesh position={[0, 0, 0.0046]} scale={[0.92, 0.92, 0.6]}>
            <sphereGeometry args={[0.0062, 10, 10]} />
            <meshStandardMaterial color="#231712" roughness={0.2} />
          </mesh>
          <mesh position={[0.0021, 0.0021, 0.0074]}>
            <sphereGeometry args={[0.0017, 6, 6]} />
            <meshBasicMaterial color="#FFFFFF" />
          </mesh>
        </group>
      ))}

      {/* Natural Eyebrows */}
      <mesh position={[-0.026, 0.023, 0.065]} rotation={[0, 0, 0.1]} scale={[1.45, 0.34, 0.45]}>
        <sphereGeometry args={[0.0095, 8, 8]} />
        <meshStandardMaterial color={HAIR_BOY} roughness={0.75} />
      </mesh>
      <mesh position={[0.026, 0.023, 0.065]} rotation={[0, 0, -0.1]} scale={[1.45, 0.34, 0.45]}>
        <sphereGeometry args={[0.0095, 8, 8]} />
        <meshStandardMaterial color={HAIR_BOY} roughness={0.75} />
      </mesh>

      {/* Sculpted Nose */}
      <mesh position={[0, -0.005, 0.074]} rotation={[-0.22, 0, 0]} scale={[0.66, 1.2, 0.82]}>
        <sphereGeometry args={[0.0085, 10, 10]} />
        <meshStandardMaterial color={skinColor} roughness={0.54} />
      </mesh>

      {/* Warm Smiling Mouth */}
      <mesh ref={mouthRef} position={[0, -0.03, 0.066]} rotation={[0.15, 0, Math.PI * 1.1]}>
        <torusGeometry args={[0.0135, 0.003, 6, 14, Math.PI * 0.8]} />
        <meshStandardMaterial color={lipColor} roughness={0.48} />
      </mesh>
    </group>
  );
}

/**
 * Two seated young friends (a young boy and a young girl) sharing a peaceful,
 * cheerful conversation side by side on Our Forever Bench.
 */
const BenchFriends3D = memo(function BenchFriends3D() {
  const prefersReducedMotion = useReducedMotion();

  // Young Boy (Left) refs
  const boyTorsoRef = useRef(null);
  const boyHeadRef = useRef(null);
  const boyRightArmRef = useRef(null);
  const boyRightForearmRef = useRef(null);
  const boyLeftArmRef = useRef(null);
  const boyMouthRef = useRef(null);
  const boyLeftEyeRef = useRef(null);
  const boyRightEyeRef = useRef(null);

  // Young Girl (Right) refs
  const girlTorsoRef = useRef(null);
  const girlHeadRef = useRef(null);
  const girlLeftArmRef = useRef(null);
  const girlLeftForearmRef = useRef(null);
  const girlRightArmRef = useRef(null);
  const girlMouthRef = useRef(null);
  const girlLeftEyeRef = useRef(null);
  const girlRightEyeRef = useRef(null);

  useFrame(({ clock }) => {
    if (prefersReducedMotion) return;
    const t = clock.getElapsedTime();

    // 11-second natural turn-taking conversation cycle:
    // 0.0s–5.2s: Boy turns toward girl & talks with gentle hand gestures
    // 5.2s–8.6s: Girl turns slightly & responds with a sweet smile & light gesture
    // 8.6s–11.0s: Shared soft laughter & peaceful look forward
    const cycle = t % 11.0;
    const boySpeaking = cycle < 5.2;
    const girlResponding = cycle >= 5.2 && cycle < 8.6;
    const bothLaughing = cycle >= 8.6;

    const laughWave = bothLaughing
      ? Math.sin(((cycle - 8.6) / 2.4) * Math.PI) * Math.abs(Math.sin(t * 10.5))
      : 0;

    // --- Young Boy (Left) ---
    const boyTurnTarget = boySpeaking ? 0.34 : girlResponding ? 0.28 : 0.16;
    if (boyTorsoRef.current) {
      boyTorsoRef.current.rotation.y = boyTurnTarget + Math.sin(t * 0.7) * 0.03;
      boyTorsoRef.current.rotation.x = -0.07 + Math.sin(t * 1.3) * 0.018 - laughWave * 0.05;
      boyTorsoRef.current.position.y = 0.025 + laughWave * 0.008;
    }
    if (boyHeadRef.current) {
      boyHeadRef.current.rotation.y = (boySpeaking ? 0.22 : 0.16) + Math.sin(t * 1.4) * 0.06;
      boyHeadRef.current.rotation.x =
        0.04 +
        (boySpeaking ? Math.sin(t * 3.1) * 0.05 : Math.sin(t * 1.6) * 0.03) -
        laughWave * 0.1;
      boyHeadRef.current.rotation.z = Math.sin(t * 1.2) * 0.04;
    }
    if (boyRightArmRef.current) {
      const gesture = boySpeaking ? 0.5 + 0.5 * Math.sin(t * 2.2) : 0.08;
      boyRightArmRef.current.rotation.x = -0.52 - gesture * 0.38 - laughWave * 0.1;
      boyRightArmRef.current.rotation.z = 0.16 + gesture * 0.12;
    }
    if (boyRightForearmRef.current) {
      const gesture = boySpeaking ? 0.5 + 0.5 * Math.cos(t * 2.4) : 0.08;
      boyRightForearmRef.current.rotation.x = -0.72 - gesture * 0.3;
      boyRightForearmRef.current.rotation.y = 0.18 + gesture * 0.18;
    }
    if (boyLeftArmRef.current) {
      boyLeftArmRef.current.rotation.x = -0.34 + Math.sin(t * 1.0) * 0.03;
    }
    if (boyMouthRef.current) {
      const speak = boySpeaking
        ? 0.85 + Math.abs(Math.sin(t * 6.8)) * 0.55
        : 0.9 + laughWave * 0.45;
      boyMouthRef.current.scale.set(1, speak, 1);
    }

    // --- Young Girl (Right) ---
    const girlTurnTarget = girlResponding ? -0.34 : boySpeaking ? -0.26 : -0.15;
    if (girlTorsoRef.current) {
      girlTorsoRef.current.rotation.y = girlTurnTarget - Math.sin(t * 0.65) * 0.03;
      girlTorsoRef.current.rotation.x = -0.07 + Math.cos(t * 1.2) * 0.016 - laughWave * 0.045;
      girlTorsoRef.current.position.y = 0.025 + laughWave * 0.008;
    }
    if (girlHeadRef.current) {
      // Attentive nod while boy talks, expressive tilt while responding
      const nodPhase = t % 3.8;
      const nod =
        boySpeaking && nodPhase > 1.8 && nodPhase < 2.8
          ? Math.sin(((nodPhase - 1.8) / 1.0) * Math.PI * 2) * 0.085
          : 0;
      girlHeadRef.current.rotation.y = (girlResponding ? -0.22 : -0.16) + Math.sin(t * 1.1) * 0.05;
      girlHeadRef.current.rotation.x = 0.03 + nod - laughWave * 0.09;
      girlHeadRef.current.rotation.z = -0.04 + Math.sin(t * 1.15) * 0.045;
    }
    if (girlLeftArmRef.current) {
      const respondGesture = girlResponding ? 0.5 + 0.5 * Math.sin(t * 2.4) : 0.05;
      girlLeftArmRef.current.rotation.x = -0.4 - respondGesture * 0.34 - laughWave * 0.08;
      girlLeftArmRef.current.rotation.z = -0.12 - respondGesture * 0.1;
    }
    if (girlLeftForearmRef.current) {
      const respondGesture = girlResponding ? 0.5 + 0.5 * Math.cos(t * 2.6) : 0.05;
      girlLeftForearmRef.current.rotation.x = -0.8 - respondGesture * 0.28;
    }
    if (girlRightArmRef.current) {
      girlRightArmRef.current.rotation.x = -0.36 + Math.cos(t * 1.05) * 0.03;
    }
    if (girlMouthRef.current) {
      const speak = girlResponding
        ? 0.85 + Math.abs(Math.sin(t * 7.0)) * 0.5
        : 0.92 + laughWave * 0.45;
      girlMouthRef.current.scale.set(1, speak, 1);
    }

    // Natural staggered blinking
    const blink1 = t % 3.5;
    const scale1 = blink1 > 3.34 ? Math.max(0.1, Math.abs(Math.cos(((blink1 - 3.34) / 0.16) * Math.PI))) : 1;
    if (boyLeftEyeRef.current) boyLeftEyeRef.current.scale.y = scale1;
    if (boyRightEyeRef.current) boyRightEyeRef.current.scale.y = scale1;

    const blink2 = (t + 1.5) % 4.0;
    const scale2 = blink2 > 3.84 ? Math.max(0.1, Math.abs(Math.cos(((blink2 - 3.84) / 0.16) * Math.PI))) : 1;
    if (girlLeftEyeRef.current) girlLeftEyeRef.current.scale.y = scale2;
    if (girlRightEyeRef.current) girlRightEyeRef.current.scale.y = scale2;
  });

  return (
    <group>
      {/* YOUNG BOY (Left) */}
      <group position={[-0.34, 0.466, -0.02]}>
        <SeatedLowerBody trouserColor="#343D4B" shoeColor="#3D2B20" legScale={0.98} />

        <group ref={boyTorsoRef} position={[0, 0.025, 0]} rotation={[-0.07, 0.28, 0]}>
          {/* Simple Elegant Sage-Blue Collared Shirt */}
          <mesh position={[0, 0.158, 0]} scale={[1.12, 1, 0.7]}>
            <cylinderGeometry args={[0.09, 0.078, 0.295, 16]} />
            <meshStandardMaterial color="#4D6D7A" roughness={0.68} />
          </mesh>
          {/* Collar */}
          <mesh position={[0, 0.298, 0.014]} rotation={[0.25, 0, 0]}>
            <torusGeometry args={[0.042, 0.0095, 8, 16]} />
            <meshStandardMaterial color="#5E7F8C" roughness={0.65} />
          </mesh>

          {/* Left Arm resting on lap */}
          <group ref={boyLeftArmRef} position={[-0.118, 0.282, 0]} rotation={[-0.34, 0, -0.14]}>
            <mesh position={[0, -0.09, 0]}>
              <cylinderGeometry args={[0.026, 0.022, 0.18, 10]} />
              <meshStandardMaterial color="#4D6D7A" roughness={0.68} />
            </mesh>
            <group position={[0, -0.18, 0]} rotation={[-0.78, 0, 0]}>
              <mesh position={[0, -0.08, 0]}>
                <cylinderGeometry args={[0.021, 0.017, 0.16, 10]} />
                <meshStandardMaterial color={BOY_SKIN} roughness={0.58} />
              </mesh>
              <mesh position={[0, -0.168, 0]} scale={[0.85, 1.1, 0.65]}>
                <sphereGeometry args={[0.021, 10, 10]} />
                <meshStandardMaterial color={BOY_SKIN} roughness={0.58} />
              </mesh>
            </group>
          </group>

          {/* Right Arm for gentle conversational gestures */}
          <group ref={boyRightArmRef} position={[0.118, 0.282, 0]} rotation={[-0.65, 0, 0.18]}>
            <mesh position={[0, -0.09, 0]}>
              <cylinderGeometry args={[0.026, 0.022, 0.18, 10]} />
              <meshStandardMaterial color="#4D6D7A" roughness={0.68} />
            </mesh>
            <group ref={boyRightForearmRef} position={[0, -0.18, 0]} rotation={[-0.85, 0.22, 0]}>
              <mesh position={[0, -0.08, 0]}>
                <cylinderGeometry args={[0.021, 0.017, 0.16, 10]} />
                <meshStandardMaterial color={BOY_SKIN} roughness={0.58} />
              </mesh>
              <mesh position={[0, -0.168, 0]} scale={[0.85, 1.1, 0.65]}>
                <sphereGeometry args={[0.021, 10, 10]} />
                <meshStandardMaterial color={BOY_SKIN} roughness={0.58} />
              </mesh>
            </group>
          </group>

          {/* Neck */}
          <mesh position={[0, 0.326, 0]}>
            <cylinderGeometry args={[0.03, 0.034, 0.056, 12]} />
            <meshStandardMaterial color={BOY_SKIN} roughness={0.58} />
          </mesh>

          {/* Boy Head + Short Textured Hair */}
          <group ref={boyHeadRef} position={[0, 0.418, 0.008]} rotation={[0.04, 0.18, 0]}>
            <NaturalHumanFace
              skinColor={BOY_SKIN}
              lipColor="#B86B5E"
              leftEyeRef={boyLeftEyeRef}
              rightEyeRef={boyRightEyeRef}
              mouthRef={boyMouthRef}
            />
            <mesh position={[0, 0.015, -0.014]} scale={[0.98, 1.05, 1.02]}>
              <sphereGeometry args={[0.077, 16, 16, 0, Math.PI * 2, 0, Math.PI * 0.65]} />
              <meshStandardMaterial color={HAIR_BOY} roughness={0.82} />
            </mesh>
            <mesh position={[0, -0.004, -0.026]} scale={[0.94, 0.92, 0.85]}>
              <sphereGeometry args={[0.071, 14, 14]} />
              <meshStandardMaterial color={HAIR_BOY} roughness={0.82} />
            </mesh>
            <mesh position={[0.012, 0.054, 0.03]} rotation={[0.3, 0.2, -0.15]} scale={[1.4, 0.62, 0.88]}>
              <sphereGeometry args={[0.04, 12, 10]} />
              <meshStandardMaterial color={HAIR_BOY} roughness={0.82} />
            </mesh>
          </group>
        </group>
      </group>

      {/* YOUNG GIRL (Right) */}
      <group position={[0.34, 0.462, -0.02]}>
        <SeatedLowerBody trouserColor="#2E3648" shoeColor="#5E4337" hipSpread={0.058} legScale={0.95} />

        <group ref={girlTorsoRef} position={[0, 0.025, 0]} rotation={[-0.07, -0.26, 0]}>
          {/* Cream-Ivory Top + Soft Dusty-Rose Cardigan */}
          <mesh position={[0, 0.152, 0]} scale={[1.04, 1, 0.66]}>
            <cylinderGeometry args={[0.08, 0.072, 0.285, 16]} />
            <meshStandardMaterial color="#FAF3E8" roughness={0.6} />
          </mesh>
          <mesh position={[-0.04, 0.148, -0.005]} scale={[0.66, 1, 0.7]}>
            <cylinderGeometry args={[0.072, 0.068, 0.285, 12]} />
            <meshStandardMaterial color="#C98A82" roughness={0.7} />
          </mesh>
          <mesh position={[0.04, 0.148, -0.005]} scale={[0.66, 1, 0.7]}>
            <cylinderGeometry args={[0.072, 0.068, 0.285, 12]} />
            <meshStandardMaterial color="#C98A82" roughness={0.7} />
          </mesh>

          {/* Left Arm (responds gently when speaking) */}
          <group ref={girlLeftArmRef} position={[-0.105, 0.272, 0]} rotation={[-0.4, 0, -0.12]}>
            <mesh position={[0, -0.086, 0]}>
              <cylinderGeometry args={[0.023, 0.019, 0.172, 10]} />
              <meshStandardMaterial color="#C98A82" roughness={0.7} />
            </mesh>
            <group ref={girlLeftForearmRef} position={[0, -0.172, 0]} rotation={[-0.8, -0.16, 0]}>
              <mesh position={[0, -0.076, 0]}>
                <cylinderGeometry args={[0.019, 0.015, 0.152, 10]} />
                <meshStandardMaterial color={GIRL_SKIN} roughness={0.58} />
              </mesh>
              <mesh position={[0, -0.16, 0]} scale={[0.85, 1.1, 0.65]}>
                <sphereGeometry args={[0.019, 10, 10]} />
                <meshStandardMaterial color={GIRL_SKIN} roughness={0.58} />
              </mesh>
            </group>
          </group>

          {/* Right Arm resting comfortably */}
          <group ref={girlRightArmRef} position={[0.105, 0.272, 0]} rotation={[-0.36, 0, 0.14]}>
            <mesh position={[0, -0.086, 0]}>
              <cylinderGeometry args={[0.023, 0.019, 0.172, 10]} />
              <meshStandardMaterial color="#C98A82" roughness={0.7} />
            </mesh>
            <group position={[0, -0.172, 0]} rotation={[-0.78, 0.12, 0]}>
              <mesh position={[0, -0.076, 0]}>
                <cylinderGeometry args={[0.019, 0.015, 0.152, 10]} />
                <meshStandardMaterial color={GIRL_SKIN} roughness={0.58} />
              </mesh>
              <mesh position={[0, -0.16, 0]} scale={[0.85, 1.1, 0.65]}>
                <sphereGeometry args={[0.019, 10, 10]} />
                <meshStandardMaterial color={GIRL_SKIN} roughness={0.58} />
              </mesh>
            </group>
          </group>

          {/* Neck */}
          <mesh position={[0, 0.318, 0]}>
            <cylinderGeometry args={[0.027, 0.031, 0.052, 12]} />
            <meshStandardMaterial color={GIRL_SKIN} roughness={0.58} />
          </mesh>

          {/* Girl Head + Shoulder-Length Flowing Hair & Subtle Hair Clip */}
          <group ref={girlHeadRef} position={[0, 0.405, 0.008]} rotation={[0.03, -0.16, -0.04]}>
            <NaturalHumanFace
              skinColor={GIRL_SKIN}
              lipColor="#C9726A"
              leftEyeRef={girlLeftEyeRef}
              rightEyeRef={girlRightEyeRef}
              mouthRef={girlMouthRef}
            />
            {/* Hair Cap */}
            <mesh position={[0, 0.014, -0.012]} scale={[1.02, 1.06, 1.04]}>
              <sphereGeometry args={[0.078, 16, 16, 0, Math.PI * 2, 0, Math.PI * 0.68]} />
              <meshStandardMaterial color={HAIR_GIRL} roughness={0.78} />
            </mesh>
            {/* Soft Parted Bangs */}
            <mesh position={[-0.025, 0.046, 0.036]} rotation={[0.25, -0.3, 0.4]} scale={[1.25, 0.7, 0.75]}>
              <sphereGeometry args={[0.03, 10, 10]} />
              <meshStandardMaterial color={HAIR_GIRL} roughness={0.78} />
            </mesh>
            <mesh position={[0.025, 0.046, 0.036]} rotation={[0.25, 0.3, -0.4]} scale={[1.25, 0.7, 0.75]}>
              <sphereGeometry args={[0.03, 10, 10]} />
              <meshStandardMaterial color={HAIR_GIRL} roughness={0.78} />
            </mesh>
            {/* Flowing Shoulder-Length Back & Side Hair */}
            <mesh position={[0, -0.062, -0.046]} rotation={[0.14, 0, 0]} scale={[1.18, 1.45, 0.62]}>
              <sphereGeometry args={[0.07, 14, 14]} />
              <meshStandardMaterial color={HAIR_GIRL} roughness={0.78} />
            </mesh>
            <mesh position={[-0.06, -0.05, -0.008]} rotation={[0.08, 0, 0.12]} scale={[0.45, 1.35, 0.65]}>
              <sphereGeometry args={[0.046, 10, 10]} />
              <meshStandardMaterial color={HAIR_GIRL} roughness={0.78} />
            </mesh>
            <mesh position={[0.06, -0.05, -0.008]} rotation={[0.08, 0, -0.12]} scale={[0.45, 1.35, 0.65]}>
              <sphereGeometry args={[0.046, 10, 10]} />
              <meshStandardMaterial color={HAIR_GIRL} roughness={0.78} />
            </mesh>
            {/* Subtle Gold Hair Clip Accent */}
            <mesh position={[-0.048, 0.04, 0.024]} rotation={[0.2, -0.4, 0.3]} scale={[1.6, 0.45, 0.5]}>
              <sphereGeometry args={[0.008, 8, 8]} />
              <meshStandardMaterial color="#D8B56D" metalness={0.8} roughness={0.22} />
            </mesh>
          </group>
        </group>
      </group>
    </group>
  );
});

export default BenchFriends3D;
