import { memo, useRef } from 'react';
import { useFrame } from '@react-three/fiber';
import { THEME } from '../../config/theme';
import { useReducedMotion } from '../../hooks/useReducedMotion';

const SKIN_COLOR = '#FAD9C4';
const CHEEK_COLOR = '#F29A9A';
const HAIR_COLOR = '#3A2318';
const NAVY_DRESS = '#13244B';
const NAVY_TULLE = '#1C3264';
const NAVY_SHOE = '#101E3F';
const LIP_COLOR = '#E06C75';
const EYE_COLOR = '#24150E';

/**
 * Adorable 3D dancing little-girl cake topper in a deep royal navy-blue &
 * champagne-gold satin party dress, balancing gracefully on one leg atop the cake.
 */
const CakeTopperDoll3D = memo(function CakeTopperDoll3D({ position = [0.28, 1.12, -0.02], scale = 1 }) {
  const rootRef = useRef();
  const upperBodyRef = useRef();
  const headRef = useRef();
  const skirtRef = useRef();
  const leftArmRef = useRef();
  const leftForearmRef = useRef();
  const rightArmRef = useRef();
  const rightForearmRef = useRef();
  const liftedLegRef = useRef();
  const liftedCalfRef = useRef();
  const leftEyeRef = useRef();
  const rightEyeRef = useRef();
  const prefersReducedMotion = useReducedMotion();

  useFrame(({ clock }) => {
    if (!rootRef.current) return;
    if (prefersReducedMotion) {
      rootRef.current.rotation.y = -0.25;
      return;
    }

    const t = clock.getElapsedTime();

    // Slow, graceful continuous turn with subtle swaying
    rootRef.current.rotation.y = t * 0.55 + Math.sin(t * 1.1) * 0.14;
    rootRef.current.rotation.z = Math.sin(t * 1.5) * 0.04;
    rootRef.current.rotation.x = Math.cos(t * 1.2) * 0.03;

    // Gentle upper-body sway and breathing bounce (keeps supporting foot grounded at y=0)
    if (upperBodyRef.current) {
      upperBodyRef.current.rotation.z = Math.sin(t * 1.8) * 0.06;
      upperBodyRef.current.rotation.x = 0.05 + Math.sin(t * 2.2) * 0.035;
      upperBodyRef.current.position.y = Math.sin(t * 3.0) * 0.0025;
    }

    // Charming head tilt
    if (headRef.current) {
      headRef.current.rotation.z = Math.sin(t * 1.6 + 0.5) * 0.08;
      headRef.current.rotation.y = Math.sin(t * 1.1) * 0.1;
      headRef.current.rotation.x = -0.04 + Math.sin(t * 2.0) * 0.03;
    }

    // Subtle dress skirt float
    if (skirtRef.current) {
      skirtRef.current.rotation.z = Math.sin(t * 1.8 - 0.3) * 0.05;
      skirtRef.current.rotation.x = Math.cos(t * 1.5) * 0.03;
    }

    // Graceful spread arms with gentle undulating hand/arm motion
    if (leftArmRef.current) {
      leftArmRef.current.rotation.z = -1.08 + Math.sin(t * 2.1) * 0.14;
      leftArmRef.current.rotation.x = -0.18 + Math.cos(t * 1.7) * 0.1;
    }
    if (leftForearmRef.current) {
      leftForearmRef.current.rotation.z = -0.32 + Math.sin(t * 2.4 + 0.6) * 0.14;
    }

    if (rightArmRef.current) {
      rightArmRef.current.rotation.z = 1.08 - Math.sin(t * 2.1 + 0.4) * 0.14;
      rightArmRef.current.rotation.x = -0.18 + Math.sin(t * 1.7 + 0.3) * 0.1;
    }
    if (rightForearmRef.current) {
      rightForearmRef.current.rotation.z = 0.32 - Math.sin(t * 2.4 + 1.0) * 0.14;
    }

    // Lifted back leg gentle arabesque poise
    if (liftedLegRef.current) {
      liftedLegRef.current.rotation.x = 0.82 + Math.sin(t * 1.9) * 0.09;
      liftedLegRef.current.rotation.z = 0.1 + Math.cos(t * 1.4) * 0.04;
    }
    if (liftedCalfRef.current) {
      liftedCalfRef.current.rotation.x = 0.42 + Math.sin(t * 2.1 + 0.5) * 0.08;
    }

    // Natural periodic blinking (~every 3.4s)
    const blinkCycle = t % 3.4;
    const blinkScale =
      blinkCycle > 3.24 ? Math.max(0.12, Math.abs(Math.cos(((blinkCycle - 3.24) / 0.16) * Math.PI))) : 1;
    if (leftEyeRef.current) leftEyeRef.current.scale.y = blinkScale;
    if (rightEyeRef.current) rightEyeRef.current.scale.y = blinkScale;
  });

  return (
    <group position={position} scale={scale}>
      {/* Delicate champagne-gold frosting pearl ring grounding the topper */}
      <mesh position={[0, 0.002, 0]} rotation={[Math.PI / 2, 0, 0]}>
        <torusGeometry args={[0.036, 0.0035, 6, 18]} />
        <meshStandardMaterial color={THEME.colors.champagneGold} metalness={0.78} roughness={0.24} />
      </mesh>

      <group ref={rootRef}>
        {/* Supporting Left Leg — grounded directly at y = 0 */}
        <group position={[-0.006, 0, 0]}>
          {/* Tiny Royal Navy & Champagne-Gold Ballet Shoe */}
          <mesh position={[0, 0.007, 0.006]} scale={[0.9, 0.72, 1.38]}>
            <sphereGeometry args={[0.011, 10, 10]} />
            <meshStandardMaterial color={NAVY_SHOE} metalness={0.16} roughness={0.32} />
          </mesh>
          {/* Gold Shoe Strap */}
          <mesh position={[0, 0.013, 0.002]} rotation={[0.2, 0, 0]}>
            <torusGeometry args={[0.0085, 0.0018, 6, 12]} />
            <meshStandardMaterial color={THEME.colors.champagneGold} metalness={0.82} roughness={0.2} />
          </mesh>
          {/* Calf & Thigh */}
          <mesh position={[0, 0.054, 0]}>
            <cylinderGeometry args={[0.0095, 0.0072, 0.084, 10]} />
            <meshStandardMaterial color={SKIN_COLOR} roughness={0.55} />
          </mesh>
        </group>

        {/* Lifted Right Leg (poised gracefully backwards) */}
        <group ref={liftedLegRef} position={[0.015, 0.095, -0.004]} rotation={[0.82, 0, 0.1]}>
          {/* Thigh */}
          <mesh position={[0, -0.022, 0]}>
            <cylinderGeometry args={[0.01, 0.0082, 0.044, 10]} />
            <meshStandardMaterial color={SKIN_COLOR} roughness={0.55} />
          </mesh>
          {/* Knee & Calf */}
          <group ref={liftedCalfRef} position={[0, -0.043, 0]} rotation={[0.42, 0, 0]}>
            <mesh>
              <sphereGeometry args={[0.008, 8, 8]} />
              <meshStandardMaterial color={SKIN_COLOR} roughness={0.55} />
            </mesh>
            <mesh position={[0, -0.02, 0]}>
              <cylinderGeometry args={[0.008, 0.0064, 0.04, 10]} />
              <meshStandardMaterial color={SKIN_COLOR} roughness={0.55} />
            </mesh>
            {/* Pointed Royal Navy & Gold Ballet Shoe */}
            <mesh position={[0, -0.043, 0.005]} rotation={[0.35, 0, 0]} scale={[0.85, 0.68, 1.35]}>
              <sphereGeometry args={[0.01, 10, 10]} />
              <meshStandardMaterial color={NAVY_SHOE} metalness={0.16} roughness={0.32} />
            </mesh>
            <mesh position={[0, -0.036, 0.001]} rotation={[0.35, 0, 0]}>
              <torusGeometry args={[0.0076, 0.0016, 6, 12]} />
              <meshStandardMaterial color={THEME.colors.champagneGold} metalness={0.82} roughness={0.2} />
            </mesh>
          </group>
        </group>

        {/* Upper Body + Dress + Arms + Head */}
        <group ref={upperBodyRef}>
          {/* Royal Navy Satin Party Dress Skirt */}
          <group ref={skirtRef} position={[0, 0.142, 0]}>
            {/* Outer Royal Navy Satin Flared Skirt */}
            <mesh position={[0, -0.032, 0]}>
              <cylinderGeometry args={[0.021, 0.068, 0.066, 20]} />
              <meshStandardMaterial color={NAVY_DRESS} metalness={0.14} roughness={0.3} />
            </mesh>
            {/* Soft Navy Tulle Underskirt Layer */}
            <mesh position={[0, -0.036, 0]}>
              <cylinderGeometry args={[0.02, 0.072, 0.062, 20]} />
              <meshStandardMaterial color={NAVY_TULLE} metalness={0.08} roughness={0.46} />
            </mesh>
            {/* Champagne-Gold Lower Hem Border */}
            <mesh position={[0, -0.064, 0]} rotation={[Math.PI / 2, 0, 0]}>
              <torusGeometry args={[0.068, 0.0032, 8, 24]} />
              <meshStandardMaterial color={THEME.colors.champagneGold} metalness={0.82} roughness={0.2} />
            </mesh>
            {/* Subtle Upper Champagne-Gold Skirt Border */}
            <mesh position={[0, -0.055, 0]} rotation={[Math.PI / 2, 0, 0]}>
              <torusGeometry args={[0.061, 0.0018, 6, 24]} />
              <meshStandardMaterial color={THEME.colors.champagneGold} metalness={0.82} roughness={0.22} />
            </mesh>
            {/* Champagne-Gold Waist Sash */}
            <mesh position={[0, 0.003, 0]} rotation={[Math.PI / 2, 0, 0]}>
              <torusGeometry args={[0.022, 0.0042, 8, 20]} />
              <meshStandardMaterial color={THEME.colors.champagneGold} metalness={0.78} roughness={0.22} />
            </mesh>
            {/* Tiny Gold Waist Bow at Back */}
            <group position={[0, 0.002, -0.025]}>
              <mesh position={[-0.007, 0, 0]} rotation={[0, 0, 0.35]} scale={[1.3, 0.75, 0.6]}>
                <sphereGeometry args={[0.007, 8, 8]} />
                <meshStandardMaterial color={THEME.colors.champagneGold} metalness={0.78} roughness={0.22} />
              </mesh>
              <mesh position={[0.007, 0, 0]} rotation={[0, 0, -0.35]} scale={[1.3, 0.75, 0.6]}>
                <sphereGeometry args={[0.007, 8, 8]} />
                <meshStandardMaterial color={THEME.colors.champagneGold} metalness={0.78} roughness={0.22} />
              </mesh>
              <mesh>
                <sphereGeometry args={[0.004, 8, 8]} />
                <meshStandardMaterial color={THEME.colors.champagneGold} metalness={0.82} roughness={0.2} />
              </mesh>
            </group>
          </group>

          {/* Fitted Royal Navy Satin Bodice */}
          <mesh position={[0, 0.17, 0]}>
            <cylinderGeometry args={[0.024, 0.02, 0.054, 14]} />
            <meshStandardMaterial color={NAVY_DRESS} metalness={0.14} roughness={0.3} />
          </mesh>
          {/* Tiny Golden Bodice Accent */}
          <mesh position={[0, 0.178, 0.022]} scale={[1, 1, 0.55]}>
            <sphereGeometry args={[0.0038, 8, 8]} />
            <meshStandardMaterial color={THEME.colors.champagneGold} metalness={0.85} roughness={0.18} />
          </mesh>
          {/* Champagne-Gold Neckline Trim */}
          <mesh position={[0, 0.196, 0]} rotation={[Math.PI / 2, 0, 0]}>
            <torusGeometry args={[0.019, 0.0026, 6, 16]} />
            <meshStandardMaterial color={THEME.colors.champagneGold} metalness={0.8} roughness={0.22} />
          </mesh>

          {/* Left Arm (gracefully spread outward) */}
          <group ref={leftArmRef} position={[-0.027, 0.189, 0]} rotation={[-0.18, 0, -1.08]}>
            {/* Puff Sleeve */}
            <mesh position={[0, -0.006, 0]} scale={[1.15, 0.9, 1.15]}>
              <sphereGeometry args={[0.011, 10, 10]} />
              <meshStandardMaterial color={NAVY_DRESS} metalness={0.14} roughness={0.3} />
            </mesh>
            {/* Gold Sleeve Trim */}
            <mesh position={[0, -0.013, 0]} rotation={[Math.PI / 2, 0, 0]}>
              <torusGeometry args={[0.0085, 0.0015, 6, 14]} />
              <meshStandardMaterial color={THEME.colors.champagneGold} metalness={0.82} roughness={0.2} />
            </mesh>
            {/* Upper Arm */}
            <mesh position={[0, -0.024, 0]}>
              <cylinderGeometry args={[0.0068, 0.0058, 0.032, 8]} />
              <meshStandardMaterial color={SKIN_COLOR} roughness={0.55} />
            </mesh>
            {/* Forearm & Hand */}
            <group ref={leftForearmRef} position={[0, -0.039, 0]} rotation={[0, 0, -0.32]}>
              <mesh position={[0, -0.016, 0]}>
                <cylinderGeometry args={[0.0058, 0.0046, 0.03, 8]} />
                <meshStandardMaterial color={SKIN_COLOR} roughness={0.55} />
              </mesh>
              <mesh position={[0, -0.033, 0]} scale={[0.9, 1.15, 0.75]}>
                <sphereGeometry args={[0.007, 8, 8]} />
                <meshStandardMaterial color={SKIN_COLOR} roughness={0.55} />
              </mesh>
            </group>
          </group>

          {/* Right Arm (gracefully spread outward) */}
          <group ref={rightArmRef} position={[0.027, 0.189, 0]} rotation={[-0.18, 0, 1.08]}>
            {/* Puff Sleeve */}
            <mesh position={[0, -0.006, 0]} scale={[1.15, 0.9, 1.15]}>
              <sphereGeometry args={[0.011, 10, 10]} />
              <meshStandardMaterial color={NAVY_DRESS} metalness={0.14} roughness={0.3} />
            </mesh>
            {/* Gold Sleeve Trim */}
            <mesh position={[0, -0.013, 0]} rotation={[Math.PI / 2, 0, 0]}>
              <torusGeometry args={[0.0085, 0.0015, 6, 14]} />
              <meshStandardMaterial color={THEME.colors.champagneGold} metalness={0.82} roughness={0.2} />
            </mesh>
            {/* Upper Arm */}
            <mesh position={[0, -0.024, 0]}>
              <cylinderGeometry args={[0.0068, 0.0058, 0.032, 8]} />
              <meshStandardMaterial color={SKIN_COLOR} roughness={0.55} />
            </mesh>
            {/* Forearm & Hand */}
            <group ref={rightForearmRef} position={[0, -0.039, 0]} rotation={[0, 0, 0.32]}>
              <mesh position={[0, -0.016, 0]}>
                <cylinderGeometry args={[0.0058, 0.0046, 0.03, 8]} />
                <meshStandardMaterial color={SKIN_COLOR} roughness={0.55} />
              </mesh>
              <mesh position={[0, -0.033, 0]} scale={[0.9, 1.15, 0.75]}>
                <sphereGeometry args={[0.007, 8, 8]} />
                <meshStandardMaterial color={SKIN_COLOR} roughness={0.55} />
              </mesh>
            </group>
          </group>

          {/* Neck */}
          <mesh position={[0, 0.205, 0]}>
            <cylinderGeometry args={[0.0085, 0.01, 0.016, 10]} />
            <meshStandardMaterial color={SKIN_COLOR} roughness={0.55} />
          </mesh>

          {/* Head & Expressive Face */}
          <group ref={headRef} position={[0, 0.244, 0.002]}>
            {/* Head */}
            <mesh scale={[1, 0.98, 0.96]}>
              <sphereGeometry args={[0.036, 18, 18]} />
              <meshStandardMaterial color={SKIN_COLOR} roughness={0.52} />
            </mesh>

            {/* Cute Ears */}
            <mesh position={[-0.035, -0.002, -0.002]} scale={[0.6, 0.9, 0.7]}>
              <sphereGeometry args={[0.0065, 8, 8]} />
              <meshStandardMaterial color={SKIN_COLOR} roughness={0.55} />
            </mesh>
            <mesh position={[0.035, -0.002, -0.002]} scale={[0.6, 0.9, 0.7]}>
              <sphereGeometry args={[0.0065, 8, 8]} />
              <meshStandardMaterial color={SKIN_COLOR} roughness={0.55} />
            </mesh>

            {/* Expressive Eyes with Blinking & Catchlights */}
            <group ref={leftEyeRef} position={[-0.013, 0.003, 0.032]}>
              <mesh scale={[1, 1.12, 0.6]}>
                <sphereGeometry args={[0.0056, 10, 10]} />
                <meshStandardMaterial color={EYE_COLOR} roughness={0.2} />
              </mesh>
              <mesh position={[0.0018, 0.002, 0.0028]}>
                <sphereGeometry args={[0.0016, 6, 6]} />
                <meshStandardMaterial color="#FFFFFF" emissive="#FFFFFF" emissiveIntensity={0.4} />
              </mesh>
            </group>
            <group ref={rightEyeRef} position={[0.013, 0.003, 0.032]}>
              <mesh scale={[1, 1.12, 0.6]}>
                <sphereGeometry args={[0.0056, 10, 10]} />
                <meshStandardMaterial color={EYE_COLOR} roughness={0.2} />
              </mesh>
              <mesh position={[0.0018, 0.002, 0.0028]}>
                <sphereGeometry args={[0.0016, 6, 6]} />
                <meshStandardMaterial color="#FFFFFF" emissive="#FFFFFF" emissiveIntensity={0.4} />
              </mesh>
            </group>

            {/* Gentle Eyebrows */}
            <mesh position={[-0.013, 0.013, 0.031]} rotation={[0, 0, 0.14]} scale={[1.3, 0.4, 0.5]}>
              <sphereGeometry args={[0.004, 6, 6]} />
              <meshStandardMaterial color={HAIR_COLOR} roughness={0.6} />
            </mesh>
            <mesh position={[0.013, 0.013, 0.031]} rotation={[0, 0, -0.14]} scale={[1.3, 0.4, 0.5]}>
              <sphereGeometry args={[0.004, 6, 6]} />
              <meshStandardMaterial color={HAIR_COLOR} roughness={0.6} />
            </mesh>

            {/* Rosy Cheeks */}
            <mesh position={[-0.021, -0.006, 0.027]} scale={[1.25, 0.8, 0.5]}>
              <sphereGeometry args={[0.0055, 8, 8]} />
              <meshStandardMaterial color={CHEEK_COLOR} roughness={0.7} />
            </mesh>
            <mesh position={[0.021, -0.006, 0.027]} scale={[1.25, 0.8, 0.5]}>
              <sphereGeometry args={[0.0055, 8, 8]} />
              <meshStandardMaterial color={CHEEK_COLOR} roughness={0.7} />
            </mesh>

            {/* Tiny Button Nose */}
            <mesh position={[0, -0.003, 0.036]}>
              <sphereGeometry args={[0.0034, 8, 8]} />
              <meshStandardMaterial color={SKIN_COLOR} roughness={0.5} />
            </mesh>

            {/* Sweet Smiling Mouth */}
            <mesh position={[0, -0.011, 0.032]} rotation={[0.15, 0, Math.PI * 1.12]}>
              <torusGeometry args={[0.0068, 0.0017, 6, 12, Math.PI * 0.76]} />
              <meshStandardMaterial color={LIP_COLOR} roughness={0.45} />
            </mesh>

            {/* Neatly Styled Hair Cap */}
            <mesh position={[0, 0.006, -0.007]} scale={[1.05, 1.02, 1.04]}>
              <sphereGeometry args={[0.037, 16, 16, 0, Math.PI * 2, 0, Math.PI * 0.68]} />
              <meshStandardMaterial color={HAIR_COLOR} roughness={0.65} />
            </mesh>
            {/* Back Hair Coverage */}
            <mesh position={[0, -0.002, -0.013]} scale={[1.02, 0.98, 0.9]}>
              <sphereGeometry args={[0.035, 14, 14]} />
              <meshStandardMaterial color={HAIR_COLOR} roughness={0.65} />
            </mesh>
            {/* Soft Side-Parted Bangs */}
            <mesh position={[-0.015, 0.022, 0.022]} rotation={[0.28, -0.25, 0.4]} scale={[1.35, 0.75, 0.7]}>
              <sphereGeometry args={[0.015, 10, 10]} />
              <meshStandardMaterial color={HAIR_COLOR} roughness={0.65} />
            </mesh>
            <mesh position={[0.015, 0.022, 0.022]} rotation={[0.28, 0.25, -0.4]} scale={[1.35, 0.75, 0.7]}>
              <sphereGeometry args={[0.015, 10, 10]} />
              <meshStandardMaterial color={HAIR_COLOR} roughness={0.65} />
            </mesh>

            {/* Cute Double Hair Buns + Champagne-Gold Ribbons */}
            <group position={[-0.034, 0.024, -0.01]}>
              <mesh>
                <sphereGeometry args={[0.015, 12, 12]} />
                <meshStandardMaterial color={HAIR_COLOR} roughness={0.65} />
              </mesh>
              <mesh position={[0.003, -0.004, 0.002]} rotation={[0.2, 0, -0.7]}>
                <torusGeometry args={[0.013, 0.0024, 6, 14]} />
                <meshStandardMaterial color={THEME.colors.champagneGold} metalness={0.78} roughness={0.22} />
              </mesh>
            </group>
            <group position={[0.034, 0.024, -0.01]}>
              <mesh>
                <sphereGeometry args={[0.015, 12, 12]} />
                <meshStandardMaterial color={HAIR_COLOR} roughness={0.65} />
              </mesh>
              <mesh position={[-0.003, -0.004, 0.002]} rotation={[0.2, 0, 0.7]}>
                <torusGeometry args={[0.013, 0.0024, 6, 14]} />
                <meshStandardMaterial color={THEME.colors.champagneGold} metalness={0.78} roughness={0.22} />
              </mesh>
            </group>

            {/* Delicate Royal Navy & Champagne-Gold Headband */}
            <mesh position={[0, 0.016, 0.005]} rotation={[-0.28, 0, 0]}>
              <torusGeometry args={[0.036, 0.0024, 6, 20, Math.PI]} />
              <meshStandardMaterial color={NAVY_DRESS} metalness={0.16} roughness={0.3} />
            </mesh>
            <mesh position={[0, 0.0175, 0.0065]} rotation={[-0.28, 0, 0]}>
              <torusGeometry args={[0.0368, 0.0011, 6, 20, Math.PI]} />
              <meshStandardMaterial color={THEME.colors.champagneGold} metalness={0.84} roughness={0.18} />
            </mesh>
          </group>
        </group>
      </group>
    </group>
  );
});

export default CakeTopperDoll3D;
