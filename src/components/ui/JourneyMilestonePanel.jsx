import { memo, useEffect, useRef } from 'react';
import gsap from 'gsap';
import { ChevronLeft, ChevronRight, Sparkles, X } from 'lucide-react';
import { JOURNEY_MILESTONES } from '../../data/journey';
import { PHASES } from '../../config/phases';
import { useExperience } from '../../context/ExperienceContext';
import { useReducedMotion } from '../../hooks/useReducedMotion';

/**
 * Elegant glass panel revealing the selected milestone's title, description,
 * previous/next controls, and a clear way to return to the full timeline view.
 */
const JourneyMilestonePanel = memo(function JourneyMilestonePanel() {
  const {
    currentPhase,
    selectedMilestoneIndex,
    isTrainTravelling,
    clearMilestone,
    nextMilestone,
    prevMilestone,
  } = useExperience();
  const prefersReducedMotion = useReducedMotion();
  const panelRef = useRef(null);
  const touchStartX = useRef(null);

  const isOpen =
    currentPhase === PHASES.JOURNEY && !isTrainTravelling && selectedMilestoneIndex !== null;
  const milestone = isOpen ? JOURNEY_MILESTONES[selectedMilestoneIndex] : null;

  useEffect(() => {
    if (!isOpen) return undefined;
    const handleKeyDown = (e) => {
      if (e.key === 'Escape') clearMilestone();
      if (e.key === 'ArrowRight') nextMilestone();
      if (e.key === 'ArrowLeft') prevMilestone();
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [isOpen, clearMilestone, nextMilestone, prevMilestone]);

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
  }, [isOpen, selectedMilestoneIndex, prefersReducedMotion]);

  if (!isOpen || !milestone) return null;

  const handleTouchStart = (e) => {
    touchStartX.current = e.touches[0].clientX;
  };

  const handleTouchEnd = (e) => {
    if (touchStartX.current === null) return;
    const deltaX = e.changedTouches[0].clientX - touchStartX.current;
    touchStartX.current = null;
    if (Math.abs(deltaX) > 48) {
      if (deltaX < 0) nextMilestone();
      else prevMilestone();
    }
  };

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
          <span className="journey-panel-count">
            {`${milestone.number} / ${String(JOURNEY_MILESTONES.length).padStart(2, '0')}`}
          </span>

          <button
            type="button"
            className="journey-full-btn"
            onClick={clearMilestone}
            aria-label="Return to full timeline"
          >
            <X size={14} strokeWidth={1.6} />
            <span>Full Timeline</span>
          </button>
        </div>

        <div className="journey-panel-body">
          <div className="journey-panel-title-row">
            <Sparkles size={14} strokeWidth={1.5} className="viewer-sparkle" />
            <h2 className="journey-panel-title">{milestone.title}</h2>
          </div>
          <p className="journey-panel-desc">{milestone.description}</p>
        </div>

        <div className="journey-panel-controls">
          <button
            type="button"
            className="viewer-nav-btn"
            onClick={prevMilestone}
            disabled={isTrainTravelling || selectedMilestoneIndex <= 0}
            aria-label="Previous station"
          >
            <ChevronLeft size={16} strokeWidth={1.6} />
            <span>Previous</span>
          </button>

          <button
            type="button"
            className="viewer-nav-btn"
            onClick={nextMilestone}
            disabled={isTrainTravelling || selectedMilestoneIndex >= JOURNEY_MILESTONES.length - 1}
            aria-label="Next station"
          >
            <span>Next</span>
            <ChevronRight size={16} strokeWidth={1.6} />
          </button>
        </div>
      </article>
    </div>
  );
});

export default JourneyMilestonePanel;
