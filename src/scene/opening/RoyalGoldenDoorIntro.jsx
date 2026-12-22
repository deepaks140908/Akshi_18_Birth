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
  const xCenter = isLeft ? 0.62 : -0.62;
  const handleX = isLeft ? 1.06 : -1.06;

  return (
    <group>
      {/* Premium Carved Wooden Gate Slab */}
      <mesh position={[xCenter, 0, 0]} material={materials.woodGate}>
        <boxGeometry args={[1.24, 3.24, 0.11]} />
      </mesh>

      {/* Golden Outer Trim */}
      <mesh position={[xCenter, 1.56, 0.06]} material={materials.champagneGold}>
        <boxGeometry args={[1.22, 0.09, 0.03]} />
      </mesh>
      <mesh position={[xCenter, -1.56, 0.06]} material={materials.champagneGold}>
        <boxGeometry args={[1.22, 0.09, 0.03]} />
      </mesh>
      <mesh position={[isLeft ? 0.045 : -0.045, 0, 0.06]} material={materials.champagneGold}>
        <boxGeometry args={[0.08, 3.18, 0.03]} />
      </mesh>
      <mesh position={[isLeft ? 1.195 : -1.195, 0, 0.06]} material={materials.champagneGold}>
        <boxGeometry args={[0.07, 3.18, 0.03]} />
      </mesh>

      {/* Ornamental Golden Medallions & Filigree Bars */}
      {[0.72, -0.76].map((py, idx) => (
        <group key={idx} position={[xCenter, py, 0.065]}>
          <mesh material={materials.creamPanel}>
            <boxGeometry args={[0.88, idx === 0 ? 1.12 : 1.02, 0.024]} />
          </mesh>
          <mesh position={[0, 0, 0.018]} material={materials.champagneGold}>
            <torusGeometry args={[0.24, 0.02, 8, 24]} />
          </mesh>
          <mesh position={[0, 0, 0.022]} material={materials.liquidGold}>
            <octahedronGeometry args={[0.075, 0]} />
          </mesh>
        </group>
      ))}

      {/* Golden Gate Handle */}
      <group position={[handleX, -0.06, 0.08]}>
        <mesh material={materials.champagneGold}>
          <cylinderGeometry args={[0.042, 0.052, 0.34, 12]} />
        </mesh>
        <mesh position={[0, 0, 0.045]} material={materials.liquidGold}>
          <torusGeometry args={[0.075, 0.016, 8, 20]} />
        </mesh>
      </group>
    </group>
  );
}

/**
 * Wonderland Entrance with curved ornamental arch, "WONDERLAND" signboard,
 * wooden & golden double gate, flowers, greenery, glowing lanterns, butterflies,
 * and a 3D baby elephant that walks in and physically pushes both gate doors open.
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

  const dustGeo = useMemo(() => {
    const rand = createSeededRandom(318);
    const positions = new Float32Array(particleCount * 3);
    for (let i = 0; i < particleCount; i += 1) {
      positions[i * 3] = (rand() - 0.5) * 4.4;
      positions[i * 3 + 1] = (rand() - 0.35) * 3.6;
      positions[i * 3 + 2] = (rand() - 0.5) * 1.4;
    }
    const geo = new THREE.BufferGeometry();
    geo.setAttribute('position', new THREE.BufferAttribute(positions, 3));
    return geo;
  }, [particleCount]);

  useEffect(() => {
    return () => {
      Object.values(materials).forEach((m) => m.dispose());
      dustGeo.dispose();
    };
  }, [materials, dustGeo]);

  useEffect(() => {
    if (!visible) return undefined;
    openTimeRef.current = 0;
    completedRef.current = false;
    wonderlandGateState.cameraProgress = 0;

    if (!isOpening) {
      if (leftDoorRef.current) leftDoorRef.current.rotation.y = 0;
      if (rightDoorRef.current) rightDoorRef.current.rotation.y = 0;
      if (emergingLightRef.current) emergingLightRef.current.intensity = 0.2;
      if (raysRef.current) raysRef.current.scale.setScalar(0.01);
      return undefined;
    }

    if (prefersReducedMotion) {
      if (leftDoorRef.current) leftDoorRef.current.rotation.y = -1.7;
      if (rightDoorRef.current) rightDoorRef.current.rotation.y = 1.7;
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

    // Gentle atmospheric sparkles & butterflies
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
          [-1.95, -0.45, 0.75],
          [2.05, 0.35, 0.82],
          [-1.25, 1.35, 0.65],
        ][idx];
        bf.position.set(
          base[0] + Math.sin(t * 1.4 + idx * 2) * 0.22,
          base[1] + Math.cos(t * 2.1 + idx) * 0.14,
          base[2] + Math.sin(t * 1.1 + idx) * 0.12
        );
        bf.rotation.y = Math.sin(t * 1.2 + idx) * 0.6;
        const flap = Math.sin(t * 12 + idx) * 0.45;
        if (bf.children[0]) bf.children[0].rotation.z = 0.35 + flap;
        if (bf.children[1]) bf.children[1].rotation.z = -0.35 - flap;
      });
    }

    if (!isOpening || prefersReducedMotion) return;

    // Blinking baby elephant eyes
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

    // Gentle ear flapping
    const earFlap = Math.sin(t * 3.8) * 0.14;
    if (eleEarLRef.current) eleEarLRef.current.rotation.y = -0.25 - earFlap;
    if (eleEarRRef.current) eleEarRRef.current.rotation.y = 0.25 + earFlap;

    // 0.0..1.3s: Baby elephant walks in cheerfully from left side towards the gate
    if (st < 1.3) {
      const p = easeInOutCubic(st / 1.3);
      if (eleRootRef.current) {
        eleRootRef.current.position.set(
          THREE.MathUtils.lerp(-2.35, -0.58, p),
          -1.61 + Math.abs(Math.sin(st * 8.5)) * 0.025,
          THREE.MathUtils.lerp(1.55, 0.72, p)
        );
        eleRootRef.current.rotation.y = THREE.MathUtils.lerp(1.9, 2.95, p);
      }
      setWalkLegs(0.32);
      setTrunk(-0.15, -0.2, 0.1);
      if (eleHeadRef.current) eleHeadRef.current.rotation.set(0, 0, Math.sin(st * 5) * 0.04);
    }
    // 1.3..2.7s: Approaches left gate door, raises trunk to touch it & pushes left door open!
    else if (st < 2.7) {
      const p = easeInOutCubic((st - 1.3) / 1.4);
      const reach = Math.min(1, p * 2.2);
      const push = easeInOutCubic(Math.max(0, (p - 0.22) / 0.78));
      if (eleRootRef.current) {
        eleRootRef.current.position.set(
          THREE.MathUtils.lerp(-0.58, -0.68, push),
          -1.61,
          THREE.MathUtils.lerp(0.72, 0.56, push)
        );
        eleRootRef.current.rotation.y = THREE.MathUtils.lerp(2.95, 3.1, reach);
      }
      setWalkLegs(0.15 * (1 - p));
      // Extend trunk forward so tip makes physical contact with left door
      setTrunk(
        THREE.MathUtils.lerp(-0.15, -0.82, reach),
        THREE.MathUtils.lerp(-0.2, -0.28, reach),
        THREE.MathUtils.lerp(0.1, 0.15, reach)
      );
      if (leftDoorRef.current) leftDoorRef.current.rotation.y = -1.72 * push;
      if (emergingLightRef.current) emergingLightRef.current.intensity = 0.2 + push * 2.0;
    }
    // 2.7..4.1s: Steps across to right gate door & uses trunk to push right door open!
    else if (st < 4.1) {
      const p = easeInOutCubic((st - 2.7) / 1.4);
      const walkAcross = Math.min(1, p * 1.8);
      const pushRight = easeInOutCubic(Math.max(0, (p - 0.25) / 0.75));
      if (eleRootRef.current) {
        eleRootRef.current.position.set(
          THREE.MathUtils.lerp(-0.68, 0.56, walkAcross),
          -1.61 + Math.abs(Math.sin(st * 8.5)) * 0.02 * (1 - pushRight),
          THREE.MathUtils.lerp(0.56, 0.54, walkAcross)
        );
        eleRootRef.current.rotation.y = THREE.MathUtils.lerp(2.6, 3.12, walkAcross);
      }
      setWalkLegs(0.24 * (1 - pushRight));
      setTrunk(-0.85, -0.25, 0.15);
      if (leftDoorRef.current) leftDoorRef.current.rotation.y = -1.72;
      if (rightDoorRef.current) rightDoorRef.current.rotation.y = 1.72 * pushRight;
      if (emergingLightRef.current) emergingLightRef.current.intensity = 2.2 + pushRight * 2.3;
      if (raysRef.current) {
        const s = 0.01 + pushRight * 0.99;
        raysRef.current.scale.setScalar(s);
      }
    }
    // 4.1..6.2s: Elephant moves slightly to side, waves trunk in welcome; camera glides through gate!
    else {
      const p = Math.min(1, (st - 4.1) / 2.1);
      const stepAside = easeInOutCubic(Math.min(1, p * 1.6));
      if (eleRootRef.current) {
        eleRootRef.current.position.set(
          THREE.MathUtils.lerp(0.56, 1.08, stepAside),
          -1.61,
          THREE.MathUtils.lerp(0.54, 0.88, stepAside)
        );
        eleRootRef.current.rotation.y = THREE.MathUtils.lerp(3.12, -0.58, stepAside);
      }
      setWalkLegs(0.18 * (1 - stepAside));
      // Cute welcoming trunk curl & wave
      const wave = Math.sin(t * 5.2) * 0.14;
      setTrunk(
        THREE.MathUtils.lerp(-0.85, -1.25, stepAside),
        THREE.MathUtils.lerp(-0.25, -0.55, stepAside),
        THREE.MathUtils.lerp(0.15, -0.45, stepAside),
        wave * stepAside
      );
      if (eleHeadRef.current) eleHeadRef.current.rotation.set(-0.08 * stepAside, 0, wave * 0.4);
      wonderlandGateState.cameraProgress = easeInOutCubic(Math.max(0, (p - 0.15) / 0.85));

      if (p >= 1 && !completedRef.current) {
        completedRef.current = true;
        onOpenComplete?.();
      }
    }
  });

  if (!visible) return null;

  return (
    <group position={[0, 0.85, 3.35]}>
      {/* Bright Cheerful Wonderland Exterior Lighting */}
      <pointLight position={[0, 1.8, 3.2]} intensity={2.2} distance={11} color="#FFF8EC" />
      <pointLight position={[-1.6, 0.7, 1.4]} intensity={1.15} distance={6} color="#FFD78A" />
      <pointLight position={[1.6, 0.7, 1.4]} intensity={1.15} distance={6} color="#FFD78A" />

      {/* Warm Golden Magical Light Emerging From Inside Wonderland */}
      <pointLight
        ref={emergingLightRef}
        position={[0, 0.2, -0.8]}
        intensity={0.2}
        distance={10}
        color={THEME.colors.liquidGold}
      />
      <group ref={raysRef} position={[0, 0.1, -0.5]} scale={0.01}>
        <mesh rotation={[Math.PI / 2, 0, 0]}>
          <coneGeometry args={[2.1, 4.2, 24, 1, true]} />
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

      {/* Lush Greenery Hedge Wall Flanking Gate (Conceals Cake Behind Closed Doors) */}
      <mesh position={[-3.45, 0, -0.05]} material={materials.hedgeGreen}>
        <boxGeometry args={[4.2, 5.8, 0.3]} />
      </mesh>
      <mesh position={[3.45, 0, -0.05]} material={materials.hedgeGreen}>
        <boxGeometry args={[4.2, 5.8, 0.3]} />
      </mesh>
      <mesh position={[0, 2.85, -0.05]} material={materials.hedgeGreen}>
        <boxGeometry args={[6.8, 2.3, 0.3]} />
      </mesh>
      <mesh position={[0, -2.25, -0.05]} material={materials.hedgeGreen}>
        <boxGeometry args={[6.8, 1.2, 0.3]} />
      </mesh>

      {/* Ivory & Gold Gate Pillars + Curved Ornamental Arch */}
      {[-1.36, 1.36].map((px) => (
        <group key={px} position={[px, 0, 0.1]}>
          <mesh material={materials.ivoryPillar}>
            <cylinderGeometry args={[0.13, 0.15, 3.28, 14]} />
          </mesh>
          <mesh position={[0, 1.62, 0]} material={materials.champagneGold}>
            <cylinderGeometry args={[0.2, 0.15, 0.14, 14]} />
          </mesh>
          <mesh position={[0, -1.58, 0]} material={materials.champagneGold}>
            <cylinderGeometry args={[0.16, 0.2, 0.14, 14]} />
          </mesh>
          {/* Glowing Fairy Lantern Hanging From Each Pillar */}
          <group position={[px < 0 ? -0.26 : 0.26, 1.15, 0.18]}>
            <mesh position={[px < 0 ? 0.13 : -0.13, 0.16, 0]} rotation={[0, 0, px < 0 ? -0.4 : 0.4]} material={materials.champagneGold}>
              <boxGeometry args={[0.28, 0.03, 0.03]} />
            </mesh>
            <mesh>
              <cylinderGeometry args={[0.09, 0.07, 0.18, 8]} />
              <meshStandardMaterial color="#FFE29A" emissive="#FFD26A" emissiveIntensity={1.6} toneMapped={false} />
            </mesh>
            <mesh position={[0, 0.12, 0]} material={materials.champagneGold}>
              <coneGeometry args={[0.12, 0.09, 8]} />
            </mesh>
          </group>
        </group>
      ))}

      {/* Curved Ornamental Entrance Arch + Flowers */}
      <mesh position={[0, 1.56, 0.14]} material={materials.champagneGold}>
        <torusGeometry args={[1.42, 0.12, 10, 28, Math.PI]} />
      </mesh>
      {[-1.1, -0.55, 0.55, 1.1].map((fx, idx) => (
        <mesh
          key={fx}
          position={[fx, 1.56 + Math.sqrt(Math.max(0, 1.42 * 1.42 - fx * fx)), 0.26]}
        >
          <sphereGeometry args={[0.085, 8, 8]} />
          <meshStandardMaterial color={idx % 2 === 0 ? '#F4A6B8' : '#FFD78A'} roughness={0.55} />
        </mesh>
      ))}

      {/* "WONDERLAND" Signboard Above the Gate */}
      <group position={[0, 2.28, 0.22]}>
        <RoundedBox args={[2.5, 0.46, 0.08]} radius={0.02}>
          <meshStandardMaterial color="#D8B56D" metalness={0.68} roughness={0.26} />
        </RoundedBox>
        <mesh position={[0, 0, 0.026]}>
          <boxGeometry args={[2.36, 0.36, 0.036]} />
          <meshStandardMaterial color="#FFF9EF" roughness={0.48} />
        </mesh>
        <Text
          position={[0, 0, 0.052]}
          fontSize={0.185}
          fontWeight={700}
          letterSpacing={0.08}
          color="#294B3A"
          anchorX="center"
          anchorY="middle"
        >
          WONDERLAND
        </Text>
      </group>

      {/* Colourful Wonderland Flowers & Greenery Around Base of Gate */}
      {[
        [-2.0, -1.52, 0.55, '#F4A6B8'],
        [-1.65, -1.5, 0.72, '#FFD78A'],
        [-2.25, -1.5, 0.9, '#8ECAE6'],
        [1.65, -1.5, 0.72, '#FFD78A'],
        [2.0, -1.52, 0.55, '#F4A6B8'],
        [2.25, -1.5, 0.9, '#EFA58F'],
      ].map(([fx, fy, fz, fc], idx) => (
        <group key={idx} position={[fx, fy, fz]}>
          <mesh position={[0, -0.04, 0]} scale={[1.4, 0.7, 1.2]}>
            <sphereGeometry args={[0.14, 10, 8, 0, Math.PI * 2, 0, Math.PI / 2]} />
            <meshStandardMaterial color="#5CA366" roughness={0.82} />
          </mesh>
          <mesh position={[0, 0.06, 0.02]}>
            <sphereGeometry args={[0.065, 8, 8]} />
            <meshStandardMaterial color={fc} roughness={0.55} />
          </mesh>
        </group>
      ))}

      {/* Gentle Fluttering Butterflies */}
      {[0, 1, 2].map((idx) => (
        <group
          key={idx}
          ref={(el) => {
            butterflyRefs.current[idx] = el;
          }}
          position={[idx === 1 ? 2.0 : -1.9, idx === 2 ? 1.3 : -0.4, 0.75]}
        >
          <mesh position={[-0.045, 0, 0]} rotation={[0.25, 0, 0.35]}>
            <planeGeometry args={[0.09, 0.065]} />
            <meshBasicMaterial color={idx === 1 ? '#F4A6B8' : '#FFD78A'} side={THREE.DoubleSide} />
          </mesh>
          <mesh position={[0.045, 0, 0]} rotation={[0.25, 0, -0.35]}>
            <planeGeometry args={[0.09, 0.065]} />
            <meshBasicMaterial color={idx === 1 ? '#F4A6B8' : '#FFD78A'} side={THREE.DoubleSide} />
          </mesh>
        </group>
      ))}

      {/* Hinged Left & Right Wooden + Golden Double Gate Doors */}
      <group ref={leftDoorRef} position={[-1.25, 0, 0]}>
        <WonderlandGateLeaf side="left" materials={materials} />
      </group>
      <group ref={rightDoorRef} position={[1.25, 0, 0]}>
        <WonderlandGateLeaf side="right" materials={materials} />
      </group>

      {/* 3D Baby Elephant Character (Appears & Physically Opens Gate on "OPEN THE WORLD") */}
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
