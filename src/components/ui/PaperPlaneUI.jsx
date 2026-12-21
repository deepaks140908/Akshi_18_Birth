import { memo, useEffect, useState } from 'react';
import { Send, Sparkles, X } from 'lucide-react';
import { PHASES } from '../../config/phases';
import {
  PAPER_PLANE_FINAL_MESSAGE,
  PAPER_PLANE_MESSAGES,
} from '../../data/paperPlaneMessages';
import { useExperience } from '../../context/ExperienceContext';
import { useReducedMotion } from '../../hooks/useReducedMotion';

/**
 * Folded paper letter modal + "Send another little message" control
 * for Our Little Paper Plane Adventure.
 */
const PaperPlaneUI = memo(function PaperPlaneUI() {
  const {
    currentPhase,
    paperPlaneStage,
    paperPlaneIndex,
    closePaperPlaneLetter,
    sendNextPaperPlane,
    dismissPaperPlaneFinal,
    isNavigatorOpen,
  } = useExperience();

  const prefersReducedMotion = useReducedMotion();
  const [typedCount, setTypedCount] = useState(0);

  const isLetterOpen =
    currentPhase === PHASES.WELCOME &&
    !isNavigatorOpen &&
    (paperPlaneStage === 'LETTER_OPEN' || paperPlaneStage === 'FINAL_MESSAGE');

  const activeMessage =
    paperPlaneStage === 'FINAL_MESSAGE'
      ? PAPER_PLANE_FINAL_MESSAGE
      : PAPER_PLANE_MESSAGES[paperPlaneIndex] || PAPER_PLANE_MESSAGES[0];

  useEffect(() => {
    if (!isLetterOpen) return undefined;

    if (prefersReducedMotion) {
      const id = setTimeout(() => setTypedCount(activeMessage.length), 0);
      return () => clearTimeout(id);
    }

    const resetId = setTimeout(() => setTypedCount(0), 0);
    const interval = setInterval(() => {
      setTypedCount((prev) => {
        if (prev >= activeMessage.length) {
          clearInterval(interval);
          return prev;
        }
        return prev + 1;
      });
    }, 28);

    return () => {
      clearTimeout(resetId);
      clearInterval(interval);
    };
  }, [isLetterOpen, activeMessage, prefersReducedMotion]);

  if (currentPhase !== PHASES.WELCOME || isNavigatorOpen) return null;

  return (
    <>
      {/* Subtle Prompt / Send Another Pill */}
      {paperPlaneStage === 'HOVERING' && (
        <div className="paper-plane-pill-wrap">
          <span className="paper-plane-hint">Tap the paper plane ✈️</span>
        </div>
      )}

      {paperPlaneStage === 'READY_FOR_NEXT' && (
        <div className="paper-plane-pill-wrap">
          <button
            type="button"
            className="paper-plane-next-btn"
            onClick={sendNextPaperPlane}
          >
            <Send size={13} strokeWidth={1.7} />
            <span>Send another little message</span>
          </button>
        </div>
      )}

      {/* Unfolding Folded-Paper Letter Modal */}
      {isLetterOpen && (
        <div
          className="paper-letter-backdrop"
          role="dialog"
          aria-modal="true"
          aria-label="Paper plane message"
          onClick={
            paperPlaneStage === 'FINAL_MESSAGE'
              ? dismissPaperPlaneFinal
              : closePaperPlaneLetter
          }
        >
          <div className="paper-letter-card" onClick={(e) => e.stopPropagation()}>
            <div className="paper-letter-top">
              <span className="paper-letter-badge">
                <Sparkles size={13} strokeWidth={1.5} />
                <span>
                  {paperPlaneStage === 'FINAL_MESSAGE'
                    ? 'A Little Note'
                    : `Note ${paperPlaneIndex + 1} of ${PAPER_PLANE_MESSAGES.length}`}
                </span>
              </span>
              <button
                type="button"
                className="viewer-close-btn"
                onClick={
                  paperPlaneStage === 'FINAL_MESSAGE'
                    ? dismissPaperPlaneFinal
                    : closePaperPlaneLetter
                }
                aria-label="Close paper plane note"
              >
                <X size={16} strokeWidth={1.7} />
              </button>
            </div>

            <div className="paper-letter-fold-crease" aria-hidden="true" />

            <p className="paper-letter-text">
              {activeMessage.slice(0, typedCount)}
              {typedCount < activeMessage.length && (
                <span className="paper-letter-caret" aria-hidden="true">
                  |
                </span>
              )}
            </p>

            <div className="paper-letter-actions">
              <button
                type="button"
                className="back-world-btn"
                onClick={
                  paperPlaneStage === 'FINAL_MESSAGE'
                    ? dismissPaperPlaneFinal
                    : closePaperPlaneLetter
                }
              >
                <span>Close</span>
              </button>
            </div>
          </div>
        </div>
      )}
    </>
  );
});

export default PaperPlaneUI;
