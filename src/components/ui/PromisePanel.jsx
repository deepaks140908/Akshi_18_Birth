import { memo, useEffect, useRef } from 'react';
import gsap from 'gsap';
import { Sparkles, X } from 'lucide-react';
import { FRIENDSHIP_PROMISES } from '../../data/promises';
import { PHASES } from '../../config/phases';
import { useExperience } from '../../context/ExperienceContext';
import { useReducedMotion } from '../../hooks/useReducedMotion';

/**
 * Glassmorphism panel revealing the selected Promise Lantern's title and wording,
 * with a Close button returning to the Promise Garden.
 */
const PromisePanel = memo(function PromisePanel() {
  const { currentPhase, selectedPromiseIndex, closePromise } = useExperience();
  const prefersReducedMotion = useReducedMotion();
  const panelRef = useRef(null);

  const isOpen = currentPhase === PHASES.PROMISES && selectedPromiseIndex !== null;
  const promise = isOpen ? FRIENDSHIP_PROMISES[selectedPromiseIndex] : null;

  useEffect(() => {
    if (!isOpen) return undefined;
    const handleKeyDown = (e) => {
      if (e.key === 'Escape') closePromise();
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [isOpen, closePromise]);

  useEffect(() => {
    if (!isOpen || !panelRef.current) return undefined;
    const tween = gsap.fromTo(
      panelRef.current,
      { opacity: 0, y: prefersReducedMotion ? 0 : 18 },
      {
        opacity: 1,
        y: 0,
        duration: prefersReducedMotion ? 0.05 : 0.45,
        ease: 'power3.out',
      }
    );
    return () => tween.kill();
  }, [isOpen, selectedPromiseIndex, prefersReducedMotion]);

  if (!isOpen || !promise) return null;

  return (
    <div className="journey-panel-wrap">
      <article
        ref={panelRef}
        className="journey-milestone-panel"
        style={{ borderColor: `${promise.color}66` }}
        aria-live="polite"
      >
        <div className="journey-panel-top">
          <span className="journey-panel-count" style={{ color: promise.color }}>
            {`PROMISE ${promise.number} / 07`}
          </span>

          <button
            type="button"
            className="journey-full-btn"
            onClick={closePromise}
            aria-label="Return to promise garden"
          >
            <X size={14} strokeWidth={1.6} />
            <span>Close</span>
          </button>
        </div>

        <div className="journey-panel-body">
          <div className="journey-panel-title-row">
            <Sparkles size={14} strokeWidth={1.5} style={{ color: promise.color }} />
            <h2 className="journey-panel-title">{promise.title}</h2>
          </div>
          <p className="journey-panel-desc">{promise.text}</p>
        </div>
      </article>
    </div>
  );
});

export default PromisePanel;
