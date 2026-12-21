import { memo, useEffect, useMemo, useRef } from 'react';
import { useFrame } from '@react-three/fiber';
import * as THREE from 'three';

const WARM_TONES = [
  new THREE.Color('#FFF9E6'), // Warm white
  new THREE.Color('#FFD78A'), // Warm amber
  new THREE.Color('#F3DAA0'), // Soft champagne gold
];

/**
 * Generates coordinated vertical & draped exterior serial-light strands
 * around the museum roof eaves, side pillars, upper facade, and door frame,
 * keeping the central signboard and swinging doors completely unobstructed.
 */
function buildExteriorBulbLayout() {
  const bulbs = [];
  const strands = [];
  let strandIdx = 0;

  const addVerticalStrand = (x, topY, bottomY, z, count, patternType) => {
    strands.push({
      x,
      y: (topY + bottomY) / 2,
      z,
      length: topY - bottomY,
    });
    for (let i = 0; i < count; i += 1) {
      const frac = count === 1 ? 0 : i / (count - 1);
      bulbs.push({
        pos: [x, THREE.MathUtils.lerp(topY, bottomY, frac), z + 0.012],
        strandIndex: strandIdx,
        bulbIndex: i,
        patternType,
        toneIdx: (strandIdx + i) % WARM_TONES.length,
        phase: strandIdx * 0.43 + i * 0.27,
      });
    }
    strandIdx += 1;
  };

  // 1. Left & Right Roof Eave Hanging Strands (clear of central signboard x: [-1.85, 1.85])
  const roofXs = [-4.55, -4.15, -3.75, -3.35, -2.95, -2.55, -2.15, 2.15, 2.55, 2.95, 3.35, 3.75, 4.15, 4.55];
  roofXs.forEach((rx, idx) => {
    const drop = idx % 2 === 0 ? 0.48 : 0.34;
    const count = idx % 2 === 0 ? 5 : 4;
    addVerticalStrand(rx, 2.18, 2.18 - drop, 0.17, count, idx % 3);
  });

  // 2. Exterior Pilaster Vertical Cascades (flanking walls & entrance)
  const pillarXs = [-4.5, -3.55, -2.15, -1.24, 1.24, 2.15, 3.55, 4.5];
  pillarXs.forEach((px, idx) => {
    addVerticalStrand(px, 2.12, 0.28, 0.19, 8, idx % 2 === 0 ? 0 : 2);
  });

  // 3. Upper Facade Window Garlands (left & right decorative frames at x = ±2.85)
  [-2.85, 2.85].forEach((wx, wIdx) => {
    [-0.45, -0.15, 0.15, 0.45].forEach((dx, dIdx) => {
      const sag = Math.abs(dx) < 0.25 ? 0.12 : 0.05;
      bulbs.push({
        pos: [wx + dx, 1.68 - sag, 0.16],
        strandIndex: 30 + wIdx,
        bulbIndex: dIdx,
        patternType: 1,
        toneIdx: (wIdx + dIdx) % WARM_TONES.length,
        phase: dIdx * 0.6,
      });
    });
  });

  // 4. Entrance Door Frame Fairy Lights (top lintel + sides, clear of swinging doors)
  for (let i = 0; i <= 8; i += 1) {
    const x = THREE.MathUtils.lerp(-1.08, 1.08, i / 8);
    bulbs.push({
      pos: [x, 1.64, 0.16],
      strandIndex: 40,
      bulbIndex: i,
      patternType: 2,
      toneIdx: i % WARM_TONES.length,
      phase: i * 0.35,
    });
  }

  return { bulbs, strands };
}

/**
 * Lightweight instanced festive serial lights for the Magical Friendship Museum exterior.
 * Renders all ~150 bulbs in a single draw call for smooth ~30 FPS on Intel Core i3.
 */
const MuseumExteriorLights = memo(function MuseumExteriorLights({ isActive, reducedMotion }) {
  const meshRef = useRef(null);
  const { bulbs, strands } = useMemo(() => buildExteriorBulbLayout(), []);
  const dummy = useMemo(() => new THREE.Object3D(), []);
  const tempColor = useMemo(() => new THREE.Color(), []);
  const dimColor = useMemo(() => new THREE.Color('#6B4D24'), []);

  // Initialize static bulb transforms once
  useEffect(() => {
    if (!meshRef.current) return;
    bulbs.forEach((b, i) => {
      dummy.position.set(b.pos[0], b.pos[1], b.pos[2]);
      dummy.scale.setScalar(1);
      dummy.updateMatrix();
      meshRef.current.setMatrixAt(i, dummy.matrix);
      meshRef.current.setColorAt(i, WARM_TONES[b.toneIdx]);
    });
    meshRef.current.instanceMatrix.needsUpdate = true;
    if (meshRef.current.instanceColor) meshRef.current.instanceColor.needsUpdate = true;
  }, [bulbs, dummy]);

  // Coordinated sequential twinkling, waterfall & alternating patterns
  useFrame(({ clock }) => {
    if (!isActive || !meshRef.current) return;
    const t = clock.getElapsedTime();

    for (let i = 0; i < bulbs.length; i += 1) {
      const b = bulbs[i];
      let brightness = 0.88;

      if (!reducedMotion) {
        let wave = 0;
        if (b.patternType === 0) {
          // Top-to-bottom waterfall cascade
          wave = Math.sin(t * 2.5 - b.bulbIndex * 0.65 - b.strandIndex * 0.32);
        } else if (b.patternType === 1) {
          // Gentle alternating bulb twinkle
          wave = Math.sin(t * 2.1 + (b.bulbIndex % 2) * Math.PI + b.strandIndex * 0.45);
        } else {
          // Smooth sequential marquee shimmer
          wave = Math.sin(t * 1.9 - b.phase);
        }
        brightness = 0.34 + 0.66 * Math.pow(0.5 + 0.5 * wave, 1.7);
      }

      tempColor.copy(dimColor).lerp(WARM_TONES[b.toneIdx], brightness);
      meshRef.current.setColorAt(i, tempColor);
    }

    if (meshRef.current.instanceColor) {
      meshRef.current.instanceColor.needsUpdate = true;
    }
  });

  return (
    <group>
      {/* Thin Hanging Wire Strands */}
      {strands.map((s, idx) => (
        <mesh key={idx} position={[s.x, s.y, s.z]}>
          <cylinderGeometry args={[0.0035, 0.0035, s.length, 4]} />
          <meshStandardMaterial color="#294B3A" roughness={0.8} />
        </mesh>
      ))}

      {/* Single-Draw-Call Instanced Warm Fairy Bulbs */}
      <instancedMesh ref={meshRef} args={[null, null, bulbs.length]}>
        <sphereGeometry args={[0.026, 7, 6]} />
        <meshBasicMaterial color="#FFFFFF" toneMapped={false} />
      </instancedMesh>
    </group>
  );
});

export default MuseumExteriorLights;
