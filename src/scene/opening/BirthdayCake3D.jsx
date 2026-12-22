import { memo, useMemo } from 'react';
import { THEME } from '../../config/theme';
import { RealisticRose3D } from '../shared/RealisticModels';
import CandleFlame from './CandleFlame';
import CakeCutAnimation from './CakeCutAnimation';
import CakeKnife3D from './CakeKnife3D';
import CakeTopperDoll3D from './CakeTopperDoll3D';

const TIERS = [
  { rTop: 1.04, rBot: 1.06, height: 0.34, yCenter: 0.17, yTop: 0.34 },
  { rTop: 0.82, rBot: 0.84, height: 0.3, yCenter: 0.49, yTop: 0.64 },
  { rTop: 0.62, rBot: 0.64, height: 0.27, yCenter: 0.775, yTop: 0.91 },
  { rTop: 0.44, rBot: 0.46, height: 0.24, yCenter: 1.03, yTop: 1.15 },
  { rTop: 0.28, rBot: 0.295, height: 0.22, yCenter: 1.26, yTop: 1.37 },
];

const IVORY_FROSTING = '#FFFDF7';
const CREAM_PIPING = '#FBF5E8';

/**
 * Grand 5-tier luxury birthday cake in smooth ivory-white buttercream frosting
 * with champagne-gold borders, piped pearls, sugar roses, 18 candles across
 * every tier's exposed ledge, and a dancing royal-navy-blue doll topper.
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
  // 18 small birthday candles distributed cleanly on all 5 tiers' exposed ledges
  const candlePositions = useMemo(() => {
    const positions = [];
    const addRing = (y, r, angles) => {
      angles.forEach((theta) => {
        positions.push([Math.sin(theta) * r, y, Math.cos(theta) * r]);
      });
    };

    // Tier 1 ledge (5 candles avoiding the front-right cut slice [0.3, 1.12])
    addRing(0.34, 0.93, [1.55, 2.55, 3.55, 4.55, 5.55]);
    // Tier 2 ledge (4 candles)
    addRing(0.64, 0.72, [0.55, 2.12, 3.69, 5.26]);
    // Tier 3 ledge (4 candles, staggered)
    addRing(0.91, 0.53, [1.25, 2.82, 4.39, 5.96]);
    // Tier 4 ledge (3 candles, clear of front center)
    addRing(1.15, 0.36, [0.95, 3.04, 5.13]);
    // Tier 5 top (2 candles at back-left & back-right behind the dancing doll)
    positions.push([-0.16, 1.37, -0.13], [0.16, 1.37, -0.13]);

    return positions;
  }, []);

  const anyCandleLit = candlesLit.some(Boolean);

  return (
    <group position={position}>
      {/* Circular Champagne-Gold Cake Stand */}
      <mesh position={[0, -0.06, 0]}>
        <cylinderGeometry args={[1.22, 1.28, 0.1, 36]} />
        <meshStandardMaterial color={THEME.colors.champagneGold} metalness={0.78} roughness={0.22} />
      </mesh>
      {/* Stand Base Rim */}
      <mesh position={[0, -0.11, 0]} rotation={[Math.PI / 2, 0, 0]}>
        <torusGeometry args={[1.26, 0.018, 8, 36]} />
        <meshStandardMaterial color={THEME.colors.champagneGold} metalness={0.82} roughness={0.2} />
      </mesh>

      {/* Tier 1: Bottom Tier (minus Pre-Separated Slice Wedge) */}
      <mesh position={[0, TIERS[0].yCenter, 0]}>
        <cylinderGeometry
          args={[
            TIERS[0].rTop,
            TIERS[0].rBot,
            TIERS[0].height,
            32,
            1,
            false,
            0.3 + Math.PI * 0.26,
            Math.PI * 1.74,
          ]}
        />
        <meshStandardMaterial color={IVORY_FROSTING} roughness={0.44} />
      </mesh>

      {/* Tiers 2–5: Smooth Ivory-White Buttercream Tiers */}
      {TIERS.slice(1).map((tier, idx) => (
        <mesh key={`tier-${idx + 2}`} position={[0, tier.yCenter, 0]}>
          <cylinderGeometry args={[tier.rTop, tier.rBot, tier.height, 32]} />
          <meshStandardMaterial color={IVORY_FROSTING} roughness={0.44} />
        </mesh>
      ))}

      {/* Soft Rounded Buttercream Top Edges + Champagne-Gold Step Borders for All 5 Tiers */}
      {TIERS.map((tier, idx) => (
        <group key={`trim-${idx}`}>
          {/* Softly rounded ivory buttercream edge at top of tier */}
          <mesh position={[0, tier.yTop - 0.01, 0]} rotation={[Math.PI / 2, 0, 0]}>
            <torusGeometry args={[tier.rTop - 0.008, 0.014, 8, 36]} />
            <meshStandardMaterial color={CREAM_PIPING} roughness={0.42} />
          </mesh>
          {/* Champagne-gold decorative border around tier base/step */}
          <mesh position={[0, tier.yCenter - tier.height / 2 + 0.01, 0]} rotation={[Math.PI / 2, 0, 0]}>
            <torusGeometry args={[tier.rBot + 0.004, 0.011, 8, 36]} />
            <meshStandardMaterial color={THEME.colors.champagneGold} metalness={0.82} roughness={0.2} />
          </mesh>
        </group>
      ))}

      {/* Subtle Champagne-Gold Piping Ring on Top Tier Edge */}
      <mesh position={[0, 1.37, 0]} rotation={[Math.PI / 2, 0, 0]}>
        <torusGeometry args={[0.275, 0.009, 8, 32]} />
        <meshStandardMaterial color={THEME.colors.champagneGold} metalness={0.82} roughness={0.2} />
      </mesh>

      {/* Delicate Piped Champagne-Gold Sugar Pearls on Bottom & Middle Tier Bases */}
      {Array.from({ length: 18 }, (_, i) => {
        const ang = (i * Math.PI * 2) / 18;
        return (
          <mesh key={`pearl-1-${i}`} position={[Math.sin(ang) * 1.07, 0.024, Math.cos(ang) * 1.07]}>
            <sphereGeometry args={[0.02, 8, 8]} />
            <meshStandardMaterial color={THEME.colors.champagneGold} metalness={0.78} roughness={0.22} />
          </mesh>
        );
      })}
      {Array.from({ length: 12 }, (_, i) => {
        const ang = (i * Math.PI * 2) / 12;
        return (
          <mesh key={`pearl-3-${i}`} position={[Math.sin(ang) * 0.645, 0.655, Math.cos(ang) * 0.645]}>
            <sphereGeometry args={[0.014, 8, 8]} />
            <meshStandardMaterial color={CREAM_PIPING} roughness={0.4} />
          </mesh>
        );
      })}

      {/* Sculpted 3D Sugar Roses Along the Lower Cake Ledge */}
      {[1.95, 3.05, 4.15, 5.15].map((ang, i) => (
        <RealisticRose3D
          key={`rose-${i}`}
          position={[Math.sin(ang) * 0.87, 0.355, Math.cos(ang) * 0.87]}
          scale={0.25}
          petalColor={i % 2 === 0 ? THEME.colors.warmIvory : THEME.colors.roseGold}
          withStem={false}
        />
      ))}

      {/* 18 Small Interactive Birthday Candles Across All 5 Tiers */}
      {candlePositions.map((pos, idx) => (
        <CandleFlame
          key={idx}
          index={idx}
          position={pos}
          scale={0.76}
          isLit={candlesLit[idx] ?? false}
          canExtinguish={canExtinguish}
          onExtinguish={onExtinguishCandle}
        />
      ))}

      {/* Adorable 3D Dancing Doll Cake Topper (Royal Navy Blue & Gold) on Tier 5 */}
      <CakeTopperDoll3D position={[0, 1.37, 0.03]} scale={0.95} />

      {/* Warm Candlelight Glow */}
      {anyCandleLit && (
        <pointLight
          position={[0, 1.75, 0.25]}
          color="#FFB347"
          intensity={1.85}
          distance={6.5}
          decay={2}
        />
      )}

      {/* Pre-separated Cake Slice & Plate */}
      <CakeCutAnimation isCut={isCut} showCrumbs={showCrumbs} />

      {/* Visible Cutting Guide Highlight */}
      {showCuttingGuide && !isCut && (
        <mesh position={[0.42, 0.35, 0.56]} rotation={[0, -0.7, 0]}>
          <boxGeometry args={[0.02, 0.035, 0.65]} />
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
