import { memo, useMemo } from 'react';
import { THEME } from '../../config/theme';
import CandleFlame from './CandleFlame';
import CakeCutAnimation from './CakeCutAnimation';
import CakeKnife3D from './CakeKnife3D';

/**
 * Prominent 3-tier luxury birthday cake in ivory, deep emerald, and champagne gold,
 * with 5 interactive candles, sugar pearls, flowers, and pre-separated cake cutting.
 */
const BirthdayCake3D = memo(function BirthdayCake3D({
  position = [-0.55, -0.32, 0],
  candlesLit,
  canExtinguish,
  onExtinguishCandle,
  showCuttingGuide,
  isCut,
  onCutTriggered,
  showCrumbs,
}) {
  const candlePositions = useMemo(
    () => [
      [0, 1.12, 0],
      [-0.22, 1.12, 0.14],
      [0.22, 1.12, 0.14],
      [-0.18, 1.12, -0.18],
      [0.18, 1.12, -0.18],
    ],
    []
  );

  const anyCandleLit = candlesLit.some(Boolean);

  return (
    <group position={position}>
      {/* Circular Champagne-Gold Cake Stand */}
      <mesh position={[0, -0.06, 0]}>
        <cylinderGeometry args={[1.15, 1.22, 0.1, 32]} />
        <meshStandardMaterial color={THEME.colors.champagneGold} metalness={0.75} roughness={0.25} />
      </mesh>

      {/* Bottom Tier (Main Body minus Pre-Separated Slice Wedge) */}
      <mesh position={[0, 0.22, 0]}>
        <cylinderGeometry
          args={[0.88, 0.9, 0.44, 24, 1, false, 0.3 + Math.PI * 0.26, Math.PI * 1.74]}
        />
        <meshStandardMaterial color="#F3EDE2" roughness={0.48} />
      </mesh>

      {/* Middle Tier (Deep Emerald Frosting) */}
      <mesh position={[0, 0.62, 0]}>
        <cylinderGeometry args={[0.66, 0.68, 0.36, 28]} />
        <meshStandardMaterial color={THEME.colors.deepEmerald} roughness={0.42} />
      </mesh>

      {/* Top Tier (Ivory Frosting) */}
      <mesh position={[0, 0.96, 0]}>
        <cylinderGeometry args={[0.45, 0.47, 0.32, 24]} />
        <meshStandardMaterial color="#FFFDF7" roughness={0.45} />
      </mesh>

      {/* Champagne-Gold Piping Rings */}
      {[
        [0.44, 0.67],
        [0.8, 0.46],
        [1.12, 0.45],
      ].map(([y, r], idx) => (
        <mesh key={idx} position={[0, y, 0]} rotation={[Math.PI / 2, 0, 0]}>
          <torusGeometry args={[r, 0.016, 8, 36]} />
          <meshStandardMaterial color={THEME.colors.champagneGold} metalness={0.82} roughness={0.22} />
        </mesh>
      ))}

      {/* Small Sugar Flowers & Pearls */}
      {[0, 1, 2, 3, 4, 5].map((i) => {
        const ang = (i * Math.PI * 2) / 6;
        return (
          <mesh
            key={i}
            position={[Math.cos(ang) * 0.67, 0.48, Math.sin(ang) * 0.67]}
          >
            <dodecahedronGeometry args={[0.045, 0]} />
            <meshStandardMaterial
              color={i % 2 === 0 ? '#FAD2DC' : THEME.colors.aqua}
              roughness={0.3}
            />
          </mesh>
        );
      })}

      {/* 5 Interactive Candles */}
      {candlePositions.map((pos, idx) => (
        <CandleFlame
          key={idx}
          index={idx}
          position={pos}
          isLit={candlesLit[idx]}
          canExtinguish={canExtinguish}
          onExtinguish={onExtinguishCandle}
        />
      ))}

      {/* Warm Candlelight Glow */}
      {anyCandleLit && (
        <pointLight
          position={[0, 1.55, 0.2]}
          color="#FFB347"
          intensity={1.75}
          distance={6}
          decay={2}
        />
      )}

      {/* Pre-separated Cake Slice & Plate */}
      <CakeCutAnimation isCut={isCut} showCrumbs={showCrumbs} />

      {/* Visible Cutting Guide Highlight */}
      {showCuttingGuide && !isCut && (
        <mesh position={[0.42, 0.45, 0.56]} rotation={[0, -0.7, 0]}>
          <boxGeometry args={[0.02, 0.04, 0.65]} />
          <meshStandardMaterial
            color={THEME.colors.champagneGold}
            emissive={THEME.colors.champagneGold}
            emissiveIntensity={1.4}
            toneMapped={false}
          />
        </mesh>
      )}

      {/* Interactive 3D Cake Knife */}
      <CakeKnife3D
        visible={showCuttingGuide || isCut}
        isCut={isCut}
        onCutTriggered={onCutTriggered}
      />
    </group>
  );
});

export default BirthdayCake3D;
