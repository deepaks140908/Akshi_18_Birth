import { useEffect, useRef, useCallback, useMemo } from 'react';
import { PHASES } from '../config/phases';
import { useExperience } from '../context/ExperienceContext';

const AUDIO_PREF_KEY = 'akshi_audio_pref_session';

const MOOD_PROFILES = {
  opening: {
    label: 'Celebration Prelude',
    freqs: [146.83, 220.0, 293.66, 369.99], // Warm D major
    cutoff: 680,
  },
  exploration: {
    label: 'Midnight Gala Pad',
    freqs: [130.81, 196.0, 246.94, 329.63], // Soft Cmaj9
    cutoff: 580,
  },
  letter: {
    label: 'Heartfelt Whisper',
    freqs: [164.81, 246.94, 329.63, 415.3], // Intimate Emaj7
    cutoff: 520,
  },
  finale: {
    label: 'Golden Birthday Finale',
    freqs: [146.83, 220.0, 329.63, 440.0], // Radiant Dsus2/maj9
    cutoff: 760,
  },
};

function getMoodForPhase(currentPhase, finaleStage) {
  if (currentPhase === PHASES.OPENING || currentPhase === PHASES.WELCOME) return 'opening';
  if (currentPhase === PHASES.FINALE) {
    if (finaleStage === 'celebration' || finaleStage === 'grand_finale') return 'finale';
    return 'letter';
  }
  return 'exploration';
}

/**
 * Lightweight procedural Web Audio ambient player.
 * Smoothly transitions harmonic mood across opening, exploration, letter, and finale.
 * Never autoplays before user interaction; remembers preference during the session.
 */
export function useAmbientAudio() {
  const { isAudioEnabled, setIsAudioEnabled, currentPhase, finaleStage } = useExperience();
  const ctxRef = useRef(null);
  const gainRef = useRef(null);
  const filterRef = useRef(null);
  const oscsRef = useRef([]);

  const moodKey = useMemo(
    () => getMoodForPhase(currentPhase, finaleStage),
    [currentPhase, finaleStage]
  );
  const currentMoodLabel = MOOD_PROFILES[moodKey].label;

  const stopAudio = useCallback(() => {
    if (gainRef.current && ctxRef.current) {
      const now = ctxRef.current.currentTime;
      gainRef.current.gain.cancelScheduledValues(now);
      gainRef.current.gain.setTargetAtTime(0.0001, now, 0.4);
    }
  }, []);

  const startAudio = useCallback(() => {
    const profile = MOOD_PROFILES[moodKey] || MOOD_PROFILES.opening;

    if (!ctxRef.current) {
      const AudioCtx = window.AudioContext || window.webkitAudioContext;
      if (!AudioCtx) return;
      const ctx = new AudioCtx();
      const masterGain = ctx.createGain();
      masterGain.gain.value = 0.0001;

      const filter = ctx.createBiquadFilter();
      filter.type = 'lowpass';
      filter.frequency.value = profile.cutoff;
      filter.Q.value = 0.7;

      masterGain.connect(filter);
      filter.connect(ctx.destination);

      oscsRef.current = profile.freqs.map((freq, idx) => {
        const osc = ctx.createOscillator();
        osc.type = idx % 2 === 0 ? 'sine' : 'triangle';
        osc.frequency.value = freq;
        osc.detune.value = (idx - 1.5) * 4;

        const oscGain = ctx.createGain();
        oscGain.gain.value = 0.22 / profile.freqs.length;

        osc.connect(oscGain);
        oscGain.connect(masterGain);
        osc.start();
        return osc;
      });

      ctxRef.current = ctx;
      gainRef.current = masterGain;
      filterRef.current = filter;
    }

    if (ctxRef.current.state === 'suspended') {
      ctxRef.current.resume().catch(() => {});
    }

    const now = ctxRef.current.currentTime;
    gainRef.current.gain.cancelScheduledValues(now);
    gainRef.current.gain.setTargetAtTime(0.14, now, 0.8);
  }, [moodKey]);

  // Smoothly retune harmonic mood when phase changes while audio is active
  useEffect(() => {
    if (!isAudioEnabled || !ctxRef.current || oscsRef.current.length === 0) return;
    const profile = MOOD_PROFILES[moodKey];
    const now = ctxRef.current.currentTime;
    oscsRef.current.forEach((osc, idx) => {
      const targetFreq = profile.freqs[idx];
      if (targetFreq) {
        osc.frequency.setTargetAtTime(targetFreq, now, 1.1);
      }
    });
    if (filterRef.current) {
      filterRef.current.frequency.setTargetAtTime(profile.cutoff, now, 1.0);
    }
  }, [moodKey, isAudioEnabled]);

  const toggleAudio = useCallback(() => {
    if (isAudioEnabled) {
      stopAudio();
      setIsAudioEnabled(false);
      try {
        window.sessionStorage.setItem(AUDIO_PREF_KEY, 'muted');
      } catch {
        // Ignore storage errors
      }
    } else {
      startAudio();
      setIsAudioEnabled(true);
      try {
        window.sessionStorage.setItem(AUDIO_PREF_KEY, 'playing');
      } catch {
        // Ignore storage errors
      }
    }
  }, [isAudioEnabled, setIsAudioEnabled, startAudio, stopAudio]);

  useEffect(() => {
    return () => {
      if (ctxRef.current) {
        ctxRef.current.close().catch(() => {});
      }
    };
  }, []);

  return { isAudioEnabled, toggleAudio, currentMoodLabel, moodKey };
}
