import { useEffect, useMemo, useRef } from 'react';
import { useFrame } from '@react-three/fiber';
import * as THREE from 'three';
import { THEME } from '../config/theme';
import { createSeededRandom } from '../utils/random';
import { useExperience } from '../context/ExperienceContext';

const particleVertexShader = /* glsl */ `
  attribute float aSize;
  attribute float aPhase;
  attribute vec3 aColor;
  uniform float uTime;
  uniform float uPixelRatio;
  varying vec3 vColor;
  varying float vAlpha;

  void main() {
    vColor = aColor;
    vAlpha = 0.35 + 0.65 * (0.5 + 0.5 * sin(uTime * 1.8 + aPhase));
    vec4 mvPosition = modelViewMatrix * vec4(position, 1.0);
    gl_PointSize = aSize * uPixelRatio * (90.0 / -mvPosition.z);
    gl_Position = projectionMatrix * mvPosition;
  }
`;

const particleFragmentShader = /* glsl */ `
  varying vec3 vColor;
  varying float vAlpha;

  void main() {
    float d = length(gl_PointCoord - vec2(0.5)) * 2.0;
    if (d > 1.0) discard;
    float glow = exp(-d * d * 3.8);
    gl_FragColor = vec4(vColor, glow * vAlpha);
  }
`;

/**
 * Slowly floating atmospheric dust particles and tiny glowing fireflies
 * in champagne gold and aqua around the central gift box.
 */
export default function Fireflies() {
  const { perfSettings } = useExperience();
  const fireflyCount = perfSettings.fireflyCount;
  const dustCount = perfSettings.dustCount;
  const fireflyRef = useRef();
  const dustRef = useRef();

  const fireflyData = useMemo(() => {
    const rand = createSeededRandom(404);
    const positions = new Float32Array(fireflyCount * 3);
    const basePositions = [];
    const sizes = new Float32Array(fireflyCount);
    const phases = new Float32Array(fireflyCount);
    const colors = new Float32Array(fireflyCount * 3);

    const gold = new THREE.Color(THEME.colors.champagneGold);
    const aqua = new THREE.Color(THEME.colors.aqua);

    for (let i = 0; i < fireflyCount; i++) {
      const radius = 1.6 + rand() * 5.2;
      const angle = rand() * Math.PI * 2;
      const x = Math.cos(angle) * radius;
      const y = -0.35 + rand() * 3.2;
      const z = Math.sin(angle) * radius - 0.5;

      positions[i * 3] = x;
      positions[i * 3 + 1] = y;
      positions[i * 3 + 2] = z;

      basePositions.push({
        x,
        y,
        z,
        speed: 0.25 + rand() * 0.45,
        ampX: 0.25 + rand() * 0.45,
        ampY: 0.18 + rand() * 0.35,
        ampZ: 0.25 + rand() * 0.45,
        offset: rand() * Math.PI * 2,
      });

      sizes[i] = 1.6 + rand() * 2.4;
      phases[i] = rand() * Math.PI * 2;

      const c = rand() > 0.35 ? gold : aqua;
      colors[i * 3] = c.r;
      colors[i * 3 + 1] = c.g;
      colors[i * 3 + 2] = c.b;
    }

    const geo = new THREE.BufferGeometry();
    geo.setAttribute('position', new THREE.BufferAttribute(positions, 3));
    geo.setAttribute('aSize', new THREE.BufferAttribute(sizes, 1));
    geo.setAttribute('aPhase', new THREE.BufferAttribute(phases, 1));
    geo.setAttribute('aColor', new THREE.BufferAttribute(colors, 3));

    return {
      geometry: geo,
      basePositions,
      uniforms: {
        uTime: { value: 0 },
        uPixelRatio: { value: Math.min(window.devicePixelRatio || 1, 2) },
      },
    };
  }, [fireflyCount]);

  const dustData = useMemo(() => {
    const rand = createSeededRandom(505);
    const positions = new Float32Array(dustCount * 3);
    const sizes = new Float32Array(dustCount);
    const phases = new Float32Array(dustCount);
    const colors = new Float32Array(dustCount * 3);
    const c = new THREE.Color(THEME.colors.emeraldHighlight);

    for (let i = 0; i < dustCount; i++) {
      positions[i * 3] = (rand() - 0.5) * 18;
      positions[i * 3 + 1] = -0.6 + rand() * 6.5;
      positions[i * 3 + 2] = (rand() - 0.5) * 16 - 2;
      sizes[i] = 0.6 + rand() * 1.1;
      phases[i] = rand() * Math.PI * 2;
      colors[i * 3] = c.r;
      colors[i * 3 + 1] = c.g;
      colors[i * 3 + 2] = c.b;
    }

    const geo = new THREE.BufferGeometry();
    geo.setAttribute('position', new THREE.BufferAttribute(positions, 3));
    geo.setAttribute('aSize', new THREE.BufferAttribute(sizes, 1));
    geo.setAttribute('aPhase', new THREE.BufferAttribute(phases, 1));
    geo.setAttribute('aColor', new THREE.BufferAttribute(colors, 3));

    return {
      geometry: geo,
      uniforms: {
        uTime: { value: 0 },
        uPixelRatio: { value: Math.min(window.devicePixelRatio || 1, 2) },
      },
    };
  }, [dustCount]);

  useEffect(() => {
    return () => {
      fireflyData.geometry.dispose();
      dustData.geometry.dispose();
    };
  }, [fireflyData, dustData]);

  useFrame(({ clock }, delta) => {
    const t = clock.getElapsedTime();
    fireflyData.uniforms.uTime.value = t;
    dustData.uniforms.uTime.value = t * 0.6;

    if (fireflyRef.current) {
      const posAttr = fireflyRef.current.geometry.attributes.position;
      for (let i = 0; i < fireflyCount; i++) {
        const b = fireflyData.basePositions[i];
        posAttr.setXYZ(
          i,
          b.x + Math.sin(t * b.speed + b.offset) * b.ampX,
          b.y + Math.cos(t * b.speed * 0.8 + b.offset) * b.ampY,
          b.z + Math.sin(t * b.speed * 0.7 + b.offset * 1.3) * b.ampZ
        );
      }
      posAttr.needsUpdate = true;
    }

    if (dustRef.current) {
      dustRef.current.rotation.y += delta * 0.012;
    }
  });

  return (
    <group>
      <points ref={fireflyRef} geometry={fireflyData.geometry}>
        <shaderMaterial
          vertexShader={particleVertexShader}
          fragmentShader={particleFragmentShader}
          uniforms={fireflyData.uniforms}
          transparent
          depthWrite={false}
          blending={THREE.AdditiveBlending}
        />
      </points>

      <points ref={dustRef} geometry={dustData.geometry}>
        <shaderMaterial
          vertexShader={particleVertexShader}
          fragmentShader={particleFragmentShader}
          uniforms={dustData.uniforms}
          transparent
          depthWrite={false}
          blending={THREE.AdditiveBlending}
        />
      </points>
    </group>
  );
}
