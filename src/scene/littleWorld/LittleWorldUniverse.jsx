import { lazy, Suspense, useRef } from 'react';
import { useFrame } from '@react-three/fiber';
import { Text } from '@react-three/drei';
import { THEME } from '../../config/theme';
import { PHASES } from '../../config/phases';
import { WORLD_ZONES } from '../../data/littleWorld';
import { useExperience } from '../../context/ExperienceContext';
import { useReducedMotion } from '../../hooks/useReducedMotion';
import RoyalMascot3D from '../shared/RoyalMascot3D';

const SleepyKingdom = lazy(() => import('./SleepyKingdom'));
const PhoneWorld = lazy(() => import('./PhoneWorld'));
const SeriesCinema = lazy(() => import('./SeriesCinema'));
const LittleThingsGarden = lazy(() => import('./LittleThingsGarden'));

/**
 * Phase 6 3D Scene: "Akshi's Little World"
 * Renders the central floating island with 4 identifiable portals when in overview,
 * and lazy-loads only the single active miniature 3D environment when selected.
 */
export default function LittleWorldUniverse() {
  const { currentPhase, activeWorldZone, enterWorldZone } = useExperience();
  const prefersReducedMotion = useReducedMotion();
  const portalsRef = useRef();

  const isPhaseActive = currentPhase === PHASES.LITTLE_WORLD;

  useFrame(({ clock }) => {
    if (!portalsRef.current || prefersReducedMotion || activeWorldZone !== null) return;
    const t = clock.getElapsedTime();
    portalsRef.current.position.y = Math.sin(t * 0.9) * 0.04;
  });

  return (
    <group>
      {/* Central Floating Island Overview (4 identifiable zone portals) */}
      {(!isPhaseActive || activeWorldZone === null) && (
        <group>
          <mesh position={[0, -0.42, -84.0]} receiveShadow>
            <cylinderGeometry args={[3.4, 2.9, 0.34, 36]} />
            <meshStandardMaterial color={THEME.colors.deepEmerald} roughness={0.35} metalness={0.3} />
          </mesh>
          <mesh position={[0, -0.24, -84.0]} rotation={[Math.PI / 2, 0, 0]}>
            <torusGeometry args={[3.35, 0.02, 8, 64]} />
            <meshStandardMaterial
              color={THEME.colors.champagneGold}
              emissive={THEME.colors.champagneGold}
              emissiveIntensity={0.65}
              toneMapped={false}
            />
          </mesh>

          <group ref={portalsRef}>
            {WORLD_ZONES.map((zone) => (
              <group
                key={zone.id}
                position={zone.portalPosition}
                onPointerOver={(e) => {
                  if (!isPhaseActive) return;
                  e.stopPropagation();
                  document.body.style.cursor = 'pointer';
                }}
                onPointerOut={() => {
                  document.body.style.cursor = 'auto';
                }}
                onClick={(e) => {
                  if (!isPhaseActive) return;
                  e.stopPropagation();
                  enterWorldZone(zone.id);
                }}
              >
                <mesh castShadow>
                  <octahedronGeometry args={[0.26, 0]} />
                  <meshStandardMaterial
                    color={zone.accentColor}
                    emissive={zone.accentColor}
                    emissiveIntensity={0.75}
                    toneMapped={false}
                  />
                </mesh>
                <mesh position={[0, -0.28, 0]} rotation={[Math.PI / 2, 0, 0]}>
                  <torusGeometry args={[0.36, 0.015, 8, 24]} />
                  <meshStandardMaterial color={THEME.colors.champagneGold} />
                </mesh>
                <Text
                  position={[0, -0.45, 0.25]}
                  fontSize={0.1}
                  color={THEME.colors.textMain}
                  anchorX="center"
                  maxWidth={1.3}
                  textAlign="center"
                >
                  {`${zone.number} · ${zone.title}`}
                </Text>
              </group>
            ))}
          </group>

          {/* Occasional Cute Mascot Appearance on Central Island */}
          <RoyalMascot3D
            visible={isPhaseActive && activeWorldZone === null}
            mode="little_world"
            position={[0, -0.25, -83.1]}
            scale={0.58}
          />
        </group>
      )}

      {/* Lazy-Loaded Single Active Miniature Environment */}
      {isPhaseActive && activeWorldZone !== null && (
        <Suspense fallback={null}>
          {activeWorldZone === 'sleepy-kingdom' && <SleepyKingdom />}
          {activeWorldZone === 'phone-world' && <PhoneWorld />}
          {activeWorldZone === 'series-cinema' && <SeriesCinema />}
          {activeWorldZone === 'little-things' && <LittleThingsGarden />}
        </Suspense>
      )}

      <pointLight
        position={[0, 3.0, -82.5]}
        color={THEME.colors.emeraldHighlight}
        intensity={1.35}
        distance={16}
        decay={2}
      />
    </group>
  );
}
