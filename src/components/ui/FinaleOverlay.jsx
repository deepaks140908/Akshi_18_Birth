import { useEffect, useRef } from 'react';
import gsap from 'gsap';
import { ArrowLeft, Heart, Home, MailOpen, RotateCcw, Sparkles, Volume2, VolumeX } from 'lucide-react';
import { FINALE_INTRO } from '../../data/finalLetter';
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
    enterMemories,
    returnToBeginning,
    finaleStage,
    isForeverMessageVisible,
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
    if (
      finaleStage === 'opening' ||
      finaleStage === 'reading' ||
      finaleStage === 'folding_to_bench'
    ) {
      return undefined;
    }
    if (finaleStage === 'celebration' && !isForeverMessageVisible) return undefined;

    const ctx = gsap.context(() => {
      const duration = prefersReducedMotion ? 0.05 : 1.1;
      if (heroRef.current) {
        gsap.fromTo(
          heroRef.current,
          { opacity: 0, y: prefersReducedMotion ? 0 : 18 },
          { opacity: 1, y: 0, duration, ease: 'power3.out' }
        );
      }
      if (footerRef.current) {
        gsap.fromTo(
          footerRef.current,
          { opacity: 0, y: prefersReducedMotion ? 0 : 14 },
          { opacity: 1, y: 0, duration, delay: prefersReducedMotion ? 0 : 0.25, ease: 'power3.out' }
        );
      }
    }, containerRef);

    return () => ctx.revert();
  }, [finaleStage, isForeverMessageVisible, prefersReducedMotion]);

  if (
    finaleStage === 'opening' ||
    finaleStage === 'reading' ||
    finaleStage === 'folding_to_bench'
  ) {
    return null;
  }

  const isCelebration = finaleStage === 'celebration';
  const showFinalMessage = isCelebration && isForeverMessageVisible;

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

      {/* Intro or Our Forever Bench Final Message */}
      {(!isCelebration || showFinalMessage) && (
        <section ref={heroRef} className="journey-hero">
          <div className="hero-ornament is-visible">
            <span className="ornament-line" />
            <Sparkles size={13} strokeWidth={1.5} className="ornament-icon" />
            <span className="ornament-line" />
          </div>

          {showFinalMessage ? (
            <div
              className="celebration-hero-copy"
              style={{
                background: 'rgba(255, 253, 247, 0.86)',
                border: '1.5px solid rgba(201, 164, 92, 0.55)',
                borderRadius: '18px',
                padding: 'clamp(0.9rem, 2.4vw, 1.35rem) clamp(1.1rem, 3vw, 1.85rem)',
                maxWidth: 'min(620px, 92vw)',
                boxShadow: '0 14px 36px rgba(24, 68, 44, 0.14)',
                backdropFilter: 'blur(8px)',
              }}
            >
              <p
                className="memories-subtitle"
                style={{
                  color: '#18442C',
                  fontWeight: 600,
                  fontSize: 'clamp(1rem, 2.1vw, 1.2rem)',
                  lineHeight: 1.55,
                  margin: 0,
                }}
              >
                Some people become a beautiful part of our story. And you will always be one of
                mine. ❤️
              </p>
              <p
                className="celebration-signature"
                style={{
                  color: '#24573B',
                  marginTop: '0.5rem',
                  marginBottom: 0,
                }}
              >
                Your Forever Friend ❤️
              </p>
            </div>
          ) : (
            <>
              <h1 className="memories-title">{FINALE_INTRO.title}</h1>
              <p className="memories-subtitle">{FINALE_INTRO.subtitle}</p>
            </>
          )}
        </section>
      )}

      {/* Bottom Actions */}
      {(!isCelebration || showFinalMessage) && (
        <footer ref={footerRef} className="journey-footer">
          {showFinalMessage ? (
            <div className="celebration-actions">
              <button
                type="button"
                className="enter-world-btn"
                onClick={enterMemories}
              >
                <Heart size={15} strokeWidth={1.6} />
                <span>REVISIT OUR MEMORIES ❤️</span>
              </button>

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
                className="back-world-btn"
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
                className="back-world-btn"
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
      )}
    </div>
  );
}
