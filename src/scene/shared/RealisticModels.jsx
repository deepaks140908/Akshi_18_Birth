import { memo, useMemo } from 'react';
import { RoundedBox } from '@react-three/drei';
import * as THREE from 'three';
import { THEME } from '../../config/theme';
import { getFabricTexture, getWoodTexture } from '../../utils/proceduralTextures';

let cachedHeartGeo = null;
let cachedStarGeo = null;
let cachedWingGeo = null;

function getHeartGeometry() {
  if (cachedHeartGeo) return cachedHeartGeo;
  const shape = new THREE.Shape();
  shape.moveTo(0, -0.32);
  shape.bezierCurveTo(0.05, -0.28, 0.36, -0.05, 0.36, 0.16);
  shape.bezierCurveTo(0.36, 0.32, 0.18, 0.38, 0.06, 0.28);
  shape.bezierCurveTo(0.02, 0.24, 0, 0.2, 0, 0.18);
  shape.bezierCurveTo(0, 0.2, -0.02, 0.24, -0.06, 0.28);
  shape.bezierCurveTo(-0.18, 0.38, -0.36, 0.32, -0.36, 0.16);
  shape.bezierCurveTo(-0.36, -0.05, -0.05, -0.28, 0, -0.32);

  cachedHeartGeo = new THREE.ExtrudeGeometry(shape, {
    depth: 0.12,
    bevelEnabled: true,
    bevelSegments: 4,
    steps: 1,
    bevelSize: 0.04,
    bevelThickness: 0.04,
  });
  cachedHeartGeo.center();
  return cachedHeartGeo;
}

function getStarGeometry() {
  if (cachedStarGeo) return cachedStarGeo;
  const shape = new THREE.Shape();
  const outer = 0.32;
  const inner = 0.14;
  for (let i = 0; i < 10; i++) {
    const r = i % 2 === 0 ? outer : inner;
    const a = (i * Math.PI) / 5 - Math.PI / 2;
    const x = Math.cos(a) * r;
    const y = Math.sin(a) * r;
    if (i === 0) shape.moveTo(x, y);
    else shape.lineTo(x, y);
  }
  shape.closePath();

  cachedStarGeo = new THREE.ExtrudeGeometry(shape, {
    depth: 0.07,
    bevelEnabled: true,
    bevelSegments: 3,
    bevelSize: 0.025,
    bevelThickness: 0.025,
  });
  cachedStarGeo.center();
  return cachedStarGeo;
}

function getWingGeometry() {
  if (cachedWingGeo) return cachedWingGeo;
  const shape = new THREE.Shape();
  shape.moveTo(0, 0);
  shape.bezierCurveTo(0.08, 0.22, 0.28, 0.26, 0.26, 0.08);
  shape.bezierCurveTo(0.24, -0.02, 0.14, -0.04, 0.08, -0.05);
  shape.bezierCurveTo(0.18, -0.08, 0.2, -0.22, 0.06, -0.22);
  shape.bezierCurveTo(-0.01, -0.2, 0, -0.08, 0, 0);

  cachedWingGeo = new THREE.ShapeGeometry(shape, 12);
  return cachedWingGeo;
}

/**
 * True beveled 3D Heart sculpture (supports solid, emissive, or glass material).
 */
export const SculptedHeart3D = memo(function SculptedHeart3D({
  position = [0, 0, 0],
  scale = 1,
  color = '#E85D75',
  glass = false,
  emissiveIntensity = 0.35,
  rotation = [0, 0, 0],
}) {
  const geo = useMemo(() => getHeartGeometry(), []);
  return (
    <mesh geometry={geo} position={position} scale={scale} rotation={rotation} castShadow>
      {glass ? (
        <meshPhysicalMaterial
          color={color}
          transmission={0.78}
          transparent
          roughness={0.08}
          ior={1.5}
          thickness={0.45}
          envMapIntensity={1.6}
        />
      ) : (
        <meshStandardMaterial
          color={color}
          emissive={color}
          emissiveIntensity={emissiveIntensity}
          roughness={0.28}
          metalness={0.18}
        />
      )}
    </mesh>
  );
});

/**
 * True 5-pointed beveled 3D Star.
 */
export const Star5Point3D = memo(function Star5Point3D({
  position = [0, 0, 0],
  scale = 1,
  color = THEME.colors.champagneGold,
  emissiveIntensity = 0.65,
}) {
  const geo = useMemo(() => getStarGeometry(), []);
  return (
    <mesh geometry={geo} position={position} scale={scale} castShadow>
      <meshStandardMaterial
        color={color}
        emissive={color}
        emissiveIntensity={emissiveIntensity}
        metalness={0.65}
        roughness={0.25}
      />
    </mesh>
  );
});

/**
 * Realistic sculpted 3D Rose with layered cupped petals, stem, and leaves.
 */
export const RealisticRose3D = memo(function RealisticRose3D({
  position = [0, 0, 0],
  scale = 1,
  petalColor = '#B97872',
  withStem = true,
}) {
  const outerAngles = useMemo(() => [0, 1, 2, 3, 4].map((i) => (i * Math.PI * 2) / 5), []);
  const innerAngles = useMemo(() => [0, 1, 2, 3].map((i) => (i * Math.PI * 2) / 4 + 0.4), []);

  return (
    <group position={position} scale={scale}>
      {withStem && (
        <group>
          <mesh position={[0, -0.2, 0]}>
            <cylinderGeometry args={[0.018, 0.022, 0.42, 8]} />
            <meshStandardMaterial color="#8A6E3E" metalness={0.5} roughness={0.45} />
          </mesh>
          <mesh position={[-0.08, -0.18, 0.02]} rotation={[0.2, 0, 0.75]} scale={[1.4, 0.3, 0.8]}>
            <sphereGeometry args={[0.06, 8, 8]} />
            <meshStandardMaterial color="#B99552" metalness={0.6} roughness={0.35} />
          </mesh>
          <mesh position={[0.08, -0.24, -0.02]} rotation={[-0.2, 0, -0.75]} scale={[1.4, 0.3, 0.8]}>
            <sphereGeometry args={[0.055, 8, 8]} />
            <meshStandardMaterial color="#B99552" metalness={0.6} roughness={0.35} />
          </mesh>
        </group>
      )}

      {/* Layered Cupped Petals */}
      <group position={[0, 0.04, 0]}>
        <mesh>
          <sphereGeometry args={[0.055, 10, 10]} />
          <meshStandardMaterial color={petalColor} roughness={0.35} />
        </mesh>
        {innerAngles.map((a, idx) => (
          <mesh
            key={`in-${idx}`}
            position={[Math.cos(a) * 0.048, 0.01, Math.sin(a) * 0.048]}
            rotation={[0.35, -a, 0]}
            scale={[1, 1.35, 0.45]}
          >
            <sphereGeometry args={[0.058, 10, 10]} />
            <meshStandardMaterial color={petalColor} roughness={0.35} />
          </mesh>
        ))}
        {outerAngles.map((a, idx) => (
          <mesh
            key={`out-${idx}`}
            position={[Math.cos(a) * 0.088, -0.01, Math.sin(a) * 0.088]}
            rotation={[0.62, -a, 0]}
            scale={[1.15, 1.4, 0.4]}
          >
            <sphereGeometry args={[0.068, 10, 10]} />
            <meshStandardMaterial color={petalColor} roughness={0.38} />
          </mesh>
        ))}
      </group>
    </group>
  );
});

/**
 * Sculpted 3D Butterfly with forewing/hindwing silhouette and slender body.
 */
export const RealisticButterfly3D = memo(function RealisticButterfly3D({
  position = [0, 0, 0],
  scale = 1,
  color = '#D6B779',
}) {
  const wingGeo = useMemo(() => getWingGeometry(), []);
  return (
    <group position={position} scale={scale}>
      <mesh>
        <capsuleGeometry args={[0.016, 0.14, 4, 8]} />
        <meshStandardMaterial color="#2A232D" roughness={0.4} />
      </mesh>
      <mesh geometry={wingGeo} position={[0.01, 0, 0]} rotation={[-0.25, 0.35, 0]}>
        <meshStandardMaterial
          color={color}
          emissive={color}
          emissiveIntensity={0.35}
          side={THREE.DoubleSide}
          roughness={0.3}
        />
      </mesh>
      <mesh geometry={wingGeo} position={[-0.01, 0, 0]} scale={[-1, 1, 1]} rotation={[-0.25, -0.35, 0]}>
        <meshStandardMaterial
          color={color}
          emissive={color}
          emissiveIntensity={0.35}
          side={THREE.DoubleSide}
          roughness={0.3}
        />
      </mesh>
    </group>
  );
});

/**
 * Sculpted 3D Supporting Hands cradling a centerpiece.
 */
export const SupportingHands3D = memo(function SupportingHands3D({
  position = [0, 0, 0],
  scale = 1,
  color = '#E6BC92',
}) {
  return (
    <group position={position} scale={scale}>
      {[-1, 1].map((side) => (
        <group
          key={side}
          position={[side * 0.24, -0.05, 0]}
          rotation={[0.25, 0, side * 0.48]}
        >
          {/* Palm */}
          <RoundedBox args={[0.18, 0.24, 0.06]} radius={0.025} castShadow>
            <meshStandardMaterial color={color} roughness={0.48} />
          </RoundedBox>
          {/* Sculpted Fingers */}
          {[-0.055, -0.018, 0.018, 0.055].map((fx, idx) => (
            <mesh key={idx} position={[fx, 0.16, 0.02]} rotation={[-0.35, 0, 0]}>
              <capsuleGeometry args={[0.016, 0.09, 4, 8]} />
              <meshStandardMaterial color={color} roughness={0.48} />
            </mesh>
          ))}
        </group>
      ))}
    </group>
  );
});

/**
 * Detailed 3D Tree with root flares, branches, layered foliage, and golden blossoms.
 */
export const RealisticTree3D = memo(function RealisticTree3D({
  position = [0, 0, 0],
  scale = 1,
  glowIntensity = 0.25,
}) {
  const woodTex = useMemo(() => getWoodTexture(), []);
  return (
    <group position={position} scale={scale}>
      {/* Root Flares */}
      {[0, 1.5, 3.1, 4.7].map((ang, idx) => (
        <mesh
          key={idx}
          position={[Math.cos(ang) * 0.12, 0.08, Math.sin(ang) * 0.12]}
          rotation={[Math.sin(ang) * 0.5, 0, -Math.cos(ang) * 0.5]}
        >
          <coneGeometry args={[0.07, 0.28, 6]} />
          <meshStandardMaterial map={woodTex} color="#5c402c" roughness={0.85} />
        </mesh>
      ))}
      {/* Main Trunk */}
      <mesh position={[0, 0.45, 0]} castShadow>
        <cylinderGeometry args={[0.08, 0.16, 0.9, 10]} />
        <meshStandardMaterial map={woodTex} color="#5c402c" roughness={0.85} />
      </mesh>
      {/* Angled Branches */}
      {[
        [-0.18, 0.85, 0.06, 0.55],
        [0.18, 0.88, -0.06, -0.55],
      ].map(([x, y, z, rz], idx) => (
        <mesh key={idx} position={[x, y, z]} rotation={[0, 0, rz]}>
          <cylinderGeometry args={[0.03, 0.055, 0.42, 8]} />
          <meshStandardMaterial map={woodTex} color="#5c402c" roughness={0.85} />
        </mesh>
      ))}
      {/* Layered Champagne & Rose-Gold Foliage */}
      {[
        [0, 1.18, 0, 0.44, THEME.colors.richGold],
        [-0.3, 0.98, 0.1, 0.3, THEME.colors.champagneGold],
        [0.32, 1.0, -0.08, 0.31, THEME.colors.roseGold],
        [0.05, 1.38, 0.06, 0.26, THEME.colors.warmIvory],
      ].map(([x, y, z, r, col], idx) => (
        <mesh key={idx} position={[x, y, z]} castShadow>
          <dodecahedronGeometry args={[r, 1]} />
          <meshStandardMaterial
            color={col}
            emissive={THEME.colors.champagneGold}
            emissiveIntensity={glowIntensity}
            roughness={0.55}
          />
        </mesh>
      ))}
    </group>
  );
});

/**
 * Detailed 3D Teddy Bear with soft fabric texture, muzzle, inner ears, paws & ribboned gift.
 */
export const RealisticTeddy3D = memo(function RealisticTeddy3D({
  position = [0, 0, 0],
  scale = 1,
  withGift = true,
}) {
  const fabricTex = useMemo(() => getFabricTexture('#C89E72'), []);
  return (
    <group position={position} scale={scale}>
      {/* Torso */}
      <mesh position={[0, 0.22, 0]} scale={[1, 1.12, 0.9]} castShadow>
        <sphereGeometry args={[0.19, 16, 16]} />
        <meshStandardMaterial map={fabricTex} roughness={0.88} />
      </mesh>
      {/* Head */}
      <mesh position={[0, 0.48, 0.02]} castShadow>
        <sphereGeometry args={[0.165, 16, 16]} />
        <meshStandardMaterial map={fabricTex} color="#D8B388" roughness={0.85} />
      </mesh>
      {/* Ears + Inner Ears */}
      {[-0.13, 0.13].map((x) => (
        <group key={x} position={[x, 0.61, 0.01]}>
          <mesh>
            <sphereGeometry args={[0.055, 12, 12]} />
            <meshStandardMaterial map={fabricTex} roughness={0.88} />
          </mesh>
          <mesh position={[0, 0, 0.032]}>
            <sphereGeometry args={[0.03, 10, 10]} />
            <meshStandardMaterial color="#FAD2DC" roughness={0.75} />
          </mesh>
        </group>
      ))}
      {/* Muzzle & Nose */}
      <mesh position={[0, 0.44, 0.16]} scale={[1.15, 0.85, 0.75]}>
        <sphereGeometry args={[0.055, 12, 12]} />
        <meshStandardMaterial color="#F3EDE2" roughness={0.75} />
      </mesh>
      <mesh position={[0, 0.46, 0.2]}>
        <sphereGeometry args={[0.018, 8, 8]} />
        <meshStandardMaterial color="#2a1d17" roughness={0.3} />
      </mesh>
      {/* Glossy Eyes */}
      {[-0.06, 0.06].map((x) => (
        <mesh key={x} position={[x, 0.52, 0.155]}>
          <sphereGeometry args={[0.018, 8, 8]} />
          <meshStandardMaterial color="#111111" roughness={0.15} metalness={0.2} />
        </mesh>
      ))}
      {/* Sitting Legs & Paws */}
      {[-0.11, 0.11].map((x) => (
        <mesh key={x} position={[x, 0.06, 0.14]} rotation={[1.2, 0, x > 0 ? -0.2 : 0.2]}>
          <capsuleGeometry args={[0.055, 0.12, 6, 10]} />
          <meshStandardMaterial map={fabricTex} roughness={0.88} />
        </mesh>
      ))}
      {/* Arms */}
      {[-0.17, 0.17].map((x) => (
        <mesh key={x} position={[x, 0.26, 0.08]} rotation={[0.5, 0, x > 0 ? -0.45 : 0.45]}>
          <capsuleGeometry args={[0.044, 0.11, 6, 10]} />
          <meshStandardMaterial map={fabricTex} roughness={0.88} />
        </mesh>
      ))}
      {/* Tiny Burgundy & Gold Gift */}
      {withGift && (
        <group position={[0, 0.22, 0.2]}>
          <RoundedBox args={[0.14, 0.12, 0.14]} radius={0.018}>
            <meshStandardMaterial color="#542B39" roughness={0.35} />
          </RoundedBox>
          <mesh>
            <boxGeometry args={[0.145, 0.125, 0.024]} />
            <meshStandardMaterial color={THEME.colors.champagneGold} metalness={0.85} />
          </mesh>
        </group>
      )}
    </group>
  );
});

/**
 * Beaded 3D Friendship Bracelet with champagne-gold & emerald beads + heart charm.
 */
export const FriendshipBracelet3D = memo(function FriendshipBracelet3D({
  position = [0, 0, 0],
  rotation = [0.4, 0.2, 0],
  scale = 1,
  beadColor = THEME.colors.roseGold,
}) {
  const beads = useMemo(() => Array.from({ length: 12 }, (_, i) => (i * Math.PI * 2) / 12), []);
  return (
    <group position={position} rotation={rotation} scale={scale}>
      <mesh>
        <torusGeometry args={[0.32, 0.022, 8, 28]} />
        <meshStandardMaterial color={THEME.colors.champagneGold} metalness={0.8} roughness={0.25} />
      </mesh>
      {beads.map((ang, idx) => (
        <mesh key={idx} position={[Math.cos(ang) * 0.32, Math.sin(ang) * 0.32, 0]}>
          <sphereGeometry args={[0.042, 10, 10]} />
          <meshStandardMaterial
            color={idx % 2 === 0 ? THEME.colors.champagneGold : beadColor}
            metalness={idx % 2 === 0 ? 0.85 : 0.2}
            roughness={0.25}
          />
        </mesh>
      ))}
      <SculptedHeart3D position={[0, -0.38, 0]} scale={0.22} color="#E85D75" />
    </group>
  );
});
