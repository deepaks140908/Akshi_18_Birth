import { memo, useEffect, useMemo, useRef } from 'react';
import { useFrame } from '@react-three/fiber';
import * as THREE from 'three';
import { useReducedMotion } from '../hooks/useReducedMotion';
import { supportCameraOffset } from '../data/specialQualities';

function easeInOutCubic(p) {
  const c = THREE.MathUtils.clamp(p, 0, 1);
  return c < 0.5 ? 4 * c * c * c : 1 - Math.pow(-2 * c + 2, 3) / 2;
}

/**
 * Generates lightweight procedural wax textures, sculpted teardrop flame geometry,
 * and melted candle rim geometry.
 */
function createCandleAssets() {
  // Natural teardrop flame profile
  const flamePts = [
    new THREE.Vector2(0.0, 0.0),
    new THREE.Vector2(0.015, 0.008),
    new THREE.Vector2(0.019, 0.024),
    new THREE.Vector2(0.014, 0.044),
    new THREE.Vector2(0.006, 0.064),
    new THREE.Vector2(0.0, 0.076),
  ];
  const flameGeo = new THREE.LatheGeometry(flamePts, 14);

  const makeWaxTex = (baseHex, warmShade) => {
    const canvas = document.createElement('canvas');
    canvas.width = 256;
    canvas.height = 256;
    const ctx = canvas.getContext('2d');
    const grad = ctx.createLinearGradient(0, 0, 0, 256);
    grad.addColorStop(0, warmShade);
    grad.addColorStop(0.35, baseHex);
    grad.addColorStop(1, baseHex);
    ctx.fillStyle = grad;
    ctx.fillRect(0, 0, 256, 256);
    for (let i = 0; i < 650; i += 1) {
      const x = (i * 73) % 256;
      const y = (i * 149) % 256;
      ctx.fillStyle = i % 2 === 0 ? 'rgba(255,250,240,0.08)' : 'rgba(205,175,135,0.06)';
      ctx.fillRect(x, y, 2, 3);
    }
    const tex = new THREE.CanvasTexture(canvas);
    tex.colorSpace = THREE.SRGBColorSpace;
    return tex;
  };

  const creamWaxTex = makeWaxTex('#F6E9D2', '#FFF4DF');
  const ivoryWaxTex = makeWaxTex('#FFF8EC', '#FFFFFF');

  return { flameGeo, creamWaxTex, ivoryWaxTex };
}

/**
 * Reusable Realistic 3D Candle with Gold-Detailed Holder, Melted Wax Drips, Wick & Teardrop Flame.
 */
const RealisticCandle = memo(function RealisticCandle({
  position,
  height,
  radius,
  waxTex,
  flameGeo,
  flameRef,
  lightRef,
  emberRef,
  lightColor = '#FFCF7A',
}) {
  const holderTopY = 0.058;
  const candleCenterY = holderTopY + height / 2;
  const topY = holderTopY + height;

  return (
    <group position={position}>
      {/* Gold-Detailed Candle Holder */}
      <mesh position={[0, 0.012, 0]}>
        <cylinderGeometry args={[radius + 0.042, radius + 0.052, 0.024, 24]} />
        <meshStandardMaterial color="#D8B56D" metalness={0.82} roughness={0.24} />
      </mesh>
      <mesh position={[0, 0.034, 0]}>
        <cylinderGeometry args={[radius + 0.026, radius + 0.038, 0.022, 24]} />
        <meshStandardMaterial color="#294B3A" roughness={0.48} />
      </mesh>
      <mesh position={[0, 0.052, 0]} rotation={[Math.PI / 2, 0, 0]}>
        <torusGeometry args={[radius + 0.024, 0.008, 8, 24]} />
        <meshStandardMaterial color="#D8B56D" metalness={0.85} roughness={0.22} />
      </mesh>

      {/* Main Wax Body */}
      <mesh position={[0, candleCenterY, 0]}>
        <cylinderGeometry args={[radius * 0.97, radius, height, 24]} />
        <meshPhysicalMaterial
          map={waxTex}
          roughness={0.38}
          sheen={0.35}
          sheenColor="#FFE9C8"
          clearcoat={0.1}
        />
      </mesh>

      {/* Slightly Concave Melted Wax Rim & Pool at Top */}
      <mesh position={[0, topY - 0.002, 0]} rotation={[Math.PI / 2, 0, 0]}>
        <torusGeometry args={[radius * 0.78, 0.013, 8, 24]} />
        <meshPhysicalMaterial map={waxTex} roughness={0.32} clearcoat={0.2} />
      </mesh>
      <mesh position={[0, topY - 0.005, 0]}>
        <cylinderGeometry args={[radius * 0.74, radius * 0.74, 0.008, 18]} />
        <meshPhysicalMaterial color="#FCEFD9" roughness={0.22} clearcoat={0.35} />
      </mesh>

      {/* Natural Melted Wax Drips Around the Rim */}
      {[
        { angle: 0.3, len: 0.055, r: 0.009 },
        { angle: 1.9, len: 0.042, r: 0.008 },
        { angle: 3.7, len: 0.064, r: 0.0095 },
        { angle: 5.1, len: 0.036, r: 0.0075 },
      ].map((d, idx) => (
        <group key={idx} position={[Math.sin(d.angle) * (radius * 0.96), topY - d.len * 0.5, Math.cos(d.angle) * (radius * 0.96)]}>
          <mesh>
            <capsuleGeometry args={[d.r, d.len, 4, 8]} />
            <meshPhysicalMaterial map={waxTex} roughness={0.3} clearcoat={0.25} />
          </mesh>
        </group>
      ))}

      {/* Braided Cotton Wick */}
      <mesh position={[0, topY + 0.013, 0]}>
        <cylinderGeometry args={[0.0042, 0.0048, 0.03, 8]} />
        <meshStandardMaterial color="#241B16" roughness={0.85} />
      </mesh>

      {/* Glowing Ember Tip (visible when extinguished / relighting) */}
      {emberRef && (
        <mesh ref={emberRef} position={[0, topY + 0.028, 0]} visible={false}>
          <sphereGeometry args={[0.0075, 8, 8]} />
          <meshStandardMaterial color="#FF4518" emissive="#FF551A" emissiveIntensity={2.2} toneMapped={false} />
        </mesh>
      )}

      {/* Natural Teardrop Flame (Outer Amber-Orange + Inner Bright Core) */}
      <group ref={flameRef} position={[0, topY + 0.025, 0]}>
        <mesh geometry={flameGeo}>
          <meshStandardMaterial
            color="#FFA233"
            emissive="#FF7B1A"
            emissiveIntensity={1.65}
            transparent
            opacity={0.9}
            toneMapped={false}
          />
        </mesh>
        <mesh geometry={flameGeo} position={[0, 0.004, 0]} scale={[0.56, 0.64, 0.56]}>
          <meshStandardMaterial
            color="#FFF9DC"
            emissive="#FFE794"
            emissiveIntensity={2.1}
            toneMapped={false}
          />
        </mesh>
        <pointLight ref={lightRef} position={[0, 0.04, 0.03]} color={lightColor} intensity={1.0} distance={2.8} decay={2} />
      </group>
    </group>
  );
});

/**
 * Exhibition 5: "MY BIGGEST SUPPORT" — "A Light That Never Leaves"
 * Two realistic 3D candles on the compact circular green platform.
 * Candle 1 fades & goes out -> ember & smoke trail -> Candle 2 burns steadily ->
 * tiny magical spark travels from Candle 2 to Candle 1's wick -> Candle 1 relights ->
 * both burn together illuminating the platform in warm golden light.
 */
const BiggestSupportExhibit = memo(function BiggestSupportExhibit({ isActive, isSceneActive }) {
  const prefersReducedMotion = useReducedMotion();
  const assets = useMemo(() => createCandleAssets(), []);

  useEffect(() => {
    return () => {
      assets.flameGeo.dispose();
      assets.creamWaxTex.dispose();
      assets.ivoryWaxTex.dispose();
    };
  }, [assets]);

  const flame1Ref = useRef(null);
  const flame2Ref = useRef(null);
  const light1Ref = useRef(null);
  const light2Ref = useRef(null);
  const ember1Ref = useRef(null);
  const sparkRef = useRef(null);
  const smokeRefs = useRef([]);
  const seqTimeRef = useRef(0);

  // Candle positions & wick coordinates (local to <group position={[0, 0.1, 0]}>)
  // Candle 1 (left, shorter warm cream): topY = 0.058 + 0.25 = 0.308, wickTop = 0.335
  // Candle 2 (right, taller ivory): topY = 0.058 + 0.32 = 0.378, wickTop = 0.405
  const c1Wick = [-0.14, 0.336, 0.02];
  const c2Wick = [0.14, 0.406, -0.01];

  useEffect(() => {
    if (!isActive) {
      seqTimeRef.current = 0;
      supportCameraOffset.zoom = 0;
      supportCameraOffset.lookShiftX = 0;
      supportCameraOffset.lookShiftY = 0;
    }
    return () => {
      supportCameraOffset.zoom = 0;
      supportCameraOffset.lookShiftX = 0;
      supportCameraOffset.lookShiftY = 0;
    };
  }, [isActive]);

  useFrame(({ clock }, delta) => {
    if (!isSceneActive) return;
    const t = clock.getElapsedTime();
    const dt = Math.min(delta, 0.05);
    const smooth = prefersReducedMotion ? 1 : 1 - Math.exp(-5 * dt);

    // Organic candle flame flicker
    const flicker1 = 0.94 + Math.sin(t * 11.3) * 0.05 + Math.sin(t * 17.7) * 0.03;
    const flicker2 = 0.95 + Math.sin(t * 10.1 + 1.4) * 0.05 + Math.sin(t * 16.3) * 0.03;
    const sway1 = Math.sin(t * 5.2) * 0.05;
    const sway2 = Math.sin(t * 4.8 + 1.1) * 0.045;

    if (!isActive || prefersReducedMotion) {
      if (flame1Ref.current) {
        flame1Ref.current.visible = true;
        flame1Ref.current.scale.set(0.95, 1.0 * flicker1, 0.95);
        flame1Ref.current.rotation.z = sway1;
      }
      if (flame2Ref.current) {
        flame2Ref.current.visible = true;
        flame2Ref.current.scale.set(1.0, 1.05 * flicker2, 1.0);
        flame2Ref.current.rotation.z = sway2;
      }
      if (light1Ref.current) light1Ref.current.intensity = 1.05;
      if (light2Ref.current) light2Ref.current.intensity = 1.15;
      if (ember1Ref.current) ember1Ref.current.visible = false;
      if (sparkRef.current) sparkRef.current.visible = false;
      smokeRefs.current.forEach((s) => {
        if (s) s.visible = false;
      });
      supportCameraOffset.zoom = 0;
      supportCameraOffset.lookShiftX = 0;
      supportCameraOffset.lookShiftY = 0;
      return;
    }

    seqTimeRef.current += dt;
    const st = seqTimeRef.current;

    // Candle 2 burns steadily throughout the entire sequence
    if (flame2Ref.current) {
      flame2Ref.current.visible = true;
      flame2Ref.current.scale.set(1.0, 1.08 * flicker2, 1.0);
      flame2Ref.current.rotation.z = sway2;
    }
    if (light2Ref.current) {
      light2Ref.current.intensity = st >= 9.6 ? 1.35 : 1.1;
    }

    let targetZoom = 0;
    let targetShiftX = 0;
    let targetShiftY = 0.08;

    // 0.0..1.6s: Both candles burning with natural flames (medium-wide shot)
    if (st < 1.6) {
      if (flame1Ref.current) {
        flame1Ref.current.visible = true;
        flame1Ref.current.scale.set(0.95, 1.0 * flicker1, 0.95);
        flame1Ref.current.rotation.z = sway1;
      }
      if (light1Ref.current) light1Ref.current.intensity = 1.0;
      if (ember1Ref.current) ember1Ref.current.visible = false;
      if (sparkRef.current) sparkRef.current.visible = false;
      smokeRefs.current.forEach((s) => {
        if (s) s.visible = false;
      });
    }
    // 1.6..3.4s: First candle's flame slowly weakens, flickers & goes out; camera moves closer
    else if (st < 3.4) {
      const p = easeInOutCubic((st - 1.6) / 1.8);
      const dieFlicker = Math.max(0.02, (1 - p) * (0.85 + Math.sin(t * 24) * 0.22));
      if (flame1Ref.current) {
        flame1Ref.current.visible = p < 0.96;
        flame1Ref.current.scale.set(dieFlicker * 0.8, dieFlicker * 1.1, dieFlicker * 0.8);
        flame1Ref.current.rotation.z = Math.sin(t * 16) * 0.14;
      }
      if (light1Ref.current) light1Ref.current.intensity = (1 - p) * 0.9;
      if (ember1Ref.current) ember1Ref.current.visible = p > 0.78;
      targetZoom = 0.28 * p;
      targetShiftX = -0.06 * p;
      targetShiftY = 0.1;
    }
    // 3.4..6.0s: First candle extinguished (ember + smoke trail); camera shows second candle clearly
    else if (st < 6.0) {
      const p = (st - 3.4) / 2.6;
      if (flame1Ref.current) flame1Ref.current.visible = false;
      if (light1Ref.current) light1Ref.current.intensity = 0;
      if (ember1Ref.current) {
        ember1Ref.current.visible = true;
        const pulse = 0.7 + Math.sin(t * 6) * 0.3;
        ember1Ref.current.scale.setScalar(0.85 + pulse * 0.2);
      }
      // Delicate rising smoke trail
      smokeRefs.current.forEach((s, idx) => {
        if (!s) return;
        s.visible = true;
        const sp = ((st - 3.4) * 0.55 + idx * 0.2) % 1;
        s.position.set(
          c1Wick[0] + Math.sin(t * 2.2 + idx) * 0.018 * sp,
          c1Wick[1] + 0.02 + sp * 0.18,
          c1Wick[2] + Math.cos(t * 1.8 + idx) * 0.012 * sp
        );
        s.scale.setScalar(0.5 + sp * 1.2);
        s.material.opacity = (1 - sp) * 0.34 * (1 - Math.max(0, (p - 0.8) / 0.2));
      });
      targetZoom = 0.32;
      targetShiftX = THREE.MathUtils.lerp(-0.06, 0.1, easeInOutCubic(Math.min(1, p * 1.3)));
      targetShiftY = 0.12;
    }
    // 6.0..7.8s: Tiny magical spark travels from second candle's flame to first candle's wick
    else if (st < 7.8) {
      const p = easeInOutCubic((st - 6.0) / 1.8);
      if (flame1Ref.current) flame1Ref.current.visible = false;
      if (light1Ref.current) light1Ref.current.intensity = 0;
      if (ember1Ref.current) ember1Ref.current.visible = true;
      smokeRefs.current.forEach((s) => {
        if (s) s.visible = false;
      });

      if (sparkRef.current) {
        sparkRef.current.visible = true;
        sparkRef.current.position.set(
          THREE.MathUtils.lerp(c2Wick[0], c1Wick[0], p),
          THREE.MathUtils.lerp(c2Wick[1] + 0.03, c1Wick[1] + 0.005, p) + Math.sin(p * Math.PI) * 0.085,
          THREE.MathUtils.lerp(c2Wick[2], c1Wick[2], p)
        );
        sparkRef.current.scale.setScalar(0.85 + Math.sin(t * 22) * 0.22);
      }
      targetZoom = 0.34;
      targetShiftX = THREE.MathUtils.lerp(0.1, -0.1, p);
      targetShiftY = 0.12;
    }
    // 7.8..9.6s: First candle's wick glows red -> small flame appears & grows into stable flame
    else if (st < 9.6) {
      const p = (st - 7.8) / 1.8;
      if (sparkRef.current) sparkRef.current.visible = false;
      if (ember1Ref.current) {
        ember1Ref.current.visible = p < 0.45;
        ember1Ref.current.scale.setScalar(1.25);
      }
      const grow = easeInOutCubic(Math.max(0, (p - 0.18) / 0.82));
      if (flame1Ref.current) {
        flame1Ref.current.visible = p >= 0.18;
        flame1Ref.current.scale.set(0.95 * grow, 1.0 * grow * flicker1, 0.95 * grow);
        flame1Ref.current.rotation.z = sway1;
      }
      if (light1Ref.current) light1Ref.current.intensity = grow * 1.15;
      targetZoom = THREE.MathUtils.lerp(0.34, 0.16, easeInOutCubic(p));
      targetShiftX = THREE.MathUtils.lerp(-0.1, 0, easeInOutCubic(p));
      targetShiftY = 0.1;
    }
    // 9.6s+: Both candles burn together, gently illuminating the entire small platform
    else {
      if (sparkRef.current) sparkRef.current.visible = false;
      if (ember1Ref.current) ember1Ref.current.visible = false;
      smokeRefs.current.forEach((s) => {
        if (s) s.visible = false;
      });
      if (flame1Ref.current) {
        flame1Ref.current.visible = true;
        flame1Ref.current.scale.set(0.98, 1.04 * flicker1, 0.98);
        flame1Ref.current.rotation.z = sway1;
      }
      if (light1Ref.current) light1Ref.current.intensity = 1.25;
      targetZoom = 0;
      targetShiftX = 0;
      targetShiftY = 0.08;
    }

    supportCameraOffset.zoom = THREE.MathUtils.lerp(supportCameraOffset.zoom, targetZoom, smooth);
    supportCameraOffset.lookShiftX = THREE.MathUtils.lerp(supportCameraOffset.lookShiftX, targetShiftX, smooth);
    supportCameraOffset.lookShiftY = THREE.MathUtils.lerp(supportCameraOffset.lookShiftY, targetShiftY, smooth);
  });

  return (
    <group position={[0, 0.1, 0]}>
      {/* Existing Small Circular Green Platform */}
      <group position={[0, 0, 0.02]}>
        <mesh position={[0, 0.025, 0]}>
          <cylinderGeometry args={[0.52, 0.56, 0.05, 28]} />
          <meshStandardMaterial color="#6DA356" roughness={0.88} />
        </mesh>
        <mesh position={[0, 0.052, 0]}>
          <cylinderGeometry args={[0.45, 0.49, 0.014, 24]} />
          <meshStandardMaterial color="#78AE60" roughness={0.86} />
        </mesh>
        {[
          [-0.36, 0.06, 0.18, '#FFF3B0'],
          [0.36, 0.06, 0.18, '#F4A6B8'],
          [-0.3, 0.06, -0.22, '#FFD78A'],
          [0.32, 0.06, -0.2, '#FFF3B0'],
        ].map(([fx, fy, fz, fc], idx) => (
          <mesh key={idx} position={[fx, fy, fz]}>
            <sphereGeometry args={[0.026, 8, 8]} />
            <meshStandardMaterial color={fc} roughness={0.65} />
          </mesh>
        ))}
      </group>

      {/* Candle 1 (Left): Slightly Shorter Warm Cream Candle (Fades Out & Relights) */}
      <RealisticCandle
        position={[-0.14, 0.058, 0.02]}
        height={0.25}
        radius={0.065}
        waxTex={assets.creamWaxTex}
        flameGeo={assets.flameGeo}
        flameRef={flame1Ref}
        lightRef={light1Ref}
        emberRef={ember1Ref}
        lightColor="#FFCC70"
      />

      {/* Candle 2 (Right): Slightly Taller Ivory Candle (Burns Steadily & Shares Its Light) */}
      <RealisticCandle
        position={[0.14, 0.058, -0.01]}
        height={0.32}
        radius={0.068}
        waxTex={assets.ivoryWaxTex}
        flameGeo={assets.flameGeo}
        flameRef={flame2Ref}
        lightRef={light2Ref}
        lightColor="#FFD584"
      />

      {/* Delicate Smoke Trail (Appears When Candle 1 Is Extinguished) */}
      {[0, 1, 2, 3, 4].map((idx) => (
        <mesh
          key={idx}
          ref={(el) => {
            smokeRefs.current[idx] = el;
          }}
          visible={false}
        >
          <sphereGeometry args={[0.013, 8, 8]} />
          <meshBasicMaterial color="#EAE3D8" transparent opacity={0.25} depthWrite={false} />
        </mesh>
      ))}

      {/* Tiny Magical Spark Travelling From Candle 2 to Candle 1 */}
      <group ref={sparkRef} visible={false}>
        <mesh>
          <sphereGeometry args={[0.011, 10, 10]} />
          <meshBasicMaterial color="#FFFBE6" toneMapped={false} />
        </mesh>
        <mesh>
          <sphereGeometry args={[0.024, 10, 10]} />
          <meshBasicMaterial color="#FFD26A" transparent opacity={0.45} toneMapped={false} />
        </mesh>
      </group>
    </group>
  );
});

export default BiggestSupportExhibit;
