import { memo, useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { useFrame } from '@react-three/fiber';
import { RoundedBox, Text } from '@react-three/drei';
import * as THREE from 'three';
import { THEME } from '../../config/theme';
import { LITTLE_THINGS_ITEMS } from '../../data/littleWorld';
import { useExperience } from '../../context/ExperienceContext';
import { useReducedMotion } from '../../hooks/useReducedMotion';
import { useViewport } from '../../hooks/useViewport';

/**
 * Zone 4: Little Things She Loves — Compact, adorable 3D wooden tabletop
 * displaying five interactive miniature treasures in natural meadow daylight.
 */
const LittleThingsGarden = memo(function LittleThingsGarden({
  position = [5.2, -0.82, -82.0],
  isFocused = true,
  onSelectZone,
}) {
  const { showWorldMessage } = useExperience();
  const prefersReducedMotion = useReducedMotion();
  const { isMobile, isSmallPhone } = useViewport();

  const [hoveredId, setHoveredId] = useState(null);
  const [activatedId, setActivatedId] = useState(null);
  const [phoneScroll, setPhoneScroll] = useState(0);

  const phoneDragStartY = useRef(null);

  // Teddy refs
  const teddyHeadRef = useRef(null);
  const teddyArmRRef = useRef(null);
  const teddyLidLRef = useRef(null);
  const teddyLidRRef = useRef(null);

  // Flower & butterflies refs
  const flowerHeadRef = useRef(null);
  const petalRefs = useRef([]);
  const butterfly1Ref = useRef(null);
  const butterfly2Ref = useRef(null);
  const butterflyTimerRef = useRef(0);

  // Diary refs
  const diaryCoverRef = useRef(null);
  const diaryPageRef = useRef(null);

  // Gift box & stars refs
  const giftLidRef = useRef(null);
  const starRefs = useRef([]);
  const giftStarTimerRef = useRef(0);

  const tableScale = isSmallPhone ? 0.78 : isMobile ? 0.86 : 1.0;

  // Curved wooden tabletop geometry (low-poly extruded arc)
  const tabletopGeo = useMemo(() => {
    const shape = new THREE.Shape();
    const w = 1.38;
    const d = 0.44;
    shape.moveTo(-w, -d + 0.14);
    shape.quadraticCurveTo(0, -d - 0.18, w, -d + 0.14);
    shape.quadraticCurveTo(w + 0.08, 0, w, d - 0.04);
    shape.quadraticCurveTo(0, d - 0.22, -w, d - 0.04);
    shape.quadraticCurveTo(-w - 0.08, 0, -w, -d + 0.14);

    const geo = new THREE.ExtrudeGeometry(shape, {
      depth: 0.06,
      bevelEnabled: true,
      bevelThickness: 0.018,
      bevelSize: 0.018,
      bevelSegments: 2,
      curveSegments: 14,
    });
    geo.rotateX(Math.PI / 2);
    return geo;
  }, []);

  // Compact 128x224 smartphone screen CanvasTexture for vertical scroll interaction
  const { phoneCanvas, phoneTexture } = useMemo(() => {
    const canvas = document.createElement('canvas');
    canvas.width = 128;
    canvas.height = 224;
    const tex = new THREE.CanvasTexture(canvas);
    tex.colorSpace = THREE.SRGBColorSpace;
    tex.minFilter = THREE.LinearFilter;
    return { phoneCanvas: canvas, phoneTexture: tex };
  }, []);

  useEffect(() => {
    const ctx = phoneCanvas.getContext('2d');
    if (!ctx) return;

    const isLit = activatedId === 'phone';
    ctx.fillStyle = isLit ? '#FFF8EE' : '#1E242B';
    ctx.fillRect(0, 0, 128, 224);

    if (!isLit) {
      ctx.fillStyle = '#9BA8B4';
      ctx.font = 'bold 12px sans-serif';
      ctx.textAlign = 'center';
      ctx.fillText('18:18', 64, 88);
      ctx.font = '10px sans-serif';
      ctx.fillText('Tap to light up', 64, 114);
      ctx.fillText('✨', 64, 134);
    } else {
      // Top bar
      ctx.fillStyle = '#F6C6A8';
      ctx.fillRect(0, 0, 128, 26);
      ctx.fillStyle = '#49352F';
      ctx.font = 'bold 10px sans-serif';
      ctx.textAlign = 'center';
      ctx.fillText("AKSHI'S NOTES", 64, 17);

      const cards = [
        { title: 'Birthday Playlist', sub: 'Cozy acoustic vibes', color: '#E85D75' },
        { title: 'F4 Watchlist', sub: 'Next episode ready', color: '#D69A32' },
        { title: 'Happy Reminders', sub: 'Smile today! ❤️', color: '#75B9A7' },
        { title: 'Little Wishes', sub: 'Lots of laughter', color: '#9670BD' },
        { title: 'Sleepy Alarm', sub: '5 more mins... 😴', color: '#548CCB' },
      ];

      ctx.save();
      ctx.beginPath();
      ctx.rect(0, 26, 128, 198);
      ctx.clip();

      const offset = (phoneScroll % 160);
      cards.forEach((c, idx) => {
        const y = 36 + idx * 54 - offset;
        ctx.fillStyle = '#FFFFFF';
        ctx.beginPath();
        ctx.roundRect(10, y, 108, 44, 8);
        ctx.fill();
        ctx.fillStyle = c.color;
        ctx.fillRect(10, y, 5, 44);
        ctx.fillStyle = '#3B2E2A';
        ctx.font = 'bold 10px sans-serif';
        ctx.textAlign = 'left';
        ctx.fillText(c.title, 22, y + 18);
        ctx.fillStyle = '#7A6B63';
        ctx.font = '9px sans-serif';
        ctx.fillText(c.sub, 22, y + 33);
      });

      ctx.restore();
    }

    phoneTexture.needsUpdate = true;
  }, [phoneCanvas, phoneTexture, activatedId, phoneScroll]);

  useEffect(() => {
    return () => {
      tabletopGeo.dispose();
      phoneTexture.dispose();
    };
  }, [tabletopGeo, phoneTexture]);

  useEffect(() => {
    document.body.style.cursor = hoveredId ? 'pointer' : 'auto';
    return () => {
      document.body.style.cursor = 'auto';
    };
  }, [hoveredId]);

  const handleSelect = useCallback(
    (item, e) => {
      e.stopPropagation();
      if (!isFocused && onSelectZone) {
        onSelectZone();
        return;
      }

      if (item.id === 'phone' && activatedId === 'phone') {
        setPhoneScroll((prev) => (prev + 48) % 160);
      }
      if (item.id === 'flowers') {
        butterflyTimerRef.current = 4.2;
      }
      if (item.id === 'gift-box') {
        giftStarTimerRef.current = 3.5;
      }

      setActivatedId(item.id);
      showWorldMessage(item.title, item.message, item.color);
    },
    [activatedId, isFocused, onSelectZone, showWorldMessage]
  );

  useFrame(({ clock }, delta) => {
    if (!isFocused) return;
    const t = clock.getElapsedTime();
    const dt = prefersReducedMotion ? 1 : Math.min(delta, 0.05);
    const smooth = prefersReducedMotion ? 1 : 1 - Math.exp(-7 * dt);

    // 1. Teddy gentle head movement, natural blinking, and wave on click
    if (teddyHeadRef.current) {
      const headBob = prefersReducedMotion ? 0 : Math.sin(t * 1.6) * 0.08;
      teddyHeadRef.current.rotation.y = THREE.MathUtils.lerp(
        teddyHeadRef.current.rotation.y,
        activatedId === 'teddy' ? Math.sin(t * 3.5) * 0.14 : headBob,
        smooth
      );
      teddyHeadRef.current.rotation.z = THREE.MathUtils.lerp(
        teddyHeadRef.current.rotation.z,
        activatedId === 'teddy' ? 0.1 : Math.sin(t * 1.1) * 0.04,
        smooth
      );
    }
    const blinkCycle = t % 4.1;
    const blinkScale = !prefersReducedMotion && blinkCycle > 3.92 ? 1.0 : 0.08;
    if (teddyLidLRef.current) teddyLidLRef.current.scale.y = blinkScale;
    if (teddyLidRRef.current) teddyLidRRef.current.scale.y = blinkScale;

    if (teddyArmRRef.current) {
      const waveRot =
        activatedId === 'teddy'
          ? -1.85 + Math.sin(t * 8.5) * 0.35
          : -0.25;
      teddyArmRRef.current.rotation.z = THREE.MathUtils.lerp(
        teddyArmRRef.current.rotation.z,
        waveRot,
        smooth
      );
    }

    // 3. Flower slow blooming + brief butterflies
    const isBlooming = activatedId === 'flowers';
    if (flowerHeadRef.current) {
      const targetScale = isBlooming ? 1.24 : 0.92;
      flowerHeadRef.current.scale.setScalar(
        THREE.MathUtils.lerp(flowerHeadRef.current.scale.x, targetScale, 1 - Math.exp(-3.2 * dt))
      );
    }
    petalRefs.current.forEach((petal) => {
      if (!petal) return;
      const targetTilt = isBlooming ? 0.85 : 0.28;
      petal.rotation.x = THREE.MathUtils.lerp(petal.rotation.x, targetTilt, 1 - Math.exp(-3.2 * dt));
    });

    if (butterflyTimerRef.current > 0) {
      butterflyTimerRef.current = Math.max(0, butterflyTimerRef.current - dt);
    }
    const showButterflies = isBlooming && butterflyTimerRef.current > 0 && !prefersReducedMotion;
    [butterfly1Ref.current, butterfly2Ref.current].forEach((bf, idx) => {
      if (!bf) return;
      bf.visible = showButterflies;
      if (showButterflies) {
        const phase = t * 3.4 + idx * 2.2;
        bf.position.x = Math.cos(phase) * (0.14 + idx * 0.05);
        bf.position.y = 0.36 + idx * 0.08 + Math.sin(phase * 1.7) * 0.05;
        bf.position.z = Math.sin(phase) * 0.14;
        bf.rotation.y = -phase;
      }
    });

    // 4. Mini Diary cover + realistic page-turn animation
    const isDiaryOpen = activatedId === 'diary';
    if (diaryCoverRef.current) {
      diaryCoverRef.current.rotation.z = THREE.MathUtils.lerp(
        diaryCoverRef.current.rotation.z,
        isDiaryOpen ? 2.65 : 0,
        1 - Math.exp(-5.5 * dt)
      );
    }
    if (diaryPageRef.current) {
      diaryPageRef.current.rotation.z = THREE.MathUtils.lerp(
        diaryPageRef.current.rotation.z,
        isDiaryOpen ? 2.45 : 0,
        1 - Math.exp(-3.8 * dt)
      );
    }

    // 5. Surprise Gift Box lid open + tiny stars appear briefly
    const isGiftOpen = activatedId === 'gift-box';
    if (giftLidRef.current) {
      giftLidRef.current.rotation.x = THREE.MathUtils.lerp(
        giftLidRef.current.rotation.x,
        isGiftOpen ? -1.25 : 0,
        1 - Math.exp(-6.5 * dt)
      );
      giftLidRef.current.position.y = THREE.MathUtils.lerp(
        giftLidRef.current.position.y,
        isGiftOpen ? 0.25 : 0.21,
        1 - Math.exp(-6.5 * dt)
      );
    }

    if (giftStarTimerRef.current > 0) {
      giftStarTimerRef.current = Math.max(0, giftStarTimerRef.current - dt);
    }
    const showStars = isGiftOpen && giftStarTimerRef.current > 0;
    starRefs.current.forEach((star, idx) => {
      if (!star) return;
      star.visible = showStars;
      if (showStars) {
        const angle = idx * 1.57 + t * 2.2;
        const lift = 0.28 + (3.5 - giftStarTimerRef.current) * 0.06 + Math.sin(t * 4 + idx) * 0.03;
        star.position.set(Math.cos(angle) * 0.14, lift, Math.sin(angle) * 0.14);
        star.rotation.y = t * 2.5 + idx;
      }
    });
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
      {/* Meadow Grass Terrace */}
      <mesh position={[0, 0.08, 0]} receiveShadow>
        <cylinderGeometry args={[2.15, 2.25, 0.18, 28]} />
        <meshStandardMaterial color="#A5CF85" roughness={0.78} />
      </mesh>
      <mesh position={[0, 0.18, 0]} rotation={[Math.PI / 2, 0, 0]}>
        <torusGeometry args={[2.12, 0.03, 6, 36]} />
        <meshStandardMaterial color="#916544" roughness={0.7} />
      </mesh>

      {/* Curved Miniature Wooden Display Table + 5 Objects */}
      <group scale={tableScale}>
        {/* Curved Wooden Tabletop */}
        <mesh geometry={tabletopGeo} position={[0, 0.68, 0]} receiveShadow castShadow>
          <meshStandardMaterial color="#B57B4C" roughness={0.62} metalness={0.05} />
        </mesh>

        {/* 4 Turned Wooden Table Legs */}
        {[
          [-1.08, 0.41, 0.22],
          [1.08, 0.41, 0.22],
          [-1.08, 0.41, -0.18],
          [1.08, 0.41, -0.18],
        ].map((pos, idx) => (
          <mesh key={idx} position={pos}>
            <cylinderGeometry args={[0.045, 0.032, 0.48, 10]} />
            <meshStandardMaterial color="#8A5A36" roughness={0.68} />
          </mesh>
        ))}

        {/* 1. Teddy Bear (Left) */}
        <group
          position={[-1.02, 0.72, 0.12]}
          rotation={[0, 0.24, 0]}
          scale={activatedId === 'teddy' ? 1.08 : hoveredId === 'teddy' ? 1.06 : 1}
          onPointerOver={(e) => {
            e.stopPropagation();
            setHoveredId('teddy');
          }}
          onPointerOut={() => setHoveredId(null)}
          onClick={(e) => handleSelect(LITTLE_THINGS_ITEMS[0], e)}
        >
          {/* Seated Body */}
          <mesh position={[0, 0.11, 0]}>
            <sphereGeometry args={[0.11, 14, 12]} />
            <meshStandardMaterial color="#C88B57" roughness={0.82} />
          </mesh>
          <mesh position={[0, 0.1, 0.075]}>
            <sphereGeometry args={[0.068, 12, 10]} />
            <meshStandardMaterial color="#F7E6CE" roughness={0.8} />
          </mesh>
          {/* Legs */}
          {[-0.065, 0.065].map((x) => (
            <mesh key={x} position={[x, 0.04, 0.09]} rotation={[Math.PI / 2.2, 0, 0]}>
              <capsuleGeometry args={[0.036, 0.07, 4, 8]} />
              <meshStandardMaterial color="#C88B57" roughness={0.82} />
            </mesh>
          ))}
          {/* Arms (Right arm waves on click) */}
          <mesh position={[-0.12, 0.14, 0.03]} rotation={[0, 0, 0.28]}>
            <capsuleGeometry args={[0.032, 0.07, 4, 8]} />
            <meshStandardMaterial color="#C88B57" roughness={0.82} />
          </mesh>
          <group position={[0.11, 0.16, 0.03]} ref={teddyArmRRef}>
            <mesh position={[0.03, -0.04, 0]} rotation={[0, 0, -0.25]}>
              <capsuleGeometry args={[0.032, 0.07, 4, 8]} />
              <meshStandardMaterial color="#C88B57" roughness={0.82} />
            </mesh>
          </group>
          {/* Head + Ears + Blinking Eyes */}
          <group ref={teddyHeadRef} position={[0, 0.26, 0.01]}>
            <mesh>
              <sphereGeometry args={[0.1, 14, 12]} />
              <meshStandardMaterial color="#C88B57" roughness={0.8} />
            </mesh>
            <mesh position={[0, -0.02, 0.078]}>
              <sphereGeometry args={[0.048, 10, 10]} />
              <meshStandardMaterial color="#F7E6CE" roughness={0.78} />
            </mesh>
            <mesh position={[0, -0.01, 0.122]}>
              <sphereGeometry args={[0.014, 8, 8]} />
              <meshStandardMaterial color="#3B241A" roughness={0.35} />
            </mesh>
            {[-0.072, 0.072].map((x) => (
              <mesh key={x} position={[x, 0.082, 0]}>
                <sphereGeometry args={[0.034, 10, 10]} />
                <meshStandardMaterial color="#C88B57" roughness={0.82} />
              </mesh>
            ))}
            {/* Eyes + Blinking Lids */}
            <mesh position={[-0.036, 0.02, 0.088]}>
              <sphereGeometry args={[0.012, 8, 8]} />
              <meshStandardMaterial color="#181210" roughness={0.15} />
            </mesh>
            <mesh position={[0.036, 0.02, 0.088]}>
              <sphereGeometry args={[0.012, 8, 8]} />
              <meshStandardMaterial color="#181210" roughness={0.15} />
            </mesh>
            <mesh ref={teddyLidLRef} position={[-0.036, 0.02, 0.091]} scale={[1, 0.08, 1]}>
              <sphereGeometry args={[0.013, 8, 8]} />
              <meshStandardMaterial color="#C88B57" roughness={0.8} />
            </mesh>
            <mesh ref={teddyLidRRef} position={[0.036, 0.02, 0.091]} scale={[1, 0.08, 1]}>
              <sphereGeometry args={[0.013, 8, 8]} />
              <meshStandardMaterial color="#C88B57" roughness={0.8} />
            </mesh>
          </group>
          <Text position={[0, -0.01, 0.24]} fontSize={0.058} color="#FFF9EC" anchorX="center">
            Teddy
          </Text>
        </group>

        {/* 2. Mini Smartphone (Mid-Left) */}
        <group
          position={[-0.51, 0.72, -0.05]}
          rotation={[0, 0.14, 0]}
          scale={activatedId === 'phone' ? 1.09 : hoveredId === 'phone' ? 1.06 : 1}
          onPointerOver={(e) => {
            e.stopPropagation();
            setHoveredId('phone');
          }}
          onPointerOut={() => setHoveredId(null)}
          onPointerDown={(e) => {
            e.stopPropagation();
            phoneDragStartY.current = e.clientY;
          }}
          onPointerMove={(e) => {
            if (phoneDragStartY.current === null || activatedId !== 'phone') return;
            const dy = e.clientY - phoneDragStartY.current;
            if (Math.abs(dy) > 8) {
              setPhoneScroll((prev) => (prev - dy * 0.6 + 160) % 160);
              phoneDragStartY.current = e.clientY;
            }
          }}
          onPointerUp={() => {
            phoneDragStartY.current = null;
          }}
          onClick={(e) => handleSelect(LITTLE_THINGS_ITEMS[1], e)}
        >
          {/* Small Stand */}
          <RoundedBox args={[0.14, 0.03, 0.12]} radius={0.01} position={[0, 0.015, 0]}>
            <meshStandardMaterial color="#7C5234" roughness={0.65} />
          </RoundedBox>
          {/* Phone Body */}
          <group position={[0, 0.16, 0]} rotation={[-0.32, 0, 0]}>
            <RoundedBox args={[0.17, 0.3, 0.022]} radius={0.018}>
              <meshStandardMaterial color="#25222D" roughness={0.28} metalness={0.55} />
            </RoundedBox>
            <mesh position={[0, 0, 0.013]}>
              <planeGeometry args={[0.145, 0.265]} />
              <meshStandardMaterial
                map={phoneTexture}
                emissive="#FFFFFF"
                emissiveMap={phoneTexture}
                emissiveIntensity={activatedId === 'phone' ? 0.85 : 0.22}
                roughness={0.2}
              />
            </mesh>
          </group>
          <Text position={[0, -0.01, 0.2]} fontSize={0.058} color="#FFF9EC" anchorX="center">
            Phone
          </Text>
        </group>

        {/* 3. Flower Pot (Center) */}
        <group
          position={[0, 0.72, -0.14]}
          scale={activatedId === 'flowers' ? 1.07 : hoveredId === 'flowers' ? 1.06 : 1}
          onPointerOver={(e) => {
            e.stopPropagation();
            setHoveredId('flowers');
          }}
          onPointerOut={() => setHoveredId(null)}
          onClick={(e) => handleSelect(LITTLE_THINGS_ITEMS[2], e)}
        >
          {/* Ceramic Pot */}
          <mesh position={[0, 0.075, 0]}>
            <cylinderGeometry args={[0.095, 0.072, 0.15, 14]} />
            <meshStandardMaterial color="#F2E2D0" roughness={0.45} />
          </mesh>
          <mesh position={[0, 0.145, 0]}>
            <cylinderGeometry args={[0.105, 0.102, 0.025, 14]} />
            <meshStandardMaterial color="#D9A6A0" roughness={0.42} />
          </mesh>
          {/* Stem & Leaves */}
          <mesh position={[0, 0.22, 0]}>
            <cylinderGeometry args={[0.011, 0.014, 0.16, 6]} />
            <meshStandardMaterial color="#679D53" roughness={0.7} />
          </mesh>
          {[-1, 1].map((side) => (
            <mesh
              key={side}
              position={[side * 0.045, 0.19, 0]}
              rotation={[0, 0, side * -0.7]}
              scale={[1.4, 0.5, 0.7]}
            >
              <sphereGeometry args={[0.032, 8, 8]} />
              <meshStandardMaterial color="#7CB366" roughness={0.68} />
            </mesh>
          ))}
          {/* Blooming Flower */}
          <group ref={flowerHeadRef} position={[0, 0.31, 0]}>
            <mesh>
              <sphereGeometry args={[0.034, 10, 10]} />
              <meshStandardMaterial color="#F5C85C" roughness={0.4} />
            </mesh>
            {[0, 1, 2, 3, 4, 5].map((idx) => (
              <group key={idx} rotation={[0, (idx * Math.PI * 2) / 6, 0]}>
                <mesh
                  ref={(el) => {
                    petalRefs.current[idx] = el;
                  }}
                  position={[0, 0.02, 0.035]}
                  rotation={[0.28, 0, 0]}
                  scale={[0.85, 1.35, 0.4]}
                >
                  <sphereGeometry args={[0.034, 8, 8]} />
                  <meshStandardMaterial color="#E87A88" roughness={0.48} />
                </mesh>
              </group>
            ))}
          </group>
          {/* Two Tiny Brief Butterflies */}
          {[butterfly1Ref, butterfly2Ref].map((bfRef, idx) => (
            <group key={idx} ref={bfRef} visible={false}>
              <mesh position={[-0.02, 0, 0]} rotation={[0.3, 0, 0.4]}>
                <planeGeometry args={[0.045, 0.035]} />
                <meshBasicMaterial
                  color={idx === 0 ? '#F5C85C' : '#F4A6B8'}
                  side={THREE.DoubleSide}
                />
              </mesh>
              <mesh position={[0.02, 0, 0]} rotation={[0.3, 0, -0.4]}>
                <planeGeometry args={[0.045, 0.035]} />
                <meshBasicMaterial
                  color={idx === 0 ? '#F5C85C' : '#F4A6B8'}
                  side={THREE.DoubleSide}
                />
              </mesh>
            </group>
          ))}
          <Text position={[0, -0.01, 0.22]} fontSize={0.058} color="#FFF9EC" anchorX="center">
            Flower
          </Text>
        </group>

        {/* 4. Mini Diary (Mid-Right) */}
        <group
          position={[0.51, 0.72, -0.05]}
          rotation={[0, -0.14, 0]}
          scale={activatedId === 'diary' ? 1.09 : hoveredId === 'diary' ? 1.06 : 1}
          onPointerOver={(e) => {
            e.stopPropagation();
            setHoveredId('diary');
          }}
          onPointerOut={() => setHoveredId(null)}
          onClick={(e) => handleSelect(LITTLE_THINGS_ITEMS[3], e)}
        >
          {/* Back Cover & Cream Page Block */}
          <RoundedBox args={[0.24, 0.02, 0.3]} radius={0.008} position={[0, 0.015, 0]}>
            <meshStandardMaterial color="#4A7BB8" roughness={0.45} />
          </RoundedBox>
          <mesh position={[0.006, 0.035, 0]}>
            <boxGeometry args={[0.215, 0.032, 0.275]} />
            <meshStandardMaterial color="#FFF6E8" roughness={0.85} />
          </mesh>
          {/* Turning Page */}
          <group ref={diaryPageRef} position={[-0.1, 0.052, 0]}>
            <mesh position={[0.1, 0, 0]}>
              <boxGeometry args={[0.2, 0.005, 0.265]} />
              <meshStandardMaterial color="#FFF9F0" roughness={0.85} />
            </mesh>
          </group>
          {/* Hinged Front Cover + Ribbon */}
          <group ref={diaryCoverRef} position={[-0.115, 0.056, 0]}>
            <RoundedBox args={[0.24, 0.018, 0.3]} radius={0.008} position={[0.115, 0, 0]}>
              <meshStandardMaterial color="#548CCB" roughness={0.42} />
            </RoundedBox>
            {/* Gold Ribbon */}
            <mesh position={[0.18, 0.011, 0]}>
              <boxGeometry args={[0.022, 0.004, 0.305]} />
              <meshStandardMaterial color={THEME.colors.champagneGold} metalness={0.7} roughness={0.3} />
            </mesh>
          </group>
          <Text position={[0, -0.01, 0.22]} fontSize={0.058} color="#FFF9EC" anchorX="center">
            Diary
          </Text>
        </group>

        {/* 5. Surprise Gift Box (Right) */}
        <group
          position={[1.02, 0.72, 0.12]}
          rotation={[0, -0.24, 0]}
          scale={activatedId === 'gift-box' ? 1.08 : hoveredId === 'gift-box' ? 1.06 : 1}
          onPointerOver={(e) => {
            e.stopPropagation();
            setHoveredId('gift-box');
          }}
          onPointerOut={() => setHoveredId(null)}
          onClick={(e) => handleSelect(LITTLE_THINGS_ITEMS[4], e)}
        >
          {/* Box Base */}
          <RoundedBox args={[0.22, 0.18, 0.22]} radius={0.025} position={[0, 0.09, 0]}>
            <meshStandardMaterial color="#E85D75" roughness={0.35} />
          </RoundedBox>
          <mesh position={[0, 0.09, 0]}>
            <boxGeometry args={[0.228, 0.182, 0.04]} />
            <meshStandardMaterial color={THEME.colors.champagneGold} metalness={0.8} roughness={0.25} />
          </mesh>
          <mesh position={[0, 0.09, 0]}>
            <boxGeometry args={[0.04, 0.182, 0.228]} />
            <meshStandardMaterial color={THEME.colors.champagneGold} metalness={0.8} roughness={0.25} />
          </mesh>
          {/* Hinged Lid */}
          <group ref={giftLidRef} position={[0, 0.21, -0.11]}>
            <RoundedBox args={[0.245, 0.05, 0.245]} radius={0.02} position={[0, 0, 0.11]}>
              <meshStandardMaterial color="#D64862" roughness={0.34} />
            </RoundedBox>
            <mesh position={[0, 0.032, 0.11]}>
              <torusGeometry args={[0.035, 0.01, 6, 14]} />
              <meshStandardMaterial color={THEME.colors.champagneGold} metalness={0.82} roughness={0.25} />
            </mesh>
          </group>
          {/* Tiny Decorative Stars Appearing Briefly on Click */}
          {[0, 1, 2, 3].map((idx) => (
            <mesh
              key={idx}
              ref={(el) => {
                starRefs.current[idx] = el;
              }}
              visible={false}
            >
              <octahedronGeometry args={[0.026, 0]} />
              <meshStandardMaterial
                color="#F5C85C"
                emissive="#F5C85C"
                emissiveIntensity={0.85}
                roughness={0.25}
              />
            </mesh>
          ))}
          <Text position={[0, -0.01, 0.22]} fontSize={0.058} color="#FFF9EC" anchorX="center">
            Gift
          </Text>
        </group>
      </group>

      {/* Soft Natural Daylight Fill */}
      <pointLight position={[0, 2.2, 0.9]} color="#FFF5DF" intensity={1.35} distance={8} decay={2} />
    </group>
  );
});

export default LittleThingsGarden;
