import { useEffect, useRef, useState } from 'react';
import { playStarChime } from '../../utils/soundEffects';

const VOICE_SRC = '/audio/happy-birthday-akshi.mp3';

/**
 * Plays the pre-generated Indian English female voice announcement
 * ("Happy Birthday, Akshi!") once per cake-cutting sequence, ~500ms after
 * the cake slice visibly separates.
 */
export default function BirthdayVoiceAnnouncement({
  cakeCutDone,
  isActiveStage,
  isAudioEnabled,
  onAnnouncementStart,
  onAnnouncementEnd,
}) {
  const audioRef = useRef(null);
  const hasPlayedRef = useRef(false);
  const [errorNote, setErrorNote] = useState(null);

  // Preload single audio instance on mount
  useEffect(() => {
    const audio = new Audio(VOICE_SRC);
    audio.preload = 'auto';
    audio.volume = 0.92;
    audioRef.current = audio;

    return () => {
      audio.pause();
      audio.src = '';
      audioRef.current = null;
    };
  }, []);

  // Reset guard when cake-cutting is replayed
  useEffect(() => {
    if (!cakeCutDone) {
      hasPlayedRef.current = false;
      if (audioRef.current) {
        audioRef.current.pause();
        audioRef.current.currentTime = 0;
      }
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
        // Respect mute setting: show celebratory sparkle, do not force-enable sound
        innerTimer = setTimeout(() => {
          onAnnouncementEnd?.();
        }, 1100);
        return;
      }

      const audio = audioRef.current;
      if (!audio) {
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
        playStarChime(true);
        onAnnouncementEnd?.();
      };

      audio.onended = finish;
      audio.onerror = () => {
        setErrorNote('Could not load voice greeting — continuing to your gift.');
        finish();
      };

      audio.currentTime = 0;
      const playPromise = audio.play();
      if (playPromise && typeof playPromise.catch === 'function') {
        playPromise.catch(() => {
          setErrorNote('Tap Sound On to hear the voice greeting — continuing to your gift.');
          finish();
        });
      }

      // Safety fallback in case onended never fires on some mobile browsers
      innerTimer = setTimeout(finish, 4500);
    }, 1500);

    return () => {
      clearTimeout(startTimer);
      if (innerTimer) clearTimeout(innerTimer);
      if (audioRef.current) {
        audioRef.current.onended = null;
        audioRef.current.onerror = null;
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
