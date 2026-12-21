import { memo, useEffect, useRef, useState } from 'react';
import gsap from 'gsap';
import { Flower2, Heart, Leaf, Sparkles } from 'lucide-react';
import { FINAL_LETTER_PARAGRAPHS } from '../../data/finalLetter';
import { PHASES } from '../../config/phases';
import { useExperience } from '../../context/ExperienceContext';
import { useReducedMotion } from '../../hooks/useReducedMotion';

/**
 * 3D-framed warm ivory parchment letter floating in the live 3D writing environment.
 * Preserves exact wording, paragraph-by-paragraph reveal, "Read Full Letter" skip,
 * handwritten signature animation with heart seal & golden sparkles, and mobile fallback.
 */
const FinalLetterModal = memo(function FinalLetterModal() {
  const { currentPhase, finaleStage, completeLetterReading } = useExperience();
  const prefersReducedMotion = useReducedMotion();

  const [revealedCount, setRevealedCount] = useState(1);
  const [tilt, setTilt] = useState({ rx: 0, ry: 0 });
  const paperRef = useRef(null);
  const signatureRef = useRef(null);

  const isVisible = currentPhase === PHASES.FINALE && finaleStage === 'reading';
  const totalParagraphs = FINAL_LETTER_PARAGRAPHS.length;
  const isComplete = revealedCount >= totalParagraphs;
  const bodyParagraphs = FINAL_LETTER_PARAGRAPHS.slice(0, totalParagraphs - 1);
  const signatureText = FINAL_LETTER_PARAGRAPHS[totalParagraphs - 1];

  useEffect(() => {
    if (!isVisible) return undefined;
    const initTimer = setTimeout(() => {
      setRevealedCount(prefersReducedMotion ? totalParagraphs : 1);
    }, 0);
    return () => clearTimeout(initTimer);
  }, [isVisible, prefersReducedMotion, totalParagraphs]);

  useEffect(() => {
    if (!isVisible || isComplete || prefersReducedMotion) return undefined;
    const timer = setTimeout(() => {
      setRevealedCount((prev) => Math.min(prev + 1, totalParagraphs));
    }, 1050);
    return () => clearTimeout(timer);
  }, [isVisible, isComplete, revealedCount, totalParagraphs, prefersReducedMotion]);

  // 3D parchment unfold entrance
  useEffect(() => {
    if (!isVisible || !paperRef.current) return undefined;
    const tween = gsap.fromTo(
      paperRef.current,
      {
        opacity: 0,
        y: prefersReducedMotion ? 0 : 28,
        rotateX: prefersReducedMotion ? 0 : 16,
        scale: prefersReducedMotion ? 1 : 0.94,
      },
      {
        opacity: 1,
        y: 0,
        rotateX: 0,
        scale: 1,
        duration: prefersReducedMotion ? 0.05 : 0.7,
        ease: 'power3.out',
      }
    );
    return () => tween.kill();
  }, [isVisible, prefersReducedMotion]);

  // Handwritten signature reveal animation
  useEffect(() => {
    if (!isVisible || !isComplete || !signatureRef.current) return undefined;
    const tween = gsap.fromTo(
      signatureRef.current,
      { opacity: 0, x: prefersReducedMotion ? 0 : -18 },
      {
        opacity: 1,
        x: 0,
        duration: prefersReducedMotion ? 0.05 : 0.85,
        ease: 'power2.out',
      }
    );
    return () => tween.kill();
  }, [isVisible, isComplete, prefersReducedMotion]);

  if (!isVisible) return null;

  const handleMouseMove = (e) => {
    if (prefersReducedMotion || window.innerWidth < 768) return;
    const rect = e.currentTarget.getBoundingClientRect();
    const nx = (e.clientX - rect.left) / rect.width - 0.5;
    const ny = (e.clientY - rect.top) / rect.height - 0.5;
    setTilt({ rx: -ny * 4, ry: nx * 5 });
  };

  const handleMouseLeave = () => {
    setTilt({ rx: 0, ry: 0 });
  };

  return (
    <div
      className="final-letter-backdrop is-3d-stage"
      role="dialog"
      aria-modal="true"
      aria-label="A Letter From Your Forever Friend"
    >
      <div
        className="final-letter-shell is-3d-parchment"
        onMouseMove={handleMouseMove}
        onMouseLeave={handleMouseLeave}
      >
        <article
          ref={paperRef}
          className="final-letter-paper is-layered-parchment"
          style={{
            transform: prefersReducedMotion
              ? undefined
              : `perspective(1400px) rotateX(${tilt.rx}deg) rotateY(${tilt.ry}deg)`,
          }}
        >
          {/* Botanical & Golden Corner Decorations */}
          <div className="letter-corner letter-corner--tl" aria-hidden="true">
            <Flower2 size={17} />
          </div>
          <div className="letter-corner letter-corner--tr" aria-hidden="true">
            <Leaf size={16} />
          </div>
          <div className="letter-corner letter-corner--bl" aria-hidden="true">
            <Leaf size={16} />
          </div>
          <div className="letter-corner letter-corner--br" aria-hidden="true">
            <Flower2 size={17} />
          </div>

          <header className="letter-header">
            <span className="letter-eyebrow">A LETTER FOR AKSHI</span>
            <div className="letter-gold-divider" />
          </header>

          {/* Scrollable Letter Body */}
          <div className="letter-scroll-area">
            {bodyParagraphs.slice(0, revealedCount).map((para, idx) => {
              const isSignOffIntro = idx === bodyParagraphs.length - 1;
              return (
                <p
                  key={idx}
                  className={`letter-paragraph ${isSignOffIntro ? 'is-signoff' : ''}`}
                >
                  {para}
                </p>
              );
            })}

            {/* Handwritten Signature Animation + Heart Seal & Golden Sparkles */}
            {isComplete && (
              <div ref={signatureRef} className="letter-signature-row">
                <span className="signature-handwritten">{signatureText}</span>
                <span className="signature-seal-group" aria-hidden="true">
                  <Sparkles size={14} className="sig-sparkle" />
                  <span className="seal-badge is-forest-wax">
                    <Heart size={14} fill="#E7CC91" color="#E7CC91" />
                  </span>
                  <Sparkles size={14} className="sig-sparkle" />
                </span>
              </div>
            )}
          </div>

          <footer className="letter-footer-actions">
            {!isComplete ? (
              <button
                type="button"
                className="letter-skip-btn"
                onClick={() => setRevealedCount(totalParagraphs)}
              >
                Read Full Letter
              </button>
            ) : (
              <button
                type="button"
                className="letter-celebrate-btn"
                onClick={completeLetterReading}
              >
                <Sparkles size={15} />
                <span>Celebrate Birthday ❤️</span>
              </button>
            )}
          </footer>
        </article>
      </div>
    </div>
  );
});

export default FinalLetterModal;
