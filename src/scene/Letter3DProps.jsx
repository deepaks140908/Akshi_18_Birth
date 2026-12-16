import { memo, useMemo, useRef } from 'react';
import { useFrame } from '@react-three/fiber';
import { RoundedBox } from '@react-three/drei';
import * as THREE from 'three';
import { THEME } from '../config/theme';
import { useReducedMotion } from '../hooks/useReducedMotion';

/**
 * Floating 3D Roses, Butterflies, Fountain Pen, Heart Ornament,
 * Golden Star, Decorative Ribbons, and Tiny Gift Box surrounding the letter.
 */
const Letter3DProps = memo(function Letter3DProps({ isPhaseActive, isWriting }) {
  const penRef = useRef();
  const butterfly1Ref = useRef();
  const butterfly2Ref = useRef();
  const starRef = useRef();
  const heartRef = useRef();
  const giftRef = useRef();
  const prefersReducedMotion = useReducedMotion();

  const ribbonGeos = useMemo(() => {
    const c1 = new THREE.CatmullRomCurve3([
      new THREE.Vector3(-2.6, -0.3, -116.2),
      new THREE.Vector3(-2.1, 0.25, -115.8),
      new THREE.Vector3(-1.7, 0.75, -116.4),
    ]);
    const c2 = new THREE.CatmullRomCurve3([
      new THREE.Vector3(2.5, -0.2, -116.1),
      new THREE.Vector3(2.0, 0.35, -115.7),
      new THREE.Vector3(1.6, 0.85, -116.3),
    ]);
    return [
      new THREE.TubeGeometry(c1, 20, 0.018, 6, false),
      new THREE.TubeGeometry(c2, 20, 0.018, 6, false),
    ];
  }, []);

  useFrame(({ clock }) => {
    if (!isPhaseActive || prefersReducedMotion) return;
    const t = clock.getElapsedTime();

    if (penRef.current) {
      // Gentle writing motion when letter is open/reading
      penRef.current.position.x = 2.05 + (isWriting ? Math.sin(t * 2.8) * 0.14 : Math.sin(t * 0.8) * 0.05);
      penRef.current.position.y = 0.85 + Math.cos(t * 1.6) * 0.06;
      penRef.current.rotation.z = -0.52 + (isWriting ? Math.sin(t * 3.1) * 0.08 : 0);
    }

    if (butterfly1Ref.current) {
      butterfly1Ref.current.position.y = 1.45 + Math.sin(t * 1.8) * 0.12;
      butterfly1Ref.current.rotation.y = Math.sin(t * 4.5) * 0.25;
    }

    if (butterfly2Ref.current) {
      butterfly2Ref.current.position.y = 1.15 + Math.cos(t * 1.6) * 0.1;
      butterfly2Ref.current.rotation.y = Math.cos(t * 4.2) * 0.25;
    }

    if (starRef.current) {
      starRef.current.rotation.y = t * 0.5;
      starRef.current.position.y = 1.68 + Math.sin(t * 1.2) * 0.06;
    }

    if (heartRef.current) {
      heartRef.current.rotation.y = -t * 0.4;
      heartRef.current.position.y = 1.02 + Math.cos(t * 1.3) * 0.06;
    }

    if (giftRef.current) {
      giftRef.current.position.y = -0.34 + Math.sin(t * 1.1) * 0.035;
    }
  });

  return (
    <group>
      {/* Floating Champagne-Gold Fountain Pen */}
      <group ref={penRef} position={[2.05, 0.85, -114.6]} rotation={[0.25, -0.3, -0.52]}>
        <mesh castShadow>
          <cylinderGeometry args={[0.042, 0.035, 0.95, 12]} />
          <meshStandardMaterial color={THEME.colors.champagneGold} metalness={0.85} roughness={0.22} />
        </mesh>
        {/* Nib */}
        <mesh position={[0, -0.56, 0]}>
          <coneGeometry args={[0.034, 0.18, 10]} />
          <meshStandardMaterial color="#F3EDE2" metalness={0.9} roughness={0.18} />
        </mesh>
        {/* Emerald Ink Band */}
        <mesh position={[0, 0.2, 0]}>
          <cylinderGeometry args={[0.046, 0.046, 0.08, 12]} />
          <meshStandardMaterial color={THEME.colors.deepEmerald} roughness={0.3} />
        </mesh>
      </group>

      {/* 3D Roses & Leaves (Left & Right Depths) */}
      {[
        { pos: [-2.15, -0.45, -114.8], color: '#E85D75', scale: 1.0 },
        { pos: [-1.75, -0.52, -115.4], color: '#FAD2DC', scale: 0.85 },
        { pos: [2.25, -0.46, -115.2], color: '#E85D75', scale: 0.95 },
      ].map((rose, idx) => (
        <group key={idx} position={rose.pos} scale={rose.scale}>
          <mesh position={[0, 0.16, 0]} castShadow>
            <dodecahedronGeometry args={[0.16, 0]} />
            <meshStandardMaterial color={rose.color} roughness={0.35} />
          </mesh>
          {/* Leaves */}
          <mesh position={[-0.14, 0.04, 0.06]} rotation={[0.3, 0, 0.6]}>
            <coneGeometry args={[0.07, 0.22, 5]} />
            <meshStandardMaterial color="#4C9B76" roughness={0.45} />
          </mesh>
          <mesh position={[0.14, 0.04, -0.04]} rotation={[-0.2, 0, -0.6]}>
            <coneGeometry args={[0.07, 0.22, 5]} />
            <meshStandardMaterial color="#75B9A7" roughness={0.45} />
          </mesh>
        </group>
      ))}

      {/* Tiny Fluttering Butterflies */}
      <group ref={butterfly1Ref} position={[-2.1, 1.45, -114.9]}>
        {[-0.09, 0.09].map((x, i) => (
          <mesh key={i} position={[x, 0, 0]} rotation={[0.2, i === 0 ? 0.35 : -0.35, 0]}>
            <sphereGeometry args={[0.09, 10, 10]} scale={[1, 0.7, 0.2]} />
            <meshStandardMaterial color="#A5E6D3" emissive="#75B9A7" emissiveIntensity={0.45} />
          </mesh>
        ))}
      </group>

      <group ref={butterfly2Ref} position={[2.15, 1.15, -115.0]}>
        {[-0.08, 0.08].map((x, i) => (
          <mesh key={i} position={[x, 0, 0]} rotation={[0.2, i === 0 ? 0.35 : -0.35, 0]}>
            <sphereGeometry args={[0.08, 10, 10]} scale={[1, 0.7, 0.2]} />
            <meshStandardMaterial color="#D6B98C" emissive="#D6B98C" emissiveIntensity={0.45} />
          </mesh>
        ))}
      </group>

      {/* Miniature Golden Star */}
      <mesh ref={starRef} position={[-1.95, 1.68, -115.6]}>
        <octahedronGeometry args={[0.14, 0]} />
        <meshStandardMaterial
          color={THEME.colors.champagneGold}
          emissive={THEME.colors.champagneGold}
          emissiveIntensity={1.1}
          toneMapped={false}
        />
      </mesh>

      {/* Small Heart Ornament */}
      <group ref={heartRef} position={[-2.35, 1.02, -114.6]}>
        <mesh position={[-0.06, 0.05, 0]}>
          <sphereGeometry args={[0.075, 10, 10]} />
          <meshStandardMaterial color="#E85D75" emissive="#E85D75" emissiveIntensity={0.7} />
        </mesh>
        <mesh position={[0.06, 0.05, 0]}>
          <sphereGeometry args={[0.075, 10, 10]} />
          <meshStandardMaterial color="#E85D75" emissive="#E85D75" emissiveIntensity={0.7} />
        </mesh>
        <mesh position={[0, -0.04, 0]} rotation={[0, 0, Math.PI]}>
          <coneGeometry args={[0.12, 0.16, 10]} />
          <meshStandardMaterial color="#E85D75" emissive="#E85D75" emissiveIntensity={0.7} />
        </mesh>
      </group>

      {/* Decorative Curved Ribbons */}
      {ribbonGeos.map((geo, idx) => (
        <mesh key={idx} geometry={geo}>
          <meshStandardMaterial
            color={idx === 0 ? THEME.colors.champagneGold : THEME.colors.emeraldHighlight}
            emissive={idx === 0 ? THEME.colors.champagneGold : THEME.colors.emeraldHighlight}
            emissiveIntensity={0.35}
            metalness={0.6}
            roughness={0.28}
          />
        </mesh>
      ))}

      {/* Tiny Emerald Gift Box */}
      <group ref={giftRef} position={[1.85, -0.34, -114.5]}>
        <RoundedBox args={[0.36, 0.3, 0.36]} radius={0.03} castShadow>
          <meshStandardMaterial color={THEME.colors.deepEmerald} roughness={0.28} />
        </RoundedBox>
        <mesh>
          <boxGeometry args={[0.37, 0.31, 0.065]} />
          <meshStandardMaterial color={THEME.colors.champagneGold} metalness={0.85} roughness={0.22} />
        </mesh>
        <mesh>
          <boxGeometry args={[0.065, 0.31, 0.37]} />
          <meshStandardMaterial color={THEME.colors.champagneGold} metalness={0.85} roughness={0.22} />
        </mesh>
      </group>
    </group>
  );
});

export default Letter3DProps;
