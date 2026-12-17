import { useEffect, useState } from 'react';
import { ArrowLeft, RotateCcw, Sparkles } from 'lucide-react';
import { useExperience } from '../../context/ExperienceContext';
import { playGiftPortal, playStarChime } from '../../utils/soundEffects';

const BALLOONS = [
  { left: '10%', delay: '0s', color: '#E7CC91' },
  { left: '24%', delay: '0.8s', color: '#722D42' },
  { left: '74%', delay: '0.4s', color: '#C58C86' },
  { left: '88%', delay: '1.1s', color: '#F4DFA9' },
];

const FALLING_PETALS = [
  { left: '8%', delay: '0s', kind: 'petal' },
  { left: '19%', delay: '0.7s', kind: 'confetti' },
  { left: '31%', delay: '1.4s', kind: 'petal' },
  { left: '44%', delay: '0.3s', kind: 'confetti' },
  { left: '57%', delay: '1.1s', kind: 'petal' },
  { left: '68%', delay: '0.5s', kind: 'confetti' },
  { left: '81%', delay: '1.6s', kind: 'petal' },
  { left: '91%', delay: '0.9s', kind: 'confetti' },
];

/**
 * Phase 12 – Grand Cinematic Birthday Finale ("ONE LAST SURPRISE ✨").
 * Sequence: Fade to darkness -> 3D cake rises -> candles light one by one ->
 * golden fireworks, balloons, rose petals & confetti -> heartfelt closing message.
 */
export default function GrandFinaleOverlay() {
  const { isGrandFinaleOpen, closeGrandFinale, isAudioEnabled, perfSettings } =
    useExperience();
  const [litCount, setLitCount] = useState(0);
  const [showFireworks, setShowFireworks] = useState(false);
  const [showMessage, setShowMessage] = useState(false);
  const [goldenGlow, setGoldenGlow] = useState(false);
  const [replaySeed, setReplaySeed] = useState(0);

  useEffect(() => {
    if (!isGrandFinaleOpen) return undefined;

    const timers = [];
    if (perfSettings.reducedMotion) {
      timers.push(
        setTimeout(() => {
          setLitCount(5);
          setShowFireworks(true);
          setShowMessage(true);
          setGoldenGlow(true);
        }, 0)
      );
      return () => timers.forEach(clearTimeout);
    }

    // Illuminate 5 champagne-gold candles one by one
    for (let i = 1; i <= 5; i += 1) {
      timers.push(
        setTimeout(() => {
          setLitCount(i);
          playStarChime(isAudioEnabled);
        }, 700 + i * 380)
      );
    }

    timers.push(
      setTimeout(() => {
        setShowFireworks(true);
        playGiftPortal(isAudioEnabled);
      }, 2800)
    );

    timers.push(
      setTimeout(() => {
        setShowMessage(true);
      }, 3300)
    );

    timers.push(
      setTimeout(() => {
        setGoldenGlow(true);
      }, 4200)
    );

    return () => timers.forEach(clearTimeout);
  }, [isGrandFinaleOpen, replaySeed, isAudioEnabled, perfSettings.reducedMotion]);

  if (!isGrandFinaleOpen) return null;

  return (
    <div
      key={replaySeed}
      className={`grand-finale-screen ${goldenGlow ? 'has-golden-glow' : ''}`}
      role="dialog"
      aria-modal="true"
      aria-label="Grand Birthday Finale"
    >
      {/* Golden Fireworks */}
      {showFireworks && (
        <div className="gf-fireworks" aria-hidden="true">
          <span className="gf-burst b1" />
          <span className="gf-burst b2" />
          <span className="gf-burst b3" />
        </div>
      )}

      {/* Rising Balloons */}
      {showFireworks && (
        <div className="gf-balloons" aria-hidden="true">
          {BALLOONS.map((b, idx) => (
            <span
              key={idx}
              className="gf-balloon"
              style={{
                left: b.left,
                animationDelay: b.delay,
                backgroundColor: b.color,
              }}
            />
          ))}
        </div>
      )}

      {/* Falling Rose Petals & Golden Confetti */}
      {showFireworks && (
        <div className="gf-fall-layer" aria-hidden="true">
          {FALLING_PETALS.map((p, idx) => (
            <span
              key={idx}
              className={`gf-fall-item is-${p.kind}`}
              style={{ left: p.left, animationDelay: p.delay }}
            />
          ))}
        </div>
      )}

      <div className="gf-content">
        {/* Realistic 3D-Styled Multi-Tier Birthday Cake */}
        <div className="gf-cake-stage" aria-hidden="true">
          <div className="gf-candles-row">
            {[0, 1, 2, 3, 4].map((idx) => (
              <div key={idx} className="gf-candle">
                <span className={`gf-flame ${idx < litCount ? 'is-lit' : ''}`} />
                <span className="gf-candle-stick" />
              </div>
            ))}
          </div>
          <div className="gf-cake-tier top" />
          <div className="gf-cake-tier mid" />
          <div className="gf-cake-tier base" />
          <div className="gf-cake-plate" />
        </div>

        {/* Heartfelt Closing Message */}
        <div className={`gf-message-block ${showMessage ? 'is-visible' : ''}`}>
          <span className="gf-eyebrow">
            <Sparkles size={13} /> GRAND BIRTHDAY FINALE
          </span>
          <h1 className="gf-title">HAPPY BIRTHDAY, AKSHI! ❤️</h1>
          <p className="gf-subtitle">Keep smiling. Keep shining. Stay the same!</p>
          <p className="gf-signature">Your Forever Friend ❤️</p>
        </div>

        {/* Controls */}
        <div className="gf-actions">
          <button
            type="button"
            className="back-world-btn"
            onClick={closeGrandFinale}
          >
            <ArrowLeft size={15} />
            <span>Back to Explore</span>
          </button>

          <button
            type="button"
            className="enter-world-btn"
            onClick={() => setReplaySeed((s) => s + 1)}
          >
            <RotateCcw size={15} />
            <span>Replay Finale</span>
          </button>
        </div>
      </div>
    </div>
  );
}
