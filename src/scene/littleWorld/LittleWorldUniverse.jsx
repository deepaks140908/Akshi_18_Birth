import { memo, useMemo, useRef, useState } from 'react';
import { useFrame } from '@react-three/fiber';
import { RoundedBox, Text } from '@react-three/drei';
import * as THREE from 'three';
import { THEME } from '../../config/theme';
import { PHASES } from '../../config/phases';
import { WORLD_ZONES } from '../../data/littleWorld';
import { useExperience } from '../../context/ExperienceContext';
import { useReducedMotion } from '../../hooks/useReducedMotion';
import { useViewport } from '../../hooks/useViewport';
import SleepyKingdom from './SleepyKingdom';
import PhoneWorld from './PhoneWorld';
import SeriesCinema from './SeriesCinema';
import LittleThingsGarden from './LittleThingsGarden';

const HUB_POS = new THREE.Vector3(0, -0.82, -83.5);

/**
 * Rabbit + Parked/Riding Bicycle inside Akshi's Little Adventure World.
 * Rides along the curved pathways between destinations; slows & parks
 * beside the selected zone, and hops back on when leaving.
 */
const AdventureBikeCompanion = memo(function AdventureBikeCompanion({
  isPhaseActive,
  activeZone,
}) {
  const groupRef = useRef(null);
  const wheelFrontRef = useRef(null);
  const wheelRearRef = useRef(null);
  const earLRef = useRef(null);
  const earRRef = useRef(null);
  const prefersReducedMotion = useReducedMotion();

  const currentPosRef = useRef(new THREE.Vector3(0, -0.82, -82.0));
  const orbitAngleRef = useRef(0);

  const materials = useMemo(
    () => ({
      fur: new THREE.MeshStandardMaterial({ color: '#FFFDF8', roughness: 0.78 }),
      scarf: new THREE.MeshStandardMaterial({ color: THEME.colors.flowerYellow, roughness: 0.55 }),
      frame: new THREE.MeshStandardMaterial({ color: THEME.colors.deepForest, roughness: 0.45 }),
      gold: new THREE.MeshStandardMaterial({ color: THEME.colors.champagneGold, metalness: 0.65, roughness: 0.3 }),
      tire: new THREE.MeshStandardMaterial({ color: '#333834', roughness: 0.85 }),
    }),
    []
  );

  useFrame(({ clock }, delta) => {
    if (!isPhaseActive || !groupRef.current) return;
    const dt = Math.min(delta, 0.05);
    const t = clock.getElapsedTime();

    let targetPos;
    let isMoving = false;

    if (activeZone) {
      targetPos = new THREE.Vector3(...activeZone.bikeParkPosition);
      isMoving = currentPosRef.current.distanceTo(targetPos) > 0.14;
    } else {
      orbitAngleRef.current += dt * (prefersReducedMotion ? 0.1 : 0.42);
      const a = orbitAngleRef.current;
      targetPos = new THREE.Vector3(
        Math.sin(a) * 2.55,
        -0.82,
        -83.6 + Math.cos(a) * 2.15
      );
      isMoving = true;
    }

    const prev = currentPosRef.current.clone();
    const smooth = prefersReducedMotion ? 1 : 1 - Math.exp(-(activeZone ? 2.4 : 4.5) * dt);
    currentPosRef.current.lerp(targetPos, smooth);
    const dist = currentPosRef.current.distanceTo(prev);

    groupRef.current.position.copy(currentPosRef.current);
    if (dist > 0.002) {
      const look = currentPosRef.current.clone().add(currentPosRef.current.clone().sub(prev));
      groupRef.current.lookAt(look);
    }

    const wheelRot = (dist / 0.18) * 1.4;
    if (wheelFrontRef.current) wheelFrontRef.current.rotation.x += wheelRot;
    if (wheelRearRef.current) wheelRearRef.current.rotation.x += wheelRot;

    if (earLRef.current && earRRef.current && !prefersReducedMotion) {
      const bounce = isMoving ? Math.sin(t * 10) * 0.1 : Math.sin(t * 2.4) * 0.04;
      earLRef.current.rotation.z = 0.14 + bounce;
      earRRef.current.rotation.z = -0.14 - bounce;
    }
  });

  if (!isPhaseActive) return null;

  return (
    <group ref={groupRef} position={[0, -0.82, -82.0]} scale={0.78}>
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
      {/* Cute Rabbit Rider */}
      <group position={[0, 0.56, -0.06]}>
        <mesh position={[0, 0.16, 0]} material={materials.fur}>
          <sphereGeometry args={[0.15, 12, 10]} />
        </mesh>
        <mesh position={[0, 0.31, 0.02]} rotation={[Math.PI / 2, 0, 0]} material={materials.scarf}>
          <torusGeometry args={[0.11, 0.024, 6, 14]} />
        </mesh>
        <mesh position={[0, 0.44, 0.04]} material={materials.fur}>
          <sphereGeometry args={[0.16, 12, 10]} />
        </mesh>
        <mesh ref={earLRef} position={[-0.07, 0.66, 0.02]} rotation={[0, 0, 0.14]} material={materials.fur}>
          <capsuleGeometry args={[0.036, 0.18, 4, 6]} />
        </mesh>
        <mesh ref={earRRef} position={[0.07, 0.66, 0.02]} rotation={[0, 0, -0.14]} material={materials.fur}>
          <capsuleGeometry args={[0.036, 0.18, 4, 6]} />
        </mesh>
      </group>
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
 * Connected 3D meadow map showing all 4 destinations linked by curved pathways,
 * an integrated bicycle rabbit companion, smooth camera travel, and a
 * central completion gift once all 4 worlds are visited.
 */
export default function LittleWorldUniverse() {
  const {
    currentPhase,
    activeWorldZone,
    visitedWorldZones,
    enterWorldZone,
    showWorldMessage,
  } = useExperience();
  const { isMobile } = useViewport();

  const isPhaseActive = currentPhase === PHASES.LITTLE_WORLD;
  const activeZoneObj = WORLD_ZONES.find((z) => z.id === activeWorldZone) || null;
  const allVisited = visitedWorldZones.length >= WORLD_ZONES.length;

  // Curved wooden/stone connecting pathways from Central Hub to each of the 4 destinations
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

      {/* All 4 Connected Miniature Worlds (on mobile focused view, only render active or overview) */}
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
          onSelectZone={() => enterWorldZone('phone-world')}
        />
      )}
      {(!isMobile || activeWorldZone === null || activeWorldZone === 'series-cinema') && (
        <SeriesCinema
          position={WORLD_ZONES[2].portalPosition}
          isFocused={isPhaseActive && activeWorldZone === 'series-cinema'}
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

      {/* Integrated Rabbit Bicycle Companion */}
      <AdventureBikeCompanion isPhaseActive={isPhaseActive} activeZone={activeZoneObj} />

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
