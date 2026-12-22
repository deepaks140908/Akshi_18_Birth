/**
 * Lightweight procedural Web Audio sound effects manager.
 * Zero external audio file dependencies; respects user mute state
 * and stays independent from microphone input.
 */

let sharedAudioCtx = null;

function getAudioContext() {
  if (typeof window === 'undefined') return null;
  if (!sharedAudioCtx) {
    const Ctx = window.AudioContext || window.webkitAudioContext;
    if (!Ctx) return null;
    sharedAudioCtx = new Ctx();
  }
  if (sharedAudioCtx.state === 'suspended') {
    sharedAudioCtx.resume().catch(() => {});
  }
  return sharedAudioCtx;
}

export function playCandleExtinguish(enabled) {
  if (!enabled) return;
  const ctx = getAudioContext();
  if (!ctx) return;
  const now = ctx.currentTime;

  // Soft airy whoosh + sparkle chime
  const osc = ctx.createOscillator();
  const gain = ctx.createGain();
  osc.type = 'sine';
  osc.frequency.setValueAtTime(520, now);
  osc.frequency.exponentialRampToValueAtTime(880, now + 0.35);

  gain.gain.setValueAtTime(0.001, now);
  gain.gain.exponentialRampToValueAtTime(0.08, now + 0.06);
  gain.gain.exponentialRampToValueAtTime(0.0001, now + 0.45);

  osc.connect(gain);
  gain.connect(ctx.destination);
  osc.start(now);
  osc.stop(now + 0.48);
}

export function playCakeCut(enabled) {
  if (!enabled) return;
  const ctx = getAudioContext();
  if (!ctx) return;
  const now = ctx.currentTime;

  const osc = ctx.createOscillator();
  const gain = ctx.createGain();
  osc.type = 'triangle';
  osc.frequency.setValueAtTime(330, now);
  osc.frequency.exponentialRampToValueAtTime(495, now + 0.28);

  gain.gain.setValueAtTime(0.001, now);
  gain.gain.exponentialRampToValueAtTime(0.09, now + 0.04);
  gain.gain.exponentialRampToValueAtTime(0.0001, now + 0.36);

  osc.connect(gain);
  gain.connect(ctx.destination);
  osc.start(now);
  osc.stop(now + 0.4);
}

export function playRibbonAndSeal(enabled) {
  if (!enabled) return;
  const ctx = getAudioContext();
  if (!ctx) return;
  const now = ctx.currentTime;

  [440, 659.25].forEach((freq, idx) => {
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.type = 'sine';
    osc.frequency.setValueAtTime(freq, now + idx * 0.12);
    gain.gain.setValueAtTime(0.001, now + idx * 0.12);
    gain.gain.exponentialRampToValueAtTime(0.07, now + idx * 0.12 + 0.04);
    gain.gain.exponentialRampToValueAtTime(0.0001, now + idx * 0.12 + 0.45);
    osc.connect(gain);
    gain.connect(ctx.destination);
    osc.start(now + idx * 0.12);
    osc.stop(now + idx * 0.12 + 0.5);
  });
}

export function playGiftPortal(enabled) {
  if (!enabled) return;
  const ctx = getAudioContext();
  if (!ctx) return;
  const now = ctx.currentTime;

  // Warm rising magical chord + shimmer
  [293.66, 440, 554.37, 659.25].forEach((freq, idx) => {
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.type = idx % 2 === 0 ? 'sine' : 'triangle';
    osc.frequency.setValueAtTime(freq * 0.85, now);
    osc.frequency.exponentialRampToValueAtTime(freq, now + 0.9);

    gain.gain.setValueAtTime(0.001, now);
    gain.gain.exponentialRampToValueAtTime(0.055, now + 0.35);
    gain.gain.exponentialRampToValueAtTime(0.0001, now + 2.2);

    osc.connect(gain);
    gain.connect(ctx.destination);
    osc.start(now);
    osc.stop(now + 2.3);
  });
}

export function playStarChime(enabled = true) {
  if (!enabled) return;
  const ctx = getAudioContext();
  if (!ctx) return;
  const now = ctx.currentTime;

  [587.33, 880, 1174.66].forEach((freq, idx) => {
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.type = 'sine';
    osc.frequency.setValueAtTime(freq, now + idx * 0.08);
    gain.gain.setValueAtTime(0.001, now + idx * 0.08);
    gain.gain.exponentialRampToValueAtTime(0.06, now + idx * 0.08 + 0.03);
    gain.gain.exponentialRampToValueAtTime(0.0001, now + idx * 0.08 + 0.65);

    osc.connect(gain);
    gain.connect(ctx.destination);
    osc.start(now + idx * 0.08);
    osc.stop(now + idx * 0.08 + 0.7);
  });
}

/**
 * Plays an original soft music-box celesta melody strictly after user interaction.
 * Returns a stop() function to halt playback cleanly.
 */
export function startMusicBoxMelody() {
  const ctx = getAudioContext();
  if (!ctx) return () => {};

  // Gentle original D-major / pentatonic music-box arpeggio
  const notes = [
    587.33, 739.99, 880.0, 1174.66, 880.0, 739.99,
    659.25, 880.0, 987.77, 1318.51, 987.77, 880.0,
    587.33, 659.25, 739.99, 880.0, 739.99, 659.25,
    587.33, 440.0, 587.33, 739.99, 587.33, 0,
  ];
  let step = 0;
  let stopped = false;

  const playNote = () => {
    if (stopped) return;
    const freq = notes[step % notes.length];
    step += 1;
    if (freq > 0) {
      const now = ctx.currentTime;
      const osc = ctx.createOscillator();
      const overtone = ctx.createOscillator();
      const gain = ctx.createGain();

      osc.type = 'sine';
      osc.frequency.setValueAtTime(freq, now);

      overtone.type = 'triangle';
      overtone.frequency.setValueAtTime(freq * 2, now);

      gain.gain.setValueAtTime(0.0005, now);
      gain.gain.exponentialRampToValueAtTime(0.055, now + 0.02);
      gain.gain.exponentialRampToValueAtTime(0.0001, now + 0.85);

      const overtoneGain = ctx.createGain();
      overtoneGain.gain.setValueAtTime(0.012, now);
      overtoneGain.gain.exponentialRampToValueAtTime(0.0001, now + 0.45);

      osc.connect(gain);
      overtone.connect(overtoneGain);
      overtoneGain.connect(gain);
      gain.connect(ctx.destination);

      osc.start(now);
      overtone.start(now);
      osc.stop(now + 0.9);
      overtone.stop(now + 0.5);
    }
  };

  playNote();
  const timerId = setInterval(playNote, 430);

  return () => {
    stopped = true;
    clearInterval(timerId);
  };
}

/**
 * Subtle filtered firework pop + warm sparkle chime.
 * Kept intentionally softer than the female birthday voice announcement.
 */
export function playFireworkBurst(enabled, intensity = 1) {
  if (!enabled) return;
  const ctx = getAudioContext();
  if (!ctx) return;
  const now = ctx.currentTime;

  // Soft warm low-mid thump
  const thumpOsc = ctx.createOscillator();
  const thumpGain = ctx.createGain();
  thumpOsc.type = 'sine';
  thumpOsc.frequency.setValueAtTime(140 * intensity, now);
  thumpOsc.frequency.exponentialRampToValueAtTime(42, now + 0.24);
  thumpGain.gain.setValueAtTime(0.001, now);
  thumpGain.gain.exponentialRampToValueAtTime(0.045 * intensity, now + 0.02);
  thumpGain.gain.exponentialRampToValueAtTime(0.0001, now + 0.28);
  thumpOsc.connect(thumpGain);
  thumpGain.connect(ctx.destination);
  thumpOsc.start(now);
  thumpOsc.stop(now + 0.3);

  // Subtle high shimmer crackle
  const sparkleOsc = ctx.createOscillator();
  const sparkleGain = ctx.createGain();
  sparkleOsc.type = 'triangle';
  sparkleOsc.frequency.setValueAtTime(980 + intensity * 240, now + 0.04);
  sparkleOsc.frequency.exponentialRampToValueAtTime(520, now + 0.35);
  sparkleGain.gain.setValueAtTime(0.001, now + 0.04);
  sparkleGain.gain.exponentialRampToValueAtTime(0.022 * intensity, now + 0.07);
  sparkleGain.gain.exponentialRampToValueAtTime(0.0001, now + 0.38);
  sparkleOsc.connect(sparkleGain);
  sparkleGain.connect(ctx.destination);
  sparkleOsc.start(now + 0.04);
  sparkleOsc.stop(now + 0.4);
}

/**
 * Subtle royal palace door-unlocking latch + warm golden chime.
 */
export function playDoorUnlock(enabled = true) {
  if (!enabled) return;
  const ctx = getAudioContext();
  if (!ctx) return;
  const now = ctx.currentTime;

  // Soft golden latch click
  const latchOsc = ctx.createOscillator();
  const latchGain = ctx.createGain();
  latchOsc.type = 'triangle';
  latchOsc.frequency.setValueAtTime(240, now);
  latchOsc.frequency.exponentialRampToValueAtTime(110, now + 0.14);
  latchGain.gain.setValueAtTime(0.001, now);
  latchGain.gain.exponentialRampToValueAtTime(0.06, now + 0.015);
  latchGain.gain.exponentialRampToValueAtTime(0.0001, now + 0.18);
  latchOsc.connect(latchGain);
  latchGain.connect(ctx.destination);
  latchOsc.start(now);
  latchOsc.stop(now + 0.2);

  // Warm rising royal chord
  [293.66, 440.0, 587.33].forEach((freq, idx) => {
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.type = 'sine';
    osc.frequency.setValueAtTime(freq, now + 0.12 + idx * 0.09);
    gain.gain.setValueAtTime(0.0005, now + 0.12 + idx * 0.09);
    gain.gain.exponentialRampToValueAtTime(0.05, now + 0.18 + idx * 0.09);
    gain.gain.exponentialRampToValueAtTime(0.0001, now + 1.35 + idx * 0.09);
    osc.connect(gain);
    gain.connect(ctx.destination);
    osc.start(now + 0.12 + idx * 0.09);
    osc.stop(now + 1.45 + idx * 0.09);
  });
}

const ELEPHANT_TRUMPET_SRC = '/audio/elephant-trumpet.mp3';
let elephantTrumpetAudio = null;
let elephantTrumpetUnlocked = false;
let elephantShortTimer = null;

function ensureElephantTrumpetAudio() {
  if (typeof window === 'undefined') return null;
  if (!elephantTrumpetAudio) {
    elephantTrumpetAudio = new Audio(ELEPHANT_TRUMPET_SRC);
    elephantTrumpetAudio.preload = 'auto';
    elephantTrumpetAudio.volume = 1.0;
    elephantTrumpetAudio.load();
  }
  return elephantTrumpetAudio;
}

/**
 * Resumes the shared Web Audio context and unlocks the preloaded elephant trumpet
 * HTMLAudioElement inside a direct user gesture.
 */
export function unlockSoundEffects() {
  getAudioContext();
  const audio = ensureElephantTrumpetAudio();
  if (!audio || elephantTrumpetUnlocked) return;
  try {
    audio.muted = true;
    const p = audio.play();
    if (p && typeof p.then === 'function') {
      p.then(() => {
        audio.pause();
        audio.currentTime = 0;
        audio.muted = false;
        elephantTrumpetUnlocked = true;
      }).catch(() => {
        audio.muted = false;
      });
    } else {
      audio.pause();
      audio.currentTime = 0;
      audio.muted = false;
      elephantTrumpetUnlocked = true;
    }
  } catch {
    audio.muted = false;
  }
}

/**
 * Plays the genuine uploaded elephant trumpet recording (/audio/elephant-trumpet.mp3)
 * once per event without overlapping.
 * @param {'full' | 'short'} variant - 'full' for gate pushes & leaving; 'short' for attention.
 */
export function playElephantTrumpet(variant = 'full') {
  const audio = ensureElephantTrumpetAudio();
  if (!audio) return;

  if (elephantShortTimer) {
    clearTimeout(elephantShortTimer);
    elephantShortTimer = null;
  }

  try {
    audio.pause();
    audio.currentTime = 0;
    audio.muted = false;
    audio.volume = 1.0;
    const p = audio.play();
    if (p && typeof p.catch === 'function') {
      p.catch(() => {});
    }
    if (variant === 'short') {
      elephantShortTimer = setTimeout(() => {
        try {
          audio.pause();
          audio.currentTime = 0;
        } catch {
          // Ignore
        }
        elephantShortTimer = null;
      }, 850);
    }
  } catch {
    // Ignore autoplay errors
  }
}

/**
 * Cute, natural banana-eating munch sound (3 soft rhythmic chews).
 */
export function playElephantEat() {
  const ctx = getAudioContext();
  if (!ctx) return;
  const now = ctx.currentTime;

  [0, 0.19, 0.38].forEach((offset, idx) => {
    const t0 = now + offset;
    const osc = ctx.createOscillator();
    const filter = ctx.createBiquadFilter();
    const gain = ctx.createGain();

    osc.type = 'triangle';
    osc.frequency.setValueAtTime(240 + idx * 18, t0);
    osc.frequency.exponentialRampToValueAtTime(115, t0 + 0.13);

    filter.type = 'lowpass';
    filter.frequency.setValueAtTime(880, t0);

    gain.gain.setValueAtTime(0.001, t0);
    gain.gain.exponentialRampToValueAtTime(0.12, t0 + 0.025);
    gain.gain.exponentialRampToValueAtTime(0.0001, t0 + 0.14);

    osc.connect(filter);
    filter.connect(gain);
    gain.connect(ctx.destination);

    osc.start(t0);
    osc.stop(t0 + 0.16);
  });
}

let activeSpeechTimer = null;

/**
 * Speaks "Hey! Can you give me a banana, please?" in a cute baby-elephant style voice,
 * invoking onDone exactly once when speaking completes (with safe fallback timeout).
 */
export function speakElephantRequest(onDone) {
  if (typeof window === 'undefined') {
    onDone?.();
    return;
  }
  if (activeSpeechTimer) {
    clearTimeout(activeSpeechTimer);
    activeSpeechTimer = null;
  }

  let finished = false;
  const completeOnce = () => {
    if (finished) return;
    finished = true;
    if (activeSpeechTimer) {
      clearTimeout(activeSpeechTimer);
      activeSpeechTimer = null;
    }
    onDone?.();
  };

  if ('speechSynthesis' in window) {
    try {
      window.speechSynthesis.cancel();
      const utter = new SpeechSynthesisUtterance('Hey! Can you give me a banana, please?');
      const voices = window.speechSynthesis.getVoices();
      const preferred =
        voices.find((v) => /en/i.test(v.lang) && /(aria|samantha|zira|google|female|child)/i.test(v.name)) ||
        voices.find((v) => /en/i.test(v.lang));
      if (preferred) utter.voice = preferred;
      utter.lang = 'en-US';
      utter.pitch = 1.48;
      utter.rate = 0.94;
      utter.volume = 1.0;
      utter.onend = completeOnce;
      utter.onerror = completeOnce;
      window.speechSynthesis.speak(utter);
      activeSpeechTimer = setTimeout(completeOnce, 3200);
      return;
    } catch {
      // Fall through to safe timer
    }
  }
  activeSpeechTimer = setTimeout(completeOnce, 2200);
}

export function cancelElephantSpeech() {
  if (activeSpeechTimer) {
    clearTimeout(activeSpeechTimer);
    activeSpeechTimer = null;
  }
  if (typeof window !== 'undefined' && 'speechSynthesis' in window) {
    try {
      window.speechSynthesis.cancel();
    } catch {
      // Ignore
    }
  }
}
