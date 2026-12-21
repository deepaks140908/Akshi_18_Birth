import { memo, useEffect, useMemo } from 'react';
import { RoundedBox } from '@react-three/drei';
import * as THREE from 'three';

/**
 * Generates lightweight, cached procedural textures for realistic child skin,
 * natural hazel-brown iris, fine hair strands, and embroidered royal dress fabric.
 * Optimized for Intel Core i3 / 8GB RAM / integrated graphics (256x256 maps).
 */
function createPrincessTextures() {
  // 1. Natural child skin texture with subtle cheek warmth
  const skinCanvas = document.createElement('canvas');
  skinCanvas.width = 256;
  skinCanvas.height = 256;
  const sCtx = skinCanvas.getContext('2d');
  sCtx.fillStyle = '#ECC3A8';
  sCtx.fillRect(0, 0, 256, 256);
  const skinGrad = sCtx.createRadialGradient(128, 128, 24, 128, 128, 128);
  skinGrad.addColorStop(0, 'rgba(246, 212, 190, 0.42)');
  skinGrad.addColorStop(1, 'rgba(218, 168, 138, 0.25)');
  sCtx.fillStyle = skinGrad;
  sCtx.fillRect(0, 0, 256, 256);
  // Subtle organic skin grain
  for (let i = 0; i < 900; i += 1) {
    const x = (i * 73) % 256;
    const y = (i * 137) % 256;
    sCtx.fillStyle = i % 2 === 0 ? 'rgba(255,235,220,0.06)' : 'rgba(180,120,95,0.05)';
    sCtx.fillRect(x, y, 2, 2);
  }
  const skinTex = new THREE.CanvasTexture(skinCanvas);
  skinTex.colorSpace = THREE.SRGBColorSpace;

  // 2. Realistic human hazel-brown iris texture
  const irisCanvas = document.createElement('canvas');
  irisCanvas.width = 128;
  irisCanvas.height = 128;
  const iCtx = irisCanvas.getContext('2d');
  iCtx.fillStyle = '#3B2316';
  iCtx.fillRect(0, 0, 128, 128);
  const irisGrad = iCtx.createRadialGradient(64, 64, 10, 64, 64, 60);
  irisGrad.addColorStop(0, '#120B08');
  irisGrad.addColorStop(0.32, '#120B08');
  irisGrad.addColorStop(0.36, '#6E452C');
  irisGrad.addColorStop(0.75, '#4A2C1B');
  irisGrad.addColorStop(1, '#24140C');
  iCtx.fillStyle = irisGrad;
  iCtx.fillRect(0, 0, 128, 128);
  // Fine radial iris fibers
  iCtx.strokeStyle = 'rgba(165, 118, 82, 0.35)';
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

  // 3. Detailed chestnut hair strand texture
  const hairCanvas = document.createElement('canvas');
  hairCanvas.width = 256;
  hairCanvas.height = 256;
  const hCtx = hairCanvas.getContext('2d');
  hCtx.fillStyle = '#2F1D14';
  hCtx.fillRect(0, 0, 256, 256);
  for (let x = 0; x < 256; x += 2) {
    const shade = (x * 19) % 3 === 0 ? '#4A2F21' : (x * 7) % 2 === 0 ? '#24150E' : '#3B251A';
    hCtx.fillStyle = shade;
    hCtx.fillRect(x, 0, 1, 256);
  }
  const hairGrad = hCtx.createLinearGradient(0, 0, 0, 256);
  hairGrad.addColorStop(0, 'rgba(255,225,195,0.1)');
  hairGrad.addColorStop(0.5, 'rgba(255,225,195,0.0)');
  hairGrad.addColorStop(1, 'rgba(20,10,6,0.22)');
  hCtx.fillStyle = hairGrad;
  hCtx.fillRect(0, 0, 256, 256);
  const hairTex = new THREE.CanvasTexture(hairCanvas);
  hairTex.colorSpace = THREE.SRGBColorSpace;
  hairTex.wrapS = THREE.RepeatWrapping;
  hairTex.wrapT = THREE.RepeatWrapping;

  // 4. Royal silk/satin gown fabric texture with subtle folds & gold stitching
  const dressCanvas = document.createElement('canvas');
  dressCanvas.width = 256;
  dressCanvas.height = 256;
  const dCtx = dressCanvas.getContext('2d');
  dCtx.fillStyle = '#E8C5BE';
  dCtx.fillRect(0, 0, 256, 256);
  for (let x = 0; x < 256; x += 12) {
    const fold = dCtx.createLinearGradient(x, 0, x + 12, 0);
    fold.addColorStop(0, 'rgba(255, 246, 240, 0.22)');
    fold.addColorStop(0.5, 'rgba(186, 128, 122, 0.14)');
    fold.addColorStop(1, 'rgba(255, 246, 240, 0.18)');
    dCtx.fillStyle = fold;
    dCtx.fillRect(x, 0, 12, 256);
  }
  // Subtle embroidered gold hem stitching
  dCtx.strokeStyle = 'rgba(214, 183, 121, 0.78)';
  dCtx.lineWidth = 2;
  dCtx.setLineDash([4, 3]);
  dCtx.beginPath();
  dCtx.moveTo(0, 236);
  dCtx.lineTo(256, 236);
  dCtx.stroke();
  const dressTex = new THREE.CanvasTexture(dressCanvas);
  dressTex.colorSpace = THREE.SRGBColorSpace;

  return { skinTex, irisTex, hairTex, dressTex };
}

/**
 * Highly realistic 3D human child princess sitting on the play mat.
 * Natural human child proportions, articulated hands & fingers, realistic eyes,
 * eyebrows, mouth expression, braided royal hairstyle, and delicate gold tiara.
 */
const RealisticPrincess3D = memo(function RealisticPrincess3D({
  bodyRef,
  torsoRef,
  headRef,
  armLRef,
  armRRef,
  forearmLRef,
  forearmRRef,
  fingersLRef,
  fingersRRef,
  lidLRef,
  lidRRef,
  browLRef,
  browRRef,
  mouthRef,
}) {
  const { skinTex, irisTex, hairTex, dressTex } = useMemo(() => createPrincessTextures(), []);

  useEffect(() => {
    return () => {
      skinTex.dispose();
      irisTex.dispose();
      hairTex.dispose();
      dressTex.dispose();
    };
  }, [skinTex, irisTex, hairTex, dressTex]);

  return (
    <group ref={bodyRef} position={[0, 0.036, -0.15]}>
      {/* Seated Legs (Natural toddler/child posture resting on play mat) */}
      {[
        { side: -1, thighRotY: 0.42, calfRotY: -0.65 },
        { side: 1, thighRotY: -0.42, calfRotY: 0.65 },
      ].map(({ side, thighRotY, calfRotY }) => (
        <group
          key={side}
          position={[side * 0.055, 0.038, 0.05]}
          rotation={[0, thighRotY, 0]}
        >
          {/* Thigh */}
          <mesh position={[0, 0, 0.065]} rotation={[Math.PI / 2, 0, 0]}>
            <capsuleGeometry args={[0.032, 0.085, 6, 10]} />
            <meshPhysicalMaterial map={dressTex} roughness={0.65} sheen={0.45} sheenColor="#FFF4EA" />
          </mesh>
          {/* Lower leg / Calf resting on mat */}
          <group position={[0, -0.004, 0.125]} rotation={[0, calfRotY, 0]}>
            <mesh position={[0, 0, 0.05]} rotation={[Math.PI / 2, 0, 0]}>
              <capsuleGeometry args={[0.023, 0.065, 6, 10]} />
              <meshPhysicalMaterial map={skinTex} roughness={0.58} sheen={0.25} sheenColor="#FFD6C4" />
            </mesh>
            {/* Delicate Royal Slipper */}
            <mesh position={[0, -0.003, 0.095]} scale={[0.9, 0.65, 1.35]}>
              <sphereGeometry args={[0.022, 10, 8]} />
              <meshStandardMaterial color="#D6B779" metalness={0.35} roughness={0.4} />
            </mesh>
          </group>
        </group>
      ))}

      {/* Flowing Royal Princess Skirt Resting Naturally on the Mat */}
      <mesh position={[0, 0.052, 0.025]} scale={[1.18, 0.92, 1.08]}>
        <cylinderGeometry args={[0.062, 0.165, 0.105, 22]} />
        <meshPhysicalMaterial
          map={dressTex}
          roughness={0.64}
          sheen={0.55}
          sheenColor="#FFF4EA"
        />
      </mesh>
      {/* Subtle Silk Overskirt Peplum & Gold Waist Sash */}
      <mesh position={[0, 0.092, 0.012]} scale={[1.08, 0.85, 1.04]}>
        <cylinderGeometry args={[0.058, 0.115, 0.05, 18]} />
        <meshPhysicalMaterial color="#F7ECE2" roughness={0.55} sheen={0.6} sheenColor="#FFFFFF" />
      </mesh>

      {/* Upper Body / Torso (Articulated for natural leaning & breathing) */}
      <group ref={torsoRef} position={[0, 0.095, 0]}>
        {/* Gold Satin Waist Ribbon */}
        <mesh position={[0, 0.008, 0]} rotation={[Math.PI / 2, 0, 0]}>
          <torusGeometry args={[0.056, 0.007, 6, 20]} />
          <meshStandardMaterial color="#D6B779" metalness={0.55} roughness={0.32} />
        </mesh>

        {/* Tailored Princess Bodice */}
        <RoundedBox args={[0.115, 0.135, 0.075]} radius={0.026} position={[0, 0.078, 0]}>
          <meshPhysicalMaterial map={dressTex} roughness={0.6} sheen={0.5} sheenColor="#FFF4EA" />
        </RoundedBox>
        {/* Delicate Lace Collar Trim */}
        <mesh position={[0, 0.138, 0.006]} rotation={[Math.PI / 2, 0, 0]}>
          <torusGeometry args={[0.036, 0.0055, 6, 16]} />
          <meshStandardMaterial color="#FFF7EE" roughness={0.65} />
        </mesh>

        {/* Natural Neck */}
        <mesh position={[0, 0.158, 0.004]}>
          <cylinderGeometry args={[0.021, 0.025, 0.042, 10]} />
          <meshPhysicalMaterial map={skinTex} roughness={0.58} sheen={0.25} sheenColor="#FFD6C4" />
        </mesh>

        {/* Realistic Human Child Head */}
        <group ref={headRef} position={[0, 0.215, 0.008]}>
          {/* Natural Oval Cranium & Jawline */}
          <mesh scale={[0.92, 1.05, 0.96]}>
            <sphereGeometry args={[0.068, 20, 16]} />
            <meshPhysicalMaterial map={skinTex} roughness={0.56} sheen={0.28} sheenColor="#FFD6C4" />
          </mesh>
          {/* Soft Natural Cheek Warmth */}
          {[-0.034, 0.034].map((cx) => (
            <mesh key={cx} position={[cx, -0.012, 0.052]} scale={[1.1, 0.75, 0.5]}>
              <sphereGeometry args={[0.016, 8, 8]} />
              <meshStandardMaterial color="#E69E92" roughness={0.75} transparent opacity={0.38} />
            </mesh>
          ))}

          {/* Natural Nose Bridge & Tip */}
          <mesh position={[0, -0.006, 0.066]} scale={[0.85, 0.95, 1.05]}>
            <sphereGeometry args={[0.0085, 8, 8]} />
            <meshPhysicalMaterial map={skinTex} roughness={0.56} />
          </mesh>

          {/* Small Natural Ears */}
          {[-0.062, 0.062].map((ex) => (
            <mesh key={ex} position={[ex, -0.002, -0.005]} scale={[0.45, 0.95, 0.65]}>
              <sphereGeometry args={[0.016, 8, 8]} />
              <meshPhysicalMaterial map={skinTex} roughness={0.6} />
            </mesh>
          ))}

          {/* Realistic Proportioned Eyes (Sclera + Hazel-Brown Iris + Eyelids) */}
          {[-0.023, 0.023].map((ex, idx) => (
            <group key={ex} position={[ex, 0.008, 0.057]}>
              {/* Sclera */}
              <mesh>
                <sphereGeometry args={[0.0105, 12, 10]} />
                <meshStandardMaterial color="#F8F4EF" roughness={0.22} />
              </mesh>
              {/* Hazel-Brown Iris Disc */}
              <mesh position={[0, 0, 0.0092]}>
                <circleGeometry args={[0.0062, 14]} />
                <meshStandardMaterial map={irisTex} roughness={0.18} />
              </mesh>
              {/* Upper Eyelash Line */}
              <mesh position={[0, 0.0055, 0.005]} rotation={[0.2, 0, 0]}>
                <torusGeometry args={[0.0095, 0.0012, 4, 10, Math.PI]} />
                <meshStandardMaterial color="#24150E" roughness={0.7} />
              </mesh>
              {/* Natural Blinking Eyelid */}
              <mesh
                ref={idx === 0 ? lidLRef : lidRRef}
                position={[0, 0.001, 0.0012]}
                scale={[1.05, 0.08, 1.05]}
              >
                <sphereGeometry args={[0.011, 10, 8]} />
                <meshPhysicalMaterial map={skinTex} roughness={0.58} />
              </mesh>
            </group>
          ))}

          {/* Natural Eyebrows (Animated for surprise & smile) */}
          <mesh ref={browLRef} position={[-0.023, 0.024, 0.061]} rotation={[0, 0, 0.08]}>
            <boxGeometry args={[0.018, 0.0028, 0.003]} />
            <meshStandardMaterial color="#362016" roughness={0.8} />
          </mesh>
          <mesh ref={browRRef} position={[0.023, 0.024, 0.061]} rotation={[0, 0, -0.08]}>
            <boxGeometry args={[0.018, 0.0028, 0.003]} />
            <meshStandardMaterial color="#362016" roughness={0.8} />
          </mesh>

          {/* Soft Natural Lips / Smile (Scales slightly open on surprise) */}
          <mesh ref={mouthRef} position={[0, -0.028, 0.061]} rotation={[0.1, 0, Math.PI]}>
            <torusGeometry args={[0.011, 0.0026, 6, 12, Math.PI]} />
            <meshStandardMaterial color="#C57770" roughness={0.48} />
          </mesh>

          {/* Detailed Natural Hairstyle (Parted Crown, Side Strands & Braided Back) */}
          <group>
            {/* Base Hair Volume */}
            <mesh position={[0, 0.014, -0.01]} scale={[0.98, 1.02, 1.02]}>
              <sphereGeometry args={[0.07, 16, 12, 0, Math.PI * 2, 0, Math.PI * 0.62]} />
              <meshStandardMaterial map={hairTex} roughness={0.72} />
            </mesh>
            {/* Soft Parted Bangs Framing Forehead */}
            {[-0.026, 0.026].map((bx, idx) => (
              <mesh
                key={bx}
                position={[bx, 0.044, 0.042]}
                rotation={[0.35, idx === 0 ? 0.35 : -0.35, idx === 0 ? 0.28 : -0.28]}
                scale={[1.2, 0.65, 0.7]}
              >
                <sphereGeometry args={[0.028, 10, 8]} />
                <meshStandardMaterial map={hairTex} roughness={0.7} />
              </mesh>
            ))}
            {/* Side Hair Strands Over Shoulders */}
            {[-0.056, 0.056].map((sx, idx) => (
              <mesh
                key={sx}
                position={[sx, -0.045, -0.012]}
                rotation={[0.12, 0, idx === 0 ? 0.14 : -0.14]}
              >
                <capsuleGeometry args={[0.018, 0.095, 5, 8]} />
                <meshStandardMaterial map={hairTex} roughness={0.72} />
              </mesh>
            ))}
            {/* Half-Up Braided Back Lock */}
            <mesh position={[0, -0.042, -0.058]} rotation={[0.18, 0, 0]}>
              <capsuleGeometry args={[0.032, 0.11, 6, 10]} />
              <meshStandardMaterial map={hairTex} roughness={0.74} />
            </mesh>
          </group>

          {/* Delicate Royal Gold Tiara with Pearl & Ruby Accents */}
          <group position={[0, 0.064, 0.022]} rotation={[-0.25, 0, 0]}>
            <mesh rotation={[Math.PI / 2, 0, 0]}>
              <torusGeometry args={[0.038, 0.0028, 6, 20, Math.PI]} />
              <meshStandardMaterial color="#D6B779" metalness={0.88} roughness={0.2} />
            </mesh>
            <mesh position={[0, 0.012, 0.036]}>
              <octahedronGeometry args={[0.0065, 0]} />
              <meshStandardMaterial color="#B83B4E" metalness={0.4} roughness={0.18} />
            </mesh>
            {[-0.016, 0.016].map((px) => (
              <mesh key={px} position={[px, 0.008, 0.033]}>
                <sphereGeometry args={[0.0032, 6, 6]} />
                <meshStandardMaterial color="#FFF7EC" roughness={0.25} />
              </mesh>
            ))}
          </group>
        </group>

        {/* Articulated Left Arm, Forearm & Hand with Fingers */}
        <group ref={armLRef} position={[-0.072, 0.115, 0.005]}>
          {/* Puff Sleeve */}
          <mesh position={[0, -0.012, 0]}>
            <sphereGeometry args={[0.024, 10, 8]} />
            <meshPhysicalMaterial map={dressTex} roughness={0.62} sheen={0.5} sheenColor="#FFF4EA" />
          </mesh>
          {/* Upper Arm */}
          <mesh position={[0, -0.045, 0.005]}>
            <capsuleGeometry args={[0.014, 0.055, 5, 8]} />
            <meshPhysicalMaterial map={skinTex} roughness={0.58} />
          </mesh>
          {/* Elbow + Forearm + Articulated Hand */}
          <group ref={forearmLRef} position={[0, -0.082, 0.008]}>
            <mesh position={[0, -0.035, 0.018]} rotation={[0.45, 0, 0]}>
              <capsuleGeometry args={[0.012, 0.052, 5, 8]} />
              <meshPhysicalMaterial map={skinTex} roughness={0.58} />
            </mesh>
            {/* Palm + Thumb + Fingers */}
            <group position={[0, -0.068, 0.042]}>
              <mesh scale={[0.9, 0.6, 1.1]}>
                <sphereGeometry args={[0.014, 8, 8]} />
                <meshPhysicalMaterial map={skinTex} roughness={0.58} />
              </mesh>
              <mesh position={[0.011, 0.002, 0.004]} rotation={[0.3, 0, -0.6]}>
                <capsuleGeometry args={[0.0035, 0.01, 4, 6]} />
                <meshPhysicalMaterial map={skinTex} roughness={0.58} />
              </mesh>
              <group ref={fingersLRef} position={[0, -0.002, 0.012]}>
                {[-0.007, -0.002, 0.003, 0.008].map((fx) => (
                  <mesh key={fx} position={[fx, 0, 0.007]} rotation={[Math.PI / 2, 0, 0]}>
                    <capsuleGeometry args={[0.0028, 0.011, 4, 6]} />
                    <meshPhysicalMaterial map={skinTex} roughness={0.58} />
                  </mesh>
                ))}
              </group>
            </group>
          </group>
        </group>

        {/* Articulated Right Arm, Forearm & Hand with Fingers */}
        <group ref={armRRef} position={[0.072, 0.115, 0.005]}>
          {/* Puff Sleeve */}
          <mesh position={[0, -0.012, 0]}>
            <sphereGeometry args={[0.024, 10, 8]} />
            <meshPhysicalMaterial map={dressTex} roughness={0.62} sheen={0.5} sheenColor="#FFF4EA" />
          </mesh>
          {/* Upper Arm */}
          <mesh position={[0, -0.045, 0.005]}>
            <capsuleGeometry args={[0.014, 0.055, 5, 8]} />
            <meshPhysicalMaterial map={skinTex} roughness={0.58} />
          </mesh>
          {/* Elbow + Forearm + Articulated Hand */}
          <group ref={forearmRRef} position={[0, -0.082, 0.008]}>
            <mesh position={[0, -0.035, 0.018]} rotation={[0.45, 0, 0]}>
              <capsuleGeometry args={[0.012, 0.052, 5, 8]} />
              <meshPhysicalMaterial map={skinTex} roughness={0.58} />
            </mesh>
            {/* Palm + Thumb + Fingers */}
            <group position={[0, -0.068, 0.042]}>
              <mesh scale={[0.9, 0.6, 1.1]}>
                <sphereGeometry args={[0.014, 8, 8]} />
                <meshPhysicalMaterial map={skinTex} roughness={0.58} />
              </mesh>
              <mesh position={[-0.011, 0.002, 0.004]} rotation={[0.3, 0, 0.6]}>
                <capsuleGeometry args={[0.0035, 0.01, 4, 6]} />
                <meshPhysicalMaterial map={skinTex} roughness={0.58} />
              </mesh>
              <group ref={fingersRRef} position={[0, -0.002, 0.012]}>
                {[-0.008, -0.003, 0.002, 0.007].map((fx) => (
                  <mesh key={fx} position={[fx, 0, 0.007]} rotation={[Math.PI / 2, 0, 0]}>
                    <capsuleGeometry args={[0.0028, 0.011, 4, 6]} />
                    <meshPhysicalMaterial map={skinTex} roughness={0.58} />
                  </mesh>
                ))}
              </group>
            </group>
          </group>
        </group>
      </group>
    </group>
  );
});

export default RealisticPrincess3D;
