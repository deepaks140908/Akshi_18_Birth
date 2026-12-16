import { memo, useEffect, useRef } from 'react';
import gsap from 'gsap';
import { THEME } from '../../config/theme';
import { useReducedMotion } from '../../hooks/useReducedMotion';

/**
 * Separate 3D heart-shaped champagne-gold wax seal with embossed border.
 * Cracks and separates smoothly when isCracked becomes true.
 */
const WaxSeal = memo(function WaxSeal({ position = [0, 0, 0.5], isCracked }) {
  const leftRef = useRef();
  const rightRef = useRef();
  const heartRef = useRef();
  const prefersReducedMotion = useReducedMotion();

  useEffect(() => {
    if (!leftRef.current || !rightRef.current || !heartRef.current) return undefined;

    if (!isCracked) {
      leftRef.current.position.set(-0.04, 0, 0);
      rightRef.current.position.set(0.04, 0, 0);
      leftRef.current.scale.setScalar(1);
      rightRef.current.scale.setScalar(1);
      heartRef.current.scale.setScalar(1);
      return undefined;
    }

    if (prefersReducedMotion) {
      leftRef.current.scale.setScalar(0.01);
      rightRef.current.scale.setScalar(0.01);
      heartRef.current.scale.setScalar(0.01);
      return undefined;
    }

    const tl = gsap.timeline();
    tl.to(leftRef.current.position, { x: -0.18, y: -0.05, duration: 0.4, ease: 'power2.out' })
      .to(rightRef.current.position, { x: 0.18, y: -0.05, duration: 0.4, ease: 'power2.out' }, '<')
      .to(
        [leftRef.current.scale, rightRef.current.scale, heartRef.current.scale],
        { x: 0.01, y: 0.01, z: 0.01, duration: 0.35 },
        '-=0.15'
      );

    return () => tl.kill();
  }, [isCracked, prefersReducedMotion]);

  return (
    <group position={position}>
      <mesh ref={leftRef} position={[-0.04, 0, 0]} rotation={[Math.PI / 2, 0, 0]}>
        <cylinderGeometry args={[0.11, 0.11, 0.032, 12, 1, false, 0, Math.PI]} />
        <meshStandardMaterial color={THEME.colors.champagneGold} metalness={0.72} roughness={0.25} />
      </mesh>
      <mesh ref={rightRef} position={[0.04, 0, 0]} rotation={[Math.PI / 2, 0, 0]}>
        <cylinderGeometry args={[0.11, 0.11, 0.032, 12, 1, false, Math.PI, Math.PI]} />
        <meshStandardMaterial color={THEME.colors.champagneGold} metalness={0.72} roughness={0.25} />
      </mesh>
      <mesh ref={heartRef} position={[0, 0, 0.022]}>
        <octahedronGeometry args={[0.048, 0]} />
        <meshStandardMaterial color="#E85D75" emissive="#E85D75" emissiveIntensity={0.5} />
      </mesh>
    </group>
  );
});

export default WaxSeal;
