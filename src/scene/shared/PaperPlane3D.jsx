import { memo, useEffect, useMemo, useRef, useState } from 'react';
import { useFrame, useThree } from '@react-three/fiber';
import * as THREE from 'three';
import { PHASES } from '../../config/phases';
import { useExperience } from '../../context/ExperienceContext';
import { useReducedMotion } from '../../hooks/useReducedMotion';
import { useViewport } from '../../hooks/useViewport';
import { getPaperTexture } from '../../utils/proceduralTextures';

const TRAIL_COUNT = 28;
const LOOP_DURATION = 18; // seconds per complete 6-leg zig-zag tour

/**
 * Builds an authentic folded-paper airplane BufferGeometry with:
 * - Pointed nose at +Z
 * - Left & right outer wings
 * - Left & right inner fuselage folds + center keel
 */
function createPaperPlaneGeometry() {
  const geo = new THREE.BufferGeometry();
  const vertices = new Float32Array([
    // Left outer wing
    0, 0, 0.42,
    -0.055, 0.03, -0.34,
    -0.36, 0.08, -0.32,

    // Right outer wing
    0, 0, 0.42,
    0.36, 0.08, -0.32,
    0.055, 0.03, -0.34,

    // Left keel wall
    0, 0, 0.42,
    0, -0.11, -0.28,
    -0.055, 0.03, -0.34,

    // Right keel wall
    0, 0, 0.42,
    0.055, 0.03, -0.34,
    0, -0.11, -0.28,
  ]);

  const uvs = new Float32Array([
    0.5, 1, 0.4, 0, 0, 0.05,
    0.5, 1, 1, 0.05, 0.6, 0,
    0.5, 1, 0.5, 0, 0.42, 0.05,
    0.5, 1, 0.58, 0.05, 0.5, 0,
  ]);

  geo.setAttribute('position', new THREE.BufferAttribute(vertices, 3));
  geo.setAttribute('uv', new THREE.BufferAttribute(uvs, 2));
  geo.computeVertexNormals();
  return geo;
}

/**
 * Closed 6-leg continuous zig-zag spline in normalized camera-frustum space:
 * Bottom-Left -> Upper-Right -> Left-Middle -> Right-Bottom -> Upper-Left -> Right-Middle -> loop.
 */
function createZigZagUnitCurve() {
  return new THREE.CatmullRomCurve3(
    [
      new THREE.Vector3(-0.74, -0.6, -0.2),
      new THREE.Vector3(0.76, 0.64, 0.3),
      new THREE.Vector3(-0.76, 0.14, -0.25),
      new THREE.Vector3(0.74, -0.56, 0.25),
      new THREE.Vector3(-0.68, 0.66, -0.15),
      new THREE.Vector3(0.74, -0.04, 0.2),
    ],
    true,
    'catmullrom',
    0.5
  );
}

/**
 * Continuous 3D Zig-Zag Paper Airplane flying smoothly across the entire
 * visible viewport (desktop & portrait mobile), with banking turns,
 * fading dotted flight trail, and interactive folded-letter delivery.
 */
const PaperPlane3D = memo(function PaperPlane3D() {
  const {
    currentPhase,
    paperPlaneStage,
    clickPaperPlane,
    isNavigatorOpen,
  } = useExperience();

  const { camera, size } = useThree();
  const prefersReducedMotion = useReducedMotion();
  const { isMobile, isSmallPhone } = useViewport();

  const planeRef = useRef(null);
  const trailRef = useRef(null);
  const flightProgressRef = useRef(0);
  const trailWriteRef = useRef(0);
  const trailTimerRef = useRef(0);
  const trailPointsRef = useRef([]);
  const prevLocalXRef = useRef(-0.74);

  const [hovered, setHovered] = useState(false);

  const isActive =
    currentPhase !== PHASES.OPENING &&
    !isNavigatorOpen &&
    paperPlaneStage !== 'DONE';

  const planeScale = isSmallPhone ? 0.52 : isMobile ? 0.6 : 0.7;

  const zigZagCurve = useMemo(() => createZigZagUnitCurve(), []);

  const { planeGeo, paperMat, trailGeo, trailMat } = useMemo(() => {
    const pGeo = createPaperPlaneGeometry();
    const tex = getPaperTexture();
    const pMat = new THREE.MeshStandardMaterial({
      map: tex,
      color: '#FFFDF8',
      roughness: 0.72,
      metalness: 0.04,
      side: THREE.DoubleSide,
    });

    const positions = new Float32Array(TRAIL_COUNT * 3);
    const alphas = new Float32Array(TRAIL_COUNT);
    for (let i = 0; i < TRAIL_COUNT; i += 1) {
      positions[i * 3 + 1] = -999;
      alphas[i] = 0;
    }

    const tGeo = new THREE.BufferGeometry();
    tGeo.setAttribute('position', new THREE.BufferAttribute(positions, 3));
    tGeo.setAttribute('aAlpha', new THREE.BufferAttribute(alphas, 1));

    const tMat = new THREE.ShaderMaterial({
      transparent: true,
      depthWrite: false,
      uniforms: {
        uColor: { value: new THREE.Color('#FFF9EC') },
      },
      vertexShader: `
        attribute float aAlpha;
        varying float vAlpha;
        void main() {
          vAlpha = aAlpha;
          vec4 mvPosition = modelViewMatrix * vec4(position, 1.0);
          gl_PointSize = clamp(24.0 / -mvPosition.z, 2.5, 6.5);
          gl_Position = projectionMatrix * mvPosition;
        }
      `,
      fragmentShader: `
        uniform vec3 uColor;
        varying float vAlpha;
        void main() {
          vec2 c = gl_PointCoord - vec2(0.5);
          if (dot(c, c) > 0.25) discard;
          gl_FragColor = vec4(uColor, vAlpha * 0.78);
        }
      `,
    });

    return {
      planeGeo: pGeo,
      paperMat: pMat,
      trailGeo: tGeo,
      trailMat: tMat,
    };
  }, []);

  useEffect(() => {
    return () => {
      planeGeo.dispose();
      paperMat.dispose();
      trailGeo.dispose();
      trailMat.dispose();
    };
  }, [planeGeo, paperMat, trailGeo, trailMat]);

  useFrame((_, delta) => {
    if (!isActive || !planeRef.current || !trailRef.current) return;

    const dt = Math.min(delta, 0.05);
    const speedFactor = prefersReducedMotion ? 0.2 : 1.0;
    flightProgressRef.current = (flightProgressRef.current + (dt * speedFactor) / LOOP_DURATION) % 1;
    const u = flightProgressRef.current;

    // Compute visible frustum bounds at a comfortable depth in front of the active camera
    const depth = isMobile ? 4.4 : 4.8;
    const fovRad = THREE.MathUtils.degToRad(camera.fov || 45);
    const aspect = size.width / Math.max(size.height, 1);
    const halfH = Math.tan(fovRad / 2) * depth;
    const halfW = halfH * aspect;

    const unitNow = zigZagCurve.getPointAt(u);
    const unitNext = zigZagCurve.getPointAt((u + 0.008) % 1);

    const localNow = new THREE.Vector3(
      unitNow.x * halfW,
      unitNow.y * halfH,
      -depth + unitNow.z
    );
    const localNext = new THREE.Vector3(
      unitNext.x * halfW,
      unitNext.y * halfH,
      -depth + unitNext.z
    );

    const worldNow = localNow.clone().applyQuaternion(camera.quaternion).add(camera.position);
    const worldNext = localNext.clone().applyQuaternion(camera.quaternion).add(camera.position);

    const dx = unitNow.x - prevLocalXRef.current;
    prevLocalXRef.current = unitNow.x;

    planeRef.current.position.copy(worldNow);
    planeRef.current.lookAt(worldNext);
    // Subtle banking tilt into diagonal turns
    planeRef.current.rotateZ(THREE.MathUtils.clamp(-dx * 22, -0.52, 0.52));

    // Update fading dotted trail behind the plane
    trailTimerRef.current += dt;
    if (trailTimerRef.current >= 0.085) {
      trailTimerRef.current = 0;
      const pts = trailPointsRef.current;
      pts.push(worldNow.clone());
      if (pts.length > TRAIL_COUNT) pts.shift();

      const posAttr = trailRef.current.geometry.attributes.position;
      const alphaAttr = trailRef.current.geometry.attributes.aAlpha;
      const posArr = posAttr.array;
      const alphaArr = alphaAttr.array;

      for (let i = 0; i < TRAIL_COUNT; i += 1) {
        if (i < pts.length) {
          const p = pts[i];
          posArr[i * 3] = p.x;
          posArr[i * 3 + 1] = p.y;
          posArr[i * 3 + 2] = p.z;
          // Oldest points (i=0) fade out smoothly; newest points near plane are bright
          alphaArr[i] = (i + 1) / pts.length;
        } else {
          posArr[i * 3 + 1] = -999;
          alphaArr[i] = 0;
        }
      }
      posAttr.needsUpdate = true;
      alphaAttr.needsUpdate = true;
      trailWriteRef.current += 1;
    }
  });

  if (!isActive) return null;

  return (
    <group>
      {/* Fading Dotted Zig-Zag Sky Trail */}
      <points ref={trailRef} geometry={trailGeo} material={trailMat} frustumCulled={false} />

      {/* 3D Folded White Paper Airplane */}
      <group
        ref={planeRef}
        scale={planeScale}
        onPointerOver={(e) => {
          e.stopPropagation();
          setHovered(true);
          document.body.style.cursor = 'pointer';
        }}
        onPointerOut={(e) => {
          e.stopPropagation();
          setHovered(false);
          document.body.style.cursor = 'auto';
        }}
        onClick={(e) => {
          e.stopPropagation();
          clickPaperPlane();
        }}
      >
        <mesh geometry={planeGeo} material={paperMat} />
        {/* Generous invisible tap target for mobile */}
        <mesh scale={hovered ? 1.05 : 1}>
          <sphereGeometry args={[0.55, 8, 6]} />
          <meshBasicMaterial transparent opacity={0} depthWrite={false} />
        </mesh>
      </group>
    </group>
  );
});

export default PaperPlane3D;
