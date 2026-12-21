import { memo, useRef, useState } from 'react';
import { useFrame } from '@react-three/fiber';
import { RoundedBox, Text } from '@react-three/drei';
import { PHONE_APPS } from '../../data/littleWorld';
import { useExperience } from '../../context/ExperienceContext';
import { useReducedMotion } from '../../hooks/useReducedMotion';

/**
 * Zone 2: Her Phone World — Large floating 3D smartphone with lock/unlock screen,
 * clickable floating app icons, notification bubbles, and cute charging pulse.
 */
const PhoneWorld = memo(function PhoneWorld({
  position = [-2.6, -0.82, -87.6],
  isFocused = true,
  onSelectZone,
}) {
  const { showWorldMessage } = useExperience();
  const prefersReducedMotion = useReducedMotion();

  const [unlocked, setUnlocked] = useState(true);
  const [charging, setCharging] = useState(true);
  const [activeAppId, setActiveAppId] = useState(null);

  const phoneRef = useRef();
  const appsRef = useRef();

  useFrame(({ clock }) => {
    if (!isFocused || prefersReducedMotion) return;
    const t = clock.getElapsedTime();
    if (phoneRef.current) {
      phoneRef.current.position.y = 0.92 + Math.sin(t * 1.1) * 0.05;
    }
    if (appsRef.current) {
      appsRef.current.position.y = 0.2 + Math.sin(t * 1.3) * 0.04;
    }
  });

  const handleScreenClick = (e) => {
    e.stopPropagation();
    const next = !unlocked;
    setUnlocked(next);
    showWorldMessage(
      next ? 'Screen Unlocked ✨' : 'Screen Locked 🔒',
      next
        ? 'Welcome back! Ready for more series and cute widgets?'
        : 'Time to give your eyes a little break, ma!',
      '#548CCB'
    );
  };

  const handleChargeClick = (e) => {
    e.stopPropagation();
    setCharging((prev) => !prev);
    showWorldMessage(
      'Battery Boost ⚡',
      charging
        ? 'Charging paused — 100% friendship energy already!'
        : 'Super cute charging mode activated! ⚡',
      '#E7CC91'
    );
  };

  const appPositions = [
    [-1.15, 1.1, 0.2],
    [1.15, 1.1, 0.2],
    [-1.2, 0.35, 0.35],
    [1.2, 0.35, 0.35],
  ];

  return (
    <group
      position={position}
      onClick={(e) => {
        if (!isFocused && onSelectZone) {
          e.stopPropagation();
          onSelectZone();
        }
      }}
    >
      {/* Meadow Stone Platform */}
      <mesh position={[0, 0.08, 0]} receiveShadow>
        <cylinderGeometry args={[2.15, 2.25, 0.18, 28]} />
        <meshStandardMaterial color="#A5CF85" roughness={0.78} />
      </mesh>
      <mesh position={[0, 0.18, 0]} rotation={[Math.PI / 2, 0, 0]}>
        <torusGeometry args={[2.12, 0.03, 6, 36]} />
        <meshStandardMaterial color="#916544" roughness={0.7} />
      </mesh>

      {/* Large 3D Smartphone */}
      <group ref={phoneRef} position={[0, 0.72, 0]} rotation={[-0.08, 0, 0]}>
        <RoundedBox args={[0.96, 1.72, 0.1]} radius={0.08} castShadow>
          <meshStandardMaterial color="#1C1922" metalness={0.65} roughness={0.25} />
        </RoundedBox>

        {/* Interactive Screen */}
        <mesh position={[0, 0, 0.052]} onClick={handleScreenClick}>
          <planeGeometry args={[0.84, 1.56]} />
          <meshStandardMaterial
            color={unlocked ? '#15141A' : '#09090D'}
            emissive={unlocked ? '#B97872' : '#542B39'}
            emissiveIntensity={unlocked ? 0.35 : 0.12}
          />
        </mesh>

        <Text position={[0, 0.25, 0.06]} fontSize={0.11} color="#F6EBDD" anchorX="center">
          {unlocked ? '9:41 PM' : 'LOCKED'}
        </Text>
        <Text position={[0, -0.05, 0.06]} fontSize={0.065} color="#D6B779" anchorX="center">
          {unlocked ? 'Tap screen to lock' : 'Tap screen to unlock'}
        </Text>

        {/* Cute Charging Pill */}
        <group position={[0, -0.96, 0]} onClick={handleChargeClick}>
          <RoundedBox args={[0.42, 0.14, 0.08]} radius={0.04}>
            <meshStandardMaterial
              color="#D6B779"
              emissive={charging ? '#D6B779' : '#000000'}
              emissiveIntensity={charging ? 0.9 : 0}
              toneMapped={false}
            />
          </RoundedBox>
        </group>
      </group>

      {/* Floating App Icons */}
      <group ref={appsRef}>
        {PHONE_APPS.map((app, idx) => {
          const isPopped = activeAppId === app.id;
          return (
            <group
              key={app.id}
              position={appPositions[idx]}
              scale={isPopped ? 1.22 : 1}
              onClick={(e) => {
                e.stopPropagation();
                setActiveAppId(app.id);
                showWorldMessage(app.label, app.message, app.color);
              }}
            >
              <RoundedBox args={[0.38, 0.38, 0.1]} radius={0.08}>
                <meshStandardMaterial
                  color={app.color}
                  emissive={app.color}
                  emissiveIntensity={isPopped ? 0.65 : 0.35}
                  roughness={0.25}
                />
              </RoundedBox>
              <Text position={[0, -0.28, 0]} fontSize={0.075} color="#365B43" anchorX="center">
                {app.label}
              </Text>
            </group>
          );
        })}
      </group>

      <pointLight position={[0, 1.8, 1.4]} color="#548CCB" intensity={1.5} distance={8} decay={2} />
    </group>
  );
});

export default PhoneWorld;
