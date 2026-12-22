import { memo, useEffect, useRef } from 'react';
import gsap from 'gsap';
import { THEME } from '../../config/theme';
import { useReducedMotion } from '../../hooks/useReducedMotion';

/**
 * Lightweight pre-separated cake slice + decorative plate.
 * Glides smoothly outward when cakeCutDone becomes true, revealing inner cake layers.
 */
const CakeCutAnimation = memo(function CakeCutAnimation({ isCut, showCrumbs }) {
  const sliceRef = useRef();
  const plateRef = useRef();
  const prefersReducedMotion = useReducedMotion();

  useEffect(() => {
    if (!sliceRef.current || !plateRef.current) return undefined;

    if (!isCut) {
      sliceRef.current.position.set(0, 0, 0);
      sliceRef.current.rotation.set(0, 0, 0);
      plateRef.current.position.set(1.25, -0.04, 0.55);
      plateRef.current.scale.setScalar(0.01);
      return undefined;
    }

    if (prefersReducedMotion) {
      sliceRef.current.position.set(0.96, 0.03, 0.66);
      sliceRef.current.rotation.set(0, 0.18, 0);
      plateRef.current.position.set(0.96, -0.04, 0.66);
      plateRef.current.scale.setScalar(1);
      return undefined;
    }

    const tl = gsap.timeline();
    tl.to(plateRef.current.scale, {
      x: 1,
      y: 1,
      z: 1,
      duration: 0.4,
      ease: 'back.out(1.4)',
    })
      .to(
        plateRef.current.position,
        { x: 0.96, y: -0.04, z: 0.66, duration: 0.7, ease: 'power3.out' },
        '<'
      )
      .to(
        sliceRef.current.position,
        { x: 0.96, y: 0.04, z: 0.66, duration: 0.9, ease: 'power3.out' },
        '-=0.45'
      )
      .to(
        sliceRef.current.rotation,
        { y: 0.18, duration: 0.7, ease: 'power2.out' },
        '<'
      );

    return () => tl.kill();
  }, [isCut, prefersReducedMotion]);

  return (
    <group>
      {/* Decorative Side Plate */}
      <mesh ref={plateRef} position={[1.25, -0.04, 0.55]} scale={0.01}>
        <cylinderGeometry args={[0.42, 0.34, 0.035, 20]} />
        <meshStandardMaterial color={THEME.colors.champagneGold} metalness={0.65} roughness={0.25} />
      </mesh>

      {/* Pre-separated Cake Slice (Bottom Tier Wedge) */}
      <group ref={sliceRef} position={[0, 0, 0]}>
        {/* Outer Frosting Wedge */}
        <mesh position={[0, 0.17, 0]}>
          <cylinderGeometry args={[1.04, 1.06, 0.34, 14, 1, false, 0.3, Math.PI * 0.26]} />
          <meshStandardMaterial color="#FFFDF7" roughness={0.44} />
        </mesh>
        {/* Inner Sponge Layer Revealed on Cut */}
        <mesh position={[0, 0.17, 0]}>
          <cylinderGeometry args={[1.02, 1.04, 0.17, 14, 1, false, 0.31, Math.PI * 0.24]} />
          <meshStandardMaterial color={THEME.colors.emeraldHighlight} roughness={0.55} />
        </mesh>
        {/* Top Trim on Slice */}
        <mesh position={[0, 0.345, 0]}>
          <cylinderGeometry args={[1.05, 1.05, 0.024, 14, 1, false, 0.3, Math.PI * 0.26]} />
          <meshStandardMaterial color={THEME.colors.champagneGold} metalness={0.65} roughness={0.24} />
        </mesh>

        {/* Tiny Decorative Crumbs (Quality mode only) */}
        {isCut && showCrumbs && (
          <group position={[0.25, 0.02, 0.25]}>
            {[
              [0.05, 0, 0.04],
              [-0.04, 0, 0.08],
              [0.08, 0, -0.03],
            ].map((pos, idx) => (
              <mesh key={idx} position={pos}>
                <dodecahedronGeometry args={[0.018, 0]} />
                <meshStandardMaterial color="#D6B98C" />
              </mesh>
            ))}
          </group>
        )}
      </group>
    </group>
  );
});

export default CakeCutAnimation;
