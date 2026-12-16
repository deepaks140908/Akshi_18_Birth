import { useEffect, useRef, useCallback } from 'react';
import { useExperience } from '../context/ExperienceContext';

/**
 * Lightweight procedural Web Audio ambient midnight pad.
 * Initializes only upon user interaction; zero external audio assets required.
 */
export function useAmbientAudio() {
  const { isAudioEnabled, setIsAudioEnabled } = useExperience();
  const ctxRef = useRef(null);
  const gainRef = useRef(null);
  const oscsRef = useRef([]);

  const stopAudio = useCallback(() => {
    if (gainRef.current && ctxRef.current) {
      const now = ctxRef.current.currentTime;
      gainRef.current.gain.cancelScheduledValues(now);
      gainRef.current.gain.setTargetAtTime(0.0001, now, 0.4);
    }
  }, []);

  const startAudio = useCallback(() => {
    if (!ctxRef.current) {
      const AudioCtx = window.AudioContext || window.webkitAudioContext;
      const ctx = new AudioCtx();
      const masterGain = ctx.createGain();
      masterGain.gain.value = 0.0001;

      const filter = ctx.createBiquadFilter();
      filter.type = 'lowpass';
      filter.frequency.value = 620;
      filter.Q.value = 0.7;

      masterGain.connect(filter);
      filter.connect(ctx.destination);

      // Soft warm emerald-midnight chord (Dmaj9: D3, A3, E4, F#4)
      const freqs = [146.83, 220.0, 329.63, 369.99];
      oscsRef.current = freqs.map((freq, idx) => {
        const osc = ctx.createOscillator();
        osc.type = idx % 2 === 0 ? 'sine' : 'triangle';
        osc.frequency.value = freq;
        osc.detune.value = (idx - 1.5) * 4;

        const oscGain = ctx.createGain();
        oscGain.gain.value = 0.22 / freqs.length;

        osc.connect(oscGain);
        oscGain.connect(masterGain);
        osc.start();
        return osc;
      });

      ctxRef.current = ctx;
      gainRef.current = masterGain;
    }

    if (ctxRef.current.state === 'suspended') {
      ctxRef.current.resume();
    }

    const now = ctxRef.current.currentTime;
    gainRef.current.gain.cancelScheduledValues(now);
    gainRef.current.gain.setTargetAtTime(0.14, now, 0.8);
  }, []);

  const toggleAudio = useCallback(() => {
    if (isAudioEnabled) {
      stopAudio();
      setIsAudioEnabled(false);
    } else {
      startAudio();
      setIsAudioEnabled(true);
    }
  }, [isAudioEnabled, setIsAudioEnabled, startAudio, stopAudio]);

  useEffect(() => {
    return () => {
      if (ctxRef.current) {
        ctxRef.current.close().catch(() => {});
      }
    };
  }, []);

  return { isAudioEnabled, toggleAudio };
}
