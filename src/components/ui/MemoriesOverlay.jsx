import { useEffect, useRef } from 'react';
import gsap from 'gsap';
import { ArrowLeft, ArrowRight, Sparkles, Volume2, VolumeX } from 'lucide-react';
import { MEMORIES } from '../../data/memories';
import { useExperience } from '../../context/ExperienceContext';
import { useAmbientAudio } from '../../hooks/useAmbientAudio';
import { useReducedMotion } from '../../hooks/useReducedMotion';

/**
 * Phase 2 UI Overlay: "OUR LITTLE MEMORIES"
 * Provides minimal editorial typography, back-to-world control,
 * quick-access memory pills, and transition to Phase 3.
 */
export default function MemoriesOverlay() {
  const {
    backToWorld,
    enterJourney,
    selectedMemoryIndex,
    rabbitState,
    rabbitTargetIndex,
    requestMemory,
  } = useExperience();
  const { isAudioEnabled, toggleAudio } = useAmbientAudio();
  const prefersReducedMotion = useReducedMotion();

  const containerRef = useRef(null);
  const headerRef = useRef(null);
  const footerRef = useRef(null);

  useEffect(() => {
    const ctx = gsap.context(() => {
      const duration = prefersReducedMotion ? 0.05 : 1.0;
      const delay = prefersReducedMotion ? 0 : 0.55;

      gsap.fromTo(
        headerRef.current,
        { opacity: 0, y: prefersReducedMotion ? 0 : 14 },
        { opacity: 1, y: 0, duration, delay, ease: 'power3.out' }
      );
      gsap.fromTo(
        footerRef.current,
        { opacity: 0, y: prefersReducedMotion ? 0 : 12 },
        { opacity: 1, y: 0, duration, delay: delay + 0.25, ease: 'power3.out' }
      );
    }, containerRef);

    return () => ctx.revert();
  }, [prefersReducedMotion]);

  return (
    <div
      ref={containerRef}
      className={`memories-overlay ${selectedMemoryIndex !== null ? 'is-dimmed' : ''}`}
    >
      {/* Top Navigation */}
      <header className="welcome-topbar">
        <button
          type="button"
          className="back-world-btn"
          onClick={backToWorld}
          aria-label="Back to World"
        >
          <ArrowLeft size={15} strokeWidth={1.6} />
          <span>Back to World</span>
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

      {/* Section Heading & Introductory Text */}
      <section ref={headerRef} className="memories-hero">
        <div className="hero-ornament is-visible">
          <span className="ornament-line" />
          <Sparkles size={13} strokeWidth={1.5} className="ornament-icon" />
          <span className="ornament-line" />
        </div>

        <h1 className="memories-title">OUR LITTLE MEMORIES</h1>

        <p className="memories-subtitle">
          Every little moment becomes a beautiful memory when shared with the right people.
        </p>
      </section>

      {/* Bottom Memory Selector Pills + Next Chapter CTA */}
      <footer ref={footerRef} className="memories-footer">
        {rabbitState !== 'IDLE' && rabbitState !== 'VIEWER_OPEN' && (
          <p className="voice-fallback-note" role="status">
            {rabbitState === 'RETURNING_CURRENT_PHOTO' ||
            rabbitState === 'PLACING_CURRENT_PHOTO' ||
            rabbitState === 'RETURNING_TO_IDLE'
              ? '🐰 Returning your memory to the meadow...'
              : '🐰 A little rabbit is bringing your memory to you...'}
          </p>
        )}
        <div className="memory-pills" role="navigation" aria-label="Memory frames">
          {MEMORIES.map((memory, index) => (
            <button
              key={memory.id}
              type="button"
              className={`memory-pill ${
                selectedMemoryIndex === index || rabbitTargetIndex === index ? 'is-active' : ''
              }`}
              disabled={rabbitState !== 'IDLE'}
              onClick={() => requestMemory(index)}
            >
              {memory.title}
            </button>
          ))}
        </div>

        <button
          type="button"
          className="next-chapter-btn"
          onClick={enterJourney}
          aria-label="Continue to Our Friendship Journey"
        >
          <span>OUR STORY</span>
          <ArrowRight size={14} strokeWidth={1.6} className="enter-arrow" />
        </button>
      </footer>
    </div>
  );
}
