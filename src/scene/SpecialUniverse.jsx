import { memo, useEffect, useMemo, useRef } from 'react';
import { useFrame } from '@react-three/fiber';
import { RoundedBox, Text } from '@react-three/drei';
import * as THREE from 'three';
import { PHASES } from '../config/phases';
import { SPECIAL_QUALITIES, museumCameraState } from '../data/specialQualities';
import { useExperience } from '../context/ExperienceContext';
import { useReducedMotion } from '../hooks/useReducedMotion';
import { useViewport } from '../hooks/useViewport';
import SpecialDisplayObject from './SpecialDisplays';

function easeInOutCubic(p) {
  const c = THREE.MathUtils.clamp(p, 0, 1);
  return c < 0.5 ? 4 * c * c * c : 1 - Math.pow(-2 * c + 2, 3) / 2;
}

/**
 * Single Centered Exhibition inside the Museum Hall.
 * Only the currently selected exhibition is rendered when inside.
 */
const SingleMuseumExhibit = memo(function SingleMuseumExhibit({
  quality,
  isSceneActive,
}) {
  if (!quality) return null;

  return (
    <group position={[0, -0.24, -53.8]}>
      {/* Warm Wooden Museum Pedestal */}
      <mesh position={[0, -0.22, 0]}>
        <cylinderGeometry args={[0.72, 0.78, 0.44, 24]} />
        <meshStandardMaterial color="#8F5C38" roughness={0.68} />
      </mesh>
      {/* Ivory Marble Top */}
      <mesh position={[0, 0.04, 0]}>
        <cylinderGeometry args={[0.76, 0.74, 0.08, 24]} />
        <meshStandardMaterial color="#FFF8EC" roughness={0.48} />
      </mesh>
      {/* Subtle Golden Rim */}
      <mesh position={[0, 0.085, 0]} rotation={[Math.PI / 2, 0, 0]}>
        <torusGeometry args={[0.75, 0.016, 8, 36]} />
        <meshStandardMaterial color="#D6B779" emissive="#D6B779" emissiveIntensity={0.65} />
      </mesh>

      <pointLight position={[0, 1.05, 0.45]} color="#FFE8B6" intensity={1.7} distance={4.5} decay={2} />

      {/* Unique Exhibition 3D Diorama */}
      <SpecialDisplayObject type={quality.visual} isActive isSceneActive={isSceneActive} />

      {/* Wooden Museum Plaque */}
      <group position={[0, -0.24, 0.8]} rotation={[-0.35, 0, 0]}>
        <RoundedBox args={[0.98, 0.19, 0.03]} radius={0.01}>
          <meshStandardMaterial color="#5E3924" roughness={0.65} />
        </RoundedBox>
        <mesh position={[0, 0, 0.016]}>
          <boxGeometry args={[0.9, 0.14, 0.008]} />
          <meshStandardMaterial color="#FFF9EC" roughness={0.55} />
        </mesh>
        <Text
          position={[0, 0, 0.025]}
          fontSize={0.054}
          maxWidth={0.82}
          textAlign="center"
          color="#18442C"
          anchorX="center"
          anchorY="middle"
        >
          {`${quality.letter} · ${quality.title}`}
        </Text>
      </group>
    </group>
  );
});

/**
 * Phase 4 3D Scene: "THE MAGICAL FRIENDSHIP MUSEUM"
 * Completely closed exterior initially; selecting an exhibition drives a smooth
 * first-person entrance through outward-opening double doors revealing ONLY
 * that single exhibition. Returning exits and closes the doors again.
 */
export default function SpecialUniverse() {
  const {
    currentPhase,
    selectedQualityIndex,
    museumStage,
    finishMuseumEnter,
    finishMuseumExit,
  } = useExperience();
  const prefersReducedMotion = useReducedMotion();
  const { isMobile } = useViewport();

  const isActive = currentPhase === PHASES.SPECIAL;

  const leftDoorRef = useRef(null);
  const rightDoorRef = useRef(null);
  const interiorRef = useRef(null);

  const stageTimeRef = useRef(0);
  const completedStageRef = useRef('');

  // Curved entrance pathway geometry
  const entrancePathGeo = useMemo(() => {
    const curve = new THREE.CatmullRomCurve3([
      new THREE.Vector3(-0.3, -0.73, -46.2),
      new THREE.Vector3(0.22, -0.73, -48.0),
      new THREE.Vector3(0.0, -0.73, -49.6),
    ]);
    return new THREE.TubeGeometry(curve, 24, 0.56, 6, false);
  }, []);

  useEffect(() => {
    return () => {
      entrancePathGeo.dispose();
    };
  }, [entrancePathGeo]);

  useEffect(() => {
    stageTimeRef.current = 0;
    completedStageRef.current = '';
    museumCameraState.isMoving = museumStage === 'ENTERING' || museumStage === 'EXITING';
  }, [museumStage]);

  useFrame((_, delta) => {
    if (!isActive) return;
    const dt = Math.min(delta, 0.05);

    const extZ = isMobile ? -43.5 : -44.8;
    const extY = isMobile ? 1.45 : 1.55;
    const doorStopZ = -47.55;
    const insideZ = isMobile ? -51.05 : -51.55;

    if (museumStage === 'EXTERIOR') {
      if (leftDoorRef.current) leftDoorRef.current.rotation.y = 0;
      if (rightDoorRef.current) rightDoorRef.current.rotation.y = 0;
      if (interiorRef.current) interiorRef.current.visible = false;
      museumCameraState.isMoving = false;
      museumCameraState.camPos = [0, extY, extZ];
      museumCameraState.lookAt = [0, 0.85, -49.5];
      return;
    }

    if (museumStage === 'INSIDE') {
      if (leftDoorRef.current) leftDoorRef.current.rotation.y = -1.55;
      if (rightDoorRef.current) rightDoorRef.current.rotation.y = 1.55;
      if (interiorRef.current) interiorRef.current.visible = true;
      museumCameraState.isMoving = false;
      museumCameraState.camPos = [0, 0.86, insideZ];
      museumCameraState.lookAt = [0, 0.16, -53.8];
      return;
    }

    // Reduced-motion immediate jump
    if (prefersReducedMotion) {
      if (museumStage === 'ENTERING' && completedStageRef.current !== 'ENTERING') {
        completedStageRef.current = 'ENTERING';
        if (leftDoorRef.current) leftDoorRef.current.rotation.y = -1.55;
        if (rightDoorRef.current) rightDoorRef.current.rotation.y = 1.55;
        if (interiorRef.current) interiorRef.current.visible = true;
        museumCameraState.isMoving = false;
        finishMuseumEnter();
      } else if (museumStage === 'EXITING' && completedStageRef.current !== 'EXITING') {
        completedStageRef.current = 'EXITING';
        if (leftDoorRef.current) leftDoorRef.current.rotation.y = 0;
        if (rightDoorRef.current) rightDoorRef.current.rotation.y = 0;
        if (interiorRef.current) interiorRef.current.visible = false;
        museumCameraState.isMoving = false;
        finishMuseumExit();
      }
      return;
    }

    stageTimeRef.current += dt;
    const st = stageTimeRef.current;
    museumCameraState.isMoving = true;

    if (museumStage === 'ENTERING') {
      // 1. Walk to closed doors (0..1.05s) + brief pause (1.05..1.35s)
      if (st < 1.35) {
        const p = easeInOutCubic(Math.min(1, st / 1.05));
        if (leftDoorRef.current) leftDoorRef.current.rotation.y = 0;
        if (rightDoorRef.current) rightDoorRef.current.rotation.y = 0;
        if (interiorRef.current) interiorRef.current.visible = false;
        museumCameraState.camPos = [
          0,
          THREE.MathUtils.lerp(extY, 0.88, p),
          THREE.MathUtils.lerp(extZ, doorStopZ, p),
        ];
        museumCameraState.lookAt = [0, THREE.MathUtils.lerp(0.85, 0.45, p), -49.5];
      }
      // 2. Doors swing smoothly outwards (1.35..2.25s), revealing interior
      else if (st < 2.25) {
        const p = easeInOutCubic((st - 1.35) / 0.9);
        if (leftDoorRef.current) leftDoorRef.current.rotation.y = -1.55 * p;
        if (rightDoorRef.current) rightDoorRef.current.rotation.y = 1.55 * p;
        if (interiorRef.current) interiorRef.current.visible = p > 0.12;
        museumCameraState.camPos = [0, 0.88, doorStopZ];
        museumCameraState.lookAt = [0, THREE.MathUtils.lerp(0.45, 0.25, p), THREE.MathUtils.lerp(-49.5, -53.8, p)];
      }
      // 3. First-person walk through open entrance to exhibition (2.25..3.95s)
      else {
        const p = Math.min(1, (st - 2.25) / 1.7);
        const e = easeInOutCubic(p);
        if (leftDoorRef.current) leftDoorRef.current.rotation.y = -1.55;
        if (rightDoorRef.current) rightDoorRef.current.rotation.y = 1.55;
        if (interiorRef.current) interiorRef.current.visible = true;

        const walkBob = Math.sin(p * Math.PI * 4) * 0.016 * (1 - p);
        museumCameraState.camPos = [
          0,
          0.88 + walkBob - e * 0.02,
          THREE.MathUtils.lerp(doorStopZ, insideZ, e),
        ];
        museumCameraState.lookAt = [0, THREE.MathUtils.lerp(0.25, 0.16, e), -53.8];

        if (p >= 1 && completedStageRef.current !== 'ENTERING') {
          completedStageRef.current = 'ENTERING';
          museumCameraState.isMoving = false;
          finishMuseumEnter();
        }
      }
    } else if (museumStage === 'EXITING') {
      // 1. Walk backwards out through entrance (0..1.45s)
      if (st < 1.45) {
        const p = easeInOutCubic(st / 1.45);
        if (leftDoorRef.current) leftDoorRef.current.rotation.y = -1.55;
        if (rightDoorRef.current) rightDoorRef.current.rotation.y = 1.55;
        if (interiorRef.current) interiorRef.current.visible = true;
        museumCameraState.camPos = [
          0,
          THREE.MathUtils.lerp(0.86, 0.88, p),
          THREE.MathUtils.lerp(insideZ, doorStopZ, p),
        ];
        museumCameraState.lookAt = [0, THREE.MathUtils.lerp(0.16, 0.45, p), THREE.MathUtils.lerp(-53.8, -49.5, p)];
      }
      // 2. Doors close completely & hide interior (1.45..2.25s)
      else if (st < 2.25) {
        const p = easeInOutCubic((st - 1.45) / 0.8);
        if (leftDoorRef.current) leftDoorRef.current.rotation.y = -1.55 * (1 - p);
        if (rightDoorRef.current) rightDoorRef.current.rotation.y = 1.55 * (1 - p);
        if (interiorRef.current) interiorRef.current.visible = p < 0.85;
        museumCameraState.camPos = [0, 0.88, doorStopZ];
        museumCameraState.lookAt = [0, 0.45, -49.5];
      }
      // 3. Glide back to original exterior position (2.25..3.15s)
      else {
        const p = Math.min(1, (st - 2.25) / 0.9);
        const e = easeInOutCubic(p);
        if (leftDoorRef.current) leftDoorRef.current.rotation.y = 0;
        if (rightDoorRef.current) rightDoorRef.current.rotation.y = 0;
        if (interiorRef.current) interiorRef.current.visible = false;
        museumCameraState.camPos = [
          0,
          THREE.MathUtils.lerp(0.88, extY, e),
          THREE.MathUtils.lerp(doorStopZ, extZ, e),
        ];
        museumCameraState.lookAt = [0, THREE.MathUtils.lerp(0.45, 0.85, e), -49.5];

        if (p >= 1 && completedStageRef.current !== 'EXITING') {
          completedStageRef.current = 'EXITING';
          museumCameraState.isMoving = false;
          finishMuseumExit();
        }
      }
    }
  });

  const activeQuality =
    selectedQualityIndex !== null ? SPECIAL_QUALITIES[selectedQualityIndex] : null;

  return (
    <group>
      {/* Meadow Grass Surroundings */}
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, -0.76, -52.5]}>
        <circleGeometry args={[12, 36]} />
        <meshStandardMaterial color="#83B96B" roughness={0.88} />
      </mesh>

      {/* Curved Pathway Leading to Museum Entrance */}
      <mesh geometry={entrancePathGeo} scale={[1, 0.06, 1]}>
        <meshStandardMaterial color="#E6D5B8" roughness={0.82} />
      </mesh>

      {/* Museum Warm Wooden Floor */}
      <mesh position={[0, -0.72, -53.1]}>
        <boxGeometry args={[7.4, 0.14, 7.2]} />
        <meshStandardMaterial color="#A6744C" roughness={0.68} />
      </mesh>

      {/* ENCLOSED MUSEUM BUILDING SHELL (Hides interior completely when doors are closed) */}
      <group position={[0, -0.65, -49.5]}>
        {/* Left & Right Front Facade Walls Flanking the 2.04-wide Doorway */}
        {[-2.36, 2.36].map((px) => (
          <group key={px} position={[px, 1.05, 0]}>
            <RoundedBox args={[2.68, 2.1, 0.24]} radius={0.02}>
              <meshStandardMaterial color="#FFF6E5" roughness={0.72} />
            </RoundedBox>
            {/* Opaque Frosted Arched Facade Window */}
            <mesh position={[0, 0.08, 0.125]}>
              <boxGeometry args={[0.72, 0.96, 0.02]} />
              <meshStandardMaterial color="#F3E5C8" roughness={0.45} />
            </mesh>
          </group>
        ))}

        {/* Top Front Lintel Above Doorway */}
        <RoundedBox args={[2.1, 0.54, 0.24]} radius={0.02} position={[0, 1.83, 0]}>
          <meshStandardMaterial color="#FFF6E5" roughness={0.72} />
        </RoundedBox>

        {/* Left, Right & Back Enclosed Museum Walls */}
        <mesh position={[-3.6, 1.05, -3.6]}>
          <boxGeometry args={[0.24, 2.1, 7.2]} />
          <meshStandardMaterial color="#F6EAD5" roughness={0.76} />
        </mesh>
        <mesh position={[3.6, 1.05, -3.6]}>
          <boxGeometry args={[0.24, 2.1, 7.2]} />
          <meshStandardMaterial color="#F6EAD5" roughness={0.76} />
        </mesh>
        <mesh position={[0, 1.05, -7.1]}>
          <boxGeometry args={[7.4, 2.1, 0.24]} />
          <meshStandardMaterial color="#F6EAD5" roughness={0.76} />
        </mesh>

        {/* Museum Roof */}
        <mesh position={[0, 2.18, -3.55]}>
          <boxGeometry args={[7.6, 0.18, 7.4]} />
          <meshStandardMaterial color="#8F5C38" roughness={0.72} />
        </mesh>

        {/* Clear 3D Museum Nameboard Above Entrance */}
        <group position={[0, 2.52, 0.12]}>
          <mesh position={[0, 0.21, 0]}>
            <boxGeometry args={[3.16, 0.05, 0.07]} />
            <meshStandardMaterial color="#5E3924" roughness={0.62} />
          </mesh>
          <mesh position={[0, -0.21, 0]}>
            <boxGeometry args={[3.16, 0.05, 0.07]} />
            <meshStandardMaterial color="#5E3924" roughness={0.62} />
          </mesh>
          <mesh position={[-1.555, 0, 0]}>
            <boxGeometry args={[0.05, 0.47, 0.07]} />
            <meshStandardMaterial color="#5E3924" roughness={0.62} />
          </mesh>
          <mesh position={[1.555, 0, 0]}>
            <boxGeometry args={[0.05, 0.47, 0.07]} />
            <meshStandardMaterial color="#5E3924" roughness={0.62} />
          </mesh>
          <mesh position={[0, 0, 0]}>
            <boxGeometry args={[3.06, 0.37, 0.03]} />
            <meshStandardMaterial color="#FFF9EC" roughness={0.54} />
          </mesh>
          <Text
            position={[0, 0, 0.03]}
            fontSize={0.145}
            fontWeight={700}
            letterSpacing={0.03}
            maxWidth={5.5}
            textAlign="center"
            color="#18442C"
            anchorX="center"
            anchorY="middle"
          >
            THE MAGICAL FRIENDSHIP MUSEUM
          </Text>
        </group>

        {/* Completely Closed Main Entrance Wooden Double Doors (Swing Outwards on Entry) */}
        <group ref={leftDoorRef} position={[-1.02, 0.78, 0.02]}>
          <RoundedBox args={[1.02, 1.56, 0.07]} radius={0.015} position={[0.51, 0, 0]}>
            <meshStandardMaterial color="#7C5234" roughness={0.65} />
          </RoundedBox>
          <mesh position={[0.88, 0, 0.05]}>
            <sphereGeometry args={[0.034, 8, 8]} />
            <meshStandardMaterial color="#D6B779" metalness={0.8} roughness={0.25} />
          </mesh>
        </group>
        <group ref={rightDoorRef} position={[1.02, 0.78, 0.02]}>
          <RoundedBox args={[1.02, 1.56, 0.07]} radius={0.015} position={[-0.51, 0, 0]}>
            <meshStandardMaterial color="#7C5234" roughness={0.65} />
          </RoundedBox>
          <mesh position={[-0.88, 0, 0.05]}>
            <sphereGeometry args={[0.034, 8, 8]} />
            <meshStandardMaterial color="#D6B779" metalness={0.8} roughness={0.25} />
          </mesh>
        </group>
      </group>

      {/* INTERIOR (Hidden completely when doors are closed; reveals ONLY selected exhibit) */}
      <group ref={interiorRef} visible={false}>
        <SingleMuseumExhibit quality={activeQuality} isSceneActive={isActive} />
        <pointLight position={[0, 1.2, -52.2]} color="#FFF4DC" intensity={1.45} distance={10} decay={2} />
      </group>

      {/* Warm Exterior Meadow Sunlight */}
      <pointLight position={[0, 3.0, -45.5]} color="#FFF5DF" intensity={1.5} distance={18} decay={2} />
    </group>
  );
}
