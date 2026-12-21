import { memo, useCallback, useEffect, useRef, useState } from 'react';
import gsap from 'gsap';
import { ChevronLeft, ChevronRight, Sparkles, X } from 'lucide-react';
import { SPECIAL_QUALITIES } from '../../data/specialQualities';
import { PHASES } from '../../config/phases';
import { useExperience } from '../../context/ExperienceContext';
import { useReducedMotion } from '../../hooks/useReducedMotion';

/**
 * Glassmorphism panel revealing the selected quality's title and description,
 * with Previous/Next controls and a smooth return-to-gallery action.
 */
const SpecialQualityPanel = memo(function SpecialQualityPanel() {
  const {
    currentPhase,
    selectedQualityIndex,
    clearQuality,
    nextQuality,
    prevQuality,
  } = useExperience();
  const prefersReducedMotion = useReducedMotion();
  const panelRef = useRef(null);
  const touchStartX = useRef(null);

  const isOpen = currentPhase === PHASES.SPECIAL && selectedQualityIndex !== null;
  const quality = isOpen ? SPECIAL_QUALITIES[selectedQualityIndex] : null;
  const isLastExhibition = selectedQualityIndex === SPECIAL_QUALITIES.length - 1;
  const [isTransitioning, setIsTransitioning] = useState(false);
  const lockTimerRef = useRef(null);

  const runGuarded = useCallback(
    (fn) => {
      if (isTransitioning) return;
      setIsTransitioning(true);
      fn();
      window.clearTimeout(lockTimerRef.current);
      lockTimerRef.current = window.setTimeout(() => {
        setIsTransitioning(false);
      }, 650);
    },
    [isTransitioning]
  );

  useEffect(() => {
    return () => window.clearTimeout(lockTimerRef.current);
  }, []);

  useEffect(() => {
    if (!isOpen) return undefined;
    const handleKeyDown = (e) => {
      if (e.key === 'Escape') clearQuality();
      if (e.key === 'ArrowRight') nextQuality();
      if (e.key === 'ArrowLeft') prevQuality();
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [isOpen, clearQuality, nextQuality, prevQuality]);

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
  }, [isOpen, selectedQualityIndex, prefersReducedMotion]);

  if (!isOpen || !quality) return null;

  const handleTouchStart = (e) => {
    touchStartX.current = e.touches[0].clientX;
  };

  const handleTouchEnd = (e) => {
    if (touchStartX.current === null) return;
    const deltaX = e.changedTouches[0].clientX - touchStartX.current;
    touchStartX.current = null;
    if (Math.abs(deltaX) > 48) {
      if (deltaX < 0) nextQuality();
      else prevQuality();
    }
  };

  const counterText = `${quality.letter} · ${String(selectedQualityIndex + 1).padStart(
    2,
    '0'
  )} / ${String(SPECIAL_QUALITIES.length).padStart(2, '0')}`;

  return (
    <div className="journey-panel-wrap">
      <article
        ref={panelRef}
        className="journey-milestone-panel"
        aria-live="polite"
        onTouchStart={handleTouchStart}
        onTouchEnd={handleTouchEnd}
      >
        <div className="journey-panel-top">
          <span className="journey-panel-count">{counterText}</span>

          <button
            type="button"
            className="journey-full-btn"
            disabled={isTransitioning}
            onClick={() => runGuarded(clearQuality)}
            aria-label="Back to Museum"
          >
            <X size={14} strokeWidth={1.6} />
            <span>Back to Museum</span>
          </button>
        </div>

        <div className="journey-panel-body">
          <div className="journey-panel-title-row">
            <Sparkles size={14} strokeWidth={1.5} className="viewer-sparkle" />
            <h2 className="journey-panel-title">{quality.title}</h2>
          </div>
          <p className="journey-panel-desc">{quality.description}</p>
        </div>

        <div className="journey-panel-controls">
          <button
            type="button"
            className="viewer-nav-btn"
            disabled={isTransitioning}
            onClick={() => runGuarded(prevQuality)}
            aria-label="Previous exhibition"
          >
            <ChevronLeft size={16} strokeWidth={1.6} />
            <span>Previous</span>
          </button>

          <button
            type="button"
            className="viewer-nav-btn"
            disabled={isTransitioning}
            onClick={() => runGuarded(isLastExhibition ? clearQuality : nextQuality)}
            aria-label={isLastExhibition ? 'View Full Museum' : 'Next exhibition'}
          >
            <span>{isLastExhibition ? 'Full Museum' : 'Next'}</span>
            <ChevronRight size={16} strokeWidth={1.6} />
          </button>
        </div>
      </article>
    </div>
  );
});

export default SpecialQualityPanel;
