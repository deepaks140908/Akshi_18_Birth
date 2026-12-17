import { useEffect, useCallback, useMemo } from 'react';
import { PHASES } from '../config/phases';
import { useExperience } from '../context/ExperienceContext';
import {
  MOOD_PROFILES,
  setBackgroundMood,
  startBackgroundMusic,
  stopBackgroundMusic,
  unlockBirthdayVoice,
} from '../utils/audioEngine';

const AUDIO_PREF_KEY = 'akshi_audio_pref_session';

function getMoodForPhase(currentPhase, finaleStage) {
  if (currentPhase === PHASES.OPENING || currentPhase === PHASES.WELCOME) return 'opening';
  if (currentPhase === PHASES.FINALE) {
    if (finaleStage === 'celebration' || finaleStage === 'grand_finale') return 'finale';
    return 'letter';
  }
  return 'exploration';
}

/**
 * React hook wrapping the singleton audioEngine so background music
 * never stops or duplicates across section/overlay unmounts.
 * Never autoplays before explicit user interaction.
 */
export function useAmbientAudio() {
  const { isAudioEnabled, setIsAudioEnabled, currentPhase, finaleStage } = useExperience();

  const moodKey = useMemo(
    () => getMoodForPhase(currentPhase, finaleStage),
    [currentPhase, finaleStage]
  );
  const currentMoodLabel = MOOD_PROFILES[moodKey].label;

  useEffect(() => {
    setBackgroundMood(moodKey);
  }, [moodKey]);

  const toggleAudio = useCallback(() => {
    unlockBirthdayVoice();
    if (isAudioEnabled) {
      stopBackgroundMusic();
      setIsAudioEnabled(false);
      try {
        window.sessionStorage.setItem(AUDIO_PREF_KEY, 'muted');
      } catch {
        // Ignore storage errors
      }
    } else {
      startBackgroundMusic(moodKey);
      setIsAudioEnabled(true);
      try {
        window.sessionStorage.setItem(AUDIO_PREF_KEY, 'playing');
      } catch {
        // Ignore storage errors
      }
    }
  }, [isAudioEnabled, setIsAudioEnabled, moodKey]);

  return { isAudioEnabled, toggleAudio, currentMoodLabel, moodKey };
}
