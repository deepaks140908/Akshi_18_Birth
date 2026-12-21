import { useEffect, useRef, useState } from 'react';
import gsap from 'gsap';
import { useReducedMotion } from '../../hooks/useReducedMotion';

/**
 * Physical 3D spine-hinged page-turn transition:
 * - Reveals the incoming page underneath while an articulated 3D paper leaf
 *   (front + visible cream backside) lifts its corner, bends, and rotates
 *   around the book spine with moving shadow and light sheen.
 * - Next turns right-to-left around the left spine; Previous reverses it.
 */
export default function PageTurn({ pageKey, direction = 'next', children }) {
  const leafRef = useRef(null);
  const shadowRef = useRef(null);
  const sheenRef = useRef(null);
  const prefersReducedMotion = useReducedMotion();

  const [renderedKey, setRenderedKey] = useState(pageKey);
  const [prevSnapshot, setPrevSnapshot] = useState(null);
  const lastChildrenRef = useRef(children);

  if (pageKey !== renderedKey) {
    setPrevSnapshot(lastChildrenRef.current);
    setRenderedKey(pageKey);
  }
  lastChildrenRef.current = children;

  useEffect(() => {
    if (!prevSnapshot || !leafRef.current) return undefined;

    if (prefersReducedMotion) {
      const id = setTimeout(() => setPrevSnapshot(null), 60);
      return () => clearTimeout(id);
    }

    const isNext = direction === 'next';
    const tl = gsap.timeline({
      onComplete: () => setPrevSnapshot(null),
    });

    // Lift corner -> curl & rotate around the spine -> reveal backside past 90deg -> settle
    tl.fromTo(
      leafRef.current,
      {
        rotateY: isNext ? 0 : -162,
        rotateX: isNext ? 0 : 2.5,
        skewY: isNext ? 0 : 3.2,
        transformPerspective: 1700,
        transformOrigin: 'left center',
      },
      {
        rotateY: isNext ? -162 : 0,
        rotateX: isNext ? 2.8 : 0,
        skewY: isNext ? -3.4 : 0,
        duration: 0.56,
        ease: 'power2.inOut',
      },
      0
    );

    if (shadowRef.current) {
      tl.fromTo(
        shadowRef.current,
        { opacity: isNext ? 0.08 : 0.42, xPercent: isNext ? 35 : -35 },
        { opacity: isNext ? 0.42 : 0, xPercent: isNext ? -55 : 45, duration: 0.54, ease: 'power2.out' },
        0
      );
    }

    if (sheenRef.current) {
      tl.fromTo(
        sheenRef.current,
        { opacity: 0.48, xPercent: isNext ? 55 : -55 },
        { opacity: 0, xPercent: isNext ? -65 : 65, duration: 0.52, ease: 'power2.out' },
        0.04
      );
    }

    return () => tl.kill();
  }, [pageKey, direction, prevSnapshot, prefersReducedMotion]);

  return (
    <div className="page-turn-stage">
      {/* Revealed target page underneath */}
      <div className="page-turn-underlay">{children}</div>

      {/* Turning 3D Paper Leaf with Front + Visible Backside */}
      {prevSnapshot && (
        <div ref={leafRef} className="page-turn-leaf" aria-hidden="true">
          <div className="page-turn-leaf-front">{prevSnapshot}</div>
          <div className="page-turn-leaf-back">
            <div className="page-turn-back-lines" />
          </div>
        </div>
      )}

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
