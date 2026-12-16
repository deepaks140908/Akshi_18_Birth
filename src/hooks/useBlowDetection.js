import { useCallback, useEffect, useRef, useState } from 'react';

/**
 * Local browser-only microphone breath detection using Web Audio API AnalyserNode.
 * - Never requests permission on load; requires explicit startListening() call.
 * - Calibrates ambient noise floor for 450ms.
 * - Requires sustained breath-like energy (~280ms+) to prevent single-spike false positives.
 * - Cleans up all MediaStream tracks immediately on detection or unmount.
 */
export function useBlowDetection({ onBlowDetected }) {
  const [micStatus, setMicStatus] = useState('idle'); // 'idle' | 'calibrating' | 'listening' | 'detected' | 'denied' | 'unsupported'
  const [breathLevel, setBreathLevel] = useState(0);

  const streamRef = useRef(null);
  const ctxRef = useRef(null);
  const rafRef = useRef(null);
  const detectedRef = useRef(false);

  const stopListening = useCallback(() => {
    if (rafRef.current) {
      cancelAnimationFrame(rafRef.current);
      rafRef.current = null;
    }
    if (streamRef.current) {
      streamRef.current.getTracks().forEach((track) => track.stop());
      streamRef.current = null;
    }
    if (ctxRef.current) {
      ctxRef.current.close().catch(() => {});
      ctxRef.current = null;
    }
    setBreathLevel(0);
  }, []);

  const startListening = useCallback(async () => {
    if (
      typeof navigator === 'undefined' ||
      !navigator.mediaDevices ||
      !navigator.mediaDevices.getUserMedia
    ) {
      setMicStatus('unsupported');
      return;
    }

    stopListening();
    detectedRef.current = false;

    try {
      const stream = await navigator.mediaDevices.getUserMedia({
        audio: {
          echoCancellation: true,
          noiseSuppression: false,
          autoGainControl: false,
        },
      });
      streamRef.current = stream;

      const AudioCtx = window.AudioContext || window.webkitAudioContext;
      const ctx = new AudioCtx();
      ctxRef.current = ctx;

      const source = ctx.createMediaStreamSource(stream);
      const analyser = ctx.createAnalyser();
      analyser.fftSize = 256;
      analyser.smoothingTimeConstant = 0.6;
      source.connect(analyser);

      const dataArray = new Uint8Array(analyser.frequencyBinCount);
      const calibrationStart = performance.now();
      let baselineSum = 0;
      let baselineSamples = 0;
      let baseline = 18;
      let sustainedStart = null;

      setMicStatus('calibrating');

      const analyze = () => {
        if (detectedRef.current) return;

        analyser.getByteFrequencyData(dataArray);
        // Breath energy concentrates in low-mid bins (bins 1..22)
        let energy = 0;
        const binCount = Math.min(22, dataArray.length);
        for (let i = 1; i < binCount; i++) {
          energy += dataArray[i];
        }
        const avgEnergy = energy / (binCount - 1);
        const elapsed = performance.now() - calibrationStart;

        if (elapsed < 450) {
          baselineSum += avgEnergy;
          baselineSamples += 1;
          baseline = Math.max(12, baselineSum / Math.max(1, baselineSamples));
          rafRef.current = requestAnimationFrame(analyze);
          return;
        }

        setMicStatus('listening');
        const threshold = Math.max(36, baseline * 2.15);
        const normalized = Math.min(1, Math.max(0, (avgEnergy - baseline) / (threshold * 1.2)));
        setBreathLevel(normalized);

        if (avgEnergy >= threshold) {
          if (sustainedStart === null) {
            sustainedStart = performance.now();
          } else if (performance.now() - sustainedStart >= 280) {
            detectedRef.current = true;
            setMicStatus('detected');
            stopListening();
            if (onBlowDetected) onBlowDetected();
            return;
          }
        } else {
          sustainedStart = null;
        }

        rafRef.current = requestAnimationFrame(analyze);
      };

      rafRef.current = requestAnimationFrame(analyze);
    } catch {
      setMicStatus('denied');
      stopListening();
    }
  }, [onBlowDetected, stopListening]);

  useEffect(() => {
    return () => {
      stopListening();
    };
  }, [stopListening]);

  return {
    micStatus,
    breathLevel,
    startListening,
    stopListening,
  };
}
