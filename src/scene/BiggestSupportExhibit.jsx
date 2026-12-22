import { memo, useEffect, useMemo, useRef } from 'react';
import { useFrame } from '@react-three/fiber';
import * as THREE from 'three';
import { useReducedMotion } from '../hooks/useReducedMotion';
import { useMotherSonTextures } from './RealisticMotherSon3D';

function easeInOutCubic(p) {
  const c = THREE.MathUtils.clamp(p, 0, 1);
  return c < 0.5 ? 4 * c * c * c : 1 - Math.pow(-2 * c + 2, 3) / 2;
}

/**
 * Creates smooth contoured limb geometries and subtle woven casual fabric textures
 * so both characters have natural human silhouettes instead of cylindrical mannequins.
 */
function createSupportCharacterExtras() {
  // Contoured trouser leg (hip -> thigh -> knee -> tapered calf -> ankle)
  const legPts = [
    new THREE.Vector2(0.0, -0.31),
    new THREE.Vector2(0.028, -0.3),
    new THREE.Vector2(0.036, -0.2),
    new THREE.Vector2(0.04, -0.14),
    new THREE.Vector2(0.047, -0.04),
    new THREE.Vector2(0.048, 0.0),
    new THREE.Vector2(0.0, 0.01),
  ];
  const contouredLegGeo = new THREE.LatheGeometry(legPts, 14);

  // Contoured forearm (elbow -> fuller forearm -> tapered wrist)
  const forearmPts = [
    new THREE.Vector2(0.0, -0.145),
    new THREE.Vector2(0.018, -0.14),
    new THREE.Vector2(0.024, -0.075),
    new THREE.Vector2(0.027, -0.01),
    new THREE.Vector2(0.0, 0.0),
  ];
  const contouredForearmGeo = new THREE.LatheGeometry(forearmPts, 12);

  const makeFabricTex = (baseHex, foldLight, foldDark) => {
    const canvas = document.createElement('canvas');
    canvas.width = 256;
    canvas.height = 256;
    const ctx = canvas.getContext('2d');
    ctx.fillStyle = baseHex;
    ctx.fillRect(0, 0, 256, 256);
    for (let x = 0; x < 256; x += 20) {
      const grad = ctx.createLinearGradient(x, 0, x + 20, 0);
      grad.addColorStop(0, foldLight);
      grad.addColorStop(0.5, foldDark);
      grad.addColorStop(1, foldLight);
      ctx.fillStyle = grad;
      ctx.fillRect(x, 0, 20, 256);
    }
    for (let y = 0; y < 256; y += 4) {
      ctx.fillStyle = 'rgba(255,255,255,0.03)';
      ctx.fillRect(0, y, 256, 1);
    }
    const tex = new THREE.CanvasTexture(canvas);
    tex.colorSpace = THREE.SRGBColorSpace;
    return tex;
  };

  const climberTopTex = makeFabricTex('#C67656', 'rgba(255,232,216,0.12)', 'rgba(110,48,28,0.14)');
  const helperTopTex = makeFabricTex('#5B8E7A', 'rgba(220,248,236,0.12)', 'rgba(32,68,54,0.14)');

  return { contouredLegGeo, contouredForearmGeo, climberTopTex, helperTopTex };
}

/**
 * Exhibition 5: "MY BIGGEST SUPPORT"
 * Compact circular green platform with a warm golden sunrise backdrop and
 * two natural 3D human characters: one slightly lowers its body and extends a hand,
 * the other holds it, gets helped upright, and both stand side by side smiling.
 */
const BiggestSupportExhibit = memo(function BiggestSupportExhibit({ isActive, isSceneActive }) {
  const prefersReducedMotion = useReducedMotion();
  const assets = useMotherSonTextures();
  const extras = useMemo(() => createSupportCharacterExtras(), []);

  useEffect(() => {
    return () => {
      extras.contouredLegGeo.dispose();
      extras.contouredForearmGeo.dispose();
      extras.climberTopTex.dispose();
      extras.helperTopTex.dispose();
    };
  }, [extras]);

  const {
    femaleHeadGeo,
    maleHeadGeo,
    femaleCrownHairGeo,
    femaleBackHairGeo,
    maleCrownHairGeo,
    maleBackHairGeo,
    femaleTorsoGeo,
    maleTorsoGeo,
    browGeo,
    skinTex,
    irisTex,
    hairTex,
  } = assets;

  const { contouredLegGeo, contouredForearmGeo, climberTopTex, helperTopTex } = extras;

  // Character 2 (Climber - starts slightly lower on the left)
  const climberRef = useRef(null);
  const climberTorsoRef = useRef(null);
  const climberHeadRef = useRef(null);
  const cArmLRef = useRef(null);
  const cArmRRef = useRef(null);
  const cLegLRef = useRef(null);
  const cLegRRef = useRef(null);
  const cLidLRef = useRef(null);
  const cLidRRef = useRef(null);

  // Character 1 (Helper - stands above on the right)
  const helperRef = useRef(null);
  const helperTorsoRef = useRef(null);
  const helperHeadRef = useRef(null);
  const hArmLRef = useRef(null);
  const hArmRRef = useRef(null);
  const hLidLRef = useRef(null);
  const hLidRRef = useRef(null);

  const sunriseLightRef = useRef(null);
  const seqTimeRef = useRef(0);

  useEffect(() => {
    if (!isActive) {
      seqTimeRef.current = 0;
    }
  }, [isActive]);

  useFrame(({ clock }, delta) => {
    if (!isSceneActive) return;
    const t = clock.getElapsedTime();
    const dt = Math.min(delta, 0.05);
    const smooth = prefersReducedMotion ? 1 : 1 - Math.exp(-6 * dt);

    // Subtle natural blinking
    const blinkC = !prefersReducedMotion && t % 4.0 > 3.86 ? 1.0 : 0.08;
    const blinkH = !prefersReducedMotion && (t + 1.7) % 4.3 > 4.16 ? 1.0 : 0.08;
    if (cLidLRef.current) cLidLRef.current.scale.y = blinkC;
    if (cLidRRef.current) cLidRRef.current.scale.y = blinkC;
    if (hLidLRef.current) hLidLRef.current.scale.y = blinkH;
    if (hLidRRef.current) hLidRRef.current.scale.y = blinkH;

    if (sunriseLightRef.current) {
      const targetIntensity =
        !isActive ? 0.35 : prefersReducedMotion || seqTimeRef.current >= 3.8 ? 1.55 : 0.65;
      sunriseLightRef.current.intensity = THREE.MathUtils.lerp(
        sunriseLightRef.current.intensity,
        targetIntensity,
        smooth
      );
    }

    if (!isActive) {
      if (climberRef.current) {
        climberRef.current.position.set(-0.22, 0.065, 0.06);
        climberRef.current.rotation.y = 0.42;
      }
      if (climberTorsoRef.current) climberTorsoRef.current.rotation.set(0.12, 0, 0);
      if (climberHeadRef.current) climberHeadRef.current.rotation.set(-0.1, 0.22, 0);
      if (cArmLRef.current) cArmLRef.current.rotation.set(0.05, 0, 0.12);
      if (cArmRRef.current) cArmRRef.current.rotation.set(-0.18, 0, -0.14);
      if (cLegLRef.current) cLegLRef.current.rotation.x = -0.18;
      if (cLegRRef.current) cLegRRef.current.rotation.x = 0.14;

      if (helperRef.current) {
        helperRef.current.position.set(0.16, 0.175, 0.02);
        helperRef.current.rotation.y = -0.35;
      }
      if (helperTorsoRef.current) helperTorsoRef.current.rotation.set(0.04, 0, 0);
      if (helperHeadRef.current) helperHeadRef.current.rotation.set(0.1, -0.18, 0);
      if (hArmLRef.current) hArmLRef.current.rotation.set(-0.1, 0, 0.14);
      if (hArmRRef.current) hArmRRef.current.rotation.set(0.05, 0, -0.12);
      return;
    }

    if (prefersReducedMotion) {
      if (climberRef.current) {
        climberRef.current.position.set(-0.07, 0.175, 0.04);
        climberRef.current.rotation.y = 0.22;
      }
      if (climberTorsoRef.current) climberTorsoRef.current.rotation.set(0, 0, 0);
      if (climberHeadRef.current) climberHeadRef.current.rotation.set(0, 0.22, 0);
      if (cArmRRef.current) cArmRRef.current.rotation.set(0.05, 0, -0.12);
      if (cLegLRef.current) cLegLRef.current.rotation.x = 0;
      if (cLegRRef.current) cLegRRef.current.rotation.x = 0;

      if (helperRef.current) {
        helperRef.current.position.set(0.16, 0.175, 0.02);
        helperRef.current.rotation.y = -0.22;
      }
      if (helperHeadRef.current) helperHeadRef.current.rotation.set(0, -0.22, 0);
      if (hArmLRef.current) hArmLRef.current.rotation.set(0.05, 0, 0.12);
      return;
    }

    seqTimeRef.current += dt;
    const st = seqTimeRef.current;

    // 0.0..1.2s: Helper slightly lowers body & extends hand; Climber reaches out
    if (st < 1.2) {
      const p = easeInOutCubic(st / 1.2);
      if (helperRef.current) {
        helperRef.current.position.set(0.16, THREE.MathUtils.lerp(0.175, 0.145, p), 0.02);
        helperRef.current.rotation.y = -0.35;
      }
      if (helperTorsoRef.current) helperTorsoRef.current.rotation.x = THREE.MathUtils.lerp(0.04, 0.22, p);
      if (helperHeadRef.current) helperHeadRef.current.rotation.set(0.14, -0.24, 0);
      if (hArmLRef.current) {
        hArmLRef.current.rotation.set(
          THREE.MathUtils.lerp(-0.1, -0.88, p),
          0,
          THREE.MathUtils.lerp(0.14, 0.42, p)
        );
      }

      if (climberRef.current) {
        climberRef.current.position.set(
          THREE.MathUtils.lerp(-0.22, -0.18, p),
          THREE.MathUtils.lerp(0.065, 0.09, p),
          0.06
        );
        climberRef.current.rotation.y = 0.42;
      }
      if (climberTorsoRef.current) climberTorsoRef.current.rotation.x = THREE.MathUtils.lerp(0.12, 0.2, p);
      if (climberHeadRef.current) climberHeadRef.current.rotation.set(-0.14, 0.24, 0);
      if (cArmRRef.current) {
        cArmRRef.current.rotation.set(
          THREE.MathUtils.lerp(-0.18, -1.24, p),
          0,
          THREE.MathUtils.lerp(-0.14, -0.36, p)
        );
      }
    }
    // 1.2..2.1s: Smooth hand contact — both hold hands steadily
    else if (st < 2.1) {
      const p = easeInOutCubic((st - 1.2) / 0.9);
      if (helperRef.current) helperRef.current.position.set(0.16, 0.145, 0.02);
      if (hArmLRef.current) hArmLRef.current.rotation.set(-0.88 - p * 0.06, 0, 0.42 + p * 0.05);
      if (cArmRRef.current) cArmRRef.current.rotation.set(-1.24 - p * 0.06, 0, -0.36 - p * 0.05);
    }
    // 2.1..3.8s: Helper gently rises upright & helps Climber stand upright on the platform
    else if (st < 3.8) {
      const p = easeInOutCubic((st - 2.1) / 1.7);
      if (helperRef.current) {
        helperRef.current.position.set(0.16, THREE.MathUtils.lerp(0.145, 0.175, p), 0.02);
      }
      if (helperTorsoRef.current) helperTorsoRef.current.rotation.x = THREE.MathUtils.lerp(0.22, 0.0, p);
      if (hArmLRef.current) {
        hArmLRef.current.rotation.set(
          THREE.MathUtils.lerp(-0.94, -0.42, p),
          0,
          THREE.MathUtils.lerp(0.47, 0.2, p)
        );
      }

      if (climberRef.current) {
        climberRef.current.position.set(
          THREE.MathUtils.lerp(-0.18, -0.07, p),
          THREE.MathUtils.lerp(0.09, 0.175, p),
          THREE.MathUtils.lerp(0.06, 0.04, p)
        );
        climberRef.current.rotation.y = THREE.MathUtils.lerp(0.42, 0.22, p);
      }
      if (climberTorsoRef.current) climberTorsoRef.current.rotation.x = THREE.MathUtils.lerp(0.2, 0.0, p);
      const stepStride = Math.sin(p * Math.PI * 2) * 0.22;
      if (cLegLRef.current) cLegLRef.current.rotation.x = stepStride;
      if (cLegRRef.current) cLegRRef.current.rotation.x = -stepStride;
      if (cArmRRef.current) {
        cArmRRef.current.rotation.set(
          THREE.MathUtils.lerp(-1.3, -0.45, p),
          0,
          THREE.MathUtils.lerp(-0.41, -0.18, p)
        );
      }
    }
    // 3.8..4.8s: Release hands smoothly, stand side by side & exchange a happy smile
    else if (st < 4.8) {
      const p = easeInOutCubic((st - 3.8) / 1.0);
      if (cLegLRef.current) cLegLRef.current.rotation.x = 0;
      if (cLegRRef.current) cLegRRef.current.rotation.x = 0;
      if (cArmRRef.current) {
        cArmRRef.current.rotation.set(THREE.MathUtils.lerp(-0.45, 0.05, p), 0, THREE.MathUtils.lerp(-0.18, -0.12, p));
      }
      if (hArmLRef.current) {
        hArmLRef.current.rotation.set(THREE.MathUtils.lerp(-0.42, 0.05, p), 0, THREE.MathUtils.lerp(0.2, 0.12, p));
      }
      if (helperRef.current) helperRef.current.rotation.y = THREE.MathUtils.lerp(-0.35, -0.22, p);
      if (helperHeadRef.current) helperHeadRef.current.rotation.set(0, THREE.MathUtils.lerp(-0.24, -0.24, p), 0);
      if (climberHeadRef.current) climberHeadRef.current.rotation.set(0, 0.24, 0);
    }
    // 4.8s+: Side by side exchanging a happy smile with warm golden light behind them
    else {
      const breathe = Math.sin(t * 1.8) * 0.014;
      if (climberTorsoRef.current) climberTorsoRef.current.rotation.x = breathe;
      if (helperTorsoRef.current) helperTorsoRef.current.rotation.x = -breathe;
      if (climberHeadRef.current) climberHeadRef.current.rotation.y = 0.24 + breathe * 0.8;
      if (helperHeadRef.current) helperHeadRef.current.rotation.y = -0.24 - breathe * 0.8;
    }
  });

  return (
    <group position={[0, 0.1, 0]}>
      {/* Subtle Warm Golden Sunrise in Background */}
      <group position={[0.04, 0.46, -0.38]}>
        <mesh>
          <circleGeometry args={[0.16, 24]} />
          <meshBasicMaterial color="#FFE19C" />
        </mesh>
        <mesh position={[0, 0, -0.005]}>
          <circleGeometry args={[0.28, 24]} />
          <meshBasicMaterial color="#FFD580" transparent opacity={0.28} />
        </mesh>
        <pointLight ref={sunriseLightRef} position={[0, 0.05, 0.28]} color="#FFD78A" intensity={0.35} distance={3.5} decay={2} />
      </group>

      {/* Existing Small Circular Green Platform */}
      <group position={[0, 0, 0.02]}>
        <mesh position={[0, 0.025, 0]}>
          <cylinderGeometry args={[0.52, 0.56, 0.05, 28]} />
          <meshStandardMaterial color="#6DA356" roughness={0.88} />
        </mesh>
        <mesh position={[-0.18, 0.055, 0.04]} scale={[1.1, 0.45, 0.95]}>
          <sphereGeometry args={[0.2, 16, 10, 0, Math.PI * 2, 0, Math.PI / 2]} />
          <meshStandardMaterial color="#78AE60" roughness={0.86} />
        </mesh>
        <mesh position={[0.06, 0.09, 0.0]} scale={[1.15, 0.45, 1.0]}>
          <cylinderGeometry args={[0.28, 0.36, 0.2, 24]} />
          <meshStandardMaterial color="#7EB465" roughness={0.85} />
        </mesh>
        {[
          [-0.36, 0.055, 0.2, '#FFF3B0'],
          [0.36, 0.055, 0.22, '#F4A6B8'],
          [-0.28, 0.065, -0.2, '#FFD78A'],
        ].map(([fx, fy, fz, fc], idx) => (
          <mesh key={idx} position={[fx, fy, fz]}>
            <sphereGeometry args={[0.028, 8, 8]} />
            <meshStandardMaterial color={fc} roughness={0.65} />
          </mesh>
        ))}
      </group>

      {/* CHARACTER 2: Climber (Terracotta Knit Henley & Dark Chinos, Contoured Limbs & 5-Finger Hands) */}
      <group ref={climberRef} position={[-0.22, 0.065, 0.06]} rotation={[0, 0.42, 0]} scale={0.55}>
        {[
          { ref: cLegLRef, x: -0.065 },
          { ref: cLegRRef, x: 0.065 },
        ].map(({ ref, x }) => (
          <group key={x} ref={ref} position={[x, 0.36, 0]}>
            <mesh geometry={contouredLegGeo}>
              <meshStandardMaterial color="#36302B" roughness={0.76} />
            </mesh>
            <mesh position={[0, -0.32, 0.025]} scale={[0.84, 0.52, 1.42]}>
              <sphereGeometry args={[0.032, 10, 8]} />
              <meshStandardMaterial color="#4E3426" roughness={0.55} />
            </mesh>
          </group>
        ))}

        <group ref={climberTorsoRef} position={[0, 0.36, 0]}>
          {/* Waistband */}
          <mesh position={[0, 0.008, 0]} rotation={[Math.PI / 2, 0, 0]}>
            <torusGeometry args={[0.088, 0.012, 6, 18]} />
            <meshStandardMaterial color="#2C2621" roughness={0.7} />
          </mesh>
          <mesh geometry={maleTorsoGeo} scale={[1.05, 1.02, 0.74]}>
            <meshPhysicalMaterial map={climberTopTex} roughness={0.7} sheen={0.28} sheenColor="#FFD6C2" />
          </mesh>
          {/* Henley Placket & Collar */}
          <mesh position={[0, 0.25, 0.082]}>
            <boxGeometry args={[0.018, 0.14, 0.008]} />
            <meshStandardMaterial color="#A85B3E" roughness={0.68} />
          </mesh>
          <mesh position={[0, 0.34, 0.008]} rotation={[Math.PI / 2, 0, 0]}>
            <torusGeometry args={[0.04, 0.0085, 6, 16]} />
            <meshStandardMaterial color="#A85B3E" roughness={0.68} />
          </mesh>
          <mesh position={[0, 0.375, 0.006]}>
            <cylinderGeometry args={[0.034, 0.04, 0.075, 12]} />
            <meshPhysicalMaterial map={skinTex} roughness={0.56} />
          </mesh>

          <group ref={climberHeadRef} position={[0, 0.46, 0.008]}>
            <mesh geometry={maleHeadGeo} scale={[0.98, 1.0, 1.0]}>
              <meshPhysicalMaterial map={skinTex} roughness={0.55} sheen={0.2} sheenColor="#F4C7AA" />
            </mesh>
            <mesh position={[0, 0.004, 0.09]} rotation={[-0.22, 0, 0]}>
              <capsuleGeometry args={[0.0062, 0.022, 4, 8]} />
              <meshPhysicalMaterial map={skinTex} roughness={0.55} />
            </mesh>
            <mesh position={[0, -0.011, 0.096]} scale={[1.1, 0.82, 0.88]}>
              <sphereGeometry args={[0.0086, 8, 8]} />
              <meshPhysicalMaterial map={skinTex} roughness={0.55} />
            </mesh>
            {[-0.088, 0.088].map((ex) => (
              <mesh key={ex} position={[ex, 0.002, -0.005]} scale={[0.42, 0.95, 0.65]}>
                <sphereGeometry args={[0.019, 8, 8]} />
                <meshPhysicalMaterial map={skinTex} roughness={0.58} />
              </mesh>
            ))}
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
                  ref={idx === 0 ? cLidLRef : cLidRRef}
                  position={[0, 0.0015, 0.0018]}
                  scale={[1.18, 0.08, 1.0]}
                >
                  <sphereGeometry args={[0.0128, 10, 8]} />
                  <meshPhysicalMaterial map={skinTex} roughness={0.56} />
                </mesh>
              </group>
            ))}
            <mesh geometry={browGeo} position={[-0.031, 0.035, 0.086]} rotation={[0, -0.15, 0.02]}>
              <meshStandardMaterial color="#1B1310" roughness={0.82} />
            </mesh>
            <mesh geometry={browGeo} position={[0.031, 0.035, 0.086]} rotation={[0, 0.15, -0.02]}>
              <meshStandardMaterial color="#1B1310" roughness={0.82} />
            </mesh>
            <mesh position={[0, -0.036, 0.084]} rotation={[0.08, 0, Math.PI]}>
              <torusGeometry args={[0.016, 0.0032, 6, 12, Math.PI]} />
              <meshStandardMaterial color="#9E5B54" roughness={0.48} />
            </mesh>
            <mesh position={[0, -0.038, 0.083]} scale={[1.2, 0.52, 0.65]}>
              <sphereGeometry args={[0.0092, 10, 8]} />
              <meshStandardMaterial color="#AA6760" roughness={0.45} />
            </mesh>
            {/* Full-Coverage Short Black Hair */}
            <mesh geometry={maleCrownHairGeo} scale={[0.98, 1.0, 1.0]}>
              <meshStandardMaterial map={hairTex} roughness={0.74} side={THREE.DoubleSide} />
            </mesh>
            <mesh geometry={maleBackHairGeo} scale={[0.98, 1.0, 1.0]}>
              <meshStandardMaterial map={hairTex} roughness={0.74} side={THREE.DoubleSide} />
            </mesh>
            <mesh position={[-0.016, 0.088, 0.036]} rotation={[0.26, 0.22, 0.08]} scale={[1.25, 0.5, 0.8]}>
              <sphereGeometry args={[0.044, 12, 10]} />
              <meshStandardMaterial map={hairTex} roughness={0.74} />
            </mesh>
            <mesh position={[0.024, 0.082, 0.032]} rotation={[0.22, -0.24, -0.1]} scale={[1.1, 0.44, 0.76]}>
              <sphereGeometry args={[0.036, 10, 8]} />
              <meshStandardMaterial map={hairTex} roughness={0.74} />
            </mesh>
            {[-0.084, 0.084].map((sbx) => (
              <mesh key={sbx} position={[sbx, 0.018, 0.008]} scale={[0.42, 1.15, 0.7]}>
                <sphereGeometry args={[0.02, 8, 8]} />
                <meshStandardMaterial map={hairTex} roughness={0.75} />
              </mesh>
            ))}
          </group>

          {/* Climber Contoured Arms & 5-Finger Hands */}
          {[
            { ref: cArmLRef, x: -0.135, thumbX: 0.016 },
            { ref: cArmRRef, x: 0.135, thumbX: -0.016 },
          ].map(({ ref, x, thumbX }) => (
            <group key={x} ref={ref} position={[x, 0.295, 0]}>
              <mesh position={[0, -0.06, 0]}>
                <capsuleGeometry args={[0.034, 0.085, 6, 10]} />
                <meshPhysicalMaterial map={climberTopTex} roughness={0.7} />
              </mesh>
              <mesh geometry={contouredForearmGeo} position={[0, -0.115, 0.005]} rotation={[0.18, 0, 0]}>
                <meshPhysicalMaterial map={skinTex} roughness={0.56} />
              </mesh>
              <group position={[0, -0.265, 0.034]}>
                <mesh scale={[0.9, 0.52, 1.1]}>
                  <sphereGeometry args={[0.022, 8, 8]} />
                  <meshPhysicalMaterial map={skinTex} roughness={0.56} />
                </mesh>
                <mesh position={[thumbX, -0.004, 0.008]} rotation={[0.4, 0, thumbX > 0 ? -0.5 : 0.5]}>
                  <capsuleGeometry args={[0.0052, 0.016, 4, 6]} />
                  <meshPhysicalMaterial map={skinTex} roughness={0.56} />
                </mesh>
                {[-0.011, -0.0035, 0.0035, 0.011].map((fx) => (
                  <mesh key={fx} position={[fx, -0.02, 0.011]} rotation={[0.35, 0, 0]}>
                    <capsuleGeometry args={[0.0042, 0.018, 4, 6]} />
                    <meshPhysicalMaterial map={skinTex} roughness={0.56} />
                  </mesh>
                ))}
              </group>
            </group>
          ))}
        </group>
      </group>

      {/* CHARACTER 1: Helper (Sage-Teal Casual Top & Denim Jeans, Contoured Limbs & 5-Finger Hands) */}
      <group ref={helperRef} position={[0.16, 0.175, 0.02]} rotation={[0, -0.35, 0]} scale={0.55}>
        {[-0.062, 0.062].map((lx) => (
          <group key={lx} position={[lx, 0.36, 0]}>
            <mesh geometry={contouredLegGeo}>
              <meshStandardMaterial color="#2F3E4E" roughness={0.76} />
            </mesh>
            <mesh position={[0, -0.32, 0.025]} scale={[0.82, 0.52, 1.35]}>
              <sphereGeometry args={[0.032, 10, 8]} />
              <meshStandardMaterial color="#FFF4DF" roughness={0.6} />
            </mesh>
          </group>
        ))}

        <group ref={helperTorsoRef} position={[0, 0.36, 0]}>
          <mesh position={[0, 0.008, 0]} rotation={[Math.PI / 2, 0, 0]}>
            <torusGeometry args={[0.086, 0.011, 6, 18]} />
            <meshStandardMaterial color="#25313E" roughness={0.7} />
          </mesh>
          <mesh geometry={femaleTorsoGeo} scale={[1.04, 1.0, 0.76]}>
            <meshPhysicalMaterial map={helperTopTex} roughness={0.66} sheen={0.35} sheenColor="#C4E8D9" />
          </mesh>
          {/* Neckline Trim */}
          <mesh position={[0, 0.328, 0.01]} rotation={[Math.PI / 2 + 0.18, 0, 0]}>
            <torusGeometry args={[0.038, 0.006, 6, 16]} />
            <meshStandardMaterial color="#467362" roughness={0.65} />
          </mesh>
          <mesh position={[0, 0.365, 0.006]}>
            <cylinderGeometry args={[0.032, 0.038, 0.075, 12]} />
            <meshPhysicalMaterial map={skinTex} roughness={0.56} />
          </mesh>

          <group ref={helperHeadRef} position={[0, 0.455, 0.008]}>
            <mesh geometry={femaleHeadGeo} scale={[0.96, 1.0, 1.0]}>
              <meshPhysicalMaterial map={skinTex} roughness={0.55} sheen={0.22} sheenColor="#F4C7AA" />
            </mesh>
            <mesh position={[0, 0.004, 0.089]} rotation={[-0.22, 0, 0]}>
              <capsuleGeometry args={[0.006, 0.022, 4, 8]} />
              <meshPhysicalMaterial map={skinTex} roughness={0.55} />
            </mesh>
            <mesh position={[0, -0.011, 0.095]} scale={[1.1, 0.82, 0.88]}>
              <sphereGeometry args={[0.0085, 8, 8]} />
              <meshPhysicalMaterial map={skinTex} roughness={0.55} />
            </mesh>
            {[-0.086, 0.086].map((ex) => (
              <mesh key={ex} position={[ex, 0.002, -0.005]} scale={[0.42, 0.95, 0.65]}>
                <sphereGeometry args={[0.019, 8, 8]} />
                <meshPhysicalMaterial map={skinTex} roughness={0.58} />
              </mesh>
            ))}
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
                  ref={idx === 0 ? hLidLRef : hLidRRef}
                  position={[0, 0.0015, 0.0018]}
                  scale={[1.18, 0.08, 1.0]}
                >
                  <sphereGeometry args={[0.013, 10, 8]} />
                  <meshPhysicalMaterial map={skinTex} roughness={0.56} />
                </mesh>
              </group>
            ))}
            <mesh geometry={browGeo} position={[-0.031, 0.035, 0.086]} rotation={[0, -0.15, 0.05]}>
              <meshStandardMaterial color="#1B1310" roughness={0.8} />
            </mesh>
            <mesh geometry={browGeo} position={[0.031, 0.035, 0.086]} rotation={[0, 0.15, -0.05]}>
              <meshStandardMaterial color="#1B1310" roughness={0.8} />
            </mesh>
            <mesh position={[0, -0.036, 0.084]} rotation={[0.08, 0, Math.PI]}>
              <torusGeometry args={[0.016, 0.0032, 6, 12, Math.PI]} />
              <meshStandardMaterial color="#A85D57" roughness={0.45} />
            </mesh>
            <mesh position={[0, -0.038, 0.083]} scale={[1.25, 0.55, 0.65]}>
              <sphereGeometry args={[0.0095, 10, 8]} />
              <meshStandardMaterial color="#B56B65" roughness={0.42} />
            </mesh>
            {/* Full-Coverage Hair + Ponytail + Hair Tie */}
            <mesh geometry={femaleCrownHairGeo} scale={[0.96, 1.0, 1.0]}>
              <meshStandardMaterial map={hairTex} roughness={0.74} side={THREE.DoubleSide} />
            </mesh>
            <mesh geometry={femaleBackHairGeo} scale={[0.96, 1.0, 1.0]}>
              <meshStandardMaterial map={hairTex} roughness={0.74} side={THREE.DoubleSide} />
            </mesh>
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
            <mesh position={[0, -0.01, -0.102]} rotation={[0.35, 0, 0]}>
              <torusGeometry args={[0.016, 0.005, 5, 12]} />
              <meshStandardMaterial color="#D6B779" roughness={0.4} />
            </mesh>
            <mesh position={[0, -0.04, -0.116]} rotation={[0.25, 0, 0]}>
              <capsuleGeometry args={[0.028, 0.095, 6, 10]} />
              <meshStandardMaterial map={hairTex} roughness={0.74} />
            </mesh>
          </group>

          {/* Helper Contoured Arms & 5-Finger Hands */}
          {[
            { ref: hArmLRef, x: -0.128, thumbX: 0.015 },
            { ref: hArmRRef, x: 0.128, thumbX: -0.015 },
          ].map(({ ref, x, thumbX }) => (
            <group key={x} ref={ref} position={[x, 0.295, 0]}>
              <mesh position={[0, -0.055, 0]}>
                <capsuleGeometry args={[0.032, 0.08, 6, 10]} />
                <meshPhysicalMaterial map={helperTopTex} roughness={0.66} />
              </mesh>
              <mesh geometry={contouredForearmGeo} position={[0, -0.11, 0.005]} rotation={[0.2, 0, 0]}>
                <meshPhysicalMaterial map={skinTex} roughness={0.56} />
              </mesh>
              <group position={[0, -0.26, 0.034]}>
                <mesh scale={[0.9, 0.52, 1.1]}>
                  <sphereGeometry args={[0.021, 8, 8]} />
                  <meshPhysicalMaterial map={skinTex} roughness={0.56} />
                </mesh>
                <mesh position={[thumbX, -0.004, 0.008]} rotation={[0.4, 0, thumbX > 0 ? -0.5 : 0.5]}>
                  <capsuleGeometry args={[0.005, 0.015, 4, 6]} />
                  <meshPhysicalMaterial map={skinTex} roughness={0.56} />
                </mesh>
                {[-0.01, -0.0032, 0.0032, 0.01].map((fx) => (
                  <mesh key={fx} position={[fx, -0.019, 0.01]} rotation={[0.35, 0, 0]}>
                    <capsuleGeometry args={[0.004, 0.017, 4, 6]} />
                    <meshPhysicalMaterial map={skinTex} roughness={0.56} />
                  </mesh>
                ))}
              </group>
            </group>
          ))}
        </group>
      </group>
    </group>
  );
});

export default BiggestSupportExhibit;
