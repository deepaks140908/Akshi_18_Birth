import { lazy, Suspense, useMemo } from 'react';
import { ExperienceProvider, useExperience } from './context/ExperienceContext';
import { PHASES } from './config/phases';
import { isWebGLAvailable } from './utils/webgl';
import ExperienceCanvas from './scene/ExperienceCanvas';
import BirthdayOpeningController from './components/ui/BirthdayOpeningController';
import SectionNavigator from './components/ui/SectionNavigator';
import MiniMusicPlayer from './components/ui/MiniMusicPlayer';
import SectionTransitionOverlay from './components/ui/SectionTransitionOverlay';

const WelcomeOverlay = lazy(() => import('./components/ui/WelcomeOverlay'));
const MemoriesOverlay = lazy(() => import('./components/ui/MemoriesOverlay'));
const MemoryViewer = lazy(() => import('./components/ui/MemoryViewer'));
const JourneyOverlay = lazy(() => import('./components/ui/JourneyOverlay'));
const JourneyMilestonePanel = lazy(() => import('./components/ui/JourneyMilestonePanel'));
const SpecialOverlay = lazy(() => import('./components/ui/SpecialOverlay'));
const SpecialQualityPanel = lazy(() => import('./components/ui/SpecialQualityPanel'));
const BookOverlay = lazy(() => import('./components/book/BookOverlay'));
const BookReader = lazy(() => import('./components/book/BookReader'));
const LittleWorldOverlay = lazy(() => import('./components/ui/LittleWorldOverlay'));
const PromisesOverlay = lazy(() => import('./components/ui/PromisesOverlay'));
const PromisePanel = lazy(() => import('./components/ui/PromisePanel'));
const FinaleOverlay = lazy(() => import('./components/ui/FinaleOverlay'));
const FinalLetterModal = lazy(() => import('./components/ui/FinalLetterModal'));
const SurpriseModal = lazy(() => import('./components/ui/SurpriseModal'));
const AdventureModal = lazy(() => import('./components/ui/AdventureModal'));
const KeepsakeBoxModal = lazy(() => import('./components/ui/KeepsakeBoxModal'));
const GrandFinaleOverlay = lazy(() => import('./components/ui/GrandFinaleOverlay'));
const TouchOfMagicLayer = lazy(() => import('./components/ui/TouchOfMagicLayer'));
const BunnySpeechBubble = lazy(() => import('./components/ui/BunnySpeechBubble'));
const PaperPlaneUI = lazy(() => import('./components/ui/PaperPlaneUI'));
const WebGLFallback = lazy(() => import('./components/ui/WebGLFallback'));

function ExperienceStage() {
  const {
    currentPhase,
    webglContextLost,
    isKeepsakeBoxOpen,
    closeKeepsakeBox,
    selectedMemoryIndex,
    selectedMilestoneIndex,
    selectedQualityIndex,
    isBookOpen,
    selectedPromiseIndex,
    finaleStage,
    activeSurpriseModal,
    activeGiftPopup,
    activeStarToast,
    activeAdventureModal,
    activeButterflyToast,
    isGrandFinaleOpen,
  } = useExperience();
  const webglSupported = useMemo(() => isWebGLAvailable(), []);

  return (
    <div className="experience-root">
      {webglSupported && !webglContextLost ? (
        <ExperienceCanvas />
      ) : (
        <Suspense fallback={null}>
          <WebGLFallback />
        </Suspense>
      )}

      {currentPhase === PHASES.OPENING && <BirthdayOpeningController />}

      <Suspense fallback={null}>
        {currentPhase === PHASES.WELCOME && <WelcomeOverlay />}
        {currentPhase === PHASES.MEMORIES && <MemoriesOverlay />}
        {currentPhase === PHASES.JOURNEY && <JourneyOverlay />}
        {currentPhase === PHASES.SPECIAL && <SpecialOverlay />}
        {currentPhase === PHASES.BOOK && <BookOverlay />}
        {currentPhase === PHASES.LITTLE_WORLD && <LittleWorldOverlay />}
        {currentPhase === PHASES.PROMISES && <PromisesOverlay />}
        {currentPhase === PHASES.FINALE && <FinaleOverlay />}

        {selectedMemoryIndex !== null && <MemoryViewer />}
        {selectedMilestoneIndex !== null && <JourneyMilestonePanel />}
        {selectedQualityIndex !== null && <SpecialQualityPanel />}
        {isBookOpen && <BookReader />}
        {selectedPromiseIndex !== null && <PromisePanel />}
        {finaleStage === 'reading' && <FinalLetterModal />}
        {Boolean(activeSurpriseModal || activeGiftPopup || activeStarToast) && <SurpriseModal />}
        {Boolean(activeAdventureModal || activeButterflyToast) && <AdventureModal />}
        {isKeepsakeBoxOpen && (
          <KeepsakeBoxModal isOpen={isKeepsakeBoxOpen} onClose={closeKeepsakeBox} />
        )}
        {isGrandFinaleOpen && <GrandFinaleOverlay />}
        {currentPhase !== PHASES.OPENING && (
          <>
            <TouchOfMagicLayer />
            <BunnySpeechBubble />
            <PaperPlaneUI />
          </>
        )}
      </Suspense>

      <MiniMusicPlayer />
      <SectionTransitionOverlay />
      <SectionNavigator />
    </div>
  );
}

/**
 * Root application shell for Akshi's World.
 * Complete Phases 1–8 experience.
 */
export default function App() {
  return (
    <ExperienceProvider>
      <ExperienceStage />
    </ExperienceProvider>
  );
}
