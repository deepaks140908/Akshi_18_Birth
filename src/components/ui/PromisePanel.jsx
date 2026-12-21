import { memo, useEffect, useRef } from 'react';
import gsap from 'gsap';
import { ChevronLeft, ChevronRight, Sparkles, X } from 'lucide-react';
import { FRIENDSHIP_PROMISES } from '../../data/promises';
import { PHASES } from '../../config/phases';
import { useExperience } from '../../context/ExperienceContext';
import { useReducedMotion } from '../../hooks/useReducedMotion';

/**
 * Unfolding folded-card panel revealing the selected Promise Balloon's title,
 * exact wording, Previous/Next controls ("3 of 7"), and final completion action.
 */
const PromisePanel = memo(function PromisePanel() {
  const {
    currentPhase,
    selectedPromiseIndex,
    closePromise,
    nextPromise,
    prevPromise,
  } = useExperience();
  const prefersReducedMotion = useReducedMotion();
  const panelRef = useRef(null);

  const isOpen = currentPhase === PHASES.PROMISES && selectedPromiseIndex !== null;
  const promise = isOpen ? FRIENDSHIP_PROMISES[selectedPromiseIndex] : null;
  const isFirst = selectedPromiseIndex === 0;
  const isLast = selectedPromiseIndex === FRIENDSHIP_PROMISES.length - 1;

  useEffect(() => {
    if (!isOpen) return undefined;
    const handleKeyDown = (e) => {
      if (e.key === 'Escape') closePromise();
      if (e.key === 'ArrowRight' && !isLast) nextPromise();
      if (e.key === 'ArrowLeft' && !isFirst) prevPromise();
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [isOpen, isFirst, isLast, closePromise, nextPromise, prevPromise]);

  useEffect(() => {
    if (!isOpen || !panelRef.current) return undefined;
    const tween = gsap.fromTo(
      panelRef.current,
      {
        opacity: 0,
        y: prefersReducedMotion ? 0 : 18,
        scaleY: prefersReducedMotion ? 1 : 0.72,
      },
      {
        opacity: 1,
        y: 0,
        scaleY: 1,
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
        style={{ borderColor: `${promise.color}99`, transformOrigin: 'top center' }}
        aria-live="polite"
      >
        <div className="journey-panel-top">
          <span className="journey-panel-count" style={{ color: THEME_TEXT_COLOR }}>
            {`${selectedPromiseIndex + 1} of ${FRIENDSHIP_PROMISES.length}`}
          </span>

          <button
            type="button"
            className="journey-full-btn"
            onClick={closePromise}
            aria-label="Return to promise balloons"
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

        <div className="journey-panel-controls">
          <button
            type="button"
            className="viewer-nav-btn"
            disabled={isFirst}
            onClick={prevPromise}
            aria-label="Previous promise"
          >
            <ChevronLeft size={16} strokeWidth={1.6} />
            <span>Previous</span>
          </button>

          {isLast ? (
            <button
              type="button"
              className="viewer-nav-btn"
              onClick={closePromise}
              aria-label="Complete promises"
            >
              <Sparkles size={14} strokeWidth={1.6} />
              <span>Celebrate ✨</span>
            </button>
          ) : (
            <button
              type="button"
              className="viewer-nav-btn"
              onClick={nextPromise}
              aria-label="Next promise"
            >
              <span>Next</span>
              <ChevronRight size={16} strokeWidth={1.6} />
            </button>
          )}
        </div>
      </article>
    </div>
  );
});

const THEME_TEXT_COLOR = '#916544';

export default PromisePanel;
