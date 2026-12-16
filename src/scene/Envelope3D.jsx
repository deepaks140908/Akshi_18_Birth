import { memo, useEffect, useMemo, useRef, useState } from 'react';
import { useFrame } from '@react-three/fiber';
import { RoundedBox } from '@react-three/drei';
import gsap from 'gsap';
import * as THREE from 'three';
import { THEME } from '../config/theme';
import { PHASES } from '../config/phases';
import { useExperience } from '../context/ExperienceContext';
import { useReducedMotion } from '../hooks/useReducedMotion';
import { createSeededRandom } from '../utils/random';

/**
 * Realistic 3D Emerald Envelope with champagne-gold edges,
 * embossed heart-shaped champagne-gold wax seal that cracks open,
 * golden burst particles, hinged flap, and unfolding layered 3D parchment.
 */
const Envelope3D = memo(function Envelope3D({ position = [0, 0.55, -116.5] }) {
  const { currentPhase, finaleStage, openFinalLetter, finishEnvelopeOpening } = useExperience();
  const prefersReducedMotion = useReducedMotion();
  const [hovered, setHovered] = useState(false);

  const rootRef = useRef();
  const flapRef = useRef();
  const sealLeftRef = useRef();
  const sealRightRef = useRef();
  const sealBurstRef = useRef();
  const letterRef = useRef();
  const topFoldRef = useRef();

  const isPhaseActive = currentPhase === PHASES.FINALE;

  const flapGeo = useMemo(() => {
    const shape = new THREE.Shape();
    shape.moveTo(-0.9, 0);
    shape.lineTo(0.9, 0);
    shape.lineTo(0, -0.66);
    shape.closePath();
    return new THREE.ExtrudeGeometry(shape, {
      depth: 0.018,
      bevelEnabled: true,
      bevelThickness: 0.005,
      bevelSize: 0.005,
      bevelSegments: 2,
    });
  }, []);

  const burstGeo = useMemo(() => {
    const rand = createSeededRandom(818);
    const count = 28;
    const pos = new Float32Array(count * 3);
    for (let i = 0; i < count; i++) {
      pos[i * 3] = (rand() - 0.5) * 0.9;
      pos[i * 3 + 1] = (rand() - 0.5) * 0.9;
      pos[i * 3 + 2] = (rand() - 0.5) * 0.5;
    }
    const geo = new THREE.BufferGeometry();
    geo.setAttribute('position', new THREE.BufferAttribute(pos, 3));
    return geo;
  }, []);

  // Reset transforms when returning to 'closed'
  useEffect(() => {
    if (finaleStage !== 'closed') return;
    if (rootRef.current) {
      rootRef.current.position.set(position[0], position[1], position[2]);
      rootRef.current.rotation.set(-0.18, 0, 0);
    }
    if (flapRef.current) flapRef.current.rotation.set(0, 0, 0);
    if (sealLeftRef.current) {
      sealLeftRef.current.position.set(-0.045, 0, 0);
      sealLeftRef.current.scale.setScalar(1);
    }
    if (sealRightRef.current) {
      sealRightRef.current.position.set(0.045, 0, 0);
      sealRightRef.current.scale.setScalar(1);
    }
    if (sealBurstRef.current) {
      sealBurstRef.current.scale.setScalar(0.01);
    }
    if (letterRef.current) {
      letterRef.current.position.set(0, 0.02, 0);
      letterRef.current.scale.set(1, 1, 1);
    }
    if (topFoldRef.current) {
      topFoldRef.current.rotation.set(Math.PI * 0.85, 0, 0);
    }
  }, [finaleStage, position]);

  // Orchestrated 3D opening & parchment unfolding animation
  useEffect(() => {
    if (finaleStage !== 'opening') return undefined;

    if (prefersReducedMotion) {
      finishEnvelopeOpening();
      return undefined;
    }

    const tl = gsap.timeline({
      onComplete: () => finishEnvelopeOpening(),
    });

    if (rootRef.current) {
      tl.to(rootRef.current.position, {
        x: 0,
        y: 0.68,
        z: -113.5,
        duration: 0.85,
        ease: 'power3.out',
      });
    }

    // Crack & separate champagne-gold heart wax seal + trigger golden particles
    if (sealLeftRef.current && sealRightRef.current) {
      tl.to(
        sealLeftRef.current.position,
        { x: -0.18, y: -0.05, duration: 0.4, ease: 'power2.out' },
        '-=0.2'
      )
        .to(
          sealRightRef.current.position,
          { x: 0.18, y: -0.05, duration: 0.4, ease: 'power2.out' },
          '<'
        )
        .to(
          [sealLeftRef.current.scale, sealRightRef.current.scale],
          { x: 0.01, y: 0.01, z: 0.01, duration: 0.3 },
          '<'
        );
    }

    if (sealBurstRef.current) {
      tl.to(sealBurstRef.current.scale, { x: 1.4, y: 1.4, z: 1.4, duration: 0.55, ease: 'power2.out' }, '<');
    }

    // Open flap
    if (flapRef.current) {
      tl.to(flapRef.current.rotation, {
        x: -Math.PI * 0.8,
        duration: 0.6,
        ease: 'power2.inOut',
      });
    }

    // Emerge & unfold layered 3D parchment
    if (letterRef.current) {
      tl.to(
        letterRef.current.position,
        { y: 0.72, z: 0.12, duration: 0.7, ease: 'power3.out' },
        '-=0.15'
      );
    }

    if (topFoldRef.current) {
      tl.to(
        topFoldRef.current.rotation,
        { x: 0, duration: 0.65, ease: 'power3.out' },
        '-=0.35'
      );
    }

    return () => tl.kill();
  }, [finaleStage, prefersReducedMotion, finishEnvelopeOpening]);

  useFrame(({ clock, pointer }, delta) => {
    if (!rootRef.current || !isPhaseActive || finaleStage !== 'closed') return;
    const t = clock.getElapsedTime();
    const smooth = prefersReducedMotion ? 1 : 1 - Math.exp(-4.5 * delta);

    const floatY = prefersReducedMotion ? 0 : Math.sin(t * 1.15) * 0.06;
    rootRef.current.position.y = THREE.MathUtils.lerp(
      rootRef.current.position.y,
      position[1] + floatY,
      smooth
    );

    const targetRotY = prefersReducedMotion ? 0 : pointer.x * 0.25;
    rootRef.current.rotation.y = THREE.MathUtils.lerp(rootRef.current.rotation.y, targetRotY, smooth);

    const targetScale = hovered ? 1.04 : 1.0;
    const s = THREE.MathUtils.lerp(rootRef.current.scale.x, targetScale, smooth);
    rootRef.current.scale.setScalar(s);
  });

  return (
    <group
      ref={rootRef}
      position={position}
      rotation={[-0.18, 0, 0]}
      onPointerOver={(e) => {
        if (!isPhaseActive || finaleStage !== 'closed') return;
        e.stopPropagation();
        setHovered(true);
        document.body.style.cursor = 'pointer';
      }}
      onPointerOut={() => {
        setHovered(false);
        document.body.style.cursor = 'auto';
      }}
      onClick={(e) => {
        if (!isPhaseActive || finaleStage !== 'closed') return;
        e.stopPropagation();
        openFinalLetter();
      }}
    >
      {/* Charcoal Obsidian Envelope Body */}
      <RoundedBox args={[1.86, 1.24, 0.07]} radius={0.025} castShadow receiveShadow>
        <meshStandardMaterial color="#15141A" roughness={0.55} metalness={0.14} />
      </RoundedBox>

      {/* Champagne-Gold Edge Trim */}
      {[
        [0, 0.62, 1.86, 0.016],
        [0, -0.62, 1.86, 0.016],
        [-0.93, 0, 0.016, 1.24],
        [0.93, 0, 0.016, 1.24],
      ].map(([x, y, w, h], idx) => (
        <mesh key={idx} position={[x, y, 0.036]}>
          <boxGeometry args={[w, h, 0.01]} />
          <meshStandardMaterial color={THEME.colors.champagneGold} metalness={0.85} roughness={0.22} />
        </mesh>
      ))}

      {/* Emerging Layered 3D Parchment (Bottom + Unfolding Top Half) */}
      <group ref={letterRef} position={[0, 0.02, 0]}>
        {/* Lower parchment layer with visible thickness */}
        <RoundedBox args={[1.64, 0.56, 0.024]} radius={0.008} position={[0, -0.26, 0]} castShadow>
          <meshStandardMaterial color="#FFFDF7" roughness={0.65} />
        </RoundedBox>
        {/* Subtle backing layer for layered paper edges */}
        <RoundedBox args={[1.68, 0.58, 0.012]} radius={0.006} position={[0, -0.26, -0.014]}>
          <meshStandardMaterial color="#F3EDE2" roughness={0.7} />
        </RoundedBox>

        {/* Hinged Upper Parchment Fold */}
        <group ref={topFoldRef} position={[0, 0.02, 0]} rotation={[Math.PI * 0.85, 0, 0]}>
          <RoundedBox args={[1.64, 0.56, 0.022]} radius={0.008} position={[0, 0.28, 0]} castShadow>
            <meshStandardMaterial color="#FFFDF7" roughness={0.65} />
          </RoundedBox>
        </group>
      </group>

      {/* Hinged Top Flap */}
      <group ref={flapRef} position={[0, 0.6, 0.04]}>
        <mesh geometry={flapGeo} castShadow>
          <meshStandardMaterial color="#1C1922" roughness={0.5} metalness={0.15} />
        </mesh>

        {/* Heart-Shaped Embossed Champagne-Gold Wax Seal (Splits on Click) */}
        <group position={[0, -0.58, 0.038]}>
          <mesh ref={sealLeftRef} position={[-0.045, 0, 0]} rotation={[Math.PI / 2, 0, 0]}>
            <cylinderGeometry args={[0.125, 0.125, 0.032, 14, 1, false, 0, Math.PI]} />
            <meshStandardMaterial color={THEME.colors.champagneGold} metalness={0.7} roughness={0.26} />
          </mesh>
          <mesh ref={sealRightRef} position={[0.045, 0, 0]} rotation={[Math.PI / 2, 0, 0]}>
            <cylinderGeometry args={[0.125, 0.125, 0.032, 14, 1, false, Math.PI, Math.PI]} />
            <meshStandardMaterial color={THEME.colors.champagneGold} metalness={0.7} roughness={0.26} />
          </mesh>
          {/* Embossed Heart Center */}
          <mesh position={[0, 0, 0.022]}>
            <octahedronGeometry args={[0.045, 0]} />
            <meshStandardMaterial color="#E85D75" emissive="#E85D75" emissiveIntensity={0.45} />
          </mesh>
        </group>

        {/* Golden Seal Crack Burst Particles */}
        <points ref={sealBurstRef} geometry={burstGeo} position={[0, -0.58, 0.06]} scale={0.01}>
          <pointsMaterial
            color={THEME.colors.champagneGold}
            size={0.065}
            transparent
            opacity={0.9}
            depthWrite={false}
            blending={THREE.AdditiveBlending}
          />
        </points>
      </group>

      <pointLight
        position={[0, 0.9, 1.2]}
        color={THEME.colors.champagneGold}
        intensity={hovered ? 1.6 : 1.0}
        distance={5}
        decay={2}
      />
    </group>
  );
});

export default Envelope3D;
