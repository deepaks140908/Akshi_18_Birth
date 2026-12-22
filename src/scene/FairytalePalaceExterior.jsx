import { memo } from 'react';
import { RoundedBox, Text } from '@react-three/drei';
import * as THREE from 'three';
import MuseumExteriorLights from './MuseumExteriorLights';

/**
 * Symmetrical Fairytale Friendship Palace exterior for The Magical Friendship Museum.
 * Scaled compactly (0.62) so the complete palace, dome, signboard, turrets, and garden
 * fit comfortably inside desktop and mobile exterior camera views.
 */
const FairytalePalaceExterior = memo(function FairytalePalaceExterior({
  leftDoorRef,
  rightDoorRef,
  isActive,
  prefersReducedMotion,
  onEnterClick,
}) {
  return (
    <group position={[0, -0.65, -49.5]} scale={0.62}>
      {/* === 1. SYMMETRICAL LEFT & RIGHT PALACE WINGS === */}
      {[-2.88, 2.88].map((wx) => (
        <group key={wx} position={[wx, 1.08, 0]}>
          {/* Warm Ivory Main Wing Wall */}
          <RoundedBox args={[3.44, 2.16, 0.28]} radius={0.02}>
            <meshStandardMaterial color="#FFF4DF" roughness={0.68} />
          </RoundedBox>
          {/* Soft Cream Lower Plinth */}
          <mesh position={[0, -0.94, 0.04]}>
            <boxGeometry args={[3.5, 0.28, 0.34]} />
            <meshStandardMaterial color="#FFF9EF" roughness={0.58} />
          </mesh>
          {/* Upper Roof Cornice & Deep Forest Green Sloped Wing Roof */}
          <mesh position={[0, 1.12, 0.06]}>
            <boxGeometry args={[3.58, 0.12, 0.38]} />
            <meshStandardMaterial color="#FFF9EF" roughness={0.56} />
          </mesh>
          <mesh position={[0, 1.06, 0.18]}>
            <boxGeometry args={[3.6, 0.04, 0.14]} />
            <meshStandardMaterial color="#D8B56D" metalness={0.65} roughness={0.28} />
          </mesh>
          <mesh position={[0, 1.38, -0.14]} rotation={[0.18, 0, 0]}>
            <boxGeometry args={[3.48, 0.42, 0.65]} />
            <meshStandardMaterial color="#294B3A" roughness={0.52} />
          </mesh>
          <mesh position={[0, 1.59, -0.16]}>
            <boxGeometry args={[3.5, 0.04, 0.12]} />
            <meshStandardMaterial color="#D8B56D" metalness={0.65} roughness={0.28} />
          </mesh>

          {/* Two Tall Arched Warmly Illuminated Windows per Wing */}
          {[-0.78, 0.78].map((ox) => (
            <group key={ox} position={[ox, 0.04, 0.15]}>
              {/* Champagne Gold Frame */}
              <mesh>
                <boxGeometry args={[0.72, 1.16, 0.03]} />
                <meshStandardMaterial color="#D8B56D" metalness={0.62} roughness={0.28} />
              </mesh>
              <mesh position={[0, 0.58, 0]}>
                <cylinderGeometry args={[0.36, 0.36, 0.03, 16, 1, false, 0, Math.PI]} />
                <meshStandardMaterial color="#D8B56D" metalness={0.62} roughness={0.28} />
              </mesh>
              {/* Warm Amber Illuminated Glass */}
              <mesh position={[0, 0, 0.014]}>
                <boxGeometry args={[0.58, 1.04, 0.018]} />
                <meshStandardMaterial
                  color="#FFE2A8"
                  emissive="#FFD78A"
                  emissiveIntensity={0.85}
                  roughness={0.25}
                />
              </mesh>
              <mesh position={[0, 0.52, 0.014]} rotation={[Math.PI / 2, 0, 0]}>
                <cylinderGeometry args={[0.29, 0.29, 0.018, 16, 1, false, 0, Math.PI]} />
                <meshStandardMaterial
                  color="#FFE2A8"
                  emissive="#FFD78A"
                  emissiveIntensity={0.85}
                  roughness={0.25}
                />
              </mesh>
              {/* Deep Forest Green Window Mullions */}
              <mesh position={[0, 0.08, 0.028]}>
                <boxGeometry args={[0.035, 1.24, 0.014]} />
                <meshStandardMaterial color="#294B3A" roughness={0.5} />
              </mesh>
              <mesh position={[0, 0.14, 0.028]}>
                <boxGeometry args={[0.58, 0.035, 0.014]} />
                <meshStandardMaterial color="#294B3A" roughness={0.5} />
              </mesh>
              {/* Soft Cream Window Sill */}
              <mesh position={[0, -0.58, 0.03]}>
                <boxGeometry args={[0.82, 0.06, 0.07]} />
                <meshStandardMaterial color="#FFF9EF" roughness={0.55} />
              </mesh>
            </group>
          ))}
        </group>
      ))}

      {/* === 2. SYMMETRICAL CORNER TURRETS & PILASTERS === */}
      {[-4.65, 4.65].map((tx) => (
        <group key={tx} position={[tx, 0, 0.08]}>
          {/* Octagonal/Cylindrical Ivory Turret Body */}
          <mesh position={[0, 1.15, 0]}>
            <cylinderGeometry args={[0.32, 0.36, 2.3, 12]} />
            <meshStandardMaterial color="#FFF4DF" roughness={0.64} />
          </mesh>
          <mesh position={[0, 2.28, 0]}>
            <cylinderGeometry args={[0.38, 0.34, 0.1, 12]} />
            <meshStandardMaterial color="#D8B56D" metalness={0.65} roughness={0.28} />
          </mesh>
          {/* Conical Deep Forest Green Fairytale Turret Roof + Gold Finial */}
          <mesh position={[0, 2.75, 0]}>
            <coneGeometry args={[0.42, 0.88, 12]} />
            <meshStandardMaterial color="#294B3A" roughness={0.48} />
          </mesh>
          <mesh position={[0, 3.24, 0]}>
            <sphereGeometry args={[0.05, 8, 8]} />
            <meshStandardMaterial color="#D8B56D" metalness={0.85} roughness={0.2} />
          </mesh>
        </group>
      ))}

      {/* Wing Pilasters */}
      {[-3.55, -2.05, 2.05, 3.55].map((cx) => (
        <group key={cx} position={[cx, 1.08, 0.18]}>
          <mesh>
            <boxGeometry args={[0.16, 2.12, 0.08]} />
            <meshStandardMaterial color="#FFF9EF" roughness={0.58} />
          </mesh>
          <mesh position={[0, 1.04, 0.01]}>
            <boxGeometry args={[0.22, 0.08, 0.1]} />
            <meshStandardMaterial color="#D8B56D" metalness={0.65} roughness={0.28} />
          </mesh>
          <mesh position={[0, -1.04, 0.01]}>
            <boxGeometry args={[0.22, 0.08, 0.1]} />
            <meshStandardMaterial color="#D8B56D" metalness={0.65} roughness={0.28} />
          </mesh>
        </group>
      ))}

      {/* === 3. GRAND CENTRAL PALACE PAVILION, ROYAL DOME, SIGNBOARD & PORTICO === */}
      {/* Upper Central Wall & Arched Pediment */}
      <RoundedBox args={[2.9, 0.82, 0.34]} radius={0.02} position={[0, 2.0, 0.04]}>
        <meshStandardMaterial color="#FFF4DF" roughness={0.64} />
      </RoundedBox>
      <mesh position={[0, 2.42, 0.16]}>
        <boxGeometry args={[3.1, 0.12, 0.32]} />
        <meshStandardMaterial color="#FFF9EF" roughness={0.55} />
      </mesh>
      <mesh position={[0, 2.35, 0.24]}>
        <boxGeometry args={[3.12, 0.04, 0.16]} />
        <meshStandardMaterial color="#D8B56D" metalness={0.68} roughness={0.26} />
      </mesh>

      {/* Main Museum Signboard Attached Flush to Central Pavilion */}
      <group position={[0, 2.1, 0.24]}>
        <RoundedBox args={[2.56, 0.34, 0.06]} radius={0.015}>
          <meshStandardMaterial color="#D8B56D" metalness={0.68} roughness={0.26} />
        </RoundedBox>
        <mesh position={[0, 0, 0.022]}>
          <boxGeometry args={[2.44, 0.26, 0.028]} />
          <meshStandardMaterial color="#294B3A" roughness={0.48} />
        </mesh>
        <Text
          position={[0, 0, 0.042]}
          fontSize={0.112}
          fontWeight={700}
          letterSpacing={0.03}
          maxWidth={2.3}
          textAlign="center"
          color="#D8B56D"
          anchorX="center"
          anchorY="middle"
        >
          MAGICAL FRIENDSHIP MUSEUM
        </Text>
      </group>

      {/* Central Royal Dome + Champagne Gold Ribs & Finial */}
      <group position={[0, 2.48, -0.02]}>
        <mesh scale={[1.05, 0.72, 1.0]}>
          <sphereGeometry args={[1.08, 24, 14, 0, Math.PI * 2, 0, Math.PI / 2]} />
          <meshStandardMaterial color="#294B3A" roughness={0.46} />
        </mesh>
        <mesh rotation={[Math.PI / 2, 0, 0]}>
          <torusGeometry args={[1.12, 0.038, 8, 28]} />
          <meshStandardMaterial color="#D8B56D" metalness={0.72} roughness={0.24} />
        </mesh>
        <mesh position={[0, 0.82, 0]}>
          <cylinderGeometry args={[0.025, 0.06, 0.22, 10]} />
          <meshStandardMaterial color="#D8B56D" metalness={0.82} roughness={0.22} />
        </mesh>
        <mesh position={[0, 0.96, 0]}>
          <sphereGeometry args={[0.055, 10, 10]} />
          <meshStandardMaterial color="#D8B56D" metalness={0.88} roughness={0.2} />
        </mesh>
      </group>

      {/* Four Grand Entrance Columns */}
      {[-1.68, -1.22, 1.22, 1.68].map((px) => (
        <group key={px} position={[px, 1.08, 0.34]}>
          <mesh>
            <cylinderGeometry args={[0.095, 0.11, 2.12, 14]} />
            <meshStandardMaterial color="#FFF9EF" roughness={0.54} />
          </mesh>
          <mesh position={[0, 1.05, 0]}>
            <cylinderGeometry args={[0.145, 0.105, 0.12, 14]} />
            <meshStandardMaterial color="#D8B56D" metalness={0.68} roughness={0.26} />
          </mesh>
          <mesh position={[0, -1.04, 0]}>
            <cylinderGeometry args={[0.115, 0.145, 0.12, 14]} />
            <meshStandardMaterial color="#D8B56D" metalness={0.68} roughness={0.26} />
          </mesh>
        </group>
      ))}

      {/* Curved Champagne Gold Entrance Arch */}
      <mesh position={[0, 1.62, 0.24]}>
        <torusGeometry args={[1.12, 0.065, 10, 28, Math.PI]} />
        <meshStandardMaterial color="#D8B56D" metalness={0.72} roughness={0.26} />
      </mesh>
      {/* Warm Illuminated Fanlight Window Inside Entrance Arch */}
      <mesh position={[0, 1.62, 0.18]} rotation={[Math.PI / 2, 0, 0]}>
        <cylinderGeometry args={[1.05, 1.05, 0.04, 24, 1, false, 0, Math.PI]} />
        <meshStandardMaterial
          color="#FFE4AE"
          emissive="#FFD78A"
          emissiveIntensity={0.85}
          roughness={0.28}
        />
      </mesh>

      {/* Stepped Soft Cream Marble Entrance Steps */}
      <mesh position={[0, -0.05, 0.36]}>
        <boxGeometry args={[3.7, 0.08, 0.64]} />
        <meshStandardMaterial color="#FFF9EF" roughness={0.52} />
      </mesh>
      <mesh position={[0, 0.02, 0.22]}>
        <boxGeometry args={[2.75, 0.08, 0.42]} />
        <meshStandardMaterial color="#FFF4DF" roughness={0.52} />
      </mesh>

      {/* === 4. LARGE PREMIUM WOODEN DOUBLE ENTRANCE DOORS (Preserved Hinge Refs) === */}
      <group
        ref={leftDoorRef}
        position={[-1.02, 0.78, 0.02]}
        onClick={(e) => {
          e.stopPropagation();
          onEnterClick?.();
        }}
      >
        <RoundedBox args={[1.02, 1.56, 0.075]} radius={0.015} position={[0.51, 0, 0]}>
          <meshStandardMaterial color="#6A3F26" roughness={0.56} />
        </RoundedBox>
        <mesh position={[0.51, 0.02, 0.04]}>
          <boxGeometry args={[0.78, 1.28, 0.014]} />
          <meshStandardMaterial color="#D8B56D" metalness={0.65} roughness={0.28} />
        </mesh>
        <mesh position={[0.51, 0.02, 0.046]}>
          <boxGeometry args={[0.7, 1.2, 0.012]} />
          <meshStandardMaterial color="#58331E" roughness={0.58} />
        </mesh>
        <mesh position={[0.88, 0, 0.062]}>
          <sphereGeometry args={[0.038, 10, 10]} />
          <meshStandardMaterial color="#D8B56D" metalness={0.86} roughness={0.2} />
        </mesh>
      </group>
      <group
        ref={rightDoorRef}
        position={[1.02, 0.78, 0.02]}
        onClick={(e) => {
          e.stopPropagation();
          onEnterClick?.();
        }}
      >
        <RoundedBox args={[1.02, 1.56, 0.075]} radius={0.015} position={[-0.51, 0, 0]}>
          <meshStandardMaterial color="#6A3F26" roughness={0.56} />
        </RoundedBox>
        <mesh position={[-0.51, 0.02, 0.04]}>
          <boxGeometry args={[0.78, 1.28, 0.014]} />
          <meshStandardMaterial color="#D8B56D" metalness={0.65} roughness={0.28} />
        </mesh>
        <mesh position={[-0.51, 0.02, 0.046]}>
          <boxGeometry args={[0.7, 1.2, 0.012]} />
          <meshStandardMaterial color="#58331E" roughness={0.58} />
        </mesh>
        <mesh position={[-0.88, 0, 0.062]}>
          <sphereGeometry args={[0.038, 10, 10]} />
          <meshStandardMaterial color="#D8B56D" metalness={0.86} roughness={0.2} />
        </mesh>
      </group>

      {/* === 5. COMPACT ELEGANT ENTRANCE GARDEN === */}
      {[-2.45, -3.45, 2.45, 3.45].map((gx, gIdx) => (
        <group key={gx} position={[gx, 0, 0.62]}>
          {/* Cream & Gold Planter Border */}
          <mesh position={[0, 0.04, 0]}>
            <boxGeometry args={[0.88, 0.08, 0.42]} />
            <meshStandardMaterial color="#FFF9EF" roughness={0.6} />
          </mesh>
          {/* Compact Greenery Patch */}
          <mesh position={[0, 0.12, 0]} scale={[1.35, 0.65, 0.72]}>
            <sphereGeometry args={[0.28, 12, 8, 0, Math.PI * 2, 0, Math.PI / 2]} />
            <meshStandardMaterial color="#3F704E" roughness={0.82} />
          </mesh>
          {/* Neatly Arranged Flowers */}
          {[-0.24, -0.08, 0.08, 0.24].map((fx, fIdx) => (
            <mesh key={fx} position={[fx, 0.19 + (fIdx % 2) * 0.03, 0.06]}>
              <sphereGeometry args={[0.042, 8, 8]} />
              <meshStandardMaterial
                color={(gIdx + fIdx) % 2 === 0 ? '#FFD78A' : '#F4A6B8'}
                roughness={0.55}
              />
            </mesh>
          ))}
        </group>
      ))}

      {/* === 6. FULL BUILDING SERIAL LIGHTS === */}
      <MuseumExteriorLights isActive={isActive} reducedMotion={prefersReducedMotion} />
    </group>
  );
});

export default FairytalePalaceExterior;
