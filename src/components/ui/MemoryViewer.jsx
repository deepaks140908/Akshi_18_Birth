import { memo, useEffect, useRef, useState } from 'react';
import gsap from 'gsap';
import { X, ChevronLeft, ChevronRight, ImageOff, Sparkles } from 'lucide-react';
import { MEMORIES } from '../../data/memories';
import { useExperience } from '../../context/ExperienceContext';
import { useReducedMotion } from '../../hooks/useReducedMotion';

/**
 * Premium glass-style memory viewer modal.
 * Supports lazy-loaded local images, graceful empty-frame placeholders,
 * keyboard navigation, and touch swipe gestures on mobile.
 */
const MemoryViewer = memo(function MemoryViewer() {
  const {
    selectedMemoryIndex,
    rabbitState,
    webglContextLost,
    closeMemory,
    nextMemory,
    prevMemory,
  } = useExperience();
  const prefersReducedMotion = useReducedMotion();
  const cardRef = useRef(null);
  const touchStartX = useRef(null);
  const [failedSrc, setFailedSrc] = useState(null);

  // Strictly gate the viewer on the rabbit having finished presenting (unless WebGL fallback is active)
  const isOpen =
    selectedMemoryIndex !== null && (webglContextLost || rabbitState === 'VIEWER_OPEN');
  const canNavigate = webglContextLost || rabbitState === 'VIEWER_OPEN';
  const memory = isOpen ? MEMORIES[selectedMemoryIndex] : null;
  const hasValidImage = Boolean(memory?.src) && failedSrc !== memory?.src;

  useEffect(() => {
    if (!isOpen) return undefined;

    const handleKeyDown = (e) => {
      if (e.key === 'Escape') closeMemory();
      if (e.key === 'ArrowRight') nextMemory();
      if (e.key === 'ArrowLeft') prevMemory();
    };

    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [isOpen, closeMemory, nextMemory, prevMemory]);

  useEffect(() => {
    if (!isOpen || !cardRef.current) return undefined;
    const tween = gsap.fromTo(
      cardRef.current,
      { opacity: 0, scale: prefersReducedMotion ? 1 : 0.94, y: prefersReducedMotion ? 0 : 16 },
      {
        opacity: 1,
        scale: 1,
        y: 0,
        duration: prefersReducedMotion ? 0.05 : 0.45,
        ease: 'power3.out',
      }
    );
    return () => tween.kill();
  }, [isOpen, selectedMemoryIndex, prefersReducedMotion]);

  if (!isOpen || !memory) return null;

  const handleTouchStart = (e) => {
    touchStartX.current = e.touches[0].clientX;
  };

  const handleTouchEnd = (e) => {
    if (touchStartX.current === null) return;
    const deltaX = e.changedTouches[0].clientX - touchStartX.current;
    touchStartX.current = null;
    if (Math.abs(deltaX) > 48) {
      if (deltaX < 0) nextMemory();
      else prevMemory();
    }
  };

  const counterText = `${String(selectedMemoryIndex + 1).padStart(2, '0')} / ${String(
    MEMORIES.length
  ).padStart(2, '0')}`;

  return (
    <div
      className="memory-viewer-backdrop"
      role="dialog"
      aria-modal="true"
      aria-label={memory.title}
      onClick={closeMemory}
    >
      <div
        ref={cardRef}
        className="memory-viewer-card"
        onClick={(e) => e.stopPropagation()}
        onTouchStart={handleTouchStart}
        onTouchEnd={handleTouchEnd}
      >
        {/* Viewer Header */}
        <div className="viewer-header">
          <span className="viewer-counter">{counterText}</span>
          <button
            type="button"
            className="viewer-close-btn"
            onClick={closeMemory}
            aria-label="Close memory viewer"
          >
            <X size={18} strokeWidth={1.6} />
          </button>
        </div>

        {/* Media or Empty Placeholder */}
        <div className="viewer-media-frame">
          {hasValidImage ? (
            <img
              src={memory.src}
              alt={memory.title}
              loading="lazy"
              className="viewer-image"
              onError={() => setFailedSrc(memory.src)}
            />
          ) : (
            <div className="viewer-empty-state">
              <div className="viewer-empty-ring">
                <ImageOff size={26} strokeWidth={1.4} />
              </div>
              <p className="viewer-empty-title">Awaiting a Memory</p>
              <p className="viewer-empty-hint">
                Add your photograph at <code>public{memory.src}</code> to illuminate this frame.
              </p>
            </div>
          )}
        </div>

        {/* Caption & Title */}
        <div className="viewer-meta">
          <div className="viewer-title-row">
            <Sparkles size={14} strokeWidth={1.5} className="viewer-sparkle" />
            <h2 className="viewer-title">{memory.title}</h2>
          </div>
          {memory.caption ? <p className="viewer-caption">{memory.caption}</p> : null}
        </div>

        {/* Prev / Next Navigation */}
        <div className="viewer-controls">
          <button
            type="button"
            className="viewer-nav-btn"
            disabled={!canNavigate}
            onClick={prevMemory}
            aria-label="Previous memory"
          >
            <ChevronLeft size={18} strokeWidth={1.6} />
            <span>Previous</span>
          </button>

          <button
            type="button"
            className="viewer-nav-btn"
            disabled={!canNavigate}
            onClick={nextMemory}
            aria-label="Next memory"
          >
            <span>Next</span>
            <ChevronRight size={18} strokeWidth={1.6} />
          </button>
        </div>
      </div>
    </div>
  );
});

export default MemoryViewer;
