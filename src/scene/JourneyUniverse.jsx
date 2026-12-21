import { memo, useEffect, useMemo, useRef } from 'react';
import { useFrame } from '@react-three/fiber';
import { RoundedBox, Text } from '@react-three/drei';
import * as THREE from 'three';
import { PHASES } from '../config/phases';
import {
  getJourneyRailwayCurve,
  getStartingStationU,
  getStationCurveUs,
  journeyTrainState,
} from '../data/journey';
import { useExperience } from '../context/ExperienceContext';
import { useReducedMotion } from '../hooks/useReducedMotion';

const RAIL_HALF_GAUGE = 0.165;
const RAIL_RADIUS = 0.016;
const SLEEPER_TOP_OFFSET = 0.025;
const RAIL_TOP_OFFSET = SLEEPER_TOP_OFFSET + RAIL_RADIUS * 2; // 0.057 above curve centerline

const WHEEL_RADIUS_MAIN = 0.1;
const WHEEL_RADIUS_PILOT = 0.075;
const WHEEL_RADIUS_COACH = 0.08;

const UP_AXIS = new THREE.Vector3(0, 1, 0);

/**
 * Three-stage C1-continuous motion profile:
 * - Departure (0..0.25): smooth quadratic acceleration from 0
 * - Journey (0.25..0.75): constant cruise speed along arc-length curve
 * - Arrival (0.75..1.0): smooth quadratic deceleration to 0
 */
function smoothThreeStageProgress(p) {
  const r = 0.25;
  if (p <= 0) return 0;
  if (p >= 1) return 1;
  if (p < r) {
    return (p * p) / (2 * r * (1 - r));
  }
  if (p <= 1 - r) {
    return r / (2 * (1 - r)) + (p - r) / (1 - r);
  }
  const rem = 1 - p;
  return 1 - (rem * rem) / (2 * r * (1 - r));
}

/**
 * Reusable wooden railway sign at each station.
 */
const RailwaySign = memo(function RailwaySign({ position, rotationY = 0, number, title, active }) {
  return (
    <group position={position} rotation={[0, rotationY, 0]}>
      <mesh position={[0, 0.24, 0]}>
        <cylinderGeometry args={[0.025, 0.028, 0.48, 8]} />
        <meshStandardMaterial color="#7C5234" roughness={0.78} />
      </mesh>
      <RoundedBox args={[0.88, 0.26, 0.04]} radius={0.02} position={[0, 0.44, 0]}>
        <meshStandardMaterial
          color={active ? '#FFF5E1' : '#EEDCC0'}
          roughness={0.65}
          emissive={active ? '#E7CC91' : '#000000'}
          emissiveIntensity={active ? 0.15 : 0}
        />
      </RoundedBox>
      <Text
        position={[0, 0.45, 0.025]}
        fontSize={0.068}
        maxWidth={0.8}
        textAlign="center"
        color="#49352F"
        anchorX="center"
        anchorY="middle"
      >
        {`${number} · ${title}`}
      </Text>
    </group>
  );
});

/**
 * Single flanged railway wheel so the rail sits cleanly under the tread
 * and remains outside the inner wheel flange.
 */
const FlangedWheel = memo(function FlangedWheel({ wheelRef, position, radius, sideSign }) {
  return (
    <group ref={wheelRef} position={position}>
      {/* Main wheel tread resting on rail top */}
      <mesh rotation={[0, 0, Math.PI / 2]}>
        <cylinderGeometry args={[radius, radius, 0.032, 16]} />
        <meshStandardMaterial color="#3A2820" roughness={0.48} metalness={0.38} />
      </mesh>
      {/* Inner wheel flange (inside rail gauge) */}
      <mesh position={[-sideSign * 0.02, 0, 0]} rotation={[0, 0, Math.PI / 2]}>
        <cylinderGeometry args={[radius + 0.012, radius + 0.012, 0.008, 16]} />
        <meshStandardMaterial color="#271C17" roughness={0.42} metalness={0.5} />
      </mesh>
      {/* Brass hub cap */}
      <mesh position={[sideSign * 0.017, 0, 0]} rotation={[0, 0, Math.PI / 2]}>
        <cylinderGeometry args={[radius * 0.34, radius * 0.34, 0.006, 10]} />
        <meshStandardMaterial color="#D6B779" metalness={0.75} roughness={0.28} />
      </mesh>
    </group>
  );
});

/**
 * Detailed Miniature Wooden Steam Train with locomotive, brass trim,
 * 10 flanged rotating wheels, chimney steam puffs, and a cozy passenger coach.
 * Origin y = 0 corresponds strictly to the rail top surface.
 */
const WoodenSteamTrain = memo(function WoodenSteamTrain({
  isActive,
  journeyStationIndex,
  journeyTargetIndex,
  isTrainTravelling,
  onArrive,
}) {
  const prefersReducedMotion = useReducedMotion();

  const locoRef = useRef(null);
  const coachRef = useRef(null);
  const wheelRefs = useRef([]);
  const steamRefs = useRef([]);

  const curve = useMemo(() => getJourneyRailwayCurve(), []);
  const curveLength = useMemo(() => curve.getLength(), [curve]);
  const startStationU = useMemo(() => getStartingStationU(), []);
  const stationUs = useMemo(() => getStationCurveUs(), []);

  const tRef = useRef(startStationU);
  const startTRef = useRef(startStationU);
  const goalTRef = useRef(startStationU);
  const travelProgressRef = useRef(1);
  const wheelAngleRef = useRef(0);
  const wasTravellingRef = useRef(false);

  // Reusable math objects (zero allocations inside useFrame)
  const posVec = useMemo(() => new THREE.Vector3(), []);
  const tanVec = useMemo(() => new THREE.Vector3(), []);
  const rightVec = useMemo(() => new THREE.Vector3(), []);
  const upVec = useMemo(() => new THREE.Vector3(), []);
  const rotMat = useMemo(() => new THREE.Matrix4(), []);
  const targetQuat = useMemo(() => new THREE.Quaternion(), []);
  const coachPosVec = useMemo(() => new THREE.Vector3(), []);

  // Sync train start/goal when a new station (-1..6) is requested
  useEffect(() => {
    if (isTrainTravelling && !wasTravellingRef.current) {
      startTRef.current = tRef.current;
      goalTRef.current =
        journeyTargetIndex < 0 ? startStationU : (stationUs[journeyTargetIndex] ?? startStationU);
      travelProgressRef.current = 0;
      wasTravellingRef.current = true;
      journeyTrainState.isTravelling = true;
    } else if (!isTrainTravelling) {
      wasTravellingRef.current = false;
      journeyTrainState.isTravelling = false;
    }
  }, [isTrainTravelling, journeyTargetIndex, startStationU, stationUs]);

  // Reset cleanly to Starting Station (-1) when entering Phase 3
  useEffect(() => {
    if (!isActive) return;
    if (!isTrainTravelling && journeyStationIndex === -1 && travelProgressRef.current >= 1) {
      tRef.current = startStationU;
      startTRef.current = startStationU;
      goalTRef.current = startStationU;
    }
  }, [isActive, isTrainTravelling, journeyStationIndex, startStationU]);

  useFrame(({ clock }, delta) => {
    if (!isActive || !locoRef.current) return;

    const dt = Math.min(delta, 0.05);
    const elapsed = clock.getElapsedTime();

    if (isTrainTravelling && travelProgressRef.current < 1) {
      const spanDist = Math.abs(goalTRef.current - startTRef.current) * curveLength;
      // Constant cruise speed ~2.45 units/sec with smooth departure/arrival ramps
      const duration = prefersReducedMotion ? 0.08 : Math.max(1.65, spanDist / 2.2);
      travelProgressRef.current = Math.min(1, travelProgressRef.current + dt / duration);

      const eased = smoothThreeStageProgress(travelProgressRef.current);
      const prevT = tRef.current;
      tRef.current = THREE.MathUtils.lerp(startTRef.current, goalTRef.current, eased);

      const deltaDist = (tRef.current - prevT) * curveLength;
      wheelAngleRef.current += deltaDist / WHEEL_RADIUS_MAIN;

      if (travelProgressRef.current >= 1) {
        tRef.current = goalTRef.current;
        wasTravellingRef.current = false;
        journeyTrainState.isTravelling = false;
        onArrive(journeyTargetIndex);
      }
    }

    const currentT = THREE.MathUtils.clamp(tRef.current, 0.005, 1);
    curve.getPointAt(currentT, posVec);
    curve.getTangentAt(currentT, tanVec).normalize();

    // Place train origin strictly on rail top surface (y = posVec.y + RAIL_TOP_OFFSET)
    locoRef.current.position.set(posVec.x, posVec.y + RAIL_TOP_OFFSET, posVec.z);

    // Build orthonormal basis with consistent UP_AXIS and smooth quaternion slerp
    rightVec.crossVectors(UP_AXIS, tanVec).normalize();
    upVec.crossVectors(tanVec, rightVec).normalize();
    rotMat.makeBasis(rightVec, upVec, tanVec);
    targetQuat.setFromRotationMatrix(rotMat);
    const rotSmooth = prefersReducedMotion || !isTrainTravelling ? 1 : 1 - Math.exp(-12 * dt);
    locoRef.current.quaternion.slerp(targetQuat, rotSmooth);

    // Update shared CameraRig tracking state
    journeyTrainState.t = currentT;
    journeyTrainState.worldPos.copy(locoRef.current.position);
    journeyTrainState.tangent.copy(tanVec);

    // Position coupled passenger coach behind locomotive along the exact arc-length curve
    if (coachRef.current) {
      const coachOffsetU = Math.max(0.001, currentT - 0.88 / curveLength);
      curve.getPointAt(coachOffsetU, coachPosVec);
      curve.getTangentAt(coachOffsetU, tanVec).normalize();

      coachRef.current.position.set(
        coachPosVec.x,
        coachPosVec.y + RAIL_TOP_OFFSET,
        coachPosVec.z
      );
      rightVec.crossVectors(UP_AXIS, tanVec).normalize();
      upVec.crossVectors(tanVec, rightVec).normalize();
      rotMat.makeBasis(rightVec, upVec, tanVec);
      targetQuat.setFromRotationMatrix(rotMat);
      coachRef.current.quaternion.slerp(targetQuat, rotSmooth);
    }

    // Spin wheels proportionally to actual distance travelled
    wheelRefs.current.forEach((w, idx) => {
      if (!w) return;
      const ratio =
        idx < 2
          ? WHEEL_RADIUS_MAIN / WHEEL_RADIUS_PILOT
          : idx >= 6
            ? WHEEL_RADIUS_MAIN / WHEEL_RADIUS_COACH
            : 1;
      w.rotation.x = wheelAngleRef.current * ratio;
    });

    // Independent gentle chimney steam puffs
    steamRefs.current.forEach((puff, idx) => {
      if (!puff) return;
      if (prefersReducedMotion) {
        puff.visible = false;
        return;
      }
      puff.visible = true;
      const speed = isTrainTravelling ? 1.45 : 0.6;
      const cycle = (elapsed * speed + idx * 0.18) % 1;
      puff.position.set(
        Math.sin(elapsed * 2 + idx) * 0.025,
        0.66 + cycle * 0.52,
        0.24 - cycle * (isTrainTravelling ? 0.42 : 0.12)
      );
      puff.scale.setScalar(0.45 + cycle * 1.1);
      if (puff.material) {
        puff.material.opacity = (1 - cycle) * (isTrainTravelling ? 0.72 : 0.42);
      }
    });
  });

  return (
    <group>
      {/* Wooden Steam Locomotive (y = 0 is rail top surface) */}
      <group ref={locoRef}>
        {/* Chassis Frame (bottom at y = 0.135, clear above wheels) */}
        <RoundedBox args={[0.38, 0.07, 0.76]} radius={0.02} position={[0, 0.17, 0]}>
          <meshStandardMaterial color="#4A2F20" roughness={0.68} />
        </RoundedBox>
        {/* Brass Cowcatcher */}
        <mesh position={[0, 0.14, 0.42]} rotation={[0.45, 0, 0]}>
          <coneGeometry args={[0.15, 0.15, 4]} />
          <meshStandardMaterial color="#D6B779" metalness={0.7} roughness={0.3} />
        </mesh>
        {/* Warm Mahogany Cylindrical Boiler */}
        <mesh position={[0, 0.34, 0.11]} rotation={[Math.PI / 2, 0, 0]}>
          <cylinderGeometry args={[0.145, 0.145, 0.44, 16]} />
          <meshStandardMaterial color="#8F4E32" roughness={0.52} />
        </mesh>
        {/* Brass Boiler Bands */}
        {[-0.02, 0.12, 0.26].map((z, i) => (
          <mesh key={i} position={[0, 0.34, z]} rotation={[Math.PI / 2, 0, 0]}>
            <torusGeometry args={[0.148, 0.01, 6, 20]} />
            <meshStandardMaterial color="#E7CC91" metalness={0.78} roughness={0.26} />
          </mesh>
        ))}
        {/* Smokebox Front & Glowing Headlamp */}
        <mesh position={[0, 0.34, 0.34]} rotation={[Math.PI / 2, 0, 0]}>
          <cylinderGeometry args={[0.14, 0.14, 0.04, 16]} />
          <meshStandardMaterial color="#2C2421" roughness={0.45} metalness={0.4} />
        </mesh>
        <mesh position={[0, 0.4, 0.37]}>
          <sphereGeometry args={[0.04, 10, 10]} />
          <meshStandardMaterial
            color="#FFF5D6"
            emissive="#F5C85C"
            emissiveIntensity={1.6}
            toneMapped={false}
          />
        </mesh>
        {/* Tall Funnel Chimney */}
        <mesh position={[0, 0.53, 0.24]}>
          <cylinderGeometry args={[0.055, 0.04, 0.19, 12]} />
          <meshStandardMaterial color="#2B2320" roughness={0.5} />
        </mesh>
        <mesh position={[0, 0.62, 0.24]} rotation={[Math.PI / 2, 0, 0]}>
          <torusGeometry args={[0.055, 0.012, 6, 14]} />
          <meshStandardMaterial color="#E7CC91" metalness={0.8} roughness={0.25} />
        </mesh>
        {/* Wooden Cab + Windows + Roof */}
        <RoundedBox args={[0.36, 0.28, 0.28]} radius={0.02} position={[0, 0.35, -0.2]}>
          <meshStandardMaterial color="#A8653E" roughness={0.58} />
        </RoundedBox>
        {[-0.182, 0.182].map((x, i) => (
          <mesh key={i} position={[x, 0.39, -0.2]}>
            <boxGeometry args={[0.01, 0.11, 0.14]} />
            <meshStandardMaterial color="#FFF3D2" emissive="#F5C85C" emissiveIntensity={0.65} />
          </mesh>
        ))}
        <RoundedBox args={[0.42, 0.04, 0.34]} radius={0.015} position={[0, 0.51, -0.2]}>
          <meshStandardMaterial color="#5E3924" roughness={0.65} />
        </RoundedBox>

        {/* 6 Flanged Locomotive Wheels Touching Rail Top (y = 0) */}
        {[
          [-RAIL_HALF_GAUGE, WHEEL_RADIUS_PILOT, 0.24, WHEEL_RADIUS_PILOT, -1],
          [RAIL_HALF_GAUGE, WHEEL_RADIUS_PILOT, 0.24, WHEEL_RADIUS_PILOT, 1],
          [-RAIL_HALF_GAUGE, WHEEL_RADIUS_MAIN, 0.0, WHEEL_RADIUS_MAIN, -1],
          [RAIL_HALF_GAUGE, WHEEL_RADIUS_MAIN, 0.0, WHEEL_RADIUS_MAIN, 1],
          [-RAIL_HALF_GAUGE, WHEEL_RADIUS_MAIN, -0.24, WHEEL_RADIUS_MAIN, -1],
          [RAIL_HALF_GAUGE, WHEEL_RADIUS_MAIN, -0.24, WHEEL_RADIUS_MAIN, 1],
        ].map(([wx, wy, wz, wr, sideSign], idx) => (
          <FlangedWheel
            key={idx}
            wheelRef={(el) => {
              wheelRefs.current[idx] = el;
            }}
            position={[wx, wy, wz]}
            radius={wr}
            sideSign={sideSign}
          />
        ))}

        {/* Moving Chimney Steam Puffs */}
        {[0, 1, 2, 3, 4, 5].map((idx) => (
          <mesh
            key={idx}
            ref={(el) => {
              steamRefs.current[idx] = el;
            }}
            position={[0, 0.68, 0.24]}
          >
            <sphereGeometry args={[0.055, 8, 8]} />
            <meshBasicMaterial color="#FFFDF8" transparent opacity={0.55} />
          </mesh>
        ))}
      </group>

      {/* Coupled Cozy Wooden Passenger Coach */}
      <group ref={coachRef}>
        <RoundedBox args={[0.35, 0.06, 0.62]} radius={0.02} position={[0, 0.145, 0]}>
          <meshStandardMaterial color="#4A2F20" roughness={0.68} />
        </RoundedBox>
        <RoundedBox args={[0.34, 0.24, 0.56]} radius={0.025} position={[0, 0.295, 0]}>
          <meshStandardMaterial color="#C88755" roughness={0.58} />
        </RoundedBox>
        <RoundedBox args={[0.39, 0.045, 0.62]} radius={0.02} position={[0, 0.435, 0]}>
          <meshStandardMaterial color="#6C412A" roughness={0.65} />
        </RoundedBox>
        {[-0.16, 0, 0.16].map((z, i) => (
          <group key={i}>
            <mesh position={[-0.172, 0.315, z]}>
              <boxGeometry args={[0.01, 0.09, 0.09]} />
              <meshStandardMaterial color="#FFF3D2" emissive="#F5C85C" emissiveIntensity={0.55} />
            </mesh>
            <mesh position={[0.172, 0.315, z]}>
              <boxGeometry args={[0.01, 0.09, 0.09]} />
              <meshStandardMaterial color="#FFF3D2" emissive="#F5C85C" emissiveIntensity={0.55} />
            </mesh>
          </group>
        ))}
        {/* 4 Flanged Coach Wheels Touching Rail Top (y = 0) */}
        {[
          [-RAIL_HALF_GAUGE, WHEEL_RADIUS_COACH, 0.18, -1],
          [RAIL_HALF_GAUGE, WHEEL_RADIUS_COACH, 0.18, 1],
          [-RAIL_HALF_GAUGE, WHEEL_RADIUS_COACH, -0.18, -1],
          [RAIL_HALF_GAUGE, WHEEL_RADIUS_COACH, -0.18, 1],
        ].map(([wx, wy, wz, sideSign], idx) => (
          <FlangedWheel
            key={idx}
            wheelRef={(el) => {
              wheelRefs.current[6 + idx] = el;
            }}
            position={[wx, wy, wz]}
            radius={WHEEL_RADIUS_COACH}
            sideSign={sideSign}
          />
        ))}
      </group>
    </group>
  );
});

/**
 * Phase 3 3D Scene: "Our Friendship Journey" — Continuous Miniature Railway Adventure.
 */
export default function JourneyUniverse() {
  const {
    currentPhase,
    selectedMilestoneIndex,
    journeyStationIndex,
    journeyTargetIndex,
    isTrainTravelling,
    selectMilestone,
    completeTrainArrival,
  } = useExperience();
  const prefersReducedMotion = useReducedMotion();

  const isActive = currentPhase === PHASES.JOURNEY;

  const flowerArchRefs = useRef([]);
  const butterflyRefs = useRef([]);
  const companionArmRef = useRef(null);
  const sleepersMeshRef = useRef(null);
  const treesTrunkRef = useRef(null);
  const treesCanopyRef = useRef(null);
  const meadowFlowersRef = useRef(null);

  const curve = useMemo(() => getJourneyRailwayCurve(), []);
  const stationUs = useMemo(() => getStationCurveUs(), []);

  // Compute exact track tangent angles at Station 2 (flower tunnel) and Station 3 (bridge)
  const { tunnelRotY, bridgeRotY } = useMemo(() => {
    const t2 = curve.getTangentAt(stationUs[1]);
    const t3 = curve.getTangentAt(stationUs[2]);
    return {
      tunnelRotY: Math.atan2(t2.x, t2.z),
      bridgeRotY: Math.atan2(t3.x, t3.z),
    };
  }, [curve, stationUs]);

  // Build railway ballast bed (strictly below sleepers) and twin parallel metallic rails
  const { ballastGeo, leftRailGeo, rightRailGeo, sleeperTransforms } = useMemo(() => {
    const samples = 130;
    const ballastPts = [];
    const leftPts = [];
    const rightPts = [];
    const sleepers = [];

    for (let i = 0; i <= samples; i += 1) {
      const u = i / samples;
      const pt = curve.getPointAt(u);
      const tan = curve.getTangentAt(u).normalize();
      const side = new THREE.Vector3().crossVectors(UP_AXIS, tan).normalize();

      // Ballast sits strictly beneath the sleepers (center at pt.y - 0.035, radius 0.04)
      ballastPts.push(new THREE.Vector3(pt.x, pt.y - 0.035, pt.z));

      // Rails sit cleanly on top of the sleepers (center at pt.y + SLEEPER_TOP_OFFSET + RAIL_RADIUS)
      const railY = pt.y + SLEEPER_TOP_OFFSET + RAIL_RADIUS;
      leftPts.push(
        new THREE.Vector3(pt.x - side.x * RAIL_HALF_GAUGE, railY, pt.z - side.z * RAIL_HALF_GAUGE)
      );
      rightPts.push(
        new THREE.Vector3(pt.x + side.x * RAIL_HALF_GAUGE, railY, pt.z + side.z * RAIL_HALF_GAUGE)
      );

      sleepers.push({
        pos: new THREE.Vector3(pt.x, pt.y + SLEEPER_TOP_OFFSET * 0.5, pt.z),
        tan: tan.clone(),
      });
    }

    const ballastCurve = new THREE.CatmullRomCurve3(ballastPts);
    const leftCurve = new THREE.CatmullRomCurve3(leftPts);
    const rightCurve = new THREE.CatmullRomCurve3(rightPts);

    return {
      ballastGeo: new THREE.TubeGeometry(ballastCurve, 130, 0.04, 6, false),
      leftRailGeo: new THREE.TubeGeometry(leftCurve, 130, RAIL_RADIUS, 8, false),
      rightRailGeo: new THREE.TubeGeometry(rightCurve, 130, RAIL_RADIUS, 8, false),
      sleeperTransforms: sleepers,
    };
  }, [curve]);

  // Populate InstancedMesh for sleepers, meadow trees, and trackside flowers
  useEffect(() => {
    const dummy = new THREE.Object3D();

    if (sleepersMeshRef.current) {
      sleeperTransforms.forEach((s, idx) => {
        dummy.position.copy(s.pos);
        dummy.lookAt(s.pos.clone().add(s.tan));
        dummy.scale.set(1, 1, 1);
        dummy.updateMatrix();
        sleepersMeshRef.current.setMatrixAt(idx, dummy.matrix);
      });
      sleepersMeshRef.current.instanceMatrix.needsUpdate = true;
    }

    const treeCoords = [
      [-6.8, -0.65, -20.5, 1.05],
      [-5.9, -0.62, -24.0, 0.92],
      [-4.2, -0.58, -28.0, 1.1],
      [5.4, -0.56, -26.4, 1.0],
      [6.4, -0.54, -30.5, 1.15],
      [5.9, -0.52, -35.0, 0.95],
      [-5.6, -0.55, -35.2, 1.08],
      [-5.4, -0.54, -40.8, 1.12],
      [4.4, -0.52, -41.5, 1.0],
      [3.8, -0.5, -45.2, 1.15],
      [-3.9, -0.5, -45.0, 1.05],
    ];
    if (treesTrunkRef.current && treesCanopyRef.current) {
      treeCoords.forEach(([x, y, z, s], idx) => {
        dummy.position.set(x, y + 0.55 * s, z);
        dummy.rotation.set(0, idx * 0.7, 0);
        dummy.scale.set(s, s, s);
        dummy.updateMatrix();
        treesTrunkRef.current.setMatrixAt(idx, dummy.matrix);

        dummy.position.set(x, y + 1.32 * s, z);
        dummy.scale.set(s, s * 1.1, s);
        dummy.updateMatrix();
        treesCanopyRef.current.setMatrixAt(idx, dummy.matrix);
      });
      treesTrunkRef.current.instanceMatrix.needsUpdate = true;
      treesCanopyRef.current.instanceMatrix.needsUpdate = true;
    }

    if (meadowFlowersRef.current) {
      const palette = [
        new THREE.Color('#F5C85C'),
        new THREE.Color('#F4A6B8'),
        new THREE.Color('#FFF5E1'),
        new THREE.Color('#EFA58F'),
      ];
      let fIdx = 0;
      for (let i = 2; i < 126 && fIdx < 60; i += 2) {
        const u = i / 130;
        const pt = curve.getPointAt(u);
        const tan = curve.getTangentAt(u).normalize();
        const side = new THREE.Vector3().crossVectors(UP_AXIS, tan).normalize();
        const sign = fIdx % 2 === 0 ? 1 : -1;
        const dist = 0.52 + (fIdx % 3) * 0.16;
        dummy.position.set(
          pt.x + side.x * sign * dist,
          pt.y + 0.04,
          pt.z + side.z * sign * dist
        );
        dummy.rotation.set(0, fIdx * 0.5, 0);
        const sc = 0.8 + (fIdx % 3) * 0.25;
        dummy.scale.set(sc, sc, sc);
        dummy.updateMatrix();
        meadowFlowersRef.current.setMatrixAt(fIdx, dummy.matrix);
        meadowFlowersRef.current.setColorAt(fIdx, palette[fIdx % palette.length]);
        fIdx += 1;
      }
      meadowFlowersRef.current.instanceMatrix.needsUpdate = true;
      if (meadowFlowersRef.current.instanceColor) {
        meadowFlowersRef.current.instanceColor.needsUpdate = true;
      }
    }
  }, [curve, sleeperTransforms]);

  useEffect(() => {
    return () => {
      ballastGeo.dispose();
      leftRailGeo.dispose();
      rightRailGeo.dispose();
    };
  }, [ballastGeo, leftRailGeo, rightRailGeo]);

  // Animate Station 2 flower tunnel bloom, butterflies, and Station 4 companion wave
  useFrame(({ clock }, delta) => {
    if (!isActive || prefersReducedMotion) return;
    const t = clock.getElapsedTime();
    const dt = Math.min(delta, 0.05);

    const nearStation2 = Math.abs(journeyTrainState.t - stationUs[1]) < 0.09;
    flowerArchRefs.current.forEach((f, idx) => {
      if (!f) return;
      const targetS = nearStation2 ? 1.28 : 0.92;
      f.scale.setScalar(THREE.MathUtils.lerp(f.scale.x, targetS, 1 - Math.exp(-4 * dt)));
      f.rotation.z = Math.sin(t * 2 + idx) * 0.06;
    });

    butterflyRefs.current.forEach((bf, idx) => {
      if (!bf) return;
      const phase = t * 2.5 + idx * 2.1;
      bf.position.x = Math.cos(phase) * (0.45 + idx * 0.15);
      bf.position.y = 0.72 + Math.sin(phase * 1.6) * 0.14;
      bf.position.z = Math.sin(phase) * 0.45;
      bf.rotation.y = -phase;
    });

    if (companionArmRef.current) {
      const atStation4 = !isTrainTravelling && journeyStationIndex === 3;
      const targetRot = atStation4 ? -2.1 + Math.sin(t * 7.5) * 0.38 : -0.3;
      companionArmRef.current.rotation.z = THREE.MathUtils.lerp(
        companionArmRef.current.rotation.z,
        targetRot,
        1 - Math.exp(-7 * dt)
      );
    }
  });

  const activeIdx = selectedMilestoneIndex !== null ? selectedMilestoneIndex : journeyStationIndex;

  return (
    <group>
      {/* Rolling Green Meadow Hills */}
      {[
        [-8.0, -1.6, -24.0, 5.2, 1.4, 5.2, '#83B96B'],
        [7.5, -1.5, -28.0, 5.0, 1.5, 5.0, '#78AD60'],
        [-6.8, -1.5, -34.5, 5.4, 1.45, 5.4, '#83B96B'],
        [6.6, -1.5, -39.0, 5.2, 1.4, 5.2, '#78AD60'],
        [0.0, -1.7, -48.5, 8.5, 1.8, 6.0, '#83B96B'],
      ].map(([x, y, z, sx, sy, sz, color], idx) => (
        <mesh key={idx} position={[x, y, z]} scale={[sx, sy, sz]}>
          <sphereGeometry args={[1, 18, 12]} />
          <meshStandardMaterial color={color} roughness={0.88} />
        </mesh>
      ))}

      {/* Railway Track Ballast (below sleepers), Wooden Sleepers & Parallel Steel Rails */}
      <mesh geometry={ballastGeo}>
        <meshStandardMaterial color="#B5A492" roughness={0.9} />
      </mesh>
      <instancedMesh ref={sleepersMeshRef} args={[null, null, sleeperTransforms.length]}>
        <boxGeometry args={[0.44, SLEEPER_TOP_OFFSET, 0.075]} />
        <meshStandardMaterial color="#7C5234" roughness={0.82} />
      </instancedMesh>
      <mesh geometry={leftRailGeo}>
        <meshStandardMaterial color="#C8C2B8" metalness={0.78} roughness={0.28} />
      </mesh>
      <mesh geometry={rightRailGeo}>
        <meshStandardMaterial color="#C8C2B8" metalness={0.78} roughness={0.28} />
      </mesh>

      {/* Instanced Meadow Trees & Trackside Wildflowers */}
      <instancedMesh ref={treesTrunkRef} args={[null, null, 11]}>
        <cylinderGeometry args={[0.1, 0.14, 1.1, 8]} />
        <meshStandardMaterial color="#7A5236" roughness={0.85} />
      </instancedMesh>
      <instancedMesh ref={treesCanopyRef} args={[null, null, 11]}>
        <sphereGeometry args={[0.62, 12, 10]} />
        <meshStandardMaterial color="#679D53" roughness={0.82} />
      </instancedMesh>
      <instancedMesh ref={meadowFlowersRef} args={[null, null, 60]}>
        <sphereGeometry args={[0.055, 7, 7]} />
        <meshStandardMaterial roughness={0.65} />
      </instancedMesh>

      {/* STARTING STATION: OUR FRIENDSHIP JOURNEY */}
      <group
        position={[-5.95, -0.6, -19.2]}
        onClick={(e) => {
          e.stopPropagation();
          selectMilestone(-1);
        }}
      >
        {/* Wooden Railway Platform */}
        <RoundedBox args={[1.4, 0.12, 2.35]} radius={0.025} position={[0, 0.06, 0]}>
          <meshStandardMaterial color="#A6744C" roughness={0.74} />
        </RoundedBox>
        {/* Platform Edge Safety Trim */}
        <mesh position={[0.68, 0.122, 0]}>
          <boxGeometry args={[0.04, 0.01, 2.3]} />
          <meshStandardMaterial color="#E7CC91" roughness={0.5} />
        </mesh>

        {/* Station Shelter Structure & Pitched Roof */}
        <group position={[-0.18, 0.12, -0.1]}>
          {/* Back Timber Wall */}
          <RoundedBox args={[0.08, 0.72, 1.35]} radius={0.015} position={[-0.36, 0.36, 0]}>
            <meshStandardMaterial color="#7C5234" roughness={0.78} />
          </RoundedBox>
          {/* 4 Corner Posts */}
          {[
            [-0.34, 0.38, -0.62],
            [-0.34, 0.38, 0.62],
            [0.34, 0.38, -0.62],
            [0.34, 0.38, 0.62],
          ].map((pos, idx) => (
            <mesh key={idx} position={pos}>
              <cylinderGeometry args={[0.032, 0.035, 0.76, 8]} />
              <meshStandardMaterial color="#5E3924" roughness={0.76} />
            </mesh>
          ))}
          {/* Sloped Roof Slabs (peak at y = 1.04) */}
          <RoundedBox
            args={[0.56, 0.055, 1.56]}
            radius={0.015}
            position={[-0.22, 0.88, 0]}
            rotation={[0, 0, 0.42]}
          >
            <meshStandardMaterial color="#8F4E32" roughness={0.7} />
          </RoundedBox>
          <RoundedBox
            args={[0.56, 0.055, 1.56]}
            radius={0.015}
            position={[0.22, 0.88, 0]}
            rotation={[0, 0, -0.42]}
          >
            <meshStandardMaterial color="#8F4E32" roughness={0.7} />
          </RoundedBox>
          {/* Roof Ridge Beam */}
          <mesh position={[0, 1.0, 0]}>
            <boxGeometry args={[0.09, 0.06, 1.58]} />
            <meshStandardMaterial color="#5E3924" roughness={0.75} />
          </mesh>

          {/* Elevated Station Nameboard Mounted Securely ABOVE THE ROOF */}
          <group position={[0.06, 1.48, 0.35]} rotation={[0, 0.34, 0]}>
            {/* Two Iron Mounting Brackets Connecting Bottom Frame to Roof (never crossing board) */}
            {[-0.78, 0.78].map((bx) => (
              <mesh key={bx} position={[bx, -0.34, 0]}>
                <boxGeometry args={[0.045, 0.26, 0.045]} />
                <meshStandardMaterial color="#2C2421" metalness={0.55} roughness={0.4} />
              </mesh>
            ))}

            {/* 4-Piece Wooden Outer Frame (no brown geometry behind the sign face) */}
            <mesh position={[0, 0.205, 0]}>
              <boxGeometry args={[2.46, 0.05, 0.065]} />
              <meshStandardMaterial color="#5E3924" roughness={0.62} />
            </mesh>
            <mesh position={[0, -0.205, 0]}>
              <boxGeometry args={[2.46, 0.05, 0.065]} />
              <meshStandardMaterial color="#5E3924" roughness={0.62} />
            </mesh>
            <mesh position={[-1.205, 0, 0]}>
              <boxGeometry args={[0.05, 0.46, 0.065]} />
              <meshStandardMaterial color="#5E3924" roughness={0.62} />
            </mesh>
            <mesh position={[1.205, 0, 0]}>
              <boxGeometry args={[0.05, 0.46, 0.065]} />
              <meshStandardMaterial color="#5E3924" roughness={0.62} />
            </mesh>

            {/* Single Uninterrupted Light-Coloured Sign Surface */}
            <mesh position={[0, 0, 0]}>
              <boxGeometry args={[2.36, 0.36, 0.028]} />
              <meshStandardMaterial color="#FFF9EC" roughness={0.55} />
            </mesh>

            {/* Single-Line Bold Dark Forest-Green Text In Front of Sign Surface */}
            <Text
              position={[0, 0, 0.032]}
              fontSize={0.135}
              fontWeight={700}
              letterSpacing={0.025}
              maxWidth={4.5}
              textAlign="center"
              color="#14422C"
              anchorX="center"
              anchorY="middle"
            >
              OUR FRIENDSHIP JOURNEY
            </Text>
          </group>

          {/* Classic Railway Clock Under Front Fascia */}
          <group position={[0.16, 0.72, 0.68]} rotation={[0, 0.34, 0]}>
            <mesh rotation={[Math.PI / 2, 0, 0]}>
              <cylinderGeometry args={[0.13, 0.13, 0.04, 18]} />
              <meshStandardMaterial color="#D6B779" metalness={0.75} roughness={0.28} />
            </mesh>
            <mesh position={[0, 0, 0.022]}>
              <circleGeometry args={[0.11, 18]} />
              <meshBasicMaterial color="#FFFDF8" />
            </mesh>
            <mesh position={[0, 0.03, 0.026]}>
              <boxGeometry args={[0.012, 0.06, 0.005]} />
              <meshBasicMaterial color="#2B2320" />
            </mesh>
            <mesh position={[0.028, 0, 0.026]} rotation={[0, 0, Math.PI / 2]}>
              <boxGeometry args={[0.01, 0.055, 0.005]} />
              <meshBasicMaterial color="#2B2320" />
            </mesh>
          </group>

          {/* Platform Wooden Bench Inside Shelter */}
          <group position={[-0.08, 0.18, -0.08]}>
            <RoundedBox args={[0.26, 0.04, 0.72]} radius={0.01}>
              <meshStandardMaterial color="#8F5C38" roughness={0.72} />
            </RoundedBox>
            {[-0.28, 0.28].map((bz) => (
              <mesh key={bz} position={[0, -0.09, bz]}>
                <boxGeometry args={[0.22, 0.18, 0.04]} />
                <meshStandardMaterial color="#5E3C25" roughness={0.78} />
              </mesh>
            ))}
          </group>
        </group>

        {/* Separate Departure Board on Dedicated Post ("JOURNEY STARTS HERE") */}
        <group position={[0.48, 0.12, 0.85]} rotation={[0, 0.34, 0]}>
          <mesh position={[0, 0.24, 0]}>
            <cylinderGeometry args={[0.024, 0.028, 0.48, 8]} />
            <meshStandardMaterial color="#5E3924" roughness={0.76} />
          </mesh>
          <RoundedBox args={[0.88, 0.26, 0.04]} radius={0.015} position={[0, 0.46, 0]}>
            <meshStandardMaterial color="#6C412A" roughness={0.68} />
          </RoundedBox>
          <mesh position={[0, 0.46, 0.018]}>
            <boxGeometry args={[0.8, 0.19, 0.014]} />
            <meshStandardMaterial color="#FFF4DF" roughness={0.55} />
          </mesh>
          <Text
            position={[0, 0.46, 0.03]}
            fontSize={0.056}
            letterSpacing={0.02}
            maxWidth={0.74}
            textAlign="center"
            color="#49352F"
            anchorX="center"
            anchorY="middle"
          >
            JOURNEY STARTS HERE
          </Text>
        </group>

        {/* Two Warm Station Lamps */}
        {[
          [0.52, 0.12, -0.92],
          [0.52, 0.12, 0.42],
        ].map((pos, idx) => (
          <group key={idx} position={pos}>
            <mesh position={[0, 0.28, 0]}>
              <cylinderGeometry args={[0.02, 0.028, 0.56, 8]} />
              <meshStandardMaterial color="#2C2421" metalness={0.5} roughness={0.45} />
            </mesh>
            <mesh position={[0, 0.58, 0]}>
              <sphereGeometry args={[0.055, 10, 10]} />
              <meshStandardMaterial
                color="#FFF5D6"
                emissive="#F5C85C"
                emissiveIntensity={1.5}
                toneMapped={false}
              />
            </mesh>
          </group>
        ))}

        {/* Neatly Arranged Flower Pots */}
        {[
          [-0.45, 0.12, 0.85, '#E87A88'],
          [-0.22, 0.12, 0.96, '#F5C85C'],
          [0.45, 0.12, -0.58, '#F4A6B8'],
        ].map(([fx, fy, fz, fc], idx) => (
          <group key={idx} position={[fx, fy, fz]}>
            <mesh position={[0, 0.05, 0]}>
              <cylinderGeometry args={[0.06, 0.045, 0.1, 10]} />
              <meshStandardMaterial color="#C87863" roughness={0.7} />
            </mesh>
            <mesh position={[0, 0.12, 0]}>
              <sphereGeometry args={[0.055, 8, 8]} />
              <meshStandardMaterial color={fc} roughness={0.6} />
            </mesh>
          </group>
        ))}
      </group>

      {/* STATION 1: FIRST BENCH */}
      <group
        position={[-4.65, -0.58, -21.5]}
        onClick={(e) => {
          e.stopPropagation();
          selectMilestone(0);
        }}
      >
        <RoundedBox args={[1.1, 0.1, 1.45]} radius={0.02} position={[0, 0.05, 0]}>
          <meshStandardMaterial color="#A6744C" roughness={0.75} />
        </RoundedBox>
        <group position={[-0.1, 0.1, 0]} rotation={[0, 0.55, 0]}>
          <RoundedBox args={[0.68, 0.045, 0.28]} radius={0.01} position={[0, 0.18, 0]}>
            <meshStandardMaterial color="#8F5C38" roughness={0.72} />
          </RoundedBox>
          <RoundedBox args={[0.68, 0.2, 0.04]} radius={0.01} position={[0, 0.3, -0.12]}>
            <meshStandardMaterial color="#8F5C38" roughness={0.72} />
          </RoundedBox>
          {[-0.28, 0.28].map((lx) => (
            <mesh key={lx} position={[lx, 0.09, 0]}>
              <boxGeometry args={[0.045, 0.18, 0.24]} />
              <meshStandardMaterial color="#5E3C25" roughness={0.78} />
            </mesh>
          ))}
        </group>
        <RailwaySign
          position={[-0.28, 0.08, 0.58]}
          rotationY={0.45}
          number="01"
          title="FIRST BENCH"
          active={activeIdx === 0}
        />
      </group>

      {/* STATION 2: BEAUTIFUL BEGINNING (Colourful Flower Tunnel + Butterflies) */}
      <group
        position={[-1.2, -0.52, -25.2]}
        onClick={(e) => {
          e.stopPropagation();
          selectMilestone(1);
        }}
      >
        <group rotation={[0, tunnelRotY, 0]}>
          {[-0.55, 0, 0.55].map((zOff, idx) => (
            <group key={idx} position={[0, 0.02, zOff]}>
              <mesh position={[0, 0.38, 0]}>
                <torusGeometry args={[0.62, 0.045, 8, 20, Math.PI]} />
                <meshStandardMaterial color="#5F944C" roughness={0.75} />
              </mesh>
              {[-0.52, -0.26, 0, 0.26, 0.52].map((xF, fIdx) => (
                <mesh
                  key={fIdx}
                  ref={(el) => {
                    flowerArchRefs.current[idx * 5 + fIdx] = el;
                  }}
                  position={[xF, 0.38 + Math.sqrt(Math.max(0, 0.62 * 0.62 - xF * xF)), 0]}
                >
                  <sphereGeometry args={[0.075, 8, 8]} />
                  <meshStandardMaterial
                    color={fIdx % 2 === 0 ? '#F4A6B8' : '#F5C85C'}
                    roughness={0.55}
                  />
                </mesh>
              ))}
            </group>
          ))}
        </group>
        {[0, 1].map((idx) => (
          <group
            key={idx}
            ref={(el) => {
              butterflyRefs.current[idx] = el;
            }}
          >
            <mesh position={[-0.03, 0, 0]} rotation={[0.3, 0, 0.4]}>
              <planeGeometry args={[0.07, 0.05]} />
              <meshBasicMaterial color={idx === 0 ? '#F5C85C' : '#F4A6B8'} side={THREE.DoubleSide} />
            </mesh>
            <mesh position={[0.03, 0, 0]} rotation={[0.3, 0, -0.4]}>
              <planeGeometry args={[0.07, 0.05]} />
              <meshBasicMaterial color={idx === 0 ? '#F5C85C' : '#F4A6B8'} side={THREE.DoubleSide} />
            </mesh>
          </group>
        ))}
        <RailwaySign
          position={[-0.95, 0.0, 0.35]}
          rotationY={0.4}
          number="02"
          title="BEAUTIFUL BEGINNING"
          active={activeIdx === 1}
        />
      </group>

      {/* STATION 3: GROWING CLOSER (Wooden Railway Bridge + Stream Below) */}
      <group
        position={[2.2, -0.34, -28.6]}
        onClick={(e) => {
          e.stopPropagation();
          selectMilestone(2);
        }}
      >
        <group rotation={[0, bridgeRotY, 0]}>
          <RoundedBox args={[0.74, 0.08, 1.9]} radius={0.02} position={[0, -0.06, 0]}>
            <meshStandardMaterial color="#8E5B38" roughness={0.75} />
          </RoundedBox>
          {[-0.35, 0.35].map((x) => (
            <group key={x}>
              <mesh position={[x, 0.1, 0]}>
                <boxGeometry args={[0.04, 0.04, 1.88]} />
                <meshStandardMaterial color="#6F4428" roughness={0.75} />
              </mesh>
              {[-0.7, 0, 0.7].map((z) => (
                <mesh key={z} position={[x, -0.26, z]}>
                  <cylinderGeometry args={[0.04, 0.045, 0.65, 8]} />
                  <meshStandardMaterial color="#5E3A22" roughness={0.8} />
                </mesh>
              ))}
            </group>
          ))}
        </group>
        <mesh position={[0, -0.46, 0]} rotation={[-Math.PI / 2, 0, bridgeRotY + Math.PI / 2]}>
          <planeGeometry args={[1.2, 3.4]} />
          <meshStandardMaterial color="#7EC8E3" roughness={0.18} metalness={0.15} />
        </mesh>
        <RailwaySign
          position={[1.05, -0.1, 0.35]}
          rotationY={-0.38}
          number="03"
          title="GROWING CLOSER"
          active={activeIdx === 2}
        />
      </group>

      {/* STATION 4: ALWAYS BY MY SIDE (Platform + Waving Companion) */}
      <group
        position={[4.65, -0.5, -32.2]}
        onClick={(e) => {
          e.stopPropagation();
          selectMilestone(3);
        }}
      >
        <RoundedBox args={[1.05, 0.1, 1.35]} radius={0.02} position={[0, 0.05, 0]}>
          <meshStandardMaterial color="#A6744C" roughness={0.75} />
        </RoundedBox>
        <group position={[-0.08, 0.1, 0]} rotation={[0, -0.75, 0]}>
          <mesh position={[0, 0.16, 0]}>
            <sphereGeometry args={[0.14, 12, 10]} />
            <meshStandardMaterial color="#FFFDF8" roughness={0.76} />
          </mesh>
          <mesh position={[0, 0.36, 0]}>
            <sphereGeometry args={[0.115, 12, 10]} />
            <meshStandardMaterial color="#FFFDF8" roughness={0.76} />
          </mesh>
          {[-0.045, 0.045].map((ex) => (
            <mesh key={ex} position={[ex, 0.52, 0]}>
              <capsuleGeometry args={[0.028, 0.12, 4, 8]} />
              <meshStandardMaterial color="#FFFDF8" roughness={0.76} />
            </mesh>
          ))}
          <mesh position={[0, 0.25, 0]} rotation={[Math.PI / 2, 0, 0]}>
            <torusGeometry args={[0.1, 0.024, 6, 16]} />
            <meshStandardMaterial color="#F5C85C" roughness={0.5} />
          </mesh>
          <mesh position={[-0.14, 0.18, 0.04]} rotation={[0, 0, 0.25]}>
            <capsuleGeometry args={[0.032, 0.09, 4, 8]} />
            <meshStandardMaterial color="#FFFDF8" roughness={0.76} />
          </mesh>
          <group ref={companionArmRef} position={[0.14, 0.2, 0.04]}>
            <mesh position={[0.02, -0.04, 0]} rotation={[0, 0, -0.25]}>
              <capsuleGeometry args={[0.032, 0.09, 4, 8]} />
              <meshStandardMaterial color="#FFFDF8" roughness={0.76} />
            </mesh>
          </group>
        </group>
        <RailwaySign
          position={[0.2, 0.08, 0.52]}
          rotationY={-0.45}
          number="04"
          title="ALWAYS BY MY SIDE"
          active={activeIdx === 3}
        />
      </group>

      {/* STATION 5: MY SAFE SPACE (Cozy Treehouse Station + Warm Lantern) */}
      <group
        position={[2.35, -0.42, -35.8]}
        onClick={(e) => {
          e.stopPropagation();
          selectMilestone(4);
        }}
      >
        <mesh position={[0, 0.28, 0]}>
          <cylinderGeometry args={[0.18, 0.24, 0.56, 10]} />
          <meshStandardMaterial color="#7A5236" roughness={0.85} />
        </mesh>
        <RoundedBox args={[0.96, 0.08, 0.96]} radius={0.02} position={[0, 0.56, 0]}>
          <meshStandardMaterial color="#9C6A44" roughness={0.75} />
        </RoundedBox>
        <RoundedBox args={[0.66, 0.44, 0.62]} radius={0.03} position={[0, 0.82, 0]}>
          <meshStandardMaterial color="#B57B4C" roughness={0.72} />
        </RoundedBox>
        <mesh position={[0, 1.18, 0]} rotation={[0, Math.PI / 4, 0]}>
          <coneGeometry args={[0.58, 0.36, 4]} />
          <meshStandardMaterial color="#679D53" roughness={0.78} />
        </mesh>
        <mesh position={[-0.34, 0.84, 0]}>
          <sphereGeometry args={[0.06, 8, 8]} />
          <meshStandardMaterial color="#FFF3D2" emissive="#F5C85C" emissiveIntensity={1.5} />
        </mesh>
        <RailwaySign
          position={[0.15, 0.0, 0.65]}
          rotationY={-0.35}
          number="05"
          title="MY SAFE SPACE"
          active={activeIdx === 4}
        />
      </group>

      {/* STATION 6: A BOND LIKE FAMILY (Cottage Station + Little Garden) */}
      <group
        position={[-3.15, -0.46, -39.2]}
        onClick={(e) => {
          e.stopPropagation();
          selectMilestone(5);
        }}
      >
        <RoundedBox args={[0.98, 0.56, 0.82]} radius={0.03} position={[0, 0.28, 0]}>
          <meshStandardMaterial color="#FFF3E2" roughness={0.72} />
        </RoundedBox>
        <mesh position={[0, 0.76, 0]} rotation={[0, Math.PI / 4, 0]}>
          <coneGeometry args={[0.78, 0.44, 4]} />
          <meshStandardMaterial color="#C87863" roughness={0.68} />
        </mesh>
        <RoundedBox args={[0.24, 0.34, 0.04]} radius={0.01} position={[0.49, 0.17, 0]}>
          <meshStandardMaterial color="#7C5234" roughness={0.75} />
        </RoundedBox>
        <mesh position={[0.49, 0.36, 0.22]}>
          <boxGeometry args={[0.08, 0.08, 0.22]} />
          <meshStandardMaterial color="#E87A88" roughness={0.6} />
        </mesh>
        <RailwaySign
          position={[0.18, 0.0, 0.62]}
          rotationY={0.4}
          number="06"
          title="A BOND LIKE FAMILY"
          active={activeIdx === 5}
        />
      </group>

      {/* STATION 7: STRONGER EVERY DAY (Grand Friendship Tree + Glowing Lights) */}
      <group
        position={[0.2, -0.4, -43.5]}
        onClick={(e) => {
          e.stopPropagation();
          selectMilestone(6);
        }}
      >
        <group position={[0, 0, -0.95]}>
          <mesh position={[0, 0.75, 0]}>
            <cylinderGeometry args={[0.24, 0.38, 1.5, 12]} />
            <meshStandardMaterial color="#7A5236" roughness={0.85} />
          </mesh>
          {[
            [0, 1.85, 0, 1.15, '#5C9349'],
            [-0.75, 1.55, 0.3, 0.78, '#6DA858'],
            [0.75, 1.55, 0.3, 0.78, '#6DA858'],
            [0, 2.35, -0.1, 0.85, '#83B96B'],
          ].map(([x, y, z, r, c], idx) => (
            <mesh key={idx} position={[x, y, z]}>
              <sphereGeometry args={[r, 14, 12]} />
              <meshStandardMaterial color={c} roughness={0.8} />
            </mesh>
          ))}
          {[
            [-0.65, 1.35, 0.72],
            [0.65, 1.35, 0.72],
            [0, 1.75, 0.95],
            [-0.4, 2.05, 0.7],
            [0.4, 2.05, 0.7],
          ].map((pos, idx) => (
            <mesh key={idx} position={pos}>
              <sphereGeometry args={[0.055, 8, 8]} />
              <meshStandardMaterial
                color="#FFF5D6"
                emissive="#F5C85C"
                emissiveIntensity={1.6}
                toneMapped={false}
              />
            </mesh>
          ))}
          <pointLight position={[0, 1.6, 0.9]} color="#F5C85C" intensity={1.8} distance={7} decay={2} />
        </group>
        <RailwaySign
          position={[-0.95, 0.0, 0.55]}
          rotationY={0.35}
          number="07"
          title="STRONGER EVERY DAY"
          active={activeIdx === 6}
        />
      </group>

      {/* Moving Miniature Wooden Steam Train */}
      <WoodenSteamTrain
        isActive={isActive}
        journeyStationIndex={journeyStationIndex}
        journeyTargetIndex={journeyTargetIndex}
        isTrainTravelling={isTrainTravelling}
        onArrive={completeTrainArrival}
      />

      {/* Warm Meadow Sunlight */}
      <pointLight position={[0, 4.5, -31]} color="#FFF5DF" intensity={1.6} distance={34} decay={2} />
    </group>
  );
}
