import { useEffect, useRef } from 'react';
import gsap from 'gsap';
import { ArrowLeft, ArrowRight, BookOpen, Sparkles, Volume2, VolumeX } from 'lucide-react';
import { useExperience } from '../../context/ExperienceContext';
import { useAmbientAudio } from '../../hooks/useAmbientAudio';
import { useReducedMotion } from '../../hooks/useReducedMotion';

/**
 * Phase 5 UI Overlay when the 3D Memory Book is closed.
 * Displays title, subtitle, back navigation to Phase 4, Open Book CTA, and Phase 6 link.
 */
export default function BookOverlay() {
  const { backToSpecial, enterLittleWorld, isBookOpen, openBook } = useExperience();
  const { isAudioEnabled, toggleAudio } = useAmbientAudio();
  const prefersReducedMotion = useReducedMotion();

  const containerRef = useRef(null);
  const headerRef = useRef(null);
  const footerRef = useRef(null);

  useEffect(() => {
    if (isBookOpen) return undefined;
    const ctx = gsap.context(() => {
      const duration = prefersReducedMotion ? 0.05 : 1.0;
      const delay = prefersReducedMotion ? 0 : 0.45;

      gsap.fromTo(
        headerRef.current,
        { opacity: 0, y: prefersReducedMotion ? 0 : 14 },
        { opacity: 1, y: 0, duration, delay, ease: 'power3.out' }
      );
      gsap.fromTo(
        footerRef.current,
        { opacity: 0, y: prefersReducedMotion ? 0 : 12 },
        { opacity: 1, y: 0, duration, delay: delay + 0.2, ease: 'power3.out' }
      );
    }, containerRef);

    return () => ctx.revert();
  }, [isBookOpen, prefersReducedMotion]);

  if (isBookOpen) return null;

  return (
    <div ref={containerRef} className="journey-overlay">
      {/* Top Navigation */}
      <header className="welcome-topbar">
        <button
          type="button"
          className="back-world-btn"
          onClick={backToSpecial}
          aria-label="Back to Special Qualities"
        >
          <ArrowLeft size={15} strokeWidth={1.6} />
          <span>Back to Special</span>
        </button>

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

      {/* Section Heading & Subtitle */}
      <section ref={headerRef} className="journey-hero">
        <div className="hero-ornament is-visible">
          <span className="ornament-line" />
          <Sparkles size={13} strokeWidth={1.5} className="ornament-icon" />
          <span className="ornament-line" />
        </div>

        <h1 className="memories-title">26 LITTLE THINGS ABOUT YOU</h1>

        <p className="memories-subtitle">
          A little book filled with all the reasons you&apos;re special, Akshi.
        </p>
      </section>

      {/* Bottom Open Book CTA + Next Chapter CTA */}
      <footer ref={footerRef} className="journey-footer">
        <button
          type="button"
          className="enter-world-btn"
          onClick={openBook}
          aria-label="Open the memory book"
        >
          <BookOpen size={15} strokeWidth={1.6} />
          <span>OPEN THE BOOK</span>
        </button>

        <button
          type="button"
          className="next-chapter-btn"
          onClick={enterLittleWorld}
          aria-label="Enter Akshi's Little World"
        >
          <span>AKSHI&apos;S LITTLE WORLD</span>
          <ArrowRight size={14} strokeWidth={1.6} className="enter-arrow" />
        </button>
      </footer>
    </div>
  );
}
