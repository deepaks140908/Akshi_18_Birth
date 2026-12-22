import { memo, useEffect, useMemo, useRef } from 'react';
import { useFrame } from '@react-three/fiber';
import * as THREE from 'three';

const WARM_TONES = [
  new THREE.Color('#FFF9E6'), // Warm white
  new THREE.Color('#F5DFA8'), // Champagne gold
  new THREE.Color('#FFD78A'), // Warm amber
];

/**
 * Generates coordinated vertical & curved serial-light strands across the entire
 * Fairytale Friendship Palace exterior: roof outline, central dome rim, corner turrets,
 * wing pilasters, entrance pillars, and arched doorway frame.
 */
function buildPalaceBulbLayout() {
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
        phase: strandIdx * 0.41 + i * 0.29,
      });
    }
    strandIdx += 1;
  };

  // 1. Entire Roof Outline Vertical Hanging Strands (Left Wing, Center, Right Wing)
  const wingRoofXs = [
    -4.35, -3.95, -3.55, -3.15, -2.75, -2.35, -1.95,
    1.95, 2.35, 2.75, 3.15, 3.55, 3.95, 4.35,
  ];
  wingRoofXs.forEach((rx, idx) => {
    const drop = idx % 2 === 0 ? 0.44 : 0.3;
    const count = idx % 2 === 0 ? 5 : 4;
    addVerticalStrand(rx, 2.18, 2.18 - drop, 0.22, count, idx % 3);
  });

  // 2. Central Pavilion Upper Eaves (above entrance portico)
  [-1.45, -1.05, -0.65, -0.25, 0.25, 0.65, 1.05, 1.45].forEach((cx, idx) => {
    const drop = idx % 2 === 0 ? 0.3 : 0.22;
    addVerticalStrand(cx, 2.42, 2.42 - drop, 0.32, 3, (idx + 1) % 3);
  });

  // 3. Central Royal Dome Rim Lights
  for (let i = 0; i <= 10; i += 1) {
    const a = THREE.MathUtils.lerp(-Math.PI * 0.45, Math.PI * 0.45, i / 10);
    bulbs.push({
      pos: [Math.sin(a) * 1.12, 2.48 + Math.cos(a) * 0.14, 0.08 + Math.cos(a) * 0.25],
      strandIndex: 50,
      bulbIndex: i,
      patternType: 2,
      toneIdx: i % WARM_TONES.length,
      phase: i * 0.35,
    });
  }

  // 4. Corner Turrets & Wing Pilaster Vertical Cascades
  [-4.65, -3.55, -2.05, 2.05, 3.55, 4.65].forEach((px, idx) => {
    addVerticalStrand(px, 2.14, 0.32, 0.26, 8, idx % 2 === 0 ? 0 : 2);
  });

  // 5. Grand Entrance Portico Pillars (4 columns flanking doorway)
  [-1.68, -1.22, 1.22, 1.68].forEach((px, idx) => {
    addVerticalStrand(px, 2.05, 0.28, 0.42, 8, idx % 2 === 0 ? 0 : 1);
  });

  // 6. Main Entrance Curved Arch Frame Lights (clear of swinging doors)
  for (let i = 0; i <= 10; i += 1) {
    const a = THREE.MathUtils.lerp(-Math.PI * 0.48, Math.PI * 0.48, i / 10);
    bulbs.push({
      pos: [Math.sin(a) * 1.14, 1.64 + Math.cos(a) * 0.44, 0.3],
      strandIndex: 60,
      bulbIndex: i,
      patternType: 1,
      toneIdx: i % WARM_TONES.length,
      phase: i * 0.4,
    });
  }

  return { bulbs, strands };
}

/**
 * Lightweight instanced festive serial lights for the Fairytale Friendship Palace.
 * Renders ~175 individual warm bulbs in a single draw call for smooth ~30 FPS on Intel Core i3.
 */
const MuseumExteriorLights = memo(function MuseumExteriorLights({ isActive, reducedMotion }) {
  const meshRef = useRef(null);
  const { bulbs, strands } = useMemo(() => buildPalaceBulbLayout(), []);
  const dummy = useMemo(() => new THREE.Object3D(), []);
  const tempColor = useMemo(() => new THREE.Color(), []);
  const dimColor = useMemo(() => new THREE.Color('#6D4E24'), []);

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

  useFrame(({ clock }) => {
    if (!isActive || !meshRef.current) return;
    const t = clock.getElapsedTime();

    for (let i = 0; i < bulbs.length; i += 1) {
      const b = bulbs[i];
      let brightness = 0.88;

      if (!reducedMotion) {
        let wave = 0;
        if (b.patternType === 0) {
          wave = Math.sin(t * 2.4 - b.bulbIndex * 0.62 - b.strandIndex * 0.34);
        } else if (b.patternType === 1) {
          wave = Math.sin(t * 2.0 + (b.bulbIndex % 2) * Math.PI + b.strandIndex * 0.45);
        } else {
          wave = Math.sin(t * 1.85 - b.phase);
        }
        brightness = 0.36 + 0.64 * Math.pow(0.5 + 0.5 * wave, 1.65);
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
      {strands.map((s, idx) => (
        <mesh key={idx} position={[s.x, s.y, s.z]}>
          <cylinderGeometry args={[0.0032, 0.0032, s.length, 4]} />
          <meshStandardMaterial color="#294B3A" roughness={0.8} />
        </mesh>
      ))}
      <instancedMesh ref={meshRef} args={[null, null, bulbs.length]}>
        <sphereGeometry args={[0.025, 7, 6]} />
        <meshBasicMaterial color="#FFFFFF" toneMapped={false} />
      </instancedMesh>
    </group>
  );
});

export default MuseumExteriorLights;
