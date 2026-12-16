import { memo, useState } from 'react';
import { RoundedBox, Text } from '@react-three/drei';
import { LITTLE_THINGS_ITEMS } from '../../data/littleWorld';
import { useExperience } from '../../context/ExperienceContext';

/**
 * Zone 4: Little Things She Loves — Cute 3D collectible garden with teddy bear,
 * flowers, tiny gift box, stars, stationery, and floating hearts.
 */
const LittleThingsGarden = memo(function LittleThingsGarden({ position = [0, 0, -84] }) {
  const { showWorldMessage } = useExperience();
  const [hoveredId, setHoveredId] = useState(null);

  const handleSelect = (item, e) => {
    e.stopPropagation();
    showWorldMessage(item.title, item.message, item.color);
  };

  return (
    <group position={position}>
      {/* Emerald Garden Island */}
      <mesh position={[0, -0.35, 0]} receiveShadow>
        <cylinderGeometry args={[2.35, 2.05, 0.26, 32]} />
        <meshStandardMaterial color="#174B45" roughness={0.4} metalness={0.25} />
      </mesh>

      {/* 1. Cute Teddy Bear */}
      <group
        position={[-1.1, 0.05, 0.35]}
        scale={hoveredId === 'teddy' ? 1.1 : 1}
        onPointerOver={() => setHoveredId('teddy')}
        onPointerOut={() => setHoveredId(null)}
        onClick={(e) => handleSelect(LITTLE_THINGS_ITEMS[0], e)}
      >
        <mesh position={[0, 0.14, 0]} castShadow>
          <sphereGeometry args={[0.2, 14, 14]} />
          <meshStandardMaterial color="#D6B98C" roughness={0.7} />
        </mesh>
        <mesh position={[0, 0.42, 0.02]} castShadow>
          <sphereGeometry args={[0.17, 14, 14]} />
          <meshStandardMaterial color="#E6BC92" roughness={0.7} />
        </mesh>
        <Text position={[0, -0.18, 0.22]} fontSize={0.07} color="#F3EDE2" anchorX="center">
          Teddy
        </Text>
      </group>

      {/* 2. Emerald Blossoms */}
      <group
        position={[-0.35, 0.05, -0.65]}
        scale={hoveredId === 'flowers' ? 1.1 : 1}
        onPointerOver={() => setHoveredId('flowers')}
        onPointerOut={() => setHoveredId(null)}
        onClick={(e) => handleSelect(LITTLE_THINGS_ITEMS[1], e)}
      >
        <mesh position={[0, 0.16, 0]}>
          <cylinderGeometry args={[0.025, 0.025, 0.32, 8]} />
          <meshStandardMaterial color="#4C9B76" />
        </mesh>
        <mesh position={[0, 0.36, 0]} castShadow>
          <dodecahedronGeometry args={[0.18, 0]} />
          <meshStandardMaterial color="#75B9A7" emissive="#75B9A7" emissiveIntensity={0.4} />
        </mesh>
        <Text position={[0, -0.18, 0.22]} fontSize={0.07} color="#F3EDE2" anchorX="center">
          Flowers
        </Text>
      </group>

      {/* 3. Tiny Gift Box */}
      <group
        position={[0.45, 0.06, -0.6]}
        scale={hoveredId === 'gift-box' ? 1.1 : 1}
        onPointerOver={() => setHoveredId('gift-box')}
        onPointerOut={() => setHoveredId(null)}
        onClick={(e) => handleSelect(LITTLE_THINGS_ITEMS[2], e)}
      >
        <RoundedBox args={[0.36, 0.32, 0.36]} radius={0.04} position={[0, 0.16, 0]} castShadow>
          <meshStandardMaterial color="#E85D75" roughness={0.3} />
        </RoundedBox>
        <Text position={[0, -0.18, 0.22]} fontSize={0.07} color="#F3EDE2" anchorX="center">
          Gift
        </Text>
      </group>

      {/* 4. Golden Stars */}
      <group
        position={[1.15, 0.28, 0.3]}
        scale={hoveredId === 'stars' ? 1.15 : 1}
        onPointerOver={() => setHoveredId('stars')}
        onPointerOut={() => setHoveredId(null)}
        onClick={(e) => handleSelect(LITTLE_THINGS_ITEMS[3], e)}
      >
        <mesh castShadow>
          <octahedronGeometry args={[0.2, 0]} />
          <meshStandardMaterial color="#D69A32" emissive="#D69A32" emissiveIntensity={0.75} toneMapped={false} />
        </mesh>
        <Text position={[0, -0.4, 0.22]} fontSize={0.07} color="#F3EDE2" anchorX="center">
          Stars
        </Text>
      </group>

      {/* 5. Cute Stationery */}
      <group
        position={[0.25, 0.02, 0.65]}
        scale={hoveredId === 'stationery' ? 1.1 : 1}
        onPointerOver={() => setHoveredId('stationery')}
        onPointerOut={() => setHoveredId(null)}
        onClick={(e) => handleSelect(LITTLE_THINGS_ITEMS[4], e)}
      >
        <RoundedBox args={[0.34, 0.08, 0.44]} radius={0.02} position={[0, 0.06, 0]} castShadow>
          <meshStandardMaterial color="#548CCB" roughness={0.4} />
        </RoundedBox>
        <Text position={[0, -0.14, 0.28]} fontSize={0.07} color="#F3EDE2" anchorX="center">
          Stationery
        </Text>
      </group>

      {/* 6. Floating Hearts */}
      <group
        position={[-0.4, 0.32, 0.65]}
        scale={hoveredId === 'hearts' ? 1.15 : 1}
        onPointerOver={() => setHoveredId('hearts')}
        onPointerOut={() => setHoveredId(null)}
        onClick={(e) => handleSelect(LITTLE_THINGS_ITEMS[5], e)}
      >
        <mesh castShadow>
          <sphereGeometry args={[0.16, 14, 14]} />
          <meshStandardMaterial color="#9670BD" emissive="#9670BD" emissiveIntensity={0.6} toneMapped={false} />
        </mesh>
        <Text position={[0, -0.42, 0.22]} fontSize={0.07} color="#F3EDE2" anchorX="center">
          Hearts
        </Text>
      </group>

      <pointLight position={[0, 2.0, 0.5]} color="#E85D75" intensity={1.3} distance={8} decay={2} />
    </group>
  );
});

export default LittleThingsGarden;
