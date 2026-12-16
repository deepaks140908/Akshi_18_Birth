import { useEffect, useRef } from 'react';
import gsap from 'gsap';
import { useReducedMotion } from '../../hooks/useReducedMotion';

/**
 * Controlled, lightweight 3D page-turn transition wrapper.
 * Avoids expensive real-time cloth physics while delivering a smooth diary feel.
 */
export default function PageTurn({ pageKey, direction = 'next', children }) {
  const pageRef = useRef(null);
  const prefersReducedMotion = useReducedMotion();

  useEffect(() => {
    if (!pageRef.current) return undefined;

    if (prefersReducedMotion) {
      const tween = gsap.fromTo(
        pageRef.current,
        { opacity: 0 },
        { opacity: 1, duration: 0.08 }
      );
      return () => tween.kill();
    }

    const startRotateY = direction === 'next' ? 18 : -18;
    const startX = direction === 'next' ? 24 : -24;

    const tween = gsap.fromTo(
      pageRef.current,
      {
        opacity: 0,
        x: startX,
        rotateY: startRotateY,
        transformPerspective: 1400,
        transformOrigin: direction === 'next' ? 'left center' : 'right center',
      },
      {
        opacity: 1,
        x: 0,
        rotateY: 0,
        duration: 0.48,
        ease: 'power3.out',
      }
    );

    return () => tween.kill();
  }, [pageKey, direction, prefersReducedMotion]);

  return (
    <div ref={pageRef} className="page-turn-stage">
      {children}
    </div>
  );
}
