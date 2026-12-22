import { memo, useRef } from 'react';
import { useFrame } from '@react-three/fiber';
import { useReducedMotion } from '../hooks/useReducedMotion';

const TALKER_SKIN = '#D7A382';
const LISTENER_SKIN = '#E0AE8E';
const HAIR_DARK = '#1E1612';
const HAIR_CHESTNUT = '#2C1D15';

/**
 * Reusable natural seated human legs & shoes resting cleanly on the bench seat
 * and planted on the meadow ground (y = 0 local).
 */
function SeatedLowerBody({ trouserColor, shoeColor, hipSpread = 0.068 }) {
  return (
    <group>
      {/* Seated Pelvis */}
      <mesh position={[0, 0, -0.01]} scale={[1.18, 0.72, 0.92]}>
        <sphereGeometry args={[0.095, 14, 12]} />
        <meshStandardMaterial color={trouserColor} roughness={0.78} />
      </mesh>

      {[-hipSpread, hipSpread].map((hx, idx) => (
        <group key={idx} position={[hx, -0.006, 0.01]}>
          {/* Thigh resting flush on bench seat */}
          <mesh position={[0, 0, 0.115]} rotation={[Math.PI / 2, 0, 0]}>
            <cylinderGeometry args={[0.04, 0.046, 0.23, 12]} />
            <meshStandardMaterial color={trouserColor} roughness={0.78} />
          </mesh>
          {/* Knee */}
          <mesh position={[0, -0.004, 0.228]}>
            <sphereGeometry args={[0.038, 10, 10]} />
            <meshStandardMaterial color={trouserColor} roughness={0.78} />
          </mesh>
          {/* Calf dropping down to ground */}
          <mesh position={[0, -0.21, 0.235]} rotation={[0.04, 0, 0]}>
            <cylinderGeometry args={[0.036, 0.028, 0.4, 12]} />
            <meshStandardMaterial color={trouserColor} roughness={0.78} />
          </mesh>
          {/* Shoe planted on meadow ground (y ≈ -0.442 relative to pelvis -> world ground) */}
          <group position={[0, -0.442, 0.26]}>
            <mesh scale={[0.92, 0.62, 1.55]}>
              <sphereGeometry args={[0.034, 12, 10]} />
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
 * blinking eyes, nose, ears, and warm smile.
 */
function NaturalHumanFace({ skinColor, lipColor, leftEyeRef, rightEyeRef, mouthRef }) {
  return (
    <group>
      {/* Cranium & Face */}
      <mesh scale={[0.92, 1.08, 0.96]}>
        <sphereGeometry args={[0.078, 20, 18]} />
        <meshStandardMaterial color={skinColor} roughness={0.58} />
      </mesh>
      {/* Subtle Chin / Jaw Contour */}
      <mesh position={[0, -0.044, 0.016]} scale={[0.76, 0.72, 0.8]}>
        <sphereGeometry args={[0.052, 14, 12]} />
        <meshStandardMaterial color={skinColor} roughness={0.58} />
      </mesh>

      {/* Ears */}
      <mesh position={[-0.072, -0.005, -0.005]} scale={[0.45, 0.95, 0.68]}>
        <sphereGeometry args={[0.018, 8, 8]} />
        <meshStandardMaterial color={skinColor} roughness={0.6} />
      </mesh>
      <mesh position={[0.072, -0.005, -0.005]} scale={[0.45, 0.95, 0.68]}>
        <sphereGeometry args={[0.018, 8, 8]} />
        <meshStandardMaterial color={skinColor} roughness={0.6} />
      </mesh>

      {/* Natural Eyes with Sclera, Iris, Catchlight & Blink */}
      {[
        { ref: leftEyeRef, x: -0.026 },
        { ref: rightEyeRef, x: 0.026 },
      ].map(({ ref, x }, idx) => (
        <group key={idx} ref={ref} position={[x, 0.006, 0.068]}>
          <mesh scale={[1.15, 0.72, 0.55]}>
            <sphereGeometry args={[0.011, 10, 10]} />
            <meshStandardMaterial color="#FAF8F5" roughness={0.3} />
          </mesh>
          <mesh position={[0, 0, 0.0048]} scale={[0.92, 0.92, 0.6]}>
            <sphereGeometry args={[0.0062, 10, 10]} />
            <meshStandardMaterial color="#231712" roughness={0.2} />
          </mesh>
          <mesh position={[0.0022, 0.0022, 0.0076]}>
            <sphereGeometry args={[0.0018, 6, 6]} />
            <meshBasicMaterial color="#FFFFFF" />
          </mesh>
        </group>
      ))}

      {/* Natural Eyebrows */}
      <mesh position={[-0.027, 0.024, 0.067]} rotation={[0, 0, 0.1]} scale={[1.5, 0.35, 0.45]}>
        <sphereGeometry args={[0.01, 8, 8]} />
        <meshStandardMaterial color={HAIR_DARK} roughness={0.75} />
      </mesh>
      <mesh position={[0.027, 0.024, 0.067]} rotation={[0, 0, -0.1]} scale={[1.5, 0.35, 0.45]}>
        <sphereGeometry args={[0.01, 8, 8]} />
        <meshStandardMaterial color={HAIR_DARK} roughness={0.75} />
      </mesh>

      {/* Sculpted Nose */}
      <mesh position={[0, -0.005, 0.076]} rotation={[-0.22, 0, 0]} scale={[0.68, 1.25, 0.85]}>
        <sphereGeometry args={[0.009, 10, 10]} />
        <meshStandardMaterial color={skinColor} roughness={0.55} />
      </mesh>

      {/* Warm Smiling Mouth */}
      <mesh ref={mouthRef} position={[0, -0.032, 0.068]} rotation={[0.15, 0, Math.PI * 1.1]}>
        <torusGeometry args={[0.014, 0.0032, 6, 14, Math.PI * 0.8]} />
        <meshStandardMaterial color={lipColor} roughness={0.5} />
      </mesh>
    </group>
  );
}

/**
 * Two seated 3D human friends sharing a peaceful, warm conversation on
 * Our Forever Bench. Placed in the bench's local coordinate space.
 */
const BenchFriends3D = memo(function BenchFriends3D() {
  const prefersReducedMotion = useReducedMotion();

  // Left character (Talker) refs
  const talkerTorsoRef = useRef(null);
  const talkerHeadRef = useRef(null);
  const talkerRightArmRef = useRef(null);
  const talkerRightForearmRef = useRef(null);
  const talkerLeftArmRef = useRef(null);
  const talkerMouthRef = useRef(null);
  const talkerLeftEyeRef = useRef(null);
  const talkerRightEyeRef = useRef(null);

  // Right character (Listener) refs
  const listenerTorsoRef = useRef(null);
  const listenerHeadRef = useRef(null);
  const listenerLeftArmRef = useRef(null);
  const listenerRightArmRef = useRef(null);
  const listenerLeftEyeRef = useRef(null);
  const listenerRightEyeRef = useRef(null);

  useFrame(({ clock }) => {
    if (prefersReducedMotion) return;
    const t = clock.getElapsedTime();

    // Soft shared laughter cycle every ~8.5 seconds (~1.6s chuckle)
    const laughCycle = t % 8.5;
    const isLaughing = laughCycle > 6.6 && laughCycle < 8.2;
    const laughWave = isLaughing
      ? Math.sin(((laughCycle - 6.6) / 1.6) * Math.PI) * Math.abs(Math.sin(t * 11))
      : 0;

    // --- Talker (Left Friend) ---
    if (talkerTorsoRef.current) {
      talkerTorsoRef.current.rotation.y = 0.28 + Math.sin(t * 0.7) * 0.04;
      talkerTorsoRef.current.rotation.x = -0.07 + Math.sin(t * 1.4) * 0.02 - laughWave * 0.05;
      talkerTorsoRef.current.position.y = 0.025 + laughWave * 0.008;
    }
    if (talkerHeadRef.current) {
      talkerHeadRef.current.rotation.y = 0.16 + Math.sin(t * 1.6) * 0.07;
      talkerHeadRef.current.rotation.x =
        0.04 + Math.sin(t * 2.8) * 0.05 - laughWave * 0.1;
      talkerHeadRef.current.rotation.z = Math.sin(t * 1.3) * 0.05;
    }
    // Natural conversational hand gesture
    if (talkerRightArmRef.current) {
      const talkBurst = Math.max(0, Math.sin(t * 0.9));
      talkerRightArmRef.current.rotation.x = -0.58 - talkBurst * 0.34 - laughWave * 0.12;
      talkerRightArmRef.current.rotation.z = 0.18 + Math.sin(t * 2.2) * 0.08 * talkBurst;
    }
    if (talkerRightForearmRef.current) {
      const talkBurst = Math.max(0, Math.sin(t * 0.9));
      talkerRightForearmRef.current.rotation.x = -0.75 - talkBurst * 0.28;
      talkerRightForearmRef.current.rotation.y = 0.22 + Math.cos(t * 2.5) * 0.12 * talkBurst;
    }
    if (talkerLeftArmRef.current) {
      talkerLeftArmRef.current.rotation.x = -0.34 + Math.sin(t * 1.1) * 0.04;
    }
    // Subtle talking mouth motion
    if (talkerMouthRef.current) {
      const speak = 0.85 + Math.abs(Math.sin(t * 6.5)) * 0.45 + laughWave * 0.45;
      talkerMouthRef.current.scale.set(1, speak, 1);
    }

    // --- Listener (Right Friend) ---
    if (listenerTorsoRef.current) {
      listenerTorsoRef.current.rotation.y = -0.25 - Math.sin(t * 0.65) * 0.035;
      listenerTorsoRef.current.rotation.x = -0.07 + Math.cos(t * 1.2) * 0.018 - laughWave * 0.045;
      listenerTorsoRef.current.position.y = 0.025 + laughWave * 0.008;
    }
    if (listenerHeadRef.current) {
      // Gentle attentive listening + periodic warm nod
      const nodPhase = t % 4.2;
      const nod = nodPhase > 2.4 && nodPhase < 3.4 ? Math.sin(((nodPhase - 2.4) / 1.0) * Math.PI * 2) * 0.09 : 0;
      listenerHeadRef.current.rotation.y = -0.15 + Math.sin(t * 0.9) * 0.05;
      listenerHeadRef.current.rotation.x = 0.03 + nod - laughWave * 0.09;
      listenerHeadRef.current.rotation.z = -0.04 + Math.sin(t * 1.05) * 0.04;
    }
    if (listenerLeftArmRef.current) {
      listenerLeftArmRef.current.rotation.x = -0.4 + Math.sin(t * 1.2) * 0.035 - laughWave * 0.08;
    }
    if (listenerRightArmRef.current) {
      listenerRightArmRef.current.rotation.x = -0.36 + Math.cos(t * 1.1) * 0.03;
    }

    // Natural staggered blinking
    const blink1 = t % 3.6;
    const scale1 = blink1 > 3.44 ? Math.max(0.1, Math.abs(Math.cos(((blink1 - 3.44) / 0.16) * Math.PI))) : 1;
    if (talkerLeftEyeRef.current) talkerLeftEyeRef.current.scale.y = scale1;
    if (talkerRightEyeRef.current) talkerRightEyeRef.current.scale.y = scale1;

    const blink2 = (t + 1.4) % 4.1;
    const scale2 = blink2 > 3.94 ? Math.max(0.1, Math.abs(Math.cos(((blink2 - 3.94) / 0.16) * Math.PI))) : 1;
    if (listenerLeftEyeRef.current) listenerLeftEyeRef.current.scale.y = scale2;
    if (listenerRightEyeRef.current) listenerRightEyeRef.current.scale.y = scale2;
  });

  return (
    <group>
      {/* LEFT FRIEND — Gently turned toward right friend, speaking & gesturing */}
      <group position={[-0.34, 0.47, -0.02]}>
        <SeatedLowerBody trouserColor="#353B45" shoeColor="#3C291E" />

        <group ref={talkerTorsoRef} position={[0, 0.025, 0]} rotation={[-0.07, 0.28, 0]}>
          {/* Torso in Sage-Olive Casual Shirt */}
          <mesh position={[0, 0.165, 0]} scale={[1.15, 1, 0.72]}>
            <cylinderGeometry args={[0.095, 0.082, 0.31, 16]} />
            <meshStandardMaterial color="#4C6B5B" roughness={0.68} />
          </mesh>
          {/* Soft Collar Detail */}
          <mesh position={[0, 0.312, 0.015]} rotation={[0.25, 0, 0]}>
            <torusGeometry args={[0.044, 0.01, 8, 16]} />
            <meshStandardMaterial color="#597A69" roughness={0.65} />
          </mesh>

          {/* Left Arm resting comfortably on lap */}
          <group ref={talkerLeftArmRef} position={[-0.125, 0.295, 0]} rotation={[-0.34, 0, -0.14]}>
            <mesh position={[0, -0.095, 0]}>
              <cylinderGeometry args={[0.028, 0.024, 0.19, 10]} />
              <meshStandardMaterial color="#4C6B5B" roughness={0.68} />
            </mesh>
            <group position={[0, -0.19, 0]} rotation={[-0.78, 0, 0]}>
              <mesh position={[0, -0.085, 0]}>
                <cylinderGeometry args={[0.023, 0.018, 0.17, 10]} />
                <meshStandardMaterial color={TALKER_SKIN} roughness={0.6} />
              </mesh>
              <mesh position={[0, -0.178, 0]} scale={[0.85, 1.1, 0.65]}>
                <sphereGeometry args={[0.022, 10, 10]} />
                <meshStandardMaterial color={TALKER_SKIN} roughness={0.6} />
              </mesh>
            </group>
          </group>

          {/* Right Arm with gentle conversational gestures */}
          <group ref={talkerRightArmRef} position={[0.125, 0.295, 0]} rotation={[-0.65, 0, 0.18]}>
            <mesh position={[0, -0.095, 0]}>
              <cylinderGeometry args={[0.028, 0.024, 0.19, 10]} />
              <meshStandardMaterial color="#4C6B5B" roughness={0.68} />
            </mesh>
            <group ref={talkerRightForearmRef} position={[0, -0.19, 0]} rotation={[-0.85, 0.22, 0]}>
              <mesh position={[0, -0.085, 0]}>
                <cylinderGeometry args={[0.023, 0.018, 0.17, 10]} />
                <meshStandardMaterial color={TALKER_SKIN} roughness={0.6} />
              </mesh>
              <mesh position={[0, -0.178, 0]} scale={[0.85, 1.1, 0.65]}>
                <sphereGeometry args={[0.022, 10, 10]} />
                <meshStandardMaterial color={TALKER_SKIN} roughness={0.6} />
              </mesh>
            </group>
          </group>

          {/* Neck */}
          <mesh position={[0, 0.34, 0]}>
            <cylinderGeometry args={[0.032, 0.036, 0.06, 12]} />
            <meshStandardMaterial color={TALKER_SKIN} roughness={0.6} />
          </mesh>

          {/* Head + Hair */}
          <group ref={talkerHeadRef} position={[0, 0.435, 0.008]} rotation={[0.04, 0.16, 0]}>
            <NaturalHumanFace
              skinColor={TALKER_SKIN}
              lipColor="#B86B5E"
              leftEyeRef={talkerLeftEyeRef}
              rightEyeRef={talkerRightEyeRef}
              mouthRef={talkerMouthRef}
            />
            {/* Full Short Natural Male Hairstyle */}
            <mesh position={[0, 0.016, -0.014]} scale={[0.98, 1.06, 1.02]}>
              <sphereGeometry args={[0.08, 16, 16, 0, Math.PI * 2, 0, Math.PI * 0.65]} />
              <meshStandardMaterial color={HAIR_DARK} roughness={0.82} />
            </mesh>
            <mesh position={[0, -0.004, -0.028]} scale={[0.94, 0.92, 0.85]}>
              <sphereGeometry args={[0.074, 14, 14]} />
              <meshStandardMaterial color={HAIR_DARK} roughness={0.82} />
            </mesh>
            <mesh position={[0.014, 0.056, 0.032]} rotation={[0.3, 0.2, -0.15]} scale={[1.45, 0.65, 0.9]}>
              <sphereGeometry args={[0.042, 12, 10]} />
              <meshStandardMaterial color={HAIR_DARK} roughness={0.82} />
            </mesh>
          </group>
        </group>
      </group>

      {/* RIGHT FRIEND — Listening warmly, smiling & nodding */}
      <group position={[0.34, 0.47, -0.02]}>
        <SeatedLowerBody trouserColor="#2C3546" shoeColor="#594035" hipSpread={0.062} />

        <group ref={listenerTorsoRef} position={[0, 0.025, 0]} rotation={[-0.07, -0.25, 0]}>
          {/* Cream-Ivory Blouse + Soft Terracotta Cardigan */}
          <mesh position={[0, 0.16, 0]} scale={[1.06, 1, 0.68]}>
            <cylinderGeometry args={[0.084, 0.076, 0.3, 16]} />
            <meshStandardMaterial color="#F7F1E5" roughness={0.62} />
          </mesh>
          {/* Open Cardigan Sides */}
          <mesh position={[-0.042, 0.155, -0.005]} scale={[0.68, 1, 0.72]}>
            <cylinderGeometry args={[0.075, 0.072, 0.3, 12]} />
            <meshStandardMaterial color="#C88A74" roughness={0.72} />
          </mesh>
          <mesh position={[0.042, 0.155, -0.005]} scale={[0.68, 1, 0.72]}>
            <cylinderGeometry args={[0.075, 0.072, 0.3, 12]} />
            <meshStandardMaterial color="#C88A74" roughness={0.72} />
          </mesh>

          {/* Left Arm resting on lap */}
          <group ref={listenerLeftArmRef} position={[-0.11, 0.285, 0]} rotation={[-0.4, 0, -0.14]}>
            <mesh position={[0, -0.09, 0]}>
              <cylinderGeometry args={[0.025, 0.021, 0.18, 10]} />
              <meshStandardMaterial color="#C88A74" roughness={0.72} />
            </mesh>
            <group position={[0, -0.18, 0]} rotation={[-0.82, -0.18, 0]}>
              <mesh position={[0, -0.08, 0]}>
                <cylinderGeometry args={[0.02, 0.016, 0.16, 10]} />
                <meshStandardMaterial color={LISTENER_SKIN} roughness={0.6} />
              </mesh>
              <mesh position={[0, -0.168, 0]} scale={[0.85, 1.1, 0.65]}>
                <sphereGeometry args={[0.02, 10, 10]} />
                <meshStandardMaterial color={LISTENER_SKIN} roughness={0.6} />
              </mesh>
            </group>
          </group>

          {/* Right Arm resting on lap / bench side */}
          <group ref={listenerRightArmRef} position={[0.11, 0.285, 0]} rotation={[-0.36, 0, 0.14]}>
            <mesh position={[0, -0.09, 0]}>
              <cylinderGeometry args={[0.025, 0.021, 0.18, 10]} />
              <meshStandardMaterial color="#C88A74" roughness={0.72} />
            </mesh>
            <group position={[0, -0.18, 0]} rotation={[-0.78, 0.12, 0]}>
              <mesh position={[0, -0.08, 0]}>
                <cylinderGeometry args={[0.02, 0.016, 0.16, 10]} />
                <meshStandardMaterial color={LISTENER_SKIN} roughness={0.6} />
              </mesh>
              <mesh position={[0, -0.168, 0]} scale={[0.85, 1.1, 0.65]}>
                <sphereGeometry args={[0.02, 10, 10]} />
                <meshStandardMaterial color={LISTENER_SKIN} roughness={0.6} />
              </mesh>
            </group>
          </group>

          {/* Neck */}
          <mesh position={[0, 0.332, 0]}>
            <cylinderGeometry args={[0.029, 0.033, 0.056, 12]} />
            <meshStandardMaterial color={LISTENER_SKIN} roughness={0.6} />
          </mesh>

          {/* Head + Shoulder-Length Natural Hair */}
          <group ref={listenerHeadRef} position={[0, 0.422, 0.008]} rotation={[0.03, -0.15, -0.04]}>
            <NaturalHumanFace
              skinColor={LISTENER_SKIN}
              lipColor="#C7746C"
              leftEyeRef={listenerLeftEyeRef}
              rightEyeRef={listenerRightEyeRef}
            />
            {/* Top & Side Hair Cap */}
            <mesh position={[0, 0.014, -0.012]} scale={[1.02, 1.06, 1.04]}>
              <sphereGeometry args={[0.081, 16, 16, 0, Math.PI * 2, 0, Math.PI * 0.68]} />
              <meshStandardMaterial color={HAIR_CHESTNUT} roughness={0.78} />
            </mesh>
            {/* Soft Parted Bangs */}
            <mesh position={[-0.026, 0.048, 0.038]} rotation={[0.25, -0.3, 0.4]} scale={[1.25, 0.7, 0.75]}>
              <sphereGeometry args={[0.032, 10, 10]} />
              <meshStandardMaterial color={HAIR_CHESTNUT} roughness={0.78} />
            </mesh>
            <mesh position={[0.026, 0.048, 0.038]} rotation={[0.25, 0.3, -0.4]} scale={[1.25, 0.7, 0.75]}>
              <sphereGeometry args={[0.032, 10, 10]} />
              <meshStandardMaterial color={HAIR_CHESTNUT} roughness={0.78} />
            </mesh>
            {/* Flowing Shoulder-Length Back & Side Hair */}
            <mesh position={[0, -0.065, -0.048]} rotation={[0.14, 0, 0]} scale={[1.18, 1.45, 0.62]}>
              <sphereGeometry args={[0.072, 14, 14]} />
              <meshStandardMaterial color={HAIR_CHESTNUT} roughness={0.78} />
            </mesh>
            <mesh position={[-0.062, -0.052, -0.008]} rotation={[0.08, 0, 0.12]} scale={[0.45, 1.35, 0.65]}>
              <sphereGeometry args={[0.048, 10, 10]} />
              <meshStandardMaterial color={HAIR_CHESTNUT} roughness={0.78} />
            </mesh>
            <mesh position={[0.062, -0.052, -0.008]} rotation={[0.08, 0, -0.12]} scale={[0.45, 1.35, 0.65]}>
              <sphereGeometry args={[0.048, 10, 10]} />
              <meshStandardMaterial color={HAIR_CHESTNUT} roughness={0.78} />
            </mesh>
          </group>
        </group>
      </group>
    </group>
  );
});

export default BenchFriends3D;
