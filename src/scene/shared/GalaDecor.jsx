import { memo, useMemo, useRef } from 'react';
import { useFrame } from '@react-three/fiber';
import { THEME } from '../../config/theme';
import { useReducedMotion } from '../../hooks/useReducedMotion';
import { getBlackMarbleTexture, getVelvetWallTexture } from '../../utils/proceduralTextures';
import { RealisticRose3D } from './RealisticModels';

const VARIANT_CONFIG = {
  ballroom: { archTint: THEME.colors.antiqueGold, showVelvetDrapes: true, showChandelierRing: true },
  gallery: { archTint: THEME.colors.champagneGold, showVelvetDrapes: true, showChandelierRing: false },
  pathway: { archTint: THEME.colors.liquidGold, showVelvetDrapes: false, showChandelierRing: true },
  garden: { archTint: THEME.colors.roseGold, showVelvetDrapes: false, showChandelierRing: false },
  library: { archTint: THEME.colors.antiqueGold, showVelvetDrapes: true, showChandelierRing: true },
  cinema: { archTint: THEME.colors.champagneGold, showVelvetDrapes: true, showChandelierRing: false },
  sanctuary: { archTint: THEME.colors.liquidGold, showVelvetDrapes: false, showChandelierRing: true },
  writing: { archTint: THEME.colors.roseGold, showVelvetDrapes: true, showChandelierRing: true },
};

/**
 * Reusable Royal Golden Gala architectural backdrop:
 * Champagne-gold ballroom arches, velvet drapery walls, warm wall sconces,
 * crystal chandeliers, black marble plinths, and ruby/rose-gold/pearl-ivory florals.
 */
const GalaDecor = memo(function GalaDecor({
  position = [0, 0, 0],
  scale = 1,
  variant = 'ballroom',
}) {
  const crystalsRef = useRef();
  const prefersReducedMotion = useReducedMotion();
  const marbleTex = useMemo(() => getBlackMarbleTexture(), []);
  const velvetTex = useMemo(() => getVelvetWallTexture(), []);
  const cfg = VARIANT_CONFIG[variant] || VARIANT_CONFIG.ballroom;

  useFrame(({ clock }) => {
    if (!crystalsRef.current || prefersReducedMotion) return;
    const t = clock.getElapsedTime();
    crystalsRef.current.position.y = Math.sin(t * 0.65) * 0.04;
  });

  return (
    <group position={position} scale={scale}>
      {/* Champagne-Gold Architectural Ballroom Arch */}
      <mesh position={[0, -0.45, -4.2]}>
        <torusGeometry args={[4.4, 0.048, 8, 48, Math.PI]} />
        <meshStandardMaterial
          color={cfg.archTint}
          metalness={0.86}
          roughness={0.2}
          emissive={THEME.colors.deepGold}
          emissiveIntensity={0.22}
        />
      </mesh>
      <mesh position={[0, -0.45, -4.35]}>
        <torusGeometry args={[4.68, 0.022, 8, 48, Math.PI]} />
        <meshStandardMaterial
          color={THEME.colors.champagneGold}
          metalness={0.9}
          roughness={0.16}
        />
      </mesh>

      {/* Deep Velvet Wall Drapery Panels + Warm Golden Wall Sconces */}
      {cfg.showVelvetDrapes &&
        [-4.25, 4.25].map((x, idx) => (
          <group key={`drape-${idx}`} position={[x, 1.35, -3.95]}>
            {/* Velvet Drape */}
            <mesh>
              <boxGeometry args={[0.92, 4.2, 0.14]} />
              <meshStandardMaterial
                map={velvetTex}
                color={THEME.colors.velvetBlack}
                roughness={0.82}
                metalness={0.08}
              />
            </mesh>
            {/* Gold Column Trim */}
            <mesh position={[idx === 0 ? 0.44 : -0.44, 0, 0.08]}>
              <cylinderGeometry args={[0.035, 0.042, 4.25, 10]} />
              <meshStandardMaterial
                color={THEME.colors.champagneGold}
                metalness={0.88}
                roughness={0.18}
              />
            </mesh>
            {/* Warm Golden Wall Sconce */}
            <group position={[0, 0.55, 0.18]}>
              <mesh>
                <cylinderGeometry args={[0.04, 0.025, 0.16, 10]} />
                <meshStandardMaterial
                  color={THEME.colors.antiqueGold}
                  metalness={0.88}
                  roughness={0.2}
                />
              </mesh>
              <mesh position={[0, 0.14, 0.04]}>
                <cylinderGeometry args={[0.09, 0.055, 0.16, 12]} />
                <meshStandardMaterial
                  color={THEME.colors.pearlIvory}
                  emissive={THEME.colors.liquidGold}
                  emissiveIntensity={0.95}
                  roughness={0.25}
                />
              </mesh>
            </group>
          </group>
        ))}

      {/* Central Royal Crystal Chandelier Halo */}
      {cfg.showChandelierRing && (
        <group position={[0, 3.85, -3.85]}>
          <mesh rotation={[Math.PI / 2, 0, 0]}>
            <torusGeometry args={[1.15, 0.024, 8, 36]} />
            <meshStandardMaterial
              color={THEME.colors.liquidGold}
              metalness={0.92}
              roughness={0.14}
            />
          </mesh>
          <mesh position={[0, 0.35, 0]}>
            <cylinderGeometry args={[0.014, 0.014, 0.7, 8]} />
            <meshStandardMaterial color={THEME.colors.champagneGold} metalness={0.88} />
          </mesh>
        </group>
      )}

      {/* Crystal Chandelier Drops & Warm Candlelight */}
      <group ref={crystalsRef}>
        {[
          [-2.8, 3.1, -3.5],
          [-1.5, 3.6, -3.8],
          [0, 3.9, -4.0],
          [1.5, 3.6, -3.8],
          [2.8, 3.1, -3.5],
        ].map(([x, y, z], idx) => (
          <group key={idx} position={[x, y, z]}>
            <mesh position={[0, 0.25, 0]}>
              <cylinderGeometry args={[0.008, 0.008, 0.5, 6]} />
              <meshStandardMaterial color={THEME.colors.champagneGold} metalness={0.85} />
            </mesh>
            <mesh>
              <octahedronGeometry args={[0.13, 0]} />
              <meshPhysicalMaterial
                color={THEME.colors.pearlIvory}
                transmission={0.78}
                transparent
                roughness={0.08}
                ior={1.55}
              />
            </mesh>
            <mesh position={[0, -0.22, 0]}>
              <octahedronGeometry args={[0.048, 0]} />
              <meshStandardMaterial
                color={THEME.colors.liquidGold}
                emissive={THEME.colors.liquidGold}
                emissiveIntensity={1.25}
                toneMapped={false}
              />
            </mesh>
          </group>
        ))}
      </group>

      {/* Ruby, Rose-Gold & Pearl-Ivory Floral Marble Plinths */}
      {[-3.4, 3.4].map((x, idx) => (
        <group key={idx} position={[x, -0.55, -2.4]}>
          <mesh position={[0, 0.2, 0]}>
            <cylinderGeometry args={[0.32, 0.36, 0.55, 16]} />
            <meshStandardMaterial
              map={marbleTex}
              color={THEME.colors.velvetBlack}
              metalness={0.55}
              roughness={0.24}
            />
          </mesh>
          <mesh position={[0, 0.49, 0]} rotation={[Math.PI / 2, 0, 0]}>
            <torusGeometry args={[0.32, 0.015, 8, 24]} />
            <meshStandardMaterial color={THEME.colors.champagneGold} metalness={0.88} roughness={0.18} />
          </mesh>
          <RealisticRose3D
            position={[0, 0.65, 0]}
            scale={0.95}
            petalColor={THEME.colors.flowerYellow}
          />
          <RealisticRose3D
            position={[0.16, 0.58, 0.1]}
            scale={0.72}
            petalColor={THEME.colors.softOrange}
          />
          <RealisticRose3D
            position={[-0.15, 0.56, 0.12]}
            scale={0.62}
            petalColor={THEME.colors.cloudWhite}
          />
        </group>
      ))}
    </group>
  );
});

export default GalaDecor;
