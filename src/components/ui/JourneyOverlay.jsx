import { useEffect, useRef } from 'react';
import gsap from 'gsap';
import { ArrowLeft, ArrowRight, Sparkles, Volume2, VolumeX } from 'lucide-react';
import { JOURNEY_MILESTONES } from '../../data/journey';
import { useExperience } from '../../context/ExperienceContext';
import { useAmbientAudio } from '../../hooks/useAmbientAudio';
import { useReducedMotion } from '../../hooks/useReducedMotion';

/**
 * Phase 3 UI Overlay: "HOW OUR LITTLE STORY BEGAN"
 * Displays the timeline heading, back navigation to Phase 2,
 * interactive milestone selector pills, and transition to Phase 4.
 */
export default function JourneyOverlay() {
  const {
    backToMemories,
    enterSpecial,
    selectedMilestoneIndex,
    journeyStationIndex,
    isTrainTravelling,
    selectMilestone,
  } = useExperience();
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
          onClick={backToMemories}
          aria-label="Back to Memories"
        >
          <ArrowLeft size={15} strokeWidth={1.6} />
          <span>Back to Memories</span>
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
        className={`journey-hero ${selectedMilestoneIndex !== null ? 'is-compact' : ''}`}
      >
        <div className="hero-ornament is-visible">
          <span className="ornament-line" />
          <Sparkles size={13} strokeWidth={1.5} className="ornament-icon" />
          <span className="ornament-line" />
        </div>

        <h1 className="memories-title">
          {journeyStationIndex === -1
            ? 'OUR FRIENDSHIP JOURNEY ❤️'
            : 'HOW OUR LITTLE STORY BEGAN'}
        </h1>

        <p className="memories-subtitle">
          {journeyStationIndex === -1
            ? 'Every beautiful journey has a beginning...'
            : 'Some beautiful bonds begin with the simplest moments.'}
        </p>
      </section>

      {/* Bottom Timeline Selector + Start / Next Chapter CTA */}
      <footer
        ref={footerRef}
        className={`journey-footer ${selectedMilestoneIndex !== null ? 'is-hidden' : ''}`}
      >
        {journeyStationIndex === -1 ? (
          <button
            type="button"
            className="next-chapter-btn"
            disabled={isTrainTravelling}
            onClick={() => selectMilestone(0)}
            aria-label="Start Our Journey"
          >
            <span>{isTrainTravelling ? 'DEPARTING...' : 'START OUR JOURNEY'}</span>
            <ArrowRight size={15} strokeWidth={1.8} className="enter-arrow" />
          </button>
        ) : (
          <>
            <div className="journey-pills" role="navigation" aria-label="Friendship milestones">
              {JOURNEY_MILESTONES.map((milestone, index) => (
                <button
                  key={milestone.id}
                  type="button"
                  disabled={isTrainTravelling}
                  className={`memory-pill ${
                    (selectedMilestoneIndex ?? journeyStationIndex) === index ? 'is-active' : ''
                  }`}
                  onClick={() => selectMilestone(index)}
                >
                  <span className="pill-num">{milestone.number}</span>
                  <span>{milestone.title}</span>
                </button>
              ))}
            </div>

            <button
              type="button"
              className="next-chapter-btn"
              onClick={enterSpecial}
              aria-label="Continue to Why You're So Special"
            >
              <span>WHY YOU&apos;RE SPECIAL</span>
              <ArrowRight size={14} strokeWidth={1.6} className="enter-arrow" />
            </button>
          </>
        )}
      </footer>
    </div>
  );
}
