import { memo, useEffect, useMemo, useRef } from 'react';
import { useFrame } from '@react-three/fiber';
import * as THREE from 'three';
import { createSeededRandom } from '../../utils/random';
import { playFireworkBurst } from '../../utils/soundEffects';
import { useViewport } from '../../hooks/useViewport';

const BURST_SPECS = [
  {
    id: 'willow_center',
    delay: 0.15,
    pos: [0, 3.35, -5.6],
    color: '#F4DFA9',
    secondary: '#E7CC91',
    kind: 'willow',
    scale: 1.25,
    soundIntensity: 0.9,
  },
  {
    id: 'rose_left',
    delay: 0.55,
    pos: [-2.4, 2.85, -6.2],
    color: '#C58C86',
    secondary: '#F4DFA9',
    kind: 'sparkle',
    scale: 0.95,
    soundIntensity: 0.72,
  },
  {
    id: 'ruby_right',
    delay: 0.95,
    pos: [2.35, 3.05, -6.0],
    color: '#9B3A57',
    secondary: '#E7CC91',
    kind: 'starburst',
    scale: 1.0,
    soundIntensity: 0.78,
  },
  {
    id: 'willow_grand',
    delay: 1.45,
    pos: [0.15, 3.65, -5.2],
    color: '#F4DFA9',
    secondary: '#C49A52',
    kind: 'willow',
    scale: 1.4,
    soundIntensity: 1.0,
  },
  {
    id: 'rose_high_right',
    delay: 2.15,
    pos: [1.85, 3.7, -6.6],
    color: '#C58C86',
    secondary: '#FFF3E2',
    kind: 'sparkle',
    scale: 0.9,
    soundIntensity: 0.65,
  },
  {
    id: 'ruby_high_left',
    delay: 2.6,
    pos: [-1.9, 3.55, -6.5],
    color: '#8E334E',
    secondary: '#F4DFA9',
    kind: 'starburst',
    scale: 0.95,
    soundIntensity: 0.65,
  },
];

function FireworkBurst({ spec, xScale, particleCount, active, fading, reducedMotion }) {
  const pointsRef = useRef(null);
  const smokeRef = useRef(null);
  const elapsedRef = useRef(0);

  const burstPos = useMemo(
    () => [spec.pos[0] * xScale, spec.pos[1], spec.pos[2]],
    [spec.pos, xScale]
  );

  const data = useMemo(() => {
    const rand = createSeededRandom(spec.id.length * 137 + Math.round(spec.delay * 100));
    const positions = new Float32Array(particleCount * 3);
    const velocities = new Float32Array(particleCount * 3);
    const colors = new Float32Array(particleCount * 3);

    const cPrimary = new THREE.Color(spec.color);
    const cSecondary = new THREE.Color(spec.secondary);

    for (let i = 0; i < particleCount; i += 1) {
      positions[i * 3] = 0;
      positions[i * 3 + 1] = 0;
      positions[i * 3 + 2] = 0;

      const theta = rand() * Math.PI * 2;
      const phi = Math.acos(2 * rand() - 1);
      const baseSpeed =
        spec.kind === 'willow'
          ? (1.1 + rand() * 1.45) * spec.scale
          : spec.kind === 'starburst'
            ? (1.4 + rand() * 1.1) * spec.scale
            : (1.0 + rand() * 1.2) * spec.scale;

      velocities[i * 3] = Math.sin(phi) * Math.cos(theta) * baseSpeed;
      velocities[i * 3 + 1] = Math.cos(phi) * baseSpeed + (spec.kind === 'willow' ? 0.4 : 0.15);
      velocities[i * 3 + 2] = Math.sin(phi) * Math.sin(theta) * baseSpeed * 0.55;

      const mix = rand() > 0.35 ? cPrimary : cSecondary;
      colors[i * 3] = mix.r;
      colors[i * 3 + 1] = mix.g;
      colors[i * 3 + 2] = mix.b;
    }

    const geometry = new THREE.BufferGeometry();
    geometry.setAttribute('position', new THREE.BufferAttribute(positions, 3));
    geometry.setAttribute('color', new THREE.BufferAttribute(colors, 3));

    return { geometry, velocities, positions };
  }, [spec, particleCount]);

  useEffect(() => {
    if (!active) {
      elapsedRef.current = 0;
      if (pointsRef.current) {
        const posAttr = pointsRef.current.geometry.attributes.position;
        posAttr.array.fill(0);
        posAttr.needsUpdate = true;
      }
    }
    return () => {
      data.geometry.dispose();
    };
  }, [active, data]);

  useFrame((_, delta) => {
    if (!active || !pointsRef.current) return;
    elapsedRef.current += delta;
    const localT = elapsedRef.current - spec.delay;
    if (localT < 0) {
      pointsRef.current.visible = false;
      if (smokeRef.current) smokeRef.current.visible = false;
      return;
    }

    pointsRef.current.visible = true;
    const life = reducedMotion ? 0.9 : Math.min(localT / 2.6, 1.15);
    const posAttr = pointsRef.current.geometry.attributes.position;
    const gravity = spec.kind === 'willow' ? 0.92 : 0.58;
    const drag = spec.kind === 'willow' ? 0.982 : 0.972;

    if (!reducedMotion && localT < 3.0) {
      const step = Math.min(delta, 0.05);
      for (let i = 0; i < particleCount; i += 1) {
        const ix = i * 3;
        data.velocities[ix] *= drag;
        data.velocities[ix + 1] = data.velocities[ix + 1] * drag - gravity * step;
        data.velocities[ix + 2] *= drag;

        posAttr.array[ix] += data.velocities[ix] * step;
        posAttr.array[ix + 1] += data.velocities[ix + 1] * step;
        posAttr.array[ix + 2] += data.velocities[ix + 2] * step;
      }
      posAttr.needsUpdate = true;
    }

    const fadeAlpha = fading
      ? Math.max(0, 1 - localT * 0.45) * 0.45
      : Math.max(0, 1 - Math.max(0, life - 0.35) * 1.15);
    pointsRef.current.material.opacity = fadeAlpha;

    if (smokeRef.current) {
      smokeRef.current.visible = localT < 2.2;
      const sScale = 0.5 + localT * 0.85;
      smokeRef.current.scale.setScalar(sScale);
      smokeRef.current.material.opacity = Math.max(0, (1 - localT / 2.2) * 0.14);
    }
  });

  return (
    <group position={burstPos}>
      <points ref={pointsRef} geometry={data.geometry} visible={false}>
        <pointsMaterial
          size={spec.kind === 'willow' ? 0.095 : 0.08}
          vertexColors
          transparent
          opacity={0}
          depthWrite={false}
          blending={THREE.AdditiveBlending}
        />
      </points>
      {/* Subtle Illuminated Smoke Cloud */}
      <mesh ref={smokeRef} visible={false}>
        <sphereGeometry args={[0.55, 10, 10]} />
        <meshBasicMaterial
          color={spec.secondary}
          transparent
          opacity={0}
          depthWrite={false}
        />
      </mesh>
    </group>
  );
}

/**
 * Grand 3D Fireworks + Falling Golden Confetti behind the cake.
 */
const CakeCutFireworks3D = memo(function CakeCutFireworks3D({
  active,
  fading,
  isAudioEnabled,
  perfSettings,
}) {
  const { isMobile } = useViewport();
  const confettiRef = useRef(null);
  const xScale = isMobile ? 0.56 : 1.0;
  const particleCount = perfSettings.tier === 'quality' ? 90 : 48;
  const confettiCount = perfSettings.tier === 'quality' ? 68 : 34;

  // Staggered subtle firework sounds (kept quieter than female voice)
  useEffect(() => {
    if (!active || !isAudioEnabled) return undefined;
    const timers = BURST_SPECS.map((spec) =>
      setTimeout(() => {
        playFireworkBurst(true, spec.soundIntensity);
      }, Math.round(spec.delay * 1000))
    );
    return () => timers.forEach(clearTimeout);
  }, [active, isAudioEnabled]);

  const confettiData = useMemo(() => {
    const rand = createSeededRandom(8842);
    const positions = new Float32Array(confettiCount * 3);
    for (let i = 0; i < confettiCount; i += 1) {
      positions[i * 3] = (rand() - 0.5) * (isMobile ? 4.4 : 7.8);
      positions[i * 3 + 1] = 1.5 + rand() * 3.8;
      positions[i * 3 + 2] = -2.2 - rand() * 3.5;
    }
    const geo = new THREE.BufferGeometry();
    geo.setAttribute('position', new THREE.BufferAttribute(positions, 3));
    return geo;
  }, [confettiCount, isMobile]);

  useEffect(() => () => confettiData.dispose(), [confettiData]);

  useFrame((_, delta) => {
    if (!active || !confettiRef.current || perfSettings.reducedMotion) return;
    const posAttr = confettiRef.current.geometry.attributes.position;
    const step = Math.min(delta, 0.05);
    for (let i = 0; i < confettiCount; i += 1) {
      let y = posAttr.getY(i) - step * 0.72;
      if (y < -0.5) y = 4.6;
      posAttr.setY(i, y);
    }
    posAttr.needsUpdate = true;
    confettiRef.current.material.opacity = fading ? 0.25 : 0.82;
  });

  if (!active) return null;

  return (
    <group>
      {BURST_SPECS.map((spec) => (
        <FireworkBurst
          key={spec.id}
          spec={spec}
          xScale={xScale}
          particleCount={particleCount}
          active={active}
          fading={fading}
          reducedMotion={perfSettings.reducedMotion}
        />
      ))}

      {/* Falling Golden Confetti */}
      <points ref={confettiRef} geometry={confettiData}>
        <pointsMaterial
          size={0.075}
          color="#F4DFA9"
          transparent
          opacity={0.82}
          depthWrite={false}
          blending={THREE.AdditiveBlending}
        />
      </points>
    </group>
  );
});

export default CakeCutFireworks3D;
