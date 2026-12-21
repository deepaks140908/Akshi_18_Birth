import { memo, useEffect, useMemo, useRef, useState } from 'react';
import { useFrame } from '@react-three/fiber';
import * as THREE from 'three';
import { PHASES } from '../../config/phases';
import { useExperience } from '../../context/ExperienceContext';
import { useReducedMotion } from '../../hooks/useReducedMotion';
import { useViewport } from '../../hooks/useViewport';
import { getPaperTexture } from '../../utils/proceduralTextures';

const TRAIL_COUNT = 22;

/**
 * Builds an authentic folded-paper airplane BufferGeometry with:
 * - Pointed nose at +Z
 * - Left & right outer wings
 * - Left & right inner fuselage folds + center keel
 */
function createPaperPlaneGeometry() {
  const geo = new THREE.BufferGeometry();
  // Vertices:
  // 0: nose tip
  // 1: tail center top (keel top)
  // 2: tail center bottom (keel bottom)
  // 3: left inner fold tail
  // 4: right inner fold tail
  // 5: left outer wingtip tail
  // 6: right outer wingtip tail
  const vertices = new Float32Array([
    // Left outer wing: nose(0), leftInner(3), leftWingtip(5)
    0, 0, 0.42,
    -0.055, 0.03, -0.34,
    -0.36, 0.08, -0.32,

    // Right outer wing: nose(0), rightWingtip(6), rightInner(4)
    0, 0, 0.42,
    0.36, 0.08, -0.32,
    0.055, 0.03, -0.34,

    // Left keel wall: nose(0), keelBottom(2), leftInner(3)
    0, 0, 0.42,
    0, -0.11, -0.28,
    -0.055, 0.03, -0.34,

    // Right keel wall: nose(0), rightInner(4), keelBottom(2)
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

function getArrivalCurve(variant, isMobile) {
  const xSpan = isMobile ? 1.55 : 3.4;
  const hoverPos = isMobile
    ? new THREE.Vector3(0.82, 0.92, 1.55)
    : new THREE.Vector3(1.95, 1.12, 1.25);

  const presets = [
    [
      new THREE.Vector3(-xSpan * 1.4, 3.6, -12),
      new THREE.Vector3(-xSpan * 0.6, 2.4, -5.5),
      new THREE.Vector3(xSpan * 0.75, 1.7, -1.5),
      hoverPos,
    ],
    [
      new THREE.Vector3(xSpan * 1.45, 3.9, -13),
      new THREE.Vector3(xSpan * 0.35, 2.6, -5.8),
      new THREE.Vector3(-xSpan * 0.5, 1.8, -1.2),
      hoverPos,
    ],
    [
      new THREE.Vector3(-xSpan * 1.1, 4.2, -14),
      new THREE.Vector3(xSpan * 0.9, 2.7, -6.2),
      new THREE.Vector3(0.1, 1.9, -1.0),
      hoverPos,
    ],
    [
      new THREE.Vector3(xSpan * 1.2, 3.4, -12),
      new THREE.Vector3(-xSpan * 0.85, 2.3, -5.2),
      new THREE.Vector3(xSpan * 0.4, 1.5, -0.8),
      hoverPos,
    ],
  ];

  return new THREE.CatmullRomCurve3(presets[variant % presets.length]);
}

/**
 * Interactive 3D folded white paper airplane flying through the meadow sky,
 * hovering near the meadow, presenting folded letters on click, and making
 * a final celebratory flight across the meadow after the last message.
 */
const PaperPlane3D = memo(function PaperPlane3D() {
  const {
    currentPhase,
    paperPlaneStage,
    paperPlaneIndex,
    clickPaperPlane,
    completePaperPlaneArrival,
    completePaperPlanePresent,
    completePaperPlaneFlyAway,
    completePaperPlaneFinalFlight,
    isNavigatorOpen,
  } = useExperience();

  const prefersReducedMotion = useReducedMotion();
  const { isMobile, isSmallPhone } = useViewport();

  const planeRef = useRef(null);
  const trailRef = useRef(null);
  const stageTimeRef = useRef(0);
  const prevPosRef = useRef(new THREE.Vector3());
  const transitionedKeyRef = useRef('');
  const trailWriteRef = useRef(0);
  const trailTimerRef = useRef(0);

  const [hovered, setHovered] = useState(false);

  const isActive = currentPhase === PHASES.WELCOME && !isNavigatorOpen;
  const planeScale = isSmallPhone ? 0.62 : isMobile ? 0.72 : 0.85;

  const { planeGeo, paperMat, trailGeo, trailPositions } = useMemo(() => {
    const pGeo = createPaperPlaneGeometry();
    const tex = getPaperTexture();
    const pMat = new THREE.MeshStandardMaterial({
      map: tex,
      color: '#FFFDF8',
      roughness: 0.72,
      metalness: 0.04,
      side: THREE.DoubleSide,
    });

    const tPositions = new Float32Array(TRAIL_COUNT * 3);
    for (let i = 0; i < TRAIL_COUNT; i += 1) {
      tPositions[i * 3 + 1] = -999; // hidden off-screen initially
    }
    const tGeo = new THREE.BufferGeometry();
    tGeo.setAttribute('position', new THREE.BufferAttribute(tPositions, 3));

    return {
      planeGeo: pGeo,
      paperMat: pMat,
      trailGeo: tGeo,
      trailPositions: tPositions,
    };
  }, []);

  useEffect(() => {
    return () => {
      planeGeo.dispose();
      paperMat.dispose();
      trailGeo.dispose();
    };
  }, [planeGeo, paperMat, trailGeo]);

  const curves = useMemo(() => {
    const hoverPos = isMobile
      ? new THREE.Vector3(0.82, 0.92, 1.55)
      : new THREE.Vector3(1.95, 1.12, 1.25);
    const presentPos = isMobile
      ? new THREE.Vector3(0, 1.1, 2.75)
      : new THREE.Vector3(0.15, 1.15, 2.9);
    const xSpan = isMobile ? 1.65 : 3.8;

    return {
      hoverPos,
      presentPos,
      arrive: getArrivalCurve(paperPlaneIndex, isMobile),
      toPresent: new THREE.CatmullRomCurve3([
        hoverPos,
        new THREE.Vector3(hoverPos.x * 0.45, hoverPos.y + 0.35, 2.25),
        presentPos,
      ]),
      flyAway: new THREE.CatmullRomCurve3([
        hoverPos,
        new THREE.Vector3(xSpan * 0.85, 2.1, -1.5),
        new THREE.Vector3(-xSpan * 1.1, 3.6, -11.5),
      ]),
      finalFlight: new THREE.CatmullRomCurve3([
        new THREE.Vector3(-xSpan * 1.5, 2.8, -9.5),
        new THREE.Vector3(-xSpan * 0.4, 1.65, 0.8),
        new THREE.Vector3(xSpan * 0.7, 1.85, 1.6),
        new THREE.Vector3(xSpan * 1.55, 3.3, -10.5),
      ]),
    };
  }, [paperPlaneIndex, isMobile]);

  useEffect(() => {
    stageTimeRef.current = 0;
    transitionedKeyRef.current = '';

    if (!isActive) return;
    if (prefersReducedMotion) {
      if (paperPlaneStage === 'ARRIVING') completePaperPlaneArrival();
      else if (paperPlaneStage === 'FLYING_TO_PRESENT') completePaperPlanePresent();
      else if (paperPlaneStage === 'FLYING_AWAY') completePaperPlaneFlyAway();
      else if (paperPlaneStage === 'FINAL_FLIGHT') completePaperPlaneFinalFlight();
    }
  }, [
    isActive,
    paperPlaneStage,
    paperPlaneIndex,
    prefersReducedMotion,
    completePaperPlaneArrival,
    completePaperPlanePresent,
    completePaperPlaneFlyAway,
    completePaperPlaneFinalFlight,
  ]);

  useFrame(({ clock }, delta) => {
    if (!isActive || !planeRef.current) return;

    const dt = Math.min(delta, 0.05);
    const t = clock.getElapsedTime();
    stageTimeRef.current += dt;
    const st = stageTimeRef.current;

    const stateKey = `${paperPlaneStage}-${paperPlaneIndex}`;
    const triggerOnce = (fn) => {
      if (transitionedKeyRef.current === stateKey) return;
      transitionedKeyRef.current = stateKey;
      fn?.();
    };

    let activeCurve = null;
    let duration = 3.0;
    let onDone = null;
    let emitTrail = false;

    if (paperPlaneStage === 'ARRIVING') {
      activeCurve = curves.arrive;
      duration = 3.2;
      onDone = completePaperPlaneArrival;
      emitTrail = true;
    } else if (paperPlaneStage === 'FLYING_TO_PRESENT') {
      activeCurve = curves.toPresent;
      duration = 0.95;
      onDone = completePaperPlanePresent;
      emitTrail = true;
    } else if (paperPlaneStage === 'FLYING_AWAY') {
      activeCurve = curves.flyAway;
      duration = 1.65;
      onDone = completePaperPlaneFlyAway;
      emitTrail = true;
    } else if (paperPlaneStage === 'FINAL_FLIGHT') {
      activeCurve = curves.finalFlight;
      duration = 3.4;
      onDone = completePaperPlaneFinalFlight;
      emitTrail = true;
    }

    if (activeCurve) {
      const rawP = Math.min(st / duration, 1);
      // Smooth ease-out when arriving, ease-in-out otherwise
      const p =
        paperPlaneStage === 'ARRIVING'
          ? 1 - Math.pow(1 - rawP, 2.2)
          : rawP < 0.5
            ? 2 * rawP * rawP
            : 1 - Math.pow(-2 * rawP + 2, 2) / 2;

      const pos = activeCurve.getPointAt(p);
      const tangent = activeCurve.getTangentAt(Math.min(p + 0.01, 1)).normalize();

      const dx = pos.x - prevPosRef.current.x;
      prevPosRef.current.copy(pos);

      planeRef.current.position.copy(pos);
      const lookTarget = pos.clone().add(tangent);
      planeRef.current.lookAt(lookTarget);
      // Subtle banking tilt while turning
      planeRef.current.rotateZ(THREE.MathUtils.clamp(-dx * 4.5, -0.55, 0.55));

      if (rawP >= 1) {
        triggerOnce(onDone);
      }
    } else if (paperPlaneStage === 'HOVERING' || paperPlaneStage === 'READY_FOR_NEXT') {
      const hoverX = curves.hoverPos.x + Math.sin(t * 1.1) * 0.14;
      const hoverY = curves.hoverPos.y + Math.sin(t * 2.1) * 0.09;
      const hoverZ = curves.hoverPos.z + Math.cos(t * 0.9) * 0.12;
      planeRef.current.position.set(hoverX, hoverY, hoverZ);
      planeRef.current.rotation.set(
        Math.sin(t * 1.6) * 0.06,
        -0.48 + Math.sin(t * 0.8) * 0.14,
        Math.sin(t * 1.3) * 0.12 + (hovered ? 0.12 : 0)
      );
    } else if (paperPlaneStage === 'LETTER_OPEN') {
      planeRef.current.position.lerp(curves.presentPos, 0.15);
      planeRef.current.rotation.set(0.08, -0.25, 0.05);
    } else {
      // FINAL_MESSAGE / DONE: hide gently above clouds
      planeRef.current.position.set(0, -999, 0);
    }

    // Update lightweight dotted flight trail
    if (trailRef.current) {
      trailTimerRef.current += dt;
      if (emitTrail && trailTimerRef.current > 0.085) {
        trailTimerRef.current = 0;
        const idx = (trailWriteRef.current % TRAIL_COUNT) * 3;
        trailPositions[idx] = planeRef.current.position.x;
        trailPositions[idx + 1] = planeRef.current.position.y;
        trailPositions[idx + 2] = planeRef.current.position.z;
        trailWriteRef.current += 1;
        trailGeo.attributes.position.needsUpdate = true;
      } else if (!emitTrail && trailTimerRef.current > 0.12) {
        trailTimerRef.current = 0;
        const idx = (trailWriteRef.current % TRAIL_COUNT) * 3;
        trailPositions[idx + 1] = -999;
        trailWriteRef.current += 1;
        trailGeo.attributes.position.needsUpdate = true;
      }
    }
  });

  if (!isActive || paperPlaneStage === 'FINAL_MESSAGE' || paperPlaneStage === 'DONE') {
    return null;
  }

  return (
    <group>
      {/* Dotted Sky Trail */}
      <points ref={trailRef} geometry={trailGeo} frustumCulled={false}>
        <pointsMaterial
          color="#FFF9EC"
          size={0.075}
          sizeAttenuation
          transparent
          opacity={0.72}
          depthWrite={false}
        />
      </points>

      {/* 3D Folded White Paper Airplane */}
      <group
        ref={planeRef}
        scale={planeScale}
        onPointerOver={(e) => {
          e.stopPropagation();
          if (paperPlaneStage === 'HOVERING') {
            setHovered(true);
            document.body.style.cursor = 'pointer';
          }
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
        <mesh geometry={planeGeo} material={paperMat} castShadow />
        {/* Generous invisible tap target for mobile */}
        <mesh>
          <sphereGeometry args={[0.52, 8, 6]} />
          <meshBasicMaterial transparent opacity={0} depthWrite={false} />
        </mesh>
      </group>
    </group>
  );
});

export default PaperPlane3D;
