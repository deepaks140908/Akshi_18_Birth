import { memo, useEffect, useMemo, useRef } from 'react';
import { useFrame, useThree } from '@react-three/fiber';
import * as THREE from 'three';
import { PHASES } from '../../config/phases';
import { THEME } from '../../config/theme';
import { useExperience } from '../../context/ExperienceContext';
import { useReducedMotion } from '../../hooks/useReducedMotion';
import { useViewport } from '../../hooks/useViewport';

const GROUND_Y = -0.82;
const WHEEL_RADIUS = 0.24;
const PETAL_TRAIL_COUNT = 16;
const PATH_DURATION = 22; // calm, natural riding speed

/**
 * Closed curved figure-8 / meandering meadow loop in normalized XZ space.
 */
function createMeadowBikeLoop() {
  return new THREE.CatmullRomCurve3(
    [
      new THREE.Vector3(-0.9, 0, 0.35),
      new THREE.Vector3(-0.35, 0, -0.55),
      new THREE.Vector3(0.45, 0, -0.75),
      new THREE.Vector3(0.95, 0, 0.1),
      new THREE.Vector3(0.35, 0, 0.7),
      new THREE.Vector3(-0.45, 0, 0.75),
    ],
    true,
    'catmullrom',
    0.5
  );
}

/**
 * Vintage Bicycle Wheel with rubber tire, rim, hub, and spokes.
 */
function BikeWheel({ radius = WHEEL_RADIUS, materials }) {
  return (
    <group>
      {/* Rubber Tire */}
      <mesh rotation={[0, Math.PI / 2, 0]} material={materials.tire}>
        <torusGeometry args={[radius, 0.032, 8, 22]} />
      </mesh>
      {/* Rim */}
      <mesh rotation={[0, Math.PI / 2, 0]} material={materials.metalGold}>
        <torusGeometry args={[radius - 0.028, 0.012, 6, 20]} />
      </mesh>
      {/* Hub */}
      <mesh rotation={[0, 0, Math.PI / 2]} material={materials.metalGold}>
        <cylinderGeometry args={[0.026, 0.026, 0.06, 8]} />
      </mesh>
      {/* Spokes */}
      {[0, 1, 2].map((i) => (
        <mesh
          key={i}
          rotation={[(i * Math.PI) / 3, 0, 0]}
          material={materials.spoke}
        >
          <cylinderGeometry args={[0.004, 0.004, (radius - 0.03) * 2, 4]} />
        </mesh>
      ))}
    </group>
  );
}

/**
 * Cute 3D Rabbit riding a vintage bicycle along a smooth curved meadow path.
 * - Wheels & pedals rotate in sync with actual ground distance traveled.
 * - Legs pedal naturally, paws hold handlebars, ears bounce gently, leans into turns.
 * - Subtle contextual reaction (wave / curious look / ear bounce) on section changes.
 * - Completely separate from MemoryRabbit3D and BenchBunny3D.
 */
const BicycleRabbit3D = memo(function BicycleRabbit3D() {
  const { currentPhase, isNavigatorOpen, isBookOpen } = useExperience();
  const { camera } = useThree();
  const prefersReducedMotion = useReducedMotion();
  const { isMobile, isSmallPhone } = useViewport();

  const rootRef = useRef(null);
  const leanRef = useRef(null);
  const frontWheelRef = useRef(null);
  const rearWheelRef = useRef(null);
  const crankRef = useRef(null);
  const leftPedalRef = useRef(null);
  const rightPedalRef = useRef(null);

  const headRef = useRef(null);
  const leftEarRef = useRef(null);
  const rightEarRef = useRef(null);
  const rightArmRef = useRef(null);
  const leftLegRef = useRef(null);
  const rightLegRef = useRef(null);
  const leftLidRef = useRef(null);
  const rightLidRef = useRef(null);

  const trailRef = useRef(null);
  const progressRef = useRef(0.12);
  const wheelAngleRef = useRef(0);
  const pedalAngleRef = useRef(0);
  const prevWorldPosRef = useRef(null);
  const anchorPosRef = useRef(new THREE.Vector3(0, GROUND_Y, 0));
  const prevTangentXRef = useRef(0);

  const reactionTimerRef = useRef(-1);
  const reactionKindRef = useRef(0);
  const prevPhaseRef = useRef(currentPhase);

  const trailPointsRef = useRef([]);
  const trailEmitTimerRef = useRef(0);

  // Omit during Opening (cake/mascot) and Memories (MemoryRabbit3D)
  const isActive =
    currentPhase !== PHASES.OPENING &&
    currentPhase !== PHASES.MEMORIES &&
    !isNavigatorOpen &&
    !isBookOpen;

  const bikeScale = isSmallPhone ? 0.68 : isMobile ? 0.76 : 0.88;
  const bikeLoop = useMemo(() => createMeadowBikeLoop(), []);

  // Trigger a gentle contextual reaction when entering a new section
  useEffect(() => {
    if (currentPhase !== prevPhaseRef.current) {
      prevPhaseRef.current = currentPhase;
      reactionTimerRef.current = 0;
      reactionKindRef.current = (reactionKindRef.current + 1) % 3; // 0: wave, 1: curious look, 2: happy ear bounce
    }
  }, [currentPhase]);

  const { materials, trailGeo, trailMat } = useMemo(() => {
    const mats = {
      furWhite: new THREE.MeshStandardMaterial({ color: '#FFFDF8', roughness: 0.78, metalness: 0.02 }),
      furCream: new THREE.MeshStandardMaterial({ color: '#FFF1DC', roughness: 0.76, metalness: 0.02 }),
      earInner: new THREE.MeshStandardMaterial({ color: '#F4D8CE', roughness: 0.72 }),
      nose: new THREE.MeshStandardMaterial({ color: '#ECA06A', roughness: 0.6 }),
      iris: new THREE.MeshStandardMaterial({ color: THEME.colors.deepForest, roughness: 0.25 }),
      pupil: new THREE.MeshStandardMaterial({ color: '#18241C', roughness: 0.15 }),
      catchlight: new THREE.MeshBasicMaterial({ color: '#FFFFFF' }),
      scarf: new THREE.MeshStandardMaterial({ color: THEME.colors.flowerYellow, roughness: 0.52 }),
      frameGreen: new THREE.MeshStandardMaterial({ color: THEME.colors.deepForest, roughness: 0.42, metalness: 0.25 }),
      leather: new THREE.MeshStandardMaterial({ color: '#7A5236', roughness: 0.65 }),
      metalGold: new THREE.MeshStandardMaterial({ color: THEME.colors.champagneGold, roughness: 0.35, metalness: 0.6 }),
      tire: new THREE.MeshStandardMaterial({ color: '#333834', roughness: 0.88 }),
      spoke: new THREE.MeshStandardMaterial({ color: '#E8DEC8', roughness: 0.4, metalness: 0.5 }),
      petal: new THREE.MeshStandardMaterial({ color: THEME.colors.softOrange, roughness: 0.6 }),
    };

    const positions = new Float32Array(PETAL_TRAIL_COUNT * 3);
    const alphas = new Float32Array(PETAL_TRAIL_COUNT);
    for (let i = 0; i < PETAL_TRAIL_COUNT; i += 1) {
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
        uColor: { value: new THREE.Color('#F5C85C') },
      },
      vertexShader: `
        attribute float aAlpha;
        varying float vAlpha;
        void main() {
          vAlpha = aAlpha;
          vec4 mvPosition = modelViewMatrix * vec4(position, 1.0);
          gl_PointSize = clamp(26.0 / -mvPosition.z, 3.0, 7.0);
          gl_Position = projectionMatrix * mvPosition;
        }
      `,
      fragmentShader: `
        uniform vec3 uColor;
        varying float vAlpha;
        void main() {
          vec2 c = gl_PointCoord - vec2(0.5);
          if (dot(c, c) > 0.25) discard;
          gl_FragColor = vec4(uColor, vAlpha * 0.72);
        }
      `,
    });

    return { materials: mats, trailGeo: tGeo, trailMat: tMat };
  }, []);

  useEffect(() => {
    return () => {
      Object.values(materials).forEach((m) => m.dispose());
      trailGeo.dispose();
      trailMat.dispose();
    };
  }, [materials, trailGeo, trailMat]);

  useFrame(({ clock }, delta) => {
    if (!isActive || !rootRef.current) return;

    const dt = Math.min(delta, 0.05);
    const t = clock.getElapsedTime();

    // Update contextual section-change reaction timer
    let isReacting = false;
    let speedMul = prefersReducedMotion ? 0.2 : 1.0;
    if (reactionTimerRef.current >= 0) {
      reactionTimerRef.current += dt;
      if (reactionTimerRef.current < 2.6) {
        isReacting = true;
        speedMul *= 0.62; // briefly slow down gently on section change
      } else {
        reactionTimerRef.current = -1;
      }
    }

    // Smoothly anchor the meadow riding loop in front of the active camera (never teleports)
    const forward = new THREE.Vector3(0, 0, -1).applyQuaternion(camera.quaternion);
    forward.y = 0;
    if (forward.lengthSq() < 0.001) forward.set(0, 0, -1);
    forward.normalize();

    const anchorDist = isMobile ? 5.8 : 6.4;
    const desiredAnchor = new THREE.Vector3(
      camera.position.x + forward.x * anchorDist,
      GROUND_Y,
      camera.position.z + forward.z * anchorDist
    );
    if (prevWorldPosRef.current === null) {
      anchorPosRef.current.copy(desiredAnchor);
    } else {
      anchorPosRef.current.lerp(desiredAnchor, 1 - Math.exp(-2.2 * dt));
    }

    // Advance along closed curved meadow loop
    progressRef.current = (progressRef.current + (dt * speedMul) / PATH_DURATION) % 1;
    const u = progressRef.current;

    const xSpan = isMobile ? 1.85 : 4.2;
    const zSpan = isMobile ? 2.1 : 2.6;

    const localPt = bikeLoop.getPointAt(u);
    const localNext = bikeLoop.getPointAt((u + 0.008) % 1);

    const worldPos = new THREE.Vector3(
      anchorPosRef.current.x + localPt.x * xSpan,
      GROUND_Y,
      anchorPosRef.current.z + localPt.z * zSpan
    );
    const worldNext = new THREE.Vector3(
      anchorPosRef.current.x + localNext.x * xSpan,
      GROUND_Y,
      anchorPosRef.current.z + localNext.z * zSpan
    );

    const distMoved = prevWorldPosRef.current
      ? worldPos.distanceTo(prevWorldPosRef.current)
      : 0;
    prevWorldPosRef.current = worldPos.clone();

    rootRef.current.position.copy(worldPos);
    rootRef.current.lookAt(worldNext);

    // Subtle turning lean
    const tangent = worldNext.clone().sub(worldPos).normalize();
    const turnDelta = tangent.x - prevTangentXRef.current;
    prevTangentXRef.current = tangent.x;
    if (leanRef.current && !prefersReducedMotion) {
      const targetLean = THREE.MathUtils.clamp(-turnDelta * 2.2, -0.18, 0.18);
      leanRef.current.rotation.z = THREE.MathUtils.lerp(leanRef.current.rotation.z, targetLean, 0.15);
    }

    // Synchronize wheels & pedals with actual ground distance traveled
    const wheelDelta = distMoved / (WHEEL_RADIUS * bikeScale);
    wheelAngleRef.current += wheelDelta;
    pedalAngleRef.current += wheelDelta * 1.15;

    if (frontWheelRef.current) frontWheelRef.current.rotation.x = wheelAngleRef.current;
    if (rearWheelRef.current) rearWheelRef.current.rotation.x = wheelAngleRef.current;
    if (crankRef.current) crankRef.current.rotation.x = pedalAngleRef.current;
    if (leftPedalRef.current) leftPedalRef.current.rotation.x = -pedalAngleRef.current;
    if (rightPedalRef.current) rightPedalRef.current.rotation.x = -pedalAngleRef.current;

    // Pedalling leg motion in sync with crank angle
    if (leftLegRef.current && rightLegRef.current) {
      leftLegRef.current.rotation.x = -0.55 + Math.sin(pedalAngleRef.current) * 0.36;
      rightLegRef.current.rotation.x = -0.55 - Math.sin(pedalAngleRef.current) * 0.36;
    }

    // Gentle ear bounce while riding (+ extra bounce on reaction 2)
    if (leftEarRef.current && rightEarRef.current && !prefersReducedMotion) {
      const extraBounce =
        isReacting && reactionKindRef.current === 2 ? Math.sin(t * 14) * 0.16 : 0;
      const bounce = Math.sin(pedalAngleRef.current * 2) * 0.08 + extraBounce;
      leftEarRef.current.rotation.z = 0.14 + bounce;
      rightEarRef.current.rotation.z = -0.14 - bounce;
    }

    // Contextual head look & natural blinking
    if (headRef.current && !prefersReducedMotion) {
      const lookY =
        isReacting && reactionKindRef.current === 1
          ? Math.sin(reactionTimerRef.current * 3.2) * 0.42
          : Math.sin(t * 0.9) * 0.1;
      headRef.current.rotation.y = THREE.MathUtils.lerp(headRef.current.rotation.y, lookY, 0.14);
    }

    const blink = t % 3.9;
    const lidY = blink > 3.72 && blink < 3.88 ? 1.0 : 0.05;
    if (leftLidRef.current && rightLidRef.current) {
      leftLidRef.current.scale.y = THREE.MathUtils.lerp(leftLidRef.current.scale.y, lidY, 0.4);
      rightLidRef.current.scale.y = THREE.MathUtils.lerp(rightLidRef.current.scale.y, lidY, 0.4);
    }

    // Right paw waves briefly on reaction 0, otherwise holds handlebar grip
    if (rightArmRef.current) {
      if (isReacting && reactionKindRef.current === 0 && !prefersReducedMotion) {
        rightArmRef.current.rotation.x = THREE.MathUtils.lerp(
          rightArmRef.current.rotation.x,
          -1.85,
          0.2
        );
        rightArmRef.current.rotation.z = Math.sin(t * 12) * 0.28 - 0.25;
      } else {
        rightArmRef.current.rotation.x = THREE.MathUtils.lerp(
          rightArmRef.current.rotation.x,
          -0.95,
          0.18
        );
        rightArmRef.current.rotation.z = THREE.MathUtils.lerp(
          rightArmRef.current.rotation.z,
          0,
          0.18
        );
      }
    }

    // Sparingly emit fading flower-petal trail particles behind the rear wheel
    if (trailRef.current) {
      trailEmitTimerRef.current += dt;
      if (trailEmitTimerRef.current >= 0.16) {
        trailEmitTimerRef.current = 0;
        const rearOffset = tangent.clone().multiplyScalar(-0.55 * bikeScale);
        const pt = worldPos.clone().add(rearOffset);
        pt.y = GROUND_Y + 0.06;

        const pts = trailPointsRef.current;
        pts.push(pt);
        if (pts.length > PETAL_TRAIL_COUNT) pts.shift();

        const posAttr = trailRef.current.geometry.attributes.position;
        const alphaAttr = trailRef.current.geometry.attributes.aAlpha;
        for (let i = 0; i < PETAL_TRAIL_COUNT; i += 1) {
          if (i < pts.length) {
            posAttr.setXYZ(i, pts[i].x, pts[i].y, pts[i].z);
            alphaAttr.setX(i, (i + 1) / pts.length);
          } else {
            posAttr.setXYZ(i, 0, -999, 0);
            alphaAttr.setX(i, 0);
          }
        }
        posAttr.needsUpdate = true;
        alphaAttr.needsUpdate = true;
      }
    }
  });

  if (!isActive) return null;

  return (
    <group>
      {/* Subtle Fading Flower-Particle Trail */}
      <points ref={trailRef} geometry={trailGeo} material={trailMat} frustumCulled={false} />

      {/* Ground-Aligned Vintage Bicycle + Sitting Rabbit (+Z forward) */}
      <group ref={rootRef} position={[0, GROUND_Y, -5]} scale={bikeScale}>
        <group ref={leanRef}>
          {/* Rear Wheel (bottom touches local Y = 0) */}
          <group ref={rearWheelRef} position={[0, WHEEL_RADIUS, -0.44]}>
            <BikeWheel materials={materials} />
          </group>

          {/* Front Wheel (bottom touches local Y = 0) */}
          <group ref={frontWheelRef} position={[0, WHEEL_RADIUS, 0.44]}>
            <BikeWheel materials={materials} />
          </group>

          {/* Vintage Bicycle Frame */}
          <group>
            {/* Seat Tube */}
            <mesh position={[0, 0.44, -0.14]} rotation={[-0.22, 0, 0]} material={materials.frameGreen}>
              <cylinderGeometry args={[0.02, 0.022, 0.46, 8]} />
            </mesh>
            {/* Down Tube */}
            <mesh position={[0, 0.4, 0.14]} rotation={[0.92, 0, 0]} material={materials.frameGreen}>
              <cylinderGeometry args={[0.02, 0.02, 0.52, 8]} />
            </mesh>
            {/* Top Tube */}
            <mesh position={[0, 0.56, 0.08]} rotation={[1.45, 0, 0]} material={materials.frameGreen}>
              <cylinderGeometry args={[0.018, 0.018, 0.48, 8]} />
            </mesh>
            {/* Rear Stays */}
            {[-0.04, 0.04].map((sx, idx) => (
              <mesh
                key={idx}
                position={[sx, 0.27, -0.26]}
                rotation={[1.38, 0, 0]}
                material={materials.frameGreen}
              >
                <cylinderGeometry args={[0.012, 0.012, 0.4, 6]} />
              </mesh>
            ))}
            {/* Front Fork */}
            {[-0.04, 0.04].map((fx, idx) => (
              <mesh
                key={idx}
                position={[fx, 0.42, 0.39]}
                rotation={[-0.2, 0, 0]}
                material={materials.frameGreen}
              >
                <cylinderGeometry args={[0.013, 0.013, 0.4, 6]} />
              </mesh>
            ))}
            {/* Leather Saddle */}
            <mesh position={[0, 0.67, -0.19]} scale={[1.15, 0.45, 1.55]} material={materials.leather}>
              <sphereGeometry args={[0.095, 10, 8]} />
            </mesh>
            {/* Handlebar Stem + Curved Grips */}
            <mesh position={[0, 0.68, 0.33]} rotation={[-0.2, 0, 0]} material={materials.metalGold}>
              <cylinderGeometry args={[0.016, 0.016, 0.22, 8]} />
            </mesh>
            <mesh position={[0, 0.77, 0.31]} rotation={[0, 0, Math.PI / 2]} material={materials.metalGold}>
              <cylinderGeometry args={[0.014, 0.014, 0.42, 8]} />
            </mesh>
            {[-0.2, 0.2].map((gx, idx) => (
              <mesh
                key={idx}
                position={[gx, 0.77, 0.29]}
                rotation={[0, 0, Math.PI / 2]}
                material={materials.leather}
              >
                <cylinderGeometry args={[0.02, 0.02, 0.09, 8]} />
              </mesh>
            ))}

            {/* Tiny Front Wicker Basket with Meadow Flower */}
            <group position={[0, 0.66, 0.43]}>
              <mesh material={materials.leather}>
                <boxGeometry args={[0.18, 0.12, 0.14]} />
              </mesh>
              <mesh position={[0, 0.09, 0]} material={materials.scarf}>
                <dodecahedronGeometry args={[0.055, 0]} />
              </mesh>
            </group>

            {/* Rotating Crankset & Pedals */}
            <group ref={crankRef} position={[0, 0.26, -0.06]}>
              <mesh rotation={[0, 0, Math.PI / 2]} material={materials.metalGold}>
                <cylinderGeometry args={[0.032, 0.032, 0.12, 8]} />
              </mesh>
              {/* Left Crank + Pedal */}
              <mesh position={[-0.08, 0.05, 0]} material={materials.metalGold}>
                <boxGeometry args={[0.018, 0.12, 0.018]} />
              </mesh>
              <mesh ref={leftPedalRef} position={[-0.12, 0.1, 0]} material={materials.leather}>
                <boxGeometry args={[0.07, 0.022, 0.045]} />
              </mesh>
              {/* Right Crank + Pedal */}
              <mesh position={[0.08, -0.05, 0]} material={materials.metalGold}>
                <boxGeometry args={[0.018, 0.12, 0.018]} />
              </mesh>
              <mesh ref={rightPedalRef} position={[0.12, -0.1, 0]} material={materials.leather}>
                <boxGeometry args={[0.07, 0.022, 0.045]} />
              </mesh>
            </group>
          </group>

          {/* Cute Rabbit Sitting on Bicycle Seat & Holding Handlebars */}
          <group position={[0, 0.68, -0.15]} rotation={[0.16, 0, 0]}>
            {/* Plush Torso */}
            <mesh position={[0, 0.24, 0.02]} scale={[0.96, 1.06, 0.92]} material={materials.furWhite}>
              <sphereGeometry args={[0.2, 16, 14]} />
            </mesh>
            <mesh position={[0, 0.23, 0.15]} scale={[0.7, 0.78, 0.4]} material={materials.furCream}>
              <sphereGeometry args={[0.15, 12, 10]} />
            </mesh>
            {/* Fluffy Tail */}
            <mesh position={[0, 0.1, -0.18]} material={materials.furWhite}>
              <sphereGeometry args={[0.08, 10, 8]} />
            </mesh>
            {/* Cheerful Flower-Yellow Scarf */}
            <mesh position={[0, 0.42, 0.03]} rotation={[Math.PI / 2, 0, 0]} material={materials.scarf}>
              <torusGeometry args={[0.145, 0.032, 8, 18]} />
            </mesh>

            {/* Expressive Head */}
            <group ref={headRef} position={[0, 0.59, 0.04]} rotation={[-0.14, 0, 0]}>
              <mesh scale={[1.04, 0.98, 0.98]} material={materials.furWhite}>
                <sphereGeometry args={[0.23, 18, 14]} />
              </mesh>
              <mesh position={[0, -0.05, 0.19]} scale={[1.15, 0.82, 0.62]} material={materials.furCream}>
                <sphereGeometry args={[0.088, 12, 10]} />
              </mesh>
              <mesh position={[0, -0.015, 0.25]} material={materials.nose}>
                <sphereGeometry args={[0.022, 8, 8]} />
              </mesh>

              {/* Shiny Eyes + Catchlights + Blinking Lids */}
              {[-0.088, 0.088].map((ex, idx) => (
                <group key={idx} position={[ex, 0.038, 0.19]}>
                  <mesh material={materials.iris}>
                    <sphereGeometry args={[0.045, 12, 10]} />
                  </mesh>
                  <mesh position={[0, 0, 0.015]} material={materials.pupil}>
                    <sphereGeometry args={[0.03, 10, 8]} />
                  </mesh>
                  <mesh position={[0.012, 0.014, 0.038]} material={materials.catchlight}>
                    <sphereGeometry args={[0.012, 6, 6]} />
                  </mesh>
                  <mesh
                    ref={idx === 0 ? leftLidRef : rightLidRef}
                    position={[0, 0.008, 0.014]}
                    scale={[1.08, 0.05, 1.08]}
                    material={materials.furWhite}
                  >
                    <sphereGeometry args={[0.048, 8, 8]} />
                  </mesh>
                </group>
              ))}

              {/* Long Bouncing Ears */}
              <group ref={leftEarRef} position={[-0.1, 0.2, 0]}>
                <mesh position={[0, 0.2, 0]} material={materials.furWhite}>
                  <capsuleGeometry args={[0.048, 0.27, 5, 8]} />
                </mesh>
                <mesh position={[0, 0.19, 0.03]} scale={[0.55, 0.78, 0.42]} material={materials.earInner}>
                  <capsuleGeometry args={[0.038, 0.21, 4, 6]} />
                </mesh>
              </group>
              <group ref={rightEarRef} position={[0.1, 0.2, 0]}>
                <mesh position={[0, 0.2, 0]} material={materials.furWhite}>
                  <capsuleGeometry args={[0.048, 0.27, 5, 8]} />
                </mesh>
                <mesh position={[0, 0.19, 0.03]} scale={[0.55, 0.78, 0.42]} material={materials.earInner}>
                  <capsuleGeometry args={[0.038, 0.21, 4, 6]} />
                </mesh>
              </group>
            </group>

            {/* Left & Right Arms Reaching Forward to Grips */}
            <group position={[-0.18, 0.34, 0.08]} rotation={[-0.95, 0, 0]}>
              <mesh position={[0, -0.14, 0.04]} material={materials.furWhite}>
                <capsuleGeometry args={[0.044, 0.22, 5, 8]} />
              </mesh>
              <mesh position={[0, -0.27, 0.06]} material={materials.furCream}>
                <sphereGeometry args={[0.05, 8, 8]} />
              </mesh>
            </group>
            <group ref={rightArmRef} position={[0.18, 0.34, 0.08]} rotation={[-0.95, 0, 0]}>
              <mesh position={[0, -0.14, 0.04]} material={materials.furWhite}>
                <capsuleGeometry args={[0.044, 0.22, 5, 8]} />
              </mesh>
              <mesh position={[0, -0.27, 0.06]} material={materials.furCream}>
                <sphereGeometry args={[0.05, 8, 8]} />
              </mesh>
            </group>

            {/* Pedalling Legs Reaching Down to Pedals */}
            <group ref={leftLegRef} position={[-0.1, 0.04, 0.04]} rotation={[-0.55, 0, 0]}>
              <mesh position={[0, -0.14, 0.02]} material={materials.furWhite}>
                <capsuleGeometry args={[0.052, 0.22, 5, 8]} />
              </mesh>
              <mesh position={[0, -0.26, 0.06]} scale={[1.05, 0.65, 1.3]} material={materials.furCream}>
                <sphereGeometry args={[0.058, 8, 8]} />
              </mesh>
            </group>
            <group ref={rightLegRef} position={[0.1, 0.04, 0.04]} rotation={[-0.55, 0, 0]}>
              <mesh position={[0, -0.14, 0.02]} material={materials.furWhite}>
                <capsuleGeometry args={[0.052, 0.22, 5, 8]} />
              </mesh>
              <mesh position={[0, -0.26, 0.06]} scale={[1.05, 0.65, 1.3]} material={materials.furCream}>
                <sphereGeometry args={[0.058, 8, 8]} />
              </mesh>
            </group>
          </group>
        </group>
      </group>
    </group>
  );
});

export default BicycleRabbit3D;
