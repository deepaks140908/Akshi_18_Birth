import { memo, useState } from 'react';
import { RoundedBox, Text } from '@react-three/drei';
import { THEME } from '../../config/theme';
import { LITTLE_THINGS_ITEMS } from '../../data/littleWorld';
import { useExperience } from '../../context/ExperienceContext';
import {
  RealisticRose3D,
  RealisticTeddy3D,
  SculptedHeart3D,
  Star5Point3D,
} from '../shared/RealisticModels';

/**
 * Zone 4: Little Things She Loves — Realistic 3D collectible garden with
 * sculpted teddy bear, roses, ribboned gift box, 5-point star, stationery, and heart.
 */
const LittleThingsGarden = memo(function LittleThingsGarden({
  position = [5.2, -0.82, -82.0],
  isFocused = true,
  onSelectZone,
}) {
  const { showWorldMessage } = useExperience();
  const [hoveredId, setHoveredId] = useState(null);
  const [activatedId, setActivatedId] = useState(null);

  const handleSelect = (item, e) => {
    e.stopPropagation();
    setActivatedId(item.id);
    showWorldMessage(item.title, item.message, item.color);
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
      {/* Meadow Stone & Wood Garden Terrace */}
      <mesh position={[0, 0.08, 0]} receiveShadow>
        <cylinderGeometry args={[2.15, 2.25, 0.18, 28]} />
        <meshStandardMaterial color="#A5CF85" roughness={0.78} />
      </mesh>
      <mesh position={[0, 0.18, 0]} rotation={[Math.PI / 2, 0, 0]}>
        <torusGeometry args={[2.12, 0.03, 6, 36]} />
        <meshStandardMaterial color="#916544" roughness={0.7} />
      </mesh>

      {/* 1. Realistic Teddy Bear */}
      <group
        position={[-1.05, 0.22, 0.35]}
        scale={activatedId === 'teddy' ? 1.14 : hoveredId === 'teddy' ? 1.08 : 1}
        onPointerOver={() => setHoveredId('teddy')}
        onPointerOut={() => setHoveredId(null)}
        onClick={(e) => handleSelect(LITTLE_THINGS_ITEMS[0], e)}
      >
        <RealisticTeddy3D scale={0.78} withGift={false} />
        <Text position={[0, -0.08, 0.26]} fontSize={0.07} color="#F3EDE2" anchorX="center">
          Teddy
        </Text>
      </group>

      {/* 2. Realistic Rose-Gold & Ivory Blossoms */}
      <group
        position={[-0.35, 0.1, -0.65]}
        scale={hoveredId === 'flowers' ? 1.1 : 1}
        onPointerOver={() => setHoveredId('flowers')}
        onPointerOut={() => setHoveredId(null)}
        onClick={(e) => handleSelect(LITTLE_THINGS_ITEMS[1], e)}
      >
        <RealisticRose3D position={[0, 0.16, 0]} scale={1.05} petalColor="#B97872" />
        <RealisticRose3D position={[0.2, 0.1, 0.1]} scale={0.75} petalColor="#F6EBDD" />
        <Text position={[0, -0.24, 0.22]} fontSize={0.07} color="#F6EBDD" anchorX="center">
          Flowers
        </Text>
      </group>

      {/* 3. Ribboned Gift Box */}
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
        <mesh position={[0, 0.16, 0]}>
          <boxGeometry args={[0.37, 0.33, 0.065]} />
          <meshStandardMaterial color={THEME.colors.champagneGold} metalness={0.85} />
        </mesh>
        <mesh position={[0, 0.16, 0]}>
          <boxGeometry args={[0.065, 0.33, 0.37]} />
          <meshStandardMaterial color={THEME.colors.champagneGold} metalness={0.85} />
        </mesh>
        <Text position={[0, -0.18, 0.22]} fontSize={0.07} color="#F3EDE2" anchorX="center">
          Gift
        </Text>
      </group>

      {/* 4. 5-Pointed Golden Star */}
      <group
        position={[1.15, 0.28, 0.3]}
        scale={hoveredId === 'stars' ? 1.15 : 1}
        onPointerOver={() => setHoveredId('stars')}
        onPointerOut={() => setHoveredId(null)}
        onClick={(e) => handleSelect(LITTLE_THINGS_ITEMS[3], e)}
      >
        <Star5Point3D scale={0.85} color="#D69A32" emissiveIntensity={0.65} />
        <Text position={[0, -0.4, 0.22]} fontSize={0.07} color="#F3EDE2" anchorX="center">
          Stars
        </Text>
      </group>

      {/* 5. Cute Stationery (Notebook + Pen) */}
      <group
        position={[0.25, 0.02, 0.65]}
        scale={hoveredId === 'stationery' ? 1.1 : 1}
        onPointerOver={() => setHoveredId('stationery')}
        onPointerOut={() => setHoveredId(null)}
        onClick={(e) => handleSelect(LITTLE_THINGS_ITEMS[4], e)}
      >
        <RoundedBox args={[0.34, 0.07, 0.44]} radius={0.02} position={[0, 0.06, 0]} castShadow>
          <meshStandardMaterial color="#548CCB" roughness={0.4} />
        </RoundedBox>
        <mesh position={[0.18, 0.11, 0]} rotation={[Math.PI / 2, 0, 0.25]}>
          <cylinderGeometry args={[0.015, 0.012, 0.34, 8]} />
          <meshStandardMaterial color={THEME.colors.champagneGold} metalness={0.8} />
        </mesh>
        <Text position={[0, -0.14, 0.28]} fontSize={0.07} color="#F3EDE2" anchorX="center">
          Stationery
        </Text>
      </group>

      {/* 6. Sculpted Heart */}
      <group
        position={[-0.4, 0.32, 0.65]}
        scale={hoveredId === 'hearts' ? 1.15 : 1}
        onPointerOver={() => setHoveredId('hearts')}
        onPointerOut={() => setHoveredId(null)}
        onClick={(e) => handleSelect(LITTLE_THINGS_ITEMS[5], e)}
      >
        <SculptedHeart3D scale={0.72} color="#9670BD" emissiveIntensity={0.5} />
        <Text position={[0, -0.42, 0.22]} fontSize={0.07} color="#F3EDE2" anchorX="center">
          Hearts
        </Text>
      </group>

      <pointLight position={[0, 2.0, 0.5]} color="#E85D75" intensity={1.3} distance={8} decay={2} />
    </group>
  );
});

export default LittleThingsGarden;
