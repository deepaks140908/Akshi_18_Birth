import { memo, useEffect, useMemo, useRef, useState } from 'react';
import { useFrame } from '@react-three/fiber';
import { RoundedBox, Text } from '@react-three/drei';
import * as THREE from 'three';
import { THEME } from '../config/theme';
import { useReducedMotion } from '../hooks/useReducedMotion';

/**
 * Creates a rounded-rectangle ShapeGeometry with normalized 0..1 UVs
 * so uploaded photos map cleanly onto rounded corners.
 */
function createRoundedPlaneGeometry(width, height, radius) {
  const x = -width / 2;
  const y = -height / 2;
  const shape = new THREE.Shape();
  shape.moveTo(x + radius, y);
  shape.lineTo(x + width - radius, y);
  shape.quadraticCurveTo(x + width, y, x + width, y + radius);
  shape.lineTo(x + width, y + height - radius);
  shape.quadraticCurveTo(x + width, y + height, x + width - radius, y + height);
  shape.lineTo(x + radius, y + height);
  shape.quadraticCurveTo(x, y + height, x, y + height - radius);
  shape.lineTo(x, y + radius);
  shape.quadraticCurveTo(x, y, x + radius, y);

  const geo = new THREE.ShapeGeometry(shape, 16);
  const pos = geo.attributes.position;
  const uvs = new Float32Array(pos.count * 2);
  for (let i = 0; i < pos.count; i++) {
    uvs[i * 2] = (pos.getX(i) - x) / width;
    uvs[i * 2 + 1] = (pos.getY(i) - y) / height;
  }
  geo.setAttribute('uv', new THREE.BufferAttribute(uvs, 2));
  return geo;
}

/**
 * Reusable 3D floating glass memory frame with lazy texture loading,
 * empty-state placeholder, hover response, and focus-to-camera animation.
 */
const MemoryFrame = memo(function MemoryFrame({
  memory,
  index,
  isSelected,
  isTargeted = false,
  isDimmed,
  isHeldByRabbit = false,
  shouldLoad,
  onSelect,
}) {
  const groupRef = useRef();
  const [hovered, setHovered] = useState(false);
  const [texture, setTexture] = useState(null);
  const prefersReducedMotion = useReducedMotion();

  const frameWidth = 1.32;
  const frameHeight = 1.66;
  const innerWidth = 1.08;
  const innerHeight = 1.42;

  const { innerPlaneGeo, borderEdges } = useMemo(() => {
    const inner = createRoundedPlaneGeometry(innerWidth, innerHeight, 0.06);
    const outerBox = new THREE.BoxGeometry(frameWidth + 0.01, frameHeight + 0.01, 0.09);
    const edges = new THREE.EdgesGeometry(outerBox);
    outerBox.dispose();
    return { innerPlaneGeo: inner, borderEdges: edges };
  }, []);

  useEffect(() => {
    return () => {
      innerPlaneGeo.dispose();
      borderEdges.dispose();
    };
  }, [innerPlaneGeo, borderEdges]);

  // Lazy-load local photograph only when active; gracefully handle missing files
  useEffect(() => {
    if (!shouldLoad || !memory.src) {
      return undefined;
    }

    let cancelled = false;
    const loader = new THREE.TextureLoader();

    loader.load(
      memory.src,
      (loadedTex) => {
        if (cancelled) {
          loadedTex.dispose();
          return;
        }
        loadedTex.colorSpace = THREE.SRGBColorSpace;
        loadedTex.minFilter = THREE.LinearMipmapLinearFilter;
        loadedTex.generateMipmaps = true;
        setTexture(loadedTex);
      },
      undefined,
      () => {
        if (!cancelled) {
          setTexture(null);
        }
      }
    );

    return () => {
      cancelled = true;
    };
  }, [shouldLoad, memory.src]);

  const activeTexture = shouldLoad && memory.src ? texture : null;

  useEffect(() => {
    return () => {
      if (texture) {
        texture.dispose();
      }
    };
  }, [texture]);

  useFrame(({ clock }, delta) => {
    if (!groupRef.current) return;
    const t = clock.getElapsedTime();

    const floatOffset = prefersReducedMotion ? 0 : Math.sin(t * 1.05 + index * 1.4) * 0.055;
    const targetPos = isSelected
      ? [0, 1.42, -7.7]
      : [memory.position[0], memory.position[1] + floatOffset, memory.position[2]];

    const targetRot = isSelected
      ? [0, 0, 0]
      : [
          memory.rotation[0],
          memory.rotation[1] + (hovered && !prefersReducedMotion ? Math.sin(t * 1.5) * 0.03 : 0),
          memory.rotation[2],
        ];

    const targetScale = isSelected ? 1.12 : hovered ? 1.05 : isDimmed ? 0.94 : 1.0;
    const smooth = prefersReducedMotion ? 1 : 1 - Math.exp(-5.5 * delta);

    groupRef.current.position.x = THREE.MathUtils.lerp(groupRef.current.position.x, targetPos[0], smooth);
    groupRef.current.position.y = THREE.MathUtils.lerp(groupRef.current.position.y, targetPos[1], smooth);
    groupRef.current.position.z = THREE.MathUtils.lerp(groupRef.current.position.z, targetPos[2], smooth);

    groupRef.current.rotation.x = THREE.MathUtils.lerp(groupRef.current.rotation.x, targetRot[0], smooth);
    groupRef.current.rotation.y = THREE.MathUtils.lerp(groupRef.current.rotation.y, targetRot[1], smooth);
    groupRef.current.rotation.z = THREE.MathUtils.lerp(groupRef.current.rotation.z, targetRot[2], smooth);

    const nextScale = THREE.MathUtils.lerp(groupRef.current.scale.x, targetScale, smooth);
    groupRef.current.scale.setScalar(nextScale);
  });

  const handlePointerOver = (e) => {
    e.stopPropagation();
    setHovered(true);
    document.body.style.cursor = 'pointer';
  };

  const handlePointerOut = (e) => {
    e.stopPropagation();
    setHovered(false);
    document.body.style.cursor = 'auto';
  };

  const handleClick = (e) => {
    e.stopPropagation();
    onSelect(index);
  };

  const glowOpacity = isSelected || isTargeted ? 0.85 : hovered ? 0.72 : isDimmed ? 0.14 : 0.36;

  return (
    <group
      ref={groupRef}
      visible={!isHeldByRabbit}
      position={memory.position}
      rotation={memory.rotation}
      onPointerOver={handlePointerOver}
      onPointerOut={handlePointerOut}
      onClick={handleClick}
    >
      {/* Glass outer frame */}
      <RoundedBox
        args={[frameWidth, frameHeight, 0.08]}
        radius={0.07}
        smoothness={4}
        castShadow
        receiveShadow
      >
        <meshPhysicalMaterial
          color={THEME.colors.deepEmerald}
          transmission={0.72}
          transparent
          opacity={isDimmed ? 0.45 : 1}
          ior={1.48}
          thickness={0.5}
          roughness={0.12}
          metalness={0.08}
          clearcoat={1}
          clearcoatRoughness={0.08}
          attenuationColor={THEME.colors.emeraldHighlight}
          attenuationDistance={1.4}
          envMapIntensity={1.6}
        />
      </RoundedBox>

      {/* Soft emerald glowing edges */}
      <lineSegments geometry={borderEdges}>
        <lineBasicMaterial
          color={hovered || isSelected || isTargeted ? THEME.colors.champagneGold : THEME.colors.aqua}
          transparent
          opacity={glowOpacity}
          toneMapped={false}
        />
      </lineSegments>

      {/* Champagne-gold inner trim accent */}
      <mesh position={[0, -innerHeight / 2 - 0.045, 0.044]}>
        <boxGeometry args={[0.42, 0.008, 0.006]} />
        <meshStandardMaterial
          color={THEME.colors.champagneGold}
          emissive={THEME.colors.champagneGold}
          emissiveIntensity={isDimmed ? 0.1 : 0.6}
          metalness={0.85}
          roughness={0.25}
          toneMapped={false}
        />
      </mesh>

      {/* Photo or Elegant Empty Placeholder Surface */}
      <mesh geometry={innerPlaneGeo} position={[0, 0.02, 0.044]}>
        {activeTexture ? (
          <meshBasicMaterial
            map={activeTexture}
            transparent={isDimmed}
            opacity={isDimmed ? 0.35 : 1}
          />
        ) : (
          <meshStandardMaterial
            color={THEME.colors.bgSecondary}
            roughness={0.45}
            metalness={0.2}
            transparent
            opacity={isDimmed ? 0.35 : 0.92}
          />
        )}
      </mesh>

      {/* Empty-state placeholder typography when no photo is loaded */}
      {!activeTexture && (
        <group position={[0, 0.03, 0.05]}>
          <mesh position={[0, 0.18, 0]}>
            <ringGeometry args={[0.11, 0.125, 32]} />
            <meshBasicMaterial
              color={THEME.colors.champagneGold}
              transparent
              opacity={isDimmed ? 0.2 : 0.65}
            />
          </mesh>
          <Text
            position={[0, -0.05, 0]}
            fontSize={0.075}
            maxWidth={0.92}
            textAlign="center"
            color={THEME.colors.textMain}
            anchorX="center"
            anchorY="middle"
            fillOpacity={isDimmed ? 0.3 : 0.92}
          >
            {memory.title}
          </Text>
          <Text
            position={[0, -0.21, 0]}
            fontSize={0.045}
            maxWidth={0.88}
            textAlign="center"
            color={THEME.colors.emeraldHighlight}
            anchorX="center"
            anchorY="middle"
            fillOpacity={isDimmed ? 0.2 : 0.78}
          >
            Awaiting a memory
          </Text>
        </group>
      )}

      {/* Subtle title plaque below photo when image is present */}
      {activeTexture && (
        <Text
          position={[0, -innerHeight / 2 - 0.095, 0.046]}
          fontSize={0.052}
          maxWidth={1.08}
          textAlign="center"
          color={THEME.colors.textMain}
          anchorX="center"
          anchorY="middle"
          fillOpacity={isDimmed ? 0.3 : 0.88}
        >
          {memory.title}
        </Text>
      )}
    </group>
  );
});

export default MemoryFrame;
