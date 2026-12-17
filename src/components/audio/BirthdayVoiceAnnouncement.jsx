import { useEffect, useRef, useState } from 'react';
import { playStarChime } from '../../utils/soundEffects';
import { duckBackgroundMusic, getBirthdayVoiceState } from '../../utils/audioEngine';

/**
 * Plays the pre-generated Indian English female voice announcement
 * ("Happy Birthday, Akshi!") once per cake-cutting sequence, ~500ms after
 * the cake slice visibly separates.
 * Uses the singleton HTMLAudioElement from audioEngine so it is preloaded,
 * unlocked on user gesture, and never cut off or duplicated.
 */
export default function BirthdayVoiceAnnouncement({
  cakeCutDone,
  isActiveStage,
  isAudioEnabled,
  onAnnouncementStart,
  onAnnouncementEnd,
}) {
  const hasPlayedRef = useRef(false);
  const [errorNote, setErrorNote] = useState(null);

  // Preload on mount
  useEffect(() => {
    getBirthdayVoiceState();
  }, []);

  // Reset guard when cake-cutting is replayed
  useEffect(() => {
    if (!cakeCutDone) {
      hasPlayedRef.current = false;
      const { audio } = getBirthdayVoiceState();
      if (audio) {
        audio.pause();
        audio.currentTime = 0;
      }
      duckBackgroundMusic(false);
      const id = setTimeout(() => setErrorNote(null), 0);
      return () => clearTimeout(id);
    }
    return undefined;
  }, [cakeCutDone]);

  // Trigger after slice separation (~1000ms) + 500ms celebratory pause
  useEffect(() => {
    if (!cakeCutDone || !isActiveStage || hasPlayedRef.current) {
      return undefined;
    }

    hasPlayedRef.current = true;
    let innerTimer = null;

    const startTimer = setTimeout(() => {
      onAnnouncementStart?.();

      if (!isAudioEnabled) {
        innerTimer = setTimeout(() => {
          onAnnouncementEnd?.();
        }, 1100);
        return;
      }

      const { audio, error } = getBirthdayVoiceState();
      if (!audio || error) {
        setErrorNote('Voice greeting unavailable — continuing to your gift.');
        onAnnouncementEnd?.();
        return;
      }

      let finished = false;
      const finish = () => {
        if (finished) return;
        finished = true;
        if (innerTimer) clearTimeout(innerTimer);
        audio.onended = null;
        audio.onerror = null;
        duckBackgroundMusic(false);
        playStarChime(true);
        onAnnouncementEnd?.();
      };

      audio.onended = finish;
      audio.onerror = () => {
        setErrorNote('Could not load voice greeting — continuing to your gift.');
        finish();
      };

      duckBackgroundMusic(true);
      audio.muted = false;
      audio.volume = 1.0;
      audio.currentTime = 0;

      const playPromise = audio.play();
      if (playPromise && typeof playPromise.catch === 'function') {
        playPromise.catch(() => {
          setErrorNote('Tap Sound On to hear the voice greeting — continuing to your gift.');
          finish();
        });
      }

      innerTimer = setTimeout(finish, 4500);
    }, 1500);

    return () => {
      clearTimeout(startTimer);
      if (innerTimer) clearTimeout(innerTimer);
      const { audio } = getBirthdayVoiceState();
      if (audio) {
        audio.onended = null;
        audio.onerror = null;
      }
    };
  }, [cakeCutDone, isActiveStage, isAudioEnabled, onAnnouncementStart, onAnnouncementEnd]);

  if (!errorNote) return null;

  return (
    <p className="voice-fallback-note" role="status">
      {errorNote}
    </p>
  );
}
