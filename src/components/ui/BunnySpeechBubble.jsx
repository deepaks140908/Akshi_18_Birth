import { memo } from 'react';
import { useExperience } from '../../context/ExperienceContext';

/**
 * Lightweight, non-obstructive speech bubble for the BenchBunny3D companion.
 * Reveals words progressively in sync with the pre-generated local voice clip
 * or clearly reports if the audio could not be played.
 */
const BunnySpeechBubble = memo(function BunnySpeechBubble() {
  const { bunnySpeech } = useExperience();

  if (!bunnySpeech || !bunnySpeech.visible) return null;

  const text = bunnySpeech.error
    ? bunnySpeech.error
    : bunnySpeech.words.slice(0, bunnySpeech.revealedCount).join(' ');

  return (
    <div className="bunny-speech-wrap" role="status" aria-live="polite">
      <div className={`bunny-speech-pill ${bunnySpeech.error ? 'is-error' : ''}`}>
        <span className="bunny-speech-badge" aria-hidden="true">
          🐰
        </span>
        <span className="bunny-speech-text">{text}</span>
      </div>
    </div>
  );
});

export default BunnySpeechBubble;
