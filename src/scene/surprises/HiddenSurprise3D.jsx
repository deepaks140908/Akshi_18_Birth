import { useMemo, useRef, useState } from 'react';
import { useFrame } from '@react-three/fiber';
import * as THREE from 'three';
import { THEME } from '../../config/theme';
import { useExperience } from '../../context/ExperienceContext';
import { HIDDEN_STARS, SECRET_GIFT_BOXES } from '../../data/surprises';

function createStarShape(outerRadius = 0.22, innerRadius = 0.095, points = 5) {
  const shape = new THREE.Shape();
  for (let i = 0; i < points * 2; i += 1) {
    const angle = (i * Math.PI) / points - Math.PI / 2;
    const r = i % 2 === 0 ? outerRadius : innerRadius;
    const x = Math.cos(angle) * r;
    const y = Math.sin(angle) * r;
    if (i === 0) shape.moveTo(x, y);
    else shape.lineTo(x, y);
  }
  shape.closePath();
  return shape;
}

/**
 * Miniature 3D luxury secret gift box placed subtly inside selected sections.
 * Clicking opens its lid and reveals a short friendship message.
 */
function SecretGiftBoxItem({ gift, isOpened, onOpen, reducedMotion }) {
  const groupRef = useRef(null);
  const lidRef = useRef(null);
  const [hovered, setHovered] = useState(false);

  useFrame(({ clock }, delta) => {
    const t = clock.getElapsedTime();
    if (groupRef.current) {
      const bob = reducedMotion ? 0 : Math.sin(t * 1.4 + gift.position[0]) * 0.045;
      groupRef.current.position.y = gift.position[1] + bob;
      if (!reducedMotion) {
        groupRef.current.rotation.y += delta * (hovered ? 0.8 : 0.28);
      }
      const targetScale = hovered ? 1.12 : 1;
      const nextScale = THREE.MathUtils.lerp(groupRef.current.scale.x, targetScale, 0.12);
      groupRef.current.scale.setScalar(nextScale);
    }
    if (lidRef.current) {
      const targetTilt = isOpened ? -0.78 : hovered ? -0.14 : 0;
      lidRef.current.rotation.x = THREE.MathUtils.lerp(
        lidRef.current.rotation.x,
        targetTilt,
        0.1
      );
    }
  });

  return (
    <group
      ref={groupRef}
      position={gift.position}
      onClick={(e) => {
        e.stopPropagation();
        onOpen(gift);
      }}
      onPointerOver={(e) => {
        e.stopPropagation();
        setHovered(true);
        document.body.style.cursor = 'pointer';
      }}
      onPointerOut={() => {
        setHovered(false);
        document.body.style.cursor = 'auto';
      }}
    >
      {/* Box Base */}
      <mesh castShadow receiveShadow>
        <boxGeometry args={[0.34, 0.26, 0.34]} />
        <meshStandardMaterial
          color={THEME.colors.velvetBlack}
          roughness={0.35}
          metalness={0.25}
        />
      </mesh>

      {/* Gold Satin Ribbons on Base */}
      <mesh>
        <boxGeometry args={[0.355, 0.265, 0.06]} />
        <meshStandardMaterial
          color={THEME.colors.champagneGold}
          metalness={0.85}
          roughness={0.2}
        />
      </mesh>
      <mesh>
        <boxGeometry args={[0.06, 0.265, 0.355]} />
        <meshStandardMaterial
          color={THEME.colors.champagneGold}
          metalness={0.85}
          roughness={0.2}
        />
      </mesh>

      {/* Hinged Lid */}
      <group ref={lidRef} position={[0, 0.14, -0.16]}>
        <group position={[0, 0.03, 0.16]}>
          <mesh castShadow>
            <boxGeometry args={[0.37, 0.07, 0.37]} />
            <meshStandardMaterial
              color={THEME.colors.rubyBurgundy}
              roughness={0.38}
              metalness={0.22}
            />
          </mesh>
          <mesh>
            <boxGeometry args={[0.38, 0.075, 0.065]} />
            <meshStandardMaterial
              color={THEME.colors.liquidGold}
              metalness={0.9}
              roughness={0.18}
            />
          </mesh>
          {/* Bow Knot */}
          <mesh position={[-0.06, 0.055, 0]} rotation={[0, 0, 0.45]}>
            <torusGeometry args={[0.045, 0.014, 8, 18]} />
            <meshStandardMaterial
              color={THEME.colors.liquidGold}
              metalness={0.9}
              roughness={0.18}
            />
          </mesh>
          <mesh position={[0.06, 0.055, 0]} rotation={[0, 0, -0.45]}>
            <torusGeometry args={[0.045, 0.014, 8, 18]} />
            <meshStandardMaterial
              color={THEME.colors.liquidGold}
              metalness={0.9}
              roughness={0.18}
            />
          </mesh>
        </group>
      </group>

      {/* Subtle Warm Beacon Glow */}
      <pointLight
        position={[0, 0.24, 0]}
        intensity={hovered ? 1.1 : isOpened ? 0.35 : 0.65}
        distance={2.2}
        color={THEME.colors.liquidGold}
      />
    </group>
  );
}

/**
 * Discoverable 3D faceted golden star for the 5-star Treasure Hunt.
 */
function HiddenStarItem({ star, isFound, onDiscover, reducedMotion }) {
  const meshRef = useRef(null);
  const [hovered, setHovered] = useState(false);

  const starGeom = useMemo(() => {
    const shape = createStarShape(0.2, 0.088, 5);
    const geom = new THREE.ExtrudeGeometry(shape, {
      depth: 0.05,
      bevelEnabled: true,
      bevelThickness: 0.02,
      bevelSize: 0.018,
      bevelSegments: 2,
    });
    geom.center();
    return geom;
  }, []);

  useFrame(({ clock }, delta) => {
    if (!meshRef.current) return;
    const t = clock.getElapsedTime();
    const bob = reducedMotion ? 0 : Math.sin(t * 1.9 + star.position[2]) * 0.065;
    meshRef.current.position.y = star.position[1] + bob;
    if (!reducedMotion) {
      meshRef.current.rotation.y += delta * (hovered ? 1.5 : 0.65);
    }
    const targetScale = isFound ? 0.55 : hovered ? 1.24 : 1;
    meshRef.current.scale.lerp(
      new THREE.Vector3(targetScale, targetScale, targetScale),
      0.14
    );
  });

  return (
    <group>
      <mesh
        ref={meshRef}
        geometry={starGeom}
        position={star.position}
        onClick={(e) => {
          e.stopPropagation();
          onDiscover(star);
        }}
        onPointerOver={(e) => {
          e.stopPropagation();
          setHovered(true);
          document.body.style.cursor = 'pointer';
        }}
        onPointerOut={() => {
          setHovered(false);
          document.body.style.cursor = 'auto';
        }}
      >
        <meshStandardMaterial
          color={isFound ? THEME.colors.roseGold : THEME.colors.liquidGold}
          emissive={isFound ? THEME.colors.antiqueGold : THEME.colors.champagneGold}
          emissiveIntensity={isFound ? 0.25 : hovered ? 1.15 : 0.7}
          metalness={0.92}
          roughness={0.14}
          transparent
          opacity={isFound ? 0.45 : 1}
        />
      </mesh>
      {!isFound && (
        <pointLight
          position={star.position}
          intensity={hovered ? 1.25 : 0.75}
          distance={2.6}
          color={THEME.colors.liquidGold}
        />
      )}
    </group>
  );
}

/**
 * Renders the current phase's optional hidden gift box and/or hidden golden star.
 */
export default function HiddenSurprise3D() {
  const {
    currentPhase,
    foundStarIds,
    openedGiftIds,
    discoverStar,
    openSecretGift,
    perfSettings,
  } = useExperience();

  const phaseGifts = useMemo(
    () => SECRET_GIFT_BOXES.filter((g) => g.phase === currentPhase),
    [currentPhase]
  );

  const phaseStars = useMemo(
    () => HIDDEN_STARS.filter((s) => s.phase === currentPhase),
    [currentPhase]
  );

  if (phaseGifts.length === 0 && phaseStars.length === 0) return null;

  return (
    <group>
      {phaseGifts.map((gift) => (
        <SecretGiftBoxItem
          key={gift.id}
          gift={gift}
          isOpened={openedGiftIds.includes(gift.id)}
          onOpen={openSecretGift}
          reducedMotion={perfSettings.reducedMotion}
        />
      ))}
      {phaseStars.map((star) => (
        <HiddenStarItem
          key={star.id}
          star={star}
          isFound={foundStarIds.includes(star.id)}
          onDiscover={discoverStar}
          reducedMotion={perfSettings.reducedMotion}
        />
      ))}
    </group>
  );
}
