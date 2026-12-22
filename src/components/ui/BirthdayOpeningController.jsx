import { useCallback, useEffect, useRef, useState } from 'react';
import { Cake, Gift, Mic, SkipForward, Sparkles, Volume2, VolumeX, Wind } from 'lucide-react';
import { OPENING_STAGES } from '../../config/phases';
import { useExperience } from '../../context/ExperienceContext';
import { useAmbientAudio } from '../../hooks/useAmbientAudio';
import { useBlowDetection } from '../../hooks/useBlowDetection';
import { playCakeCut, playCandleExtinguish, playDoorUnlock, unlockSoundEffects } from '../../utils/soundEffects';
import {
  playMascotSpeech,
  startDanceInstrumental,
  stopDanceInstrumental,
  stopMascotSpeech,
  unlockBirthdayVoice,
} from '../../utils/audioEngine';
import BirthdayVoiceAnnouncement from '../audio/BirthdayVoiceAnnouncement';

/**
 * UI & State Controller for Phase 1 Ultimate Cinematic Birthday Opening.
 * Keeps the center viewport 100% clear of message boxes during candle blowing
 * and cake cutting so the cake, knife, and separated slice are never obstructed.
 */
export default function BirthdayOpeningController() {
  const {
    openingStage,
    candlesLit,
    cakeCutDone,
    cakeCelebrationStage,
    setCakeCelebrationStage,
    openRoyalDoors,
    completeMascotWelcomeDance,
    startCelebration,
    setIsMascotTalking,
    extinguishAllCandles,
    proceedToCakeCut,
    triggerCakeCut,
    proceedToGiftBox,
    skipToGiftBox,
    skipOpeningToMainWorld,
  } = useExperience();

  const { isAudioEnabled, toggleAudio } = useAmbientAudio();
  const prevAllOutRef = useRef(false);
  const [showVoiceSparkle, setShowVoiceSparkle] = useState(false);
  const [showWelcomeMascotText, setShowWelcomeMascotText] = useState(false);
  const [mascotCaption, setMascotCaption] = useState(null);
  const [cakeAnnouncementDone, setCakeAnnouncementDone] = useState(false);
  const [showBananaBubble, setShowBananaBubble] = useState(false);
  const [showThrowBananaBtn, setShowThrowBananaBtn] = useState(false);
  const [bananaThrown, setBananaThrown] = useState(false);
  const celebrationTimersRef = useRef([]);

  const allCandlesOut = candlesLit.every((lit) => !lit);

  // 15-second Welcome Dance controller after Royal Doors open
  useEffect(() => {
    if (openingStage !== OPENING_STAGES.MASCOT_WELCOME_DANCE) {
      const resetT = setTimeout(() => setShowWelcomeMascotText(false), 0);
      return () => clearTimeout(resetT);
    }

    startDanceInstrumental('welcome', isAudioEnabled);
    const tShow = setTimeout(() => setShowWelcomeMascotText(true), 2800);
    const tHide = setTimeout(() => setShowWelcomeMascotText(false), 9500);
    const tDone = setTimeout(() => {
      completeMascotWelcomeDance();
    }, 15000);

    return () => {
      clearTimeout(tShow);
      clearTimeout(tHide);
      clearTimeout(tDone);
      stopDanceInstrumental();
    };
  }, [openingStage, isAudioEnabled, completeMascotWelcomeDance]);

  useEffect(() => {
    if (!cakeCutDone) {
      celebrationTimersRef.current.forEach(clearTimeout);
      celebrationTimersRef.current = [];
      stopMascotSpeech();
      setIsMascotTalking(false);
      const t = setTimeout(() => {
        setShowVoiceSparkle(false);
        setCakeAnnouncementDone(false);
        setMascotCaption(null);
        setCakeCelebrationStage('idle');
      }, 0);
      return () => clearTimeout(t);
    }
    return undefined;
  }, [cakeCutDone, setCakeCelebrationStage, setIsMascotTalking]);

  useEffect(() => {
    const onBananaPrompt = (e) => {
      const showBubble = Boolean(e.detail?.showBubble);
      const showButton = Boolean(e.detail?.showButton);
      setShowBananaBubble(showBubble);
      setShowThrowBananaBtn(showButton);
      if (showBubble && !showButton) setBananaThrown(false);
    };
    window.addEventListener('wonderland:banana-prompt', onBananaPrompt);
    return () => window.removeEventListener('wonderland:banana-prompt', onBananaPrompt);
  }, []);

  const handleThrowBanana = () => {
    if (bananaThrown || !showThrowBananaBtn) return;
    setBananaThrown(true);
    setShowBananaBubble(false);
    setShowThrowBananaBtn(false);
    window.dispatchEvent(new CustomEvent('wonderland:throw-banana'));
  };

  useEffect(() => {
    return () => {
      celebrationTimersRef.current.forEach(clearTimeout);
      celebrationTimersRef.current = [];
      stopMascotSpeech();
      stopDanceInstrumental();
    };
  }, []);

  const handleAnnouncementStart = useCallback(() => {
    setShowVoiceSparkle(true);
    setCakeCelebrationStage('fireworks');

    const greetingLines = [
      'Heyyy Akshi! ❤️',
      "Hiiii! Finally, you're here! Hehe!",
      'Do you know what today is?',
      "It's YOUR SPECIAL DAY!",
      'Yayyyy! Happy Birthday, Akshi! 🥳',
      'Today is all about you!',
      'I hope your day is filled with lots of happiness, laughter and all the little things that make you smile.',
      "And hey! Don't forget to keep that cute smile on your face, okay?",
      'You deserve all the happiness in the world!',
      'But wait... wait... wait!',
      "Do you think I'm going to stand here and talk all day?",
      'Hehe! No way!',
      'Come on, Akshi!',
      "It's your birthday, so let's have some fun!",
      'Are you ready?',
      "Let's danceeeee! YAYYYY! 💃🎉",
    ];

    const lineWordCounts = greetingLines.map((l) => l.split(/\s+/).filter(Boolean).length);
    const totalGreetingWords = lineWordCounts.reduce((a, b) => a + b, 0);

    const getProgressiveLine = (progress, lines, counts, total) => {
      const clamped = Math.max(0, Math.min(1, progress));
      const targetWordGlobal = Math.max(1, Math.ceil(clamped * total));
      let acc = 0;
      for (let i = 0; i < lines.length; i += 1) {
        const count = counts[i];
        if (targetWordGlobal <= acc + count || i === lines.length - 1) {
          const wordsInLine = lines[i].split(/\s+/).filter(Boolean);
          const showCount = Math.min(wordsInLine.length, Math.max(1, targetWordGlobal - acc));
          return wordsInLine.slice(0, showCount).join(' ');
        }
        acc += count;
      }
      return lines[lines.length - 1];
    };

    const startDanceAndOutro = () => {
      stopMascotSpeech();
      setIsMascotTalking(false);
      // Short happy reaction before dancing
      setMascotCaption("Let's danceeeee! YAYYYY! 💃🎉");

      const danceStartTimer = setTimeout(() => {
        startDanceInstrumental('birthday', isAudioEnabled);
      }, 900);

      // Minimum 15-second cheerful birthday dance
      const finalWishTimer = setTimeout(() => {
        stopDanceInstrumental();
        const finalText = 'Once again, Happy Birthday, Akshi! ❤️';
        const finalWords = finalText.split(/\s+/).filter(Boolean);
        setMascotCaption('');

        playMascotSpeech('final', isAudioEnabled, {
          onStart: () => setIsMascotTalking(true),
          onProgress: (cur, dur) => {
            if (dur > 0) {
              const show = Math.max(1, Math.ceil((cur / dur) * finalWords.length));
              setMascotCaption(finalWords.slice(0, show).join(' '));
            }
          },
          onEnd: () => {
            setIsMascotTalking(false);
            setMascotCaption('ONCE AGAIN, HAPPY BIRTHDAY AKSHI! ❤️');
            // Hold final happy wave pose for 3.5 seconds
            const fadeTimer = setTimeout(() => setCakeCelebrationStage('fading'), 3500);
            const doneTimer = setTimeout(() => {
              stopMascotSpeech();
              stopDanceInstrumental();
              setIsMascotTalking(false);
              setMascotCaption(null);
              setCakeCelebrationStage('done');
              setCakeAnnouncementDone(true);
              setShowVoiceSparkle(false);
            }, 4400);
            celebrationTimersRef.current.push(fadeTimer, doneTimer);
          },
        });
      }, 15900);

      celebrationTimersRef.current.push(danceStartTimer, finalWishTimer);
    };

    celebrationTimersRef.current.forEach(clearTimeout);
    celebrationTimersRef.current = [
      // Reveal grand 3D "HAPPY BIRTHDAY / AKSHI! ❤️" title during central firework
      setTimeout(() => setCakeCelebrationStage('title'), 1450),
      // Stage 1: Mascot enters & waves
      setTimeout(() => {
        setCakeCelebrationStage('mascot_dance');
        setMascotCaption('');
      }, 4400),
      // Stage 2: Mascot speaks the full exact script synced to actual audio timeline
      setTimeout(() => {
        playMascotSpeech('greeting', isAudioEnabled, {
          onStart: () => setIsMascotTalking(true),
          onProgress: (cur, dur) => {
            if (dur > 0) {
              setMascotCaption(
                getProgressiveLine(cur / dur, greetingLines, lineWordCounts, totalGreetingWords)
              );
            }
          },
          onEnd: () => startDanceAndOutro(),
        });
      }, 6400),
    ];
  }, [isAudioEnabled, setCakeCelebrationStage, setIsMascotTalking]);

  const handleAnnouncementEnd = useCallback(() => {
    // Keep title & fireworks visible for their full cinematic arc
  }, []);

  const { micStatus, breathLevel, startListening, stopListening } = useBlowDetection({
    onBlowDetected: () => {
      extinguishAllCandles();
    },
  });

  useEffect(() => {
    if (allCandlesOut && !prevAllOutRef.current) {
      prevAllOutRef.current = true;
      stopListening();
      playCandleExtinguish(isAudioEnabled);
    } else if (!allCandlesOut) {
      prevAllOutRef.current = false;
    }
  }, [allCandlesOut, isAudioEnabled, stopListening]);

  useEffect(() => {
    if (openingStage !== OPENING_STAGES.CANDLE_BLOW) {
      stopListening();
    }
  }, [openingStage, stopListening]);

  const handleOpenRoyalDoors = () => {
    unlockBirthdayVoice();
    unlockSoundEffects();
    if (!isAudioEnabled) {
      toggleAudio();
    }
    playDoorUnlock(true);
    openRoyalDoors();
  };

  const handleStartCelebration = () => {
    if (!isAudioEnabled) {
      toggleAudio();
    }
    startCelebration();
  };

  const handleFallbackCut = () => {
    if (cakeCutDone) return;
    unlockBirthdayVoice();
    playCakeCut(isAudioEnabled);
    triggerCakeCut();
  };

  const isCakeInteractionActive =
    (openingStage === OPENING_STAGES.CANDLE_BLOW && !allCandlesOut) ||
    (openingStage === OPENING_STAGES.CAKE_CUT && !cakeCutDone);

  return (
    <div className="opening-overlay">
      {/* Warm Golden Portal Screen Illumination */}
      {openingStage === OPENING_STAGES.PORTAL_TRANSITION && (
        <div className="golden-portal-screen" aria-hidden="true" />
      )}

      {/* Champagne-gold sparkle & small confetti burst during cake-cut voice greeting & 30s birthday dance */}
      {(showVoiceSparkle ||
        (openingStage === OPENING_STAGES.CAKE_CUT &&
          cakeCelebrationStage === 'mascot_dance')) && (
        <div className="cake-voice-burst" aria-hidden="true">
          <span className="cv-sparkle s1">✦</span>
          <span className="cv-sparkle s2">✧</span>
          <span className="cv-sparkle s3">❤️</span>
          <span className="cv-sparkle s4">✦</span>
          <span className="cv-confetti c1" />
          <span className="cv-confetti c2" />
          <span className="cv-confetti c3" />
          <span className="cv-confetti c4" />
          <span className="cv-confetti c5" />
          <span className="cv-confetti c6" />
        </div>
      )}

      {/* 15s Welcome Dance Banner */}
      {openingStage === OPENING_STAGES.MASCOT_WELCOME_DANCE && showWelcomeMascotText && (
        <div className="opening-top-banner">
          <h2 className="opening-banner-title">WELCOME, AKSHI! ❤️</h2>
          <p className="opening-banner-sub">
            Lumi is here to celebrate your special day! ✨
          </p>
        </div>
      )}

      {/* Top Controls: Mute/Unmute & Skip */}
      <header className="welcome-topbar">
        <div className="opening-skip-group">
          {openingStage === OPENING_STAGES.MASCOT_WELCOME_DANCE && (
            <button
              type="button"
              className="back-world-btn"
              onClick={completeMascotWelcomeDance}
            >
              <SkipForward size={14} strokeWidth={1.6} />
              <span>Skip Welcome Dance</span>
            </button>
          )}
          {openingStage === OPENING_STAGES.CAKE_CUT &&
            cakeCelebrationStage === 'mascot_dance' && (
              <button
                type="button"
                className="back-world-btn"
                onClick={() => {
                  celebrationTimersRef.current.forEach(clearTimeout);
                  celebrationTimersRef.current = [];
                  stopDanceInstrumental();
                  stopMascotSpeech();
                  setIsMascotTalking(false);
                  setMascotCaption(null);
                  setCakeCelebrationStage('done');
                  setCakeAnnouncementDone(true);
                  setShowVoiceSparkle(false);
                }}
              >
                <SkipForward size={14} strokeWidth={1.6} />
                <span>Continue to Gift</span>
              </button>
            )}
          {openingStage !== OPENING_STAGES.GIFT_BOX &&
            openingStage !== OPENING_STAGES.PORTAL_TRANSITION && (
              <button
                type="button"
                className="back-world-btn"
                onClick={skipToGiftBox}
              >
                <Gift size={14} strokeWidth={1.6} />
                <span>Skip to Gift</span>
              </button>
            )}
          <button
            type="button"
            className="back-world-btn"
            onClick={skipOpeningToMainWorld}
          >
            <SkipForward size={14} strokeWidth={1.6} />
            <span>Enter Universe</span>
          </button>
        </div>

        <button
          type="button"
          className="audio-toggle"
          onClick={toggleAudio}
          aria-label={isAudioEnabled ? 'Mute ambient sound' : 'Play ambient sound'}
        >
          {isAudioEnabled ? <Volume2 size={16} strokeWidth={1.6} /> : <VolumeX size={16} strokeWidth={1.6} />}
          <span>{isAudioEnabled ? 'Sound On' : 'Sound Off'}</span>
        </button>
      </header>

      {/* Top Compact Banner during Active Candle Blow & Cake Cut (Zero Cake Overlap) */}
      {isCakeInteractionActive && (
        <div className="opening-top-banner">
          {openingStage === OPENING_STAGES.CANDLE_BLOW && !allCandlesOut && (
            <>
              <h2 className="opening-banner-title">
                Close your eyes, make a wish and blow your candles! ✨
              </h2>
              <p className="opening-banner-sub">
                Tap candles individually, use your microphone locally, or press Blow the Candles.
              </p>
              {micStatus === 'listening' && (
                <div className="breath-meter" aria-label="Microphone breath level">
                  <div
                    className="breath-meter-fill"
                    style={{ width: `${Math.round(breathLevel * 100)}%` }}
                  />
                </div>
              )}
              {micStatus === 'denied' && (
                <p className="opening-mic-note">
                  Microphone access declined — tap candles or use the button below.
                </p>
              )}
            </>
          )}

          {openingStage === OPENING_STAGES.CAKE_CUT && !cakeCutDone && (
            <>
              <h2 className="opening-banner-title">
                Now it&apos;s time for the birthday cake! 🎂
              </h2>
              <p className="opening-banner-sub">
                Let&apos;s cut your cake, Akshi! Drag the 3D knife onto the golden line or tap below.
              </p>
            </>
          )}
        </div>
      )}

      {/* Slim Bottom Action Bar for Active Candle Blow & Cake Cut */}
      {isCakeInteractionActive && (
        <div className="opening-bottom-bar">
          {openingStage === OPENING_STAGES.CANDLE_BLOW && !allCandlesOut && (
            <div className="opening-actions-row">
              {micStatus !== 'listening' && micStatus !== 'calibrating' && micStatus !== 'unsupported' && (
                <button
                  type="button"
                  className="back-world-btn"
                  onClick={startListening}
                >
                  <Mic size={15} />
                  <span>{micStatus === 'calibrating' ? 'Calibrating...' : 'Use Microphone'}</span>
                </button>
              )}

              <button
                type="button"
                className="enter-world-btn"
                onClick={extinguishAllCandles}
              >
                <Wind size={15} />
                <span>Blow the Candles</span>
              </button>
            </div>
          )}

          {openingStage === OPENING_STAGES.CAKE_CUT && !cakeCutDone && (
            <button
              type="button"
              className="enter-world-btn"
              onClick={handleFallbackCut}
            >
              <Cake size={15} />
              <span>CUT THE CAKE</span>
            </button>
          )}
        </div>
      )}

      {/* Elephant Banana Speech Bubble & Delayed "THROW BANANA 🍌" Button */}
      {openingStage === OPENING_STAGES.DOOR_OPENING && showBananaBubble && !bananaThrown && (
        <div className="elephant-banana-prompt" aria-live="polite">
          <div className="elephant-speech-bubble">Hey! Can you give me a banana, please?</div>
          {showThrowBananaBtn && (
            <button
              type="button"
              className="enter-world-btn throw-banana-btn"
              onClick={handleThrowBanana}
            >
              <span>THROW BANANA 🍌</span>
            </button>
          )}
        </div>
      )}

      {/* Stage Card for Door Intro, Cake Intro, Completion Prompts & Gift Box */}
      {!isCakeInteractionActive &&
        openingStage !== OPENING_STAGES.DOOR_OPENING &&
        openingStage !== OPENING_STAGES.MASCOT_WELCOME_DANCE &&
        openingStage !== OPENING_STAGES.PORTAL_TRANSITION && (
        <main className="opening-stage-card">
          {openingStage === OPENING_STAGES.ROYAL_DOOR_INTRO && (
            <div className="opening-copy-block">
              <div className="hero-ornament is-visible">
                <span className="ornament-line" />
                <Sparkles size={14} className="ornament-icon" />
                <span className="ornament-line" />
              </div>
              <p className="door-intro-eyebrow">A SPECIAL CELEBRATION AWAITS...</p>
              <h1 className="opening-heading">MADE JUST FOR YOU, AKSHI ❤️</h1>
              <button
                type="button"
                className="enter-world-btn"
                onClick={handleOpenRoyalDoors}
              >
                <Sparkles size={15} />
                <span>OPEN THE WORLD</span>
              </button>
            </div>
          )}

          {(openingStage === OPENING_STAGES.INTRO || openingStage === OPENING_STAGES.CAKE) && (
            <div className="opening-copy-block">
              <div className="hero-ornament is-visible">
                <span className="ornament-line" />
                <Sparkles size={14} className="ornament-icon" />
                <span className="ornament-line" />
              </div>
              <h1 className="opening-heading">Happy Birthday, Akshi! ❤️</h1>
              <p className="opening-sub">Today, this little world is all yours.</p>
              <p className="opening-hint-text">Let&apos;s start with a birthday wish...</p>
              <button
                type="button"
                className="enter-world-btn"
                onClick={handleStartCelebration}
              >
                <Sparkles size={15} />
                <span>START THE CELEBRATION</span>
              </button>
            </div>
          )}

          {openingStage === OPENING_STAGES.CANDLE_BLOW && allCandlesOut && (
            <div className="opening-copy-block">
              <h2 className="opening-heading">Wish made! ✨</h2>
              <p className="opening-sub">May all your little wishes come true!</p>
              <button
                type="button"
                className="enter-world-btn"
                onClick={proceedToCakeCut}
              >
                <Cake size={15} />
                <span>Continue to Cake Cutting</span>
              </button>
            </div>
          )}

          {openingStage === OPENING_STAGES.CAKE_CUT && (
            <>
              <BirthdayVoiceAnnouncement
                cakeCutDone={cakeCutDone}
                isActiveStage={openingStage === OPENING_STAGES.CAKE_CUT}
                isAudioEnabled={isAudioEnabled}
                onAnnouncementStart={handleAnnouncementStart}
                onAnnouncementEnd={handleAnnouncementEnd}
              />
              {mascotCaption &&
                (cakeCelebrationStage === 'mascot_dance' ||
                  cakeCelebrationStage === 'fading') && (
                  <div
                    className={`mascot-speech-bubble ${
                      cakeCelebrationStage === 'fading' ? 'is-fading' : ''
                    }`}
                    role="status"
                  >
                    {mascotCaption}
                  </div>
                )}
              {(cakeCelebrationStage === 'title' ||
                cakeCelebrationStage === 'fading') && (
                <p
                  className={`cake-celebration-subtitle ${
                    cakeCelebrationStage === 'fading' ? 'is-fading' : ''
                  }`}
                >
                  This Moment Is All Yours, Akshi! ❤️
                </p>
              )}
              {cakeCutDone && cakeAnnouncementDone && (
                <div className="opening-copy-block">
                  <h2 className="opening-heading">Yay! Cake cutting completed! ❤️</h2>
                  <p className="opening-sub">There&apos;s still one more surprise waiting...</p>
                  <button
                    type="button"
                    className="enter-world-btn"
                    onClick={proceedToGiftBox}
                  >
                    <Gift size={15} />
                    <span>See Your Gift</span>
                  </button>
                </div>
              )}
            </>
          )}

          {openingStage === OPENING_STAGES.GIFT_BOX && (
            <div className="opening-copy-block">
              <h2 className="opening-heading">
                Look! There&apos;s something waiting beside your cake...
              </h2>
              <p className="opening-sub">Your little surprise is inside this box! 🎁</p>
              <p className="opening-hint-text">
                Ready to enter your little universe? ❤️ Click the glowing emerald gift box!
              </p>
            </div>
          )}
        </main>
      )}
    </div>
  );
}
