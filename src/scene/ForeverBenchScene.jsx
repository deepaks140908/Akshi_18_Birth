import { memo, useEffect, useMemo, useRef } from 'react';
import { useFrame } from '@react-three/fiber';
import { RoundedBox } from '@react-three/drei';
import * as THREE from 'three';
import { useReducedMotion } from '../hooks/useReducedMotion';
import BenchFriends3D from './BenchFriends3D';

function easeOutCubic(p) {
  const c = THREE.MathUtils.clamp(p, 0, 1);
  return 1 - Math.pow(1 - c, 3);
}

/**
 * Lightweight 256x64 wood-grain texture for the bench backrest slat
 * featuring a subtle carved heart + tiny infinity symbol in darker wood.
 */
function createCarvedBackrestTexture() {
  const canvas = document.createElement('canvas');
  canvas.width = 256;
  canvas.height = 64;
  const ctx = canvas.getContext('2d');
  if (ctx) {
    ctx.fillStyle = '#8F5C38';
    ctx.fillRect(0, 0, 256, 64);

    // Subtle natural horizontal wood grain
    ctx.strokeStyle = 'rgba(94, 60, 37, 0.25)';
    ctx.lineWidth = 1;
    for (let y = 6; y < 64; y += 9) {
      ctx.beginPath();
      ctx.moveTo(0, y);
      ctx.bezierCurveTo(85, y - 2, 170, y + 2, 256, y);
      ctx.stroke();
    }

    // Carved heart outline in darker wood shade (#4D2E1A)
    const cx = 128;
    const cy = 32;
    ctx.save();
    ctx.lineCap = 'round';
    ctx.lineJoin = 'round';

    // Subtle bevel highlight
    ctx.strokeStyle = 'rgba(176, 120, 78, 0.55)';
    ctx.lineWidth = 3.2;
    ctx.beginPath();
    ctx.moveTo(cx, cy + 16);
    ctx.bezierCurveTo(cx - 22, cy + 2, cx - 22, cy - 16, cx - 9, cy - 16);
    ctx.bezierCurveTo(cx - 3, cy - 16, cx, cy - 10, cx, cy - 7);
    ctx.bezierCurveTo(cx, cy - 10, cx + 3, cy - 16, cx + 9, cy - 16);
    ctx.bezierCurveTo(cx + 22, cy - 16, cx + 22, cy + 2, cx, cy + 16);
    ctx.stroke();

    // Recessed darker wood heart
    ctx.strokeStyle = '#4A2B18';
    ctx.lineWidth = 2.6;
    ctx.stroke();

    // Tiny carved infinity symbol inside heart
    ctx.strokeStyle = '#4A2B18';
    ctx.lineWidth = 2.0;
    ctx.beginPath();
    ctx.moveTo(cx, cy);
    ctx.bezierCurveTo(cx - 5, cy - 5, cx - 10, cy - 1, cx - 8, cy + 2);
    ctx.bezierCurveTo(cx - 6, cy + 5, cx - 2, cy + 2, cx, cy);
    ctx.bezierCurveTo(cx + 2, cy - 2, cx + 6, cy - 5, cx + 8, cy - 2);
    ctx.bezierCurveTo(cx + 10, cy + 1, cx + 5, cy + 5, cx, cy);
    ctx.stroke();
    ctx.restore();
  }
  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.minFilter = THREE.LinearFilter;
  return tex;
}

/**
 * "OUR FOREVER BENCH" — Peaceful 3D Meadow Ending Scene.
 * Features the wooden Forever Bench, magical Friendship Tree growth from
 * glowing seed -> sapling -> trunk -> branches -> leaves -> blooming flowers,
 * arriving birds, butterflies, fireflies, drifting clouds, and wildflowers.
 */
const ForeverBenchScene = memo(function ForeverBenchScene({
  isActive = false,
  onTreeGrowthComplete,
}) {
  const prefersReducedMotion = useReducedMotion();

  const growthTimeRef = useRef(0);
  const completedRef = useRef(false);

  const seedRef = useRef(null);
  const trunkRef = useRef(null);
  const branchesRef = useRef(null);
  const canopyRef = useRef(null);
  const treeFlowersRef = useRef(null);

  const bird1Ref = useRef(null);
  const bird2Ref = useRef(null);
  const butterfly1Ref = useRef(null);
  const butterfly2Ref = useRef(null);
  const cloudsRef = useRef(null);
  const wildflowersRef = useRef(null);
  const firefliesRef = useRef(null);

  const flowerPositions = useMemo(
    () => [
      [-0.65, 2.05, 0.45, '#F4A6B8'],
      [0.62, 2.1, 0.42, '#F5C85C'],
      [-0.28, 2.48, 0.55, '#FFF5E1'],
      [0.32, 2.52, 0.5, '#EFA58F'],
      [0.0, 2.75, 0.35, '#F4A6B8'],
      [-0.95, 1.75, 0.2, '#F5C85C'],
      [0.92, 1.82, 0.22, '#FFF5E1'],
      [-0.45, 1.88, -0.4, '#EFA58F'],
      [0.48, 1.92, -0.35, '#F4A6B8'],
    ],
    []
  );

  const carvedWoodTex = useMemo(() => createCarvedBackrestTexture(), []);

  useEffect(() => {
    return () => {
      carvedWoodTex.dispose();
    };
  }, [carvedWoodTex]);

  // Populate instanced wildflowers cleanly to the left and right sides of the bench
  useEffect(() => {
    if (!wildflowersRef.current) return;
    const dummy = new THREE.Object3D();
    const palette = [
      new THREE.Color('#F5C85C'),
      new THREE.Color('#F4A6B8'),
      new THREE.Color('#FFF5E1'),
      new THREE.Color('#EFA58F'),
    ];
    for (let i = 0; i < 28; i += 1) {
      const side = i < 14 ? -1 : 1;
      const idxOnSide = i % 14;
      const x = side * (1.15 + (idxOnSide % 4) * 0.34);
      const z = -116.85 + Math.floor(idxOnSide / 4) * 0.42 + (idxOnSide % 2) * 0.14;
      dummy.position.set(x, -0.7 + (i % 2) * 0.02, z);
      dummy.rotation.set(0, i * 0.6, 0);
      const s = 0.8 + (i % 3) * 0.22;
      dummy.scale.set(s, s, s);
      dummy.updateMatrix();
      wildflowersRef.current.setMatrixAt(i, dummy.matrix);
      wildflowersRef.current.setColorAt(i, palette[i % palette.length]);
    }
    wildflowersRef.current.instanceMatrix.needsUpdate = true;
    if (wildflowersRef.current.instanceColor) {
      wildflowersRef.current.instanceColor.needsUpdate = true;
    }
  }, []);

  useEffect(() => {
    if (isActive) {
      growthTimeRef.current = 0;
      completedRef.current = false;
    }
  }, [isActive]);

  useFrame(({ clock }, delta) => {
    if (!isActive) return;
    const t = clock.getElapsedTime();
    const dt = Math.min(delta, 0.05);

    if (prefersReducedMotion) {
      if (seedRef.current) seedRef.current.visible = false;
      if (trunkRef.current) trunkRef.current.scale.set(1, 1, 1);
      if (branchesRef.current) branchesRef.current.scale.set(1, 1, 1);
      if (canopyRef.current) canopyRef.current.scale.set(1, 1, 1);
      if (treeFlowersRef.current) treeFlowersRef.current.scale.set(1, 1, 1);
      if (bird1Ref.current) bird1Ref.current.visible = true;
      if (bird2Ref.current) bird2Ref.current.visible = true;
      if (!completedRef.current) {
        completedRef.current = true;
        onTreeGrowthComplete?.();
      }
      return;
    }

    growthTimeRef.current += dt;
    const gt = growthTimeRef.current;

    // 1. Glowing Seed (0.0s -> 1.0s)
    if (seedRef.current) {
      if (gt < 1.05) {
        seedRef.current.visible = true;
        const sp = gt / 1.05;
        seedRef.current.position.y = 0.08 + Math.sin(sp * Math.PI) * 0.24;
        seedRef.current.scale.setScalar(1 - Math.max(0, (sp - 0.75) / 0.25));
      } else {
        seedRef.current.visible = false;
      }
    }

    // 2. Trunk & Sapling Sprout (0.9s -> 2.3s)
    const trunkP = easeOutCubic((gt - 0.9) / 1.4);
    if (trunkRef.current) {
      trunkRef.current.visible = gt >= 0.9;
      trunkRef.current.scale.set(0.25 + trunkP * 0.75, Math.max(0.01, trunkP), 0.25 + trunkP * 0.75);
    }

    // 3. Branches Extend (2.1s -> 3.4s)
    const branchP = easeOutCubic((gt - 2.1) / 1.3);
    if (branchesRef.current) {
      branchesRef.current.visible = gt >= 2.1;
      branchesRef.current.scale.setScalar(Math.max(0.01, branchP));
    }

    // 4. Green Leaves Gradually Appear & Sway (3.2s -> 4.6s)
    const canopyP = easeOutCubic((gt - 3.2) / 1.4);
    if (canopyRef.current) {
      canopyRef.current.visible = gt >= 3.2;
      canopyRef.current.scale.setScalar(Math.max(0.01, canopyP));
      canopyRef.current.rotation.z = Math.sin(t * 1.1) * 0.025;
    }

    // 5. Colourful Flowers Bloom Across Branches (4.4s -> 5.7s)
    const flowerP = easeOutCubic((gt - 4.4) / 1.3);
    if (treeFlowersRef.current) {
      treeFlowersRef.current.visible = gt >= 4.4;
      treeFlowersRef.current.scale.setScalar(Math.max(0.01, flowerP));
    }

    // Trigger Final Message Reveal when mature tree finishes growing
    if (gt >= 5.8 && !completedRef.current) {
      completedRef.current = true;
      onTreeGrowthComplete?.();
    }

    // 6. Two Little Birds Arrive & Sit on Branch (5.0s -> 6.2s)
    const birdP = easeOutCubic((gt - 5.0) / 1.2);
    if (bird1Ref.current) {
      bird1Ref.current.visible = gt >= 5.0;
      bird1Ref.current.position.set(
        THREE.MathUtils.lerp(-2.2, -0.72, birdP),
        THREE.MathUtils.lerp(2.2, 1.08, birdP) + Math.sin(birdP * Math.PI) * 0.25,
        THREE.MathUtils.lerp(-118.4, -117.15, birdP)
      );
    }
    if (bird2Ref.current) {
      bird2Ref.current.visible = gt >= 5.15;
      bird2Ref.current.position.set(
        THREE.MathUtils.lerp(2.2, 0.72, birdP),
        THREE.MathUtils.lerp(2.3, 1.12, birdP) + Math.sin(birdP * Math.PI) * 0.25,
        THREE.MathUtils.lerp(-118.4, -117.15, birdP)
      );
    }

    // 7. Gentle Butterflies Around Tree
    [butterfly1Ref.current, butterfly2Ref.current].forEach((bf, idx) => {
      if (!bf) return;
      bf.visible = gt >= 4.5;
      const phase = t * 1.9 + idx * 2.5;
      bf.position.set(
        Math.cos(phase) * (1.25 + idx * 0.35),
        0.55 + idx * 0.3 + Math.sin(phase * 1.8) * 0.14,
        -116.8 + Math.sin(phase) * 0.75
      );
      bf.rotation.y = -phase;
    });

    // 8. Slowly Drifting Clouds
    if (cloudsRef.current) {
      cloudsRef.current.children.forEach((cloud, idx) => {
        const base = (idx - 1.5) * 3.4;
        cloud.position.x = ((base + t * 0.12 + 7) % 14) - 7;
      });
    }

    // 9. Softly Glowing Fireflies Near Grass
    if (firefliesRef.current) {
      firefliesRef.current.children.forEach((ff, idx) => {
        ff.position.y = -0.45 + Math.sin(t * 1.6 + idx * 1.3) * 0.14;
      });
    }
  });

  return (
    <group>
      {/* Rolling Green Meadow Hills */}
      {[
        [-4.5, -1.65, -120.5, 4.8, 1.35, 4.2, '#83B96B'],
        [4.8, -1.6, -120.8, 5.0, 1.45, 4.4, '#78AD60'],
        [0.0, -1.8, -123.5, 8.2, 1.8, 5.0, '#83B96B'],
      ].map(([x, y, z, sx, sy, sz, color], idx) => (
        <mesh key={idx} position={[x, y, z]} scale={[sx, sy, sz]}>
          <sphereGeometry args={[1, 18, 12]} />
          <meshStandardMaterial color={color} roughness={0.88} />
        </mesh>
      ))}

      {/* Soft Drifting White Clouds */}
      <group ref={cloudsRef}>
        {[
          [-3.8, 3.6, -125.0],
          [-0.6, 4.1, -126.5],
          [2.8, 3.8, -125.5],
          [5.6, 3.5, -126.0],
        ].map(([x, y, z], idx) => (
          <group key={idx} position={[x, y, z]}>
            <mesh position={[0, 0, 0]} scale={[1.3, 0.55, 0.7]}>
              <sphereGeometry args={[0.65, 10, 8]} />
              <meshBasicMaterial color="#FFFDF8" transparent opacity={0.88} />
            </mesh>
            <mesh position={[-0.55, -0.08, 0.05]} scale={[0.9, 0.45, 0.6]}>
              <sphereGeometry args={[0.55, 10, 8]} />
              <meshBasicMaterial color="#FFFDF8" transparent opacity={0.84} />
            </mesh>
            <mesh position={[0.55, -0.08, 0.05]} scale={[0.9, 0.45, 0.6]}>
              <sphereGeometry args={[0.55, 10, 8]} />
              <meshBasicMaterial color="#FFFDF8" transparent opacity={0.84} />
            </mesh>
          </group>
        ))}
      </group>

      {/* OUR FOREVER BENCH (Main Focal Point) */}
      <group position={[0, -0.74, -116.25]}>
        {/* Seat Slats */}
        {[-0.14, 0, 0.14].map((sz, idx) => (
          <RoundedBox key={idx} args={[1.65, 0.045, 0.11]} radius={0.012} position={[0, 0.4, sz]}>
            <meshStandardMaterial color="#9E6840" roughness={0.68} />
          </RoundedBox>
        ))}
        {/* Backrest Slats (upper slat features carved heart + infinity emblem) */}
        <RoundedBox
          args={[1.65, 0.09, 0.04]}
          radius={0.01}
          position={[0, 0.54, -0.21]}
          rotation={[-0.12, 0, 0]}
        >
          <meshStandardMaterial color="#8F5C38" roughness={0.72} />
        </RoundedBox>
        <group position={[0, 0.71, -0.23]} rotation={[-0.12, 0, 0]}>
          <RoundedBox args={[1.65, 0.19, 0.042]} radius={0.01}>
            <meshStandardMaterial color="#8F5C38" roughness={0.72} />
          </RoundedBox>
          <mesh position={[0, 0, 0.022]}>
            <planeGeometry args={[1.6, 0.175]} />
            <meshStandardMaterial map={carvedWoodTex} roughness={0.86} />
          </mesh>
        </group>
        {/* Armrests & Bench Legs */}
        {[-0.74, 0.74].map((lx) => (
          <group key={lx}>
            <RoundedBox args={[0.08, 0.04, 0.48]} radius={0.01} position={[lx, 0.56, -0.02]}>
              <meshStandardMaterial color="#7C5234" roughness={0.72} />
            </RoundedBox>
            <mesh position={[lx, 0.2, 0.16]}>
              <boxGeometry args={[0.07, 0.4, 0.07]} />
              <meshStandardMaterial color="#5E3C25" roughness={0.78} />
            </mesh>
            <mesh position={[lx, 0.42, -0.2]}>
              <boxGeometry args={[0.07, 0.84, 0.07]} />
              <meshStandardMaterial color="#5E3C25" roughness={0.78} />
            </mesh>
          </group>
        ))}

        {/* Two Seated Friends Sharing a Peaceful Conversation */}
        <BenchFriends3D />
      </group>

      {/* GROWING FRIENDSHIP TREE BEHIND BENCH */}
      <group position={[0, -0.74, -117.55]}>
        {/* Glowing Seed */}
        <mesh ref={seedRef} position={[0, 0.12, 0]}>
          <sphereGeometry args={[0.07, 10, 10]} />
          <meshStandardMaterial
            color="#FFF5D6"
            emissive="#F5C85C"
            emissiveIntensity={1.6}
            toneMapped={false}
          />
        </mesh>

        {/* Growing Trunk */}
        <group ref={trunkRef} scale={[1, 0.01, 1]}>
          <mesh position={[0, 0.85, 0]}>
            <cylinderGeometry args={[0.2, 0.36, 1.7, 12]} />
            <meshStandardMaterial color="#7A5236" roughness={0.85} />
          </mesh>
        </group>

        {/* Extending Branches */}
        <group ref={branchesRef} scale={0.01}>
          {[
            [-0.48, 1.52, 0.1, 0.65],
            [0.48, 1.56, 0.1, -0.65],
            [0, 1.75, 0.32, 0.25],
          ].map(([bx, by, bz, rz], idx) => (
            <mesh key={idx} position={[bx, by, bz]} rotation={[0.2, 0, rz]}>
              <cylinderGeometry args={[0.06, 0.11, 0.95, 8]} />
              <meshStandardMaterial color="#7A5236" roughness={0.85} />
            </mesh>
          ))}
        </group>

        {/* Lush Swaying Green Canopy */}
        <group ref={canopyRef} scale={0.01}>
          {[
            [0, 2.25, 0, 1.15, '#5C9349'],
            [-0.82, 1.92, 0.22, 0.82, '#6DA858'],
            [0.82, 1.96, 0.22, 0.82, '#6DA858'],
            [0, 2.7, -0.1, 0.85, '#83B96B'],
            [0, 2.05, 0.55, 0.72, '#75B96F'],
          ].map(([x, y, z, r, c], idx) => (
            <mesh key={idx} position={[x, y, z]}>
              <sphereGeometry args={[r, 14, 12]} />
              <meshStandardMaterial color={c} roughness={0.8} />
            </mesh>
          ))}
        </group>

        {/* Blooming Branch Flowers */}
        <group ref={treeFlowersRef} scale={0.01}>
          {flowerPositions.map(([fx, fy, fz, fc], idx) => (
            <mesh key={idx} position={[fx, fy, fz]}>
              <sphereGeometry args={[0.095, 8, 8]} />
              <meshStandardMaterial color={fc} roughness={0.5} />
            </mesh>
          ))}
        </group>
      </group>

      {/* Two Cute Birds Sitting on Branches */}
      {[bird1Ref, bird2Ref].map((bRef, idx) => (
        <group key={idx} ref={bRef} visible={false}>
          <mesh>
            <sphereGeometry args={[0.065, 10, 8]} />
            <meshStandardMaterial color={idx === 0 ? '#7EC8E3' : '#F4A6B8'} roughness={0.6} />
          </mesh>
          <mesh position={[0, 0.06, 0.04]}>
            <sphereGeometry args={[0.045, 8, 8]} />
            <meshStandardMaterial color={idx === 0 ? '#7EC8E3' : '#F4A6B8'} roughness={0.6} />
          </mesh>
          <mesh position={[0, 0.06, 0.095]} rotation={[Math.PI / 2, 0, 0]}>
            <coneGeometry args={[0.015, 0.04, 6]} />
            <meshStandardMaterial color="#F5C85C" roughness={0.45} />
          </mesh>
        </group>
      ))}

      {/* Gentle Meadow Butterflies */}
      {[butterfly1Ref, butterfly2Ref].map((bfRef, idx) => (
        <group key={idx} ref={bfRef} visible={false}>
          <mesh position={[-0.035, 0, 0]} rotation={[0.3, 0, 0.4]}>
            <planeGeometry args={[0.075, 0.055]} />
            <meshBasicMaterial color={idx === 0 ? '#F5C85C' : '#F4A6B8'} side={THREE.DoubleSide} />
          </mesh>
          <mesh position={[0.035, 0, 0]} rotation={[0.3, 0, -0.4]}>
            <planeGeometry args={[0.075, 0.055]} />
            <meshBasicMaterial color={idx === 0 ? '#F5C85C' : '#F4A6B8'} side={THREE.DoubleSide} />
          </mesh>
        </group>
      ))}

      {/* Instanced Meadow Wildflowers */}
      <instancedMesh ref={wildflowersRef} args={[null, null, 28]}>
        <sphereGeometry args={[0.065, 7, 7]} />
        <meshStandardMaterial roughness={0.62} />
      </instancedMesh>

      {/* Soft Fireflies Near Grass */}
      <group ref={firefliesRef}>
        {[
          [-1.6, -0.45, -115.6],
          [1.65, -0.42, -115.8],
          [-1.1, -0.4, -116.9],
          [1.25, -0.46, -117.1],
          [-0.45, -0.48, -115.3],
          [0.55, -0.44, -115.4],
        ].map((pos, idx) => (
          <mesh key={idx} position={pos}>
            <sphereGeometry args={[0.025, 6, 6]} />
            <meshBasicMaterial color="#FFF3B8" />
          </mesh>
        ))}
      </group>

      {/* Warm Golden Evening Sunlight */}
      <pointLight position={[0, 3.2, -114.2]} color="#FFE8B6" intensity={2.1} distance={18} decay={2} />
    </group>
  );
});

export default ForeverBenchScene;
