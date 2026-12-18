import { useEffect, useRef } from 'react';
import gsap from 'gsap';
import { useReducedMotion } from '../../hooks/useReducedMotion';

/**
 * Realistic 3D book page-turn transition with paper curvature,
 * moving bend shadow, and passing warm light highlight across the curved sheet.
 * Falls back to a clean fade under prefers-reduced-motion.
 */
export default function PageTurn({ pageKey, direction = 'next', children }) {
  const pageRef = useRef(null);
  const shadowRef = useRef(null);
  const sheenRef = useRef(null);
  const prefersReducedMotion = useReducedMotion();

  useEffect(() => {
    if (!pageRef.current) return undefined;

    if (prefersReducedMotion) {
      const tween = gsap.fromTo(
        pageRef.current,
        { opacity: 0 },
        { opacity: 1, duration: 0.1 }
      );
      return () => tween.kill();
    }

    const isNext = direction === 'next';
    const startRotateY = isNext ? 34 : -34;
    const startSkewY = isNext ? -1.8 : 1.8;
    const startX = isNext ? 32 : -32;

    const tl = gsap.timeline();

    tl.fromTo(
      pageRef.current,
      {
        opacity: 0.25,
        x: startX,
        rotateY: startRotateY,
        rotateX: 1.6,
        skewY: startSkewY,
        scale: 0.985,
        transformPerspective: 1600,
        transformOrigin: isNext ? 'left center' : 'right center',
      },
      {
        opacity: 1,
        x: 0,
        rotateY: 0,
        rotateX: 0,
        skewY: 0,
        scale: 1,
        duration: 0.54,
        ease: 'power3.out',
      },
      0
    );

    if (shadowRef.current) {
      tl.fromTo(
        shadowRef.current,
        {
          opacity: 0.48,
          xPercent: isNext ? 40 : -40,
        },
        {
          opacity: 0,
          xPercent: isNext ? -65 : 65,
          duration: 0.54,
          ease: 'power2.out',
        },
        0
      );
    }

    if (sheenRef.current) {
      tl.fromTo(
        sheenRef.current,
        {
          opacity: 0.55,
          xPercent: isNext ? 60 : -60,
        },
        {
          opacity: 0,
          xPercent: isNext ? -70 : 70,
          duration: 0.5,
          ease: 'power2.out',
        },
        0.04
      );
    }

    return () => tl.kill();
  }, [pageKey, direction, prefersReducedMotion]);

  return (
    <div ref={pageRef} className="page-turn-stage">
      {children}
      <div
        ref={shadowRef}
        className={`page-turn-bend-shadow is-${direction}`}
        aria-hidden="true"
      />
      <div
        ref={sheenRef}
        className={`page-turn-light-sheen is-${direction}`}
        aria-hidden="true"
      />
    </div>
  );
}
