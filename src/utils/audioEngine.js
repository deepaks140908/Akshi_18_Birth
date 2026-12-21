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

let danceInterval = null;
let danceStopTimer = null;
let danceGain = null;

export function stopDanceInstrumental() {
  if (danceInterval) {
    clearInterval(danceInterval);
    danceInterval = null;
  }
  if (danceStopTimer) {
    clearTimeout(danceStopTimer);
    danceStopTimer = null;
  }
  if (danceGain && sharedCtx) {
    const now = sharedCtx.currentTime;
    danceGain.gain.cancelScheduledValues(now);
    danceGain.gain.setTargetAtTime(0.0001, now, 0.25);
  }
  duckBackgroundMusic(false);
}

/**
 * Plays a cheerful local Web Audio instrumental synchronized with the mascot dance:
 * - 'welcome': ~15 seconds cheerful entry & greeting melody
 * - 'birthday': ~30 seconds playful birthday dance melody
 * Respects mute state, prevents duplicate playback, and fades in/out smoothly.
 */
export function startDanceInstrumental(kind = 'welcome', enabled = true) {
  stopDanceInstrumental();
  if (!enabled) return () => {};

  const ctx = ensureAudioContext();
  if (!ctx) return () => {};

  const isBirthday = kind === 'birthday';
  const durationMs = isBirthday ? 30000 : 15000;
  const stepMs = isBirthday ? 320 : 340;

  // Cheerful D-major / pentatonic phrases
  const welcomeNotes = [
    587.33, 739.99, 880.0, 739.99, 987.77, 880.0, 739.99, 659.25,
    587.33, 659.25, 739.99, 880.0, 1174.66, 987.77, 880.0, 739.99,
  ];
  const birthdayNotes = [
    587.33, 587.33, 659.25, 587.33, 783.99, 739.99, 0,
    587.33, 587.33, 659.25, 587.33, 880.0, 783.99, 0,
    587.33, 587.33, 1174.66, 987.77, 783.99, 739.99, 659.25,
    1046.5, 1046.5, 987.77, 783.99, 880.0, 783.99, 0,
  ];
  const notes = isBirthday ? birthdayNotes : welcomeNotes;

  if (!danceGain) {
    danceGain = ctx.createGain();
    danceGain.gain.value = 0.0001;
    danceGain.connect(ctx.destination);
  }

  duckBackgroundMusic(true);
  const nowStart = ctx.currentTime;
  danceGain.gain.cancelScheduledValues(nowStart);
  danceGain.gain.setTargetAtTime(0.18, nowStart, 0.45);

  let step = 0;
  const playStep = () => {
    if (!sharedCtx || sharedCtx.state !== 'running') return;
    const freq = notes[step % notes.length];
    step += 1;
    if (!freq) return;

    const now = sharedCtx.currentTime;
    const osc = sharedCtx.createOscillator();
    const harm = sharedCtx.createOscillator();
    const noteGain = sharedCtx.createGain();

    osc.type = 'triangle';
    osc.frequency.setValueAtTime(freq, now);

    harm.type = 'sine';
    harm.frequency.setValueAtTime(freq * 0.5, now);

    noteGain.gain.setValueAtTime(0.001, now);
    noteGain.gain.exponentialRampToValueAtTime(0.32, now + 0.03);
    noteGain.gain.exponentialRampToValueAtTime(0.0001, now + 0.36);

    osc.connect(noteGain);
    harm.connect(noteGain);
    noteGain.connect(danceGain);

    osc.start(now);
    harm.start(now);
    osc.stop(now + 0.38);
    harm.stop(now + 0.38);
  };

  playStep();
  danceInterval = setInterval(playStep, stepMs);
  danceStopTimer = setTimeout(() => {
    stopDanceInstrumental();
  }, durationMs);

  return stopDanceInstrumental;
}

const MASCOT_AUDIO_SRCS = {
  greeting: '/audio/mascot-greeting.mp3',
  final: '/audio/mascot-final.mp3',
};

let mascotAudioEl = null;

export function stopMascotSpeech() {
  if (mascotAudioEl) {
    mascotAudioEl.onended = null;
    mascotAudioEl.onerror = null;
    mascotAudioEl.ontimeupdate = null;
    mascotAudioEl.pause();
    mascotAudioEl.currentTime = 0;
  }
  duckBackgroundMusic(false);
}

/**
 * Plays pre-generated cheerful mascot speech audio locally.
 * Drives onStart/onProgress(currentTime, duration)/onEnd from the actual
 * HTMLAudioElement timeline for synchronized mouth animation & progressive words.
 */
export function playMascotSpeech(
  kind = 'greeting',
  enabled = true,
  { onStart, onProgress, onEnd } = {}
) {
  stopMascotSpeech();
  const src = MASCOT_AUDIO_SRCS[kind];
  if (!src) {
    onEnd?.();
    return () => {};
  }

  if (!enabled) {
    // Respect mute state: step smoothly through muted progress without forcing audio
    onStart?.();
    const totalMs = kind === 'greeting' ? 28000 : 3200;
    const startTs = Date.now();
    const tick = setInterval(() => {
      const elapsed = Date.now() - startTs;
      onProgress?.(Math.min(elapsed / 1000, totalMs / 1000), totalMs / 1000);
      if (elapsed >= totalMs) {
        clearInterval(tick);
        onEnd?.();
      }
    }, 120);
    return () => clearInterval(tick);
  }

  if (!mascotAudioEl) {
    mascotAudioEl = new Audio();
    mascotAudioEl.preload = 'auto';
  }

  let finished = false;
  let safetyTimer = null;
  const finish = () => {
    if (finished) return;
    finished = true;
    if (safetyTimer) clearTimeout(safetyTimer);
    mascotAudioEl.onended = null;
    mascotAudioEl.onerror = null;
    mascotAudioEl.ontimeupdate = null;
    duckBackgroundMusic(false);
    onEnd?.();
  };

  mascotAudioEl.src = src;
  mascotAudioEl.volume = 0.96;
  mascotAudioEl.onended = finish;
  mascotAudioEl.onerror = finish;
  mascotAudioEl.ontimeupdate = () => {
    if (mascotAudioEl && mascotAudioEl.duration > 0) {
      onProgress?.(mascotAudioEl.currentTime, mascotAudioEl.duration);
    }
  };

  duckBackgroundMusic(true);
  onStart?.();

  const p = mascotAudioEl.play();
  if (p && typeof p.catch === 'function') {
    p.catch(() => finish());
  }

  // Generous safety fallback so complete ~53s dialogue is NEVER cut off early
  safetyTimer = setTimeout(finish, kind === 'greeting' ? 90000 : 14000);
  return () => {
    if (safetyTimer) clearTimeout(safetyTimer);
    stopMascotSpeech();
  };
}

let bunnyAudioEl = null;

export function stopBunnyClip() {
  if (bunnyAudioEl) {
    bunnyAudioEl.onended = null;
    bunnyAudioEl.onerror = null;
    bunnyAudioEl.ontimeupdate = null;
    bunnyAudioEl.pause();
    bunnyAudioEl.currentTime = 0;
  }
  duckBackgroundMusic(false);
}

/**
 * Plays a pre-generated local bunny companion voice clip.
 * Drives synchronized mouth animation & progressive word reveal via onProgress.
 * Never fakes speech if the audio file is missing or fails to load.
 */
export function playBunnyClip(
  src,
  enabled = true,
  { onStart, onProgress, onEnd, onError } = {}
) {
  stopBunnyClip();
  if (!src) {
    onError?.('Missing bunny audio clip.');
    return () => {};
  }

  if (!enabled) {
    onStart?.();
    const totalMs = 2400;
    const startTs = Date.now();
    const tick = setInterval(() => {
      const elapsed = Date.now() - startTs;
      onProgress?.(Math.min(elapsed / 1000, totalMs / 1000), totalMs / 1000);
      if (elapsed >= totalMs) {
        clearInterval(tick);
        onEnd?.();
      }
    }, 80);
    return () => clearInterval(tick);
  }

  if (!bunnyAudioEl) {
    bunnyAudioEl = new Audio();
    bunnyAudioEl.preload = 'auto';
  }

  let finished = false;
  let safetyTimer = null;

  const cleanup = () => {
    if (safetyTimer) clearTimeout(safetyTimer);
    if (bunnyAudioEl) {
      bunnyAudioEl.onended = null;
      bunnyAudioEl.onerror = null;
      bunnyAudioEl.ontimeupdate = null;
    }
    duckBackgroundMusic(false);
  };

  const finish = () => {
    if (finished) return;
    finished = true;
    cleanup();
    onEnd?.();
  };

  const fail = () => {
    if (finished) return;
    finished = true;
    cleanup();
    onError?.('Bunny voice clip could not be played.');
  };

  bunnyAudioEl.src = src;
  bunnyAudioEl.volume = 0.96;
  bunnyAudioEl.onended = finish;
  bunnyAudioEl.onerror = fail;
  bunnyAudioEl.ontimeupdate = () => {
    if (bunnyAudioEl && bunnyAudioEl.duration > 0) {
      onProgress?.(bunnyAudioEl.currentTime, bunnyAudioEl.duration);
    }
  };

  duckBackgroundMusic(true);
  onStart?.();

  const p = bunnyAudioEl.play();
  if (p && typeof p.catch === 'function') {
    p.catch(() => fail());
  }

  safetyTimer = setTimeout(finish, 8000);
  return () => {
    finished = true;
    cleanup();
    stopBunnyClip();
  };
}

let teddySnoreEl = null;

export function stopTeddySnore() {
  if (teddySnoreEl) {
    teddySnoreEl.pause();
    teddySnoreEl.currentTime = 0;
  }
}

export function startTeddySnore(enabled = true) {
  if (!enabled || typeof window === 'undefined') {
    stopTeddySnore();
    return;
  }
  if (!teddySnoreEl) {
    teddySnoreEl = new Audio('/audio/teddy-snore.wav');
    teddySnoreEl.loop = true;
    teddySnoreEl.preload = 'auto';
    teddySnoreEl.volume = 0.28;
  }
  if (!teddySnoreEl.paused) return;
  const p = teddySnoreEl.play();
  if (p && typeof p.catch === 'function') {
    p.catch(() => {});
  }
}

export function getTeddySnorePhaseTime() {
  if (teddySnoreEl && !teddySnoreEl.paused && teddySnoreEl.duration > 0) {
    return teddySnoreEl.currentTime % 3.2;
  }
  return null;
}
