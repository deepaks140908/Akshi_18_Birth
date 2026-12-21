import { memo, useEffect, useMemo, useRef } from 'react';
import { useFrame } from '@react-three/fiber';
import { RoundedBox } from '@react-three/drei';
import * as THREE from 'three';
import { useReducedMotion } from '../hooks/useReducedMotion';

/**
 * Generates an elliptical alpha mask so ONLY the outer studio background
 * fades smoothly around the head/hair while 100% of the face pixels
 * from /letter/sender-face.jpg remain completely unmodified.
 */
function createPortraitAlphaTexture() {
  const canvas = document.createElement('canvas');
  canvas.width = 128;
  canvas.height = 160;
  const ctx = canvas.getContext('2d');
  if (ctx) {
    ctx.fillStyle = '#000000';
    ctx.fillRect(0, 0, 128, 160);

    const grad = ctx.createRadialGradient(64, 76, 36, 64, 76, 62);
    grad.addColorStop(0, '#FFFFFF');
    grad.addColorStop(0.76, '#FFFFFF');
    grad.addColorStop(1, '#000000');

    ctx.fillStyle = grad;
    ctx.beginPath();
    ctx.ellipse(64, 76, 52, 68, 0, 0, Math.PI * 2);
    ctx.fill();
  }
  const tex = new THREE.CanvasTexture(canvas);
  tex.minFilter = THREE.LinearFilter;
  return tex;
}

/**
 * Custom 3D Character for the Final Letter section.
 * Uses the exact uploaded photograph (/letter/sender-face.jpg) as the face texture
 * without any beautification, stylization, smoothing, or facial modification.
 */
export const SenderCharacter3D = memo(function SenderCharacter3D({
  position = [-0.68, -0.74, -116.2],
  finaleStage = 'closed',
  stageElapsedRef,
  isPhaseActive = false,
}) {
  const prefersReducedMotion = useReducedMotion();

  const bodyGroupRef = useRef(null);
  const headGroupRef = useRef(null);
  const leftArmRef = useRef(null);
  const rightArmRef = useRef(null);

  const { faceTexture, alphaTexture } = useMemo(() => {
    const loader = new THREE.TextureLoader();
    const tex = loader.load('/letter/sender-face.jpg');
    tex.colorSpace = THREE.SRGBColorSpace;
    tex.minFilter = THREE.LinearFilter;
    tex.magFilter = THREE.LinearFilter;
    // Crop UV framing cleanly around the head/hair/face without altering pixels
    tex.offset.set(0.16, 0.25);
    tex.repeat.set(0.68, 0.68);
    return {
      faceTexture: tex,
      alphaTexture: createPortraitAlphaTexture(),
    };
  }, []);

  useEffect(() => {
    return () => {
      faceTexture.dispose();
      alphaTexture.dispose();
    };
  }, [faceTexture, alphaTexture]);

  useFrame(({ clock }, delta) => {
    if (!isPhaseActive || prefersReducedMotion) return;
    const t = clock.getElapsedTime();
    const dt = Math.min(delta, 0.05);
    const smooth = 1 - Math.exp(-6 * dt);
    const openT = stageElapsedRef?.current ?? 0;

    if (bodyGroupRef.current) {
      bodyGroupRef.current.position.y = Math.sin(t * 1.6) * 0.012;
    }

    // Keep head predominantly facing the camera so the face remains natural & undistorted
    if (headGroupRef.current) {
      const lookY = finaleStage === 'opening' && openT < 2.7 ? 0.06 : Math.sin(t * 0.7) * 0.035;
      const lookX = finaleStage === 'opening' && openT > 1.8 && openT < 3.4 ? 0.04 : 0;
      headGroupRef.current.rotation.y = THREE.MathUtils.lerp(headGroupRef.current.rotation.y, lookY, smooth);
      headGroupRef.current.rotation.x = THREE.MathUtils.lerp(headGroupRef.current.rotation.x, lookX, smooth);
    }

    // Natural arm & hand gestures for receiving and presenting the letter
    let targetArmLX = -0.15;
    let targetArmRX = -0.15;
    let targetArmLZ = 0.14;
    let targetArmRZ = -0.14;

    if (finaleStage === 'opening') {
      if (openT >= 1.4 && openT < 3.0) {
        // Reach forward naturally to receive the envelope from the parrot
        targetArmLX = -0.75;
        targetArmRX = -0.82;
        targetArmLZ = 0.08;
        targetArmRZ = -0.08;
      } else if (openT >= 3.0) {
        // Hold and present the unfolded letter toward the camera
        targetArmLX = -0.95;
        targetArmRX = -0.95;
        targetArmLZ = 0.18;
        targetArmRZ = -0.18;
      }
    } else if (finaleStage === 'reading') {
      targetArmLX = -0.85;
      targetArmRX = -0.85;
    }

    if (leftArmRef.current) {
      leftArmRef.current.rotation.x = THREE.MathUtils.lerp(leftArmRef.current.rotation.x, targetArmLX, smooth);
      leftArmRef.current.rotation.z = THREE.MathUtils.lerp(leftArmRef.current.rotation.z, targetArmLZ, smooth);
    }
    if (rightArmRef.current) {
      rightArmRef.current.rotation.x = THREE.MathUtils.lerp(rightArmRef.current.rotation.x, targetArmRX, smooth);
      rightArmRef.current.rotation.z = THREE.MathUtils.lerp(rightArmRef.current.rotation.z, targetArmRZ, smooth);
    }
  });

  return (
    <group position={position} rotation={[0, 0.16, 0]}>
      <group ref={bodyGroupRef}>
        {/* Legs / Dark Trousers */}
        {[-0.1, 0.1].map((lx) => (
          <mesh key={lx} position={[lx, 0.36, 0]}>
            <capsuleGeometry args={[0.075, 0.56, 4, 10]} />
            <meshStandardMaterial color="#202632" roughness={0.78} />
          </mesh>
        ))}

        {/* Torso — Blue Collared Shirt Matching Photograph */}
        <RoundedBox args={[0.38, 0.5, 0.2]} radius={0.07} position={[0, 0.94, 0]}>
          <meshStandardMaterial color="#1F6A96" roughness={0.72} />
        </RoundedBox>
        {/* Shirt Placket & Dark Blue Button */}
        <mesh position={[0, 0.92, 0.102]}>
          <boxGeometry args={[0.045, 0.34, 0.008]} />
          <meshStandardMaterial color="#1A5C83" roughness={0.74} />
        </mesh>
        {[0.84, 0.98].map((by, idx) => (
          <mesh key={idx} position={[0, by, 0.108]} rotation={[Math.PI / 2, 0, 0]}>
            <cylinderGeometry args={[0.011, 0.011, 0.008, 10]} />
            <meshStandardMaterial color="#1A2C54" roughness={0.4} />
          </mesh>
        ))}
        {/* Shirt Collar Flaps */}
        {[-0.07, 0.07].map((cx, idx) => (
          <mesh
            key={idx}
            position={[cx, 1.18, 0.06]}
            rotation={[0.25, idx === 0 ? 0.3 : -0.3, idx === 0 ? 0.35 : -0.35]}
          >
            <boxGeometry args={[0.09, 0.07, 0.025]} />
            <meshStandardMaterial color="#2272A1" roughness={0.7} />
          </mesh>
        ))}

        {/* Neck */}
        <mesh position={[0, 1.24, 0]}>
          <cylinderGeometry args={[0.062, 0.072, 0.14, 12]} />
          <meshStandardMaterial color="#C68D67" roughness={0.68} />
        </mesh>

        {/* Left Arm & Hand */}
        <group ref={leftArmRef} position={[-0.24, 1.13, 0]}>
          <mesh position={[0, -0.14, 0]}>
            <capsuleGeometry args={[0.058, 0.24, 4, 10]} />
            <meshStandardMaterial color="#1F6A96" roughness={0.72} />
          </mesh>
          <mesh position={[0, -0.34, 0.04]} rotation={[-0.35, 0, 0]}>
            <capsuleGeometry args={[0.046, 0.2, 4, 10]} />
            <meshStandardMaterial color="#C68D67" roughness={0.66} />
          </mesh>
          <mesh position={[0, -0.45, 0.09]}>
            <sphereGeometry args={[0.046, 10, 10]} />
            <meshStandardMaterial color="#C68D67" roughness={0.66} />
          </mesh>
        </group>

        {/* Right Arm & Hand */}
        <group ref={rightArmRef} position={[0.24, 1.13, 0]}>
          <mesh position={[0, -0.14, 0]}>
            <capsuleGeometry args={[0.058, 0.24, 4, 10]} />
            <meshStandardMaterial color="#1F6A96" roughness={0.72} />
          </mesh>
          <mesh position={[0, -0.34, 0.04]} rotation={[-0.35, 0, 0]}>
            <capsuleGeometry args={[0.046, 0.2, 4, 10]} />
            <meshStandardMaterial color="#C68D67" roughness={0.66} />
          </mesh>
          <mesh position={[0, -0.45, 0.09]}>
            <sphereGeometry args={[0.046, 10, 10]} />
            <meshStandardMaterial color="#C68D67" roughness={0.66} />
          </mesh>
        </group>

        {/* Head with Exact Unmodified Face Texture Facing Camera */}
        <group ref={headGroupRef} position={[0, 1.46, 0.02]}>
          {/* Natural 3D Head & Dark Hair Volume Behind Front Face */}
          <mesh scale={[0.92, 1.12, 0.94]}>
            <sphereGeometry args={[0.165, 16, 14]} />
            <meshStandardMaterial color="#1C191B" roughness={0.85} />
          </mesh>
          {/* Exact Unmodified Uploaded Photograph Front Surface */}
          <mesh position={[0, 0.01, 0.145]}>
            <planeGeometry args={[0.32, 0.4]} />
            <meshBasicMaterial
              map={faceTexture}
              alphaMap={alphaTexture}
              transparent
              toneMapped={false}
            />
          </mesh>
        </group>
      </group>
    </group>
  );
});

/**
 * Cozy Wooden Writing Desk beside the character where extra letters are dropped.
 */
export const WritingDesk3D = memo(function WritingDesk3D({
  position = [0.45, -0.74, -116.35],
  droppedLettersVisible = false,
}) {
  return (
    <group position={position}>
      {/* Tabletop */}
      <RoundedBox args={[1.05, 0.06, 0.62]} radius={0.02} position={[0, 0.58, 0]}>
        <meshStandardMaterial color="#8F5C38" roughness={0.68} />
      </RoundedBox>
      {/* Four Desk Legs */}
      {[
        [-0.45, 0.29, -0.24],
        [0.45, 0.29, -0.24],
        [-0.45, 0.29, 0.24],
        [0.45, 0.29, 0.24],
      ].map((pos, idx) => (
        <mesh key={idx} position={pos}>
          <cylinderGeometry args={[0.028, 0.024, 0.58, 8]} />
          <meshStandardMaterial color="#6C412A" roughness={0.75} />
        </mesh>
      ))}
      {/* Dropped Extra Letters on Desk */}
      {droppedLettersVisible &&
        [
          [-0.18, 0.62, 0.05, 0.2],
          [0.08, 0.628, -0.04, -0.18],
          [0.24, 0.624, 0.08, 0.35],
        ].map(([x, y, z, ry], idx) => (
          <RoundedBox
            key={idx}
            args={[0.2, 0.016, 0.14]}
            radius={0.004}
            position={[x, y, z]}
            rotation={[0, ry, 0]}
          >
            <meshStandardMaterial color={idx === 1 ? '#F6EBDD' : '#FFF4E0'} roughness={0.65} />
          </RoundedBox>
        ))}
    </group>
  );
});

/**
 * 3D Parrot carrying multiple letters, dropping extras on the desk,
 * and delivering the special envelope to our character.
 */
export const ParrotDelivery3D = memo(function ParrotDelivery3D({
  isPhaseActive = false,
  finaleStage = 'closed',
  onDeliveryComplete,
  stageElapsedRef,
}) {
  const prefersReducedMotion = useReducedMotion();
  const parrotRef = useRef(null);
  const leftWingRef = useRef(null);
  const rightWingRef = useRef(null);
  const bundleRef = useRef(null);
  const specialEnvRef = useRef(null);
  const unfoldedLetterRef = useRef(null);

  const deliveredRef = useRef(false);

  useEffect(() => {
    if (finaleStage === 'closed') {
      deliveredRef.current = false;
      if (stageElapsedRef) stageElapsedRef.current = 0;
    }
  }, [finaleStage, stageElapsedRef]);

  useFrame(({ clock }, delta) => {
    if (!isPhaseActive || !parrotRef.current) return;
    const t = clock.getElapsedTime();
    const dt = Math.min(delta, 0.05);

    if (finaleStage === 'closed') {
      parrotRef.current.position.set(1.55, 0.85 + (prefersReducedMotion ? 0 : Math.sin(t * 2.2) * 0.06), -116.1);
      parrotRef.current.rotation.set(0, -0.45, 0);
      if (bundleRef.current) bundleRef.current.visible = true;
      if (specialEnvRef.current) specialEnvRef.current.visible = true;
      if (unfoldedLetterRef.current) unfoldedLetterRef.current.visible = false;
    } else if (finaleStage === 'opening') {
      if (stageElapsedRef) {
        stageElapsedRef.current += dt;
      }
      const openT = stageElapsedRef?.current ?? 0;

      if (prefersReducedMotion) {
        if (!deliveredRef.current) {
          deliveredRef.current = true;
          onDeliveryComplete?.();
        }
        return;
      }

      // Stage 1 (0..1.4s): Parrot flies to desk & drops extra letters
      if (openT < 1.4) {
        const p = openT / 1.4;
        const ease = 1 - Math.pow(1 - p, 3);
        parrotRef.current.position.set(
          THREE.MathUtils.lerp(1.55, 0.48, ease),
          THREE.MathUtils.lerp(0.85, 0.28, ease) + Math.sin(p * Math.PI) * 0.25,
          THREE.MathUtils.lerp(-116.1, -116.25, ease)
        );
        parrotRef.current.rotation.y = THREE.MathUtils.lerp(-0.45, -1.2, ease);
        if (bundleRef.current) bundleRef.current.visible = p < 0.85;
        if (specialEnvRef.current) specialEnvRef.current.visible = true;
      }
      // Stage 2 (1.4..2.7s): Parrot carries special envelope to character's hand
      else if (openT < 2.7) {
        const p = (openT - 1.4) / 1.3;
        const ease = 1 - Math.pow(1 - p, 3);
        parrotRef.current.position.set(
          THREE.MathUtils.lerp(0.48, -0.35, ease),
          THREE.MathUtils.lerp(0.28, 0.16, ease) + Math.sin(p * Math.PI) * 0.16,
          THREE.MathUtils.lerp(-116.25, -115.9, ease)
        );
        parrotRef.current.rotation.y = THREE.MathUtils.lerp(-1.2, 0.45, ease);
        if (bundleRef.current) bundleRef.current.visible = false;
        if (specialEnvRef.current) specialEnvRef.current.visible = true;
      }
      // Stage 3 (2.7..4.3s): Character opens & unfolds letter toward camera, parrot perches on desk
      else {
        const p = Math.min(1, (openT - 2.7) / 1.6);
        const ease = 1 - Math.pow(1 - p, 3);
        parrotRef.current.position.set(
          THREE.MathUtils.lerp(-0.35, 0.82, ease),
          THREE.MathUtils.lerp(0.16, -0.02, ease),
          THREE.MathUtils.lerp(-115.9, -116.25, ease)
        );
        parrotRef.current.rotation.y = THREE.MathUtils.lerp(0.45, -0.5, ease);
        if (specialEnvRef.current) specialEnvRef.current.visible = false;
        if (unfoldedLetterRef.current) {
          unfoldedLetterRef.current.visible = true;
          unfoldedLetterRef.current.position.set(
            THREE.MathUtils.lerp(-0.48, 0, ease),
            THREE.MathUtils.lerp(0.12, 0.42, ease),
            THREE.MathUtils.lerp(-115.85, -114.7, ease)
          );
          unfoldedLetterRef.current.scale.set(
            THREE.MathUtils.lerp(0.3, 1.0, ease),
            THREE.MathUtils.lerp(0.2, 1.0, ease),
            1
          );
        }

        if (p >= 1 && !deliveredRef.current) {
          deliveredRef.current = true;
          onDeliveryComplete?.();
        }
      }
    }

    // Wing flap animation
    const flapSpeed = finaleStage === 'opening' ? 16 : 6.5;
    const flapAmp = finaleStage === 'opening' ? 0.65 : 0.22;
    if (!prefersReducedMotion) {
      if (leftWingRef.current) leftWingRef.current.rotation.z = 0.25 + Math.sin(t * flapSpeed) * flapAmp;
      if (rightWingRef.current) rightWingRef.current.rotation.z = -0.25 - Math.sin(t * flapSpeed) * flapAmp;
    }
  });

  if (finaleStage === 'celebration') return null;

  return (
    <group>
      {/* 3D Parrot */}
      <group ref={parrotRef} position={[1.55, 0.85, -116.1]}>
        {/* Emerald-Green Body */}
        <mesh rotation={[0.35, 0, 0]}>
          <capsuleGeometry args={[0.075, 0.14, 4, 10]} />
          <meshStandardMaterial color="#3B9B64" roughness={0.55} />
        </mesh>
        {/* Head */}
        <mesh position={[0, 0.13, 0.05]}>
          <sphereGeometry args={[0.062, 12, 10]} />
          <meshStandardMaterial color="#46B072" roughness={0.5} />
        </mesh>
        {/* Golden-Amber Beak */}
        <mesh position={[0, 0.125, 0.125]} rotation={[Math.PI / 2, 0, 0]}>
          <coneGeometry args={[0.024, 0.06, 8]} />
          <meshStandardMaterial color="#E7A93B" roughness={0.4} />
        </mesh>
        {/* Eyes */}
        {[-0.036, 0.036].map((ex) => (
          <mesh key={ex} position={[ex, 0.145, 0.085]}>
            <sphereGeometry args={[0.01, 6, 6]} />
            <meshBasicMaterial color="#181210" />
          </mesh>
        ))}
        {/* Tail Feathers */}
        <mesh position={[0, -0.14, -0.12]} rotation={[-0.75, 0, 0]}>
          <coneGeometry args={[0.035, 0.22, 6]} />
          <meshStandardMaterial color="#D65A68" roughness={0.55} />
        </mesh>
        {/* Flapping Wings */}
        <group ref={leftWingRef} position={[-0.07, 0.04, 0]}>
          <mesh position={[-0.09, 0, -0.02]} rotation={[0.2, 0, 0.2]} scale={[1.8, 0.22, 0.9]}>
            <sphereGeometry args={[0.065, 8, 8]} />
            <meshStandardMaterial color="#2D7E52" roughness={0.55} />
          </mesh>
        </group>
        <group ref={rightWingRef} position={[0.07, 0.04, 0]}>
          <mesh position={[0.09, 0, -0.02]} rotation={[0.2, 0, -0.2]} scale={[1.8, 0.22, 0.9]}>
            <sphereGeometry args={[0.065, 8, 8]} />
            <meshStandardMaterial color="#2D7E52" roughness={0.55} />
          </mesh>
        </group>

        {/* Bundle of Other Letters Carried Initially */}
        <group ref={bundleRef} position={[0, -0.08, 0.09]}>
          {[-0.03, 0, 0.03].map((bx, idx) => (
            <RoundedBox
              key={idx}
              args={[0.14, 0.015, 0.1]}
              radius={0.004}
              position={[bx, -idx * 0.018, 0]}
              rotation={[0.2, idx * 0.15, 0]}
            >
              <meshStandardMaterial color="#FFF4E0" roughness={0.65} />
            </RoundedBox>
          ))}
        </group>

        {/* Special Emerald & Gold Envelope Carried in Beak */}
        <group ref={specialEnvRef} position={[0, 0.08, 0.18]} rotation={[0.2, 0, 0]}>
          <RoundedBox args={[0.2, 0.02, 0.13]} radius={0.005}>
            <meshStandardMaterial color="#174B45" roughness={0.45} />
          </RoundedBox>
          <mesh position={[0, 0.012, 0]}>
            <cylinderGeometry args={[0.022, 0.022, 0.008, 12]} />
            <meshStandardMaterial color="#E7CC91" metalness={0.75} roughness={0.25} />
          </mesh>
        </group>
      </group>

      {/* Unfolded Letter Presented Toward Camera */}
      <group ref={unfoldedLetterRef} visible={false}>
        <RoundedBox args={[0.65, 0.82, 0.018]} radius={0.012}>
          <meshStandardMaterial color="#FFF8EC" roughness={0.72} />
        </RoundedBox>
        {[-0.18, -0.08, 0.02, 0.12, 0.22].map((ly, idx) => (
          <mesh key={idx} position={[0, ly, 0.012]}>
            <boxGeometry args={[0.42, 0.016, 0.004]} />
            <meshStandardMaterial color="#B89B72" roughness={0.8} />
          </mesh>
        ))}
      </group>
    </group>
  );
});
