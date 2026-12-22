import { memo, useEffect, useMemo, useRef } from 'react';
import { useFrame } from '@react-three/fiber';
import { RoundedBox, Text } from '@react-three/drei';
import * as THREE from 'three';
import { PHASES } from '../config/phases';
import {
  MUSEUM_CENTER,
  MUSEUM_PATH_RADIUS,
  SPECIAL_QUALITIES,
  getCircularCameraPose,
  museumCameraState,
  supportCameraOffset,
} from '../data/specialQualities';
import { useExperience } from '../context/ExperienceContext';
import { useReducedMotion } from '../hooks/useReducedMotion';
import { useViewport } from '../hooks/useViewport';
import SpecialDisplayObject from './SpecialDisplays';
import MuseumExteriorLights from './MuseumExteriorLights';
import { SculptedHeart3D } from './shared/RealisticModels';

function easeInOutCubic(p) {
  const c = THREE.MathUtils.clamp(p, 0, 1);
  return c < 0.5 ? 4 * c * c * c : 1 - Math.pow(-2 * c + 2, 3) / 2;
}

/**
 * Individual Exhibition along the circular museum path, facing inward.
 */
const CircularExhibition = memo(function CircularExhibition({
  quality,
  isActive,
  isVisited,
  isSceneActive,
}) {
  return (
    <group position={quality.position} rotation={[0, -quality.angle, 0]}>
      {/* Warm Wooden Museum Pedestal */}
      <mesh position={[0, -0.22, 0]}>
        <cylinderGeometry args={[0.7, 0.76, 0.44, 24]} />
        <meshStandardMaterial color="#8F5C38" roughness={0.68} />
      </mesh>
      {/* Ivory Marble Top */}
      <mesh position={[0, 0.04, 0]}>
        <cylinderGeometry args={[0.74, 0.72, 0.08, 24]} />
        <meshStandardMaterial color="#FFF8EC" roughness={0.48} />
      </mesh>
      {/* Subtle Golden Rim (illuminates when active) */}
      <mesh position={[0, 0.085, 0]} rotation={[Math.PI / 2, 0, 0]}>
        <torusGeometry args={[0.73, isActive ? 0.018 : 0.011, 8, 36]} />
        <meshStandardMaterial
          color="#D6B779"
          emissive="#D6B779"
          emissiveIntensity={isActive ? 1.0 : isVisited ? 0.4 : 0.15}
        />
      </mesh>

      {isActive && (
        <pointLight position={[0, 1.0, 0.45]} color="#FFE8B6" intensity={1.65} distance={4.5} decay={2} />
      )}

      {/* Unique Exhibition 3D Diorama */}
      <SpecialDisplayObject type={quality.visual} isActive={isActive} isSceneActive={isSceneActive} />

      {/* Wooden Museum Plaque */}
      <group position={[0, -0.24, 0.78]} rotation={[-0.35, 0, 0]}>
        <RoundedBox args={[0.96, 0.19, 0.03]} radius={0.01}>
          <meshStandardMaterial color="#5E3924" roughness={0.65} />
        </RoundedBox>
        <mesh position={[0, 0, 0.016]}>
          <boxGeometry args={[0.88, 0.14, 0.008]} />
          <meshStandardMaterial color="#FFF9EC" roughness={0.55} />
        </mesh>
        <Text
          position={[0, 0, 0.025]}
          fontSize={0.052}
          maxWidth={0.8}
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
 * 3D Circular Progress Indicator on a low, open central museum compass pedestal.
 * Displays five miniature 3D symbols around a golden circular track.
 */
const CircularMuseumProgress3D = memo(function CircularMuseumProgress3D({
  activeIndex,
  visitedIndices,
}) {
  const trackRadius = 0.44;
  return (
    <group position={[MUSEUM_CENTER[0], -0.65, MUSEUM_CENTER[2]]}>
      {/* Low Central Compass Pedestal */}
      <mesh position={[0, 0.18, 0]}>
        <cylinderGeometry args={[0.56, 0.62, 0.36, 28]} />
        <meshStandardMaterial color="#FFF8EC" roughness={0.52} />
      </mesh>
      {/* Miniature Circular Golden Track */}
      <mesh position={[0, 0.37, 0]} rotation={[Math.PI / 2, 0, 0]}>
        <torusGeometry args={[trackRadius, 0.012, 8, 40]} />
        <meshStandardMaterial color="#D6B779" metalness={0.65} roughness={0.3} />
      </mesh>

      {/* Five Miniature 3D Landmark Symbols Around the Circular Track */}
      {SPECIAL_QUALITIES.map((q, idx) => {
        const isCurrent = activeIndex === idx;
        const isDone = visitedIndices.includes(idx);
        const sx = Math.sin(q.angle) * trackRadius;
        const sz = -Math.cos(q.angle) * trackRadius;
        const symColor = isCurrent ? '#E7CC91' : isDone ? '#4F8F63' : '#C8BFA8';
        const emissive = isCurrent ? '#F5C85C' : isDone ? '#3B754E' : '#000000';
        const emissiveInt = isCurrent ? 0.95 : isDone ? 0.3 : 0;

        return (
          <group key={q.id} position={[sx, 0.41, sz]} rotation={[0, -q.angle, 0]}>
            {/* Small Circular Base Platform */}
            <mesh position={[0, -0.02, 0]}>
              <cylinderGeometry args={[0.07, 0.075, 0.025, 14]} />
              <meshStandardMaterial
                color={isCurrent ? '#D6B779' : isDone ? '#75B9A7' : '#DDD3BE'}
                emissive={emissive}
                emissiveIntensity={emissiveInt * 0.5}
              />
            </mesh>

            {/* 1. Crystal Heart */}
            {idx === 0 && <SculptedHeart3D position={[0, 0.05, 0]} scale={0.14} color={symColor} />}

            {/* 2. Miniature Cottage */}
            {idx === 1 && (
              <group position={[0, 0.025, 0]}>
                <mesh>
                  <boxGeometry args={[0.065, 0.045, 0.055]} />
                  <meshStandardMaterial color="#FFF3E0" emissive={emissive} emissiveIntensity={emissiveInt} />
                </mesh>
                <mesh position={[0, 0.038, 0]} rotation={[0, Math.PI / 4, 0]}>
                  <coneGeometry args={[0.055, 0.038, 4]} />
                  <meshStandardMaterial color={symColor} />
                </mesh>
              </group>
            )}

            {/* 3. Two Little Birds */}
            {idx === 2 && (
              <group position={[0, 0.025, 0]}>
                <mesh position={[-0.02, 0, 0]}>
                  <sphereGeometry args={[0.022, 8, 8]} />
                  <meshStandardMaterial color="#7EC8E3" emissive={emissive} emissiveIntensity={emissiveInt} />
                </mesh>
                <mesh position={[0.02, 0, 0]}>
                  <sphereGeometry args={[0.022, 8, 8]} />
                  <meshStandardMaterial color="#F4A6B8" emissive={emissive} emissiveIntensity={emissiveInt} />
                </mesh>
              </group>
            )}

            {/* 4. Cute Little Teddy */}
            {idx === 3 && (
              <group position={[0, 0.025, 0]}>
                <mesh>
                  <sphereGeometry args={[0.028, 8, 8]} />
                  <meshStandardMaterial color="#C88B57" emissive={emissive} emissiveIntensity={emissiveInt} />
                </mesh>
                <mesh position={[0, 0.035, 0]}>
                  <sphereGeometry args={[0.022, 8, 8]} />
                  <meshStandardMaterial color="#C88B57" emissive={emissive} emissiveIntensity={emissiveInt} />
                </mesh>
              </group>
            )}

            {/* 5. Miniature Lighthouse */}
            {idx === 4 && (
              <group position={[0, 0.04, 0]}>
                <mesh>
                  <cylinderGeometry args={[0.018, 0.028, 0.08, 10]} />
                  <meshStandardMaterial color="#FFF9EC" />
                </mesh>
                <mesh position={[0, 0.048, 0]}>
                  <sphereGeometry args={[0.018, 8, 8]} />
                  <meshStandardMaterial color="#F5C85C" emissive="#F5C85C" emissiveIntensity={isCurrent ? 1.5 : 0.35} />
                </mesh>
              </group>
            )}
          </group>
        );
      })}
    </group>
  );
});

/**
 * Phase 4 3D Scene: "THE MAGICAL FRIENDSHIP MUSEUM"
 * Closed exterior initially; entering reveals a spacious circular gallery with a continuous
 * circular walking pathway, 5 equally spaced exhibitions, and a 3D circular progress indicator.
 */
export default function SpecialUniverse() {
  const {
    currentPhase,
    selectedQualityIndex,
    museumStage,
    museumFromIndex,
    visitedQualityIndices,
    finishMuseumEnter,
    finishMuseumWalk,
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

  // Curved exterior entrance pathway geometry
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
    museumCameraState.isMoving =
      museumStage === 'ENTERING' || museumStage === 'WALKING' || museumStage === 'EXITING';
  }, [museumStage, selectedQualityIndex]);

  useFrame((_, delta) => {
    if (!isActive) return;
    const dt = Math.min(delta, 0.05);

    const extZ = isMobile ? -42.5 : -44.8;
    const extY = isMobile ? 1.48 : 1.55;
    const doorStopZ = -47.55;
    const thresholdZ = -52.4;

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
      const idx = selectedQualityIndex ?? 0;
      const q = SPECIAL_QUALITIES[idx];
      const pose = getCircularCameraPose(q.angle, isMobile);
      if (leftDoorRef.current) leftDoorRef.current.rotation.y = -1.55;
      if (rightDoorRef.current) rightDoorRef.current.rotation.y = 1.55;
      if (interiorRef.current) interiorRef.current.visible = true;
      museumCameraState.isMoving = false;
      if (idx === 4 && (supportCameraOffset.zoom !== 0 || supportCameraOffset.lookShiftX !== 0)) {
        const dirX = Math.sin(q.angle);
        const dirZ = -Math.cos(q.angle);
        const rightX = Math.cos(q.angle);
        const rightZ = Math.sin(q.angle);
        museumCameraState.camPos = [
          pose.camPos[0] + dirX * supportCameraOffset.zoom,
          pose.camPos[1] - supportCameraOffset.zoom * 0.18,
          pose.camPos[2] + dirZ * supportCameraOffset.zoom,
        ];
        museumCameraState.lookAt = [
          pose.lookAt[0] + rightX * supportCameraOffset.lookShiftX,
          pose.lookAt[1] + supportCameraOffset.lookShiftY,
          pose.lookAt[2] + rightZ * supportCameraOffset.lookShiftX,
        ];
      } else {
        museumCameraState.camPos = pose.camPos;
        museumCameraState.lookAt = pose.lookAt;
      }
      return;
    }

    if (prefersReducedMotion) {
      if (museumStage === 'ENTERING' && completedStageRef.current !== 'ENTERING') {
        completedStageRef.current = 'ENTERING';
        if (leftDoorRef.current) leftDoorRef.current.rotation.y = -1.55;
        if (rightDoorRef.current) rightDoorRef.current.rotation.y = 1.55;
        if (interiorRef.current) interiorRef.current.visible = true;
        museumCameraState.isMoving = false;
        finishMuseumEnter();
      } else if (museumStage === 'WALKING' && completedStageRef.current !== 'WALKING') {
        completedStageRef.current = 'WALKING';
        museumCameraState.isMoving = false;
        finishMuseumWalk();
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
      const targetIdx = selectedQualityIndex ?? 0;
      const targetTheta = SPECIAL_QUALITIES[targetIdx].angle;
      const entryTheta = targetTheta < 0 ? -Math.PI : Math.PI;
      const targetPose = getCircularCameraPose(targetTheta, isMobile);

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
      // 2. Doors swing smoothly outwards (1.35..2.15s)
      else if (st < 2.15) {
        const p = easeInOutCubic((st - 1.35) / 0.8);
        if (leftDoorRef.current) leftDoorRef.current.rotation.y = -1.55 * p;
        if (rightDoorRef.current) rightDoorRef.current.rotation.y = 1.55 * p;
        if (interiorRef.current) interiorRef.current.visible = p > 0.12;
        museumCameraState.camPos = [0, 0.88, doorStopZ];
        museumCameraState.lookAt = [0, 0.4, THREE.MathUtils.lerp(-49.5, -55.2, p)];
      }
      // 3. Walk through doorway onto circular path (2.15..3.25s)
      else if (st < 3.25) {
        const p = easeInOutCubic((st - 2.15) / 1.1);
        if (leftDoorRef.current) leftDoorRef.current.rotation.y = -1.55;
        if (rightDoorRef.current) rightDoorRef.current.rotation.y = 1.55;
        if (interiorRef.current) interiorRef.current.visible = true;
        museumCameraState.camPos = [
          0,
          0.88 + Math.sin(p * Math.PI * 3) * 0.014,
          THREE.MathUtils.lerp(doorStopZ, thresholdZ, p),
        ];
        museumCameraState.lookAt = [
          THREE.MathUtils.lerp(0, targetPose.lookAt[0], p * 0.45),
          THREE.MathUtils.lerp(0.4, 0.22, p),
          THREE.MathUtils.lerp(-55.2, targetPose.lookAt[2], p * 0.45),
        ];
      }
      // 4. Follow circular pathway to Exhibition (3.25..4.55s)
      else {
        const p = Math.min(1, (st - 3.25) / 1.3);
        const e = easeInOutCubic(p);
        const theta = THREE.MathUtils.lerp(entryTheta, targetTheta, e);
        const pose = getCircularCameraPose(theta, isMobile);
        museumCameraState.camPos = [
          pose.camPos[0],
          pose.camPos[1] + Math.sin(p * Math.PI * 3) * 0.014 * (1 - p),
          pose.camPos[2],
        ];
        museumCameraState.lookAt = pose.lookAt;

        if (p >= 1 && completedStageRef.current !== 'ENTERING') {
          completedStageRef.current = 'ENTERING';
          museumCameraState.isMoving = false;
          finishMuseumEnter();
        }
      }
    } else if (museumStage === 'WALKING') {
      const fromTheta = SPECIAL_QUALITIES[museumFromIndex]?.angle ?? 0;
      const toTheta = SPECIAL_QUALITIES[selectedQualityIndex ?? 0]?.angle ?? 0;
      const duration = Math.max(1.35, Math.abs(toTheta - fromTheta) * 1.4);
      const p = Math.min(1, st / duration);
      const e = easeInOutCubic(p);
      const theta = THREE.MathUtils.lerp(fromTheta, toTheta, e);
      const pose = getCircularCameraPose(theta, isMobile);

      museumCameraState.camPos = [
        pose.camPos[0],
        pose.camPos[1] + Math.sin(p * Math.PI * 4) * 0.015 * (1 - p),
        pose.camPos[2],
      ];
      museumCameraState.lookAt = pose.lookAt;

      if (p >= 1 && completedStageRef.current !== 'WALKING') {
        completedStageRef.current = 'WALKING';
        museumCameraState.isMoving = false;
        finishMuseumWalk();
      }
    } else if (museumStage === 'EXITING') {
      const fromTheta = SPECIAL_QUALITIES[museumFromIndex]?.angle ?? 0;
      const exitTheta = fromTheta < 0 ? -Math.PI : Math.PI;

      // 1. Walk back along circular path to threshold (0..1.15s)
      if (st < 1.15) {
        const p = easeInOutCubic(st / 1.15);
        const theta = THREE.MathUtils.lerp(fromTheta, exitTheta, p);
        const pose = getCircularCameraPose(theta, isMobile);
        if (interiorRef.current) interiorRef.current.visible = true;
        museumCameraState.camPos = pose.camPos;
        museumCameraState.lookAt = [
          THREE.MathUtils.lerp(pose.lookAt[0], 0, p),
          THREE.MathUtils.lerp(0.16, 0.45, p),
          THREE.MathUtils.lerp(pose.lookAt[2], -49.5, p),
        ];
      }
      // 2. Exit through open doorway (1.15..2.15s)
      else if (st < 2.15) {
        const p = easeInOutCubic((st - 1.15) / 1.0);
        if (interiorRef.current) interiorRef.current.visible = true;
        museumCameraState.camPos = [0, 0.88, THREE.MathUtils.lerp(thresholdZ, doorStopZ, p)];
        museumCameraState.lookAt = [0, 0.45, -49.5];
      }
      // 3. Close doors completely (2.15..2.95s)
      else if (st < 2.95) {
        const p = easeInOutCubic((st - 2.15) / 0.8);
        if (leftDoorRef.current) leftDoorRef.current.rotation.y = -1.55 * (1 - p);
        if (rightDoorRef.current) rightDoorRef.current.rotation.y = 1.55 * (1 - p);
        if (interiorRef.current) interiorRef.current.visible = p < 0.85;
        museumCameraState.camPos = [0, 0.88, doorStopZ];
        museumCameraState.lookAt = [0, 0.45, -49.5];
      }
      // 4. Glide back to exterior camera (2.95..3.85s)
      else {
        const p = Math.min(1, (st - 2.95) / 0.9);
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

  return (
    <group>
      {/* Meadow Grass Surroundings */}
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, -0.76, -54.0]}>
        <circleGeometry args={[14, 36]} />
        <meshStandardMaterial color="#83B96B" roughness={0.88} />
      </mesh>

      {/* Curved Exterior Pathway Leading to Museum Entrance */}
      <mesh geometry={entrancePathGeo} scale={[1, 0.06, 1]}>
        <meshStandardMaterial color="#E6D5B8" roughness={0.82} />
      </mesh>

      {/* ENCLOSED MUSEUM FRONT ENTRANCE (Illuminated Royal Facade, Signboard & Closed Doors) */}
      <group position={[0, -0.65, -49.5]}>
        {/* Left & Right Warm Ivory Exterior Walls + Deep Royal Green Windows */}
        {[-2.85, 2.85].map((px) => (
          <group key={px} position={[px, 1.1, 0]}>
            <RoundedBox args={[3.66, 2.2, 0.24]} radius={0.02}>
              <meshStandardMaterial color="#FFF4DF" roughness={0.68} />
            </RoundedBox>
            {/* Champagne Gold Window Frame */}
            <mesh position={[0, 0.06, 0.125]}>
              <boxGeometry args={[1.04, 1.12, 0.022]} />
              <meshStandardMaterial color="#D8B56D" metalness={0.55} roughness={0.32} />
            </mesh>
            {/* Deep Royal Green Recessed Window Panel */}
            <mesh position={[0, 0.06, 0.138]}>
              <boxGeometry args={[0.92, 0.98, 0.018]} />
              <meshStandardMaterial color="#294B3A" roughness={0.48} />
            </mesh>
            {/* Soft Cream Window Sill */}
            <mesh position={[0, -0.52, 0.145]}>
              <boxGeometry args={[1.12, 0.06, 0.06]} />
              <meshStandardMaterial color="#FFF9EF" roughness={0.55} />
            </mesh>
          </group>
        ))}

        {/* Decorative Classical Pilasters Flanking Entrance & Facade */}
        {[-4.5, -3.55, -2.15, -1.22, 1.22, 2.15, 3.55, 4.5].map((cx) => (
          <group key={cx} position={[cx, 1.1, 0.13]}>
            <mesh>
              <boxGeometry args={[0.16, 2.16, 0.07]} />
              <meshStandardMaterial color="#FFF9EF" roughness={0.6} />
            </mesh>
            <mesh position={[0, 1.06, 0.01]}>
              <boxGeometry args={[0.21, 0.07, 0.09]} />
              <meshStandardMaterial color="#D8B56D" metalness={0.6} roughness={0.3} />
            </mesh>
            <mesh position={[0, -1.06, 0.01]}>
              <boxGeometry args={[0.21, 0.07, 0.09]} />
              <meshStandardMaterial color="#D8B56D" metalness={0.6} roughness={0.3} />
            </mesh>
          </group>
        ))}

        {/* Upper Entrance Lintel & Continuous Roof Cornice */}
        <RoundedBox args={[2.24, 0.64, 0.24]} radius={0.02} position={[0, 1.88, 0]}>
          <meshStandardMaterial color="#FFF4DF" roughness={0.68} />
        </RoundedBox>
        <mesh position={[0, 2.24, 0.05]}>
          <boxGeometry args={[9.52, 0.14, 0.34]} />
          <meshStandardMaterial color="#FFF9EF" roughness={0.56} />
        </mesh>
        <mesh position={[0, 2.16, 0.16]}>
          <boxGeometry args={[9.54, 0.04, 0.12]} />
          <meshStandardMaterial color="#D8B56D" metalness={0.65} roughness={0.28} />
        </mesh>

        {/* Entrance Doorway Champagne Gold Frame & Marble Step */}
        <mesh position={[0, 1.6, 0.12]}>
          <boxGeometry args={[2.22, 0.08, 0.08]} />
          <meshStandardMaterial color="#D8B56D" metalness={0.62} roughness={0.3} />
        </mesh>
        <mesh position={[0, -0.02, 0.18]}>
          <boxGeometry args={[2.5, 0.08, 0.36]} />
          <meshStandardMaterial color="#FFF9EF" roughness={0.52} />
        </mesh>

        {/* Premium Aligned Museum Signboard Mounted on Roof Cornice */}
        <group position={[0, 2.58, 0.14]}>
          {/* Champagne Gold Mounting Brackets Connecting Signboard to Roof Cornice */}
          {[-1.18, 1.18].map((bx) => (
            <mesh key={bx} position={[bx, -0.25, -0.02]}>
              <boxGeometry args={[0.07, 0.14, 0.06]} />
              <meshStandardMaterial color="#D8B56D" metalness={0.7} roughness={0.28} />
            </mesh>
          ))}
          {/* Outer Champagne Gold Frame */}
          <RoundedBox args={[3.72, 0.5, 0.07]} radius={0.015}>
            <meshStandardMaterial color="#D8B56D" metalness={0.65} roughness={0.28} />
          </RoundedBox>
          {/* Deep Royal Green Inner Border */}
          <mesh position={[0, 0, 0.022]}>
            <boxGeometry args={[3.58, 0.41, 0.036]} />
            <meshStandardMaterial color="#294B3A" roughness={0.5} />
          </mesh>
          {/* Soft Cream Signboard Face */}
          <mesh position={[0, 0, 0.034]}>
            <boxGeometry args={[3.46, 0.33, 0.022]} />
            <meshStandardMaterial color="#FFF9EF" roughness={0.48} />
          </mesh>
          <Text
            position={[0, 0, 0.052]}
            fontSize={0.135}
            fontWeight={700}
            letterSpacing={0.025}
            maxWidth={3.3}
            textAlign="center"
            color="#294B3A"
            anchorX="center"
            anchorY="middle"
          >
            THE MAGICAL FRIENDSHIP MUSEUM
          </Text>
        </group>

        {/* Completely Closed Main Entrance Wooden & Royal Green Double Doors */}
        <group ref={leftDoorRef} position={[-1.02, 0.78, 0.02]}>
          <RoundedBox args={[1.02, 1.56, 0.07]} radius={0.015} position={[0.51, 0, 0]}>
            <meshStandardMaterial color="#294B3A" roughness={0.52} />
          </RoundedBox>
          <mesh position={[0.51, 0, 0.038]}>
            <boxGeometry args={[0.78, 1.28, 0.014]} />
            <meshStandardMaterial color="#D8B56D" metalness={0.6} roughness={0.32} />
          </mesh>
          <mesh position={[0.51, 0, 0.044]}>
            <boxGeometry args={[0.7, 1.2, 0.012]} />
            <meshStandardMaterial color="#294B3A" roughness={0.52} />
          </mesh>
          <mesh position={[0.88, 0, 0.058]}>
            <sphereGeometry args={[0.036, 8, 8]} />
            <meshStandardMaterial color="#D8B56D" metalness={0.85} roughness={0.22} />
          </mesh>
        </group>
        <group ref={rightDoorRef} position={[1.02, 0.78, 0.02]}>
          <RoundedBox args={[1.02, 1.56, 0.07]} radius={0.015} position={[-0.51, 0, 0]}>
            <meshStandardMaterial color="#294B3A" roughness={0.52} />
          </RoundedBox>
          <mesh position={[-0.51, 0, 0.038]}>
            <boxGeometry args={[0.78, 1.28, 0.014]} />
            <meshStandardMaterial color="#D8B56D" metalness={0.6} roughness={0.32} />
          </mesh>
          <mesh position={[-0.51, 0, 0.044]}>
            <boxGeometry args={[0.7, 1.2, 0.012]} />
            <meshStandardMaterial color="#294B3A" roughness={0.52} />
          </mesh>
          <mesh position={[-0.88, 0, 0.058]}>
            <sphereGeometry args={[0.036, 8, 8]} />
            <meshStandardMaterial color="#D8B56D" metalness={0.85} roughness={0.22} />
          </mesh>
        </group>

        {/* Coordinated Festive Exterior Serial Lights */}
        <MuseumExteriorLights isActive={isActive} reducedMotion={prefersReducedMotion} />
      </group>

      {/* CIRCULAR MUSEUM INTERIOR (Hidden when doors are closed) */}
      <group ref={interiorRef} visible={false}>
        {/* Circular Wooden Gallery Floor */}
        <mesh position={[MUSEUM_CENTER[0], -0.71, MUSEUM_CENTER[2]]}>
          <cylinderGeometry args={[5.75, 5.85, 0.12, 48]} />
          <meshStandardMaterial color="#A6744C" roughness={0.68} />
        </mesh>

        {/* Continuous Circular Stone Walking Pathway */}
        <mesh position={[MUSEUM_CENTER[0], -0.642, MUSEUM_CENTER[2]]} rotation={[-Math.PI / 2, 0, 0]}>
          <ringGeometry args={[MUSEUM_PATH_RADIUS - 0.72, MUSEUM_PATH_RADIUS + 0.72, 48]} />
          <meshStandardMaterial color="#EFE3CC" roughness={0.78} />
        </mesh>
        <mesh position={[MUSEUM_CENTER[0], -0.638, MUSEUM_CENTER[2]]} rotation={[Math.PI / 2, 0, 0]}>
          <torusGeometry args={[MUSEUM_PATH_RADIUS - 0.72, 0.02, 6, 48]} />
          <meshStandardMaterial color="#D6B779" metalness={0.5} roughness={0.35} />
        </mesh>
        <mesh position={[MUSEUM_CENTER[0], -0.638, MUSEUM_CENTER[2]]} rotation={[Math.PI / 2, 0, 0]}>
          <torusGeometry args={[MUSEUM_PATH_RADIUS + 0.72, 0.02, 6, 48]} />
          <meshStandardMaterial color="#D6B779" metalness={0.5} roughness={0.35} />
        </mesh>

        {/* Curved Circular Gallery Wall (leaving front entrance sector open) */}
        <mesh position={[MUSEUM_CENTER[0], 0.45, MUSEUM_CENTER[2]]}>
          <cylinderGeometry args={[5.7, 5.7, 2.3, 40, 1, true, 0.36, Math.PI * 2 - 0.72]} />
          <meshStandardMaterial color="#F6EAD5" roughness={0.78} side={THREE.BackSide} />
        </mesh>
        {/* Circular Gallery Roof */}
        <mesh position={[MUSEUM_CENTER[0], 1.65, MUSEUM_CENTER[2]]}>
          <cylinderGeometry args={[5.85, 5.85, 0.16, 40]} />
          <meshStandardMaterial color="#8F5C38" roughness={0.72} />
        </mesh>

        {/* 3D Circular Progress Indicator on Central Pedestal */}
        <CircularMuseumProgress3D
          activeIndex={selectedQualityIndex}
          visitedIndices={visitedQualityIndices}
        />

        {/* All Five Equally Spaced Exhibitions Around the Circular Path */}
        {SPECIAL_QUALITIES.map((quality, index) => (
          <CircularExhibition
            key={quality.id}
            quality={quality}
            isActive={selectedQualityIndex === index}
            isVisited={visitedQualityIndices.includes(index)}
            isSceneActive={isActive}
          />
        ))}

        {/* Warm Interior Gallery Lighting */}
        <pointLight position={[0, 1.35, MUSEUM_CENTER[2]]} color="#FFF4DC" intensity={1.7} distance={14} decay={2} />
      </group>

      {/* Warm Amber Exterior Entrance & Facade Illumination */}
      <pointLight position={[0, 3.0, -45.5]} color="#FFF5DF" intensity={1.5} distance={18} decay={2} />
      <pointLight position={[-1.8, 1.45, -48.1]} color="#FFD78A" intensity={1.25} distance={8} decay={2} />
      <pointLight position={[1.8, 1.45, -48.1]} color="#FFD78A" intensity={1.25} distance={8} decay={2} />
    </group>
  );
}
