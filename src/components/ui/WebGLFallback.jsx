import { useEffect } from 'react';
import { BookOpen, Gift, ImageOff, MailOpen, Sparkles } from 'lucide-react';
import { MEMORIES } from '../../data/memories';
import { JOURNEY_MILESTONES } from '../../data/journey';
import { SPECIAL_QUALITIES } from '../../data/specialQualities';
import {
  WORLD_ZONES,
  SLEEPY_MESSAGES,
  PHONE_APPS,
  LITTLE_THINGS_ITEMS,
} from '../../data/littleWorld';
import { FRIENDSHIP_PROMISES } from '../../data/promises';
import { PHASES, OPENING_STAGES } from '../../config/phases';
import { useExperience } from '../../context/ExperienceContext';

/**
 * Graceful non-WebGL fallback preserving Phase 1–6 navigation,
 * visual identity, memory viewer, milestone panel, quality panel, A–Z book, and Little World.
 */
export default function WebGLFallback() {
  const {
    currentPhase,
    selectMemory,
    selectedMilestoneIndex,
    selectMilestone,
    selectedQualityIndex,
    selectQuality,
    isBookOpen,
    openBook,
    activeWorldZone,
    enterWorldZone,
    showWorldMessage,
    selectedPromiseIndex,
    selectPromise,
    finaleStage,
    openFinalLetter,
    finishEnvelopeOpening,
    openingStage,
    completeOpeningToMainWorld,
  } = useExperience();

  // In non-WebGL fallback, transition 'opening' immediately to 'reading'
  useEffect(() => {
    if (currentPhase === PHASES.FINALE && finaleStage === 'opening') {
      finishEnvelopeOpening();
    }
  }, [currentPhase, finaleStage, finishEnvelopeOpening]);

  return (
    <div className="webgl-fallback" aria-label="Midnight emerald backdrop">
      <div className="fallback-glow fallback-glow--moon" aria-hidden="true" />
      <div className="fallback-glow fallback-glow--center" aria-hidden="true" />

      {currentPhase === PHASES.OPENING && openingStage === OPENING_STAGES.GIFT_BOX && (
        <button
          type="button"
          className="fallback-book-cover"
          onClick={completeOpeningToMainWorld}
        >
          <Gift size={28} strokeWidth={1.4} className="fallback-card-icon" />
          <span className="fallback-book-title">OPEN YOUR GIFT</span>
          <span className="fallback-card-placeholder">Enter Akshi&apos;s World</span>
        </button>
      )}

      {currentPhase === PHASES.MEMORIES && (
        <div className="fallback-gallery">
          {MEMORIES.map((memory, index) => (
            <button
              key={memory.id}
              type="button"
              className="fallback-card"
              onClick={() => selectMemory(index)}
            >
              <div className="fallback-card-frame">
                <ImageOff size={22} strokeWidth={1.4} className="fallback-card-icon" />
                <span className="fallback-card-placeholder">Awaiting memory</span>
              </div>
              <div className="fallback-card-title">
                <Sparkles size={12} strokeWidth={1.5} />
                <span>{memory.title}</span>
              </div>
            </button>
          ))}
        </div>
      )}

      {currentPhase === PHASES.JOURNEY && selectedMilestoneIndex === null && (
        <div className="fallback-journey-grid">
          {JOURNEY_MILESTONES.map((milestone, index) => (
            <button
              key={milestone.id}
              type="button"
              className="fallback-journey-card"
              onClick={() => selectMilestone(index)}
            >
              <span className="fallback-journey-num">{milestone.number}</span>
              <span className="fallback-journey-title">{milestone.title}</span>
            </button>
          ))}
        </div>
      )}

      {currentPhase === PHASES.SPECIAL && selectedQualityIndex === null && (
        <div className="fallback-journey-grid">
          {SPECIAL_QUALITIES.map((quality, index) => (
            <button
              key={quality.id}
              type="button"
              className="fallback-journey-card"
              onClick={() => selectQuality(index)}
            >
              <span className="fallback-journey-num">{quality.letter}</span>
              <span className="fallback-journey-title">{quality.title}</span>
            </button>
          ))}
        </div>
      )}

      {currentPhase === PHASES.BOOK && !isBookOpen && (
        <button
          type="button"
          className="fallback-book-cover"
          onClick={openBook}
        >
          <BookOpen size={28} strokeWidth={1.4} className="fallback-card-icon" />
          <span className="fallback-book-title">26 LITTLE THINGS ABOUT YOU</span>
          <span className="fallback-card-placeholder">Tap to open</span>
        </button>
      )}

      {currentPhase === PHASES.LITTLE_WORLD && activeWorldZone === null && (
        <div className="fallback-journey-grid">
          {WORLD_ZONES.map((zone) => (
            <button
              key={zone.id}
              type="button"
              className="fallback-journey-card"
              onClick={() => enterWorldZone(zone.id)}
            >
              <span className="fallback-journey-num">{zone.number}</span>
              <span className="fallback-journey-title">{zone.title}</span>
            </button>
          ))}
        </div>
      )}

      {currentPhase === PHASES.LITTLE_WORLD && activeWorldZone === 'sleepy-kingdom' && (
        <div className="fallback-journey-grid">
          {SLEEPY_MESSAGES.map((msg, idx) => (
            <button
              key={idx}
              type="button"
              className="fallback-journey-card"
              onClick={() => showWorldMessage('Sleepy Kingdom 😴', msg, '#9670BD')}
            >
              <span className="fallback-journey-num">{`0${idx + 1}`}</span>
              <span className="fallback-journey-title">Tap for Sleepy Note</span>
            </button>
          ))}
        </div>
      )}

      {currentPhase === PHASES.LITTLE_WORLD && activeWorldZone === 'phone-world' && (
        <div className="fallback-journey-grid">
          {PHONE_APPS.map((app) => (
            <button
              key={app.id}
              type="button"
              className="fallback-journey-card"
              onClick={() => showWorldMessage(app.label, app.message, app.color)}
            >
              <span className="fallback-journey-num">APP</span>
              <span className="fallback-journey-title">{app.label}</span>
            </button>
          ))}
        </div>
      )}

      {currentPhase === PHASES.LITTLE_WORLD && activeWorldZone === 'series-cinema' && (
        <div className="fallback-journey-grid">
          <button
            type="button"
            className="fallback-journey-card"
            onClick={() =>
              showWorldMessage(
                'Now Playing 🎬',
                'Episode 1... Episode 2... Episode 10! Have fun binge-watching!',
                '#D69A32'
              )
            }
          >
            <span className="fallback-journey-num">PLAY</span>
            <span className="fallback-journey-title">Cinema Screen</span>
          </button>
          <button
            type="button"
            className="fallback-journey-card"
            onClick={() =>
              showWorldMessage('Popcorn Time 🍿', 'No series marathon is complete without snacks!', '#E85D75')
            }
          >
            <span className="fallback-journey-num">SNACK</span>
            <span className="fallback-journey-title">Popcorn Bucket</span>
          </button>
        </div>
      )}

      {currentPhase === PHASES.LITTLE_WORLD && activeWorldZone === 'little-things' && (
        <div className="fallback-journey-grid">
          {LITTLE_THINGS_ITEMS.map((item) => (
            <button
              key={item.id}
              type="button"
              className="fallback-journey-card"
              onClick={() => showWorldMessage(item.title, item.message, item.color)}
            >
              <span className="fallback-journey-num">★</span>
              <span className="fallback-journey-title">{item.title}</span>
            </button>
          ))}
        </div>
      )}

      {currentPhase === PHASES.PROMISES && selectedPromiseIndex === null && (
        <div className="fallback-journey-grid">
          {FRIENDSHIP_PROMISES.map((promise, index) => (
            <button
              key={promise.id}
              type="button"
              className="fallback-journey-card"
              onClick={() => selectPromise(index)}
            >
              <span className="fallback-journey-num">{promise.number}</span>
              <span className="fallback-journey-title">{promise.title}</span>
            </button>
          ))}
        </div>
      )}

      {currentPhase === PHASES.FINALE && finaleStage === 'closed' && (
        <button
          type="button"
          className="fallback-book-cover"
          onClick={openFinalLetter}
        >
          <MailOpen size={28} strokeWidth={1.4} className="fallback-card-icon" />
          <span className="fallback-book-title">A LETTER FOR AKSHI</span>
          <span className="fallback-card-placeholder">Tap to open</span>
        </button>
      )}
    </div>
  );
}
