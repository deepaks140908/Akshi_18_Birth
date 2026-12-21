import { memo, useEffect, useMemo, useRef, useState } from 'react';
import { useFrame } from '@react-three/fiber';
import { RoundedBox, Text } from '@react-three/drei';
import * as THREE from 'three';
import { SLEEPY_MESSAGES } from '../../data/littleWorld';
import { useExperience } from '../../context/ExperienceContext';
import { useReducedMotion } from '../../hooks/useReducedMotion';
import { createSeededRandom } from '../../utils/random';
import { getFabricTexture, getWoodTexture } from '../../utils/proceduralTextures';
import { getTeddySnorePhaseTime, startTeddySnore, stopTeddySnore } from '../../utils/audioEngine';
import { Star5Point3D } from '../shared/RealisticModels';

/**
 * Zone 1: Sleepy Kingdom — Dreamy nighttime island with floating bed,
 * clickable pillow, sleeping character, glowing moon, clouds, stars, and fireflies.
 */
const SleepyKingdom = memo(function SleepyKingdom({
  position = [-5.2, -0.82, -82.0],
  isFocused = true,
  onSelectZone,
}) {
  const { showWorldMessage, isAudioEnabled } = useExperience();
  const prefersReducedMotion = useReducedMotion();

  const [dreamyNight, setDreamyNight] = useState(false);
  const [pillowFloating, setPillowFloating] = useState(false);
  const [rabbitOnBed, setRabbitOnBed] = useState(false);
  const [isTeddyAwake, setIsTeddyAwake] = useState(false);
  const [msgIdx, setMsgIdx] = useState(0);

  const pillowRef = useRef();
  const bedRabbitRef = useRef();
  const teddyBellyRef = useRef();
  const teddyHeadRef = useRef();
  const teddyNoseRef = useRef();
  const teddyCheekLRef = useRef();
  const teddyCheekRRef = useRef();
  const teddyBlanketRef = useRef();
  const z1Ref = useRef();
  const z2Ref = useRef();
  const z3Ref = useRef();
  const wakeTimerRef = useRef(null);
  const cloudsRef = useRef();
  const firefliesRef = useRef();
  const woodTex = useMemo(() => getWoodTexture(), []);
  const duvetTex = useMemo(() => getFabricTexture('#9670BD'), []);
  const teddyFurTex = useMemo(() => getFabricTexture('#C89E72'), []);
  const teddyBlanketTex = useMemo(() => getFabricTexture('#FAD2DC'), []);

  // Manage soft teddy snore audio when focused & asleep
  useEffect(() => {
    if (isFocused && !isTeddyAwake && isAudioEnabled) {
      startTeddySnore(true);
    } else {
      stopTeddySnore();
    }
    return () => {
      stopTeddySnore();
    };
  }, [isFocused, isTeddyAwake, isAudioEnabled]);

  useEffect(() => {
    return () => {
      if (wakeTimerRef.current) clearTimeout(wakeTimerRef.current);
      stopTeddySnore();
    };
  }, []);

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

    // Teddy sleeping & snoring animation (synced to 3.2s "Khrrrr... Phew..." cycle)
    const audioPhase = getTeddySnorePhaseTime();
    const cycle = audioPhase !== null ? audioPhase : t % 3.2;
    let breath = 0;
    let snorePuff = 0;
    if (!isTeddyAwake) {
      if (cycle < 1.35) {
        // "Khrrrr..." inhale
        breath = Math.sin((cycle / 1.35) * Math.PI) * 0.085;
        snorePuff = Math.sin((cycle / 1.35) * Math.PI) * 0.12;
      } else if (cycle >= 1.55 && cycle < 2.65) {
        // "Phew..." gentle exhale
        const u = (cycle - 1.55) / 1.1;
        breath = Math.sin(u * Math.PI) * 0.03;
      }
    }

    if (teddyBellyRef.current) {
      teddyBellyRef.current.scale.set(1 + breath * 0.7, 1.08 + breath, 0.92 + breath * 1.1);
    }
    if (teddyBlanketRef.current) {
      teddyBlanketRef.current.position.y = 0.025 + breath * 0.18;
      teddyBlanketRef.current.scale.y = 1 + breath * 0.6;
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
      const lookAround = isTeddyAwake ? Math.sin(t * 2.4) * 0.28 : 0;
      const headLift = isTeddyAwake ? 0.22 : 0;
      teddyHeadRef.current.rotation.y = THREE.MathUtils.lerp(teddyHeadRef.current.rotation.y, lookAround, 0.14);
      teddyHeadRef.current.rotation.x = THREE.MathUtils.lerp(teddyHeadRef.current.rotation.x, headLift, 0.14);
    }

    // Floating "Z z Z" letters drifting up and fading during exhale
    [z1Ref, z2Ref, z3Ref].forEach((ref, idx) => {
      if (!ref.current) return;
      if (isTeddyAwake) {
        ref.current.visible = false;
        return;
      }
      ref.current.visible = true;
      const p = ((t * 0.42 + idx * 0.33) % 1);
      ref.current.position.y = 0.42 + p * 0.48;
      ref.current.position.x = -0.34 + Math.sin(t * 1.6 + idx) * 0.05;
      ref.current.fillOpacity = Math.sin(p * Math.PI) * 0.9;
    });
  });

  const handleTeddyClick = (e) => {
    e.stopPropagation();
    setIsTeddyAwake(true);
    if (wakeTimerRef.current) clearTimeout(wakeTimerRef.current);
    wakeTimerRef.current = setTimeout(() => {
      setIsTeddyAwake(false);
    }, 2800);
    showWorldMessage(
      'Sleepy Teddy 🧸',
      'Mmm... 5 more minutes please! *yawn* ... Khrrrr... Phew... 😴',
      '#D6B779'
    );
  };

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

        {/* Sleeping Plush Teddy Bear lying comfortably on bed with pillow & small blanket */}
        <group position={[-0.22, 0.25, 0.26]} onClick={handleTeddyClick}>
          {/* Lying Teddy Body (rotates -90deg around Z so head rests left on the pillow) */}
          <group rotation={[0, 0, -Math.PI / 2]}>
            {/* Plush Torso (synced with snoring breath) */}
            <mesh ref={teddyBellyRef} position={[0, 0.1, 0]} scale={[1, 1.08, 0.92]}>
              <sphereGeometry args={[0.14, 14, 12]} />
              <meshStandardMaterial map={teddyFurTex} roughness={0.88} />
            </mesh>

            {/* Plush Head Resting on Pillow */}
            <group ref={teddyHeadRef} position={[0, 0.3, 0.02]} rotation={[0.12, 0, 0]}>
              <mesh>
                <sphereGeometry args={[0.135, 16, 14]} />
                <meshStandardMaterial map={teddyFurTex} color="#D8B388" roughness={0.85} />
              </mesh>
              {/* Soft Ears */}
              {[-0.105, 0.105].map((ex) => (
                <group key={ex} position={[ex, 0.105, 0]}>
                  <mesh>
                    <sphereGeometry args={[0.044, 10, 10]} />
                    <meshStandardMaterial map={teddyFurTex} roughness={0.88} />
                  </mesh>
                  <mesh position={[0, 0, 0.024]}>
                    <sphereGeometry args={[0.024, 8, 8]} />
                    <meshStandardMaterial color="#FAD2DC" roughness={0.75} />
                  </mesh>
                </group>
              ))}
              {/* Muzzle + Snore-Animated Nose & Cheeks */}
              <mesh position={[0, -0.025, 0.115]} scale={[1.15, 0.85, 0.7]}>
                <sphereGeometry args={[0.046, 10, 10]} />
                <meshStandardMaterial color="#F3DFBE" roughness={0.8} />
              </mesh>
              <mesh ref={teddyNoseRef} position={[0, -0.008, 0.15]}>
                <sphereGeometry args={[0.018, 8, 8]} />
                <meshStandardMaterial color="#4A3228" roughness={0.5} />
              </mesh>
              <mesh ref={teddyCheekLRef} position={[-0.068, -0.03, 0.105]}>
                <sphereGeometry args={[0.022, 8, 8]} />
                <meshStandardMaterial color="#F4A6A6" roughness={0.75} />
              </mesh>
              <mesh ref={teddyCheekRRef} position={[0.068, -0.03, 0.105]}>
                <sphereGeometry args={[0.022, 8, 8]} />
                <meshStandardMaterial color="#F4A6A6" roughness={0.75} />
              </mesh>

              {/* Closed Sleepy Eyes vs Awake Open Eyes */}
              {[-0.046, 0.046].map((ex) =>
                isTeddyAwake ? (
                  <mesh key={ex} position={[ex, 0.028, 0.118]}>
                    <sphereGeometry args={[0.016, 8, 8]} />
                    <meshStandardMaterial color="#18241C" roughness={0.2} />
                  </mesh>
                ) : (
                  <mesh key={ex} position={[ex, 0.026, 0.12]} rotation={[0, 0, Math.PI / 2]}>
                    <capsuleGeometry args={[0.005, 0.022, 4, 6]} />
                    <meshStandardMaterial color="#4A3228" roughness={0.6} />
                  </mesh>
                )
              )}
            </group>
          </group>

          {/* Small Cozy Teddy Blanket (covers body, leaves face & ears visible) */}
          <RoundedBox
            ref={teddyBlanketRef}
            args={[0.28, 0.09, 0.3]}
            radius={0.035}
            position={[0.14, 0.025, 0]}
          >
            <meshStandardMaterial map={teddyBlanketTex} roughness={0.82} />
          </RoundedBox>

          {/* Floating "Z z Z" Letters */}
          <Text ref={z1Ref} position={[-0.34, 0.45, 0.05]} fontSize={0.09} color="#D6B98C" anchorX="center">
            Z
          </Text>
          <Text ref={z2Ref} position={[-0.32, 0.58, 0.05]} fontSize={0.072} color="#F5C85C" anchorX="center">
            z
          </Text>
          <Text ref={z3Ref} position={[-0.35, 0.72, 0.05]} fontSize={0.058} color="#FFF9EC" anchorX="center">
            Z
          </Text>
        </group>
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
