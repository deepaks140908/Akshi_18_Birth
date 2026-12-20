import { useCallback, useState } from 'react';
import { OPENING_STAGES } from '../../config/phases';
import { useExperience } from '../../context/ExperienceContext';
import { useViewport } from '../../hooks/useViewport';
import { playCakeCut, playGiftPortal, playRibbonAndSeal } from '../../utils/soundEffects';
import { unlockBirthdayVoice } from '../../utils/audioEngine';
import BirthdayCake3D from './BirthdayCake3D';
import GiftBox3D from './GiftBox3D';
import GoldenPortalTransition from './GoldenPortalTransition';
import CakeCutFireworks3D from './CakeCutFireworks3D';
import CakeCutTitle3D from './CakeCutTitle3D';
import RoyalGoldenDoorIntro from './RoyalGoldenDoorIntro';
import GalaDecor from '../shared/GalaDecor';
import RoyalMascot3D from '../shared/RoyalMascot3D';

/**
 * Root 3D scene for Phase 1 Ultimate Cinematic Birthday Opening.
 * Coordinates Cake -> Candles -> Cake Cut -> Gift Box -> Golden Portal -> Main World.
 */
export default function BirthdayOpeningScene() {
  const {
    openingStage,
    candlesLit,
    extinguishCandle,
    cakeCutDone,
    cakeCelebrationStage,
    triggerCakeCut,
    completeDoorOpening,
    startPortalTransition,
    completeOpeningToMainWorld,
    isAudioEnabled,
    perfSettings,
    isMascotTalking,
  } = useExperience();
  const { isMobile, isSmallPhone, isLandscape } = useViewport();

  const [giftOpening, setGiftOpening] = useState(false);

  const handleCutTriggered = useCallback(() => {
    if (cakeCutDone) return;
    unlockBirthdayVoice();
    playCakeCut(isAudioEnabled);
    triggerCakeCut();
  }, [cakeCutDone, isAudioEnabled, triggerCakeCut]);

  const handleGiftOpenStart = useCallback(() => {
    if (giftOpening) return;
    setGiftOpening(true);
    playRibbonAndSeal(isAudioEnabled);
  }, [giftOpening, isAudioEnabled]);

  const handleGiftOpenComplete = useCallback(() => {
    playGiftPortal(isAudioEnabled);
    startPortalTransition();
  }, [isAudioEnabled, startPortalTransition]);

  const isWelcomeDance = openingStage === OPENING_STAGES.MASCOT_WELCOME_DANCE;
  const isBirthdayDance =
    openingStage === OPENING_STAGES.CAKE_CUT && cakeCelebrationStage === 'mascot_dance';

  return (
    <group>
      <GalaDecor position={[0, 0, 0]} />

      {/* Reusable 3D Mascot for 15s Welcome Dance & 30s Talking Birthday Dance */}
      <RoyalMascot3D
        visible={isWelcomeDance || isBirthdayDance}
        mode={isBirthdayDance ? 'birthday_dance' : 'welcome_dance'}
        position={
          isBirthdayDance
            ? isMobile
              ? [0, -0.45, 1.85]
              : [1.18, -0.45, 0.85]
            : [0, -0.35, 1.45]
        }
        scale={
          isBirthdayDance
            ? isSmallPhone
              ? 0.72
              : isMobile
                ? isLandscape
                  ? 0.68
                  : 0.78
                : 0.76
            : isSmallPhone
              ? 0.76
              : 0.92
        }
        isTalking={isBirthdayDance && isMascotTalking}
      />

      {/* Royal Golden Double Door Intro (only before cake opening) */}
      <RoyalGoldenDoorIntro
        visible={
          openingStage === OPENING_STAGES.ROYAL_DOOR_INTRO ||
          openingStage === OPENING_STAGES.DOOR_OPENING
        }
        isOpening={openingStage === OPENING_STAGES.DOOR_OPENING}
        onOpenComplete={completeDoorOpening}
        particleCount={perfSettings.tier === 'quality' ? 64 : 32}
      />

      {/* Prominent 3D Birthday Cake */}
      <BirthdayCake3D
        candlesLit={candlesLit}
        canExtinguish={openingStage === OPENING_STAGES.CANDLE_BLOW}
        onExtinguishCandle={extinguishCandle}
        showCuttingGuide={openingStage === OPENING_STAGES.CAKE_CUT}
        isCut={cakeCutDone}
        onCutTriggered={handleCutTriggered}
        showCrumbs={perfSettings.tier === 'quality'}
      />

      {/* Luxury Emerald Gift Box Beside the Cake */}
      <GiftBox3D
        isHighlighted={openingStage === OPENING_STAGES.GIFT_BOX}
        isInteractive={openingStage === OPENING_STAGES.GIFT_BOX}
        isOpening={giftOpening}
        onOpenStart={handleGiftOpenStart}
        onOpenComplete={handleGiftOpenComplete}
      />

      {/* Grand 3D Fireworks + 3D Extruded "HAPPY BIRTHDAY AKSHI!" Title */}
      <CakeCutFireworks3D
        active={
          openingStage === OPENING_STAGES.CAKE_CUT &&
          (cakeCelebrationStage === 'fireworks' ||
            cakeCelebrationStage === 'title' ||
            cakeCelebrationStage === 'mascot_dance' ||
            cakeCelebrationStage === 'fading')
        }
        fading={
          cakeCelebrationStage === 'fading' || cakeCelebrationStage === 'mascot_dance'
        }
        isAudioEnabled={isAudioEnabled}
        perfSettings={perfSettings}
      />

      <CakeCutTitle3D
        visible={
          openingStage === OPENING_STAGES.CAKE_CUT &&
          (cakeCelebrationStage === 'title' ||
            cakeCelebrationStage === 'mascot_dance' ||
            cakeCelebrationStage === 'fading')
        }
        fading={cakeCelebrationStage === 'fading'}
      />

      {/* Cinematic Golden Explosion & Portal Transition */}
      <GoldenPortalTransition
        active={openingStage === OPENING_STAGES.PORTAL_TRANSITION}
        particleCount={perfSettings.tier === 'quality' ? 240 : 120}
        onComplete={completeOpeningToMainWorld}
      />
    </group>
  );
}
