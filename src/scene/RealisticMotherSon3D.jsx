import { memo, useEffect, useMemo } from 'react';
import { RoundedBox } from '@react-three/drei';
import * as THREE from 'three';

/**
 * Generates lightweight, cached procedural textures (256x256 / 128x128) for
 * realistic adult Indian skin, natural dark-brown iris, hair strands,
 * silk saree with zari border, and woven casual cotton shirt.
 * Optimized for Intel Core i3 / 8GB RAM / integrated graphics.
 */
function createMotherSonTextures() {
  // 1. Natural warm Indian adult skin texture with subtle organic grain
  const skinCanvas = document.createElement('canvas');
  skinCanvas.width = 256;
  skinCanvas.height = 256;
  const sCtx = skinCanvas.getContext('2d');
  sCtx.fillStyle = '#D9A584';
  sCtx.fillRect(0, 0, 256, 256);
  const skinGrad = sCtx.createRadialGradient(128, 128, 22, 128, 128, 128);
  skinGrad.addColorStop(0, 'rgba(235, 190, 158, 0.36)');
  skinGrad.addColorStop(1, 'rgba(186, 132, 102, 0.24)');
  sCtx.fillStyle = skinGrad;
  sCtx.fillRect(0, 0, 256, 256);
  for (let i = 0; i < 950; i += 1) {
    const x = (i * 79) % 256;
    const y = (i * 131) % 256;
    sCtx.fillStyle = i % 2 === 0 ? 'rgba(255,228,208,0.05)' : 'rgba(150,96,72,0.05)';
    sCtx.fillRect(x, y, 2, 2);
  }
  const skinTex = new THREE.CanvasTexture(skinCanvas);
  skinTex.colorSpace = THREE.SRGBColorSpace;

  // 2. Realistic dark-brown human iris texture
  const irisCanvas = document.createElement('canvas');
  irisCanvas.width = 128;
  irisCanvas.height = 128;
  const iCtx = irisCanvas.getContext('2d');
  iCtx.fillStyle = '#2A1810';
  iCtx.fillRect(0, 0, 128, 128);
  const irisGrad = iCtx.createRadialGradient(64, 64, 10, 64, 64, 60);
  irisGrad.addColorStop(0, '#0E0806');
  irisGrad.addColorStop(0.32, '#0E0806');
  irisGrad.addColorStop(0.36, '#563422');
  irisGrad.addColorStop(0.78, '#331D12');
  irisGrad.addColorStop(1, '#1A0E08');
  iCtx.fillStyle = irisGrad;
  iCtx.fillRect(0, 0, 128, 128);
  iCtx.strokeStyle = 'rgba(138, 92, 62, 0.32)';
  iCtx.lineWidth = 1;
  for (let a = 0; a < 36; a += 1) {
    const ang = (a / 36) * Math.PI * 2;
    iCtx.beginPath();
    iCtx.moveTo(64 + Math.cos(ang) * 22, 64 + Math.sin(ang) * 22);
    iCtx.lineTo(64 + Math.cos(ang) * 56, 64 + Math.sin(ang) * 56);
    iCtx.stroke();
  }
  const irisTex = new THREE.CanvasTexture(irisCanvas);
  irisTex.colorSpace = THREE.SRGBColorSpace;

  // 3. Detailed dark hair strand texture
  const hairCanvas = document.createElement('canvas');
  hairCanvas.width = 256;
  hairCanvas.height = 256;
  const hCtx = hairCanvas.getContext('2d');
  hCtx.fillStyle = '#1D1512';
  hCtx.fillRect(0, 0, 256, 256);
  for (let x = 0; x < 256; x += 2) {
    hCtx.fillStyle = (x * 17) % 3 === 0 ? '#2E221D' : (x * 7) % 2 === 0 ? '#140E0C' : '#241A16';
    hCtx.fillRect(x, 0, 1, 256);
  }
  const hairTex = new THREE.CanvasTexture(hairCanvas);
  hairTex.colorSpace = THREE.SRGBColorSpace;
  hairTex.wrapS = THREE.RepeatWrapping;
  hairTex.wrapT = THREE.RepeatWrapping;

  // 4. Emerald-teal silk saree texture with subtle folds & gold zari threads
  const sareeCanvas = document.createElement('canvas');
  sareeCanvas.width = 256;
  sareeCanvas.height = 256;
  const srCtx = sareeCanvas.getContext('2d');
  srCtx.fillStyle = '#1F6A5B';
  srCtx.fillRect(0, 0, 256, 256);
  for (let x = 0; x < 256; x += 14) {
    const fold = srCtx.createLinearGradient(x, 0, x + 14, 0);
    fold.addColorStop(0, 'rgba(210, 245, 235, 0.12)');
    fold.addColorStop(0.5, 'rgba(14, 52, 44, 0.22)');
    fold.addColorStop(1, 'rgba(210, 245, 235, 0.08)');
    srCtx.fillStyle = fold;
    srCtx.fillRect(x, 0, 14, 256);
  }
  srCtx.strokeStyle = 'rgba(214, 183, 121, 0.55)';
  srCtx.lineWidth = 2;
  srCtx.strokeRect(0, 236, 256, 12);
  const sareeTex = new THREE.CanvasTexture(sareeCanvas);
  sareeTex.colorSpace = THREE.SRGBColorSpace;

  // 5. Woven casual cotton shirt texture for Son
  const shirtCanvas = document.createElement('canvas');
  shirtCanvas.width = 128;
  shirtCanvas.height = 128;
  const shCtx = shirtCanvas.getContext('2d');
  shCtx.fillStyle = '#4A7499';
  shCtx.fillRect(0, 0, 128, 128);
  for (let y = 0; y < 128; y += 3) {
    shCtx.fillStyle = y % 6 === 0 ? 'rgba(255,255,255,0.05)' : 'rgba(18,34,52,0.07)';
    shCtx.fillRect(0, y, 128, 1);
  }
  const shirtTex = new THREE.CanvasTexture(shirtCanvas);
  shirtTex.colorSpace = THREE.SRGBColorSpace;

  return { skinTex, irisTex, hairTex, sareeTex, shirtTex };
}

/**
 * Shared hook returning memoized & properly disposed textures for Mother & Son.
 */
export function useMotherSonTextures() {
  const textures = useMemo(() => createMotherSonTextures(), []);
  useEffect(() => {
    return () => {
      textures.skinTex.dispose();
      textures.irisTex.dispose();
      textures.hairTex.dispose();
      textures.sareeTex.dispose();
      textures.shirtTex.dispose();
    };
  }, [textures]);
  return textures;
}

/**
 * Realistic Adult Indian Mother seated in a traditional silk saree with maroon-gold pallu,
 * natural adult facial proportions, hair bun, and articulated hands & fingers.
 */
export const RealisticMother3D = memo(function RealisticMother3D({
  textures,
  motherHeadRef,
  mArmLRef,
  mArmRRef,
  mLidLRef,
  mLidRRef,
}) {
  const { skinTex, irisTex, hairTex, sareeTex } = textures;

  return (
    <group position={[0.03, 0.16, 0]} rotation={[0, 0.38, 0]} scale={0.58}>
      {/* Seated Saree Lower Drape with Pleats */}
      <RoundedBox args={[0.24, 0.15, 0.22]} radius={0.04} position={[0, 0.085, 0.05]}>
        <meshPhysicalMaterial map={sareeTex} roughness={0.68} sheen={0.45} sheenColor="#A6E0D2" />
      </RoundedBox>
      {/* Draped Saree Front Pleat Fold */}
      <mesh position={[0, 0.05, 0.155]} rotation={[-0.25, 0, 0]}>
        <boxGeometry args={[0.085, 0.14, 0.018]} />
        <meshPhysicalMaterial map={sareeTex} roughness={0.64} sheen={0.48} sheenColor="#A6E0D2" />
      </mesh>
      {/* Feet in Simple Sandals Resting Naturally */}
      {[-0.055, 0.055].map((fx) => (
        <mesh key={fx} position={[fx, -0.1, 0.15]} scale={[0.85, 0.55, 1.35]}>
          <sphereGeometry args={[0.032, 8, 8]} />
          <meshStandardMaterial color="#6C412A" roughness={0.6} />
        </mesh>
      ))}

      {/* Tailored Blouse & Saree Torso */}
      <RoundedBox args={[0.22, 0.33, 0.14]} radius={0.045} position={[0, 0.3, 0]}>
        <meshPhysicalMaterial map={sareeTex} roughness={0.66} sheen={0.42} sheenColor="#A6E0D2" />
      </RoundedBox>
      {/* Traditional Maroon & Gold Zari Pallu Drape Over Left Shoulder */}
      <mesh position={[-0.025, 0.31, 0.074]} rotation={[0, 0, -0.32]}>
        <boxGeometry args={[0.105, 0.34, 0.016]} />
        <meshPhysicalMaterial color="#7A2E3B" roughness={0.62} sheen={0.4} sheenColor="#E09BA8" />
      </mesh>
      <mesh position={[-0.058, 0.31, 0.078]} rotation={[0, 0, -0.32]}>
        <boxGeometry args={[0.018, 0.34, 0.018]} />
        <meshStandardMaterial color="#D6B779" metalness={0.62} roughness={0.3} />
      </mesh>

      {/* Natural Neck */}
      <mesh position={[0, 0.485, 0.006]}>
        <cylinderGeometry args={[0.036, 0.042, 0.06, 10]} />
        <meshPhysicalMaterial map={skinTex} roughness={0.58} sheen={0.22} sheenColor="#F4C7AA" />
      </mesh>

      {/* Realistic Adult Indian Mother Head */}
      <group ref={motherHeadRef} position={[0, 0.585, 0.01]}>
        {/* Natural Adult Oval Face & Jawline */}
        <mesh scale={[0.88, 1.08, 0.94]}>
          <sphereGeometry args={[0.112, 20, 16]} />
          <meshPhysicalMaterial map={skinTex} roughness={0.56} sheen={0.22} sheenColor="#F4C7AA" />
        </mesh>
        {/* Natural Nose Bridge & Tip */}
        <mesh position={[0, -0.01, 0.104]} scale={[0.8, 1.0, 1.08]}>
          <sphereGeometry args={[0.013, 8, 8]} />
          <meshPhysicalMaterial map={skinTex} roughness={0.56} />
        </mesh>
        {/* Traditional Small Maroon Bindi */}
        <mesh position={[0, 0.028, 0.103]}>
          <circleGeometry args={[0.0055, 10]} />
          <meshStandardMaterial color="#8B2635" roughness={0.4} />
        </mesh>
        {/* Small Natural Ears + Tiny Gold Studs */}
        {[-0.098, 0.098].map((ex) => (
          <group key={ex} position={[ex, -0.005, -0.006]}>
            <mesh scale={[0.45, 0.95, 0.65]}>
              <sphereGeometry args={[0.022, 8, 8]} />
              <meshPhysicalMaterial map={skinTex} roughness={0.6} />
            </mesh>
            <mesh position={[ex < 0 ? -0.008 : 0.008, -0.014, 0.004]}>
              <sphereGeometry args={[0.006, 6, 6]} />
              <meshStandardMaterial color="#D6B779" metalness={0.85} roughness={0.2} />
            </mesh>
          </group>
        ))}

        {/* Naturally Proportioned Adult Eyes (Sclera + Dark Brown Iris + Lash + Eyelid) */}
        {[-0.036, 0.036].map((ex, idx) => (
          <group key={ex} position={[ex, 0.014, 0.092]}>
            <mesh>
              <sphereGeometry args={[0.0145, 12, 10]} />
              <meshStandardMaterial color="#F7F2EC" roughness={0.22} />
            </mesh>
            <mesh position={[0, 0, 0.0128]}>
              <circleGeometry args={[0.0085, 14]} />
              <meshStandardMaterial map={irisTex} roughness={0.18} />
            </mesh>
            <mesh position={[0, 0.007, 0.007]} rotation={[0.2, 0, 0]}>
              <torusGeometry args={[0.013, 0.0018, 4, 10, Math.PI]} />
              <meshStandardMaterial color="#18100C" roughness={0.7} />
            </mesh>
            <mesh
              ref={idx === 0 ? mLidLRef : mLidRRef}
              position={[0, 0.0015, 0.002]}
              scale={[1.05, 0.08, 1.05]}
            >
              <sphereGeometry args={[0.0155, 10, 8]} />
              <meshPhysicalMaterial map={skinTex} roughness={0.58} />
            </mesh>
          </group>
        ))}

        {/* Natural Eyebrows */}
        <mesh position={[-0.036, 0.036, 0.097]} rotation={[0, 0, 0.06]}>
          <boxGeometry args={[0.028, 0.0042, 0.004]} />
          <meshStandardMaterial color="#1E1410" roughness={0.8} />
        </mesh>
        <mesh position={[0.036, 0.036, 0.097]} rotation={[0, 0, -0.06]}>
          <boxGeometry args={[0.028, 0.0042, 0.004]} />
          <meshStandardMaterial color="#1E1410" roughness={0.8} />
        </mesh>

        {/* Warm Caring Smile */}
        <mesh position={[0, -0.042, 0.098]} rotation={[0.1, 0, Math.PI]}>
          <torusGeometry args={[0.018, 0.0038, 6, 12, Math.PI]} />
          <meshStandardMaterial color="#A8615B" roughness={0.5} />
        </mesh>

        {/* Detailed Parted Hair + Low Traditional Bun */}
        <mesh position={[0, 0.022, -0.014]} scale={[0.96, 1.04, 1.02]}>
          <sphereGeometry args={[0.114, 16, 12, 0, Math.PI * 2, 0, Math.PI * 0.6]} />
          <meshStandardMaterial map={hairTex} roughness={0.74} />
        </mesh>
        {[-0.045, 0.045].map((bx, idx) => (
          <mesh
            key={bx}
            position={[bx, 0.068, 0.062]}
            rotation={[0.32, idx === 0 ? 0.35 : -0.35, idx === 0 ? 0.25 : -0.25]}
            scale={[1.2, 0.62, 0.7]}
          >
            <sphereGeometry args={[0.042, 10, 8]} />
            <meshStandardMaterial map={hairTex} roughness={0.72} />
          </mesh>
        ))}
        {/* Low Traditional Chignon Bun + Delicate Jasmine Accent */}
        <mesh position={[0, -0.022, -0.118]}>
          <sphereGeometry args={[0.052, 12, 10]} />
          <meshStandardMaterial map={hairTex} roughness={0.76} />
        </mesh>
        <mesh position={[0, 0.012, -0.105]} rotation={[0.4, 0, 0]}>
          <torusGeometry args={[0.042, 0.006, 5, 14, Math.PI]} />
          <meshStandardMaterial color="#FFF7EC" roughness={0.6} />
        </mesh>
      </group>

      {/* Articulated Left & Right Arms with Realistic Forearms, Palms & Fingers */}
      {[
        { ref: mArmLRef, x: -0.15, thumbX: 0.018 },
        { ref: mArmRRef, x: 0.15, thumbX: -0.018 },
      ].map(({ ref, x, thumbX }) => (
        <group key={x} ref={ref} position={[x, 0.415, 0]}>
          {/* Saree Blouse Sleeve */}
          <mesh position={[0, -0.065, 0]}>
            <capsuleGeometry args={[0.038, 0.09, 6, 10]} />
            <meshPhysicalMaterial map={sareeTex} roughness={0.66} sheen={0.4} sheenColor="#A6E0D2" />
          </mesh>
          {/* Natural Forearm */}
          <mesh position={[0, -0.195, 0.022]} rotation={[0.2, 0, 0]}>
            <capsuleGeometry args={[0.028, 0.13, 6, 10]} />
            <meshPhysicalMaterial map={skinTex} roughness={0.58} />
          </mesh>
          {/* Gold Bangle */}
          <mesh position={[0, -0.25, 0.034]} rotation={[Math.PI / 2 + 0.2, 0, 0]}>
            <torusGeometry args={[0.029, 0.004, 5, 14]} />
            <meshStandardMaterial color="#D6B779" metalness={0.8} roughness={0.22} />
          </mesh>
          {/* Articulated Hand + Thumb + Fingers */}
          <group position={[0, -0.285, 0.042]}>
            <mesh scale={[0.9, 0.55, 1.1]}>
              <sphereGeometry args={[0.025, 8, 8]} />
              <meshPhysicalMaterial map={skinTex} roughness={0.58} />
            </mesh>
            <mesh position={[thumbX, -0.005, 0.008]} rotation={[0.4, 0, thumbX > 0 ? -0.5 : 0.5]}>
              <capsuleGeometry args={[0.006, 0.018, 4, 6]} />
              <meshPhysicalMaterial map={skinTex} roughness={0.58} />
            </mesh>
            {[-0.012, -0.004, 0.004, 0.012].map((fx) => (
              <mesh key={fx} position={[fx, -0.022, 0.012]} rotation={[0.35, 0, 0]}>
                <capsuleGeometry args={[0.0048, 0.02, 4, 6]} />
                <meshPhysicalMaterial map={skinTex} roughness={0.58} />
              </mesh>
            ))}
          </group>
        </group>
      ))}
    </group>
  );
});

/**
 * Realistic Young Adult Indian Son with natural male proportions,
 * neat casual cotton shirt, dark trousers, realistic face & hair, and articulated hands.
 */
export const RealisticSon3D = memo(function RealisticSon3D({
  textures,
  sonRef,
  sonHeadRef,
  sArmLRef,
  sArmRRef,
  sLegLRef,
  sLegRRef,
  sLidLRef,
  sLidRRef,
}) {
  const { skinTex, irisTex, hairTex, shirtTex } = textures;

  return (
    <group ref={sonRef} position={[0.56, 0, 0.02]} rotation={[0, -0.55, 0]} scale={0.56}>
      {/* Articulated Trousers & Casual Shoes */}
      {[
        { ref: sLegLRef, x: -0.072 },
        { ref: sLegRRef, x: 0.072 },
      ].map(({ ref, x }) => (
        <group key={x} ref={ref} position={[x, 0.36, 0]}>
          <mesh position={[0, -0.165, 0]}>
            <capsuleGeometry args={[0.048, 0.25, 6, 10]} />
            <meshStandardMaterial color="#262C3A" roughness={0.78} />
          </mesh>
          <mesh position={[0, -0.32, 0.025]} scale={[0.85, 0.55, 1.35]}>
            <sphereGeometry args={[0.036, 8, 8]} />
            <meshStandardMaterial color="#3A2820" roughness={0.65} />
          </mesh>
        </group>
      ))}

      {/* Neat Casual Cotton Shirt Torso */}
      <RoundedBox args={[0.24, 0.34, 0.14]} radius={0.045} position={[0, 0.54, 0]}>
        <meshPhysicalMaterial map={shirtTex} roughness={0.74} sheen={0.22} sheenColor="#B6D0E8" />
      </RoundedBox>
      {/* Shirt Collar */}
      <mesh position={[0, 0.705, 0.008]} rotation={[Math.PI / 2, 0, 0]}>
        <torusGeometry args={[0.045, 0.009, 6, 16]} />
        <meshStandardMaterial color="#3D6385" roughness={0.72} />
      </mesh>
      {/* Natural Neck */}
      <mesh position={[0, 0.735, 0.006]}>
        <cylinderGeometry args={[0.036, 0.042, 0.06, 10]} />
        <meshPhysicalMaterial map={skinTex} roughness={0.58} sheen={0.2} sheenColor="#F4C7AA" />
      </mesh>

      {/* Realistic Young Adult Indian Male Head */}
      <group ref={sonHeadRef} position={[0, 0.83, 0.01]}>
        <mesh scale={[0.9, 1.08, 0.95]}>
          <sphereGeometry args={[0.108, 20, 16]} />
          <meshPhysicalMaterial map={skinTex} roughness={0.56} sheen={0.2} sheenColor="#F4C7AA" />
        </mesh>
        {/* Natural Nose Bridge & Tip */}
        <mesh position={[0, -0.008, 0.102]} scale={[0.85, 1.02, 1.08]}>
          <sphereGeometry args={[0.013, 8, 8]} />
          <meshPhysicalMaterial map={skinTex} roughness={0.56} />
        </mesh>
        {/* Small Natural Ears */}
        {[-0.095, 0.095].map((ex) => (
          <mesh key={ex} position={[ex, -0.004, -0.006]} scale={[0.45, 0.95, 0.65]}>
            <sphereGeometry args={[0.021, 8, 8]} />
            <meshPhysicalMaterial map={skinTex} roughness={0.6} />
          </mesh>
        ))}

        {/* Naturally Proportioned Eyes (Sclera + Dark Brown Iris + Eyelid) */}
        {[-0.034, 0.034].map((ex, idx) => (
          <group key={ex} position={[ex, 0.014, 0.09]}>
            <mesh>
              <sphereGeometry args={[0.014, 12, 10]} />
              <meshStandardMaterial color="#F7F2EC" roughness={0.22} />
            </mesh>
            <mesh position={[0, 0, 0.0124]}>
              <circleGeometry args={[0.0082, 14]} />
              <meshStandardMaterial map={irisTex} roughness={0.18} />
            </mesh>
            <mesh position={[0, 0.0068, 0.0068]} rotation={[0.2, 0, 0]}>
              <torusGeometry args={[0.0126, 0.0018, 4, 10, Math.PI]} />
              <meshStandardMaterial color="#18100C" roughness={0.7} />
            </mesh>
            <mesh
              ref={idx === 0 ? sLidLRef : sLidRRef}
              position={[0, 0.0015, 0.002]}
              scale={[1.05, 0.08, 1.05]}
            >
              <sphereGeometry args={[0.015, 10, 8]} />
              <meshPhysicalMaterial map={skinTex} roughness={0.58} />
            </mesh>
          </group>
        ))}

        {/* Natural Male Eyebrows */}
        <mesh position={[-0.034, 0.035, 0.095]} rotation={[0, 0, 0.04]}>
          <boxGeometry args={[0.029, 0.005, 0.004]} />
          <meshStandardMaterial color="#1C1410" roughness={0.82} />
        </mesh>
        <mesh position={[0.034, 0.035, 0.095]} rotation={[0, 0, -0.04]}>
          <boxGeometry args={[0.029, 0.005, 0.004]} />
          <meshStandardMaterial color="#1C1410" roughness={0.82} />
        </mesh>

        {/* Gentle Happy Smile */}
        <mesh position={[0, -0.04, 0.096]} rotation={[0.1, 0, Math.PI]}>
          <torusGeometry args={[0.018, 0.0038, 6, 12, Math.PI]} />
          <meshStandardMaterial color="#9E5F58" roughness={0.52} />
        </mesh>

        {/* Neat Short Textured Young Adult Male Hair */}
        <mesh position={[0, 0.025, -0.012]} scale={[0.98, 1.04, 1.02]}>
          <sphereGeometry args={[0.111, 16, 12, 0, Math.PI * 2, 0, Math.PI * 0.56]} />
          <meshStandardMaterial map={hairTex} roughness={0.76} />
        </mesh>
        <mesh position={[-0.018, 0.088, 0.042]} rotation={[0.25, 0.2, 0.1]} scale={[1.25, 0.55, 0.85]}>
          <sphereGeometry args={[0.052, 10, 8]} />
          <meshStandardMaterial map={hairTex} roughness={0.75} />
        </mesh>
      </group>

      {/* Articulated Arms with Shirt Sleeves, Forearms, Palms & Fingers */}
      {[
        { ref: sArmLRef, x: -0.155, thumbX: 0.018 },
        { ref: sArmRRef, x: 0.155, thumbX: -0.018 },
      ].map(({ ref, x, thumbX }) => (
        <group key={x} ref={ref} position={[x, 0.655, 0]}>
          <mesh position={[0, -0.075, 0]}>
            <capsuleGeometry args={[0.036, 0.11, 6, 10]} />
            <meshPhysicalMaterial map={shirtTex} roughness={0.74} />
          </mesh>
          <mesh position={[0, -0.195, 0.02]} rotation={[0.18, 0, 0]}>
            <capsuleGeometry args={[0.028, 0.125, 6, 10]} />
            <meshPhysicalMaterial map={skinTex} roughness={0.58} />
          </mesh>
          <group position={[0, -0.28, 0.038]}>
            <mesh scale={[0.9, 0.55, 1.1]}>
              <sphereGeometry args={[0.024, 8, 8]} />
              <meshPhysicalMaterial map={skinTex} roughness={0.58} />
            </mesh>
            <mesh position={[thumbX, -0.005, 0.008]} rotation={[0.4, 0, thumbX > 0 ? -0.5 : 0.5]}>
              <capsuleGeometry args={[0.0055, 0.017, 4, 6]} />
              <meshPhysicalMaterial map={skinTex} roughness={0.58} />
            </mesh>
            {[-0.011, -0.0035, 0.0035, 0.011].map((fx) => (
              <mesh key={fx} position={[fx, -0.021, 0.011]} rotation={[0.35, 0, 0]}>
                <capsuleGeometry args={[0.0045, 0.019, 4, 6]} />
                <meshPhysicalMaterial map={skinTex} roughness={0.58} />
              </mesh>
            ))}
          </group>
        </group>
      ))}
    </group>
  );
});
