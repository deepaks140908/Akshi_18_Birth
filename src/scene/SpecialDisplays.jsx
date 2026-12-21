import { memo, useEffect, useMemo, useRef } from 'react';
import { useFrame } from '@react-three/fiber';
import { RoundedBox } from '@react-three/drei';
import * as THREE from 'three';
import { useReducedMotion } from '../hooks/useReducedMotion';

function easeInOutCubic(p) {
  const c = THREE.MathUtils.clamp(p, 0, 1);
  return c < 0.5 ? 4 * c * c * c : 1 - Math.pow(-2 * c + 2, 3) / 2;
}

/**
 * Exhibition 1: "A BEAUTIFUL HEART"
 * Stylized 3D human character standing behind a dark-wood & gold rotating pedestal,
 * symbolically bringing out a crystalline red glitter heart from a soft chest glow,
 * placing it on the pedestal, and rotating it smoothly through 360 degrees.
 */
const BeautifulHeartExhibit = memo(function BeautifulHeartExhibit({ isActive, isSceneActive }) {
  const prefersReducedMotion = useReducedMotion();

  const armLRef = useRef(null);
  const armRRef = useRef(null);
  const lidLRef = useRef(null);
  const lidRRef = useRef(null);
  const chestGlowRef = useRef(null);

  const standRotRef = useRef(null);
  const heartRootRef = useRef(null);
  const heartSpinRef = useRef(null);
  const heartLightRef = useRef(null);
  const glitterRefs = useRef([]);

  const revealTimeRef = useRef(0);

  // Stylized anatomical-inspired crystalline heart geometry (zero graphic/bloody elements)
  const heartCoreGeo = useMemo(() => {
    const shape = new THREE.Shape();
    shape.moveTo(0, -0.11);
    shape.bezierCurveTo(-0.075, -0.06, -0.125, 0.025, -0.09, 0.085);
    shape.bezierCurveTo(-0.055, 0.135, 0.005, 0.115, 0.015, 0.065);
    shape.bezierCurveTo(0.03, 0.125, 0.095, 0.135, 0.115, 0.075);
    shape.bezierCurveTo(0.135, 0.01, 0.075, -0.065, 0, -0.11);

    const geo = new THREE.ExtrudeGeometry(shape, {
      depth: 0.065,
      bevelEnabled: true,
      bevelThickness: 0.026,
      bevelSize: 0.022,
      bevelSegments: 3,
      curveSegments: 16,
    });
    geo.center();
    return geo;
  }, []);

  useEffect(() => {
    return () => {
      heartCoreGeo.dispose();
    };
  }, [heartCoreGeo]);

  useEffect(() => {
    if (!isActive) {
      revealTimeRef.current = 0;
    }
  }, [isActive]);

  useFrame(({ clock }, delta) => {
    if (!isSceneActive) return;
    const t = clock.getElapsedTime();
    const dt = Math.min(delta, 0.05);
    const smooth = prefersReducedMotion ? 1 : 1 - Math.exp(-6 * dt);

    // Subtle eye blinking for character
    const blinkCycle = t % 4.2;
    const blinkScale = !prefersReducedMotion && blinkCycle > 4.06 ? 1.0 : 0.08;
    if (lidLRef.current) lidLRef.current.scale.y = blinkScale;
    if (lidRRef.current) lidRRef.current.scale.y = blinkScale;

    if (!isActive) {
      // Relaxed initial state: arms down, heart hidden, stand stopped
      if (armLRef.current) {
        armLRef.current.rotation.x = THREE.MathUtils.lerp(armLRef.current.rotation.x, 0.05, smooth);
        armLRef.current.rotation.z = THREE.MathUtils.lerp(armLRef.current.rotation.z, 0.12, smooth);
      }
      if (armRRef.current) {
        armRRef.current.rotation.x = THREE.MathUtils.lerp(armRRef.current.rotation.x, 0.05, smooth);
        armRRef.current.rotation.z = THREE.MathUtils.lerp(armRRef.current.rotation.z, -0.12, smooth);
      }
      if (chestGlowRef.current) chestGlowRef.current.visible = false;
      if (heartRootRef.current) heartRootRef.current.visible = false;
      if (heartLightRef.current) heartLightRef.current.intensity = 0;
      glitterRefs.current.forEach((g) => {
        if (g) g.visible = false;
      });
      return;
    }

    if (prefersReducedMotion) {
      if (chestGlowRef.current) chestGlowRef.current.visible = false;
      if (heartRootRef.current) {
        heartRootRef.current.visible = true;
        heartRootRef.current.position.set(0, 0.44, 0.24);
        heartRootRef.current.scale.setScalar(1);
      }
      if (heartLightRef.current) heartLightRef.current.intensity = 1.2;
      return;
    }

    revealTimeRef.current += dt;
    const rt = revealTimeRef.current;

    // Stage 1 (0..1.0s): Raise right hand to chest + soft reddish glow appears
    if (rt < 1.0) {
      const p = easeInOutCubic(rt / 1.0);
      if (armRRef.current) {
        armRRef.current.rotation.x = THREE.MathUtils.lerp(0.05, -1.15, p);
        armRRef.current.rotation.z = THREE.MathUtils.lerp(-0.12, 0.38, p);
      }
      if (armLRef.current) {
        armLRef.current.rotation.x = THREE.MathUtils.lerp(0.05, -0.35, p);
        armLRef.current.rotation.z = 0.12;
      }
      if (chestGlowRef.current) {
        chestGlowRef.current.visible = true;
        chestGlowRef.current.scale.setScalar(0.4 + p * 0.8);
      }
      if (heartRootRef.current) heartRootRef.current.visible = false;
      if (heartLightRef.current) heartLightRef.current.intensity = p * 0.5;
    }
    // Stage 2 (1.0..2.2s): Heart emerges magically & lifted forward with both hands
    else if (rt < 2.2) {
      const p = easeInOutCubic((rt - 1.0) / 1.2);
      if (armLRef.current) {
        armLRef.current.rotation.x = THREE.MathUtils.lerp(-0.35, -1.02, p);
        armLRef.current.rotation.z = THREE.MathUtils.lerp(0.12, -0.18, p);
      }
      if (armRRef.current) {
        armRRef.current.rotation.x = THREE.MathUtils.lerp(-1.15, -1.02, p);
        armRRef.current.rotation.z = THREE.MathUtils.lerp(0.38, 0.18, p);
      }
      if (chestGlowRef.current) {
        chestGlowRef.current.visible = p < 0.7;
        chestGlowRef.current.scale.setScalar(1.2 * (1 - p));
      }
      if (heartRootRef.current) {
        heartRootRef.current.visible = true;
        heartRootRef.current.position.set(
          0,
          THREE.MathUtils.lerp(0.62, 0.56, p),
          THREE.MathUtils.lerp(-0.18, 0.12, p)
        );
        heartRootRef.current.scale.setScalar(THREE.MathUtils.lerp(0.2, 1.0, p));
      }
      if (heartLightRef.current) heartLightRef.current.intensity = 0.5 + p * 0.8;
    }
    // Stage 3 (2.2..3.3s): Character places heart onto the rotating circular pedestal
    else if (rt < 3.3) {
      const p = easeInOutCubic((rt - 2.2) / 1.1);
      if (armLRef.current) {
        armLRef.current.rotation.x = THREE.MathUtils.lerp(-1.02, 0.05, p);
        armLRef.current.rotation.z = THREE.MathUtils.lerp(-0.18, 0.12, p);
      }
      if (armRRef.current) {
        armRRef.current.rotation.x = THREE.MathUtils.lerp(-1.02, 0.05, p);
        armRRef.current.rotation.z = THREE.MathUtils.lerp(0.18, -0.12, p);
      }
      if (chestGlowRef.current) chestGlowRef.current.visible = false;
      if (heartRootRef.current) {
        heartRootRef.current.visible = true;
        heartRootRef.current.position.set(
          0,
          THREE.MathUtils.lerp(0.56, 0.44, p),
          THREE.MathUtils.lerp(0.12, 0.24, p)
        );
        heartRootRef.current.scale.setScalar(1);
      }
      if (heartLightRef.current) heartLightRef.current.intensity = 1.3;
    }
    // Stage 4 (3.3s+): Pedestal & heart rotate smoothly through 360° with twinkling glitter
    else {
      if (chestGlowRef.current) chestGlowRef.current.visible = false;
      if (heartRootRef.current) {
        heartRootRef.current.visible = true;
        heartRootRef.current.position.set(0, 0.44 + Math.sin(t * 2.1) * 0.015, 0.24);
      }
      if (standRotRef.current) {
        standRotRef.current.rotation.y += dt * 0.38;
      }
      if (heartSpinRef.current) {
        heartSpinRef.current.rotation.y += dt * 0.38;
      }
      if (heartLightRef.current) {
        heartLightRef.current.intensity = 0.85;
      }
    }

    // Minimal 4 tiny floating sparkles around outer aura (never covering heart shape)
    const showGlitter = rt >= 1.2;
    glitterRefs.current.forEach((g, idx) => {
      if (!g) return;
      g.visible = showGlitter;
      if (showGlitter) {
        const angle = idx * (Math.PI / 2) + t * 0.42;
        const radius = 0.24 + (idx % 2) * 0.04;
        g.position.set(
          Math.cos(angle) * radius,
          (idx % 2 === 0 ? 0.06 : -0.04) + Math.sin(t * 1.4 + idx) * 0.03,
          Math.sin(angle) * radius
        );
        const pulse = Math.max(0.05, (Math.sin(t * 2.1 + idx * 1.7) + 1) * 0.45);
        g.scale.setScalar(pulse);
      }
    });
  });

  return (
    <group position={[0, 0.08, 0]}>
      {/* Stylized 3D Human Character Standing Behind Display Stand */}
      <group position={[0, 0, -0.34]} scale={0.68}>
        {/* Legs & Shoes */}
        {[-0.09, 0.09].map((lx) => (
          <mesh key={lx} position={[lx, 0.28, 0]}>
            <capsuleGeometry args={[0.065, 0.44, 4, 8]} />
            <meshStandardMaterial color="#262C3A" roughness={0.78} />
          </mesh>
        ))}
        {/* Elegant Forest-Green & Ivory Tunic */}
        <RoundedBox args={[0.34, 0.44, 0.19]} radius={0.06} position={[0, 0.78, 0]}>
          <meshStandardMaterial color="#24573B" roughness={0.72} />
        </RoundedBox>
        <mesh position={[0, 0.65, 0]}>
          <boxGeometry args={[0.35, 0.035, 0.2]} />
          <meshStandardMaterial color="#D6B779" metalness={0.55} roughness={0.35} />
        </mesh>
        {/* Neck */}
        <mesh position={[0, 1.05, 0]}>
          <cylinderGeometry args={[0.055, 0.062, 0.1, 10]} />
          <meshStandardMaterial color="#D9A782" roughness={0.68} />
        </mesh>
        {/* Head, Hair & Blinking Eyes */}
        <group position={[0, 1.24, 0.01]}>
          <mesh>
            <sphereGeometry args={[0.145, 14, 12]} />
            <meshStandardMaterial color="#D9A782" roughness={0.68} />
          </mesh>
          <mesh position={[0, 0.04, -0.015]} scale={[1.04, 0.96, 1.04]}>
            <sphereGeometry args={[0.148, 12, 10, 0, Math.PI * 2, 0, Math.PI * 0.56]} />
            <meshStandardMaterial color="#241D1A" roughness={0.82} />
          </mesh>
          {[-0.048, 0.048].map((ex, idx) => (
            <group key={idx} position={[ex, 0.015, 0.13]}>
              <mesh>
                <sphereGeometry args={[0.016, 8, 8]} />
                <meshBasicMaterial color="#181210" />
              </mesh>
              <mesh
                ref={idx === 0 ? lidLRef : lidRRef}
                position={[0, 0.002, 0.004]}
                scale={[1, 0.08, 1]}
              >
                <sphereGeometry args={[0.017, 8, 8]} />
                <meshStandardMaterial color="#D9A782" roughness={0.68} />
              </mesh>
            </group>
          ))}
          <mesh position={[0, -0.045, 0.134]} rotation={[0.1, 0, Math.PI]}>
            <torusGeometry args={[0.025, 0.005, 6, 12, Math.PI]} />
            <meshStandardMaterial color="#7A463B" roughness={0.6} />
          </mesh>
        </group>

        {/* Left Arm */}
        <group ref={armLRef} position={[-0.22, 0.95, 0]}>
          <mesh position={[0, -0.13, 0]}>
            <capsuleGeometry args={[0.05, 0.22, 4, 8]} />
            <meshStandardMaterial color="#24573B" roughness={0.72} />
          </mesh>
          <mesh position={[0, -0.31, 0.02]}>
            <capsuleGeometry args={[0.04, 0.18, 4, 8]} />
            <meshStandardMaterial color="#D9A782" roughness={0.68} />
          </mesh>
        </group>

        {/* Right Arm */}
        <group ref={armRRef} position={[0.22, 0.95, 0]}>
          <mesh position={[0, -0.13, 0]}>
            <capsuleGeometry args={[0.05, 0.22, 4, 8]} />
            <meshStandardMaterial color="#24573B" roughness={0.72} />
          </mesh>
          <mesh position={[0, -0.31, 0.02]}>
            <capsuleGeometry args={[0.04, 0.18, 4, 8]} />
            <meshStandardMaterial color="#D9A782" roughness={0.68} />
          </mesh>
        </group>

        {/* Soft Magical Reddish Chest Glow */}
        <mesh ref={chestGlowRef} position={[0, 0.84, 0.12]} visible={false}>
          <sphereGeometry args={[0.14, 12, 10]} />
          <meshBasicMaterial color="#FF5D6C" transparent opacity={0.45} />
        </mesh>
      </group>

      {/* Luxury Circular Rotating Display Stand (Dark Wood, Brushed Gold & Deep Burgundy) */}
      <group position={[0, 0, 0.24]}>
        <mesh position={[0, 0.1, 0]}>
          <cylinderGeometry args={[0.24, 0.28, 0.2, 24]} />
          <meshStandardMaterial color="#3D2516" roughness={0.42} />
        </mesh>
        <group ref={standRotRef} position={[0, 0.22, 0]}>
          <mesh>
            <cylinderGeometry args={[0.26, 0.25, 0.045, 24]} />
            <meshStandardMaterial color="#4D1924" roughness={0.45} />
          </mesh>
          {/* Thin Brushed-Gold Circular Rim */}
          <mesh position={[0, 0.024, 0]} rotation={[Math.PI / 2, 0, 0]}>
            <torusGeometry args={[0.256, 0.008, 8, 36]} />
            <meshStandardMaterial color="#D6B779" metalness={0.82} roughness={0.24} />
          </mesh>
          {/* Subtle Red Illuminated Ring Underneath Heart */}
          <mesh position={[0, 0.025, 0]} rotation={[Math.PI / 2, 0, 0]}>
            <torusGeometry args={[0.135, 0.005, 6, 28]} />
            <meshStandardMaterial
              color="#B82035"
              emissive="#A4162A"
              emissiveIntensity={isActive ? 1.1 : 0.2}
            />
          </mesh>
        </group>
        {/* Subtle Red Internal Illumination & One Soft Warm Key Light */}
        <pointLight ref={heartLightRef} position={[0, 0.34, 0]} color="#C91F37" intensity={0} distance={2.2} />
        {isActive && (
          <pointLight position={[0.45, 0.72, 0.55]} color="#FFF1D6" intensity={1.05} distance={3.2} />
        )}
      </group>

      {/* Luxury Faceted Ruby-Gemstone Heart Sculpture */}
      <group ref={heartRootRef} position={[0, 0.44, 0.24]} visible={false}>
        <group ref={heartSpinRef}>
          {/* Polished Translucent Ruby-Red Faceted Outer Gemstone */}
          <mesh geometry={heartCoreGeo}>
            <meshPhysicalMaterial
              color="#8B1126"
              attenuationColor="#C91F37"
              emissive="#540B1B"
              emissiveIntensity={0.28}
              roughness={0.08}
              metalness={0.12}
              clearcoat={1.0}
              clearcoatRoughness={0.06}
              transmission={0.42}
              thickness={0.45}
              ior={1.77}
            />
          </mesh>
          {/* Rich Deep Burgundy Inner Faceted Core */}
          <mesh geometry={heartCoreGeo} scale={0.72}>
            <meshStandardMaterial
              color="#540B1B"
              emissive="#8B1126"
              emissiveIntensity={0.35}
              roughness={0.25}
              metalness={0.2}
            />
          </mesh>
          {/* Brushed Gold Museum Setting Accent at Crown */}
          <mesh position={[-0.025, 0.12, 0]} rotation={[0, 0, 0.2]}>
            <cylinderGeometry args={[0.011, 0.014, 0.048, 8]} />
            <meshStandardMaterial color="#D6B779" metalness={0.82} roughness={0.24} />
          </mesh>
        </group>

        {/* Minimal 4 Tiny Floating Sparkles */}
        {[0, 1, 2, 3].map((idx) => (
          <mesh
            key={idx}
            ref={(el) => {
              glitterRefs.current[idx] = el;
            }}
            visible={false}
          >
            <octahedronGeometry args={[0.009, 0]} />
            <meshBasicMaterial color="#FFF3D6" />
          </mesh>
        ))}
      </group>
    </group>
  );
});

/**
 * Exhibition 2: "MY SECOND MOTHER" — A Mother's Care ❤️
 * Warm sunlit dining corner with Mother in traditional Indian attire & Son in casual wear.
 * Sequence: Mother sits -> Son walks in & sits -> Mother picks up serving bowl ->
 * serves food onto Son's plate -> Son smiles -> Mother gently pats Son's head -> both sit warmly.
 */
const SecondMotherExhibit = memo(function SecondMotherExhibit({ isActive, isSceneActive }) {
  const prefersReducedMotion = useReducedMotion();

  const motherHeadRef = useRef(null);
  const mArmLRef = useRef(null);
  const mArmRRef = useRef(null);
  const mLidLRef = useRef(null);
  const mLidRRef = useRef(null);

  const sonRef = useRef(null);
  const sonHeadRef = useRef(null);
  const sArmLRef = useRef(null);
  const sArmRRef = useRef(null);
  const sLegLRef = useRef(null);
  const sLegRRef = useRef(null);
  const sLidLRef = useRef(null);
  const sLidRRef = useRef(null);

  const bowlRef = useRef(null);
  const foodOnPlateRef = useRef(null);

  const seqTimeRef = useRef(0);

  useEffect(() => {
    if (!isActive) {
      seqTimeRef.current = 0;
    }
  }, [isActive]);

  useFrame(({ clock }, delta) => {
    if (!isSceneActive) return;
    const t = clock.getElapsedTime();
    const dt = Math.min(delta, 0.05);
    const smooth = prefersReducedMotion ? 1 : 1 - Math.exp(-6 * dt);

    // Subtle blinking for both characters
    const blinkM = !prefersReducedMotion && t % 4.1 > 3.96 ? 1.0 : 0.08;
    const blinkS = !prefersReducedMotion && (t + 1.5) % 4.4 > 4.26 ? 1.0 : 0.08;
    if (mLidLRef.current) mLidLRef.current.scale.y = blinkM;
    if (mLidRRef.current) mLidRRef.current.scale.y = blinkM;
    if (sLidLRef.current) sLidLRef.current.scale.y = blinkS;
    if (sLidRRef.current) sLidRRef.current.scale.y = blinkS;

    if (!isActive) {
      // Initial state: Mother seated calmly, Son standing to the right, bowl on table
      if (motherHeadRef.current) {
        motherHeadRef.current.rotation.set(0, 0.25, 0);
      }
      if (mArmLRef.current) mArmLRef.current.rotation.set(-0.35, 0, 0.15);
      if (mArmRRef.current) mArmRRef.current.rotation.set(-0.35, 0, -0.15);
      if (sonRef.current) {
        sonRef.current.position.set(0.56, 0, 0.02);
        sonRef.current.rotation.y = -0.55;
      }
      if (sonHeadRef.current) sonHeadRef.current.rotation.set(0, -0.15, 0);
      if (sLegLRef.current) sLegLRef.current.rotation.x = 0;
      if (sLegRRef.current) sLegRRef.current.rotation.x = 0;
      if (sArmLRef.current) sArmLRef.current.rotation.set(0.05, 0, 0.1);
      if (sArmRRef.current) sArmRRef.current.rotation.set(0.05, 0, -0.1);
      if (bowlRef.current) {
        bowlRef.current.position.set(-0.1, 0.31, 0.06);
        bowlRef.current.rotation.set(0, 0, 0);
      }
      if (foodOnPlateRef.current) foodOnPlateRef.current.scale.setScalar(0.001);
      return;
    }

    if (prefersReducedMotion) {
      if (sonRef.current) {
        sonRef.current.position.set(0.3, -0.02, -0.02);
        sonRef.current.rotation.y = -0.35;
      }
      if (sLegLRef.current) sLegLRef.current.rotation.x = -1.35;
      if (sLegRRef.current) sLegRRef.current.rotation.x = -1.35;
      if (foodOnPlateRef.current) foodOnPlateRef.current.scale.setScalar(1);
      return;
    }

    seqTimeRef.current += dt;
    const st = seqTimeRef.current;

    // Step 1-2 (0..1.4s): Son walks gently toward chair beside Mother
    if (st < 1.4) {
      const p = easeInOutCubic(st / 1.4);
      if (sonRef.current) {
        sonRef.current.position.set(
          THREE.MathUtils.lerp(0.56, 0.31, p),
          0,
          THREE.MathUtils.lerp(0.02, -0.02, p)
        );
        sonRef.current.rotation.y = THREE.MathUtils.lerp(-0.55, -0.38, p);
      }
      const stride = Math.sin(st * 9) * 0.35 * (1 - p);
      if (sLegLRef.current) sLegLRef.current.rotation.x = stride;
      if (sLegRRef.current) sLegRRef.current.rotation.x = -stride;
      if (foodOnPlateRef.current) foodOnPlateRef.current.scale.setScalar(0.001);
    }
    // Step 3 (1.4..2.2s): Son sits naturally onto his chair
    else if (st < 2.2) {
      const p = easeInOutCubic((st - 1.4) / 0.8);
      if (sonRef.current) {
        sonRef.current.position.set(0.3, THREE.MathUtils.lerp(0, -0.03, p), -0.02);
        sonRef.current.rotation.y = -0.38;
      }
      if (sLegLRef.current) sLegLRef.current.rotation.x = -1.35 * p;
      if (sLegRRef.current) sLegRRef.current.rotation.x = -1.35 * p;
      if (sArmLRef.current) sArmLRef.current.rotation.set(-0.35 * p, 0, 0.1);
      if (sArmRRef.current) sArmRRef.current.rotation.set(-0.35 * p, 0, -0.1);
    }
    // Step 4-5-6 (2.2..4.4s): Mother picks up serving bowl, serves food onto Son's plate, sets bowl down
    else if (st < 4.4) {
      const p = (st - 2.2) / 2.2;
      if (sLegLRef.current) sLegLRef.current.rotation.x = -1.35;
      if (sLegRRef.current) sLegRRef.current.rotation.x = -1.35;

      // Lift -> Move over plate & pour -> Return bowl
      const arc = Math.sin(p * Math.PI);
      if (bowlRef.current) {
        bowlRef.current.position.set(
          THREE.MathUtils.lerp(-0.1, 0.12, arc),
          0.31 + arc * 0.13,
          0.06
        );
        bowlRef.current.rotation.z = p > 0.35 && p < 0.7 ? -0.42 * Math.sin(((p - 0.35) / 0.35) * Math.PI) : 0;
      }
      if (mArmRRef.current) {
        mArmRRef.current.rotation.set(-0.55 - arc * 0.45, 0, -0.15 - arc * 0.25);
      }
      if (motherHeadRef.current) {
        motherHeadRef.current.rotation.set(0.08 * arc, 0.32, 0);
      }
      if (foodOnPlateRef.current) {
        const fp = THREE.MathUtils.clamp((p - 0.4) / 0.3, 0.001, 1);
        foodOnPlateRef.current.scale.setScalar(fp);
      }
      if (sonHeadRef.current && p > 0.65) {
        sonHeadRef.current.rotation.x = Math.sin(((p - 0.65) / 0.35) * Math.PI) * 0.12;
      }
    }
    // Step 7-8 (4.4..6.0s): Mother places hand on Son's head & affectionately pats it; Son smiles at her
    else if (st < 6.0) {
      const p = (st - 4.4) / 1.6;
      const reach = p < 0.25 ? easeInOutCubic(p / 0.25) : p > 0.75 ? 1 - easeInOutCubic((p - 0.75) / 0.25) : 1;
      const pat = p >= 0.25 && p <= 0.75 ? Math.sin((p - 0.25) * Math.PI * 4) * 0.08 : 0;

      if (bowlRef.current) {
        bowlRef.current.position.set(-0.1, 0.31, 0.06);
        bowlRef.current.rotation.set(0, 0, 0);
      }
      if (foodOnPlateRef.current) foodOnPlateRef.current.scale.setScalar(1);

      if (mArmRRef.current) {
        mArmRRef.current.rotation.set(
          THREE.MathUtils.lerp(-0.35, -1.32, reach) + pat,
          0,
          THREE.MathUtils.lerp(-0.15, -0.58, reach)
        );
      }
      if (motherHeadRef.current) {
        motherHeadRef.current.rotation.y = THREE.MathUtils.lerp(0.25, 0.42, reach);
      }
      if (sonHeadRef.current) {
        sonHeadRef.current.rotation.y = THREE.MathUtils.lerp(-0.15, -0.45, reach);
        sonHeadRef.current.rotation.x = -0.06 * reach;
      }
    }
    // Step 9 (6.0s+): Both remain naturally seated together with calm idle breathing
    else {
      const breathe = Math.sin(t * 1.6) * 0.015;
      if (mArmRRef.current) {
        mArmRRef.current.rotation.x = THREE.MathUtils.lerp(mArmRRef.current.rotation.x, -0.35, smooth);
        mArmRRef.current.rotation.z = THREE.MathUtils.lerp(mArmRRef.current.rotation.z, -0.15, smooth);
      }
      if (motherHeadRef.current) {
        motherHeadRef.current.rotation.y = THREE.MathUtils.lerp(motherHeadRef.current.rotation.y, 0.28 + breathe, smooth);
      }
      if (sonHeadRef.current) {
        sonHeadRef.current.rotation.y = THREE.MathUtils.lerp(sonHeadRef.current.rotation.y, -0.25 - breathe, smooth);
        sonHeadRef.current.rotation.x = THREE.MathUtils.lerp(sonHeadRef.current.rotation.x, 0, smooth);
      }
    }
  });

  return (
    <group position={[0, 0.1, 0]}>
      {/* Sunlit Window Backdrop */}
      <group position={[0, 0.56, -0.42]}>
        <RoundedBox args={[0.56, 0.5, 0.04]} radius={0.015}>
          <meshStandardMaterial color="#7C5234" roughness={0.7} />
        </RoundedBox>
        <mesh position={[0, 0, 0.018]}>
          <planeGeometry args={[0.46, 0.4]} />
          <meshStandardMaterial color="#FFF4D2" emissive="#FFE5A3" emissiveIntensity={0.65} />
        </mesh>
        <pointLight position={[0, 0, 0.35]} color="#FFE8B6" intensity={1.1} distance={2.8} />
      </group>

      {/* Elegant Wooden Dining Table */}
      <group position={[0, 0, 0.05]}>
        <RoundedBox args={[0.56, 0.036, 0.38]} radius={0.012} position={[0, 0.27, 0]}>
          <meshStandardMaterial color="#8F5C38" roughness={0.55} />
        </RoundedBox>
        {[
          [-0.22, 0.135, -0.14],
          [0.22, 0.135, -0.14],
          [-0.22, 0.135, 0.14],
          [0.22, 0.135, 0.14],
        ].map((pos, idx) => (
          <mesh key={idx} position={pos}>
            <cylinderGeometry args={[0.018, 0.015, 0.27, 8]} />
            <meshStandardMaterial color="#6C412A" roughness={0.68} />
          </mesh>
        ))}
      </group>

      {/* Ceramic Serving Bowl (Mother) & Ceramic Plate + Food (Son) */}
      <mesh ref={bowlRef} position={[-0.1, 0.31, 0.06]}>
        <cylinderGeometry args={[0.062, 0.042, 0.045, 14]} />
        <meshStandardMaterial color="#FFF8EC" roughness={0.35} />
      </mesh>
      <group position={[0.14, 0.295, 0.06]}>
        <mesh>
          <cylinderGeometry args={[0.072, 0.058, 0.014, 16]} />
          <meshStandardMaterial color="#FFF8EC" roughness={0.32} />
        </mesh>
        <mesh ref={foodOnPlateRef} position={[0, 0.018, 0]} scale={0.001}>
          <sphereGeometry args={[0.042, 10, 8, 0, Math.PI * 2, 0, Math.PI / 2]} />
          <meshStandardMaterial color="#F5D69B" roughness={0.75} />
        </mesh>
      </group>

      {/* Left Chair & Mother Character (Traditional Indian Saree/Kurta) */}
      <group position={[-0.36, 0, -0.02]}>
        <RoundedBox args={[0.2, 0.03, 0.2]} radius={0.008} position={[0, 0.18, 0]}>
          <meshStandardMaterial color="#7C5234" roughness={0.68} />
        </RoundedBox>
        <RoundedBox args={[0.03, 0.24, 0.2]} radius={0.008} position={[-0.085, 0.3, 0]}>
          <meshStandardMaterial color="#7C5234" roughness={0.68} />
        </RoundedBox>
        {[
          [-0.07, 0.09, -0.07],
          [0.07, 0.09, -0.07],
          [-0.07, 0.09, 0.07],
          [0.07, 0.09, 0.07],
        ].map((p, i) => (
          <mesh key={i} position={p}>
            <cylinderGeometry args={[0.012, 0.01, 0.18, 6]} />
            <meshStandardMaterial color="#5E3924" roughness={0.75} />
          </mesh>
        ))}

        {/* Mother Character Seated Naturally */}
        <group position={[0.03, 0.16, 0]} rotation={[0, 0.38, 0]} scale={0.58}>
          {/* Seated Lower Dress / Saree */}
          <RoundedBox args={[0.24, 0.16, 0.22]} radius={0.04} position={[0, 0.08, 0.05]}>
            <meshStandardMaterial color="#1F6A5B" roughness={0.75} />
          </RoundedBox>
          {/* Torso + Gold-Bordered Maroon Pallu Drape */}
          <RoundedBox args={[0.24, 0.34, 0.15]} radius={0.05} position={[0, 0.3, 0]}>
            <meshStandardMaterial color="#1F6A5B" roughness={0.72} />
          </RoundedBox>
          <mesh position={[-0.02, 0.31, 0.078]} rotation={[0, 0, -0.32]}>
            <boxGeometry args={[0.1, 0.34, 0.015]} />
            <meshStandardMaterial color="#7A2E3B" roughness={0.7} />
          </mesh>
          <mesh position={[-0.05, 0.31, 0.082]} rotation={[0, 0, -0.32]}>
            <boxGeometry args={[0.018, 0.34, 0.016]} />
            <meshStandardMaterial color="#D6B779" metalness={0.55} roughness={0.35} />
          </mesh>
          {/* Head + Hair Bun + Caring Smile */}
          <group ref={motherHeadRef} position={[0, 0.59, 0.01]}>
            <mesh>
              <sphereGeometry args={[0.125, 14, 12]} />
              <meshStandardMaterial color="#D9A782" roughness={0.68} />
            </mesh>
            <mesh position={[0, 0.035, -0.015]} scale={[1.04, 0.96, 1.04]}>
              <sphereGeometry args={[0.128, 12, 10, 0, Math.PI * 2, 0, Math.PI * 0.58]} />
              <meshStandardMaterial color="#1E1816" roughness={0.82} />
            </mesh>
            <mesh position={[0, -0.02, -0.125]}>
              <sphereGeometry args={[0.058, 10, 8]} />
              <meshStandardMaterial color="#1E1816" roughness={0.82} />
            </mesh>
            {[-0.04, 0.04].map((ex, idx) => (
              <group key={idx} position={[ex, 0.012, 0.112]}>
                <mesh>
                  <sphereGeometry args={[0.014, 8, 8]} />
                  <meshBasicMaterial color="#181210" />
                </mesh>
                <mesh ref={idx === 0 ? mLidLRef : mLidRRef} position={[0, 0.002, 0.004]} scale={[1, 0.08, 1]}>
                  <sphereGeometry args={[0.015, 8, 8]} />
                  <meshStandardMaterial color="#D9A782" roughness={0.68} />
                </mesh>
              </group>
            ))}
            <mesh position={[0, -0.038, 0.115]} rotation={[0.1, 0, Math.PI]}>
              <torusGeometry args={[0.024, 0.0045, 6, 12, Math.PI]} />
              <meshStandardMaterial color="#7A463B" roughness={0.6} />
            </mesh>
          </group>
          {/* Left & Right Arms */}
          <group ref={mArmLRef} position={[-0.16, 0.42, 0]}>
            <mesh position={[0, -0.12, 0]}>
              <capsuleGeometry args={[0.042, 0.19, 4, 8]} />
              <meshStandardMaterial color="#1F6A5B" roughness={0.72} />
            </mesh>
            <mesh position={[0, -0.26, 0.03]}>
              <capsuleGeometry args={[0.034, 0.14, 4, 8]} />
              <meshStandardMaterial color="#D9A782" roughness={0.68} />
            </mesh>
          </group>
          <group ref={mArmRRef} position={[0.16, 0.42, 0]}>
            <mesh position={[0, -0.12, 0]}>
              <capsuleGeometry args={[0.042, 0.19, 4, 8]} />
              <meshStandardMaterial color="#1F6A5B" roughness={0.72} />
            </mesh>
            <mesh position={[0, -0.26, 0.03]}>
              <capsuleGeometry args={[0.034, 0.14, 4, 8]} />
              <meshStandardMaterial color="#D9A782" roughness={0.68} />
            </mesh>
          </group>
        </group>
      </group>

      {/* Right Chair */}
      <group position={[0.36, 0, -0.02]}>
        <RoundedBox args={[0.2, 0.03, 0.2]} radius={0.008} position={[0, 0.18, 0]}>
          <meshStandardMaterial color="#7C5234" roughness={0.68} />
        </RoundedBox>
        <RoundedBox args={[0.03, 0.24, 0.2]} radius={0.008} position={[0.085, 0.3, 0]}>
          <meshStandardMaterial color="#7C5234" roughness={0.68} />
        </RoundedBox>
        {[
          [-0.07, 0.09, -0.07],
          [0.07, 0.09, -0.07],
          [-0.07, 0.09, 0.07],
          [0.07, 0.09, 0.07],
        ].map((p, i) => (
          <mesh key={i} position={p}>
            <cylinderGeometry args={[0.012, 0.01, 0.18, 6]} />
            <meshStandardMaterial color="#5E3924" roughness={0.75} />
          </mesh>
        ))}
      </group>

      {/* Son Character (Walks in & Sits Beside Mother) */}
      <group ref={sonRef} position={[0.56, 0, 0.02]} rotation={[0, -0.55, 0]} scale={0.56}>
        {/* Articulated Legs */}
        <group ref={sLegLRef} position={[-0.075, 0.36, 0]}>
          <mesh position={[0, -0.17, 0]}>
            <capsuleGeometry args={[0.052, 0.26, 4, 8]} />
            <meshStandardMaterial color="#262C3A" roughness={0.78} />
          </mesh>
        </group>
        <group ref={sLegRRef} position={[0.075, 0.36, 0]}>
          <mesh position={[0, -0.17, 0]}>
            <capsuleGeometry args={[0.052, 0.26, 4, 8]} />
            <meshStandardMaterial color="#262C3A" roughness={0.78} />
          </mesh>
        </group>
        {/* Casual Shirt Torso */}
        <RoundedBox args={[0.25, 0.34, 0.15]} radius={0.05} position={[0, 0.54, 0]}>
          <meshStandardMaterial color="#4A7499" roughness={0.72} />
        </RoundedBox>
        {/* Head + Happy Smile */}
        <group ref={sonHeadRef} position={[0, 0.83, 0.01]}>
          <mesh>
            <sphereGeometry args={[0.12, 14, 12]} />
            <meshStandardMaterial color="#D9A782" roughness={0.68} />
          </mesh>
          <mesh position={[0, 0.035, -0.015]} scale={[1.04, 0.96, 1.04]}>
            <sphereGeometry args={[0.123, 12, 10, 0, Math.PI * 2, 0, Math.PI * 0.56]} />
            <meshStandardMaterial color="#241D1A" roughness={0.82} />
          </mesh>
          {[-0.04, 0.04].map((ex, idx) => (
            <group key={idx} position={[ex, 0.012, 0.108]}>
              <mesh>
                <sphereGeometry args={[0.014, 8, 8]} />
                <meshBasicMaterial color="#181210" />
              </mesh>
              <mesh ref={idx === 0 ? sLidLRef : sLidRRef} position={[0, 0.002, 0.004]} scale={[1, 0.08, 1]}>
                <sphereGeometry args={[0.015, 8, 8]} />
                <meshStandardMaterial color="#D9A782" roughness={0.68} />
              </mesh>
            </group>
          ))}
          <mesh position={[0, -0.036, 0.111]} rotation={[0.1, 0, Math.PI]}>
            <torusGeometry args={[0.022, 0.0045, 6, 12, Math.PI]} />
            <meshStandardMaterial color="#7A463B" roughness={0.6} />
          </mesh>
        </group>
        {/* Arms */}
        <group ref={sArmLRef} position={[-0.16, 0.66, 0]}>
          <mesh position={[0, -0.11, 0]}>
            <capsuleGeometry args={[0.04, 0.18, 4, 8]} />
            <meshStandardMaterial color="#4A7499" roughness={0.72} />
          </mesh>
          <mesh position={[0, -0.24, 0.02]}>
            <capsuleGeometry args={[0.032, 0.13, 4, 8]} />
            <meshStandardMaterial color="#D9A782" roughness={0.68} />
          </mesh>
        </group>
        <group ref={sArmRRef} position={[0.16, 0.66, 0]}>
          <mesh position={[0, -0.11, 0]}>
            <capsuleGeometry args={[0.04, 0.18, 4, 8]} />
            <meshStandardMaterial color="#4A7499" roughness={0.72} />
          </mesh>
          <mesh position={[0, -0.24, 0.02]}>
            <capsuleGeometry args={[0.032, 0.13, 4, 8]} />
            <meshStandardMaterial color="#D9A782" roughness={0.68} />
          </mesh>
        </group>
      </group>
    </group>
  );
});

/**
 * Exhibition 3: "A GOOD SISTER" — A Sister's Little Surprise 🎁
 * Stylized Sister (casual traditional outfit) & Brother (casual outfit) in a warm gift corner.
 * Sequence: Sister holds wrapped gift -> Brother walks toward her -> Sister extends gift ->
 * Brother receives with both hands -> surprised happy look -> opens ribbon & hinged lid ->
 * glowing 3D golden star rises from inside box & floats between them -> Brother smiles ->
 * cute natural high-five!
 */
const GoodSisterExhibit = memo(function GoodSisterExhibit({ isActive, isSceneActive }) {
  const prefersReducedMotion = useReducedMotion();

  const sisHeadRef = useRef(null);
  const sisArmLRef = useRef(null);
  const sisArmRRef = useRef(null);
  const sisLidLRef = useRef(null);
  const sisLidRRef = useRef(null);

  const broRef = useRef(null);
  const broHeadRef = useRef(null);
  const broArmLRef = useRef(null);
  const broArmRRef = useRef(null);
  const broLegLRef = useRef(null);
  const broLegRRef = useRef(null);
  const broLidLRef = useRef(null);
  const broLidRRef = useRef(null);

  const giftBoxRef = useRef(null);
  const giftLidRef = useRef(null);
  const starRef = useRef(null);
  const starLightRef = useRef(null);
  const sparkleRefs = useRef([]);

  const seqTimeRef = useRef(0);

  // Custom 5-point extruded golden star geometry
  const starGeo = useMemo(() => {
    const shape = new THREE.Shape();
    const outer = 0.068;
    const inner = 0.03;
    for (let i = 0; i < 10; i += 1) {
      const r = i % 2 === 0 ? outer : inner;
      const a = (i * Math.PI) / 5 - Math.PI / 2;
      const x = Math.cos(a) * r;
      const y = -Math.sin(a) * r;
      if (i === 0) shape.moveTo(x, y);
      else shape.lineTo(x, y);
    }
    shape.closePath();
    const geo = new THREE.ExtrudeGeometry(shape, {
      depth: 0.02,
      bevelEnabled: true,
      bevelThickness: 0.008,
      bevelSize: 0.006,
      bevelSegments: 2,
    });
    geo.center();
    return geo;
  }, []);

  useEffect(() => {
    return () => {
      starGeo.dispose();
    };
  }, [starGeo]);

  useEffect(() => {
    if (!isActive) {
      seqTimeRef.current = 0;
    }
  }, [isActive]);

  useFrame(({ clock }, delta) => {
    if (!isSceneActive) return;
    const t = clock.getElapsedTime();
    const dt = Math.min(delta, 0.05);
    const smooth = prefersReducedMotion ? 1 : 1 - Math.exp(-6 * dt);

    // Subtle blinking
    const blinkS = !prefersReducedMotion && t % 4.0 > 3.86 ? 1.0 : 0.08;
    const blinkB = !prefersReducedMotion && (t + 1.8) % 4.3 > 4.16 ? 1.0 : 0.08;
    if (sisLidLRef.current) sisLidLRef.current.scale.y = blinkS;
    if (sisLidRRef.current) sisLidRRef.current.scale.y = blinkS;
    if (broLidLRef.current) broLidLRef.current.scale.y = blinkB;
    if (broLidRRef.current) broLidRRef.current.scale.y = blinkB;

    if (!isActive) {
      if (sisHeadRef.current) sisHeadRef.current.rotation.set(0, 0.2, 0);
      if (sisArmLRef.current) sisArmLRef.current.rotation.set(-0.82, 0, 0.08);
      if (sisArmRRef.current) sisArmRRef.current.rotation.set(-0.82, 0, -0.08);

      if (broRef.current) {
        broRef.current.position.set(0.48, 0, 0.04);
        broRef.current.rotation.y = -0.32;
      }
      if (broHeadRef.current) broHeadRef.current.rotation.set(0, -0.15, 0);
      if (broLegLRef.current) broLegLRef.current.rotation.x = 0;
      if (broLegRRef.current) broLegRRef.current.rotation.x = 0;
      if (broArmLRef.current) broArmLRef.current.rotation.set(0.05, 0, 0.1);
      if (broArmRRef.current) broArmRRef.current.rotation.set(0.05, 0, -0.1);

      if (giftBoxRef.current) {
        giftBoxRef.current.position.set(-0.21, 0.25, 0.18);
        giftBoxRef.current.rotation.set(0, 0.22, 0);
      }
      if (giftLidRef.current) giftLidRef.current.rotation.x = 0;
      if (starRef.current) starRef.current.visible = false;
      if (starLightRef.current) starLightRef.current.intensity = 0;
      sparkleRefs.current.forEach((sp) => {
        if (sp) sp.visible = false;
      });
      return;
    }

    if (prefersReducedMotion) {
      if (broRef.current) broRef.current.position.set(0.22, 0, 0.04);
      if (giftBoxRef.current) {
        giftBoxRef.current.position.set(0.19, 0.25, 0.18);
        giftBoxRef.current.rotation.set(0, -0.25, 0);
      }
      if (giftLidRef.current) giftLidRef.current.rotation.x = -2.15;
      if (starRef.current) {
        starRef.current.visible = true;
        starRef.current.position.set(0, 0.56, 0.18);
      }
      if (starLightRef.current) starLightRef.current.intensity = 1.2;
      return;
    }

    seqTimeRef.current += dt;
    const st = seqTimeRef.current;

    // Steps 1-2 (0..1.4s): Brother walks slowly toward Sister
    if (st < 1.4) {
      const p = easeInOutCubic(st / 1.4);
      if (broRef.current) {
        broRef.current.position.set(THREE.MathUtils.lerp(0.48, 0.22, p), 0, 0.04);
        broRef.current.rotation.y = THREE.MathUtils.lerp(-0.32, -0.25, p);
      }
      const stride = Math.sin(st * 9) * 0.35 * (1 - p);
      if (broLegLRef.current) broLegLRef.current.rotation.x = stride;
      if (broLegRRef.current) broLegRRef.current.rotation.x = -stride;
      if (sisArmLRef.current) sisArmLRef.current.rotation.set(-0.82, 0, 0.08);
      if (sisArmRRef.current) sisArmRRef.current.rotation.set(-0.82, 0, -0.08);
      if (giftBoxRef.current) {
        giftBoxRef.current.position.set(-0.21, 0.25, 0.18);
        giftBoxRef.current.rotation.set(0, 0.22, 0);
      }
      if (giftLidRef.current) giftLidRef.current.rotation.x = 0;
      if (starRef.current) starRef.current.visible = false;
    }
    // Steps 3-4 (1.4..2.3s): Sister extends gift & Brother receives with both hands
    else if (st < 2.3) {
      const p = easeInOutCubic((st - 1.4) / 0.9);
      if (broLegLRef.current) broLegLRef.current.rotation.x = 0;
      if (broLegRRef.current) broLegRRef.current.rotation.x = 0;

      if (sisArmLRef.current) sisArmLRef.current.rotation.set(-0.82 - p * 0.16, 0, 0.08);
      if (sisArmRRef.current) sisArmRRef.current.rotation.set(-0.82 - p * 0.16, 0, -0.08);
      if (broArmLRef.current) broArmLRef.current.rotation.set(THREE.MathUtils.lerp(0.05, -0.82, p), 0, 0.1);
      if (broArmRRef.current) broArmRRef.current.rotation.set(THREE.MathUtils.lerp(0.05, -0.82, p), 0, -0.1);

      if (giftBoxRef.current) {
        giftBoxRef.current.position.set(THREE.MathUtils.lerp(-0.21, 0.19, p), 0.25, 0.18);
        giftBoxRef.current.rotation.set(0, THREE.MathUtils.lerp(0.22, -0.25, p), 0);
      }
    }
    // Steps 5-6 (2.3..3.9s): Brother looks happily at box & opens ribbon/lid
    else if (st < 3.9) {
      const lookP = Math.min(1, (st - 2.3) / 0.6);
      const openP = easeInOutCubic(Math.max(0, (st - 2.9) / 1.0));

      if (sisArmLRef.current) sisArmLRef.current.rotation.set(THREE.MathUtils.lerp(-0.98, 0.05, lookP), 0, 0.12);
      if (sisArmRRef.current) sisArmRRef.current.rotation.set(THREE.MathUtils.lerp(-0.98, 0.05, lookP), 0, -0.12);
      if (broHeadRef.current) broHeadRef.current.rotation.set(0.2 * easeInOutCubic(lookP), -0.12, 0);

      if (giftBoxRef.current) {
        giftBoxRef.current.position.set(0.19, 0.25, 0.18);
        giftBoxRef.current.rotation.set(0, -0.25, 0);
      }
      if (giftLidRef.current) {
        giftLidRef.current.rotation.x = -2.15 * openP;
      }
      if (starRef.current) starRef.current.visible = false;
    }
    // Steps 7-8 (3.9..5.2s): Glowing golden star rises from inside box & floats between them
    else if (st < 5.2) {
      const p = easeInOutCubic((st - 3.9) / 1.3);
      if (giftLidRef.current) giftLidRef.current.rotation.x = -2.15;
      if (broHeadRef.current) broHeadRef.current.rotation.set(THREE.MathUtils.lerp(0.2, -0.04, p), -0.18, 0);

      if (starRef.current) {
        starRef.current.visible = true;
        starRef.current.position.set(
          THREE.MathUtils.lerp(0.19, 0.0, p),
          THREE.MathUtils.lerp(0.27, 0.56, p),
          THREE.MathUtils.lerp(0.18, 0.19, p)
        );
        starRef.current.scale.setScalar(THREE.MathUtils.lerp(0.35, 1.0, p));
        starRef.current.rotation.y += dt * 1.1;
      }
      if (starLightRef.current) starLightRef.current.intensity = p * 1.35;
    }
    // Steps 9-10 (5.2..6.7s): Brother looks at Sister smiling & they share a cute high-five!
    else if (st < 6.7) {
      const p = (st - 5.2) / 1.5;
      const hf = p < 0.45 ? easeInOutCubic(p / 0.45) : 1 - easeInOutCubic((p - 0.45) / 0.55);
      const boxShift = easeInOutCubic(Math.min(1, (st - 5.2) / 0.5));

      if (sisHeadRef.current) sisHeadRef.current.rotation.set(0, 0.35, 0);
      if (broHeadRef.current) broHeadRef.current.rotation.set(-0.04, -0.42, 0);

      // High-five with inner hands (Sister right arm, Brother left arm)
      if (sisArmRRef.current) {
        sisArmRRef.current.rotation.set(-1.55 * hf, 0, -0.35 * hf);
      }
      if (broArmLRef.current) {
        broArmLRef.current.rotation.set(THREE.MathUtils.lerp(-0.82, -1.55, hf), 0, 0.35 * hf);
      }
      if (broArmRRef.current) {
        broArmRRef.current.rotation.set(THREE.MathUtils.lerp(-0.82, -0.65, boxShift), 0, -0.1);
      }

      // Box shifts smoothly into Brother's right hand without snapping
      if (giftBoxRef.current) {
        giftBoxRef.current.position.set(
          THREE.MathUtils.lerp(0.19, 0.28, boxShift),
          THREE.MathUtils.lerp(0.25, 0.23, boxShift),
          THREE.MathUtils.lerp(0.18, 0.14, boxShift)
        );
        giftBoxRef.current.rotation.set(0, -0.25, 0);
      }

      if (starRef.current) {
        starRef.current.visible = true;
        starRef.current.position.set(0.0, 0.58 + Math.sin(t * 2) * 0.018, 0.19);
        starRef.current.rotation.y += dt * 0.9;
      }
      if (starLightRef.current) starLightRef.current.intensity = 1.35;
    }
    // Calm final idle: golden star floats & rotates gently between them
    else {
      if (sisArmRRef.current) sisArmRRef.current.rotation.x = THREE.MathUtils.lerp(sisArmRRef.current.rotation.x, 0.05, smooth);
      if (broArmLRef.current) broArmLRef.current.rotation.x = THREE.MathUtils.lerp(broArmLRef.current.rotation.x, 0.05, smooth);
      if (giftBoxRef.current) {
        giftBoxRef.current.position.set(0.28, 0.23, 0.14);
        giftBoxRef.current.rotation.set(0, -0.25, 0);
      }
      if (starRef.current) {
        starRef.current.visible = true;
        starRef.current.position.set(0.0, 0.58 + Math.sin(t * 1.8) * 0.02, 0.19);
        starRef.current.rotation.y += dt * 0.85;
      }
    }

    // Subtle sparkles around the floating golden star
    const showSparkles = st >= 4.2;
    sparkleRefs.current.forEach((sp, idx) => {
      if (!sp) return;
      sp.visible = showSparkles;
      if (showSparkles) {
        const angle = idx * ((Math.PI * 2) / 3) + t * 0.7;
        sp.position.set(
          Math.cos(angle) * 0.13,
          Math.sin(t * 2.2 + idx) * 0.04,
          Math.sin(angle) * 0.13
        );
        sp.scale.setScalar(Math.max(0.1, (Math.sin(t * 3.0 + idx) + 1) * 0.45));
      }
    });
  });

  return (
    <group position={[0, 0.1, 0]}>
      {/* Wooden Display Table in Background of Gift Corner */}
      <group position={[0, 0, -0.32]}>
        <RoundedBox args={[0.58, 0.036, 0.26]} radius={0.01} position={[0, 0.26, 0]}>
          <meshStandardMaterial color="#8F5C38" roughness={0.6} />
        </RoundedBox>
        {[
          [-0.22, 0.13, -0.09],
          [0.22, 0.13, -0.09],
          [-0.22, 0.13, 0.09],
          [0.22, 0.13, 0.09],
        ].map((pos, idx) => (
          <mesh key={idx} position={pos}>
            <cylinderGeometry args={[0.016, 0.014, 0.26, 8]} />
            <meshStandardMaterial color="#6C412A" roughness={0.7} />
          </mesh>
        ))}
        {/* Small Decorative Flowers on Table */}
        {[
          [-0.18, 0.3, 0, '#F4A6B8'],
          [0.18, 0.3, 0, '#F5C85C'],
        ].map(([fx, fy, fz, fc], idx) => (
          <group key={idx} position={[fx, fy, fz]}>
            <mesh position={[0, -0.015, 0]}>
              <cylinderGeometry args={[0.028, 0.022, 0.04, 10]} />
              <meshStandardMaterial color="#FFF8EC" roughness={0.5} />
            </mesh>
            <mesh position={[0, 0.02, 0]}>
              <sphereGeometry args={[0.032, 8, 8]} />
              <meshStandardMaterial color={fc} roughness={0.55} />
            </mesh>
          </group>
        ))}
      </group>

      {/* Sister Character (Casual Traditional Indian Outfit) */}
      <group position={[-0.24, 0, 0.04]} rotation={[0, 0.22, 0]} scale={0.56}>
        {[-0.07, 0.07].map((lx) => (
          <mesh key={lx} position={[lx, 0.19, 0]}>
            <capsuleGeometry args={[0.048, 0.26, 4, 8]} />
            <meshStandardMaterial color="#FFF8EC" roughness={0.78} />
          </mesh>
        ))}
        {/* Coral-Peach Kurta + Gold Border */}
        <RoundedBox args={[0.24, 0.38, 0.15]} radius={0.05} position={[0, 0.52, 0]}>
          <meshStandardMaterial color="#D97A73" roughness={0.7} />
        </RoundedBox>
        <mesh position={[0, 0.36, 0.078]}>
          <boxGeometry args={[0.22, 0.025, 0.008]} />
          <meshStandardMaterial color="#D6B779" metalness={0.55} roughness={0.35} />
        </mesh>
        {/* Head + Side Hair */}
        <group ref={sisHeadRef} position={[0, 0.83, 0.01]}>
          <mesh>
            <sphereGeometry args={[0.12, 14, 12]} />
            <meshStandardMaterial color="#D9A782" roughness={0.68} />
          </mesh>
          <mesh position={[0, 0.035, -0.015]} scale={[1.05, 0.96, 1.05]}>
            <sphereGeometry args={[0.124, 12, 10, 0, Math.PI * 2, 0, Math.PI * 0.58]} />
            <meshStandardMaterial color="#1E1816" roughness={0.82} />
          </mesh>
          <mesh position={[-0.08, -0.06, -0.08]}>
            <capsuleGeometry args={[0.035, 0.12, 4, 8]} />
            <meshStandardMaterial color="#1E1816" roughness={0.82} />
          </mesh>
          {[-0.04, 0.04].map((ex, idx) => (
            <group key={idx} position={[ex, 0.012, 0.108]}>
              <mesh>
                <sphereGeometry args={[0.014, 8, 8]} />
                <meshBasicMaterial color="#181210" />
              </mesh>
              <mesh ref={idx === 0 ? sisLidLRef : sisLidRRef} position={[0, 0.002, 0.004]} scale={[1, 0.08, 1]}>
                <sphereGeometry args={[0.015, 8, 8]} />
                <meshStandardMaterial color="#D9A782" roughness={0.68} />
              </mesh>
            </group>
          ))}
          <mesh position={[0, -0.036, 0.111]} rotation={[0.1, 0, Math.PI]}>
            <torusGeometry args={[0.022, 0.0045, 6, 12, Math.PI]} />
            <meshStandardMaterial color="#7A463B" roughness={0.6} />
          </mesh>
        </group>
        {/* Arms */}
        <group ref={sisArmLRef} position={[-0.16, 0.66, 0]}>
          <mesh position={[0, -0.11, 0]}>
            <capsuleGeometry args={[0.04, 0.18, 4, 8]} />
            <meshStandardMaterial color="#D97A73" roughness={0.7} />
          </mesh>
          <mesh position={[0, -0.24, 0.02]}>
            <capsuleGeometry args={[0.032, 0.13, 4, 8]} />
            <meshStandardMaterial color="#D9A782" roughness={0.68} />
          </mesh>
        </group>
        <group ref={sisArmRRef} position={[0.16, 0.66, 0]}>
          <mesh position={[0, -0.11, 0]}>
            <capsuleGeometry args={[0.04, 0.18, 4, 8]} />
            <meshStandardMaterial color="#D97A73" roughness={0.7} />
          </mesh>
          <mesh position={[0, -0.24, 0.02]}>
            <capsuleGeometry args={[0.032, 0.13, 4, 8]} />
            <meshStandardMaterial color="#D9A782" roughness={0.68} />
          </mesh>
        </group>
      </group>

      {/* Brother Character (Simple Casual Outfit) */}
      <group ref={broRef} position={[0.48, 0, 0.04]} rotation={[0, -0.32, 0]} scale={0.57}>
        <group ref={broLegLRef} position={[-0.075, 0.36, 0]}>
          <mesh position={[0, -0.17, 0]}>
            <capsuleGeometry args={[0.052, 0.26, 4, 8]} />
            <meshStandardMaterial color="#262C3A" roughness={0.78} />
          </mesh>
        </group>
        <group ref={broLegRRef} position={[0.075, 0.36, 0]}>
          <mesh position={[0, -0.17, 0]}>
            <capsuleGeometry args={[0.052, 0.26, 4, 8]} />
            <meshStandardMaterial color="#262C3A" roughness={0.78} />
          </mesh>
        </group>
        <RoundedBox args={[0.25, 0.35, 0.15]} radius={0.05} position={[0, 0.54, 0]}>
          <meshStandardMaterial color="#4A7A6B" roughness={0.72} />
        </RoundedBox>
        <group ref={broHeadRef} position={[0, 0.83, 0.01]}>
          <mesh>
            <sphereGeometry args={[0.12, 14, 12]} />
            <meshStandardMaterial color="#D9A782" roughness={0.68} />
          </mesh>
          <mesh position={[0, 0.035, -0.015]} scale={[1.04, 0.96, 1.04]}>
            <sphereGeometry args={[0.123, 12, 10, 0, Math.PI * 2, 0, Math.PI * 0.56]} />
            <meshStandardMaterial color="#241D1A" roughness={0.82} />
          </mesh>
          {[-0.04, 0.04].map((ex, idx) => (
            <group key={idx} position={[ex, 0.012, 0.108]}>
              <mesh>
                <sphereGeometry args={[0.014, 8, 8]} />
                <meshBasicMaterial color="#181210" />
              </mesh>
              <mesh ref={idx === 0 ? broLidLRef : broLidRRef} position={[0, 0.002, 0.004]} scale={[1, 0.08, 1]}>
                <sphereGeometry args={[0.015, 8, 8]} />
                <meshStandardMaterial color="#D9A782" roughness={0.68} />
              </mesh>
            </group>
          ))}
          <mesh position={[0, -0.036, 0.111]} rotation={[0.1, 0, Math.PI]}>
            <torusGeometry args={[0.022, 0.0045, 6, 12, Math.PI]} />
            <meshStandardMaterial color="#7A463B" roughness={0.6} />
          </mesh>
        </group>
        <group ref={broArmLRef} position={[-0.16, 0.66, 0]}>
          <mesh position={[0, -0.11, 0]}>
            <capsuleGeometry args={[0.04, 0.18, 4, 8]} />
            <meshStandardMaterial color="#4A7A6B" roughness={0.72} />
          </mesh>
          <mesh position={[0, -0.24, 0.02]}>
            <capsuleGeometry args={[0.032, 0.13, 4, 8]} />
            <meshStandardMaterial color="#D9A782" roughness={0.68} />
          </mesh>
        </group>
        <group ref={broArmRRef} position={[0.16, 0.66, 0]}>
          <mesh position={[0, -0.11, 0]}>
            <capsuleGeometry args={[0.04, 0.18, 4, 8]} />
            <meshStandardMaterial color="#4A7A6B" roughness={0.72} />
          </mesh>
          <mesh position={[0, -0.24, 0.02]}>
            <capsuleGeometry args={[0.032, 0.13, 4, 8]} />
            <meshStandardMaterial color="#D9A782" roughness={0.68} />
          </mesh>
        </group>
      </group>

      {/* Wrapped 3D Gift Box with Attached Ribbon & Hinged Lid */}
      <group ref={giftBoxRef} position={[-0.21, 0.25, 0.18]} rotation={[0, 0.22, 0]}>
        <RoundedBox args={[0.14, 0.09, 0.14]} radius={0.008}>
          <meshStandardMaterial color="#1F6A5B" roughness={0.45} />
        </RoundedBox>
        <mesh>
          <boxGeometry args={[0.144, 0.092, 0.024]} />
          <meshStandardMaterial color="#D6B779" metalness={0.65} roughness={0.3} />
        </mesh>
        <mesh>
          <boxGeometry args={[0.024, 0.092, 0.144]} />
          <meshStandardMaterial color="#D6B779" metalness={0.65} roughness={0.3} />
        </mesh>
        {/* Hinged Lid + Attached Bow */}
        <group ref={giftLidRef} position={[0, 0.052, -0.072]}>
          <RoundedBox args={[0.15, 0.026, 0.15]} radius={0.006} position={[0, 0, 0.072]}>
            <meshStandardMaterial color="#247867" roughness={0.42} />
          </RoundedBox>
          <mesh position={[0, 0.018, 0.072]}>
            <torusGeometry args={[0.022, 0.006, 6, 14]} />
            <meshStandardMaterial color="#D6B779" metalness={0.7} roughness={0.28} />
          </mesh>
        </group>
      </group>

      {/* Glowing 3D Golden Star Rising From Inside Box */}
      <group ref={starRef} position={[0.12, 0.35, 0.19]} visible={false}>
        <mesh geometry={starGeo}>
          <meshStandardMaterial
            color="#F5C85C"
            emissive="#E7A93B"
            emissiveIntensity={0.85}
            metalness={0.45}
            roughness={0.22}
          />
        </mesh>
        <pointLight ref={starLightRef} color="#FFE29A" intensity={0} distance={2.5} />
        {[0, 1, 2].map((idx) => (
          <mesh
            key={idx}
            ref={(el) => {
              sparkleRefs.current[idx] = el;
            }}
            visible={false}
          >
            <octahedronGeometry args={[0.01, 0]} />
            <meshBasicMaterial color="#FFF5D6" />
          </mesh>
        ))}
      </group>
    </group>
  );
});

/**
 * Exhibition 4: "OUR LITTLE CHILD" 🧸
 * Soft plush 3D teddy bear sitting on a circular play mat with stretched legs,
 * stacking colourful wooden building blocks into a tower, watching it tumble naturally,
 * reacting with surprise, rebuilding, plus a cute butterfly landing on its nose!
 */
const OurLittleChildExhibit = memo(function OurLittleChildExhibit({ isActive, isSceneActive }) {
  const prefersReducedMotion = useReducedMotion();

  const bodyRef = useRef(null);
  const headRef = useRef(null);
  const armLRef = useRef(null);
  const armRRef = useRef(null);
  const eyeLRef = useRef(null);
  const eyeRRef = useRef(null);
  const lidLRef = useRef(null);
  const lidRRef = useRef(null);

  const block1Ref = useRef(null);
  const block2Ref = useRef(null);
  const block3Ref = useRef(null);
  const butterflyRef = useRef(null);

  const loopTimeRef = useRef(0);

  useEffect(() => {
    if (!isActive) {
      loopTimeRef.current = 0;
    }
  }, [isActive]);

  useFrame(({ clock }, delta) => {
    if (!isSceneActive) return;
    const t = clock.getElapsedTime();
    const dt = Math.min(delta, 0.05);
    const smooth = prefersReducedMotion ? 1 : 1 - Math.exp(-7 * dt);

    // Subtle natural blinking
    const blinkScale = !prefersReducedMotion && t % 3.8 > 3.66 ? 1.0 : 0.08;
    if (lidLRef.current) lidLRef.current.scale.y = blinkScale;
    if (lidRRef.current) lidRRef.current.scale.y = blinkScale;

    if (!isActive || prefersReducedMotion) {
      if (bodyRef.current) bodyRef.current.position.y = 0.04;
      if (headRef.current) headRef.current.rotation.set(0.08, 0, 0);
      if (armLRef.current) armLRef.current.rotation.set(-0.35, 0, 0.25);
      if (armRRef.current) armRRef.current.rotation.set(-0.35, 0, -0.25);
      if (eyeLRef.current) eyeLRef.current.position.x = -0.044;
      if (eyeRRef.current) eyeRRef.current.position.x = 0.044;
      if (block1Ref.current) {
        block1Ref.current.position.set(-0.2, 0.062, 0.16);
        block1Ref.current.rotation.set(0, 0.2, 0);
      }
      if (block2Ref.current) {
        block2Ref.current.position.set(0.2, 0.062, 0.16);
        block2Ref.current.rotation.set(0, -0.25, 0);
      }
      if (block3Ref.current) {
        block3Ref.current.position.set(-0.14, 0.062, 0.28);
        block3Ref.current.rotation.set(0, 0.35, 0);
      }
      if (butterflyRef.current) butterflyRef.current.visible = false;
      return;
    }

    loopTimeRef.current = (loopTimeRef.current + dt) % 13.5;
    const lt = loopTimeRef.current;

    // Gentle breathing
    if (bodyRef.current) {
      bodyRef.current.position.y = 0.04 + Math.sin(t * 2.2) * 0.006;
    }

    // Default eye alignment (crosses inward during nose-butterfly moment)
    let targetEyeOffset = 0;

    // 0.0s - 1.8s: Teddy picks up Block 1 (coral-red) with right paw & places on blue base block
    if (lt < 1.8) {
      const p = easeInOutCubic(lt / 1.8);
      if (headRef.current) headRef.current.rotation.set(0.25, THREE.MathUtils.lerp(0.22, 0, p), 0);
      if (armRRef.current) {
        armRRef.current.rotation.set(-0.85 - Math.sin(p * Math.PI) * 0.35, 0, THREE.MathUtils.lerp(-0.35, 0.15, p));
      }
      if (armLRef.current) armLRef.current.rotation.set(-0.35, 0, 0.25);

      if (block1Ref.current) {
        block1Ref.current.position.set(
          THREE.MathUtils.lerp(-0.2, 0.0, p),
          0.062 + Math.sin(p * Math.PI) * 0.12 + p * 0.065,
          0.16
        );
        block1Ref.current.rotation.set(0, THREE.MathUtils.lerp(0.2, 0, p), 0);
      }
      if (block2Ref.current) {
        block2Ref.current.position.set(0.2, 0.062, 0.16);
        block2Ref.current.rotation.set(0, -0.25, 0);
      }
      if (block3Ref.current) {
        block3Ref.current.position.set(-0.14, 0.062, 0.28);
        block3Ref.current.rotation.set(0, 0.35, 0);
      }
      if (butterflyRef.current) butterflyRef.current.visible = false;
    }
    // 1.8s - 3.6s: Teddy picks up Block 2 (yellow) with left paw & stacks on Block 1
    else if (lt < 3.6) {
      const p = easeInOutCubic((lt - 1.8) / 1.8);
      if (headRef.current) headRef.current.rotation.set(0.2, THREE.MathUtils.lerp(-0.22, 0, p), 0);
      if (armLRef.current) {
        armLRef.current.rotation.set(-0.9 - Math.sin(p * Math.PI) * 0.35, 0, THREE.MathUtils.lerp(0.35, -0.15, p));
      }
      if (armRRef.current) armRRef.current.rotation.set(-0.35, 0, -0.25);

      if (block1Ref.current) block1Ref.current.position.set(0, 0.127, 0.16);
      if (block2Ref.current) {
        block2Ref.current.position.set(
          THREE.MathUtils.lerp(0.2, 0.0, p),
          0.062 + Math.sin(p * Math.PI) * 0.15 + p * 0.13,
          0.16
        );
        block2Ref.current.rotation.set(0, THREE.MathUtils.lerp(-0.25, 0, p), 0);
      }
    }
    // 3.6s - 5.2s: Teddy picks up Block 3 (green) & places on top of tower
    else if (lt < 5.2) {
      const p = easeInOutCubic((lt - 3.6) / 1.6);
      if (headRef.current) headRef.current.rotation.set(0.14, 0, 0.06 * Math.sin(p * Math.PI));
      if (armRRef.current) {
        armRRef.current.rotation.set(-1.05 - Math.sin(p * Math.PI) * 0.3, 0, THREE.MathUtils.lerp(-0.2, 0.12, p));
      }
      if (block2Ref.current) block2Ref.current.position.set(0, 0.192, 0.16);
      if (block3Ref.current) {
        block3Ref.current.position.set(
          THREE.MathUtils.lerp(-0.14, 0.0, p),
          0.062 + Math.sin(p * Math.PI) * 0.18 + p * 0.195,
          THREE.MathUtils.lerp(0.28, 0.16, p)
        );
        block3Ref.current.rotation.set(0, THREE.MathUtils.lerp(0.35, 0, p), 0);
      }
    }
    // 5.2s - 6.2s: Tower wobbles & falls down naturally onto the mat!
    else if (lt < 6.2) {
      const p = (lt - 5.2) / 1.0;
      const e = easeInOutCubic(p);
      if (armRRef.current) armRRef.current.rotation.set(-0.35, 0, -0.25);

      if (block1Ref.current) {
        block1Ref.current.position.set(
          THREE.MathUtils.lerp(0, -0.18, e),
          THREE.MathUtils.lerp(0.127, 0.062, e * e),
          0.16
        );
        block1Ref.current.rotation.set(0, 0.25 * e, 1.5 * e);
      }
      if (block2Ref.current) {
        block2Ref.current.position.set(
          THREE.MathUtils.lerp(0, 0.21, e),
          THREE.MathUtils.lerp(0.192, 0.062, e * e),
          THREE.MathUtils.lerp(0.16, 0.19, e)
        );
        block2Ref.current.rotation.set(0.4 * e, -0.3 * e, -1.55 * e);
      }
      if (block3Ref.current) {
        block3Ref.current.position.set(
          THREE.MathUtils.lerp(0, -0.13, e),
          THREE.MathUtils.lerp(0.257, 0.062, e * e),
          THREE.MathUtils.lerp(0.16, 0.29, e)
        );
        block3Ref.current.rotation.set(1.52 * e, 0.35 * e, 0.3 * e);
      }
      if (headRef.current) {
        headRef.current.rotation.set(THREE.MathUtils.lerp(0.14, -0.12, e), 0, 0);
      }
    }
    // 6.2s - 7.8s: Teddy gives cute surprised reaction & looks at fallen blocks
    else if (lt < 7.8) {
      const p = (lt - 6.2) / 1.6;
      const surprise = p < 0.45 ? Math.sin((p / 0.45) * Math.PI) : 0;
      if (armLRef.current) armLRef.current.rotation.set(-0.35 - surprise * 0.65, 0, 0.25 + surprise * 0.3);
      if (armRRef.current) armRRef.current.rotation.set(-0.35 - surprise * 0.65, 0, -0.25 - surprise * 0.3);
      if (headRef.current) headRef.current.rotation.set(p > 0.45 ? 0.26 : -0.12, Math.sin(p * Math.PI * 2) * 0.18, 0);
    }
    // 7.8s - 12.4s: Tiny butterfly approaches, lands on Teddy's nose (Teddy crosses eyes!), then flies away
    else if (lt < 12.4) {
      const bp = (lt - 7.8) / 4.6;
      if (butterflyRef.current) {
        butterflyRef.current.visible = true;
        if (bp < 0.32) {
          const ap = easeInOutCubic(bp / 0.32);
          butterflyRef.current.position.set(
            THREE.MathUtils.lerp(0.36, 0.0, ap),
            THREE.MathUtils.lerp(0.58, 0.36, ap) + Math.sin(ap * Math.PI) * 0.06,
            THREE.MathUtils.lerp(0.28, 0.02, ap)
          );
          butterflyRef.current.rotation.y = THREE.MathUtils.lerp(-0.9, 0, ap);
        } else if (bp < 0.72) {
          // Perched gently on Teddy's nose!
          butterflyRef.current.position.set(0, 0.365, 0.02);
          butterflyRef.current.rotation.y = Math.sin(t * 2.5) * 0.08;
          targetEyeOffset = 0.011; // Gently cross eyes inward toward nose
        } else {
          const fp = easeInOutCubic((bp - 0.72) / 0.28);
          butterflyRef.current.position.set(
            THREE.MathUtils.lerp(0.0, -0.4, fp),
            THREE.MathUtils.lerp(0.365, 0.64, fp),
            THREE.MathUtils.lerp(0.02, 0.28, fp)
          );
          butterflyRef.current.rotation.y = 0.9;
        }
      }
      if (headRef.current) {
        const happyBob = bp >= 0.32 && bp < 0.72 ? Math.sin(t * 4) * 0.04 : 0;
        headRef.current.rotation.set(0.05, happyBob, happyBob);
      }
    }
    // 12.4s - 13.5s: Teddy looks back at fallen blocks to rebuild
    else {
      const p = (lt - 12.4) / 1.1;
      if (butterflyRef.current) butterflyRef.current.visible = false;
      if (headRef.current) headRef.current.rotation.set(THREE.MathUtils.lerp(0.05, 0.25, p), 0, 0);
    }

    if (eyeLRef.current) {
      eyeLRef.current.position.x = THREE.MathUtils.lerp(eyeLRef.current.position.x, -0.044 + targetEyeOffset, smooth);
    }
    if (eyeRRef.current) {
      eyeRRef.current.position.x = THREE.MathUtils.lerp(eyeRRef.current.position.x, 0.044 - targetEyeOffset, smooth);
    }
  });

  return (
    <group position={[0, 0.1, 0]}>
      {/* Cozy Circular Woven Play Mat */}
      <mesh position={[0, 0.018, 0.06]}>
        <cylinderGeometry args={[0.52, 0.54, 0.036, 28]} />
        <meshStandardMaterial color="#FFF4DF" roughness={0.88} />
      </mesh>
      <mesh position={[0, 0.037, 0.06]} rotation={[Math.PI / 2, 0, 0]}>
        <torusGeometry args={[0.48, 0.016, 6, 36]} />
        <meshStandardMaterial color="#75B9A7" roughness={0.82} />
      </mesh>

      {/* Tiny Flowers Around Play Area */}
      {[
        [-0.44, 0.055, 0.2, '#F4A6B8'],
        [-0.36, 0.055, -0.22, '#F5C85C'],
        [0.44, 0.055, 0.22, '#EFA58F'],
        [0.38, 0.055, -0.2, '#F4A6B8'],
      ].map(([fx, fy, fz, fc], idx) => (
        <mesh key={idx} position={[fx, fy, fz]}>
          <sphereGeometry args={[0.038, 8, 8]} />
          <meshStandardMaterial color={fc} roughness={0.6} />
        </mesh>
      ))}

      {/* Soft Plush 3D Teddy Bear Sitting With Legs Stretched Forward */}
      <group ref={bodyRef} position={[0, 0.04, -0.12]}>
        {/* Plump Plush Torso */}
        <mesh position={[0, 0.14, 0]}>
          <sphereGeometry args={[0.145, 16, 14]} />
          <meshPhysicalMaterial color="#A96D43" roughness={0.94} sheen={0.65} sheenColor="#E8C39E" />
        </mesh>
        {/* Soft Cream Belly Patch */}
        <mesh position={[0, 0.13, 0.1]} scale={[0.92, 1.05, 0.7]}>
          <sphereGeometry args={[0.095, 14, 12]} />
          <meshPhysicalMaterial color="#F5E2C8" roughness={0.92} sheen={0.5} sheenColor="#FFF8EC" />
        </mesh>

        {/* Seated Legs Stretched Slightly Forward */}
        {[-0.095, 0.095].map((lx) => (
          <group key={lx} position={[lx, 0.055, 0.11]} rotation={[Math.PI / 2.2, lx < 0 ? 0.18 : -0.18, 0]}>
            <mesh>
              <capsuleGeometry args={[0.048, 0.11, 6, 10]} />
              <meshPhysicalMaterial color="#A96D43" roughness={0.94} sheen={0.6} sheenColor="#E8C39E" />
            </mesh>
            <mesh position={[0, 0.08, 0.01]}>
              <sphereGeometry args={[0.046, 10, 8]} />
              <meshPhysicalMaterial color="#F5E2C8" roughness={0.9} />
            </mesh>
          </group>
        ))}

        {/* Articulated Plush Arms */}
        <group ref={armLRef} position={[-0.14, 0.2, 0.02]}>
          <mesh position={[0, -0.075, 0.02]}>
            <capsuleGeometry args={[0.04, 0.11, 6, 10]} />
            <meshPhysicalMaterial color="#A96D43" roughness={0.94} sheen={0.6} sheenColor="#E8C39E" />
          </mesh>
        </group>
        <group ref={armRRef} position={[0.14, 0.2, 0.02]}>
          <mesh position={[0, -0.075, 0.02]}>
            <capsuleGeometry args={[0.04, 0.11, 6, 10]} />
            <meshPhysicalMaterial color="#A96D43" roughness={0.94} sheen={0.6} sheenColor="#E8C39E" />
          </mesh>
        </group>

        {/* Round Cute Plush Head, Rounded Ears, Shiny Eyes & Tiny Nose */}
        <group ref={headRef} position={[0, 0.34, 0.01]}>
          <mesh>
            <sphereGeometry args={[0.13, 16, 14]} />
            <meshPhysicalMaterial color="#A96D43" roughness={0.94} sheen={0.65} sheenColor="#E8C39E" />
          </mesh>
          {/* Soft Cream Muzzle */}
          <mesh position={[0, -0.028, 0.105]} scale={[1.15, 0.9, 0.85]}>
            <sphereGeometry args={[0.052, 12, 10]} />
            <meshPhysicalMaterial color="#F5E2C8" roughness={0.9} />
          </mesh>
          {/* Tiny Shiny Nose */}
          <mesh position={[0, -0.008, 0.148]} scale={[1.2, 0.9, 0.8]}>
            <sphereGeometry args={[0.016, 8, 8]} />
            <meshStandardMaterial color="#3B241A" roughness={0.3} />
          </mesh>
          {/* Cute Smile */}
          <mesh position={[0, -0.04, 0.142]} rotation={[0.15, 0, Math.PI]}>
            <torusGeometry args={[0.02, 0.004, 6, 10, Math.PI]} />
            <meshStandardMaterial color="#5E3924" roughness={0.6} />
          </mesh>
          {/* Soft Rounded Ears with Cream Inner */}
          {[-0.095, 0.095].map((ex) => (
            <group key={ex} position={[ex, 0.105, 0]}>
              <mesh>
                <sphereGeometry args={[0.045, 10, 10]} />
                <meshPhysicalMaterial color="#A96D43" roughness={0.94} sheen={0.6} sheenColor="#E8C39E" />
              </mesh>
              <mesh position={[0, 0, 0.025]}>
                <sphereGeometry args={[0.026, 8, 8]} />
                <meshStandardMaterial color="#F5E2C8" roughness={0.9} />
              </mesh>
            </group>
          ))}
          {/* Shiny Eyes + Blinking Lids */}
          <mesh ref={eyeLRef} position={[-0.044, 0.025, 0.112]}>
            <sphereGeometry args={[0.016, 10, 10]} />
            <meshStandardMaterial color="#181210" roughness={0.12} metalness={0.2} />
          </mesh>
          <mesh ref={eyeRRef} position={[0.044, 0.025, 0.112]}>
            <sphereGeometry args={[0.016, 10, 10]} />
            <meshStandardMaterial color="#181210" roughness={0.12} metalness={0.2} />
          </mesh>
          <mesh ref={lidLRef} position={[-0.044, 0.027, 0.114]} scale={[1, 0.08, 1]}>
            <sphereGeometry args={[0.017, 8, 8]} />
            <meshPhysicalMaterial color="#A96D43" roughness={0.94} />
          </mesh>
          <mesh ref={lidRRef} position={[0.044, 0.027, 0.114]} scale={[1, 0.08, 1]}>
            <sphereGeometry args={[0.017, 8, 8]} />
            <meshPhysicalMaterial color="#A96D43" roughness={0.94} />
          </mesh>
        </group>
      </group>

      {/* Colourful Wooden Building Blocks */}
      {/* Base Blue Block */}
      <RoundedBox args={[0.085, 0.065, 0.085]} radius={0.008} position={[0, 0.062, 0.16]}>
        <meshStandardMaterial color="#548CCB" roughness={0.55} />
      </RoundedBox>
      {/* Movable Coral-Red, Yellow & Meadow-Green Blocks */}
      <RoundedBox ref={block1Ref} args={[0.08, 0.065, 0.08]} radius={0.008} position={[-0.2, 0.062, 0.16]}>
        <meshStandardMaterial color="#E85D75" roughness={0.55} />
      </RoundedBox>
      <RoundedBox ref={block2Ref} args={[0.08, 0.065, 0.08]} radius={0.008} position={[0.2, 0.062, 0.16]}>
        <meshStandardMaterial color="#F5C85C" roughness={0.55} />
      </RoundedBox>
      <RoundedBox ref={block3Ref} args={[0.075, 0.065, 0.075]} radius={0.008} position={[-0.14, 0.062, 0.28]}>
        <meshStandardMaterial color="#679D53" roughness={0.55} />
      </RoundedBox>

      {/* Tiny Butterfly (Lands on Teddy's Nose) */}
      <group ref={butterflyRef} position={[0.36, 0.58, 0.28]} visible={false}>
        <mesh position={[-0.022, 0, 0]} rotation={[0.3, 0, 0.4]}>
          <planeGeometry args={[0.048, 0.036]} />
          <meshBasicMaterial color="#F5C85C" side={THREE.DoubleSide} />
        </mesh>
        <mesh position={[0.022, 0, 0]} rotation={[0.3, 0, -0.4]}>
          <planeGeometry args={[0.048, 0.036]} />
          <meshBasicMaterial color="#F5C85C" side={THREE.DoubleSide} />
        </mesh>
      </group>
    </group>
  );
});

/**
 * Five distinct 3D Museum Exhibitions for "THE MAGICAL FRIENDSHIP MUSEUM".
 * Inactive exhibitions pause their frame animations to save CPU/GPU on Intel Core i3.
 */
const SpecialDisplayObject = memo(function SpecialDisplayObject({ type, isActive, isSceneActive }) {
  const prefersReducedMotion = useReducedMotion();

  // Exhibition 2: Cozy cottage warm window lights
  const windowMat1Ref = useRef(null);
  const windowMat2Ref = useRef(null);
  const cottageLightRef = useRef(null);

  // Exhibition 5: Miniature lighthouse on green hill with rotating beacon
  const beaconGroupRef = useRef(null);
  const beaconGlowMatRef = useRef(null);
  const beaconLightRef = useRef(null);

  useFrame(({ clock }, delta) => {
    if (!isSceneActive) return;
    const t = clock.getElapsedTime();
    const dt = Math.min(delta, 0.05);
    const smooth = prefersReducedMotion ? 1 : 1 - Math.exp(-3.8 * dt);

    // 1. A BEAUTIFUL HEART: Handled by BeautifulHeartExhibit
    if (type === 'emeraldFlower') {
      return;
    }

    // 2. MY SECOND MOTHER: Handled by SecondMotherExhibit
    else if (type === 'protectiveLight') {
      return;
    }

    // 3. A GOOD SISTER: Handled by GoodSisterExhibit
    else if (type === 'connectedObjects') {
      return;
    }

    // 4. OUR LITTLE CHILD: Handled by OurLittleChildExhibit
    else if (type === 'plushTeddy') {
      return;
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
    /* Exhibition 1: A BEAUTIFUL HEART — Stylized character + rotating red glitter heart */
    case 'emeraldFlower':
      return <BeautifulHeartExhibit isActive={isActive} isSceneActive={isSceneActive} />;

    /* Exhibition 2: MY SECOND MOTHER — Warm Dining Corner ("A Mother's Care ❤️") */
    case 'protectiveLight':
      return <SecondMotherExhibit isActive={isActive} isSceneActive={isSceneActive} />;

    /* Exhibition 3: A GOOD SISTER — A Sister's Little Surprise 🎁 */
    case 'connectedObjects':
      return <GoodSisterExhibit isActive={isActive} isSceneActive={isSceneActive} />;

    /* Exhibition 4: OUR LITTLE CHILD — Plush Teddy Playing With Wooden Blocks 🧸 */
    case 'plushTeddy':
      return <OurLittleChildExhibit isActive={isActive} isSceneActive={isSceneActive} />;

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
