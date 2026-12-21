import { memo, useEffect, useMemo, useRef, useState } from 'react';
import { useFrame } from '@react-three/fiber';
import { RoundedBox, Text } from '@react-three/drei';
import * as THREE from 'three';
import { PHONE_APPS } from '../../data/littleWorld';
import { useExperience } from '../../context/ExperienceContext';
import { useReducedMotion } from '../../hooks/useReducedMotion';

/**
 * Zone 2: Her Phone World — Large floating 3D smartphone with clipped
 * scrollable screen content synchronized to the teddy's paw swipes,
 * lock/unlock screen, clickable app icons with 3D pop-out, and charging pulse.
 */
const PhoneWorld = memo(function PhoneWorld({
  position = [-2.6, -0.82, -87.6],
  isFocused = true,
  scrollOffsetRef,
  isScrollingActive = true,
  onTogglePhoneScroll,
  onSelectZone,
}) {
  const { showWorldMessage } = useExperience();
  const prefersReducedMotion = useReducedMotion();

  const [unlocked, setUnlocked] = useState(true);
  const [charging, setCharging] = useState(true);
  const [activeAppId, setActiveAppId] = useState(null);

  const phoneRef = useRef();
  const appsRef = useRef();
  const lastDrawnScrollRef = useRef(-999);

  // Offscreen 2D canvas for crisp, strictly-clipped scrollable smartphone screen
  const { screenCanvas, screenTexture } = useMemo(() => {
    const canvas = document.createElement('canvas');
    canvas.width = 256;
    canvas.height = 464;
    const tex = new THREE.CanvasTexture(canvas);
    tex.colorSpace = THREE.SRGBColorSpace;
    tex.minFilter = THREE.LinearFilter;
    return { screenCanvas: canvas, screenTexture: tex };
  }, []);

  useEffect(() => {
    return () => {
      screenTexture.dispose();
    };
  }, [screenTexture]);

  useFrame(({ clock }) => {
    if (!isFocused) return;
    const t = clock.getElapsedTime();

    if (!prefersReducedMotion) {
      if (phoneRef.current) {
        phoneRef.current.position.y = 0.92 + Math.sin(t * 1.1) * 0.04;
      }
      if (appsRef.current) {
        appsRef.current.position.y = 0.2 + Math.sin(t * 1.3) * 0.04;
      }
    }

    // Redraw clipped smartphone screen whenever scrollOffset changes (or lock state changes)
    const curScroll = scrollOffsetRef ? scrollOffsetRef.current : 0;
    if (Math.abs(curScroll - lastDrawnScrollRef.current) > 0.002) {
      lastDrawnScrollRef.current = curScroll;
      const ctx = screenCanvas.getContext('2d');
      if (ctx) {
        // Background
        const grad = ctx.createLinearGradient(0, 0, 0, 464);
        grad.addColorStop(0, unlocked ? '#1E2D45' : '#141724');
        grad.addColorStop(1, unlocked ? '#2B4C59' : '#241B29');
        ctx.fillStyle = grad;
        ctx.fillRect(0, 0, 256, 464);

        // Status bar
        ctx.fillStyle = '#FFF9EC';
        ctx.font = 'bold 16px sans-serif';
        ctx.textAlign = 'center';
        ctx.fillText(unlocked ? '9:41 PM' : 'LOCKED', 128, 34);
        ctx.fillStyle = '#F5C85C';
        ctx.font = '11px sans-serif';
        ctx.fillText(
          isScrollingActive ? 'Teddy scrolling · Tap to pause' : 'Paused · Tap to resume',
          128,
          54
        );

        // Clipped scrollable app feed region
        ctx.save();
        ctx.beginPath();
        ctx.rect(14, 70, 228, 372);
        ctx.clip();

        const cardH = 88;
        const gap = 14;
        const totalH = PHONE_APPS.length * (cardH + gap);
        const pxOffset = (curScroll * 140) % totalH;

        for (let rep = -1; rep <= 1; rep += 1) {
          PHONE_APPS.forEach((app, idx) => {
            const y = 78 + idx * (cardH + gap) - pxOffset + rep * totalH;
            if (y > 460 || y + cardH < 60) return;

            ctx.fillStyle = 'rgba(255, 249, 236, 0.14)';
            ctx.beginPath();
            ctx.roundRect(22, y, 212, cardH, 14);
            ctx.fill();

            ctx.fillStyle = app.color;
            ctx.beginPath();
            ctx.roundRect(34, y + 18, 40, 40, 10);
            ctx.fill();

            ctx.fillStyle = '#FFF9EC';
            ctx.font = 'bold 14px sans-serif';
            ctx.textAlign = 'left';
            ctx.fillText(app.label, 86, y + 36);

            ctx.fillStyle = 'rgba(255, 249, 236, 0.78)';
            ctx.font = '11px sans-serif';
            ctx.fillText(app.message.slice(0, 24) + '...', 86, y + 56);
          });
        }

        ctx.restore();
        screenTexture.needsUpdate = true;
      }
    }
  });

  const handleScreenClick = (e) => {
    e.stopPropagation();
    if (onTogglePhoneScroll) {
      onTogglePhoneScroll();
    } else {
      const next = !unlocked;
      setUnlocked(next);
    }
    showWorldMessage(
      isScrollingActive ? 'Phone Paused ⏸️' : 'Teddy Scrolling 📱',
      isScrollingActive
        ? 'Teddy paused scrolling! Tap the screen again to resume.'
        : 'Teddy is happily scrolling through cute widgets again!',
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
      <group ref={phoneRef} position={[0, 0.92, 0]} rotation={[-0.08, 0, 0]}>
        <RoundedBox args={[0.96, 1.72, 0.1]} radius={0.08}>
          <meshStandardMaterial color="#1C1922" metalness={0.65} roughness={0.25} />
        </RoundedBox>

        {/* Clipped Scrollable Interactive Screen */}
        <mesh position={[0, 0, 0.052]} onClick={handleScreenClick}>
          <planeGeometry args={[0.84, 1.56]} />
          <meshBasicMaterial map={screenTexture} />
        </mesh>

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

      <pointLight position={[0, 1.8, 1.4]} color="#548CCB" intensity={1.3} distance={8} decay={2} />
    </group>
  );
});

export default PhoneWorld;
