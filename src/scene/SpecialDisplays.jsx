import { memo, useRef } from 'react';
import { useFrame } from '@react-three/fiber';
import { RoundedBox } from '@react-three/drei';
import * as THREE from 'three';
import { useReducedMotion } from '../hooks/useReducedMotion';
import { SculptedHeart3D } from './shared/RealisticModels';

/**
 * Five distinct 3D Museum Exhibitions for "THE MAGICAL FRIENDSHIP MUSEUM".
 * Inactive exhibitions pause their frame animations to save CPU/GPU on Intel Core i3.
 */
const SpecialDisplayObject = memo(function SpecialDisplayObject({ type, isActive, isSceneActive }) {
  const prefersReducedMotion = useReducedMotion();

  // Exhibition 1: Heart-shaped flowering sculpture in glass case
  const heartFlowersRef = useRef([]);

  // Exhibition 2: Cozy cottage warm window lights
  const windowMat1Ref = useRef(null);
  const windowMat2Ref = useRef(null);
  const cottageLightRef = useRef(null);

  // Exhibition 3: Two little birds on branch
  const movingBirdRef = useRef(null);
  const birdHead1Ref = useRef(null);
  const birdHead2Ref = useRef(null);
  const birdWingRef = useRef(null);

  // Exhibition 4: Teddy bear in miniature flower garden reacting to butterfly
  const teddyHeadRef = useRef(null);
  const butterflyRef = useRef(null);

  // Exhibition 5: Miniature lighthouse on green hill with rotating beacon
  const beaconGroupRef = useRef(null);
  const beaconGlowMatRef = useRef(null);
  const beaconLightRef = useRef(null);

  useFrame(({ clock }, delta) => {
    if (!isSceneActive) return;
    const t = clock.getElapsedTime();
    const dt = Math.min(delta, 0.05);
    const smooth = prefersReducedMotion ? 1 : 1 - Math.exp(-3.8 * dt);

    // 1. A BEAUTIFUL HEART: Flowers gradually bloom around heart sculpture
    if (type === 'emeraldFlower') {
      const targetS = isActive ? 1.25 : 0.42;
      heartFlowersRef.current.forEach((f, idx) => {
        if (!f) return;
        const s = THREE.MathUtils.lerp(f.scale.x, targetS, smooth);
        f.scale.setScalar(s);
        if (isActive && !prefersReducedMotion) {
          f.rotation.y = t * 0.6 + idx;
        }
      });
    }

    // 2. MY SECOND MOTHER: Warm cottage window lights gradually turn on
    else if (type === 'protectiveLight') {
      const targetEmissive = isActive ? 1.55 : 0.12;
      [windowMat1Ref.current, windowMat2Ref.current].forEach((mat) => {
        if (mat) {
          mat.emissiveIntensity = THREE.MathUtils.lerp(mat.emissiveIntensity, targetEmissive, smooth);
        }
      });
      if (cottageLightRef.current) {
        cottageLightRef.current.intensity = THREE.MathUtils.lerp(
          cottageLightRef.current.intensity,
          isActive ? 1.45 : 0.08,
          smooth
        );
      }
    }

    // 3. A GOOD SISTER: One bird gently moves closer to the other with wing/head motion
    else if (type === 'connectedObjects') {
      if (movingBirdRef.current) {
        const targetX = isActive ? 0.09 : 0.28;
        movingBirdRef.current.position.x = THREE.MathUtils.lerp(
          movingBirdRef.current.position.x,
          targetX,
          smooth
        );
      }
      if (!prefersReducedMotion) {
        if (birdHead1Ref.current) {
          birdHead1Ref.current.rotation.y = isActive ? 0.22 + Math.sin(t * 2.4) * 0.1 : Math.sin(t) * 0.08;
        }
        if (birdHead2Ref.current) {
          birdHead2Ref.current.rotation.y = isActive ? -0.25 + Math.sin(t * 2.2) * 0.1 : -0.08;
        }
        if (birdWingRef.current) {
          birdWingRef.current.rotation.z = isActive ? 0.15 + Math.abs(Math.sin(t * 6)) * 0.28 : 0.1;
        }
      }
    }

    // 4. OUR LITTLE CHILD: Teddy looks around & reacts to fluttering butterfly
    else if (type === 'plushTeddy') {
      if (butterflyRef.current && !prefersReducedMotion) {
        const speed = isActive ? 2.8 : 1.4;
        const phase = t * speed;
        butterflyRef.current.position.set(
          Math.cos(phase) * (isActive ? 0.34 : 0.24),
          0.42 + Math.sin(phase * 1.7) * 0.08,
          0.14 + Math.sin(phase) * 0.22
        );
        butterflyRef.current.rotation.y = -phase;
      }
      if (teddyHeadRef.current && !prefersReducedMotion) {
        const lookY = isActive ? Math.sin(t * 2.8) * 0.32 : Math.sin(t * 0.8) * 0.1;
        const lookZ = isActive ? Math.sin(t * 1.9) * 0.08 : 0;
        teddyHeadRef.current.rotation.y = THREE.MathUtils.lerp(teddyHeadRef.current.rotation.y, lookY, smooth);
        teddyHeadRef.current.rotation.z = THREE.MathUtils.lerp(teddyHeadRef.current.rotation.z, lookZ, smooth);
      }
    }

    // 5. MY BIGGEST SUPPORT: Lighthouse light turns on and rotates slowly
    else if (type === 'twinPillars') {
      if (beaconGlowMatRef.current) {
        beaconGlowMatRef.current.emissiveIntensity = THREE.MathUtils.lerp(
          beaconGlowMatRef.current.emissiveIntensity,
          isActive ? 1.85 : 0.2,
          smooth
        );
      }
      if (beaconLightRef.current) {
        beaconLightRef.current.intensity = THREE.MathUtils.lerp(
          beaconLightRef.current.intensity,
          isActive ? 2.1 : 0.1,
          smooth
        );
      }
      if (beaconGroupRef.current && isActive && !prefersReducedMotion) {
        beaconGroupRef.current.rotation.y += dt * 1.15;
      }
    }
  });

  switch (type) {
    /* Exhibition 1: A BEAUTIFUL HEART — Glass display case + flowering heart */
    case 'emeraldFlower':
      return (
        <group position={[0, 0.12, 0]}>
          {/* Glass Display Case */}
          <mesh position={[0, 0.34, 0]}>
            <boxGeometry args={[0.76, 0.68, 0.62]} />
            <meshPhysicalMaterial
              color="#FFFDF8"
              transparent
              opacity={0.22}
              roughness={0.12}
              metalness={0.05}
              transmission={0.6}
            />
          </mesh>
          {/* Brass Display Frame Top & Base Trim */}
          <mesh position={[0, 0.68, 0]}>
            <boxGeometry args={[0.78, 0.025, 0.64]} />
            <meshStandardMaterial color="#D6B779" metalness={0.65} roughness={0.3} />
          </mesh>
          {/* Heart-Shaped Sculpture Inside */}
          <SculptedHeart3D position={[0, 0.34, 0]} scale={0.72} color="#3B8256" />
          {/* Gradually Blooming Flowers Around Sculpture */}
          {[
            [-0.22, 0.14, 0.14, '#F4A6B8'],
            [0.22, 0.14, 0.14, '#F5C85C'],
            [-0.18, 0.44, 0.1, '#FFF5E1'],
            [0.18, 0.44, 0.1, '#EFA58F'],
            [0, 0.16, 0.2, '#F4A6B8'],
          ].map(([fx, fy, fz, fc], idx) => (
            <mesh
              key={idx}
              ref={(el) => {
                heartFlowersRef.current[idx] = el;
              }}
              position={[fx, fy, fz]}
              scale={0.42}
            >
              <dodecahedronGeometry args={[0.065, 0]} />
              <meshStandardMaterial color={fc} roughness={0.5} />
            </mesh>
          ))}
        </group>
      );

    /* Exhibition 2: MY SECOND MOTHER — Cozy Cottage Diorama */
    case 'protectiveLight':
      return (
        <group position={[0, 0.12, 0]}>
          {/* Tiny Meadow Garden Base */}
          <mesh position={[0, 0.03, 0]}>
            <cylinderGeometry args={[0.52, 0.56, 0.06, 20]} />
            <meshStandardMaterial color="#83B96B" roughness={0.82} />
          </mesh>
          {/* Cottage Walls */}
          <RoundedBox args={[0.56, 0.36, 0.46]} radius={0.02} position={[0, 0.24, -0.04]}>
            <meshStandardMaterial color="#FFF3E0" roughness={0.72} />
          </RoundedBox>
          {/* Pitched Roof */}
          <mesh position={[0, 0.54, -0.04]} rotation={[0, Math.PI / 4, 0]}>
            <coneGeometry args={[0.46, 0.28, 4]} />
            <meshStandardMaterial color="#B5654D" roughness={0.68} />
          </mesh>
          {/* Welcoming Doorway */}
          <RoundedBox args={[0.12, 0.22, 0.03]} radius={0.01} position={[0, 0.17, 0.19]}>
            <meshStandardMaterial color="#7C5234" roughness={0.75} />
          </RoundedBox>
          {/* Warm Windows */}
          <mesh position={[-0.17, 0.28, 0.195]}>
            <boxGeometry args={[0.11, 0.11, 0.02]} />
            <meshStandardMaterial
              ref={windowMat1Ref}
              color="#FFF4D2"
              emissive="#F5C85C"
              emissiveIntensity={0.12}
            />
          </mesh>
          <mesh position={[0.17, 0.28, 0.195]}>
            <boxGeometry args={[0.11, 0.11, 0.02]} />
            <meshStandardMaterial
              ref={windowMat2Ref}
              color="#FFF4D2"
              emissive="#F5C85C"
              emissiveIntensity={0.12}
            />
          </mesh>
          {/* Tiny Garden Flowers */}
          {[-0.3, -0.2, 0.2, 0.3].map((gx, idx) => (
            <mesh key={idx} position={[gx, 0.09, 0.28]}>
              <sphereGeometry args={[0.04, 8, 8]} />
              <meshStandardMaterial color={idx % 2 === 0 ? '#F4A6B8' : '#F5C85C'} roughness={0.6} />
            </mesh>
          ))}
          <pointLight ref={cottageLightRef} position={[0, 0.32, 0.48]} color="#F5C85C" intensity={0.08} distance={2.5} />
        </group>
      );

    /* Exhibition 3: A GOOD SISTER — Two Little Birds on Tree Branch */
    case 'connectedObjects':
      return (
        <group position={[0, 0.12, 0]}>
          {/* Tree Branch */}
          <mesh position={[0, 0.26, 0]} rotation={[0, 0, 0.08]}>
            <cylinderGeometry args={[0.045, 0.065, 0.92, 10]} />
            <meshStandardMaterial color="#7A5236" roughness={0.82} />
          </mesh>
          <mesh position={[-0.38, 0.24, 0]} rotation={[0, 0, Math.PI / 2 - 0.08]}>
            <cylinderGeometry args={[0.05, 0.06, 0.85, 10]} />
            <meshStandardMaterial color="#7A5236" roughness={0.82} />
          </mesh>
          {/* Branch Leaves */}
          {[
            [-0.42, 0.36, 0.05],
            [0.44, 0.34, -0.04],
          ].map((pos, idx) => (
            <mesh key={idx} position={pos}>
              <sphereGeometry args={[0.09, 8, 8]} />
              <meshStandardMaterial color="#679D53" roughness={0.78} />
            </mesh>
          ))}
          {/* Bird 1 (Steady) */}
          <group position={[-0.12, 0.36, 0.02]}>
            <mesh>
              <sphereGeometry args={[0.075, 10, 8]} />
              <meshStandardMaterial color="#7EC8E3" roughness={0.55} />
            </mesh>
            <group ref={birdHead1Ref} position={[0, 0.075, 0.04]}>
              <mesh>
                <sphereGeometry args={[0.052, 10, 8]} />
                <meshStandardMaterial color="#7EC8E3" roughness={0.55} />
              </mesh>
              <mesh position={[0, 0, 0.055]} rotation={[Math.PI / 2, 0, 0]}>
                <coneGeometry args={[0.016, 0.04, 6]} />
                <meshStandardMaterial color="#F5C85C" roughness={0.45} />
              </mesh>
            </group>
          </group>
          {/* Bird 2 (Moves Closer When Selected) */}
          <group ref={movingBirdRef} position={[0.28, 0.36, 0.02]}>
            <mesh>
              <sphereGeometry args={[0.075, 10, 8]} />
              <meshStandardMaterial color="#F4A6B8" roughness={0.55} />
            </mesh>
            <mesh ref={birdWingRef} position={[0.06, 0.01, 0]} scale={[0.45, 0.9, 1.2]}>
              <sphereGeometry args={[0.055, 8, 8]} />
              <meshStandardMaterial color="#E5899E" roughness={0.58} />
            </mesh>
            <group ref={birdHead2Ref} position={[0, 0.075, 0.04]}>
              <mesh>
                <sphereGeometry args={[0.052, 10, 8]} />
                <meshStandardMaterial color="#F4A6B8" roughness={0.55} />
              </mesh>
              <mesh position={[0, 0, 0.055]} rotation={[Math.PI / 2, 0, 0]}>
                <coneGeometry args={[0.016, 0.04, 6]} />
                <meshStandardMaterial color="#F5C85C" roughness={0.45} />
              </mesh>
            </group>
          </group>
        </group>
      );

    /* Exhibition 4: OUR LITTLE CHILD — Cute Teddy in Miniature Flower Garden */
    case 'plushTeddy':
      return (
        <group position={[0, 0.12, 0]}>
          {/* Miniature Flower Garden */}
          <mesh position={[0, 0.03, 0]}>
            <cylinderGeometry args={[0.52, 0.56, 0.06, 20]} />
            <meshStandardMaterial color="#83B96B" roughness={0.82} />
          </mesh>
          {[
            [-0.32, 0.09, 0.22, '#F4A6B8'],
            [-0.24, 0.09, -0.2, '#F5C85C'],
            [0.3, 0.09, 0.2, '#FFF5E1'],
            [0.26, 0.09, -0.22, '#EFA58F'],
          ].map(([fx, fy, fz, fc], idx) => (
            <mesh key={idx} position={[fx, fy, fz]}>
              <sphereGeometry args={[0.048, 8, 8]} />
              <meshStandardMaterial color={fc} roughness={0.58} />
            </mesh>
          ))}
          {/* Cute Detailed 3D Teddy */}
          <group position={[0, 0.07, 0]}>
            <mesh position={[0, 0.14, 0]}>
              <sphereGeometry args={[0.13, 12, 10]} />
              <meshStandardMaterial color="#C88B57" roughness={0.8} />
            </mesh>
            <mesh position={[0, 0.13, 0.09]}>
              <sphereGeometry args={[0.08, 10, 10]} />
              <meshStandardMaterial color="#F7E6CE" roughness={0.78} />
            </mesh>
            {[-0.14, 0.14].map((ax, i) => (
              <mesh key={i} position={[ax, 0.17, 0.03]} rotation={[0, 0, ax < 0 ? 0.35 : -0.35]}>
                <capsuleGeometry args={[0.036, 0.09, 4, 8]} />
                <meshStandardMaterial color="#C88B57" roughness={0.8} />
              </mesh>
            ))}
            <group ref={teddyHeadRef} position={[0, 0.31, 0.01]}>
              <mesh>
                <sphereGeometry args={[0.115, 12, 10]} />
                <meshStandardMaterial color="#C88B57" roughness={0.8} />
              </mesh>
              <mesh position={[0, -0.025, 0.09]}>
                <sphereGeometry args={[0.052, 10, 10]} />
                <meshStandardMaterial color="#F7E6CE" roughness={0.78} />
              </mesh>
              {[-0.08, 0.08].map((ex) => (
                <mesh key={ex} position={[ex, 0.09, 0]}>
                  <sphereGeometry args={[0.038, 8, 8]} />
                  <meshStandardMaterial color="#C88B57" roughness={0.8} />
                </mesh>
              ))}
              {[-0.04, 0.04].map((ex) => (
                <mesh key={ex} position={[ex, 0.025, 0.1]}>
                  <sphereGeometry args={[0.013, 6, 6]} />
                  <meshBasicMaterial color="#181210" />
                </mesh>
              ))}
            </group>
          </group>
          {/* Fluttering Butterfly */}
          <group ref={butterflyRef} position={[0.24, 0.42, 0.14]}>
            <mesh position={[-0.025, 0, 0]} rotation={[0.3, 0, 0.4]}>
              <planeGeometry args={[0.055, 0.04]} />
              <meshBasicMaterial color="#F5C85C" side={THREE.DoubleSide} />
            </mesh>
            <mesh position={[0.025, 0, 0]} rotation={[0.3, 0, -0.4]}>
              <planeGeometry args={[0.055, 0.04]} />
              <meshBasicMaterial color="#F5C85C" side={THREE.DoubleSide} />
            </mesh>
          </group>
        </group>
      );

    /* Exhibition 5: MY BIGGEST SUPPORT — Miniature Lighthouse on Green Hill */
    case 'twinPillars':
    default:
      return (
        <group position={[0, 0.12, 0]}>
          {/* Small Green Hill */}
          <mesh position={[0, 0.05, 0]} scale={[1, 0.42, 1]}>
            <sphereGeometry args={[0.5, 16, 10, 0, Math.PI * 2, 0, Math.PI / 2]} />
            <meshStandardMaterial color="#78AD60" roughness={0.84} />
          </mesh>
          {/* Lighthouse Tower */}
          <mesh position={[0, 0.36, 0]}>
            <cylinderGeometry args={[0.085, 0.135, 0.46, 14]} />
            <meshStandardMaterial color="#FFF9EC" roughness={0.58} />
          </mesh>
          <mesh position={[0, 0.38, 0]}>
            <cylinderGeometry args={[0.108, 0.116, 0.12, 14]} />
            <meshStandardMaterial color="#C85D55" roughness={0.55} />
          </mesh>
          {/* Lantern Room & Rotating Beacon */}
          <mesh position={[0, 0.62, 0]}>
            <cylinderGeometry args={[0.09, 0.09, 0.1, 12]} />
            <meshStandardMaterial
              ref={beaconGlowMatRef}
              color="#FFF5D6"
              emissive="#F5C85C"
              emissiveIntensity={0.2}
              toneMapped={false}
            />
          </mesh>
          <mesh position={[0, 0.72, 0]}>
            <coneGeometry args={[0.11, 0.12, 12]} />
            <meshStandardMaterial color="#2C3E50" roughness={0.5} />
          </mesh>
          {/* Rotating Light Beam */}
          <group ref={beaconGroupRef} position={[0, 0.62, 0]}>
            <mesh position={[0, 0, 0.38]} rotation={[Math.PI / 2, 0, 0]}>
              <coneGeometry args={[0.18, 0.72, 10, 1, true]} />
              <meshBasicMaterial color="#FFF5D6" transparent opacity={isActive ? 0.24 : 0.0} side={THREE.DoubleSide} />
            </mesh>
            <pointLight
              ref={beaconLightRef}
              position={[0, 0, 0.45]}
              color="#F5C85C"
              intensity={0.1}
              distance={3.6}
              decay={2}
            />
          </group>
        </group>
      );
  }
});

export default SpecialDisplayObject;
