/**
 * Singleton Audio Engine for Akshi's Birthday Website.
 * - Maintains a single shared AudioContext across all phases and overlays.
 * - Maintains a single preloaded HTMLAudioElement for "Happy Birthday, Akshi!".
 * - Prevents duplicate AudioContext / Audio instances and premature cleanup on unmount.
 * - Unlocks browser autoplay cleanly on the visitor's first explicit interaction.
 */

export const VOICE_SRC = '/audio/happy-birthday-akshi.mp3';

export const MOOD_PROFILES = {
  opening: {
    label: 'Celebration Prelude',
    freqs: [146.83, 220.0, 293.66, 369.99], // D major warm pad
    melody: [587.33, 739.99, 880.0, 739.99, 659.25, 880.0],
    cutoff: 960,
  },
  exploration: {
    label: 'Midnight Gala Pad',
    freqs: [130.81, 196.0, 246.94, 329.63], // Cmaj9 pad
    melody: [523.25, 659.25, 783.99, 659.25, 587.33, 783.99],
    cutoff: 880,
  },
  letter: {
    label: 'Heartfelt Whisper',
    freqs: [164.81, 246.94, 329.63, 415.3], // Emaj7 pad
    melody: [659.25, 830.61, 987.77, 830.61, 739.99, 987.77],
    cutoff: 820,
  },
  finale: {
    label: 'Golden Birthday Finale',
    freqs: [146.83, 220.0, 329.63, 440.0], // Dsus2/maj9
    melody: [587.33, 880.0, 1174.66, 880.0, 739.99, 987.77],
    cutoff: 1080,
  },
};

let sharedCtx = null;
let bgMasterGain = null;
let bgFilter = null;
let bgOscs = [];
let melodyTimer = null;
let melodyStep = 0;
let currentMoodKey = 'opening';
let isBgPlaying = false;
let isDucked = false;

let voiceAudio = null;
let voiceUnlocked = false;
let voiceError = null;

function ensureAudioContext() {
  if (typeof window === 'undefined') return null;
  if (!sharedCtx) {
    const AudioCtx = window.AudioContext || window.webkitAudioContext;
    if (!AudioCtx) return null;
    sharedCtx = new AudioCtx();
  }
  if (sharedCtx.state === 'suspended') {
    sharedCtx.resume().catch(() => {});
  }
  return sharedCtx;
}

function ensureVoiceElement() {
  if (typeof window === 'undefined') return null;
  if (!voiceAudio) {
    voiceAudio = new Audio(VOICE_SRC);
    voiceAudio.preload = 'auto';
    voiceAudio.volume = 1.0;
    voiceAudio.addEventListener('error', () => {
      voiceError = voiceAudio?.error?.message || 'Failed to load birthday voice audio.';
    });
    voiceAudio.load();
  }
  return voiceAudio;
}

/**
 * Unlocks the preloaded voice HTMLAudioElement during a direct user gesture
 * so delayed playback (~1.5s after cake cut) is never blocked by browser autoplay policy.
 */
export function unlockBirthdayVoice() {
  const audio = ensureVoiceElement();
  if (!audio || voiceUnlocked) return;
  voiceUnlocked = true;

  const prevMuted = audio.muted;
  audio.muted = true;
  const p = audio.play();
  if (p && typeof p.then === 'function') {
    p.then(() => {
      audio.pause();
      audio.currentTime = 0;
      audio.muted = prevMuted;
    }).catch(() => {
      audio.muted = prevMuted;
      voiceUnlocked = false;
    });
  } else {
    audio.muted = prevMuted;
  }
}

function playSoftMelodyNote() {
  if (!isBgPlaying || !sharedCtx || !bgMasterGain || sharedCtx.state !== 'running') return;
  const profile = MOOD_PROFILES[currentMoodKey] || MOOD_PROFILES.opening;
  const freq = profile.melody[melodyStep % profile.melody.length];
  melodyStep += 1;

  const now = sharedCtx.currentTime;
  const osc = sharedCtx.createOscillator();
  const noteGain = sharedCtx.createGain();
  osc.type = 'sine';
  osc.frequency.setValueAtTime(freq, now);

  noteGain.gain.setValueAtTime(0.0005, now);
  noteGain.gain.exponentialRampToValueAtTime(0.14, now + 0.04);
  noteGain.gain.exponentialRampToValueAtTime(0.0001, now + 1.45);

  osc.connect(noteGain);
  noteGain.connect(bgMasterGain);
  osc.start(now);
  osc.stop(now + 1.5);
}

export function startBackgroundMusic(moodKey = 'opening') {
  currentMoodKey = MOOD_PROFILES[moodKey] ? moodKey : 'opening';
  const ctx = ensureAudioContext();
  if (!ctx) return false;

  unlockBirthdayVoice();

  const profile = MOOD_PROFILES[currentMoodKey];

  if (!bgMasterGain) {
    bgMasterGain = ctx.createGain();
    bgMasterGain.gain.value = 0.0001;

    bgFilter = ctx.createBiquadFilter();
    bgFilter.type = 'lowpass';
    bgFilter.frequency.value = profile.cutoff;
    bgFilter.Q.value = 0.7;

    bgMasterGain.connect(bgFilter);
    bgFilter.connect(ctx.destination);

    bgOscs = profile.freqs.map((freq, idx) => {
      const osc = ctx.createOscillator();
      osc.type = idx % 2 === 0 ? 'sine' : 'triangle';
      osc.frequency.value = freq;
      osc.detune.value = (idx - 1.5) * 4;

      const oscGain = ctx.createGain();
      oscGain.gain.value = 0.24 / profile.freqs.length;

      osc.connect(oscGain);
      oscGain.connect(bgMasterGain);
      osc.start();
      return osc;
    });
  }

  isBgPlaying = true;
  const now = ctx.currentTime;
  const targetGain = isDucked ? 0.045 : 0.22;
  bgMasterGain.gain.cancelScheduledValues(now);
  bgMasterGain.gain.setTargetAtTime(targetGain, now, 0.55);

  if (!melodyTimer) {
    playSoftMelodyNote();
    melodyTimer = setInterval(playSoftMelodyNote, 1650);
  }

  return true;
}

export function stopBackgroundMusic() {
  isBgPlaying = false;
  if (melodyTimer) {
    clearInterval(melodyTimer);
    melodyTimer = null;
  }
  if (bgMasterGain && sharedCtx) {
    const now = sharedCtx.currentTime;
    bgMasterGain.gain.cancelScheduledValues(now);
    bgMasterGain.gain.setTargetAtTime(0.0001, now, 0.35);
  }
}

export function setBackgroundMood(moodKey) {
  if (!MOOD_PROFILES[moodKey]) return;
  currentMoodKey = moodKey;
  if (!isBgPlaying || !sharedCtx || bgOscs.length === 0) return;

  const profile = MOOD_PROFILES[moodKey];
  const now = sharedCtx.currentTime;
  bgOscs.forEach((osc, idx) => {
    const targetFreq = profile.freqs[idx];
    if (targetFreq) {
      osc.frequency.setTargetAtTime(targetFreq, now, 1.0);
    }
  });
  if (bgFilter) {
    bgFilter.frequency.setTargetAtTime(profile.cutoff, now, 0.9);
  }
}

export function duckBackgroundMusic(ducked) {
  isDucked = ducked;
  if (!isBgPlaying || !bgMasterGain || !sharedCtx) return;
  const now = sharedCtx.currentTime;
  bgMasterGain.gain.cancelScheduledValues(now);
  bgMasterGain.gain.setTargetAtTime(ducked ? 0.045 : 0.22, now, 0.25);
}

export function getBirthdayVoiceState() {
  const audio = ensureVoiceElement();
  return {
    audio,
    readyState: audio ? audio.readyState : 0,
    paused: audio ? audio.paused : true,
    error: voiceError || (audio?.error ? 'Audio load error' : null),
  };
}
