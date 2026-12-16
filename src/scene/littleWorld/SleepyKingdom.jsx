import { memo, useMemo, useRef, useState } from 'react';
import { useFrame } from '@react-three/fiber';
import { RoundedBox, Text } from '@react-three/drei';
import * as THREE from 'three';
import { SLEEPY_MESSAGES } from '../../data/littleWorld';
import { useExperience } from '../../context/ExperienceContext';
import { useReducedMotion } from '../../hooks/useReducedMotion';
import { createSeededRandom } from '../../utils/random';

/**
 * Zone 1: Sleepy Kingdom — Dreamy nighttime island with floating bed,
 * clickable pillow, sleeping character, glowing moon, clouds, stars, and fireflies.
 */
const SleepyKingdom = memo(function SleepyKingdom({ position = [0, 0, -84] }) {
  const { showWorldMessage } = useExperience();
  const prefersReducedMotion = useReducedMotion();

  const [dreamyNight, setDreamyNight] = useState(false);
  const [pillowFloating, setPillowFloating] = useState(false);
  const [msgIdx, setMsgIdx] = useState(0);

  const pillowRef = useRef();
  const cloudsRef = useRef();
  const firefliesRef = useRef();

  const fireflyGeo = useMemo(() => {
    const rand = createSeededRandom(601);
    const count = 24;
    const pos = new Float32Array(count * 3);
    for (let i = 0; i < count; i++) {
      pos[i * 3] = (rand() - 0.5) * 4.2;
      pos[i * 3 + 1] = 0.2 + rand() * 1.8;
      pos[i * 3 + 2] = (rand() - 0.5) * 3.4;
    }
    const geo = new THREE.BufferGeometry();
    geo.setAttribute('position', new THREE.BufferAttribute(pos, 3));
    return geo;
  }, []);

  useFrame(({ clock }, delta) => {
    if (prefersReducedMotion) return;
    const t = clock.getElapsedTime();

    if (pillowRef.current) {
      const targetY = pillowFloating ? 0.42 + Math.sin(t * 2.5) * 0.08 : 0.24;
      pillowRef.current.position.y = THREE.MathUtils.lerp(
        pillowRef.current.position.y,
        targetY,
        1 - Math.exp(-5 * delta)
      );
    }
    if (cloudsRef.current) {
      cloudsRef.current.rotation.y = Math.sin(t * 0.25) * 0.06;
    }
    if (firefliesRef.current) {
      firefliesRef.current.rotation.y = t * 0.14;
    }
  });

  const handleCharacterClick = (e) => {
    e.stopPropagation();
    const next = (msgIdx + 1) % SLEEPY_MESSAGES.length;
    setMsgIdx(next);
    showWorldMessage('Sleepy Kingdom 😴', SLEEPY_MESSAGES[msgIdx], '#9670BD');
  };

  const handleMoonClick = (e) => {
    e.stopPropagation();
    setDreamyNight((prev) => !prev);
    showWorldMessage(
      'Dreamy Moonlight 🌙',
      dreamyNight
        ? 'Soft twilight returned to Sleepy Kingdom.'
        : 'Deep dreamy night atmosphere activated!',
      '#A5E6D3'
    );
  };

  const handlePillowClick = (e) => {
    e.stopPropagation();
    setPillowFloating((prev) => !prev);
    showWorldMessage(
      'Cloud Pillow ☁️',
      'The softest pillow in the universe — zero alarms allowed!',
      '#FAD2DC'
    );
  };

  return (
    <group position={position}>
      {/* Island Base */}
      <mesh position={[0, -0.35, 0]} receiveShadow>
        <cylinderGeometry args={[2.3, 2.0, 0.28, 32]} />
        <meshStandardMaterial color="#102A2A" roughness={0.45} metalness={0.25} />
      </mesh>

      {/* Floating Bed */}
      <group position={[0, 0.05, 0]}>
        <RoundedBox args={[1.65, 0.22, 1.25]} radius={0.05} castShadow receiveShadow>
          <meshStandardMaterial color="#174B45" roughness={0.4} />
        </RoundedBox>
        {/* Cozy Pastel Blanket */}
        <RoundedBox args={[1.22, 0.12, 1.16]} radius={0.04} position={[0.16, 0.14, 0]}>
          <meshStandardMaterial color="#9670BD" roughness={0.65} />
        </RoundedBox>

        {/* Clickable Soft Pillow */}
        <group ref={pillowRef} position={[-0.52, 0.24, 0]} onClick={handlePillowClick}>
          <RoundedBox args={[0.38, 0.14, 0.72]} radius={0.05} castShadow>
            <meshStandardMaterial color="#FAD2DC" roughness={0.6} />
          </RoundedBox>
        </group>

        {/* Clickable Cute Sleeping Character */}
        <group position={[-0.2, 0.3, 0]} onClick={handleCharacterClick}>
          <mesh castShadow>
            <sphereGeometry args={[0.19, 16, 16]} />
            <meshStandardMaterial color="#FFE6D5" roughness={0.5} />
          </mesh>
          <Text position={[0.18, 0.28, 0.1]} fontSize={0.14} color="#D6B98C">
            zZ
          </Text>
        </group>
      </group>

      {/* Clickable Glowing Moon */}
      <group position={[-1.4, 1.65, -1.1]} onClick={handleMoonClick}>
        <mesh>
          <torusGeometry args={[0.36, 0.11, 12, 28, Math.PI * 1.4]} />
          <meshStandardMaterial
            color="#F3EDE2"
            emissive="#A5E6D3"
            emissiveIntensity={dreamyNight ? 1.4 : 0.75}
            toneMapped={false}
          />
        </mesh>
      </group>

      {/* Dreamy Clouds & Floating Stars */}
      <group ref={cloudsRef}>
        {[
          [-1.35, 0.55, 0.55],
          [1.45, 0.75, -0.4],
        ].map(([x, y, z], idx) => (
          <group key={idx} position={[x, y, z]}>
            <mesh>
              <sphereGeometry args={[0.24, 12, 12]} />
              <meshStandardMaterial color="#E6DAF7" roughness={0.7} />
            </mesh>
            <mesh position={[0.2, -0.04, 0]}>
              <sphereGeometry args={[0.18, 12, 12]} />
              <meshStandardMaterial color="#E6DAF7" roughness={0.7} />
            </mesh>
          </group>
        ))}

        {[
          [0.9, 1.55, -0.8],
          [-0.6, 1.45, -0.9],
          [1.2, 1.15, 0.6],
        ].map((pos, idx) => (
          <mesh key={idx} position={pos}>
            <octahedronGeometry args={[0.09, 0]} />
            <meshStandardMaterial
              color="#D6B98C"
              emissive="#D6B98C"
              emissiveIntensity={dreamyNight ? 1.3 : 0.7}
              toneMapped={false}
            />
          </mesh>
        ))}
      </group>

      {/* Tiny Fireflies */}
      <points ref={firefliesRef} geometry={fireflyGeo}>
        <pointsMaterial
          color={dreamyNight ? '#A5E6D3' : '#D6B98C'}
          size={0.055}
          transparent
          opacity={0.8}
          depthWrite={false}
        />
      </points>

      {/* Zone Lighting */}
      <pointLight
        position={[-1.0, 2.0, -0.5]}
        color={dreamyNight ? '#9670BD' : '#A5E6D3'}
        intensity={dreamyNight ? 2.2 : 1.3}
        distance={8}
        decay={2}
      />
    </group>
  );
});

export default SleepyKingdom;
