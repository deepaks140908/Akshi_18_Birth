import { useMemo, useRef } from 'react';
import { useFrame } from '@react-three/fiber';
import * as THREE from 'three';
import { THEME } from '../config/theme';

const skyVertexShader = /* glsl */ `
  varying vec3 vWorldPosition;
  void main() {
    vec4 worldPosition = modelMatrix * vec4(position, 1.0);
    vWorldPosition = worldPosition.xyz;
    gl_Position = projectionMatrix * viewMatrix * worldPosition;
  }
`;

const skyFragmentShader = /* glsl */ `
  uniform vec3 uTopColor;
  uniform vec3 uMidColor;
  uniform vec3 uHorizonColor;
  uniform vec3 uGlowColor;
  uniform float uTime;
  varying vec3 vWorldPosition;

  // Lightweight 2D value noise for subtle atmospheric mist
  float hash(vec2 p) {
    return fract(sin(dot(p, vec2(127.1, 311.7))) * 43758.5453123);
  }

  float noise(vec2 p) {
    vec2 i = floor(p);
    vec2 f = fract(p);
    vec2 u = f * f * (3.0 - 2.0 * f);
    return mix(
      mix(hash(i + vec2(0.0, 0.0)), hash(i + vec2(1.0, 0.0)), u.x),
      mix(hash(i + vec2(0.0, 1.0)), hash(i + vec2(1.0, 1.0)), u.x),
      u.y
    );
  }

  void main() {
    vec3 dir = normalize(vWorldPosition);
    float h = clamp(dir.y * 0.5 + 0.5, 0.0, 1.0);

    // Midnight teal to deep emerald horizon gradient
    vec3 col = mix(uHorizonColor, uMidColor, smoothstep(0.45, 0.62, h));
    col = mix(col, uTopColor, smoothstep(0.60, 0.92, h));

    // Subtle slow-moving emerald mist band near the horizon
    float angle = atan(dir.z, dir.x);
    float mist1 = noise(vec2(angle * 2.5 + uTime * 0.02, dir.y * 4.0));
    float mist2 = noise(vec2(angle * 4.5 - uTime * 0.015, dir.y * 6.0 + 3.1));
    float mist = (mist1 * 0.6 + mist2 * 0.4);
    float horizonBand = exp(-pow((dir.y - 0.08) * 5.2, 2.0));

    col += uGlowColor * mist * horizonBand * 0.22;

    gl_FragColor = vec4(col, 1.0);
  }
`;

/**
 * Full-dome midnight teal sky with subtle drifting emerald horizon mist.
 */
export default function MidnightSky() {
  const materialRef = useRef();

  const uniforms = useMemo(
    () => ({
      uTopColor: { value: new THREE.Color(THEME.colors.bgPrimary) },
      uMidColor: { value: new THREE.Color(THEME.colors.bgSecondary) },
      uHorizonColor: { value: new THREE.Color(THEME.colors.deepEmerald) },
      uGlowColor: { value: new THREE.Color(THEME.colors.emeraldHighlight) },
      uTime: { value: 0 },
    }),
    []
  );

  useFrame((_, delta) => {
    if (materialRef.current) {
      materialRef.current.uniforms.uTime.value += delta;
    }
  });

  return (
    <mesh scale={[-1, 1, 1]}>
      <sphereGeometry args={[68, 48, 32]} />
      <shaderMaterial
        ref={materialRef}
        vertexShader={skyVertexShader}
        fragmentShader={skyFragmentShader}
        uniforms={uniforms}
        side={THREE.BackSide}
        depthWrite={false}
      />
    </mesh>
  );
}
