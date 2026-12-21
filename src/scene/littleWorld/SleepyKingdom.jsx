import { memo, useMemo, useRef, useState } from 'react';
import { useFrame } from '@react-three/fiber';
import { RoundedBox, Text } from '@react-three/drei';
import * as THREE from 'three';
import { SLEEPY_MESSAGES } from '../../data/littleWorld';
import { useExperience } from '../../context/ExperienceContext';
import { useReducedMotion } from '../../hooks/useReducedMotion';
import { createSeededRandom } from '../../utils/random';
import { getFabricTexture, getWoodTexture } from '../../utils/proceduralTextures';
import { RealisticTeddy3D, Star5Point3D } from '../shared/RealisticModels';

/**
 * Zone 1: Sleepy Kingdom — Dreamy nighttime island with floating bed,
 * clickable pillow, sleeping character, glowing moon, clouds, stars, and fireflies.
 */
const SleepyKingdom = memo(function SleepyKingdom({
  position = [-5.2, -0.82, -82.0],
  isFocused = true,
  onSelectZone,
}) {
  const { showWorldMessage } = useExperience();
  const prefersReducedMotion = useReducedMotion();

  const [dreamyNight, setDreamyNight] = useState(false);
  const [pillowFloating, setPillowFloating] = useState(false);
  const [rabbitOnBed, setRabbitOnBed] = useState(false);
  const [msgIdx, setMsgIdx] = useState(0);

  const pillowRef = useRef();
  const bedRabbitRef = useRef();
  const cloudsRef = useRef();
  const firefliesRef = useRef();
  const woodTex = useMemo(() => getWoodTexture(), []);
  const duvetTex = useMemo(() => getFabricTexture('#9670BD'), []);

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
    if (!isFocused || prefersReducedMotion) return;
    const t = clock.getElapsedTime();

    if (pillowRef.current) {
      const targetY = pillowFloating ? 0.42 + Math.sin(t * 2.5) * 0.08 : 0.24;
      pillowRef.current.position.y = THREE.MathUtils.lerp(
        pillowRef.current.position.y,
        targetY,
        1 - Math.exp(-5 * delta)
      );
    }
    if (bedRabbitRef.current) {
      const targetPos = rabbitOnBed ? [-0.25, 0.34, 0] : [0.95, 0.14, 0.55];
      const smooth = 1 - Math.exp(-5 * delta);
      bedRabbitRef.current.position.x = THREE.MathUtils.lerp(bedRabbitRef.current.position.x, targetPos[0], smooth);
      bedRabbitRef.current.position.y = THREE.MathUtils.lerp(bedRabbitRef.current.position.y, targetPos[1], smooth);
      bedRabbitRef.current.position.z = THREE.MathUtils.lerp(bedRabbitRef.current.position.z, targetPos[2], smooth);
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
      '#F4DFA9'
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
    <group
      position={position}
      onClick={(e) => {
        if (!isFocused && onSelectZone) {
          e.stopPropagation();
          onSelectZone();
        }
      }}
    >
      {/* Meadow Stone & Wood Terrace Base */}
      <mesh position={[0, 0.08, 0]} receiveShadow>
        <cylinderGeometry args={[2.15, 2.25, 0.18, 28]} />
        <meshStandardMaterial color="#A5CF85" roughness={0.78} />
      </mesh>
      <mesh position={[0, 0.18, 0]} rotation={[Math.PI / 2, 0, 0]}>
        <torusGeometry args={[2.12, 0.03, 6, 36]} />
        <meshStandardMaterial color="#916544" roughness={0.7} />
      </mesh>

      {/* Cosy Bedroom Wall Window with Moon & Stars */}
      <group position={[0, 1.05, -1.35]}>
        <RoundedBox args={[1.3, 0.95, 0.08]} radius={0.03} position={[0, 0, 0]}>
          <meshStandardMaterial map={woodTex} color="#916544" roughness={0.68} />
        </RoundedBox>
        <mesh position={[0, 0, 0.045]}>
          <planeGeometry args={[1.08, 0.74]} />
          <meshBasicMaterial color={dreamyNight ? '#1E2D45' : '#365B43'} />
        </mesh>
        <Star5Point3D position={[-0.32, 0.18, 0.06]} scale={0.22} color="#F5C85C" />
        <Star5Point3D position={[0.3, -0.14, 0.06]} scale={0.18} color="#FFF9EC" />
      </group>

      {/* Bedside Table with Warm Lamp */}
      <group position={[-1.25, 0.34, -0.45]}>
        <RoundedBox args={[0.42, 0.36, 0.42]} radius={0.02}>
          <meshStandardMaterial map={woodTex} color="#916544" roughness={0.65} />
        </RoundedBox>
        <mesh position={[0, 0.28, 0]}>
          <cylinderGeometry args={[0.04, 0.06, 0.18, 8]} />
          <meshStandardMaterial color="#D6B779" metalness={0.5} />
        </mesh>
        <mesh position={[0, 0.4, 0]}>
          <coneGeometry args={[0.14, 0.16, 12]} />
          <meshStandardMaterial color="#FFF9EC" emissive="#F7D88A" emissiveIntensity={0.35} />
        </mesh>
      </group>

      {/* Cute Sleepy Rabbit that hops onto the bed when clicked */}
      <group
        ref={bedRabbitRef}
        position={[0.95, 0.14, 0.55]}
        scale={0.58}
        onClick={(e) => {
          e.stopPropagation();
          setRabbitOnBed((prev) => !prev);
          handleCharacterClick(e);
        }}
      >
        <mesh position={[0, 0.28, 0]} material={undefined}>
          <sphereGeometry args={[0.24, 14, 12]} />
          <meshStandardMaterial color="#FFFDF8" roughness={0.78} />
        </mesh>
        <mesh position={[0, 0.62, 0.04]}>
          <sphereGeometry args={[0.22, 14, 12]} />
          <meshStandardMaterial color="#FFFDF8" roughness={0.78} />
        </mesh>
        {[-0.09, 0.09].map((ex, idx) => (
          <mesh key={idx} position={[ex, 0.92, 0]} rotation={[0, 0, idx === 0 ? 0.2 : -0.2]}>
            <capsuleGeometry args={[0.045, 0.22, 4, 8]} />
            <meshStandardMaterial color="#FFFDF8" roughness={0.78} />
          </mesh>
        ))}
      </group>

      {/* Realistic Floating Bed with Wooden Headboard, Mattress, Duvet & Mini Teddy */}
      <group
        position={[0, 0.28, 0]}
        onClick={(e) => {
          e.stopPropagation();
          setRabbitOnBed(true);
          handleCharacterClick(e);
        }}
      >
        {/* Wooden Bed Frame & Headboard */}
        <RoundedBox args={[1.76, 0.14, 1.32]} radius={0.04} position={[0, -0.02, 0]} castShadow>
          <meshStandardMaterial map={woodTex} color="#5c402c" roughness={0.65} />
        </RoundedBox>
        <RoundedBox args={[0.1, 0.62, 1.32]} radius={0.03} position={[-0.84, 0.28, 0]} castShadow>
          <meshStandardMaterial map={woodTex} color="#5c402c" roughness={0.65} />
        </RoundedBox>
        {/* Mattress */}
        <RoundedBox args={[1.64, 0.16, 1.22]} radius={0.05} position={[0, 0.12, 0]}>
          <meshStandardMaterial color="#FFFDF7" roughness={0.65} />
        </RoundedBox>
        {/* Cozy Fabric Duvet Blanket */}
        <RoundedBox args={[1.22, 0.14, 1.24]} radius={0.05} position={[0.2, 0.18, 0]}>
          <meshStandardMaterial map={duvetTex} roughness={0.78} />
        </RoundedBox>

        {/* Clickable Soft Pillows */}
        <group ref={pillowRef} position={[-0.56, 0.28, 0]} onClick={handlePillowClick}>
          <RoundedBox args={[0.36, 0.12, 0.52]} radius={0.05} position={[0, 0, -0.26]} castShadow>
            <meshStandardMaterial color="#FAD2DC" roughness={0.65} />
          </RoundedBox>
          <RoundedBox args={[0.36, 0.12, 0.52]} radius={0.05} position={[0, 0, 0.28]} castShadow>
            <meshStandardMaterial color="#E6DAF7" roughness={0.65} />
          </RoundedBox>
        </group>

        {/* Clickable Cute Sleeping Character + Mini Teddy */}
        <group position={[-0.22, 0.34, -0.18]} onClick={handleCharacterClick}>
          <mesh castShadow>
            <sphereGeometry args={[0.18, 16, 16]} />
            <meshStandardMaterial color="#FFE6D5" roughness={0.5} />
          </mesh>
          <Text position={[0.18, 0.28, 0.1]} fontSize={0.14} color="#D6B98C">
            zZ
          </Text>
        </group>
        <RealisticTeddy3D position={[-0.28, 0.2, 0.35]} scale={0.42} withGift={false} />
      </group>

      {/* Clickable Glowing Moon */}
      <group position={[-1.4, 1.65, -1.1]} onClick={handleMoonClick}>
        <mesh>
          <torusGeometry args={[0.36, 0.11, 12, 28, Math.PI * 1.4]} />
          <meshStandardMaterial
            color="#F6EBDD"
            emissive="#D6B779"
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
          <Star5Point3D key={idx} position={pos} scale={0.28} color="#D6B98C" emissiveIntensity={dreamyNight ? 1.1 : 0.6} />
        ))}
      </group>

      {/* Tiny Fireflies */}
      <points ref={firefliesRef} geometry={fireflyGeo}>
        <pointsMaterial
          color={dreamyNight ? '#F6EBDD' : '#D6B779'}
          size={0.055}
          transparent
          opacity={0.8}
          depthWrite={false}
        />
      </points>

      {/* Zone Lighting */}
      <pointLight
        position={[-1.0, 2.0, -0.5]}
        color={dreamyNight ? '#B97872' : '#D6B779'}
        intensity={dreamyNight ? 2.2 : 1.3}
        distance={8}
        decay={2}
      />
    </group>
  );
});

export default SleepyKingdom;
