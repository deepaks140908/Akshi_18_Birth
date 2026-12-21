import { useEffect, useRef } from 'react';
import gsap from 'gsap';
import { ArrowLeft, ArrowRight, Check, Sparkles, Volume2, VolumeX } from 'lucide-react';
import { FRIENDSHIP_PROMISES, PROMISES_COMPLETION_MESSAGE } from '../../data/promises';
import { useExperience } from '../../context/ExperienceContext';
import { useAmbientAudio } from '../../hooks/useAmbientAudio';
import { useViewport } from '../../hooks/useViewport';

/**
 * Phase 7 UI Overlay: "Our Friendship Promises"
 * Displays garden title, progress indicator, completion message when all 7 lanterns
 * have been opened, touch-friendly lantern selector pills, and Phase 8 link.
 */
export default function PromisesOverlay() {
  const {
    backToLittleWorld,
    enterFinale,
    selectedPromiseIndex,
    openedPromiseIds,
    selectPromise,
    isPromisesCompleted,
  } = useExperience();
  const { isAudioEnabled, toggleAudio } = useAmbientAudio();
  const { isMobile } = useViewport();
  const containerRef = useRef(null);
  const headerRef = useRef(null);
  const footerRef = useRef(null);

  useEffect(() => {
    const ctx = gsap.context(() => {
      gsap.fromTo(
        headerRef.current,
        { opacity: 0, y: 12 },
        { opacity: 1, y: 0, duration: 0.7, delay: 0.25, ease: 'power3.out' }
      );
      gsap.fromTo(
        footerRef.current,
        { opacity: 0, y: 10 },
        { opacity: 1, y: 0, duration: 0.7, delay: 0.4, ease: 'power3.out' }
      );
    }, containerRef);

    return () => ctx.revert();
  }, []);

  return (
    <div ref={containerRef} className="journey-overlay">
      {/* Top Bar */}
      <header className="welcome-topbar">
        <div className="world-top-left">
          <button
            type="button"
            className="back-world-btn"
            onClick={backToLittleWorld}
            aria-label="Back to Little World"
          >
            <ArrowLeft size={15} strokeWidth={1.6} />
            <span>Back to Little World</span>
          </button>

          <span className="world-nav-indicator">
            {`${openedPromiseIds.length} / 7 OPENED`}
          </span>
        </div>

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

      {/* Section Heading & Completion Banner */}
      <section
        ref={headerRef}
        className={`journey-hero ${selectedPromiseIndex !== null ? 'is-compact' : ''}`}
      >
        <div className="hero-ornament is-visible">
          <span className="ornament-line" />
          <Sparkles size={13} strokeWidth={1.5} className="ornament-icon" />
          <span className="ornament-line" />
        </div>

        <h1 className="memories-title">OUR FRIENDSHIP PROMISES</h1>

        <p className="memories-subtitle">
          {isPromisesCompleted && selectedPromiseIndex === null
            ? PROMISES_COMPLETION_MESSAGE
            : isMobile
              ? 'Tap the balloon to unfold your promise.'
              : 'Tap any floating balloon to unfold a promise.'}
        </p>
      </section>

      {/* Bottom Balloon Selector Pills (Desktop) or Open Balloon CTA (Mobile) + Phase 8 CTA */}
      <footer
        ref={footerRef}
        className={`journey-footer ${selectedPromiseIndex !== null ? 'is-hidden' : ''}`}
      >
        {isMobile ? (
          <button
            type="button"
            className="enter-world-btn"
            onClick={() => selectPromise(0)}
          >
            <span>{`Open Promise 1 of ${FRIENDSHIP_PROMISES.length}`}</span>
            <ArrowRight size={14} strokeWidth={1.6} />
          </button>
        ) : (
          <div className="journey-pills" role="navigation" aria-label="Friendship promises">
            {FRIENDSHIP_PROMISES.map((promise, index) => {
              const opened = openedPromiseIds.includes(promise.id);
              return (
                <button
                  key={promise.id}
                  type="button"
                  className={`memory-pill ${selectedPromiseIndex === index ? 'is-active' : ''} ${
                    opened ? 'is-opened' : ''
                  }`}
                  onClick={() => selectPromise(index)}
                >
                  <span className="pill-num">{promise.number}</span>
                  <span>{promise.title}</span>
                  {opened && <Check size={12} className="pill-check" />}
                </button>
              );
            })}
          </div>
        )}

        <button
          type="button"
          className="next-chapter-btn"
          onClick={enterFinale}
          aria-label="Continue to Final Surprise"
        >
          <span>FINAL SURPRISE</span>
          <ArrowRight size={14} strokeWidth={1.6} className="enter-arrow" />
        </button>
      </footer>
    </div>
  );
}
