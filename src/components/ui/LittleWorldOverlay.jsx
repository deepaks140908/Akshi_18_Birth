import { useEffect, useRef } from 'react';
import gsap from 'gsap';
import { ArrowLeft, ArrowRight, Check, Compass, Sparkles, Volume2, VolumeX, X } from 'lucide-react';
import { WORLD_ZONES } from '../../data/littleWorld';
import { useExperience } from '../../context/ExperienceContext';
import { useAmbientAudio } from '../../hooks/useAmbientAudio';
import { useReducedMotion } from '../../hooks/useReducedMotion';

/**
 * Phase 6 UI Overlay: "Akshi's Little World"
 * Handles World Introduction, 4-zone navigation, back-to-island control,
 * glassmorphism interaction message panels, and Phase 7 link.
 */
export default function LittleWorldOverlay() {
  const {
    backToBook,
    enterPromises,
    activeWorldZone,
    visitedWorldZones,
    enterWorldZone,
    exitWorldZone,
    worldMessage,
    clearWorldMessage,
  } = useExperience();
  const { isAudioEnabled, toggleAudio } = useAmbientAudio();
  const prefersReducedMotion = useReducedMotion();

  const containerRef = useRef(null);
  const headerRef = useRef(null);
  const footerRef = useRef(null);

  const currentZone = WORLD_ZONES.find((z) => z.id === activeWorldZone) || null;

  useEffect(() => {
    const ctx = gsap.context(() => {
      const duration = prefersReducedMotion ? 0.05 : 0.9;
      gsap.fromTo(
        headerRef.current,
        { opacity: 0, y: prefersReducedMotion ? 0 : 12 },
        { opacity: 1, y: 0, duration, ease: 'power3.out' }
      );
      gsap.fromTo(
        footerRef.current,
        { opacity: 0, y: prefersReducedMotion ? 0 : 10 },
        { opacity: 1, y: 0, duration, delay: prefersReducedMotion ? 0 : 0.15, ease: 'power3.out' }
      );
    }, containerRef);

    return () => ctx.revert();
  }, [activeWorldZone, prefersReducedMotion]);

  return (
    <div ref={containerRef} className="journey-overlay">
      {/* Top Bar */}
      <header className="welcome-topbar">
        <div className="world-top-left">
          <button
            type="button"
            className="back-world-btn"
            onClick={currentZone ? exitWorldZone : backToBook}
            aria-label={currentZone ? 'Return to Central Island' : 'Back to Memory Book'}
          >
            <ArrowLeft size={15} strokeWidth={1.6} />
            <span>{currentZone ? 'Central Island' : 'Back to Book'}</span>
          </button>

          <span className="world-nav-indicator">
            {currentZone ? `${currentZone.number} / 04` : `${visitedWorldZones.length} / 4 EXPLORED`}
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

      {/* World Introduction or Active Zone Header */}
      <section ref={headerRef} className="journey-hero">
        <div className="hero-ornament is-visible">
          <span className="ornament-line" />
          <Sparkles size={13} strokeWidth={1.5} className="ornament-icon" />
          <span className="ornament-line" />
        </div>

        <h1 className="memories-title">
          {currentZone ? currentZone.title : 'WELCOME TO YOUR LITTLE WORLD'}
        </h1>

        <p className="memories-subtitle">
          {currentZone
            ? currentZone.subtitle
            : 'Konjam sleep, konjam phone, neraya series... and lots of little things that make you YOU! ❤️'}
        </p>

        {currentZone && (
          <div className="world-tap-hint">
            <Compass size={13} strokeWidth={1.5} />
            <span>Tap 3D objects to interact</span>
          </div>
        )}
      </section>

      {/* Playful Glassmorphism Interaction Message Panel */}
      {worldMessage && (
        <div className="world-message-wrap">
          <div
            className="world-message-card"
            style={{ borderColor: `${worldMessage.accentColor}66` }}
            role="status"
          >
            <div className="world-message-head">
              <span className="world-message-title" style={{ color: worldMessage.accentColor }}>
                {worldMessage.title}
              </span>
              <button
                type="button"
                className="world-msg-close"
                onClick={clearWorldMessage}
                aria-label="Dismiss message"
              >
                <X size={14} />
              </button>
            </div>
            <p className="world-message-text">{worldMessage.text}</p>
          </div>
        </div>
      )}

      {/* Bottom 4-Zone Navigation Pills + Phase 7 CTA */}
      <footer ref={footerRef} className="journey-footer">
        <div className="journey-pills" role="navigation" aria-label="Little World areas">
          {WORLD_ZONES.map((zone) => {
            const visited = visitedWorldZones.includes(zone.id);
            return (
              <button
                key={zone.id}
                type="button"
                className={`memory-pill ${activeWorldZone === zone.id ? 'is-active' : ''} ${
                  visited ? 'is-opened' : ''
                }`}
                onClick={() => enterWorldZone(zone.id)}
              >
                <span className="pill-num">{zone.number}</span>
                <span>{zone.title}</span>
                {visited && <Check size={12} className="pill-check" />}
              </button>
            );
          })}
        </div>

        <button
          type="button"
          className="next-chapter-btn"
          onClick={enterPromises}
          aria-label="Enter Our Friendship Promises"
        >
          <span>PROMISE GARDEN</span>
          <ArrowRight size={14} strokeWidth={1.6} className="enter-arrow" />
        </button>
      </footer>
    </div>
  );
}
