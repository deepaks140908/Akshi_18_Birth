import { memo, useEffect, useMemo, useRef, useState } from 'react';
import { useFrame } from '@react-three/fiber';
import { RoundedBox } from '@react-three/drei';
import * as THREE from 'three';
import { useExperience } from '../../context/ExperienceContext';
import { useReducedMotion } from '../../hooks/useReducedMotion';

/**
 * Zone 3: Series Addiction Cinema — Cozy miniature 3D cinema with
 * F4 Thailand: Boys Over Flowers TV screen, velvet sofa, popcorn bucket,
 * headphones, and floating movie tickets.
 */
const SeriesCinema = memo(function SeriesCinema({
  position = [2.6, -0.82, -87.6],
  isFocused = true,
  teddyHasPopcorn = false,
  onSelectZone,
}) {
  const { showWorldMessage } = useExperience();
  const prefersReducedMotion = useReducedMotion();

  const [isPlaying, setIsPlaying] = useState(true);
  const [popcornBounce, setPopcornBounce] = useState(false);

  const screenGlowRef = useRef();
  const popcornRef = useRef();
  const ticketsRef = useRef();

  // Strictly-clipped F4 Thailand: Boys Over Flowers TV canvas texture
  const { tvCanvas, tvTexture } = useMemo(() => {
    const canvas = document.createElement('canvas');
    canvas.width = 512;
    canvas.height = 272;
    const tex = new THREE.CanvasTexture(canvas);
    tex.colorSpace = THREE.SRGBColorSpace;
    tex.minFilter = THREE.LinearFilter;
    return { tvCanvas: canvas, tvTexture: tex };
  }, []);

  useEffect(() => {
    const ctx = tvCanvas.getContext('2d');
    if (!ctx) return;

    const grad = ctx.createLinearGradient(0, 0, 512, 272);
    if (isPlaying) {
      grad.addColorStop(0, '#1B1120');
      grad.addColorStop(0.5, '#3E1C33');
      grad.addColorStop(1, '#1A1828');
    } else {
      grad.addColorStop(0, '#121218');
      grad.addColorStop(1, '#1E1B24');
    }
    ctx.fillStyle = grad;
    ctx.fillRect(0, 0, 512, 272);

    // Subtle editorial gold border inside TV boundaries
    ctx.strokeStyle = isPlaying ? 'rgba(231, 204, 145, 0.72)' : 'rgba(231, 204, 145, 0.28)';
    ctx.lineWidth = 3;
    ctx.strokeRect(18, 16, 476, 240);

    // Delicate star & petal accents
    ctx.fillStyle = isPlaying ? '#F5C85C' : '#80602F';
    ctx.font = '18px sans-serif';
    ctx.textAlign = 'center';
    ctx.fillText('✦   ✿   ✦', 256, 56);

    // Main Series Branding
    ctx.fillStyle = isPlaying ? '#FFF3E2' : '#9B8E82';
    ctx.font = 'bold 42px Georgia, serif';
    ctx.fillText('F4 THAILAND', 256, 126);

    ctx.fillStyle = isPlaying ? '#E7CC91' : '#7A6C5D';
    ctx.font = 'italic 22px Georgia, serif';
    ctx.fillText('Boys Over Flowers', 256, 166);

    // Status pill
    ctx.fillStyle = isPlaying ? 'rgba(231, 204, 145, 0.2)' : 'rgba(255, 255, 255, 0.08)';
    ctx.beginPath();
    ctx.roundRect(166, 194, 180, 34, 17);
    ctx.fill();

    ctx.fillStyle = isPlaying ? '#F4DFA9' : '#B8ACA0';
    ctx.font = 'bold 13px sans-serif';
    ctx.fillText(isPlaying ? '▶ NOW WATCHING' : '⏸ TAP TV TO PLAY', 256, 216);

    tvTexture.needsUpdate = true;
  }, [tvCanvas, tvTexture, isPlaying]);

  useEffect(() => {
    return () => {
      tvTexture.dispose();
    };
  }, [tvTexture]);

  useFrame(({ clock }, delta) => {
    if (!isFocused || prefersReducedMotion) return;
    const t = clock.getElapsedTime();

    if (screenGlowRef.current) {
      screenGlowRef.current.intensity = isPlaying ? 1.3 + Math.sin(t * 2.2) * 0.2 : 0.25;
    }
    if (popcornRef.current) {
      const targetY = popcornBounce ? 0.44 : 0.26;
      popcornRef.current.position.y = THREE.MathUtils.lerp(
        popcornRef.current.position.y,
        targetY,
        1 - Math.exp(-6 * delta)
      );
      if (popcornBounce && Math.abs(popcornRef.current.position.y - 0.44) < 0.02) {
        setPopcornBounce(false);
      }
    }
    if (ticketsRef.current) {
      ticketsRef.current.position.y = 1.25 + Math.sin(t * 1.4) * 0.05;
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

      {/* Large Television Screen displaying F4 Thailand */}
      <group
        position={[0, 0.84, -0.95]}
        onClick={(e) => {
          e.stopPropagation();
          const next = !isPlaying;
          setIsPlaying(next);
          showWorldMessage(
            next ? 'F4 Thailand: Boys Over Flowers 🎬' : 'TV Paused ⏸️',
            next
              ? 'Cozy cinema lights on — teddy is enjoying F4 Thailand!'
              : 'Quick popcorn break before resuming!',
            '#D6B779'
          );
        }}
      >
        <RoundedBox args={[2.1, 1.18, 0.12]} radius={0.05}>
          <meshStandardMaterial color="#1C1922" roughness={0.3} metalness={0.4} />
        </RoundedBox>
        <mesh position={[0, 0, 0.065]}>
          <planeGeometry args={[1.92, 1.02]} />
          <meshBasicMaterial map={tvTexture} />
        </mesh>
        <pointLight
          ref={screenGlowRef}
          position={[0, 0, 0.65]}
          color="#E7CC91"
          intensity={isPlaying ? 1.3 : 0.25}
          distance={4.5}
          decay={2}
        />
      </group>

      {/* Cozy Velvet Sofa (resting cleanly on terrace) */}
      <group position={[0, 0.26, 0.55]}>
        <RoundedBox args={[1.45, 0.24, 0.65]} radius={0.06} receiveShadow>
          <meshStandardMaterial color="#542B39" roughness={0.7} />
        </RoundedBox>
        <RoundedBox args={[1.45, 0.42, 0.16]} radius={0.05} position={[0, 0.26, 0.24]}>
          <meshStandardMaterial color="#542B39" roughness={0.7} />
        </RoundedBox>
      </group>

      {/* Clickable Popcorn Bucket (hides when teddy picks it up) */}
      {!teddyHasPopcorn && (
        <group
          ref={popcornRef}
          position={[-0.95, 0.26, 0.45]}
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

      {/* Clickable Headphones */}
      <group
        position={[0.98, 0.26, 0.48]}
        onClick={(e) => {
          e.stopPropagation();
          showWorldMessage(
            'Do Not Disturb 🎧',
            'Headphones on = officially in her own series universe!',
            '#D6B98C'
          );
        }}
      >
        <mesh rotation={[0, 0.3, 0]}>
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
      <group ref={ticketsRef} position={[1.1, 1.25, -0.4]}>
        <RoundedBox args={[0.36, 0.2, 0.02]} radius={0.02} rotation={[0.15, -0.3, 0.2]}>
          <meshStandardMaterial color="#D6B98C" emissive="#D6B98C" emissiveIntensity={0.35} />
        </RoundedBox>
      </group>

      <pointLight position={[0, 1.8, 0.8]} color="#D69A32" intensity={1.2} distance={8} decay={2} />
    </group>
  );
});

export default SeriesCinema;
