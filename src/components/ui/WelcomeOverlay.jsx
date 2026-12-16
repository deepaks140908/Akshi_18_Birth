import { useEffect, useRef } from 'react';
import gsap from 'gsap';
import { Sparkles, Volume2, VolumeX, Compass, ArrowRight, RotateCcw } from 'lucide-react';
import { useAmbientAudio } from '../../hooks/useAmbientAudio';
import { useExperience } from '../../context/ExperienceContext';
import { useReducedMotion } from '../../hooks/useReducedMotion';

/**
 * Minimal, cinematic welcome overlay.
 * Preserves full focus on the 3D emerald gift box and midnight sky
 * while offering a Replay Celebration option.
 */
export default function WelcomeOverlay() {
  const containerRef = useRef(null);
  const ornamentRef = useRef(null);
  const titleRef = useRef(null);
  const subtitleRef = useRef(null);
  const footerRef = useRef(null);
  const { isAudioEnabled, toggleAudio } = useAmbientAudio();
  const { enterWorld, replayBirthdayOpening } = useExperience();
  const prefersReducedMotion = useReducedMotion();

  useEffect(() => {
    const ctx = gsap.context(() => {
      const dur = prefersReducedMotion ? 0.05 : 1.1;
      const tl = gsap.timeline({
        defaults: { ease: 'power3.out' },
        delay: prefersReducedMotion ? 0 : 0.45,
      });

      tl.fromTo(
        ornamentRef.current,
        { opacity: 0, y: prefersReducedMotion ? 0 : -12, scaleX: prefersReducedMotion ? 1 : 0.8 },
        { opacity: 1, y: 0, scaleX: 1, duration: dur }
      )
        .fromTo(
          titleRef.current,
          { opacity: 0, y: prefersReducedMotion ? 0 : 18, letterSpacing: '0.38em' },
          { opacity: 1, y: 0, letterSpacing: '0.28em', duration: prefersReducedMotion ? 0.05 : 1.4 },
          prefersReducedMotion ? 0 : '-=0.7'
        )
        .fromTo(
          subtitleRef.current,
          { opacity: 0, y: prefersReducedMotion ? 0 : 14 },
          { opacity: 1, y: 0, duration: dur },
          prefersReducedMotion ? 0 : '-=0.85'
        )
        .fromTo(
          footerRef.current,
          { opacity: 0, y: prefersReducedMotion ? 0 : 12 },
          { opacity: 1, y: 0, duration: dur },
          prefersReducedMotion ? 0 : '-=0.6'
        );
    }, containerRef);

    return () => ctx.revert();
  }, [prefersReducedMotion]);

  return (
    <div ref={containerRef} className="welcome-overlay">
      {/* Top Bar */}
      <header className="welcome-topbar">
        <div className="world-top-left">
          <div className="brand-mark">
            <span className="brand-dot" aria-hidden="true" />
            <span className="brand-label">CHAPTER I</span>
          </div>
          <button
            type="button"
            className="back-world-btn"
            onClick={replayBirthdayOpening}
            aria-label="Replay Birthday Celebration"
          >
            <RotateCcw size={13} strokeWidth={1.6} />
            <span>Replay Celebration</span>
          </button>
        </div>

        <button
          type="button"
          className="audio-toggle"
          onClick={toggleAudio}
          aria-label={isAudioEnabled ? 'Mute ambient sound' : 'Play ambient sound'}
          title={isAudioEnabled ? 'Mute ambient sound' : 'Play ambient sound'}
        >
          {isAudioEnabled ? <Volume2 size={16} strokeWidth={1.6} /> : <VolumeX size={16} strokeWidth={1.6} />}
          <span>{isAudioEnabled ? 'Sound On' : 'Sound Off'}</span>
        </button>
      </header>

      {/* Hero Editorial Typography */}
      <main className="welcome-hero">
        <div ref={ornamentRef} className="hero-ornament">
          <span className="ornament-line" />
          <Sparkles size={14} strokeWidth={1.5} className="ornament-icon" />
          <span className="ornament-line" />
        </div>

        <h1 ref={titleRef} className="hero-title">
          A LITTLE WORLD MADE FOR YOU
        </h1>

        <p ref={subtitleRef} className="hero-subtitle">
          Someone special deserves something special.
        </p>
      </main>

      {/* Navigation to Phase 2 + Interactive Hint */}
      <footer ref={footerRef} className="welcome-footer">
        <button
          type="button"
          className="enter-world-btn"
          onClick={enterWorld}
        >
          <span>ENTER YOUR WORLD</span>
          <ArrowRight size={15} strokeWidth={1.6} className="enter-arrow" />
        </button>

        <div className="explore-hint">
          <Compass size={14} strokeWidth={1.5} className="hint-icon" />
          <span>Move gently to explore</span>
        </div>
      </footer>
    </div>
  );
}
