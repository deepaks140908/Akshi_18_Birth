import { useEffect, useRef } from 'react';
import { Cake, Gift, Mic, SkipForward, Sparkles, Volume2, VolumeX, Wind } from 'lucide-react';
import { OPENING_STAGES } from '../../config/phases';
import { useExperience } from '../../context/ExperienceContext';
import { useAmbientAudio } from '../../hooks/useAmbientAudio';
import { useBlowDetection } from '../../hooks/useBlowDetection';
import { playCakeCut, playCandleExtinguish } from '../../utils/soundEffects';

/**
 * UI & State Controller for Phase 1 Ultimate Cinematic Birthday Opening.
 * Coordinates INTRO -> CAKE -> CANDLE_BLOW -> CAKE_CUT -> GIFT_BOX -> PORTAL_TRANSITION -> MAIN_WORLD.
 */
export default function BirthdayOpeningController() {
  const {
    openingStage,
    candlesLit,
    cakeCutDone,
    startCelebration,
    extinguishAllCandles,
    proceedToCakeCut,
    triggerCakeCut,
    proceedToGiftBox,
    skipToGiftBox,
    skipOpeningToMainWorld,
  } = useExperience();

  const { isAudioEnabled, toggleAudio } = useAmbientAudio();
  const prevAllOutRef = useRef(false);

  const allCandlesOut = candlesLit.every((lit) => !lit);

  const { micStatus, breathLevel, startListening, stopListening } = useBlowDetection({
    onBlowDetected: () => {
      extinguishAllCandles();
    },
  });

  // Play candle extinguish sound once when all candles go out & stop mic
  useEffect(() => {
    if (allCandlesOut && !prevAllOutRef.current) {
      prevAllOutRef.current = true;
      stopListening();
      playCandleExtinguish(isAudioEnabled);
    } else if (!allCandlesOut) {
      prevAllOutRef.current = false;
    }
  }, [allCandlesOut, isAudioEnabled, stopListening]);

  // Stop microphone if user leaves CANDLE_BLOW stage
  useEffect(() => {
    if (openingStage !== OPENING_STAGES.CANDLE_BLOW) {
      stopListening();
    }
  }, [openingStage, stopListening]);

  const handleStartCelebration = () => {
    if (!isAudioEnabled) {
      toggleAudio();
    }
    startCelebration();
  };

  const handleFallbackCut = () => {
    if (cakeCutDone) return;
    playCakeCut(isAudioEnabled);
    triggerCakeCut();
  };

  return (
    <div className="opening-overlay">
      {/* Warm Golden Portal Screen Illumination */}
      {openingStage === OPENING_STAGES.PORTAL_TRANSITION && (
        <div className="golden-portal-screen" aria-hidden="true" />
      )}

      {/* Top Controls: Mute/Unmute & Skip */}
      <header className="welcome-topbar">
        <div className="opening-skip-group">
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

      {/* Stage Copy & Interactive Controls */}
      {openingStage !== OPENING_STAGES.PORTAL_TRANSITION && (
        <main className="opening-stage-card">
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

          {openingStage === OPENING_STAGES.CANDLE_BLOW && !allCandlesOut && (
            <div className="opening-copy-block">
              <h2 className="opening-heading">
                Close your eyes, make a wish and blow your candles! ✨
              </h2>
              <p className="opening-hint-text">
                Tap individual candles, use your microphone locally (audio is never recorded), or use the button below.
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
                  Microphone access was declined — no worries, use the button or tap the candles!
                </p>
              )}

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

          {openingStage === OPENING_STAGES.CAKE_CUT && !cakeCutDone && (
            <div className="opening-copy-block">
              <h2 className="opening-heading">Now it&apos;s time for the birthday cake! 🎂</h2>
              <p className="opening-sub">Let&apos;s cut your cake, Akshi!</p>
              <p className="opening-hint-text">
                Drag the 3D knife onto the golden cutting guide, or tap below.
              </p>
              <button
                type="button"
                className="enter-world-btn"
                onClick={handleFallbackCut}
              >
                <Cake size={15} />
                <span>CUT THE CAKE</span>
              </button>
            </div>
          )}

          {openingStage === OPENING_STAGES.CAKE_CUT && cakeCutDone && (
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
