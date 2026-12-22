import { useEffect, useRef } from 'react';
import gsap from 'gsap';
import { ArrowLeft, ArrowRight, Sparkles, Volume2, VolumeX } from 'lucide-react';
import { SPECIAL_QUALITIES } from '../../data/specialQualities';
import { useExperience } from '../../context/ExperienceContext';
import { useAmbientAudio } from '../../hooks/useAmbientAudio';
import { useReducedMotion } from '../../hooks/useReducedMotion';

/**
 * Phase 4 UI Overlay: "WHY YOU'RE SO SPECIAL"
 * Displays heading, subtitle, back navigation to Phase 3,
 * interactive quality selector pills, and transition to Phase 5.
 */
export default function SpecialOverlay() {
  const { backToJourney, enterBook, selectedQualityIndex, museumStage, selectQuality } =
    useExperience();
  const isMuseumBusy =
    museumStage === 'ENTERING' || museumStage === 'WALKING' || museumStage === 'EXITING';
  const { isAudioEnabled, toggleAudio } = useAmbientAudio();
  const prefersReducedMotion = useReducedMotion();

  const containerRef = useRef(null);
  const headerRef = useRef(null);
  const footerRef = useRef(null);

  useEffect(() => {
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
  }, [prefersReducedMotion]);

  return (
    <div ref={containerRef} className="journey-overlay">
      {/* Top Navigation */}
      <header className="welcome-topbar">
        <button
          type="button"
          className="back-world-btn"
          onClick={backToJourney}
          aria-label="Back to Journey"
        >
          <ArrowLeft size={15} strokeWidth={1.6} />
          <span>Back to Journey</span>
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
      <section
        ref={headerRef}
        className={`journey-hero ${museumStage !== 'EXTERIOR' ? 'is-compact' : ''} ${
          museumStage !== 'EXTERIOR' && selectedQualityIndex === 4 ? 'is-support-view' : ''
        }`}
      >
        <div className="hero-ornament is-visible">
          <span className="ornament-line" />
          <Sparkles size={13} strokeWidth={1.5} className="ornament-icon" />
          <span className="ornament-line" />
        </div>

        <h1 className="memories-title">THE MAGICAL FRIENDSHIP MUSEUM</h1>

        <p className="memories-subtitle">
          Why You&apos;re So Special — There are so many little things that make you, YOU.
        </p>
      </section>

      {/* Bottom Quality Selector + Next Chapter CTA */}
      <footer
        ref={footerRef}
        className={`journey-footer ${museumStage !== 'EXTERIOR' ? 'is-hidden' : ''}`}
      >
        <div className="journey-pills" role="navigation" aria-label="Special qualities">
          {SPECIAL_QUALITIES.map((quality, index) => (
            <button
              key={quality.id}
              type="button"
              disabled={isMuseumBusy}
              className={`memory-pill ${selectedQualityIndex === index ? 'is-active' : ''}`}
              onClick={() => selectQuality(index)}
            >
              <span className="pill-num">{quality.letter}</span>
              <span>{quality.title}</span>
            </button>
          ))}
        </div>

        <button
          type="button"
          className="next-chapter-btn"
          onClick={enterBook}
          aria-label="Open 26 Little Things About You"
        >
          <span>26 LITTLE THINGS</span>
          <ArrowRight size={14} strokeWidth={1.6} className="enter-arrow" />
        </button>
      </footer>
    </div>
  );
}
