import { memo, useEffect, useMemo } from 'react';
import * as THREE from 'three';

/**
 * Generates lightweight procedural soft-grey baby elephant skin texture
 * and subtle sculpted tail/trunk geometry.
 */
function createElephantAssets() {
  const canvas = document.createElement('canvas');
  canvas.width = 256;
  canvas.height = 256;
  const ctx = canvas.getContext('2d');
  ctx.fillStyle = '#A4ABB6';
  ctx.fillRect(0, 0, 256, 256);
  const grad = ctx.createRadialGradient(128, 128, 24, 128, 128, 128);
  grad.addColorStop(0, 'rgba(210, 216, 224, 0.32)');
  grad.addColorStop(1, 'rgba(128, 136, 148, 0.25)');
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, 256, 256);
  for (let i = 0; i < 900; i += 1) {
    const x = (i * 83) % 256;
    const y = (i * 139) % 256;
    ctx.fillStyle = i % 2 === 0 ? 'rgba(255,255,255,0.05)' : 'rgba(85,92,104,0.05)';
    ctx.fillRect(x, y, 2, 2);
  }
  const skinTex = new THREE.CanvasTexture(canvas);
  skinTex.colorSpace = THREE.SRGBColorSpace;

  const tailCurve = new THREE.CatmullRomCurve3([
    new THREE.Vector3(0, 0, 0),
    new THREE.Vector3(0, -0.08, -0.06),
    new THREE.Vector3(0.02, -0.18, -0.08),
  ]);
  const tailGeo = new THREE.TubeGeometry(tailCurve, 10, 0.014, 6, false);

  return { skinTex, tailGeo };
}

/**
 * Charming 3D storybook baby elephant with articulated 4 legs, flapping ears,
 * blinking expressive eyes, and a 3-segment articulated trunk for physically
 * pushing open the Wonderland gate and waving welcome.
 */
const BabyElephant3D = memo(function BabyElephant3D({
  rootRef,
  headRef,
  earLRef,
  earRRef,
  lidLRef,
  lidRRef,
  trunkBaseRef,
  trunkMidRef,
  trunkTipRef,
  legFLRef,
  legFRRef,
  legBLRef,
  legBRRef,
  visible = true,
}) {
  const { skinTex, tailGeo } = useMemo(() => createElephantAssets(), []);

  useEffect(() => {
    return () => {
      skinTex.dispose();
      tailGeo.dispose();
    };
  }, [skinTex, tailGeo]);

  return (
    <group ref={rootRef} position={[-2.65, -1.61, 1.75]} visible={visible} scale={1.38}>
      {/* Grounded 4 Articulated Baby Elephant Legs (Feet sit cleanly at y = 0) */}
      {[
        { ref: legFLRef, x: -0.13, z: 0.16 },
        { ref: legFRRef, x: 0.13, z: 0.16 },
        { ref: legBLRef, x: -0.13, z: -0.18 },
        { ref: legBRRef, x: 0.13, z: -0.18 },
      ].map(({ ref, x, z }) => (
        <group key={`${x}_${z}`} ref={ref} position={[x, 0.28, z]}>
          <mesh position={[0, -0.13, 0]}>
            <cylinderGeometry args={[0.075, 0.085, 0.24, 12]} />
            <meshPhysicalMaterial map={skinTex} roughness={0.78} sheen={0.25} sheenColor="#D6DCE5" />
          </mesh>
          <mesh position={[0, -0.24, 0.01]}>
            <cylinderGeometry args={[0.086, 0.09, 0.07, 12]} />
            <meshPhysicalMaterial map={skinTex} roughness={0.82} />
          </mesh>
          {/* Cute Pale Toenail Accents */}
          {[-0.032, 0, 0.032].map((tx) => (
            <mesh key={tx} position={[tx, -0.26, 0.084]} scale={[0.9, 0.8, 0.5]}>
              <sphereGeometry args={[0.016, 6, 6]} />
              <meshStandardMaterial color="#EAE3D5" roughness={0.55} />
            </mesh>
          ))}
        </group>
      ))}

      {/* Chubby Baby Elephant Body */}
      <mesh position={[0, 0.43, -0.02]} scale={[0.95, 0.92, 1.22]}>
        <sphereGeometry args={[0.28, 20, 16]} />
        <meshPhysicalMaterial map={skinTex} roughness={0.76} sheen={0.3} sheenColor="#DCE2EB" />
      </mesh>

      {/* Cute Curved Tail */}
      <group position={[0, 0.44, -0.34]}>
        <mesh geometry={tailGeo}>
          <meshPhysicalMaterial map={skinTex} roughness={0.8} />
        </mesh>
        <mesh position={[0.02, -0.19, -0.08]} scale={[0.8, 1.3, 0.8]}>
          <sphereGeometry args={[0.026, 8, 8]} />
          <meshStandardMaterial color="#4A4E57" roughness={0.85} />
        </mesh>
      </group>

      {/* Expressive Baby Elephant Head, Large Flapping Ears & Articulated Trunk */}
      <group ref={headRef} position={[0, 0.62, 0.25]}>
        {/* Rounded Cranium & Forehead */}
        <mesh scale={[1.02, 1.0, 0.98]}>
          <sphereGeometry args={[0.21, 20, 16]} />
          <meshPhysicalMaterial map={skinTex} roughness={0.74} sheen={0.3} sheenColor="#DCE2EB" />
        </mesh>
        {/* Soft Rosy Cheeks */}
        {[-0.12, 0.12].map((cx) => (
          <mesh key={cx} position={[cx, -0.04, 0.15]} scale={[1.1, 0.8, 0.5]}>
            <sphereGeometry args={[0.045, 8, 8]} />
            <meshStandardMaterial color="#EFA8B2" roughness={0.75} transparent opacity={0.42} />
          </mesh>
        ))}

        {/* Expressive Shiny Eyes + Blinking Lids */}
        {[-0.085, 0.085].map((ex, idx) => (
          <group key={ex} position={[ex, 0.03, 0.175]}>
            <mesh>
              <sphereGeometry args={[0.026, 12, 10]} />
              <meshStandardMaterial color="#FFFDF9" roughness={0.2} />
            </mesh>
            <mesh position={[0, 0, 0.015]}>
              <sphereGeometry args={[0.017, 10, 10]} />
              <meshStandardMaterial color="#181518" roughness={0.12} metalness={0.15} />
            </mesh>
            <mesh position={[0.005, 0.006, 0.029]}>
              <sphereGeometry args={[0.005, 6, 6]} />
              <meshBasicMaterial color="#FFFFFF" />
            </mesh>
            <mesh
              ref={idx === 0 ? lidLRef : lidRRef}
              position={[0, 0.004, 0.004]}
              scale={[1.08, 0.08, 1.08]}
            >
              <sphereGeometry args={[0.028, 10, 8]} />
              <meshPhysicalMaterial map={skinTex} roughness={0.74} />
            </mesh>
          </group>
        ))}

        {/* Cute Cheerful Smile */}
        <mesh position={[0, -0.075, 0.185]} rotation={[0.15, 0, Math.PI]}>
          <torusGeometry args={[0.032, 0.0055, 6, 12, Math.PI]} />
          <meshStandardMaterial color="#585E6A" roughness={0.6} />
        </mesh>

        {/* Tiny Ivory Baby Tusks */}
        {[-0.068, 0.068].map((tx, idx) => (
          <mesh key={tx} position={[tx, -0.085, 0.18]} rotation={[0.85, idx === 0 ? -0.25 : 0.25, 0]}>
            <coneGeometry args={[0.016, 0.055, 8]} />
            <meshStandardMaterial color="#FFF7E6" roughness={0.35} />
          </mesh>
        ))}

        {/* Large Flapping Baby Elephant Ears */}
        {[
          { ref: earLRef, x: -0.19, dir: -1 },
          { ref: earRRef, x: 0.19, dir: 1 },
        ].map(({ ref, x, dir }) => (
          <group key={x} ref={ref} position={[x, 0.02, -0.02]} rotation={[0, dir * 0.25, 0]}>
            <mesh position={[dir * 0.12, -0.01, 0]} scale={[1.05, 1.28, 0.22]}>
              <sphereGeometry args={[0.145, 14, 12]} />
              <meshPhysicalMaterial map={skinTex} roughness={0.78} />
            </mesh>
            <mesh position={[dir * 0.12, -0.015, 0.022]} scale={[0.78, 0.95, 0.15]}>
              <sphereGeometry args={[0.12, 12, 10]} />
              <meshStandardMaterial color="#E6B2BA" roughness={0.78} />
            </mesh>
          </group>
        ))}

        {/* 3-Segment Articulated Trunk (Extends to Push Gate Doors & Waves Welcome) */}
        <group ref={trunkBaseRef} position={[0, -0.04, 0.18]}>
          <mesh position={[0, -0.05, 0.02]} rotation={[0.25, 0, 0]}>
            <cylinderGeometry args={[0.052, 0.044, 0.14, 12]} />
            <meshPhysicalMaterial map={skinTex} roughness={0.76} />
          </mesh>
          <group ref={trunkMidRef} position={[0, -0.11, 0.04]}>
            <mesh position={[0, -0.05, 0.02]} rotation={[0.25, 0, 0]}>
              <cylinderGeometry args={[0.043, 0.034, 0.13, 12]} />
              <meshPhysicalMaterial map={skinTex} roughness={0.76} />
            </mesh>
            <group ref={trunkTipRef} position={[0, -0.11, 0.035]}>
              <mesh position={[0, -0.04, 0.015]} rotation={[0.25, 0, 0]}>
                <cylinderGeometry args={[0.033, 0.024, 0.1, 10]} />
                <meshPhysicalMaterial map={skinTex} roughness={0.76} />
              </mesh>
              <mesh position={[0, -0.09, 0.028]}>
                <sphereGeometry args={[0.025, 10, 8]} />
                <meshPhysicalMaterial map={skinTex} roughness={0.76} />
              </mesh>
            </group>
          </group>
        </group>
      </group>
    </group>
  );
});

export default BabyElephant3D;
