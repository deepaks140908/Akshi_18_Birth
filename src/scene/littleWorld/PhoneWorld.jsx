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
const PhoneWorld = memo(function PhoneWorld({ position = [0, 0, -84] }) {
  const { showWorldMessage } = useExperience();
  const prefersReducedMotion = useReducedMotion();

  const [unlocked, setUnlocked] = useState(true);
  const [charging, setCharging] = useState(true);

  const phoneRef = useRef();
  const appsRef = useRef();

  useFrame(({ clock }) => {
    if (prefersReducedMotion) return;
    const t = clock.getElapsedTime();
    if (phoneRef.current) {
      phoneRef.current.position.y = 0.72 + Math.sin(t * 1.1) * 0.05;
    }
    if (appsRef.current) {
      appsRef.current.position.y = Math.sin(t * 1.3) * 0.04;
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
      '#75B9A7'
    );
  };

  const appPositions = [
    [-1.15, 1.1, 0.2],
    [1.15, 1.1, 0.2],
    [-1.2, 0.35, 0.35],
    [1.2, 0.35, 0.35],
  ];

  return (
    <group position={position}>
      {/* Reflective Platform */}
      <mesh position={[0, -0.35, 0]} receiveShadow>
        <cylinderGeometry args={[2.25, 1.95, 0.26, 32]} />
        <meshStandardMaterial color="#102A2A" roughness={0.35} metalness={0.4} />
      </mesh>

      {/* Large 3D Smartphone */}
      <group ref={phoneRef} position={[0, 0.72, 0]} rotation={[-0.08, 0, 0]}>
        <RoundedBox args={[0.96, 1.72, 0.1]} radius={0.08} castShadow>
          <meshStandardMaterial color="#174B45" metalness={0.65} roughness={0.25} />
        </RoundedBox>

        {/* Interactive Screen */}
        <mesh position={[0, 0, 0.052]} onClick={handleScreenClick}>
          <planeGeometry args={[0.84, 1.56]} />
          <meshStandardMaterial
            color={unlocked ? '#102A2A' : '#071C1B'}
            emissive={unlocked ? '#548CCB' : '#174B45'}
            emissiveIntensity={unlocked ? 0.35 : 0.12}
          />
        </mesh>

        <Text position={[0, 0.25, 0.06]} fontSize={0.11} color="#F3EDE2" anchorX="center">
          {unlocked ? '9:41 PM' : 'LOCKED'}
        </Text>
        <Text position={[0, -0.05, 0.06]} fontSize={0.065} color="#A5E6D3" anchorX="center">
          {unlocked ? 'Tap screen to lock' : 'Tap screen to unlock'}
        </Text>

        {/* Cute Charging Pill */}
        <group position={[0, -0.96, 0]} onClick={handleChargeClick}>
          <RoundedBox args={[0.42, 0.14, 0.08]} radius={0.04}>
            <meshStandardMaterial
              color="#75B9A7"
              emissive={charging ? '#75B9A7' : '#000000'}
              emissiveIntensity={charging ? 0.9 : 0}
              toneMapped={false}
            />
          </RoundedBox>
        </group>
      </group>

      {/* Floating App Icons */}
      <group ref={appsRef}>
        {PHONE_APPS.map((app, idx) => (
          <group
            key={app.id}
            position={appPositions[idx]}
            onClick={(e) => {
              e.stopPropagation();
              showWorldMessage(app.label, app.message, app.color);
            }}
          >
            <RoundedBox args={[0.38, 0.38, 0.1]} radius={0.08} castShadow>
              <meshStandardMaterial
                color={app.color}
                emissive={app.color}
                emissiveIntensity={0.35}
                roughness={0.25}
              />
            </RoundedBox>
            <Text position={[0, -0.28, 0]} fontSize={0.075} color="#F3EDE2" anchorX="center">
              {app.label}
            </Text>
          </group>
        ))}
      </group>

      <pointLight position={[0, 1.8, 1.4]} color="#548CCB" intensity={1.5} distance={8} decay={2} />
    </group>
  );
});

export default PhoneWorld;
