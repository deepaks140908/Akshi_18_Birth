import { memo, useRef, useState } from 'react';
import { useFrame } from '@react-three/fiber';
import { RoundedBox, Text } from '@react-three/drei';
import * as THREE from 'three';
import { useExperience } from '../../context/ExperienceContext';
import { useReducedMotion } from '../../hooks/useReducedMotion';

/**
 * Zone 3: Series Addiction Cinema — Cozy miniature 3D cinema with TV screen,
 * sofa, popcorn bucket, headphones, and floating movie tickets.
 */
const SeriesCinema = memo(function SeriesCinema({
  position = [2.6, -0.82, -87.6],
  isFocused = true,
  onSelectZone,
}) {
  const { showWorldMessage } = useExperience();
  const prefersReducedMotion = useReducedMotion();

  const [isPlaying, setIsPlaying] = useState(false);
  const [popcornBounce, setPopcornBounce] = useState(false);

  const screenMatRef = useRef();
  const popcornRef = useRef();
  const ticketsRef = useRef();

  useFrame(({ clock }, delta) => {
    if (!isFocused || prefersReducedMotion) return;
    const t = clock.getElapsedTime();

    if (screenMatRef.current && isPlaying) {
      screenMatRef.current.emissiveIntensity = 0.65 + Math.sin(t * 4.5) * 0.25;
    }
    if (popcornRef.current) {
      const targetY = popcornBounce ? 0.28 : 0.04;
      popcornRef.current.position.y = THREE.MathUtils.lerp(
        popcornRef.current.position.y,
        targetY,
        1 - Math.exp(-6 * delta)
      );
      if (popcornBounce && Math.abs(popcornRef.current.position.y - 0.28) < 0.02) {
        setPopcornBounce(false);
      }
    }
    if (ticketsRef.current) {
      ticketsRef.current.position.y = 1.2 + Math.sin(t * 1.4) * 0.06;
    }
  });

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
      {/* Meadow Stone Cinema Terrace */}
      <mesh position={[0, 0.08, 0]} receiveShadow>
        <cylinderGeometry args={[2.15, 2.25, 0.18, 28]} />
        <meshStandardMaterial color="#A5CF85" roughness={0.78} />
      </mesh>
      <mesh position={[0, 0.18, 0]} rotation={[Math.PI / 2, 0, 0]}>
        <torusGeometry args={[2.12, 0.03, 6, 36]} />
        <meshStandardMaterial color="#916544" roughness={0.7} />
      </mesh>

      {/* Large Television Screen */}
      <group
        position={[0, 0.72, -0.95]}
        onClick={(e) => {
          e.stopPropagation();
          const next = !isPlaying;
          setIsPlaying(next);
          showWorldMessage(
            next ? 'Now Playing 🎬' : 'Paused ⏸️',
            next
              ? 'Episode 1... Episode 2... Episode 10! Have fun binge-watching!'
              : 'Quick snack break before the next episode!',
            '#D6B779'
          );
        }}
      >
        <RoundedBox args={[2.1, 1.18, 0.12]} radius={0.05} castShadow>
          <meshStandardMaterial color="#1C1922" roughness={0.3} metalness={0.4} />
        </RoundedBox>
        <mesh position={[0, 0, 0.065]}>
          <planeGeometry args={[1.92, 1.02]} />
          <meshStandardMaterial
            ref={screenMatRef}
            color="#09090D"
            emissive={isPlaying ? '#D6B779' : '#B97872'}
            emissiveIntensity={isPlaying ? 0.75 : 0.3}
          />
        </mesh>
        <Text position={[0, 0.04, 0.08]} fontSize={0.12} color="#F6EBDD" anchorX="center">
          {isPlaying ? '▶ BINGE MODE ON' : '▶ TAP TO PLAY'}
        </Text>
      </group>

      {/* Cozy Velvet Sofa */}
      <group position={[0, -0.05, 0.55]}>
        <RoundedBox args={[1.45, 0.28, 0.65]} radius={0.06} castShadow receiveShadow>
          <meshStandardMaterial color="#542B39" roughness={0.7} />
        </RoundedBox>
        <RoundedBox args={[1.45, 0.42, 0.16]} radius={0.05} position={[0, 0.26, 0.24]} castShadow>
          <meshStandardMaterial color="#542B39" roughness={0.7} />
        </RoundedBox>
      </group>

      {/* Clickable Popcorn Bucket */}
      <group
        ref={popcornRef}
        position={[-0.95, 0.04, 0.45]}
        onClick={(e) => {
          e.stopPropagation();
          setPopcornBounce(true);
          showWorldMessage(
            'Popcorn Time 🍿',
            'No series marathon is complete without snacks!',
            '#E85D75'
          );
        }}
      >
        <mesh castShadow>
          <cylinderGeometry args={[0.18, 0.13, 0.34, 12]} />
          <meshStandardMaterial color="#E85D75" roughness={0.4} />
        </mesh>
        <mesh position={[0, 0.2, 0]}>
          <sphereGeometry args={[0.15, 10, 10]} />
          <meshStandardMaterial color="#FCE9C2" roughness={0.8} />
        </mesh>
      </group>

      {/* Clickable Headphones */}
      <group
        position={[0.98, 0.08, 0.48]}
        onClick={(e) => {
          e.stopPropagation();
          showWorldMessage(
            'Do Not Disturb 🎧',
            'Headphones on = officially in her own series universe!',
            '#D6B98C'
          );
        }}
      >
        <mesh rotation={[0, 0.3, 0]} castShadow>
          <torusGeometry args={[0.2, 0.035, 10, 24, Math.PI]} />
          <meshStandardMaterial color="#D6B98C" metalness={0.75} roughness={0.25} />
        </mesh>
        {[-0.2, 0.2].map((x) => (
          <mesh key={x} position={[x, -0.02, 0]}>
            <cylinderGeometry args={[0.07, 0.07, 0.08, 12]} />
            <meshStandardMaterial color="#542B39" />
          </mesh>
        ))}
      </group>

      {/* Floating Movie Tickets */}
      <group ref={ticketsRef} position={[1.1, 1.2, -0.4]}>
        <RoundedBox args={[0.36, 0.2, 0.02]} radius={0.02} rotation={[0.15, -0.3, 0.2]}>
          <meshStandardMaterial color="#D6B98C" emissive="#D6B98C" emissiveIntensity={0.35} />
        </RoundedBox>
      </group>

      <pointLight position={[0, 1.8, 0.8]} color="#D69A32" intensity={1.5} distance={8} decay={2} />
    </group>
  );
});

export default SeriesCinema;
