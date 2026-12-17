import { useEffect, useRef, useState } from 'react';
import { useExperience } from '../../context/ExperienceContext';

const PARTICLE_KINDS = ['butterfly', 'heart', 'petal'];

function isInteractiveTarget(target) {
  if (!(target instanceof Element)) return true;
  return Boolean(
    target.closest(
      'button, a, input, textarea, select, [role="button"], .no-magic-touch, .memory-viewer-card, .journey-panel, .quality-panel, .book-reader-shell, .promise-panel, .letter-paper-wrap, .surprise-modal-card, .universe-map-modal, .secret-gift-toast'
    )
  );
}

/**
 * Phase 10 – Touch of Magic.
 * Tapping or clicking suitable background areas spawns temporary golden
 * butterfly, heart, and rose-petal particles without blocking controls.
 */
export default function TouchOfMagicLayer() {
  const { perfSettings } = useExperience();
  const [bursts, setBursts] = useState([]);
  const idCounter = useRef(0);

  useEffect(() => {
    if (perfSettings.reducedMotion) return undefined;

    const handlePointerDown = (e) => {
      if (isInteractiveTarget(e.target)) return;
      const sel = window.getSelection?.();
      if (sel && sel.toString().length > 0) return;

      const x = e.clientX;
      const y = e.clientY;
      if (typeof x !== 'number' || typeof y !== 'number') return;

      const count = 4;
      const created = Array.from({ length: count }, (_, idx) => {
        idCounter.current += 1;
        const angle = (Math.PI * 2 * idx) / count + (Math.random() - 0.5) * 0.6;
        const dist = 26 + Math.random() * 34;
        return {
          id: idCounter.current,
          x,
          y,
          dx: Math.cos(angle) * dist,
          dy: Math.sin(angle) * dist - 28,
          rot: (Math.random() - 0.5) * 50,
          kind: PARTICLE_KINDS[(idCounter.current + idx) % PARTICLE_KINDS.length],
        };
      });

      setBursts((prev) => [...prev.slice(-14), ...created]);

      setTimeout(() => {
        const ids = new Set(created.map((p) => p.id));
        setBursts((prev) => prev.filter((p) => !ids.has(p.id)));
      }, 1050);
    };

    window.addEventListener('pointerdown', handlePointerDown, { passive: true });
    return () => window.removeEventListener('pointerdown', handlePointerDown);
  }, [perfSettings.reducedMotion]);

  if (bursts.length === 0) return null;

  return (
    <div className="touch-magic-layer" aria-hidden="true">
      {bursts.map((p) => (
        <span
          key={p.id}
          className={`magic-particle magic-particle--${p.kind}`}
          style={{
            left: `${p.x}px`,
            top: `${p.y}px`,
            '--magic-dx': `${p.dx}px`,
            '--magic-dy': `${p.dy}px`,
            '--magic-rot': `${p.rot}deg`,
          }}
        >
          {p.kind === 'butterfly' && (
            <svg viewBox="0 0 24 24" width="18" height="18" fill="none">
              <path
                d="M12 12C9 6 3 5 3 10c0 3 4 5 9 3 5 2 9 0 9-3 0-5-6-4-9 2Z"
                fill="rgba(244, 223, 169, 0.88)"
                stroke="#C49A52"
                strokeWidth="1.2"
              />
              <path
                d="M12 13c-2.5 1-5.5 3.5-4.5 6 1 2 4 0 4.5-3 .5 3 3.5 5 4.5 3 1-2.5-2-5-4.5-6Z"
                fill="rgba(231, 204, 145, 0.78)"
              />
            </svg>
          )}
          {p.kind === 'heart' && (
            <svg viewBox="0 0 24 24" width="15" height="15" fill="none">
              <path
                d="M12 20.5s-7-4.4-8.8-8.6C1.7 8.4 4.4 5 7.7 5c1.9 0 3.4 1 4.3 2.4C12.9 6 14.4 5 16.3 5c3.3 0 6 3.4 4.5 6.9-1.8 4.2-8.8 8.6-8.8 8.6Z"
                fill="rgba(197, 140, 134, 0.9)"
                stroke="#F4DFA9"
                strokeWidth="1.1"
              />
            </svg>
          )}
          {p.kind === 'petal' && (
            <svg viewBox="0 0 24 24" width="15" height="15" fill="none">
              <path
                d="M12 3c4.5 4 6 9 3.5 14-1.5 3-5.5 3-7 0C6 12 7.5 7 12 3Z"
                fill="rgba(114, 45, 66, 0.85)"
                stroke="#E7CC91"
                strokeWidth="1.1"
              />
            </svg>
          )}
        </span>
      ))}
    </div>
  );
}
