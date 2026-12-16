import { useMemo, useRef } from 'react';
import { useFrame } from '@react-three/fiber';
import * as THREE from 'three';
import { THEME } from '../config/theme';

const glowVertexShader = /* glsl */ `
  varying vec2 vUv;
  void main() {
    vUv = uv;
    gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
  }
`;

const glowFragmentShader = /* glsl */ `
  uniform vec3 uColor;
  uniform float uOpacity;
  varying vec2 vUv;
  void main() {
    float dist = length(vUv - 0.5) * 2.0;
    float alpha = exp(-dist * dist * 3.6) * smoothstep(1.0, 0.15, dist) * uOpacity;
    gl_FragColor = vec4(uColor, alpha);
  }
`;

/**
 * Procedural 3D crescent moon with beveled edges, soft volumetric halos,
 * and directional moonlight for realistic shadows.
 */
export default function CrescentMoon({ position = [-3.9, 3.85, -14.5] }) {
  const groupRef = useRef();
  const outerGlowRef = useRef();

  // Build a crisp 3D crescent shape by subtracting an inner circle arc from an outer arc
  const crescentGeometry = useMemo(() => {
    const outerR = 1.65;
    const innerR = 1.38;
    const offsetX = 0.62;
    const offsetY = 0.24;

    // Compute intersection points of the two circles so the crescent tips are sharp & exact
    const d = Math.hypot(offsetX, offsetY);
    const a = (outerR * outerR - innerR * innerR + d * d) / (2 * d);
    const h = Math.sqrt(Math.max(0, outerR * outerR - a * a));

    const baseAngle = Math.atan2(offsetY, offsetX);
    const p1x = (a * offsetX) / d + (h * -offsetY) / d;
    const p1y = (a * offsetY) / d + (h * offsetX) / d;
    const p2x = (a * offsetX) / d - (h * -offsetY) / d;
    const p2y = (a * offsetY) / d - (h * offsetX) / d;

    const startOuter = Math.atan2(p1y, p1x);
    let endOuter = Math.atan2(p2y, p2x);
    // Walk the long way around the outer circle (away from the cutout)
    if (endOuter < startOuter) endOuter += Math.PI * 2;
    const midOuter = (startOuter + endOuter) * 0.5;
    // Ensure midOuter is opposite to baseAngle
    const diff = Math.atan2(Math.sin(midOuter - baseAngle), Math.cos(midOuter - baseAngle));
    const outerCCW = Math.abs(diff) > Math.PI * 0.5;

    const shape = new THREE.Shape();
    shape.moveTo(p1x, p1y);
    shape.absarc(0, 0, outerR, startOuter, Math.atan2(p2y, p2x), !outerCCW);

    const startInner = Math.atan2(p2y - offsetY, p2x - offsetX);
    const endInner = Math.atan2(p1y - offsetY, p1x - offsetX);
    shape.absarc(offsetX, offsetY, innerR, startInner, endInner, outerCCW);

    const extrudeSettings = {
      depth: 0.14,
      bevelEnabled: true,
      bevelSegments: 5,
      steps: 1,
      bevelSize: 0.055,
      bevelThickness: 0.055,
      curveSegments: 72,
    };

    const geo = new THREE.ExtrudeGeometry(shape, extrudeSettings);
    geo.center();
    return geo;
  }, []);

  const innerHaloUniforms = useMemo(
    () => ({
      uColor: { value: new THREE.Color(THEME.colors.aqua) },
      uOpacity: { value: 0.38 },
    }),
    []
  );

  const outerHaloUniforms = useMemo(
    () => ({
      uColor: { value: new THREE.Color(THEME.colors.emeraldHighlight) },
      uOpacity: { value: 0.2 },
    }),
    []
  );

  useFrame(({ clock }) => {
    const t = clock.getElapsedTime();
    if (groupRef.current) {
      groupRef.current.position.y = position[1] + Math.sin(t * 0.45) * 0.08;
      groupRef.current.rotation.z = -0.18 + Math.sin(t * 0.3) * 0.015;
    }
    if (outerGlowRef.current) {
      outerGlowRef.current.material.uniforms.uOpacity.value = 0.18 + Math.sin(t * 0.8) * 0.03;
    }
  });

  return (
    <group>
      {/* Moon mesh + layered volumetric halos */}
      <group ref={groupRef} position={position} rotation={[0.05, 0.22, -0.18]}>
        <mesh geometry={crescentGeometry}>
          <meshStandardMaterial
            color="#F3EDE2"
            emissive="#F3EDE2"
            emissiveIntensity={1.45}
            roughness={0.35}
            metalness={0.05}
            toneMapped={false}
          />
        </mesh>

        {/* Inner aqua-ivory volumetric halo */}
        <mesh position={[-0.25, 0, -0.35]}>
          <planeGeometry args={[8.5, 8.5]} />
          <shaderMaterial
            vertexShader={glowVertexShader}
            fragmentShader={glowFragmentShader}
            uniforms={innerHaloUniforms}
            transparent
            depthWrite={false}
            blending={THREE.AdditiveBlending}
          />
        </mesh>

        {/* Outer atmospheric emerald halo */}
        <mesh ref={outerGlowRef} position={[-0.25, 0, -0.6]}>
          <planeGeometry args={[16, 16]} />
          <shaderMaterial
            vertexShader={glowVertexShader}
            fragmentShader={glowFragmentShader}
            uniforms={outerHaloUniforms}
            transparent
            depthWrite={false}
            blending={THREE.AdditiveBlending}
          />
        </mesh>
      </group>

      {/* Moonbeam key light casting soft shadows onto the gift box & reflective ground */}
      <directionalLight
        position={[-6, 7.5, -9]}
        intensity={THEME.lighting.moonLightIntensity}
        color={THEME.lighting.moonLightColor}
        castShadow
        shadow-mapSize-width={1024}
        shadow-mapSize-height={1024}
        shadow-camera-near={1}
        shadow-camera-far={28}
        shadow-camera-left={-5}
        shadow-camera-right={5}
        shadow-camera-top={5}
        shadow-camera-bottom={-5}
        shadow-bias={-0.0005}
      />
    </group>
  );
}
