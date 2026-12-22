import { memo, useEffect, useMemo, useRef } from 'react';
import { useFrame } from '@react-three/fiber';
import { RoundedBox, Text } from '@react-three/drei';
import * as THREE from 'three';
import { THEME } from '../../config/theme';
import { useReducedMotion } from '../../hooks/useReducedMotion';
import { createSeededRandom } from '../../utils/random';
import BabyElephant3D from './BabyElephant3D';

function easeInOutCubic(p) {
  const c = THREE.MathUtils.clamp(p, 0, 1);
  return c < 0.5 ? 4 * c * c * c : 1 - Math.pow(-2 * c + 2, 3) / 2;
}

/**
 * Shared zero-rerender camera progress for gliding through the Wonderland gate
 * after the baby elephant physically pushes both doors open.
 */
export const wonderlandGateState = {
  cameraProgress: 0,
};

function WonderlandGateLeaf({ side, materials }) {
  const isLeft = side === 'left';
  const width = 1.54;
  const xCenter = isLeft ? width / 2 : -width / 2;
  const handleX = isLeft ? width - 0.18 : -(width - 0.18);

  return (
    <group>
      {/* Grand Carved Wooden Gate Slab */}
      <mesh position={[xCenter, 0, 0]} material={materials.woodGate}>
        <boxGeometry args={[width, 3.38, 0.12]} />
      </mesh>

      {/* Golden Outer Trim & Curved Ornamental Pattern */}
      <mesh position={[xCenter, 1.63, 0.065]} material={materials.champagneGold}>
        <boxGeometry args={[width - 0.02, 0.1, 0.032]} />
      </mesh>
      <mesh position={[xCenter, -1.63, 0.065]} material={materials.champagneGold}>
        <boxGeometry args={[width - 0.02, 0.1, 0.032]} />
      </mesh>
      <mesh position={[isLeft ? 0.05 : -0.05, 0, 0.065]} material={materials.champagneGold}>
        <boxGeometry args={[0.09, 3.32, 0.032]} />
      </mesh>
      <mesh position={[isLeft ? width - 0.05 : -(width - 0.05), 0, 0.065]} material={materials.champagneGold}>
        <boxGeometry args={[0.08, 3.32, 0.032]} />
      </mesh>

      {/* Upper & Lower Ornamental Panels + Golden Medallions */}
      {[0.78, -0.78].map((py, idx) => (
        <group key={idx} position={[xCenter, py, 0.068]}>
          <mesh material={materials.creamPanel}>
            <boxGeometry args={[1.12, idx === 0 ? 1.18 : 1.08, 0.024]} />
          </mesh>
          <mesh position={[0, 0, 0.018]} material={materials.champagneGold}>
            <torusGeometry args={[0.28, 0.022, 8, 26]} />
          </mesh>
          <mesh position={[0, 0, 0.022]} material={materials.liquidGold}>
            <octahedronGeometry args={[0.085, 0]} />
          </mesh>
        </group>
      ))}

      {/* Golden Gate Handle */}
      <group position={[handleX, -0.06, 0.085]}>
        <mesh material={materials.champagneGold}>
          <cylinderGeometry args={[0.045, 0.055, 0.36, 12]} />
        </mesh>
        <mesh position={[0, 0, 0.048]} material={materials.liquidGold}>
          <torusGeometry args={[0.08, 0.018, 8, 20]} />
        </mesh>
      </group>
    </group>
  );
}

/**
 * Lightweight Fantasy Storybook Tree for the Wonderland boundary and interior.
 */
function FantasyTree({ position, scale = 1, blossomColor = '#F4A6B8' }) {
  return (
    <group position={position} scale={scale}>
      <mesh position={[0, 0.72, 0]}>
        <cylinderGeometry args={[0.11, 0.18, 1.44, 10]} />
        <meshStandardMaterial color="#7C5234" roughness={0.85} />
      </mesh>
      <mesh position={[0, 1.62, 0]}>
        <sphereGeometry args={[0.68, 14, 12]} />
        <meshStandardMaterial color="#559A5E" roughness={0.82} />
      </mesh>
      <mesh position={[-0.4, 1.42, 0.22]}>
        <sphereGeometry args={[0.46, 12, 10]} />
        <meshStandardMaterial color="#67AD6E" roughness={0.82} />
      </mesh>
      <mesh position={[0.42, 1.44, 0.18]}>
        <sphereGeometry args={[0.45, 12, 10]} />
        <meshStandardMaterial color="#4D8E56" roughness={0.82} />
      </mesh>
      {[
        [-0.25, 1.75, 0.45],
        [0.28, 1.65, 0.42],
        [0.0, 2.05, 0.22],
      ].map(([bx, by, bz], idx) => (
        <mesh key={idx} position={[bx, by, bz]}>
          <sphereGeometry args={[0.085, 8, 8]} />
          <meshStandardMaterial color={blossomColor} roughness={0.6} />
        </mesh>
      ))}
    </group>
  );
}

/**
 * Complete Wonderland World Entrance:
 * Connected boundary walls, fantasy trees, flowers, glowing lanterns, wide hinged wooden & gold
 * double gate, "WONDERLAND" signboard, winding interior garden pathway, butterflies, and
 * a 3D baby elephant that walks in and physically pushes both doors open with its trunk.
 */
const RoyalGoldenDoorIntro = memo(function RoyalGoldenDoorIntro({
  isOpening,
  visible,
  onOpenComplete,
  particleCount = 56,
}) {
  const leftDoorRef = useRef(null);
  const rightDoorRef = useRef(null);
  const raysRef = useRef(null);
  const emergingLightRef = useRef(null);
  const dustRef = useRef(null);
  const butterflyRefs = useRef([]);

  // Baby Elephant Refs
  const eleRootRef = useRef(null);
  const eleHeadRef = useRef(null);
  const eleEarLRef = useRef(null);
  const eleEarRRef = useRef(null);
  const eleLidLRef = useRef(null);
  const eleLidRRef = useRef(null);
  const eleTrunkBaseRef = useRef(null);
  const eleTrunkMidRef = useRef(null);
  const eleTrunkTipRef = useRef(null);
  const eleLegFLRef = useRef(null);
  const eleLegFRRef = useRef(null);
  const eleLegBLRef = useRef(null);
  const eleLegBRRef = useRef(null);

  const openTimeRef = useRef(0);
  const completedRef = useRef(false);
  const prefersReducedMotion = useReducedMotion();

  const materials = useMemo(
    () => ({
      woodGate: new THREE.MeshStandardMaterial({
        color: '#7A4E2D',
        roughness: 0.56,
        metalness: 0.08,
      }),
      creamPanel: new THREE.MeshStandardMaterial({
        color: '#FFF6E5',
        roughness: 0.48,
        metalness: 0.05,
      }),
      boundaryWall: new THREE.MeshStandardMaterial({
        color: '#FFF4DF',
        roughness: 0.72,
      }),
      hedgeGreen: new THREE.MeshStandardMaterial({
        color: '#4E8F58',
        roughness: 0.82,
      }),
      ivoryPillar: new THREE.MeshStandardMaterial({
        color: '#FFF9EF',
        roughness: 0.52,
      }),
      champagneGold: new THREE.MeshStandardMaterial({
        color: '#D8B56D',
        metalness: 0.75,
        roughness: 0.24,
      }),
      liquidGold: new THREE.MeshStandardMaterial({
        color: '#F4DFA9',
        emissive: '#E7CC91',
        emissiveIntensity: 0.35,
        metalness: 0.82,
        roughness: 0.2,
      }),
    }),
    []
  );

  // Winding garden pathway inside Wonderland leading into the birthday world
  const interiorPathGeo = useMemo(() => {
    const curve = new THREE.CatmullRomCurve3([
      new THREE.Vector3(0, 0, 0.2),
      new THREE.Vector3(-0.35, 0, -1.2),
      new THREE.Vector3(0.32, 0, -2.6),
      new THREE.Vector3(0, 0, -4.2),
    ]);
    return new THREE.TubeGeometry(curve, 24, 0.58, 6, false);
  }, []);

  const dustGeo = useMemo(() => {
    const rand = createSeededRandom(318);
    const positions = new Float32Array(particleCount * 3);
    for (let i = 0; i < particleCount; i += 1) {
      positions[i * 3] = (rand() - 0.5) * 4.8;
      positions[i * 3 + 1] = (rand() - 0.35) * 3.6;
      positions[i * 3 + 2] = (rand() - 0.5) * 1.6;
    }
    const geo = new THREE.BufferGeometry();
    geo.setAttribute('position', new THREE.BufferAttribute(positions, 3));
    return geo;
  }, [particleCount]);

  useEffect(() => {
    return () => {
      Object.values(materials).forEach((m) => m.dispose());
      interiorPathGeo.dispose();
      dustGeo.dispose();
    };
  }, [materials, interiorPathGeo, dustGeo]);

  useEffect(() => {
    if (!visible) return undefined;
    openTimeRef.current = 0;
    completedRef.current = false;
    wonderlandGateState.cameraProgress = 0;

    if (!isOpening) {
      if (leftDoorRef.current) leftDoorRef.current.rotation.y = 0;
      if (rightDoorRef.current) rightDoorRef.current.rotation.y = 0;
      if (emergingLightRef.current) emergingLightRef.current.intensity = 0.25;
      if (raysRef.current) raysRef.current.scale.setScalar(0.01);
      return undefined;
    }

    if (prefersReducedMotion) {
      if (leftDoorRef.current) leftDoorRef.current.rotation.y = -1.85;
      if (rightDoorRef.current) rightDoorRef.current.rotation.y = 1.85;
      wonderlandGateState.cameraProgress = 1;
      const t = setTimeout(() => onOpenComplete?.(), 300);
      return () => clearTimeout(t);
    }

    return undefined;
  }, [isOpening, visible, prefersReducedMotion, onOpenComplete]);

  useFrame(({ clock }, delta) => {
    if (!visible) return;
    const t = clock.getElapsedTime();
    const dt = Math.min(delta, 0.05);

    if (!prefersReducedMotion) {
      if (dustRef.current) {
        dustRef.current.rotation.y = Math.sin(t * 0.22) * 0.08;
        dustRef.current.position.y = Math.sin(t * 0.8) * 0.06;
      }
      if (raysRef.current && isOpening) {
        raysRef.current.rotation.z += dt * 0.12;
      }
      butterflyRefs.current.forEach((bf, idx) => {
        if (!bf) return;
        const base = [
          [-2.15, -0.4, 0.85],
          [2.2, 0.35, 0.9],
          [-0.4, 1.1, -1.3],
          [0.85, 0.45, -1.8],
        ][idx];
        bf.position.set(
          base[0] + Math.sin(t * 1.4 + idx * 2) * 0.24,
          base[1] + Math.cos(t * 2.1 + idx) * 0.14,
          base[2] + Math.sin(t * 1.1 + idx) * 0.14
        );
        bf.rotation.y = Math.sin(t * 1.2 + idx) * 0.6;
        const flap = Math.sin(t * 12 + idx) * 0.45;
        if (bf.children[0]) bf.children[0].rotation.z = 0.35 + flap;
        if (bf.children[1]) bf.children[1].rotation.z = -0.35 - flap;
      });
    }

    if (!isOpening || prefersReducedMotion) return;

    const blink = t % 3.7 > 3.56 ? 1.0 : 0.08;
    if (eleLidLRef.current) eleLidLRef.current.scale.y = blink;
    if (eleLidRRef.current) eleLidRRef.current.scale.y = blink;

    openTimeRef.current += dt;
    const st = openTimeRef.current;

    const setWalkLegs = (strideAmp, speed = 8.5) => {
      const s = Math.sin(st * speed) * strideAmp;
      if (eleLegFLRef.current) eleLegFLRef.current.rotation.x = s;
      if (eleLegBRRef.current) eleLegBRRef.current.rotation.x = s;
      if (eleLegFRRef.current) eleLegFRRef.current.rotation.x = -s;
      if (eleLegBLRef.current) eleLegBLRef.current.rotation.x = -s;
    };

    const setTrunk = (baseX, midX, tipX, baseZ = 0) => {
      if (eleTrunkBaseRef.current) eleTrunkBaseRef.current.rotation.set(baseX, 0, baseZ);
      if (eleTrunkMidRef.current) eleTrunkMidRef.current.rotation.set(midX, 0, 0);
      if (eleTrunkTipRef.current) eleTrunkTipRef.current.rotation.set(tipX, 0, 0);
    };

    const earFlap = Math.sin(t * 3.8) * 0.14;
    if (eleEarLRef.current) eleEarLRef.current.rotation.y = -0.25 - earFlap;
    if (eleEarRRef.current) eleEarRRef.current.rotation.y = 0.25 + earFlap;

    // 0.0..1.35s: Baby elephant walks from left garden side toward the closed gate
    if (st < 1.35) {
      const p = easeInOutCubic(st / 1.35);
      if (eleRootRef.current) {
        eleRootRef.current.position.set(
          THREE.MathUtils.lerp(-2.65, -0.78, p),
          -1.61 + Math.abs(Math.sin(st * 8.5)) * 0.025,
          THREE.MathUtils.lerp(1.75, 0.92, p)
        );
        eleRootRef.current.rotation.y = THREE.MathUtils.lerp(1.85, 3.05, p);
      }
      setWalkLegs(0.32);
      setTrunk(-0.2, -0.25, 0.15);
      if (eleHeadRef.current) eleHeadRef.current.rotation.set(0, 0, Math.sin(st * 5) * 0.04);
    }
    // 1.35..2.85s: Trunk extends & physically touches left door, pushing it outward around hinge
    else if (st < 2.85) {
      const p = easeInOutCubic((st - 1.35) / 1.5);
      const reach = Math.min(1, p * 2.2);
      const push = easeInOutCubic(Math.max(0, (p - 0.2) / 0.8));
      if (eleRootRef.current) {
        eleRootRef.current.position.set(
          THREE.MathUtils.lerp(-0.78, -0.92, push),
          -1.61,
          THREE.MathUtils.lerp(0.92, 0.72, push)
        );
        eleRootRef.current.rotation.y = THREE.MathUtils.lerp(3.05, 3.16, reach);
      }
      setWalkLegs(0.16 * (1 - p));
      // Trunk bends naturally while pressing against the gate
      setTrunk(
        THREE.MathUtils.lerp(-0.2, -1.05, reach),
        THREE.MathUtils.lerp(-0.25, -0.35, reach),
        THREE.MathUtils.lerp(0.15, 0.42, reach)
      );
      if (leftDoorRef.current) leftDoorRef.current.rotation.y = -1.85 * push;
      if (emergingLightRef.current) emergingLightRef.current.intensity = 0.25 + push * 2.1;
    }
    // 2.85..4.35s: Repositions toward right door & pushes second door outward using trunk
    else if (st < 4.35) {
      const p = easeInOutCubic((st - 2.85) / 1.5);
      const walkAcross = Math.min(1, p * 1.8);
      const pushRight = easeInOutCubic(Math.max(0, (p - 0.22) / 0.78));
      if (eleRootRef.current) {
        eleRootRef.current.position.set(
          THREE.MathUtils.lerp(-0.92, 0.76, walkAcross),
          -1.61 + Math.abs(Math.sin(st * 8.5)) * 0.02 * (1 - pushRight),
          THREE.MathUtils.lerp(0.72, 0.72, walkAcross)
        );
        eleRootRef.current.rotation.y = THREE.MathUtils.lerp(2.75, 3.12, walkAcross);
      }
      setWalkLegs(0.24 * (1 - pushRight));
      setTrunk(-1.05, -0.35, 0.42);
      if (leftDoorRef.current) leftDoorRef.current.rotation.y = -1.85;
      if (rightDoorRef.current) rightDoorRef.current.rotation.y = 1.85 * pushRight;
      if (emergingLightRef.current) emergingLightRef.current.intensity = 2.35 + pushRight * 2.4;
      if (raysRef.current) {
        raysRef.current.scale.setScalar(0.01 + pushRight * 0.99);
      }
    }
    // 4.35..6.6s: Steps beside open entrance with welcoming trunk gesture; camera glides inside!
    else {
      const p = Math.min(1, (st - 4.35) / 2.25);
      const stepAside = easeInOutCubic(Math.min(1, p * 1.5));
      if (eleRootRef.current) {
        eleRootRef.current.position.set(
          THREE.MathUtils.lerp(0.76, 1.32, stepAside),
          -1.61,
          THREE.MathUtils.lerp(0.72, 0.95, stepAside)
        );
        eleRootRef.current.rotation.y = THREE.MathUtils.lerp(3.12, -0.58, stepAside);
      }
      setWalkLegs(0.18 * (1 - stepAside));
      const wave = Math.sin(t * 5.2) * 0.14;
      setTrunk(
        THREE.MathUtils.lerp(-1.05, -1.28, stepAside),
        THREE.MathUtils.lerp(-0.35, -0.55, stepAside),
        THREE.MathUtils.lerp(0.42, -0.45, stepAside),
        wave * stepAside
      );
      if (eleHeadRef.current) eleHeadRef.current.rotation.set(-0.08 * stepAside, 0, wave * 0.4);
      wonderlandGateState.cameraProgress = easeInOutCubic(Math.max(0, (p - 0.18) / 0.82));

      if (p >= 1 && !completedRef.current) {
        completedRef.current = true;
        onOpenComplete?.();
      }
    }
  });

  if (!visible) return null;

  return (
    <group position={[0, 0.85, 3.35]}>
      {/* Bright Cheerful Wonderland Exterior & Interior Lighting */}
      <pointLight position={[0, 2.0, 3.6]} intensity={2.2} distance={12} color="#FFF8EC" />
      <pointLight position={[-2.0, 0.7, 1.5]} intensity={1.1} distance={7} color="#FFD78A" />
      <pointLight position={[2.0, 0.7, 1.5]} intensity={1.1} distance={7} color="#FFD78A" />

      {/* Warm Golden Magical Light Inside Wonderland */}
      <pointLight
        ref={emergingLightRef}
        position={[0, 0.3, -1.4]}
        intensity={0.25}
        distance={11}
        color={THEME.colors.liquidGold}
      />
      <group ref={raysRef} position={[0, 0.1, -0.5]} scale={0.01}>
        <mesh rotation={[Math.PI / 2, 0, 0]}>
          <coneGeometry args={[2.3, 4.4, 24, 1, true]} />
          <meshBasicMaterial
            color="#F4DFA9"
            transparent
            opacity={0.16}
            side={THREE.DoubleSide}
            depthWrite={false}
            blending={THREE.AdditiveBlending}
          />
        </mesh>
      </group>

      {/* === 1. CONNECTED WONDERLAND BOUNDARY WALLS & FANTASY GARDEN === */}
      {[-1, 1].map((side) => (
        <group key={side}>
          {/* Ivory Stone Garden Boundary Wall Extending Outward */}
          <mesh position={[side * 4.1, -0.62, -0.05]} material={materials.boundaryWall}>
            <boxGeometry args={[4.8, 1.98, 0.34]} />
          </mesh>
          {/* Champagne Gold Top Coping */}
          <mesh position={[side * 4.1, 0.4, -0.05]} material={materials.champagneGold}>
            <boxGeometry args={[4.9, 0.1, 0.42]} />
          </mesh>
          {/* Lush Greenery Hedge Behind & Above Boundary Wall */}
          <mesh position={[side * 4.1, 0.68, -0.15]} material={materials.hedgeGreen}>
            <boxGeometry args={[4.8, 0.55, 0.45]} />
          </mesh>
          {/* Boundary End Pillar + Lantern */}
          <mesh position={[side * 6.4, -0.25, 0.05]} material={materials.ivoryPillar}>
            <cylinderGeometry args={[0.18, 0.22, 2.75, 12]} />
          </mesh>
          <mesh position={[side * 6.4, 1.18, 0.05]} material={materials.champagneGold}>
            <sphereGeometry args={[0.14, 10, 10]} />
          </mesh>

          {/* Fantasy Trees Behind & Beside Boundary */}
          <FantasyTree
            position={[side * 2.85, -1.61, -0.55]}
            scale={1.15}
            blossomColor={side < 0 ? '#F4A6B8' : '#FFD78A'}
          />
          <FantasyTree
            position={[side * 4.9, -1.61, 0.55]}
            scale={1.05}
            blossomColor={side < 0 ? '#FFD78A' : '#8ECAE6'}
          />
        </group>
      ))}

      {/* === 2. WINDING WONDERLAND INTERIOR GARDEN PATHWAY & TREES (REVEALED WHEN GATE OPENS) === */}
      <group position={[0, -1.58, 0]}>
        <mesh geometry={interiorPathGeo} scale={[1, 0.05, 1]}>
          <meshStandardMaterial color="#F3E4C8" roughness={0.78} />
        </mesh>
        <FantasyTree position={[-2.1, 0, -1.8]} scale={0.92} blossomColor="#F4A6B8" />
        <FantasyTree position={[2.1, 0, -2.1]} scale={0.95} blossomColor="#FFD78A" />
        {[
          [-1.05, 0.08, -1.0, '#F4A6B8'],
          [1.05, 0.08, -1.2, '#FFD78A'],
          [-1.15, 0.08, -2.3, '#8ECAE6'],
          [1.15, 0.08, -2.5, '#F4A6B8'],
        ].map(([fx, fy, fz, fc], idx) => (
          <mesh key={idx} position={[fx, fy, fz]}>
            <sphereGeometry args={[0.09, 8, 8]} />
            <meshStandardMaterial color={fc} roughness={0.55} />
          </mesh>
        ))}
      </group>

      {/* === 3. GRAND GATE PILLARS, VISIBLE HINGES & CURVED ARCH === */}
      {[-1.68, 1.68].map((px) => (
        <group key={px} position={[px, 0, 0.1]}>
          <mesh material={materials.ivoryPillar}>
            <cylinderGeometry args={[0.16, 0.19, 3.55, 14]} />
          </mesh>
          <mesh position={[0, 1.75, 0]} material={materials.champagneGold}>
            <cylinderGeometry args={[0.24, 0.18, 0.16, 14]} />
          </mesh>
          <mesh position={[0, -1.66, 0]} material={materials.champagneGold}>
            <cylinderGeometry args={[0.19, 0.24, 0.16, 14]} />
          </mesh>
          {/* Visible Golden Gate Hinges */}
          {[-0.85, 0.85].map((hy) => (
            <mesh key={hy} position={[px < 0 ? 0.12 : -0.12, hy, -0.05]} material={materials.liquidGold}>
              <cylinderGeometry args={[0.045, 0.045, 0.24, 10]} />
            </mesh>
          ))}
          {/* Glowing Fairy Lantern */}
          <group position={[px < 0 ? -0.32 : 0.32, 1.25, 0.2]}>
            <mesh position={[px < 0 ? 0.16 : -0.16, 0.16, 0]} rotation={[0, 0, px < 0 ? -0.4 : 0.4]} material={materials.champagneGold}>
              <boxGeometry args={[0.32, 0.032, 0.032]} />
            </mesh>
            <mesh>
              <cylinderGeometry args={[0.1, 0.08, 0.2, 8]} />
              <meshStandardMaterial color="#FFE29A" emissive="#FFD26A" emissiveIntensity={1.6} toneMapped={false} />
            </mesh>
            <mesh position={[0, 0.13, 0]} material={materials.champagneGold}>
              <coneGeometry args={[0.13, 0.1, 8]} />
            </mesh>
          </group>
        </group>
      ))}

      {/* Curved Ornamental Entrance Arch + Flowers */}
      <mesh position={[0, 1.72, 0.14]} material={materials.champagneGold}>
        <torusGeometry args={[1.68, 0.13, 10, 32, Math.PI]} />
      </mesh>
      {[-1.3, -0.68, 0.68, 1.3].map((fx, idx) => (
        <mesh
          key={fx}
          position={[fx, 1.72 + Math.sqrt(Math.max(0, 1.68 * 1.68 - fx * fx)), 0.27]}
        >
          <sphereGeometry args={[0.09, 8, 8]} />
          <meshStandardMaterial color={idx % 2 === 0 ? '#F4A6B8' : '#FFD78A'} roughness={0.55} />
        </mesh>
      ))}

      {/* "WONDERLAND" Signboard Above the Gate */}
      <group position={[0, 2.52, 0.22]}>
        <RoundedBox args={[2.7, 0.48, 0.08]} radius={0.02}>
          <meshStandardMaterial color="#D8B56D" metalness={0.68} roughness={0.26} />
        </RoundedBox>
        <mesh position={[0, 0, 0.026]}>
          <boxGeometry args={[2.54, 0.38, 0.036]} />
          <meshStandardMaterial color="#FFF9EF" roughness={0.48} />
        </mesh>
        <Text
          position={[0, 0, 0.052]}
          fontSize={0.2}
          fontWeight={700}
          letterSpacing={0.08}
          color="#294B3A"
          anchorX="center"
          anchorY="middle"
        >
          WONDERLAND
        </Text>
      </group>

      {/* Exterior Flowers & Greenery Around Gate Base */}
      {[
        [-2.4, -1.52, 0.6, '#F4A6B8'],
        [-1.95, -1.5, 0.85, '#FFD78A'],
        [-2.8, -1.5, 1.0, '#8ECAE6'],
        [1.95, -1.5, 0.85, '#FFD78A'],
        [2.4, -1.52, 0.6, '#F4A6B8'],
        [2.8, -1.5, 1.0, '#EFA58F'],
      ].map(([fx, fy, fz, fc], idx) => (
        <group key={idx} position={[fx, fy, fz]}>
          <mesh position={[0, -0.04, 0]} scale={[1.4, 0.7, 1.2]}>
            <sphereGeometry args={[0.16, 10, 8, 0, Math.PI * 2, 0, Math.PI / 2]} />
            <meshStandardMaterial color="#5CA366" roughness={0.82} />
          </mesh>
          <mesh position={[0, 0.06, 0.02]}>
            <sphereGeometry args={[0.072, 8, 8]} />
            <meshStandardMaterial color={fc} roughness={0.55} />
          </mesh>
        </group>
      ))}

      {/* Fluttering Butterflies (Exterior & Interior) */}
      {[0, 1, 2, 3].map((idx) => (
        <group
          key={idx}
          ref={(el) => {
            butterflyRefs.current[idx] = el;
          }}
          position={[idx % 2 === 0 ? -2.1 : 2.1, 0.3, idx < 2 ? 0.85 : -1.5]}
        >
          <mesh position={[-0.045, 0, 0]} rotation={[0.25, 0, 0.35]}>
            <planeGeometry args={[0.09, 0.065]} />
            <meshBasicMaterial color={idx % 2 === 1 ? '#F4A6B8' : '#FFD78A'} side={THREE.DoubleSide} />
          </mesh>
          <mesh position={[0.045, 0, 0]} rotation={[0.25, 0, -0.35]}>
            <planeGeometry args={[0.09, 0.065]} />
            <meshBasicMaterial color={idx % 2 === 1 ? '#F4A6B8' : '#FFD78A'} side={THREE.DoubleSide} />
          </mesh>
        </group>
      ))}

      {/* Wide Hinged Double Wooden & Golden Gate Doors */}
      <group ref={leftDoorRef} position={[-1.56, 0, 0]}>
        <WonderlandGateLeaf side="left" materials={materials} />
      </group>
      <group ref={rightDoorRef} position={[1.56, 0, 0]}>
        <WonderlandGateLeaf side="right" materials={materials} />
      </group>

      {/* 3D Baby Elephant Character (Appears & Physically Pushes Both Doors Open) */}
      <BabyElephant3D
        visible={isOpening}
        rootRef={eleRootRef}
        headRef={eleHeadRef}
        earLRef={eleEarLRef}
        earRRef={eleEarRRef}
        lidLRef={eleLidLRef}
        lidRRef={eleLidRRef}
        trunkBaseRef={eleTrunkBaseRef}
        trunkMidRef={eleTrunkMidRef}
        trunkTipRef={eleTrunkTipRef}
        legFLRef={eleLegFLRef}
        legFRRef={eleLegFRRef}
        legBLRef={eleLegBLRef}
        legBRRef={eleLegBRRef}
      />

      {/* Atmospheric Golden Sparkles */}
      <points ref={dustRef} geometry={dustGeo} position={[0, 0, 0.9]}>
        <pointsMaterial
          size={0.045}
          color="#F4DFA9"
          transparent
          opacity={0.75}
          depthWrite={false}
          blending={THREE.AdditiveBlending}
        />
      </points>
    </group>
  );
});

export default RoyalGoldenDoorIntro;
