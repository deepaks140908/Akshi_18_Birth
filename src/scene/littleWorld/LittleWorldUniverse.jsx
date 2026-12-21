import { memo, useEffect, useMemo, useRef, useState } from 'react';
import { useFrame } from '@react-three/fiber';
import { RoundedBox, Text } from '@react-three/drei';
import * as THREE from 'three';
import { THEME } from '../../config/theme';
import { PHASES } from '../../config/phases';
import { WORLD_ZONES } from '../../data/littleWorld';
import { useExperience } from '../../context/ExperienceContext';
import { useReducedMotion } from '../../hooks/useReducedMotion';
import { useViewport } from '../../hooks/useViewport';
import { getFabricTexture } from '../../utils/proceduralTextures';
import { getTeddySnorePhaseTime, startTeddySnore, stopTeddySnore } from '../../utils/audioEngine';
import SleepyKingdom from './SleepyKingdom';
import PhoneWorld from './PhoneWorld';
import SeriesCinema from './SeriesCinema';
import LittleThingsGarden from './LittleThingsGarden';

const HUB_POS = new THREE.Vector3(0, -0.82, -83.5);
const SLEEPY_PARK_POS = new THREE.Vector3(-4.02, -0.65, -81.1);
const SLEEPY_DISMOUNT_POS = new THREE.Vector3(-4.26, -0.64, -81.18);
const SLEEPY_BED_EDGE_POS = new THREE.Vector3(-4.88, -0.64, -81.55);
const SLEEPY_BED_POS = new THREE.Vector3(-5.26, -0.21, -81.72);

const PHONE_PARK_POS = new THREE.Vector3(-1.55, -0.65, -85.8);
const PHONE_DISMOUNT_POS = new THREE.Vector3(-1.75, -0.64, -85.95);
const PHONE_STAND_POS = new THREE.Vector3(-2.12, -0.64, -86.78);

const CINEMA_PARK_POS = new THREE.Vector3(1.45, -0.65, -85.8);
const CINEMA_DISMOUNT_POS = new THREE.Vector3(1.62, -0.64, -86.05);
const CINEMA_SOFA_EDGE_POS = new THREE.Vector3(1.82, -0.64, -87.05);
const CINEMA_SOFA_POS = new THREE.Vector3(2.6, -0.4, -87.05);
// Exact sleeping orientation: local +Y (head) -> -X (pillow), local +Z (face/belly) -> +Y (ceiling), legs -> +X (foot of bed)
const SLEEP_QUAT = new THREE.Quaternion().setFromEuler(
  new THREE.Euler(-Math.PI / 2, Math.PI / 2, 0, 'YXZ')
);
const UPRIGHT_QUAT = new THREE.Quaternion();

/**
 * Single Shared Teddy Bear + Vintage Bicycle Character in Akshi's Little World.
 * - Rides along the curved pathways between destinations.
 * - When entering Sleepy Kingdom: slows down, parks the bicycle beside the bed,
 *   dismounts, walks to the bed, climbs up, lies down on the pillow, pulls the
 *   blanket over its body, closes its eyes, and gently snores with floating "Z z Z".
 * - Clicking the sleeping teddy wakes it briefly before it returns to sleep.
 */
const AdventureTeddyBike = memo(function AdventureTeddyBike({
  isPhaseActive,
  activeZone,
  isAudioEnabled,
  showWorldMessage,
  phoneScrollRef,
  isPhoneScrolling,
  teddyHasPopcorn,
  setTeddyHasPopcorn,
}) {
  const bikeGroupRef = useRef(null);
  const teddyGroupRef = useRef(null);
  const teddyBodyRef = useRef(null);
  const teddyHeadRef = useRef(null);
  const teddyNoseRef = useRef(null);
  const teddyCheekLRef = useRef(null);
  const teddyCheekRRef = useRef(null);
  const teddyArmLRef = useRef(null);
  const teddyArmRRef = useRef(null);
  const teddyLegLRef = useRef(null);
  const teddyLegRRef = useRef(null);
  const wheelFrontRef = useRef(null);
  const wheelRearRef = useRef(null);
  const blanketRef = useRef(null);
  const z1Ref = useRef(null);
  const z2Ref = useRef(null);
  const z3Ref = useRef(null);
  const cinemaHeartRef = useRef(null);

  const prefersReducedMotion = useReducedMotion();

  const bikePosRef = useRef(new THREE.Vector3(0, -0.82, -82.0));
  const teddyPosRef = useRef(new THREE.Vector3(0, -0.35, -82.0));
  const orbitAngleRef = useRef(0);
  const stageRef = useRef('RIDING'); // 'RIDING' | 'RIDING_TO_SLEEPY' | 'DISMOUNTING' | 'WALKING_TO_BED' | 'CLIMBING_BED' | 'LYING_DOWN' | 'PULLING_BLANKET' | 'SLEEPING'
  const stageTimeRef = useRef(0);
  const wakeTimerRef = useRef(null);

  const [isSleepingEyes, setIsSleepingEyes] = useState(false);
  const [isTeddyAwake, setIsTeddyAwake] = useState(false);

  const teddyFurTex = useMemo(() => getFabricTexture('#C89E72'), []);
  const blanketTex = useMemo(() => getFabricTexture('#FAD2DC'), []);

  const materials = useMemo(
    () => ({
      furMain: new THREE.MeshStandardMaterial({ map: teddyFurTex, roughness: 0.88 }),
      furHead: new THREE.MeshStandardMaterial({ map: teddyFurTex, color: '#D8B388', roughness: 0.85 }),
      earInner: new THREE.MeshStandardMaterial({ color: '#FAD2DC', roughness: 0.75 }),
      muzzle: new THREE.MeshStandardMaterial({ color: '#F3DFBE', roughness: 0.8 }),
      nose: new THREE.MeshStandardMaterial({ color: '#4A3228', roughness: 0.5 }),
      cheek: new THREE.MeshStandardMaterial({ color: '#F4A6A6', roughness: 0.75 }),
      eyeOpen: new THREE.MeshStandardMaterial({ color: '#18241C', roughness: 0.2 }),
      scarf: new THREE.MeshStandardMaterial({ color: THEME.colors.flowerYellow, roughness: 0.55 }),
      frame: new THREE.MeshStandardMaterial({ color: THEME.colors.deepForest, roughness: 0.45 }),
      gold: new THREE.MeshStandardMaterial({ color: THEME.colors.champagneGold, metalness: 0.65, roughness: 0.3 }),
      tire: new THREE.MeshStandardMaterial({ color: '#333834', roughness: 0.85 }),
      blanket: new THREE.MeshStandardMaterial({ map: blanketTex, roughness: 0.82 }),
    }),
    [teddyFurTex, blanketTex]
  );

  useEffect(() => {
    return () => {
      Object.values(materials).forEach((m) => m.dispose());
    };
  }, [materials]);

  // Transition cleanly into or out of Sleepy Kingdom
  useEffect(() => {
    if (!isPhaseActive) {
      stopTeddySnore();
      return;
    }

    if (activeZone?.id === 'sleepy-kingdom') {
      setTeddyHasPopcorn?.(false);
      if (
        stageRef.current === 'RIDING' ||
        stageRef.current === 'RIDING_TO_SLEEPY' ||
        stageRef.current.includes('PHONE') ||
        stageRef.current.includes('CINEMA') ||
        stageRef.current.includes('SOFA') ||
        stageRef.current.includes('POPCORN') ||
        stageRef.current === 'WATCHING_TV'
      ) {
        stageRef.current = prefersReducedMotion ? 'SLEEPING' : 'RIDING_TO_SLEEPY';
        stageTimeRef.current = 0;
        if (prefersReducedMotion) {
          bikePosRef.current.copy(SLEEPY_PARK_POS);
          teddyPosRef.current.copy(SLEEPY_BED_POS);
          setIsSleepingEyes(true);
        }
      }
    } else if (activeZone?.id === 'phone-world') {
      stopTeddySnore();
      setIsSleepingEyes(false);
      setIsTeddyAwake(false);
      setTeddyHasPopcorn?.(false);
      if (
        stageRef.current === 'RIDING' ||
        stageRef.current === 'SLEEPING' ||
        stageRef.current.includes('SLEEPY') ||
        stageRef.current.includes('CINEMA') ||
        stageRef.current.includes('SOFA') ||
        stageRef.current.includes('POPCORN') ||
        stageRef.current === 'WATCHING_TV'
      ) {
        stageRef.current = prefersReducedMotion ? 'SCROLLING_PHONE' : 'RIDING_TO_PHONE';
        stageTimeRef.current = 0;
        if (prefersReducedMotion) {
          bikePosRef.current.copy(PHONE_PARK_POS);
          teddyPosRef.current.copy(PHONE_STAND_POS);
        }
      }
    } else if (activeZone?.id === 'series-cinema') {
      stopTeddySnore();
      setIsSleepingEyes(false);
      setIsTeddyAwake(false);
      if (
        stageRef.current === 'RIDING' ||
        stageRef.current === 'SLEEPING' ||
        stageRef.current.includes('SLEEPY') ||
        stageRef.current.includes('PHONE')
      ) {
        stageRef.current = prefersReducedMotion ? 'WATCHING_TV' : 'RIDING_TO_CINEMA';
        stageTimeRef.current = 0;
        if (prefersReducedMotion) {
          bikePosRef.current.copy(CINEMA_PARK_POS);
          teddyPosRef.current.copy(CINEMA_SOFA_POS);
          setTeddyHasPopcorn?.(true);
        }
      }
    } else {
      stopTeddySnore();
      setIsSleepingEyes(false);
      setIsTeddyAwake(false);
      setTeddyHasPopcorn?.(false);
      stageRef.current = 'RIDING';
      stageTimeRef.current = 0;
    }
  }, [isPhaseActive, activeZone, prefersReducedMotion]);

  // Manage soft teddy snore audio strictly while asleep in Sleepy Kingdom
  useEffect(() => {
    const shouldSnore =
      isPhaseActive &&
      activeZone?.id === 'sleepy-kingdom' &&
      isSleepingEyes &&
      !isTeddyAwake &&
      isAudioEnabled;

    if (shouldSnore) {
      startTeddySnore(true);
    } else {
      stopTeddySnore();
    }
    return () => {
      stopTeddySnore();
    };
  }, [isPhaseActive, activeZone, isSleepingEyes, isTeddyAwake, isAudioEnabled]);

  useEffect(() => {
    return () => {
      if (wakeTimerRef.current) clearTimeout(wakeTimerRef.current);
      stopTeddySnore();
    };
  }, []);

  useFrame(({ clock }, delta) => {
    if (!isPhaseActive || !bikeGroupRef.current || !teddyGroupRef.current) return;
    const dt = Math.min(delta, 0.05);
    const t = clock.getElapsedTime();
    stageTimeRef.current += dt;
    const st = stageTimeRef.current;

    const stage = stageRef.current;

    if (
      stage === 'RIDING' ||
      stage === 'RIDING_TO_SLEEPY' ||
      stage === 'RIDING_TO_PHONE' ||
      stage === 'RIDING_TO_CINEMA'
    ) {
      let targetBikePos;
      if (stage === 'RIDING_TO_SLEEPY') {
        targetBikePos = SLEEPY_PARK_POS;
      } else if (stage === 'RIDING_TO_PHONE') {
        targetBikePos = PHONE_PARK_POS;
      } else if (stage === 'RIDING_TO_CINEMA') {
        targetBikePos = CINEMA_PARK_POS;
      } else if (activeZone) {
        targetBikePos = new THREE.Vector3(...activeZone.bikeParkPosition);
      } else {
        orbitAngleRef.current += dt * (prefersReducedMotion ? 0.1 : 0.42);
        const a = orbitAngleRef.current;
        targetBikePos = new THREE.Vector3(
          Math.sin(a) * 2.55,
          -0.82,
          -83.6 + Math.cos(a) * 2.15
        );
      }

      const prev = bikePosRef.current.clone();
      const smooth = prefersReducedMotion ? 1 : 1 - Math.exp(-(activeZone ? 2.2 : 4.2) * dt);
      bikePosRef.current.lerp(targetBikePos, smooth);
      const dist = bikePosRef.current.distanceTo(prev);

      bikeGroupRef.current.position.copy(bikePosRef.current);
      if (dist > 0.002) {
        const look = bikePosRef.current.clone().add(bikePosRef.current.clone().sub(prev));
        bikeGroupRef.current.lookAt(look);
      }

      const wheelRot = (dist / 0.18) * 1.4;
      if (wheelFrontRef.current) wheelFrontRef.current.rotation.x += wheelRot;
      if (wheelRearRef.current) wheelRearRef.current.rotation.x += wheelRot;

      // Teddy sits upright on the bicycle saddle
      teddyPosRef.current.set(
        bikePosRef.current.x,
        bikePosRef.current.y + 0.44,
        bikePosRef.current.z
      );
      teddyGroupRef.current.position.copy(teddyPosRef.current);
      teddyGroupRef.current.rotation.set(0.12, bikeGroupRef.current.rotation.y, 0);

      // Pedalling legs & handlebar arms
      const ped = t * 5.2;
      if (teddyLegLRef.current && teddyLegRRef.current) {
        teddyLegLRef.current.rotation.x = -0.45 + Math.sin(ped) * 0.28;
        teddyLegRRef.current.rotation.x = -0.45 - Math.sin(ped) * 0.28;
      }
      if (teddyArmLRef.current && teddyArmRRef.current) {
        teddyArmLRef.current.rotation.x = -0.95;
        teddyArmRRef.current.rotation.x = -0.95;
      }

      if (blanketRef.current) blanketRef.current.visible = false;

      if (
        stage === 'RIDING_TO_SLEEPY' &&
        bikePosRef.current.distanceTo(SLEEPY_PARK_POS) < 0.12
      ) {
        stageRef.current = 'DISMOUNTING';
        stageTimeRef.current = 0;
      } else if (
        stage === 'RIDING_TO_PHONE' &&
        bikePosRef.current.distanceTo(PHONE_PARK_POS) < 0.12
      ) {
        stageRef.current = 'DISMOUNTING_PHONE';
        stageTimeRef.current = 0;
      } else if (
        stage === 'RIDING_TO_CINEMA' &&
        bikePosRef.current.distanceTo(CINEMA_PARK_POS) < 0.12
      ) {
        stageRef.current = 'DISMOUNTING_CINEMA';
        stageTimeRef.current = 0;
      }
    } else if (stage === 'DISMOUNTING_CINEMA') {
      bikeGroupRef.current.position.copy(CINEMA_PARK_POS);
      const p = Math.min(st / 0.6, 1);
      teddyPosRef.current.lerpVectors(
        new THREE.Vector3(CINEMA_PARK_POS.x, CINEMA_PARK_POS.y + 0.44, CINEMA_PARK_POS.z),
        CINEMA_DISMOUNT_POS,
        p
      );
      teddyGroupRef.current.position.copy(teddyPosRef.current);
      teddyGroupRef.current.rotation.set(0, Math.PI * 0.55, 0);
      if (p >= 1) {
        stageRef.current = 'WALKING_TO_SOFA';
        stageTimeRef.current = 0;
      }
    } else if (stage === 'WALKING_TO_SOFA') {
      const p = Math.min(st / 0.95, 1);
      teddyPosRef.current.lerpVectors(CINEMA_DISMOUNT_POS, CINEMA_SOFA_EDGE_POS, p);
      const bob = Math.abs(Math.sin(st * 9)) * 0.04;
      teddyGroupRef.current.position.set(
        teddyPosRef.current.x,
        teddyPosRef.current.y + bob,
        teddyPosRef.current.z
      );
      teddyGroupRef.current.rotation.set(0, Math.PI * 0.62, 0);
      if (teddyLegLRef.current && teddyLegRRef.current) {
        teddyLegLRef.current.rotation.x = Math.sin(st * 9) * 0.32;
        teddyLegRRef.current.rotation.x = -Math.sin(st * 9) * 0.32;
      }
      if (teddyArmLRef.current && teddyArmRRef.current) {
        teddyArmLRef.current.rotation.x = -Math.sin(st * 9) * 0.22;
        teddyArmRRef.current.rotation.x = Math.sin(st * 9) * 0.22;
      }
      if (p >= 1) {
        stageRef.current = 'CLIMBING_SOFA';
        stageTimeRef.current = 0;
      }
    } else if (stage === 'CLIMBING_SOFA') {
      const p = Math.min(st / 0.8, 1);
      teddyPosRef.current.lerpVectors(CINEMA_SOFA_EDGE_POS, CINEMA_SOFA_POS, p);
      const arc = Math.sin(p * Math.PI) * 0.14;
      teddyGroupRef.current.position.set(
        teddyPosRef.current.x,
        teddyPosRef.current.y + arc,
        teddyPosRef.current.z
      );
      // Turn to face -Z (toward the television!)
      teddyGroupRef.current.rotation.set(0, THREE.MathUtils.lerp(Math.PI * 0.62, Math.PI, p), 0);
      if (p >= 1) {
        stageRef.current = 'PICKING_POPCORN';
        stageTimeRef.current = 0;
      }
    } else if (stage === 'PICKING_POPCORN') {
      const p = Math.min(st / 0.6, 1);
      teddyGroupRef.current.position.copy(CINEMA_SOFA_POS);
      teddyGroupRef.current.rotation.set(0, Math.PI, 0);
      if (teddyArmLRef.current) {
        teddyArmLRef.current.rotation.x = -0.85;
      }
      if (p >= 0.5 && !teddyHasPopcorn) {
        setTeddyHasPopcorn?.(true);
      }
      if (p >= 1) {
        stageRef.current = 'WATCHING_TV';
        stageTimeRef.current = 0;
      }
    } else if (stage === 'WATCHING_TV') {
      bikeGroupRef.current.position.copy(CINEMA_PARK_POS);
      // Sit comfortably on sofa facing the F4 Thailand TV (-Z)
      const eatCycle = st % 4.0;
      const isEating = eatCycle > 2.4 && eatCycle < 3.4;
      const isCurious = eatCycle > 0.8 && eatCycle < 1.9;
      const leanX = isCurious ? 0.14 : 0;

      teddyGroupRef.current.position.set(
        CINEMA_SOFA_POS.x,
        CINEMA_SOFA_POS.y + Math.sin(t * 1.8) * 0.015,
        CINEMA_SOFA_POS.z
      );
      teddyGroupRef.current.rotation.set(leanX, Math.PI, 0);

      // Sitting legs extended forward toward TV
      if (teddyLegLRef.current && teddyLegRRef.current) {
        teddyLegLRef.current.rotation.x = -1.25;
        teddyLegRRef.current.rotation.x = -1.25;
      }
      // Left paw holds popcorn bucket; right paw dips in & lifts popcorn to mouth
      if (teddyArmLRef.current && teddyArmRRef.current) {
        teddyArmLRef.current.rotation.x = -0.78;
        const eatArmX = isEating
          ? -0.85 - Math.sin(((eatCycle - 2.4) / 1.0) * Math.PI) * 0.95
          : -0.55;
        teddyArmRRef.current.rotation.x = THREE.MathUtils.lerp(
          teddyArmRRef.current.rotation.x,
          eatArmX,
          0.22
        );
      }
      if (teddyHeadRef.current) {
        const chewNod = isEating ? Math.sin(t * 14) * 0.06 : 0;
        const tilt = isCurious ? 0.1 : Math.sin(t * 0.9) * 0.05;
        teddyHeadRef.current.rotation.x = chewNod;
        teddyHeadRef.current.rotation.z = tilt;
      }
      if (cinemaHeartRef.current) {
        const showHeart = eatCycle > 1.2 && eatCycle < 2.2;
        cinemaHeartRef.current.visible = showHeart;
        if (showHeart) {
          const hp = (eatCycle - 1.2) / 1.0;
          cinemaHeartRef.current.position.y = 0.72 + hp * 0.28;
          cinemaHeartRef.current.fillOpacity = Math.sin(hp * Math.PI) * 0.95;
        }
      }
    } else if (stage === 'DISMOUNTING_PHONE') {
      bikeGroupRef.current.position.copy(PHONE_PARK_POS);
      const p = Math.min(st / 0.6, 1);
      teddyPosRef.current.lerpVectors(
        new THREE.Vector3(PHONE_PARK_POS.x, PHONE_PARK_POS.y + 0.44, PHONE_PARK_POS.z),
        PHONE_DISMOUNT_POS,
        p
      );
      teddyGroupRef.current.position.copy(teddyPosRef.current);
      teddyGroupRef.current.rotation.set(0, -Math.PI * 0.65, 0);
      if (p >= 1) {
        stageRef.current = 'WALKING_TO_PHONE';
        stageTimeRef.current = 0;
      }
    } else if (stage === 'WALKING_TO_PHONE') {
      const p = Math.min(st / 0.95, 1);
      teddyPosRef.current.lerpVectors(PHONE_DISMOUNT_POS, PHONE_STAND_POS, p);
      const bob = Math.abs(Math.sin(st * 9)) * 0.04;
      teddyGroupRef.current.position.set(
        teddyPosRef.current.x,
        teddyPosRef.current.y + bob,
        teddyPosRef.current.z
      );
      teddyGroupRef.current.rotation.set(0, THREE.MathUtils.lerp(-Math.PI * 0.65, -Math.PI * 0.72, p), 0);
      if (teddyLegLRef.current && teddyLegRRef.current) {
        teddyLegLRef.current.rotation.x = Math.sin(st * 9) * 0.32;
        teddyLegRRef.current.rotation.x = -Math.sin(st * 9) * 0.32;
      }
      if (teddyArmLRef.current && teddyArmRRef.current) {
        teddyArmLRef.current.rotation.x = -Math.sin(st * 9) * 0.22;
        teddyArmRRef.current.rotation.x = Math.sin(st * 9) * 0.22;
      }
      if (p >= 1) {
        stageRef.current = 'SCROLLING_PHONE';
        stageTimeRef.current = 0;
      }
    } else if (stage === 'SCROLLING_PHONE') {
      bikeGroupRef.current.position.copy(PHONE_PARK_POS);
      // Turn slightly angled so both teddy's face/paws and the phone screen are clearly visible
      teddyGroupRef.current.rotation.set(0, -Math.PI * 0.74, 0);

      const cycleLen = 2.4;
      const cycle = st % cycleLen;
      const swipeIdx = Math.floor(st / cycleLen);
      const useRightPaw = swipeIdx % 2 === 0;
      const isSwiping = isPhoneScrolling && cycle < 1.15;
      const swipeP = isSwiping ? cycle / 1.15 : 0;

      // Sync actual smartphone screen scroll strictly with the downward paw swipe
      if (isSwiping && phoneScrollRef) {
        phoneScrollRef.current += dt * 0.85;
      }

      // Tiny excited bounce when pausing to read interesting content
      const bounce =
        isPhoneScrolling && cycle > 1.5 && cycle < 2.0
          ? Math.sin(((cycle - 1.5) / 0.5) * Math.PI) * 0.055
          : 0;
      teddyGroupRef.current.position.set(
        PHONE_STAND_POS.x,
        PHONE_STAND_POS.y + bounce,
        PHONE_STAND_POS.z
      );

      // Alternating paw swipe gesture (-1.65 up -> -0.75 down)
      const activeArmX = isSwiping ? THREE.MathUtils.lerp(-1.68, -0.72, swipeP) : -0.78;
      if (teddyArmLRef.current && teddyArmRRef.current) {
        teddyArmLRef.current.rotation.x = THREE.MathUtils.lerp(
          teddyArmLRef.current.rotation.x,
          !useRightPaw ? activeArmX : -0.35,
          0.25
        );
        teddyArmRRef.current.rotation.x = THREE.MathUtils.lerp(
          teddyArmRRef.current.rotation.x,
          useRightPaw ? activeArmX : -0.35,
          0.25
        );
      }

      // Curious head tilt & reading gaze
      if (teddyHeadRef.current) {
        const tiltZ = isSwiping ? 0.05 : Math.sin(t * 1.8) * 0.12;
        const nodX = isSwiping ? THREE.MathUtils.lerp(-0.08, 0.12, swipeP) : 0.04;
        teddyHeadRef.current.rotation.z = THREE.MathUtils.lerp(teddyHeadRef.current.rotation.z, tiltZ, 0.15);
        teddyHeadRef.current.rotation.x = THREE.MathUtils.lerp(teddyHeadRef.current.rotation.x, nodX, 0.15);
      }
      if (teddyLegLRef.current && teddyLegRRef.current) {
        teddyLegLRef.current.rotation.x = 0;
        teddyLegRRef.current.rotation.x = 0;
      }
    } else if (stage === 'DISMOUNTING') {
      // Bicycle stays parked beside the bed; teddy steps down onto the terrace
      bikeGroupRef.current.position.copy(SLEEPY_PARK_POS);
      const p = Math.min(st / 0.65, 1);
      teddyPosRef.current.lerpVectors(
        new THREE.Vector3(SLEEPY_PARK_POS.x, SLEEPY_PARK_POS.y + 0.44, SLEEPY_PARK_POS.z),
        SLEEPY_DISMOUNT_POS,
        p
      );
      teddyGroupRef.current.position.copy(teddyPosRef.current);
      teddyGroupRef.current.rotation.set(0, -Math.PI * 0.55, 0);
      if (teddyLegLRef.current && teddyLegRRef.current) {
        teddyLegLRef.current.rotation.x = 0;
        teddyLegRRef.current.rotation.x = 0;
      }
      if (teddyArmLRef.current && teddyArmRRef.current) {
        teddyArmLRef.current.rotation.x = 0;
        teddyArmRRef.current.rotation.x = 0;
      }
      if (p >= 1) {
        stageRef.current = 'WALKING_TO_BED';
        stageTimeRef.current = 0;
      }
    } else if (stage === 'WALKING_TO_BED') {
      const p = Math.min(st / 1.1, 1);
      teddyPosRef.current.lerpVectors(SLEEPY_DISMOUNT_POS, SLEEPY_BED_EDGE_POS, p);
      const bob = Math.abs(Math.sin(st * 9)) * 0.04;
      teddyGroupRef.current.position.set(
        teddyPosRef.current.x,
        teddyPosRef.current.y + bob,
        teddyPosRef.current.z
      );
      teddyGroupRef.current.rotation.set(0, -Math.PI * 0.62, 0);
      if (teddyLegLRef.current && teddyLegRRef.current) {
        teddyLegLRef.current.rotation.x = Math.sin(st * 9) * 0.35;
        teddyLegRRef.current.rotation.x = -Math.sin(st * 9) * 0.35;
      }
      if (teddyArmLRef.current && teddyArmRRef.current) {
        teddyArmLRef.current.rotation.x = -Math.sin(st * 9) * 0.25;
        teddyArmRRef.current.rotation.x = Math.sin(st * 9) * 0.25;
      }
      if (p >= 1) {
        stageRef.current = 'CLIMBING_BED';
        stageTimeRef.current = 0;
      }
    } else if (stage === 'CLIMBING_BED') {
      const p = Math.min(st / 0.8, 1);
      teddyPosRef.current.lerpVectors(SLEEPY_BED_EDGE_POS, SLEEPY_BED_POS, p);
      const arc = Math.sin(p * Math.PI) * 0.16;
      teddyGroupRef.current.position.set(
        teddyPosRef.current.x,
        teddyPosRef.current.y + arc,
        teddyPosRef.current.z
      );
      teddyGroupRef.current.rotation.set(0, THREE.MathUtils.lerp(-Math.PI * 0.62, 0, p), 0);
      if (p >= 1) {
        stageRef.current = 'LYING_DOWN';
        stageTimeRef.current = 0;
      }
    } else if (stage === 'LYING_DOWN') {
      const p = Math.min(st / 0.75, 1);
      teddyGroupRef.current.position.copy(SLEEPY_BED_POS);
      // Smoothly slerp from upright to lying straight on its back (head on pillow, face/belly up, legs to foot of bed)
      teddyGroupRef.current.quaternion.copy(UPRIGHT_QUAT).slerp(SLEEP_QUAT, p);
      if (teddyLegLRef.current && teddyLegRRef.current) {
        teddyLegLRef.current.rotation.x = 0;
        teddyLegRRef.current.rotation.x = 0;
      }
      if (teddyArmLRef.current && teddyArmRRef.current) {
        teddyArmLRef.current.rotation.x = 0.08;
        teddyArmRRef.current.rotation.x = 0.08;
      }
      if (p >= 1) {
        stageRef.current = 'PULLING_BLANKET';
        stageTimeRef.current = 0;
      }
    } else if (stage === 'PULLING_BLANKET') {
      const p = Math.min(st / 0.7, 1);
      teddyGroupRef.current.position.copy(SLEEPY_BED_POS);
      teddyGroupRef.current.quaternion.copy(SLEEP_QUAT);
      if (blanketRef.current) {
        blanketRef.current.visible = true;
        // Blanket slides gently from foot of bed (+X) up over the teddy's belly, keeping face & ears visible
        blanketRef.current.position.set(
          SLEEPY_BED_POS.x + 0.08 + (1 - p) * 0.25,
          SLEEPY_BED_POS.y + 0.045,
          SLEEPY_BED_POS.z
        );
      }
      if (p >= 1) {
        stageRef.current = 'SLEEPING';
        stageTimeRef.current = 0;
        setIsSleepingEyes(true);
      }
    } else if (stage === 'SLEEPING') {
      bikeGroupRef.current.position.copy(SLEEPY_PARK_POS);
      teddyGroupRef.current.position.copy(SLEEPY_BED_POS);
      teddyGroupRef.current.quaternion.copy(SLEEP_QUAT);

      // Synced 3.2s "Khrrrr... Phew..." breathing & snoring
      const audioPhase = getTeddySnorePhaseTime();
      const cycle = audioPhase !== null ? audioPhase : t % 3.2;
      let breath = 0;
      let snorePuff = 0;
      if (!isTeddyAwake) {
        if (cycle < 1.35) {
          breath = Math.sin((cycle / 1.35) * Math.PI) * 0.085;
          snorePuff = Math.sin((cycle / 1.35) * Math.PI) * 0.12;
        } else if (cycle >= 1.55 && cycle < 2.65) {
          breath = Math.sin(((cycle - 1.55) / 1.1) * Math.PI) * 0.03;
        }
      }

      if (teddyBodyRef.current) {
        teddyBodyRef.current.scale.set(1 + breath * 0.7, 1.08 + breath, 0.92 + breath * 1.1);
      }
      if (blanketRef.current) {
        blanketRef.current.visible = true;
        blanketRef.current.position.set(
          SLEEPY_BED_POS.x + 0.08,
          SLEEPY_BED_POS.y + 0.045 + breath * 0.16,
          SLEEPY_BED_POS.z
        );
        blanketRef.current.scale.y = 1 + breath * 0.55;
      }
      if (teddyNoseRef.current) {
        teddyNoseRef.current.scale.setScalar(1 + snorePuff * 0.9);
      }
      if (teddyCheekLRef.current && teddyCheekRRef.current) {
        const cs = 1 + snorePuff * 0.75;
        teddyCheekLRef.current.scale.setScalar(cs);
        teddyCheekRRef.current.scale.setScalar(cs);
      }
      if (teddyHeadRef.current) {
        const look = isTeddyAwake ? Math.sin(t * 2.4) * 0.25 : 0;
        const lift = isTeddyAwake ? 0.25 : 0;
        teddyHeadRef.current.rotation.y = THREE.MathUtils.lerp(teddyHeadRef.current.rotation.y, look, 0.14);
        teddyHeadRef.current.rotation.x = THREE.MathUtils.lerp(teddyHeadRef.current.rotation.x, lift, 0.14);
      }

      // Floating "Z z Z" letters above the sleeping teddy's head
      [z1Ref, z2Ref, z3Ref].forEach((ref, idx) => {
        if (!ref.current) return;
        if (isTeddyAwake) {
          ref.current.visible = false;
          return;
        }
        ref.current.visible = true;
        const p = (t * 0.42 + idx * 0.33) % 1;
        ref.current.position.y = SLEEPY_BED_POS.y + 0.24 + p * 0.42;
        ref.current.position.x = SLEEPY_BED_POS.x - 0.34 + Math.sin(t * 1.6 + idx) * 0.04;
        ref.current.fillOpacity = Math.sin(p * Math.PI) * 0.92;
      });
    }

    if (stage !== 'SLEEPING') {
      [z1Ref, z2Ref, z3Ref].forEach((ref) => {
        if (ref.current) ref.current.visible = false;
      });
    }
    if (stage !== 'WATCHING_TV' && cinemaHeartRef.current) {
      cinemaHeartRef.current.visible = false;
    }
  });

  const handleTeddyClick = (e) => {
    if (stageRef.current !== 'SLEEPING') return;
    e.stopPropagation();
    setIsTeddyAwake(true);
    setIsSleepingEyes(false);
    if (wakeTimerRef.current) clearTimeout(wakeTimerRef.current);
    wakeTimerRef.current = setTimeout(() => {
      setIsTeddyAwake(false);
      setIsSleepingEyes(true);
    }, 2800);
    showWorldMessage?.(
      'Sleepy Teddy 🧸',
      'Mmm... 5 more minutes please! *yawn* ... Khrrrr... Phew... 😴',
      '#D6B779'
    );
  };

  if (!isPhaseActive) return null;

  return (
    <group>
      {/* Parked / Riding Vintage Bicycle */}
      <group ref={bikeGroupRef} position={[0, -0.82, -82.0]} scale={0.78}>
        <mesh ref={wheelRearRef} position={[0, 0.18, -0.32]} rotation={[0, Math.PI / 2, 0]} material={materials.tire}>
          <torusGeometry args={[0.18, 0.025, 6, 16]} />
        </mesh>
        <mesh ref={wheelFrontRef} position={[0, 0.18, 0.32]} rotation={[0, Math.PI / 2, 0]} material={materials.tire}>
          <torusGeometry args={[0.18, 0.025, 6, 16]} />
        </mesh>
        <mesh position={[0, 0.36, 0]} rotation={[1.4, 0, 0]} material={materials.frame}>
          <cylinderGeometry args={[0.016, 0.016, 0.56, 6]} />
        </mesh>
        <mesh position={[0, 0.54, 0.24]} rotation={[0, 0, Math.PI / 2]} material={materials.gold}>
          <cylinderGeometry args={[0.012, 0.012, 0.32, 6]} />
        </mesh>
      </group>

      {/* Single Shared Teddy Bear (rides bicycle -> dismounts -> walks -> climbs into bed & sleeps) */}
      <group ref={teddyGroupRef} position={[0, -0.38, -82.0]} scale={0.62} onClick={handleTeddyClick}>
        {/* Plush Torso */}
        <mesh ref={teddyBodyRef} position={[0, 0.16, 0]} scale={[1, 1.08, 0.92]} material={materials.furMain}>
          <sphereGeometry args={[0.17, 14, 12]} />
        </mesh>
        {/* Scarf */}
        <mesh position={[0, 0.32, 0.02]} rotation={[Math.PI / 2, 0, 0]} material={materials.scarf}>
          <torusGeometry args={[0.12, 0.026, 6, 14]} />
        </mesh>

        {/* Plush Head */}
        <group ref={teddyHeadRef} position={[0, 0.44, 0.03]}>
          <mesh material={materials.furHead}>
            <sphereGeometry args={[0.155, 16, 14]} />
          </mesh>
          {/* Teddy Ears */}
          {[-0.12, 0.12].map((ex) => (
            <group key={ex} position={[ex, 0.12, 0]}>
              <mesh material={materials.furMain}>
                <sphereGeometry args={[0.05, 10, 10]} />
              </mesh>
              <mesh position={[0, 0, 0.028]} material={materials.earInner}>
                <sphereGeometry args={[0.028, 8, 8]} />
              </mesh>
            </group>
          ))}
          {/* Muzzle, Snore Nose & Cheeks */}
          <mesh position={[0, -0.028, 0.13]} scale={[1.15, 0.85, 0.7]} material={materials.muzzle}>
            <sphereGeometry args={[0.052, 10, 10]} />
          </mesh>
          <mesh ref={teddyNoseRef} position={[0, -0.008, 0.17]} material={materials.nose}>
            <sphereGeometry args={[0.02, 8, 8]} />
          </mesh>
          <mesh ref={teddyCheekLRef} position={[-0.078, -0.032, 0.12]} material={materials.cheek}>
            <sphereGeometry args={[0.024, 8, 8]} />
          </mesh>
          <mesh ref={teddyCheekRRef} position={[0.078, -0.032, 0.12]} material={materials.cheek}>
            <sphereGeometry args={[0.024, 8, 8]} />
          </mesh>

          {/* Eyes (open while riding/awake, closed peaceful slits while sleeping) */}
          {[-0.052, 0.052].map((ex) =>
            isSleepingEyes && !isTeddyAwake ? (
              <mesh key={ex} position={[ex, 0.03, 0.138]} rotation={[0, 0, Math.PI / 2]} material={materials.nose}>
                <capsuleGeometry args={[0.006, 0.026, 4, 6]} />
              </mesh>
            ) : (
              <mesh key={ex} position={[ex, 0.032, 0.136]} material={materials.eyeOpen}>
                <sphereGeometry args={[0.018, 8, 8]} />
              </mesh>
            )
          )}
        </group>

        {/* Arms */}
        <mesh ref={teddyArmLRef} position={[-0.17, 0.22, 0.04]} material={materials.furMain}>
          <capsuleGeometry args={[0.046, 0.14, 4, 8]} />
        </mesh>
        <mesh ref={teddyArmRRef} position={[0.17, 0.22, 0.04]} material={materials.furMain}>
          <capsuleGeometry args={[0.046, 0.14, 4, 8]} />
        </mesh>

        {/* Legs */}
        <mesh ref={teddyLegLRef} position={[-0.09, -0.02, 0.04]} material={materials.furMain}>
          <capsuleGeometry args={[0.052, 0.14, 4, 8]} />
        </mesh>
        <mesh ref={teddyLegRRef} position={[0.09, -0.02, 0.04]} material={materials.furMain}>
          <capsuleGeometry args={[0.052, 0.14, 4, 8]} />
        </mesh>

        {/* Popcorn Bucket Held in Paws while Watching F4 Thailand */}
        {teddyHasPopcorn && (
          <group position={[-0.08, 0.2, 0.24]} scale={0.55}>
            <mesh>
              <cylinderGeometry args={[0.18, 0.13, 0.34, 12]} />
              <meshStandardMaterial color="#E85D75" roughness={0.4} />
            </mesh>
            <mesh position={[0, 0.2, 0]}>
              <sphereGeometry args={[0.15, 10, 10]} />
              <meshStandardMaterial color="#FCE9C2" roughness={0.8} />
            </mesh>
          </group>
        )}

        {/* Cute Excited Heart Reaction while Watching F4 Thailand */}
        <Text
          ref={cinemaHeartRef}
          position={[0, 0.72, 0.06]}
          fontSize={0.14}
          color="#E85D75"
          anchorX="center"
          visible={false}
        >
          ♡
        </Text>
      </group>

      {/* Cozy Small Blanket Pulled Over Sleeping Teddy */}
      <RoundedBox
        ref={blanketRef}
        args={[0.28, 0.09, 0.3]}
        radius={0.035}
        position={[SLEEPY_BED_POS.x + 0.14, SLEEPY_BED_POS.y + 0.03, SLEEPY_BED_POS.z]}
        material={materials.blanket}
        visible={false}
      />

      {/* Tiny Floating "Z z Z" Letters Above Sleeping Teddy */}
      <Text ref={z1Ref} position={[SLEEPY_BED_POS.x - 0.34, SLEEPY_BED_POS.y + 0.28, SLEEPY_BED_POS.z + 0.06]} fontSize={0.085} color="#D6B98C" anchorX="center" visible={false}>
        Z
      </Text>
      <Text ref={z2Ref} position={[SLEEPY_BED_POS.x - 0.32, SLEEPY_BED_POS.y + 0.4, SLEEPY_BED_POS.z + 0.06]} fontSize={0.068} color="#F5C85C" anchorX="center" visible={false}>
        z
      </Text>
      <Text ref={z3Ref} position={[SLEEPY_BED_POS.x - 0.35, SLEEPY_BED_POS.y + 0.52, SLEEPY_BED_POS.z + 0.06]} fontSize={0.055} color="#FFF9EC" anchorX="center" visible={false}>
        Z
      </Text>
    </group>
  );
});

/**
 * Central Completion Gift Box revealed once all 4 destinations are visited.
 */
const CentralCompletionGift = memo(function CentralCompletionGift({ visible, onOpen }) {
  const lidRef = useRef(null);
  const [opened, setOpened] = useState(false);

  useFrame((_, delta) => {
    if (!lidRef.current) return;
    const targetRot = opened ? -1.4 : 0;
    lidRef.current.rotation.x = THREE.MathUtils.lerp(lidRef.current.rotation.x, targetRot, 1 - Math.exp(-5 * delta));
  });

  if (!visible) return null;

  return (
    <group
      position={[0, -0.62, -83.5]}
      onClick={(e) => {
        e.stopPropagation();
        setOpened(true);
        onOpen?.();
      }}
    >
      <RoundedBox args={[0.62, 0.42, 0.62]} radius={0.04} position={[0, 0.21, 0]}>
        <meshStandardMaterial color="#E85D75" roughness={0.42} />
      </RoundedBox>
      <group ref={lidRef} position={[0, 0.44, -0.3]}>
        <RoundedBox args={[0.68, 0.12, 0.68]} radius={0.03} position={[0, 0.04, 0.3]}>
          <meshStandardMaterial color="#F5C85C" roughness={0.32} metalness={0.35} />
        </RoundedBox>
      </group>
      {opened && (
        <pointLight position={[0, 0.85, 0]} color="#F5C85C" intensity={2.2} distance={5} decay={2} />
      )}
      <Text position={[0, 0.82, 0]} fontSize={0.1} color="#365B43" anchorX="center">
        {opened ? 'World Explored! ❤️' : 'Tap Your Gift 🎁'}
      </Text>
    </group>
  );
});

/**
 * Phase 6 3D Scene: "Akshi's Little Adventure World"
 */
export default function LittleWorldUniverse() {
  const {
    currentPhase,
    activeWorldZone,
    visitedWorldZones,
    enterWorldZone,
    showWorldMessage,
    isAudioEnabled,
  } = useExperience();
  const { isMobile } = useViewport();

  const isPhaseActive = currentPhase === PHASES.LITTLE_WORLD;
  const activeZoneObj = WORLD_ZONES.find((z) => z.id === activeWorldZone) || null;
  const allVisited = visitedWorldZones.length >= WORLD_ZONES.length;

  const phoneScrollRef = useRef(0);
  const [isPhoneScrolling, setIsPhoneScrolling] = useState(true);
  const [teddyHasPopcorn, setTeddyHasPopcorn] = useState(false);

  const pathwayGeometries = useMemo(() => {
    return WORLD_ZONES.map((zone) => {
      const end = new THREE.Vector3(zone.portalPosition[0], -0.78, zone.portalPosition[2]);
      const mid = HUB_POS.clone().lerp(end, 0.5);
      mid.y = -0.78;
      mid.z += 0.65;
      const curve = new THREE.CatmullRomCurve3([
        new THREE.Vector3(HUB_POS.x, -0.78, HUB_POS.z),
        mid,
        end,
      ]);
      return new THREE.TubeGeometry(curve, 24, 0.12, 6, false);
    });
  }, []);

  return (
    <group>
      {/* Central Garden Hub */}
      <mesh position={[0, -0.76, -83.5]} receiveShadow>
        <cylinderGeometry args={[1.65, 1.8, 0.12, 28]} />
        <meshStandardMaterial color="#FFF9EC" roughness={0.78} />
      </mesh>

      {/* Curved Pathways Connecting All 4 Worlds */}
      {pathwayGeometries.map((geo, idx) => (
        <mesh key={idx} geometry={geo}>
          <meshStandardMaterial color="#D6B98C" roughness={0.82} />
        </mesh>
      ))}

      {/* All 4 Connected Miniature Worlds */}
      {(!isMobile || activeWorldZone === null || activeWorldZone === 'sleepy-kingdom') && (
        <SleepyKingdom
          position={WORLD_ZONES[0].portalPosition}
          isFocused={isPhaseActive && activeWorldZone === 'sleepy-kingdom'}
          onSelectZone={() => enterWorldZone('sleepy-kingdom')}
        />
      )}
      {(!isMobile || activeWorldZone === null || activeWorldZone === 'phone-world') && (
        <PhoneWorld
          position={WORLD_ZONES[1].portalPosition}
          isFocused={isPhaseActive && activeWorldZone === 'phone-world'}
          scrollOffsetRef={phoneScrollRef}
          isScrollingActive={isPhoneScrolling}
          onTogglePhoneScroll={() => setIsPhoneScrolling((prev) => !prev)}
          onSelectZone={() => enterWorldZone('phone-world')}
        />
      )}
      {(!isMobile || activeWorldZone === null || activeWorldZone === 'series-cinema') && (
        <SeriesCinema
          position={WORLD_ZONES[2].portalPosition}
          isFocused={isPhaseActive && activeWorldZone === 'series-cinema'}
          teddyHasPopcorn={teddyHasPopcorn}
          onSelectZone={() => enterWorldZone('series-cinema')}
        />
      )}
      {(!isMobile || activeWorldZone === null || activeWorldZone === 'little-things') && (
        <LittleThingsGarden
          position={WORLD_ZONES[3].portalPosition}
          isFocused={isPhaseActive && activeWorldZone === 'little-things'}
          onSelectZone={() => enterWorldZone('little-things')}
        />
      )}

      {/* Single Shared Teddy Bear & Vintage Bicycle */}
      <AdventureTeddyBike
        isPhaseActive={isPhaseActive}
        activeZone={activeZoneObj}
        isAudioEnabled={isAudioEnabled}
        showWorldMessage={showWorldMessage}
        phoneScrollRef={phoneScrollRef}
        isPhoneScrolling={isPhoneScrolling}
        teddyHasPopcorn={teddyHasPopcorn}
        setTeddyHasPopcorn={setTeddyHasPopcorn}
      />

      {/* Completion Gift Appears Only After All 4 Destinations Are Visited */}
      <CentralCompletionGift
        visible={isPhaseActive && allVisited && activeWorldZone === null}
        onOpen={() =>
          showWorldMessage(
            "Akshi's Little World ✨",
            'Konjam sleep, konjam phone, neraya series... and lots of little things that make you YOU! ❤️',
            '#D6B779'
          )
        }
      />

      <pointLight
        position={[0, 3.2, -82.5]}
        color={THEME.colors.warmSunlight}
        intensity={1.3}
        distance={22}
        decay={2}
      />
    </group>
  );
}
