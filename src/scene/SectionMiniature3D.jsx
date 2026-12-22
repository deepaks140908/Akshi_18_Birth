import { memo, useEffect, useMemo, useRef } from 'react';
import { useFrame } from '@react-three/fiber';
import { RoundedBox, Text } from '@react-three/drei';
import * as THREE from 'three';
import { PHASES } from '../config/phases';
import { useReducedMotion } from '../hooks/useReducedMotion';

const CREAM = '#FFF8EC';
const EMERALD = '#1F6A5B';
const DEEP_GREEN = '#294B3A';
const GOLD = '#D8B56D';
const LIQUID_GOLD = '#F4DFA9';

/**
 * Eight distinct, well-proportioned miniature 3D chapter preview objects
 * for the Explore Every Chapter / Universe Map left preview panel.
 * Styled in cream, emerald-green, and champagne-gold; optimized for Intel Core i3.
 */
const SectionMiniature3D = memo(function SectionMiniature3D({ phaseId, isHovered }) {
  const rootRef = useRef(null);
  const transitionRef = useRef(1);
  const balloonGroupRef = useRef(null);
  const lettersGroupRef = useRef(null);
  const flameRef = useRef(null);
  const prefersReducedMotion = useReducedMotion();

  // Trigger smooth pop-in transition whenever selected chapter changes
  useEffect(() => {
    transitionRef.current = prefersReducedMotion ? 1 : 0.15;
  }, [phaseId, prefersReducedMotion]);

  // Shared geometries for star display & curved railway track
  const { starGeo, railLeftGeo, railRightGeo, sleeperPositions } = useMemo(() => {
    const shape = new THREE.Shape();
    const outer = 0.085;
    const inner = 0.038;
    for (let i = 0; i < 10; i += 1) {
      const r = i % 2 === 0 ? outer : inner;
      const a = (i * Math.PI) / 5 - Math.PI / 2;
      const x = Math.cos(a) * r;
      const y = -Math.sin(a) * r;
      if (i === 0) shape.moveTo(x, y);
      else shape.lineTo(x, y);
    }
    shape.closePath();
    const sGeo = new THREE.ExtrudeGeometry(shape, {
      depth: 0.024,
      bevelEnabled: true,
      bevelThickness: 0.008,
      bevelSize: 0.006,
      bevelSegments: 2,
    });
    sGeo.center();

    const makeRail = (zOffset) =>
      new THREE.TubeGeometry(
        new THREE.CatmullRomCurve3([
          new THREE.Vector3(-0.62, -0.14, 0.14 + zOffset),
          new THREE.Vector3(-0.18, -0.1, 0.02 + zOffset),
          new THREE.Vector3(0.24, -0.06, -0.08 + zOffset),
          new THREE.Vector3(0.62, -0.02, -0.16 + zOffset),
        ]),
        20,
        0.012,
        6,
        false
      );

    const sleepers = [-0.5, -0.3, -0.1, 0.1, 0.3, 0.5].map((x, idx) => ({
      pos: [x, -0.15 + idx * 0.022, 0.11 - idx * 0.055],
      rotY: 0.25,
    }));

    return {
      starGeo: sGeo,
      railLeftGeo: makeRail(-0.08),
      railRightGeo: makeRail(0.08),
      sleeperPositions: sleepers,
    };
  }, []);

  useEffect(() => {
    return () => {
      starGeo.dispose();
      railLeftGeo.dispose();
      railRightGeo.dispose();
    };
  }, [starGeo, railLeftGeo, railRightGeo]);

  useFrame(({ clock }, delta) => {
    if (!rootRef.current) return;
    const t = clock.getElapsedTime();
    const dt = Math.min(delta, 0.05);

    if (prefersReducedMotion) {
      rootRef.current.scale.setScalar(1);
      return;
    }

    // Smooth entry scale transition
    transitionRef.current = THREE.MathUtils.lerp(transitionRef.current, 1, 1 - Math.exp(-10 * dt));
    rootRef.current.scale.setScalar(0.72 + 0.28 * transitionRef.current);

    // Gentle floating & rotation
    rootRef.current.position.y = 0.06 + Math.sin(t * 1.4) * 0.04;
    const targetSpeed = isHovered ? 0.8 : 0.32;
    rootRef.current.rotation.y += dt * targetSpeed;

    if (flameRef.current) {
      const f = 0.94 + Math.sin(t * 12) * 0.07;
      flameRef.current.scale.set(0.95, f, 0.95);
    }
    if (balloonGroupRef.current) {
      balloonGroupRef.current.children.forEach((b, idx) => {
        b.position.y += Math.sin(t * 1.8 + idx) * 0.0006;
      });
    }
    if (lettersGroupRef.current) {
      lettersGroupRef.current.position.y = Math.sin(t * 1.9) * 0.035;
    }
  });

  const renderMiniature = () => {
    switch (phaseId) {
      /* 1. Birthday Opening: Elegant Two-Tier Cake with Candle on Gold Stand */
      case PHASES.OPENING:
        return (
          <group position={[0, -0.22, 0]}>
            {/* Champagne Gold Cake Stand */}
            <mesh position={[0, 0.02, 0]}>
              <cylinderGeometry args={[0.14, 0.2, 0.08, 16]} />
              <meshStandardMaterial color={GOLD} metalness={0.78} roughness={0.24} />
            </mesh>
            <mesh position={[0, 0.07, 0]}>
              <cylinderGeometry args={[0.5, 0.48, 0.03, 24]} />
              <meshStandardMaterial color={GOLD} metalness={0.78} roughness={0.24} />
            </mesh>
            {/* Bottom Cream Tier */}
            <mesh position={[0, 0.2, 0]}>
              <cylinderGeometry args={[0.42, 0.44, 0.23, 24]} />
              <meshStandardMaterial color={CREAM} roughness={0.42} />
            </mesh>
            <mesh position={[0, 0.1, 0]} rotation={[Math.PI / 2, 0, 0]}>
              <torusGeometry args={[0.435, 0.015, 6, 24]} />
              <meshStandardMaterial color={EMERALD} roughness={0.4} />
            </mesh>
            {/* Top Emerald-Trimmed Tier */}
            <mesh position={[0, 0.41, 0]}>
              <cylinderGeometry args={[0.29, 0.31, 0.19, 24]} />
              <meshStandardMaterial color={EMERALD} roughness={0.38} />
            </mesh>
            <mesh position={[0, 0.32, 0]} rotation={[Math.PI / 2, 0, 0]}>
              <torusGeometry args={[0.305, 0.014, 6, 24]} />
              <meshStandardMaterial color={GOLD} metalness={0.75} roughness={0.25} />
            </mesh>
            {/* Cream Candle & Warm Flame */}
            <mesh position={[0, 0.6, 0]}>
              <cylinderGeometry args={[0.028, 0.03, 0.2, 12]} />
              <meshStandardMaterial color={CREAM} roughness={0.35} />
            </mesh>
            <mesh ref={flameRef} position={[0, 0.74, 0]}>
              <coneGeometry args={[0.032, 0.09, 10]} />
              <meshStandardMaterial color="#FFA834" emissive="#FF7A18" emissiveIntensity={1.6} toneMapped={false} />
            </mesh>
          </group>
        );

      /* 2. Our Memory Universe: Floating Glass & Gold Photo Frames */
      case PHASES.MEMORIES:
      case PHASES.WELCOME:
        return (
          <group>
            {[
              { pos: [-0.2, 0.06, 0.12], rot: [0.06, 0.22, 0.08], photoColor: '#E9C9A8' },
              { pos: [0.22, -0.06, -0.1], rot: [-0.05, -0.25, -0.07], photoColor: '#B8D4C8' },
            ].map((f, idx) => (
              <group key={idx} position={f.pos} rotation={f.rot}>
                {/* Champagne Gold Frame */}
                <RoundedBox args={[0.56, 0.7, 0.04]} radius={0.02}>
                  <meshStandardMaterial color={GOLD} metalness={0.75} roughness={0.25} />
                </RoundedBox>
                {/* Warm Cream Matting */}
                <mesh position={[0, 0, 0.022]}>
                  <planeGeometry args={[0.48, 0.62]} />
                  <meshStandardMaterial color={CREAM} roughness={0.5} />
                </mesh>
                {/* Soft Photo Canvas */}
                <mesh position={[0, 0.03, 0.024]}>
                  <planeGeometry args={[0.4, 0.46]} />
                  <meshStandardMaterial color={f.photoColor} roughness={0.45} />
                </mesh>
                {/* Translucent Glass Cover */}
                <mesh position={[0, 0, 0.028]}>
                  <planeGeometry args={[0.5, 0.64]} />
                  <meshStandardMaterial color="#FFFFFF" transparent opacity={0.18} roughness={0.1} metalness={0.2} />
                </mesh>
              </group>
            ))}
          </group>
        );

      /* 3. Our Friendship Journey: Miniature Golden Railway Train and Track */
      case PHASES.JOURNEY:
        return (
          <group position={[0, -0.04, 0]}>
            {/* Golden Railway Rails & Wooden Sleepers */}
            <mesh geometry={railLeftGeo}>
              <meshStandardMaterial color={GOLD} metalness={0.82} roughness={0.22} />
            </mesh>
            <mesh geometry={railRightGeo}>
              <meshStandardMaterial color={GOLD} metalness={0.82} roughness={0.22} />
            </mesh>
            {sleeperPositions.map((s, idx) => (
              <mesh key={idx} position={s.pos} rotation={[0, s.rotY, 0]}>
                <boxGeometry args={[0.04, 0.018, 0.24]} />
                <meshStandardMaterial color="#7C5234" roughness={0.75} />
              </mesh>
            ))}

            {/* Miniature Golden & Emerald Steam Locomotive */}
            <group position={[0.02, 0.05, -0.02]} rotation={[0, 0.25, 0.08]}>
              {/* Chassis */}
              <RoundedBox args={[0.48, 0.07, 0.2]} radius={0.015} position={[0, -0.04, 0]}>
                <meshStandardMaterial color={DEEP_GREEN} roughness={0.45} />
              </RoundedBox>
              {/* Boiler */}
              <mesh position={[0.08, 0.08, 0]} rotation={[0, 0, Math.PI / 2]}>
                <cylinderGeometry args={[0.085, 0.085, 0.26, 16]} />
                <meshStandardMaterial color={EMERALD} roughness={0.38} />
              </mesh>
              {/* Gold Boiler Bands & Chimney */}
              {[-0.01, 0.14].map((bx) => (
                <mesh key={bx} position={[bx, 0.08, 0]} rotation={[0, Math.PI / 2, 0]}>
                  <torusGeometry args={[0.087, 0.008, 6, 16]} />
                  <meshStandardMaterial color={GOLD} metalness={0.85} roughness={0.22} />
                </mesh>
              ))}
              <mesh position={[0.15, 0.2, 0]}>
                <cylinderGeometry args={[0.032, 0.024, 0.12, 10]} />
                <meshStandardMaterial color={GOLD} metalness={0.82} roughness={0.22} />
              </mesh>
              {/* Cab */}
              <RoundedBox args={[0.18, 0.24, 0.19]} radius={0.015} position={[-0.13, 0.11, 0]}>
                <meshStandardMaterial color={CREAM} roughness={0.45} />
              </RoundedBox>
              <RoundedBox args={[0.21, 0.03, 0.22]} radius={0.01} position={[-0.13, 0.24, 0]}>
                <meshStandardMaterial color={GOLD} metalness={0.8} roughness={0.24} />
              </RoundedBox>
              {/* Golden Wheels */}
              {[-0.15, 0.02, 0.16].map((wx) =>
                [-0.105, 0.105].map((wz) => (
                  <mesh key={`${wx}_${wz}`} position={[wx, -0.07, wz]} rotation={[Math.PI / 2, 0, 0]}>
                    <cylinderGeometry args={[0.045, 0.045, 0.022, 12]} />
                    <meshStandardMaterial color={GOLD} metalness={0.85} roughness={0.22} />
                  </mesh>
                ))
              )}
            </group>
          </group>
        );

      /* 4. Why You're So Special: Five Glowing Star Display Pieces */
      case PHASES.SPECIAL:
        return (
          <group position={[0, -0.1, 0]}>
            {[
              { x: -0.44, y: 0.0, z: 0.12, s: 0.78 },
              { x: -0.22, y: 0.14, z: -0.05, s: 0.92 },
              { x: 0.0, y: 0.26, z: -0.12, s: 1.1 },
              { x: 0.22, y: 0.14, z: -0.05, s: 0.92 },
              { x: 0.44, y: 0.0, z: 0.12, s: 0.78 },
            ].map((st, idx) => (
              <group key={idx} position={[st.x, st.y, st.z]}>
                {/* Pedestal */}
                <mesh position={[0, -0.18, 0]}>
                  <cylinderGeometry args={[0.05, 0.065, 0.22, 12]} />
                  <meshStandardMaterial color={EMERALD} roughness={0.45} />
                </mesh>
                {/* Glowing Golden Star */}
                <mesh geometry={starGeo} scale={st.s}>
                  <meshStandardMaterial
                    color="#FFD77A"
                    emissive="#F4B942"
                    emissiveIntensity={0.95}
                    metalness={0.6}
                    roughness={0.22}
                  />
                </mesh>
              </group>
            ))}
          </group>
        );

      /* 5. A–Z Magical Book: Open Magical Book with Floating Golden Letters */
      case PHASES.BOOK:
        return (
          <group position={[0, -0.08, 0]} rotation={[0.32, 0, 0]}>
            {/* Emerald Hardcover Base */}
            <RoundedBox args={[0.54, 0.04, 0.7]} radius={0.015} position={[-0.27, -0.03, 0]} rotation={[0, 0, -0.14]}>
              <meshStandardMaterial color={EMERALD} roughness={0.4} />
            </RoundedBox>
            <RoundedBox args={[0.54, 0.04, 0.7]} radius={0.015} position={[0.27, -0.03, 0]} rotation={[0, 0, 0.14]}>
              <meshStandardMaterial color={EMERALD} roughness={0.4} />
            </RoundedBox>
            {/* Gold Spine */}
            <mesh position={[0, -0.06, 0]} rotation={[Math.PI / 2, 0, 0]}>
              <cylinderGeometry args={[0.04, 0.04, 0.7, 10]} />
              <meshStandardMaterial color={GOLD} metalness={0.8} roughness={0.22} />
            </mesh>
            {/* Open Cream Pages */}
            <RoundedBox args={[0.48, 0.045, 0.64]} radius={0.01} position={[-0.25, 0.01, 0]} rotation={[0, 0, -0.12]}>
              <meshStandardMaterial color={CREAM} roughness={0.6} />
            </RoundedBox>
            <RoundedBox args={[0.48, 0.045, 0.64]} radius={0.01} position={[0.25, 0.01, 0]} rotation={[0, 0, 0.12]}>
              <meshStandardMaterial color={CREAM} roughness={0.6} />
            </RoundedBox>
            {/* Floating Golden Letters Above Open Pages */}
            <group ref={lettersGroupRef}>
              {[
                { char: 'A', pos: [-0.24, 0.28, 0.08], rot: -0.15 },
                { char: 'K', pos: [-0.06, 0.42, -0.05], rot: 0.1 },
                { char: 'S', pos: [0.14, 0.36, 0.06], rot: -0.08 },
                { char: 'Z', pos: [0.28, 0.24, -0.08], rot: 0.18 },
              ].map((lt) => (
                <Text
                  key={lt.char}
                  position={lt.pos}
                  rotation={[0, 0, lt.rot]}
                  fontSize={0.14}
                  fontWeight={700}
                  color={LIQUID_GOLD}
                  anchorX="center"
                  anchorY="middle"
                >
                  {lt.char}
                </Text>
              ))}
            </group>
          </group>
        );

      /* 6. Akshi's Little World: Small Colourful Miniature Toy World */
      case PHASES.LITTLE_WORLD:
        return (
          <group position={[0, -0.1, 0]}>
            {/* Meadow Platform */}
            <mesh position={[0, -0.16, 0]}>
              <cylinderGeometry args={[0.58, 0.52, 0.09, 24]} />
              <meshStandardMaterial color="#6DA356" roughness={0.82} />
            </mesh>
            {/* Tiny Cosy Bed */}
            <group position={[-0.24, -0.04, 0.16]} rotation={[0, 0.3, 0]}>
              <RoundedBox args={[0.28, 0.1, 0.22]} radius={0.02}>
                <meshStandardMaterial color="#F4A6B8" roughness={0.6} />
              </RoundedBox>
              <RoundedBox args={[0.1, 0.06, 0.16]} radius={0.02} position={[-0.08, 0.06, 0]}>
                <meshStandardMaterial color={CREAM} roughness={0.65} />
              </RoundedBox>
            </group>
            {/* Mini Smartphone */}
            <RoundedBox args={[0.16, 0.28, 0.035]} radius={0.018} position={[0.24, 0.04, 0.14]} rotation={[-0.2, -0.3, 0]}>
              <meshStandardMaterial color="#548CCB" emissive="#548CCB" emissiveIntensity={0.35} roughness={0.3} />
            </RoundedBox>
            {/* Mini Cinema TV */}
            <RoundedBox args={[0.34, 0.22, 0.05]} radius={0.02} position={[0.02, 0.04, -0.22]}>
              <meshStandardMaterial color="#F5C85C" emissive="#E7A93B" emissiveIntensity={0.3} roughness={0.35} />
            </RoundedBox>
            {/* Tiny Blossoming Tree */}
            <group position={[-0.26, -0.08, -0.2]}>
              <mesh position={[0, 0.08, 0]}>
                <cylinderGeometry args={[0.022, 0.032, 0.16, 8]} />
                <meshStandardMaterial color="#7C5234" roughness={0.8} />
              </mesh>
              <mesh position={[0, 0.2, 0]}>
                <sphereGeometry args={[0.11, 10, 10]} />
                <meshStandardMaterial color="#5CA366" roughness={0.78} />
              </mesh>
            </group>
          </group>
        );

      /* 7. Our Friendship Promises: Seven Elegant Floating Golden Balloons */
      case PHASES.PROMISES:
        return (
          <group ref={balloonGroupRef} position={[0, -0.02, 0]}>
            {[
              { x: -0.34, y: 0.18, z: 0.06, c: GOLD },
              { x: -0.2, y: 0.34, z: -0.1, c: LIQUID_GOLD },
              { x: -0.05, y: 0.1, z: 0.14, c: '#E5BE70' },
              { x: 0.04, y: 0.4, z: -0.02, c: GOLD },
              { x: 0.18, y: 0.22, z: 0.1, c: LIQUID_GOLD },
              { x: 0.32, y: 0.32, z: -0.08, c: '#E5BE70' },
              { x: 0.26, y: 0.02, z: 0.02, c: GOLD },
            ].map((b, idx) => (
              <group key={idx} position={[b.x, b.y, b.z]}>
                <mesh scale={[0.92, 1.15, 0.92]}>
                  <sphereGeometry args={[0.105, 14, 12]} />
                  <meshPhysicalMaterial
                    color={b.c}
                    metalness={0.45}
                    roughness={0.22}
                    clearcoat={0.55}
                    clearcoatRoughness={0.15}
                  />
                </mesh>
                <mesh position={[0, -0.125, 0]}>
                  <coneGeometry args={[0.018, 0.025, 8]} />
                  <meshStandardMaterial color={b.c} roughness={0.3} />
                </mesh>
                <mesh position={[0, -0.28, 0]}>
                  <cylinderGeometry args={[0.003, 0.003, 0.3, 4]} />
                  <meshStandardMaterial color={CREAM} roughness={0.6} />
                </mesh>
              </group>
            ))}
          </group>
        );

      /* 8. Final Birthday Letter: Emerald-Green Envelope with Golden Wax Seal */
      case PHASES.FINALE:
        return (
          <group rotation={[-0.22, 0.14, 0]}>
            {/* Emerald-Green Envelope Body */}
            <RoundedBox args={[0.96, 0.64, 0.055]} radius={0.02}>
              <meshStandardMaterial color={EMERALD} roughness={0.42} />
            </RoundedBox>
            {/* Champagne Gold Border Trim */}
            <mesh position={[0, 0, 0.028]}>
              <boxGeometry args={[0.88, 0.56, 0.006]} />
              <meshStandardMaterial color={GOLD} metalness={0.75} roughness={0.24} />
            </mesh>
            <mesh position={[0, 0, 0.031]}>
              <boxGeometry args={[0.84, 0.52, 0.006]} />
              <meshStandardMaterial color={EMERALD} roughness={0.42} />
            </mesh>
            {/* Folded Triangular Flap Accent */}
            <mesh position={[0, 0.14, 0.034]} rotation={[0, 0, Math.PI]}>
              <coneGeometry args={[0.42, 0.24, 3]} />
              <meshStandardMaterial color="#185448" roughness={0.45} />
            </mesh>
            {/* Golden Wax Seal */}
            <mesh position={[0, 0.02, 0.044]} rotation={[Math.PI / 2, 0, 0]}>
              <cylinderGeometry args={[0.1, 0.108, 0.026, 18]} />
              <meshStandardMaterial color={GOLD} metalness={0.82} roughness={0.2} />
            </mesh>
            <mesh position={[0, 0.02, 0.056]} rotation={[Math.PI / 2, 0, 0]}>
              <torusGeometry args={[0.068, 0.008, 6, 18]} />
              <meshStandardMaterial color={LIQUID_GOLD} metalness={0.88} roughness={0.18} />
            </mesh>
          </group>
        );

      default:
        return null;
    }
  };

  return (
    <group ref={rootRef}>
      {renderMiniature()}
      <pointLight
        position={[0.4, 0.7, 1.0]}
        color={isHovered ? LIQUID_GOLD : CREAM}
        intensity={isHovered ? 1.65 : 1.05}
        distance={4.5}
        decay={2}
      />
    </group>
  );
});

export default SectionMiniature3D;
