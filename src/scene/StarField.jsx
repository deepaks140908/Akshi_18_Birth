import { useEffect, useMemo, useRef } from 'react';
import { useFrame } from '@react-three/fiber';
import * as THREE from 'three';
import { THEME } from '../config/theme';
import { createSeededRandom } from '../utils/random';
import { useExperience } from '../context/ExperienceContext';

const starVertexShader = /* glsl */ `
  attribute float aSize;
  attribute float aPhase;
  attribute vec3 aColor;
  uniform float uTime;
  uniform float uPixelRatio;
  varying vec3 vColor;
  varying float vTwinkle;

  void main() {
    vColor = aColor;
    vTwinkle = 0.55 + 0.45 * sin(uTime * 1.4 + aPhase);
    vec4 mvPosition = modelViewMatrix * vec4(position, 1.0);
    gl_PointSize = aSize * uPixelRatio * (180.0 / -mvPosition.z);
    gl_Position = projectionMatrix * mvPosition;
  }
`;

const starFragmentShader = /* glsl */ `
  varying vec3 vColor;
  varying float vTwinkle;

  void main() {
    float d = length(gl_PointCoord - vec2(0.5)) * 2.0;
    if (d > 1.0) discard;
    float alpha = exp(-d * d * 4.5) * vTwinkle;
    gl_FragColor = vec4(vColor, alpha);
  }
`;

function StarLayer({ count, minRadius, maxRadius, minSize, maxSize, palette, rotationSpeed, seed }) {
  const pointsRef = useRef();
  const materialRef = useRef();

  const { geometry, uniforms } = useMemo(() => {
    const rand = createSeededRandom(seed);
    const positions = new Float32Array(count * 3);
    const sizes = new Float32Array(count);
    const phases = new Float32Array(count);
    const colors = new Float32Array(count * 3);
    const colorObjs = palette.map((hex) => new THREE.Color(hex));

    for (let i = 0; i < count; i++) {
      const u = rand();
      const theta = 2 * Math.PI * u;
      // Bias stars above the horizon (y >= -0.05)
      const phi = Math.acos(rand() * 1.05 - 0.05);
      const r = minRadius + rand() * (maxRadius - minRadius);

      positions[i * 3] = r * Math.sin(phi) * Math.cos(theta);
      positions[i * 3 + 1] = r * Math.cos(phi);
      positions[i * 3 + 2] = r * Math.sin(phi) * Math.sin(theta);

      sizes[i] = minSize + rand() * (maxSize - minSize);
      phases[i] = rand() * Math.PI * 2;

      const c = colorObjs[i % colorObjs.length];
      colors[i * 3] = c.r;
      colors[i * 3 + 1] = c.g;
      colors[i * 3 + 2] = c.b;
    }

    const geo = new THREE.BufferGeometry();
    geo.setAttribute('position', new THREE.BufferAttribute(positions, 3));
    geo.setAttribute('aSize', new THREE.BufferAttribute(sizes, 1));
    geo.setAttribute('aPhase', new THREE.BufferAttribute(phases, 1));
    geo.setAttribute('aColor', new THREE.BufferAttribute(colors, 3));

    const uni = {
      uTime: { value: 0 },
      uPixelRatio: { value: Math.min(window.devicePixelRatio || 1, 2) },
    };

    return { geometry: geo, uniforms: uni };
  }, [count, minRadius, maxRadius, minSize, maxSize, palette, seed]);

  useEffect(() => {
    return () => {
      geometry.dispose();
    };
  }, [geometry]);

  useFrame((_, delta) => {
    if (materialRef.current) {
      materialRef.current.uniforms.uTime.value += delta;
    }
    if (pointsRef.current) {
      pointsRef.current.rotation.y += delta * rotationSpeed;
    }
  });

  return (
    <points ref={pointsRef} geometry={geometry}>
      <shaderMaterial
        ref={materialRef}
        vertexShader={starVertexShader}
        fragmentShader={starFragmentShader}
        uniforms={uniforms}
        transparent
        depthWrite={false}
        blending={THREE.AdditiveBlending}
      />
    </points>
  );
}

/**
 * Multi-layered twinkling starfield in ivory, aqua, and champagne gold.
 */
export default function StarField() {
  const { perfSettings } = useExperience();
  const [distantCount, midCount, heroCount] = perfSettings.starCounts;

  return (
    <group>
      {/* Distant dense pinpoint stars */}
      <StarLayer
        count={distantCount}
        minRadius={38}
        maxRadius={56}
        minSize={0.5}
        maxSize={1.3}
        palette={[THEME.colors.textMain, THEME.colors.aqua]}
        rotationSpeed={0.0025}
        seed={101}
      />
      {/* Mid-depth soft emerald-aqua stars */}
      <StarLayer
        count={midCount}
        minRadius={24}
        maxRadius={38}
        minSize={1.0}
        maxSize={2.1}
        palette={[THEME.colors.aqua, THEME.colors.emeraldHighlight, THEME.colors.textMain]}
        rotationSpeed={0.004}
        seed={202}
      />
      {/* Closer champagne-gold hero stars */}
      <StarLayer
        count={heroCount}
        minRadius={18}
        maxRadius={28}
        minSize={1.6}
        maxSize={3.0}
        palette={[THEME.colors.champagneGold, THEME.colors.textMain]}
        rotationSpeed={0.0055}
        seed={303}
      />
    </group>
  );
}
