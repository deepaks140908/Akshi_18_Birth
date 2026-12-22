import { memo, useEffect, useMemo } from 'react';
import * as THREE from 'three';

/**
 * Creates sculpted anatomical Three.js geometries (LatheGeometry, TubeGeometry, ExtrudeGeometry)
 * so Mother and Son have genuine human head/jaw/chin, contoured torso/waist/shoulders,
 * curved saree pallu, and pleated folds instead of boxy/spherical primitives.
 */
function createSculptedHumanGeometries() {
  // 1. Adult Female Head Profile (chin -> jawline -> cheek -> temple -> crown)
  const femaleHeadPts = [
    new THREE.Vector2(0.0, -0.105),
    new THREE.Vector2(0.032, -0.098),
    new THREE.Vector2(0.064, -0.072),
    new THREE.Vector2(0.084, -0.03),
    new THREE.Vector2(0.088, 0.015),
    new THREE.Vector2(0.086, 0.055),
    new THREE.Vector2(0.072, 0.09),
    new THREE.Vector2(0.042, 0.112),
    new THREE.Vector2(0.0, 0.118),
  ];
  const femaleHeadGeo = new THREE.LatheGeometry(femaleHeadPts, 24);

  // 2. Young Adult Male Head Profile (broader jaw & defined chin)
  const maleHeadPts = [
    new THREE.Vector2(0.0, -0.108),
    new THREE.Vector2(0.04, -0.098),
    new THREE.Vector2(0.074, -0.068),
    new THREE.Vector2(0.088, -0.025),
    new THREE.Vector2(0.09, 0.02),
    new THREE.Vector2(0.087, 0.06),
    new THREE.Vector2(0.072, 0.094),
    new THREE.Vector2(0.04, 0.114),
    new THREE.Vector2(0.0, 0.12),
  ];
  const maleHeadGeo = new THREE.LatheGeometry(maleHeadPts, 24);

  // Helper to build exact-fit full-coverage hair shells (crown + back/sides) from a head profile
  const buildHairGeos = (headPts, offsetR = 0.0075, offsetY = 0.006, backPhiStart = 0.36 * Math.PI) => {
    const crownPts = [
      new THREE.Vector2(headPts[5].x + offsetR, 0.048),
      ...headPts.slice(5).map((p) => new THREE.Vector2(p.x === 0 ? 0 : p.x + offsetR, p.y + offsetY)),
    ];
    const crownGeo = new THREE.LatheGeometry(crownPts, 24);

    const backPts = [
      new THREE.Vector2(headPts[2].x + offsetR, headPts[2].y),
      ...headPts.slice(3).map((p) => new THREE.Vector2(p.x === 0 ? 0 : p.x + offsetR, p.y + offsetY)),
    ];
    const backPhiLength = Math.PI * 2 - backPhiStart * 2;
    const backGeo = new THREE.LatheGeometry(backPts, 24, backPhiStart, backPhiLength);
    return { crownGeo, backGeo };
  };

  const { crownGeo: femaleCrownHairGeo, backGeo: femaleBackHairGeo } = buildHairGeos(
    femaleHeadPts,
    0.0075,
    0.006,
    0.35 * Math.PI
  );
  const { crownGeo: maleCrownHairGeo, backGeo: maleBackHairGeo } = buildHairGeos(
    maleHeadPts,
    0.0075,
    0.006,
    0.38 * Math.PI
  );

  // 3. Sculpted Female Torso (hips -> tailored waist -> chest -> shoulders)
  const femaleTorsoPts = [
    new THREE.Vector2(0.0, 0.0),
    new THREE.Vector2(0.098, 0.01),
    new THREE.Vector2(0.092, 0.06),
    new THREE.Vector2(0.074, 0.13),
    new THREE.Vector2(0.088, 0.21),
    new THREE.Vector2(0.102, 0.27),
    new THREE.Vector2(0.088, 0.31),
    new THREE.Vector2(0.036, 0.33),
    new THREE.Vector2(0.0, 0.335),
  ];
  const femaleTorsoGeo = new THREE.LatheGeometry(femaleTorsoPts, 22);

  // 4. Sculpted Male Torso (waist -> tapered ribcage -> broader shoulders)
  const maleTorsoPts = [
    new THREE.Vector2(0.0, 0.0),
    new THREE.Vector2(0.094, 0.01),
    new THREE.Vector2(0.09, 0.09),
    new THREE.Vector2(0.102, 0.18),
    new THREE.Vector2(0.116, 0.27),
    new THREE.Vector2(0.102, 0.32),
    new THREE.Vector2(0.04, 0.34),
    new THREE.Vector2(0.0, 0.345),
  ];
  const maleTorsoGeo = new THREE.LatheGeometry(maleTorsoPts, 22);

  // 5. Curved Saree Pallu Drape (flowing from waist across chest & over left shoulder)
  const palluCurve = new THREE.CatmullRomCurve3([
    new THREE.Vector3(0.075, 0.04, 0.068),
    new THREE.Vector3(0.015, 0.15, 0.085),
    new THREE.Vector3(-0.045, 0.27, 0.072),
    new THREE.Vector3(-0.065, 0.335, 0.015),
    new THREE.Vector3(-0.055, 0.28, -0.068),
    new THREE.Vector3(-0.04, 0.15, -0.082),
  ]);
  const palluGeo = new THREE.TubeGeometry(palluCurve, 22, 0.036, 8, false);

  // 6. Natural Curved Eyebrow
  const browCurve = new THREE.CatmullRomCurve3([
    new THREE.Vector3(-0.016, -0.002, 0.0),
    new THREE.Vector3(0.0, 0.0035, 0.002),
    new THREE.Vector3(0.016, -0.001, -0.001),
  ]);
  const browGeo = new THREE.TubeGeometry(browCurve, 8, 0.0026, 5, false);

  // 7. Curved Hair Lock for Natural Parted Waves
  const hairLockCurve = new THREE.CatmullRomCurve3([
    new THREE.Vector3(0.0, 0.04, 0.055),
    new THREE.Vector3(0.055, 0.025, 0.042),
    new THREE.Vector3(0.082, -0.02, 0.005),
    new THREE.Vector3(0.065, -0.055, -0.055),
  ]);
  const hairLockGeo = new THREE.TubeGeometry(hairLockCurve, 14, 0.024, 7, false);

  return {
    femaleHeadGeo,
    maleHeadGeo,
    femaleCrownHairGeo,
    femaleBackHairGeo,
    maleCrownHairGeo,
    maleBackHairGeo,
    femaleTorsoGeo,
    maleTorsoGeo,
    palluGeo,
    browGeo,
    hairLockGeo,
  };
}

/**
 * Generates high-detail 512x512 procedural textures for natural Indian skin,
 * detailed iris, hair strands, crimson-gold Kanjeevaram silk saree, and linen shirt.
 */
function createMotherSonTextures() {
  // 1. Realistic Indian Skin Texture (512x512 with subtle pore grain & cheek warmth)
  const skinCanvas = document.createElement('canvas');
  skinCanvas.width = 512;
  skinCanvas.height = 512;
  const sCtx = skinCanvas.getContext('2d');
  sCtx.fillStyle = '#D7A07D';
  sCtx.fillRect(0, 0, 512, 512);
  const skinGrad = sCtx.createRadialGradient(256, 256, 40, 256, 256, 256);
  skinGrad.addColorStop(0, 'rgba(235, 186, 152, 0.42)');
  skinGrad.addColorStop(1, 'rgba(176, 120, 92, 0.28)');
  sCtx.fillStyle = skinGrad;
  sCtx.fillRect(0, 0, 512, 512);
  for (let i = 0; i < 2400; i += 1) {
    const x = (i * 113) % 512;
    const y = (i * 197) % 512;
    sCtx.fillStyle = i % 2 === 0 ? 'rgba(255,226,204,0.055)' : 'rgba(142,88,65,0.055)';
    sCtx.fillRect(x, y, 2, 2);
  }
  const skinTex = new THREE.CanvasTexture(skinCanvas);
  skinTex.colorSpace = THREE.SRGBColorSpace;

  // 2. Realistic Dark-Brown Human Iris Texture
  const irisCanvas = document.createElement('canvas');
  irisCanvas.width = 128;
  irisCanvas.height = 128;
  const iCtx = irisCanvas.getContext('2d');
  iCtx.fillStyle = '#24140D';
  iCtx.fillRect(0, 0, 128, 128);
  const irisGrad = iCtx.createRadialGradient(64, 64, 10, 64, 64, 60);
  irisGrad.addColorStop(0, '#0D0705');
  irisGrad.addColorStop(0.32, '#0D0705');
  irisGrad.addColorStop(0.36, '#5A3622');
  irisGrad.addColorStop(0.76, '#361E13');
  irisGrad.addColorStop(1, '#180D08');
  iCtx.fillStyle = irisGrad;
  iCtx.fillRect(0, 0, 128, 128);
  iCtx.strokeStyle = 'rgba(146, 98, 66, 0.36)';
  iCtx.lineWidth = 1;
  for (let a = 0; a < 42; a += 1) {
    const ang = (a / 42) * Math.PI * 2;
    iCtx.beginPath();
    iCtx.moveTo(64 + Math.cos(ang) * 22, 64 + Math.sin(ang) * 22);
    iCtx.lineTo(64 + Math.cos(ang) * 56, 64 + Math.sin(ang) * 56);
    iCtx.stroke();
  }
  const irisTex = new THREE.CanvasTexture(irisCanvas);
  irisTex.colorSpace = THREE.SRGBColorSpace;

  // 3. Fine Hair Strand Texture (512x512)
  const hairCanvas = document.createElement('canvas');
  hairCanvas.width = 512;
  hairCanvas.height = 512;
  const hCtx = hairCanvas.getContext('2d');
  hCtx.fillStyle = '#1B1310';
  hCtx.fillRect(0, 0, 512, 512);
  for (let x = 0; x < 512; x += 2) {
    hCtx.fillStyle = (x * 19) % 3 === 0 ? '#2F221C' : (x * 7) % 2 === 0 ? '#120C0A' : '#241914';
    hCtx.fillRect(x, 0, 1, 512);
  }
  const hairTex = new THREE.CanvasTexture(hairCanvas);
  hairTex.colorSpace = THREE.SRGBColorSpace;
  hairTex.wrapS = THREE.RepeatWrapping;
  hairTex.wrapT = THREE.RepeatWrapping;

  // 4. Royal Ivory & Crimson-Gold Kanjeevaram Silk Saree Texture (512x512)
  const sareeCanvas = document.createElement('canvas');
  sareeCanvas.width = 512;
  sareeCanvas.height = 512;
  const srCtx = sareeCanvas.getContext('2d');
  srCtx.fillStyle = '#F3E4CE';
  srCtx.fillRect(0, 0, 512, 512);
  // Subtle pleated silk vertical shading
  for (let x = 0; x < 512; x += 24) {
    const fold = srCtx.createLinearGradient(x, 0, x + 24, 0);
    fold.addColorStop(0, 'rgba(255, 250, 242, 0.35)');
    fold.addColorStop(0.5, 'rgba(188, 158, 124, 0.22)');
    fold.addColorStop(1, 'rgba(255, 250, 242, 0.28)');
    srCtx.fillStyle = fold;
    srCtx.fillRect(x, 0, 24, 512);
  }
  // Delicate gold zari dots across saree body
  srCtx.fillStyle = 'rgba(204, 162, 86, 0.42)';
  for (let y = 32; y < 410; y += 44) {
    for (let x = 22; x < 512; x += 44) {
      srCtx.beginPath();
      srCtx.arc(x + ((y / 44) % 2) * 22, y, 3, 0, Math.PI * 2);
      srCtx.fill();
    }
  }
  // Rich crimson & gold zari border at bottom
  srCtx.fillStyle = '#8E2438';
  srCtx.fillRect(0, 424, 512, 88);
  srCtx.fillStyle = '#D6B779';
  srCtx.fillRect(0, 424, 512, 10);
  srCtx.fillRect(0, 492, 512, 8);
  const sareeTex = new THREE.CanvasTexture(sareeCanvas);
  sareeTex.colorSpace = THREE.SRGBColorSpace;

  // 5. Crisp Cream-Beige Woven Linen Shirt Texture for Son
  const shirtCanvas = document.createElement('canvas');
  shirtCanvas.width = 256;
  shirtCanvas.height = 256;
  const shCtx = shirtCanvas.getContext('2d');
  shCtx.fillStyle = '#DFD4BE';
  shCtx.fillRect(0, 0, 256, 256);
  for (let y = 0; y < 256; y += 3) {
    shCtx.fillStyle = y % 6 === 0 ? 'rgba(255,252,245,0.18)' : 'rgba(135,120,96,0.08)';
    shCtx.fillRect(0, y, 256, 1);
  }
  const shirtTex = new THREE.CanvasTexture(shirtCanvas);
  shirtTex.colorSpace = THREE.SRGBColorSpace;

  return { skinTex, irisTex, hairTex, sareeTex, shirtTex };
}

/**
 * Shared hook returning memoized & properly disposed sculpted geometries and textures.
 */
export function useMotherSonTextures() {
  const assets = useMemo(() => {
    const geos = createSculptedHumanGeometries();
    const texs = createMotherSonTextures();
    return { ...geos, ...texs };
  }, []);

  useEffect(() => {
    return () => {
      assets.femaleHeadGeo.dispose();
      assets.maleHeadGeo.dispose();
      assets.femaleCrownHairGeo.dispose();
      assets.femaleBackHairGeo.dispose();
      assets.maleCrownHairGeo.dispose();
      assets.maleBackHairGeo.dispose();
      assets.femaleTorsoGeo.dispose();
      assets.maleTorsoGeo.dispose();
      assets.palluGeo.dispose();
      assets.browGeo.dispose();
      assets.hairLockGeo.dispose();
      assets.skinTex.dispose();
      assets.irisTex.dispose();
      assets.hairTex.dispose();
      assets.sareeTex.dispose();
      assets.shirtTex.dispose();
    };
  }, [assets]);

  return assets;
}

/**
 * Sculpted Realistic Adult Indian Mother seated in an Ivory & Crimson-Gold Silk Saree.
 */
export const RealisticMother3D = memo(function RealisticMother3D({
  textures,
  motherHeadRef,
  mArmLRef,
  mArmRRef,
  mLidLRef,
  mLidRRef,
}) {
  const {
    femaleHeadGeo,
    femaleCrownHairGeo,
    femaleBackHairGeo,
    femaleTorsoGeo,
    palluGeo,
    browGeo,
    skinTex,
    irisTex,
    hairTex,
    sareeTex,
  } = textures;

  return (
    <group position={[0.03, 0.16, 0]} rotation={[0, 0.38, 0]} scale={0.58}>
      {/* Sculpted Seated Saree Skirt & Pleats */}
      <mesh position={[0, 0.08, 0.055]} scale={[1.15, 0.72, 1.15]}>
        <cylinderGeometry args={[0.095, 0.125, 0.2, 22]} />
        <meshPhysicalMaterial map={sareeTex} roughness={0.62} sheen={0.5} sheenColor="#FFF8EE" />
      </mesh>
      {/* Draped Front Saree Pleats */}
      <mesh position={[0, 0.03, 0.155]} rotation={[-0.22, 0, 0]}>
        <cylinderGeometry args={[0.042, 0.068, 0.22, 12, 1, false, -0.6, 1.2]} />
        <meshPhysicalMaterial map={sareeTex} roughness={0.58} sheen={0.5} sheenColor="#FFF8EE" />
      </mesh>
      {/* Feet in Gold-Trimmed Sandals */}
      {[-0.052, 0.052].map((fx) => (
        <mesh key={fx} position={[fx, -0.1, 0.145]} scale={[0.8, 0.52, 1.35]}>
          <sphereGeometry args={[0.03, 10, 8]} />
          <meshStandardMaterial color="#7C4D30" roughness={0.55} />
        </mesh>
      ))}

      {/* Sculpted Blouse & Waist Silhouette */}
      <mesh geometry={femaleTorsoGeo} position={[0, 0.14, 0]} scale={[1.04, 1.0, 0.76]}>
        <meshPhysicalMaterial color="#8E2438" roughness={0.58} sheen={0.45} sheenColor="#E09BA8" />
      </mesh>

      {/* Flowing Crimson-Gold Silk Saree Pallu Across Chest & Left Shoulder */}
      <mesh geometry={palluGeo} scale={[1.05, 1.0, 0.75]}>
        <meshPhysicalMaterial map={sareeTex} roughness={0.56} sheen={0.52} sheenColor="#FFF8EE" />
      </mesh>
      {/* Gold Zari Pallu Edge Accent */}
      <mesh geometry={palluGeo} position={[-0.012, 0.004, 0.008]} scale={[0.92, 1.0, 0.72]}>
        <meshStandardMaterial color="#D6B779" metalness={0.65} roughness={0.28} />
      </mesh>

      {/* Delicate Gold Necklace */}
      <mesh position={[0, 0.455, 0.012]} rotation={[Math.PI / 2 + 0.22, 0, 0]}>
        <torusGeometry args={[0.044, 0.0045, 6, 18, Math.PI * 1.15]} />
        <meshStandardMaterial color="#D6B779" metalness={0.85} roughness={0.22} />
      </mesh>

      {/* Natural Neck Connected Cleanly to Torso & Jaw */}
      <mesh position={[0, 0.482, 0.006]}>
        <cylinderGeometry args={[0.033, 0.039, 0.078, 12]} />
        <meshPhysicalMaterial map={skinTex} roughness={0.56} sheen={0.22} sheenColor="#F4C7AA" />
      </mesh>

      {/* Sculpted Adult Indian Mother Head */}
      <group ref={motherHeadRef} position={[0, 0.576, 0.008]}>
        <mesh geometry={femaleHeadGeo} scale={[0.96, 1.0, 1.0]}>
          <meshPhysicalMaterial map={skinTex} roughness={0.55} sheen={0.22} sheenColor="#F4C7AA" />
        </mesh>

        {/* Sculpted Nose Bridge & Tip */}
        <mesh position={[0, 0.004, 0.089]} rotation={[-0.22, 0, 0]}>
          <capsuleGeometry args={[0.006, 0.022, 4, 8]} />
          <meshPhysicalMaterial map={skinTex} roughness={0.55} />
        </mesh>
        <mesh position={[0, -0.011, 0.095]} scale={[1.1, 0.82, 0.88]}>
          <sphereGeometry args={[0.0085, 8, 8]} />
          <meshPhysicalMaterial map={skinTex} roughness={0.55} />
        </mesh>

        {/* Traditional Small Maroon Bindi */}
        <mesh position={[0, 0.034, 0.089]}>
          <circleGeometry args={[0.0046, 10]} />
          <meshStandardMaterial color="#8E2438" roughness={0.35} />
        </mesh>

        {/* Ears + Traditional Gold Studs */}
        {[-0.086, 0.086].map((ex) => (
          <group key={ex} position={[ex, 0.002, -0.005]}>
            <mesh scale={[0.42, 0.95, 0.65]}>
              <sphereGeometry args={[0.019, 8, 8]} />
              <meshPhysicalMaterial map={skinTex} roughness={0.58} />
            </mesh>
            <mesh position={[ex < 0 ? -0.007 : 0.007, -0.013, 0.004]}>
              <sphereGeometry args={[0.0052, 6, 6]} />
              <meshStandardMaterial color="#D6B779" metalness={0.85} roughness={0.2} />
            </mesh>
          </group>
        ))}

        {/* Naturally Proportioned Almond Eyes */}
        {[-0.031, 0.031].map((ex, idx) => (
          <group key={ex} position={[ex, 0.016, 0.08]}>
            <mesh scale={[1.15, 0.85, 0.9]}>
              <sphereGeometry args={[0.0122, 12, 10]} />
              <meshStandardMaterial color="#F7F2EC" roughness={0.2} />
            </mesh>
            <mesh position={[0, 0, 0.0106]}>
              <circleGeometry args={[0.0072, 14]} />
              <meshStandardMaterial map={irisTex} roughness={0.18} />
            </mesh>
            <mesh position={[0, 0.0055, 0.006]} rotation={[0.2, 0, 0]}>
              <torusGeometry args={[0.0112, 0.0016, 4, 10, Math.PI]} />
              <meshStandardMaterial color="#18100C" roughness={0.7} />
            </mesh>
            <mesh
              ref={idx === 0 ? mLidLRef : mLidRRef}
              position={[0, 0.0015, 0.0018]}
              scale={[1.18, 0.08, 1.0]}
            >
              <sphereGeometry args={[0.013, 10, 8]} />
              <meshPhysicalMaterial map={skinTex} roughness={0.56} />
            </mesh>
          </group>
        ))}

        {/* Sculpted Curved Eyebrows (cleanly in front of brow ridge) */}
        <mesh geometry={browGeo} position={[-0.031, 0.035, 0.086]} rotation={[0, -0.15, 0.05]}>
          <meshStandardMaterial color="#1B1310" roughness={0.8} />
        </mesh>
        <mesh geometry={browGeo} position={[0.031, 0.035, 0.086]} rotation={[0, 0.15, -0.05]}>
          <meshStandardMaterial color="#1B1310" roughness={0.8} />
        </mesh>

        {/* Warm Pleasant Smiling Lips */}
        <mesh position={[0, -0.036, 0.084]} rotation={[0.08, 0, Math.PI]}>
          <torusGeometry args={[0.016, 0.0032, 6, 12, Math.PI]} />
          <meshStandardMaterial color="#A85D57" roughness={0.45} />
        </mesh>
        <mesh position={[0, -0.038, 0.083]} scale={[1.25, 0.55, 0.65]}>
          <sphereGeometry args={[0.0095, 10, 8]} />
          <meshStandardMaterial color="#B56B65" roughness={0.42} />
        </mesh>

        {/* Full-Coverage Neat Indian Black Hair (Exact-Fit Lathe Shells, Zero Bald Patches) */}
        <mesh geometry={femaleCrownHairGeo} scale={[0.96, 1.0, 1.0]}>
          <meshStandardMaterial map={hairTex} roughness={0.74} side={THREE.DoubleSide} />
        </mesh>
        <mesh geometry={femaleBackHairGeo} scale={[0.96, 1.0, 1.0]}>
          <meshStandardMaterial map={hairTex} roughness={0.74} side={THREE.DoubleSide} />
        </mesh>
        {/* Center-Parted Front Hairline Waves */}
        {[-0.032, 0.032].map((hx, idx) => (
          <mesh
            key={hx}
            position={[hx, 0.068, 0.056]}
            rotation={[0.36, idx === 0 ? 0.34 : -0.34, idx === 0 ? 0.22 : -0.22]}
            scale={[1.25, 0.55, 0.78]}
          >
            <sphereGeometry args={[0.032, 12, 10]} />
            <meshStandardMaterial map={hairTex} roughness={0.74} />
          </mesh>
        ))}
        {/* Neat Low Traditional Bun + Jasmine Gajra */}
        <mesh position={[0, -0.028, -0.102]}>
          <sphereGeometry args={[0.046, 14, 10]} />
          <meshStandardMaterial map={hairTex} roughness={0.74} />
        </mesh>
        <mesh position={[0, 0.004, -0.092]} rotation={[0.42, 0, 0]}>
          <torusGeometry args={[0.038, 0.0055, 5, 14, Math.PI]} />
          <meshStandardMaterial color="#FFF7EC" roughness={0.58} />
        </mesh>
      </group>

      {/* Articulated Arms with Saree Blouse Sleeves, Contoured Forearms, Gold Bangles & Hands */}
      {[
        { ref: mArmLRef, x: -0.135, thumbX: 0.016 },
        { ref: mArmRRef, x: 0.135, thumbX: -0.016 },
      ].map(({ ref, x, thumbX }) => (
        <group key={x} ref={ref} position={[x, 0.415, 0]}>
          <mesh position={[0, -0.06, 0]}>
            <capsuleGeometry args={[0.034, 0.085, 6, 10]} />
            <meshPhysicalMaterial color="#8E2438" roughness={0.58} sheen={0.4} sheenColor="#E09BA8" />
          </mesh>
          <mesh position={[0, -0.19, 0.02]} rotation={[0.2, 0, 0]}>
            <capsuleGeometry args={[0.025, 0.13, 6, 10]} />
            <meshPhysicalMaterial map={skinTex} roughness={0.56} />
          </mesh>
          <mesh position={[0, -0.245, 0.032]} rotation={[Math.PI / 2 + 0.2, 0, 0]}>
            <torusGeometry args={[0.026, 0.0038, 5, 14]} />
            <meshStandardMaterial color="#D6B779" metalness={0.82} roughness={0.22} />
          </mesh>
          <group position={[0, -0.28, 0.04]}>
            <mesh scale={[0.9, 0.52, 1.1]}>
              <sphereGeometry args={[0.023, 8, 8]} />
              <meshPhysicalMaterial map={skinTex} roughness={0.56} />
            </mesh>
            <mesh position={[thumbX, -0.004, 0.008]} rotation={[0.4, 0, thumbX > 0 ? -0.5 : 0.5]}>
              <capsuleGeometry args={[0.0055, 0.016, 4, 6]} />
              <meshPhysicalMaterial map={skinTex} roughness={0.56} />
            </mesh>
            {[-0.011, -0.0035, 0.0035, 0.011].map((fx) => (
              <mesh key={fx} position={[fx, -0.02, 0.011]} rotation={[0.35, 0, 0]}>
                <capsuleGeometry args={[0.0044, 0.019, 4, 6]} />
                <meshPhysicalMaterial map={skinTex} roughness={0.56} />
              </mesh>
            ))}
          </group>
        </group>
      ))}
    </group>
  );
});

/**
 * Sculpted Realistic Young Adult Indian Son in a crisp Cream Linen Shirt & Charcoal-Brown Chinos.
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
  const {
    maleHeadGeo,
    maleCrownHairGeo,
    maleBackHairGeo,
    maleTorsoGeo,
    browGeo,
    skinTex,
    irisTex,
    hairTex,
    shirtTex,
  } = textures;

  return (
    <group ref={sonRef} position={[0.56, 0, 0.02]} rotation={[0, -0.55, 0]} scale={0.56}>
      {/* Tailored Charcoal-Brown Chinos & Leather Loafers */}
      {[
        { ref: sLegLRef, x: -0.068 },
        { ref: sLegRRef, x: 0.068 },
      ].map(({ ref, x }) => (
        <group key={x} ref={ref} position={[x, 0.36, 0]}>
          <mesh position={[0, -0.165, 0]}>
            <capsuleGeometry args={[0.044, 0.25, 6, 10]} />
            <meshStandardMaterial color="#36302B" roughness={0.76} />
          </mesh>
          <mesh position={[0, -0.32, 0.025]} scale={[0.82, 0.52, 1.38]}>
            <sphereGeometry args={[0.034, 8, 8]} />
            <meshStandardMaterial color="#4E3426" roughness={0.55} />
          </mesh>
        </group>
      ))}

      {/* Sculpted Young Adult Male Torso in Crisp Cream Linen Shirt */}
      <mesh geometry={maleTorsoGeo} position={[0, 0.36, 0]} scale={[1.05, 1.02, 0.74]}>
        <meshPhysicalMaterial map={shirtTex} roughness={0.72} sheen={0.28} sheenColor="#FFF8EE" />
      </mesh>
      {/* Button Placket & Collar */}
      <mesh position={[0, 0.54, 0.082]}>
        <boxGeometry args={[0.018, 0.26, 0.008]} />
        <meshStandardMaterial color="#CFC3AC" roughness={0.7} />
      </mesh>
      <mesh position={[0, 0.705, 0.01]} rotation={[Math.PI / 2, 0, 0]}>
        <torusGeometry args={[0.042, 0.009, 6, 16]} />
        <meshStandardMaterial color="#CFC3AC" roughness={0.7} />
      </mesh>

      {/* Natural Neck Connected Cleanly to Torso & Jaw */}
      <mesh position={[0, 0.73, 0.006]}>
        <cylinderGeometry args={[0.035, 0.041, 0.075, 12]} />
        <meshPhysicalMaterial map={skinTex} roughness={0.56} sheen={0.2} sheenColor="#F4C7AA" />
      </mesh>

      {/* Sculpted Young Adult Male Head */}
      <group ref={sonHeadRef} position={[0, 0.82, 0.008]}>
        <mesh geometry={maleHeadGeo} scale={[0.98, 1.0, 1.0]}>
          <meshPhysicalMaterial map={skinTex} roughness={0.55} sheen={0.2} sheenColor="#F4C7AA" />
        </mesh>

        {/* Sculpted Nose Bridge & Tip */}
        <mesh position={[0, 0.004, 0.09]} rotation={[-0.22, 0, 0]}>
          <capsuleGeometry args={[0.0062, 0.022, 4, 8]} />
          <meshPhysicalMaterial map={skinTex} roughness={0.55} />
        </mesh>
        <mesh position={[0, -0.011, 0.096]} scale={[1.1, 0.82, 0.88]}>
          <sphereGeometry args={[0.0086, 8, 8]} />
          <meshPhysicalMaterial map={skinTex} roughness={0.55} />
        </mesh>

        {/* Ears */}
        {[-0.088, 0.088].map((ex) => (
          <mesh key={ex} position={[ex, 0.002, -0.005]} scale={[0.42, 0.95, 0.65]}>
            <sphereGeometry args={[0.019, 8, 8]} />
            <meshPhysicalMaterial map={skinTex} roughness={0.58} />
          </mesh>
        ))}

        {/* Naturally Proportioned Almond Eyes */}
        {[-0.031, 0.031].map((ex, idx) => (
          <group key={ex} position={[ex, 0.016, 0.08]}>
            <mesh scale={[1.15, 0.85, 0.9]}>
              <sphereGeometry args={[0.012, 12, 10]} />
              <meshStandardMaterial color="#F7F2EC" roughness={0.2} />
            </mesh>
            <mesh position={[0, 0, 0.0104]}>
              <circleGeometry args={[0.007, 14]} />
              <meshStandardMaterial map={irisTex} roughness={0.18} />
            </mesh>
            <mesh position={[0, 0.0054, 0.0058]} rotation={[0.2, 0, 0]}>
              <torusGeometry args={[0.011, 0.0016, 4, 10, Math.PI]} />
              <meshStandardMaterial color="#18100C" roughness={0.7} />
            </mesh>
            <mesh
              ref={idx === 0 ? sLidLRef : sLidRRef}
              position={[0, 0.0015, 0.0018]}
              scale={[1.18, 0.08, 1.0]}
            >
              <sphereGeometry args={[0.0128, 10, 8]} />
              <meshPhysicalMaterial map={skinTex} roughness={0.56} />
            </mesh>
          </group>
        ))}

        {/* Sculpted Male Eyebrows (cleanly in front of brow ridge) */}
        <mesh geometry={browGeo} position={[-0.031, 0.035, 0.086]} rotation={[0, -0.15, 0.02]} scale={[1.05, 1.15, 1]}>
          <meshStandardMaterial color="#1B1310" roughness={0.82} />
        </mesh>
        <mesh geometry={browGeo} position={[0.031, 0.035, 0.086]} rotation={[0, 0.15, -0.02]} scale={[1.05, 1.15, 1]}>
          <meshStandardMaterial color="#1B1310" roughness={0.82} />
        </mesh>

        {/* Natural Warm Smiling Lips */}
        <mesh position={[0, -0.036, 0.084]} rotation={[0.08, 0, Math.PI]}>
          <torusGeometry args={[0.016, 0.0032, 6, 12, Math.PI]} />
          <meshStandardMaterial color="#9E5B54" roughness={0.48} />
        </mesh>
        <mesh position={[0, -0.038, 0.083]} scale={[1.2, 0.52, 0.65]}>
          <sphereGeometry args={[0.0092, 10, 8]} />
          <meshStandardMaterial color="#AA6760" roughness={0.45} />
        </mesh>

        {/* Full-Coverage Neat Short Black Male Hairstyle (Exact-Fit Lathe Shells, Zero Bald Patches) */}
        <mesh geometry={maleCrownHairGeo} scale={[0.98, 1.0, 1.0]}>
          <meshStandardMaterial map={hairTex} roughness={0.74} side={THREE.DoubleSide} />
        </mesh>
        <mesh geometry={maleBackHairGeo} scale={[0.98, 1.0, 1.0]}>
          <meshStandardMaterial map={hairTex} roughness={0.74} side={THREE.DoubleSide} />
        </mesh>
        {/* Natural Side-Parted Front Hair Volume */}
        <mesh position={[-0.016, 0.088, 0.036]} rotation={[0.26, 0.22, 0.08]} scale={[1.25, 0.5, 0.8]}>
          <sphereGeometry args={[0.044, 12, 10]} />
          <meshStandardMaterial map={hairTex} roughness={0.74} />
        </mesh>
        <mesh position={[0.024, 0.082, 0.032]} rotation={[0.22, -0.24, -0.1]} scale={[1.1, 0.44, 0.76]}>
          <sphereGeometry args={[0.036, 10, 8]} />
          <meshStandardMaterial map={hairTex} roughness={0.74} />
        </mesh>
        {/* Neat Tapered Sideburns Framing Ears */}
        {[-0.084, 0.084].map((sbx) => (
          <mesh key={sbx} position={[sbx, 0.018, 0.008]} scale={[0.42, 1.15, 0.7]}>
            <sphereGeometry args={[0.02, 8, 8]} />
            <meshStandardMaterial map={hairTex} roughness={0.75} />
          </mesh>
        ))}
      </group>

      {/* Articulated Arms with Rolled-Up Shirt Sleeves, Contoured Forearms & Fingers */}
      {[
        { ref: sArmLRef, x: -0.145, thumbX: 0.016 },
        { ref: sArmRRef, x: 0.145, thumbX: -0.016 },
      ].map(({ ref, x, thumbX }) => (
        <group key={x} ref={ref} position={[x, 0.655, 0]}>
          <mesh position={[0, -0.07, 0]}>
            <capsuleGeometry args={[0.034, 0.1, 6, 10]} />
            <meshPhysicalMaterial map={shirtTex} roughness={0.72} />
          </mesh>
          <mesh position={[0, -0.19, 0.02]} rotation={[0.18, 0, 0]}>
            <capsuleGeometry args={[0.026, 0.125, 6, 10]} />
            <meshPhysicalMaterial map={skinTex} roughness={0.56} />
          </mesh>
          <group position={[0, -0.275, 0.038]}>
            <mesh scale={[0.9, 0.52, 1.1]}>
              <sphereGeometry args={[0.023, 8, 8]} />
              <meshPhysicalMaterial map={skinTex} roughness={0.56} />
            </mesh>
            <mesh position={[thumbX, -0.004, 0.008]} rotation={[0.4, 0, thumbX > 0 ? -0.5 : 0.5]}>
              <capsuleGeometry args={[0.0055, 0.016, 4, 6]} />
              <meshPhysicalMaterial map={skinTex} roughness={0.56} />
            </mesh>
            {[-0.011, -0.0035, 0.0035, 0.011].map((fx) => (
              <mesh key={fx} position={[fx, -0.02, 0.011]} rotation={[0.35, 0, 0]}>
                <capsuleGeometry args={[0.0044, 0.018, 4, 6]} />
                <meshPhysicalMaterial map={skinTex} roughness={0.56} />
              </mesh>
            ))}
          </group>
        </group>
      ))}
    </group>
  );
});
