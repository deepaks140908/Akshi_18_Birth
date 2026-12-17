import { useEffect, useRef } from 'react';
import gsap from 'gsap';
import { ArrowLeft, Heart, Home, MailOpen, RotateCcw, Sparkles, Volume2, VolumeX } from 'lucide-react';
import { FINALE_INTRO, FINALE_CELEBRATION } from '../../data/finalLetter';
import { useExperience } from '../../context/ExperienceContext';
import { useAmbientAudio } from '../../hooks/useAmbientAudio';
import { useReducedMotion } from '../../hooks/useReducedMotion';

/**
 * Phase 8 UI Overlay: Handles both the pre-opening Final Garden intro
 * and the post-letter Final Birthday Celebration & Ending screen.
 */
export default function FinaleOverlay() {
  const {
    backToPromises,
    returnToBeginning,
    finaleStage,
    openFinalLetter,
    replayFinale,
    openSurpriseModal,
    isFinalSecretUnlocked,
    openKeepsakeBox,
    launchGrandFinale,
  } = useExperience();
  const { isAudioEnabled, toggleAudio } = useAmbientAudio();
  const prefersReducedMotion = useReducedMotion();

  const containerRef = useRef(null);
  const heroRef = useRef(null);
  const footerRef = useRef(null);

  useEffect(() => {
    if (finaleStage === 'opening' || finaleStage === 'reading') return undefined;

    const ctx = gsap.context(() => {
      const duration = prefersReducedMotion ? 0.05 : 1.0;
      gsap.fromTo(
        heroRef.current,
        { opacity: 0, y: prefersReducedMotion ? 0 : 14 },
        { opacity: 1, y: 0, duration, ease: 'power3.out' }
      );
      gsap.fromTo(
        footerRef.current,
        { opacity: 0, y: prefersReducedMotion ? 0 : 12 },
        { opacity: 1, y: 0, duration, delay: prefersReducedMotion ? 0 : 0.2, ease: 'power3.out' }
      );
    }, containerRef);

    return () => ctx.revert();
  }, [finaleStage, prefersReducedMotion]);

  if (finaleStage === 'opening' || finaleStage === 'reading') return null;

  const isCelebration = finaleStage === 'celebration';

  return (
    <div ref={containerRef} className="journey-overlay">
      {/* Top Bar */}
      <header className="welcome-topbar">
        <button
          type="button"
          className="back-world-btn"
          onClick={backToPromises}
          aria-label="Back to Friendship Promises"
        >
          <ArrowLeft size={15} strokeWidth={1.6} />
          <span>Back to Promises</span>
        </button>

        <button
          type="button"
          className="audio-toggle"
          onClick={toggleAudio}
          aria-label={isAudioEnabled ? 'Mute ambient sound' : 'Play ambient sound'}
        >
          {isAudioEnabled ? <Volume2 size={16} strokeWidth={1.6} /> : <VolumeX size={16} strokeWidth={1.6} />}
          <span>{isAudioEnabled ? 'Sound On' : 'Sound Off'}</span>
        </button>
      </header>

      {/* Intro or Celebration Hero */}
      <section ref={heroRef} className="journey-hero">
        <div className="hero-ornament is-visible">
          <span className="ornament-line" />
          <Sparkles size={13} strokeWidth={1.5} className="ornament-icon" />
          <span className="ornament-line" />
        </div>

        {isCelebration ? (
          <div className="celebration-hero-copy">
            <h1 className="celebration-heading">{FINALE_CELEBRATION.heading}</h1>
            <p className="memories-subtitle">{FINALE_CELEBRATION.subtext}</p>
            <p className="celebration-signature">{FINALE_CELEBRATION.signature}</p>
            <p className="celebration-thanks">{FINALE_CELEBRATION.thankYou}</p>
          </div>
        ) : (
          <>
            <h1 className="memories-title">{FINALE_INTRO.title}</h1>
            <p className="memories-subtitle">{FINALE_INTRO.subtitle}</p>
          </>
        )}
      </section>

      {/* Bottom Actions */}
      <footer ref={footerRef} className="journey-footer">
        {isCelebration ? (
          <div className="celebration-actions">
            <button
              type="button"
              className="back-world-btn"
              onClick={replayFinale}
            >
              <RotateCcw size={15} strokeWidth={1.6} />
              <span>Replay Letter</span>
            </button>

            <button
              type="button"
              className="enter-world-btn"
              onClick={launchGrandFinale}
            >
              <Sparkles size={15} strokeWidth={1.6} />
              <span>ONE LAST SURPRISE ✨</span>
            </button>

            <button
              type="button"
              className="back-world-btn"
              onClick={openKeepsakeBox}
            >
              <Heart size={15} strokeWidth={1.6} />
              <span>Keepsake Box</span>
            </button>

            <button
              type="button"
              className="back-world-btn"
              onClick={() => openSurpriseModal('time_capsule')}
            >
              <Sparkles size={15} strokeWidth={1.6} />
              <span>Time Capsule</span>
            </button>

            {isFinalSecretUnlocked && (
              <button
                type="button"
                className="back-world-btn"
                onClick={() => openSurpriseModal('final_secret')}
              >
                <Heart size={15} strokeWidth={1.6} />
                <span>Final Secret</span>
              </button>
            )}

            <button
              type="button"
              className="enter-world-btn"
              onClick={returnToBeginning}
            >
              <Home size={15} strokeWidth={1.6} />
              <span>Return to Beginning</span>
            </button>
          </div>
        ) : (
          <button
            type="button"
            className="enter-world-btn"
            onClick={openFinalLetter}
          >
            <MailOpen size={15} strokeWidth={1.6} />
            <span>{FINALE_INTRO.cta}</span>
          </button>
        )}
      </footer>
    </div>
  );
}
