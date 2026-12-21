import { useMemo } from 'react';
import { ExperienceProvider, useExperience } from './context/ExperienceContext';
import { PHASES } from './config/phases';
import { isWebGLAvailable } from './utils/webgl';
import ExperienceCanvas from './scene/ExperienceCanvas';
import BirthdayOpeningController from './components/ui/BirthdayOpeningController';
import WelcomeOverlay from './components/ui/WelcomeOverlay';
import MemoriesOverlay from './components/ui/MemoriesOverlay';
import MemoryViewer from './components/ui/MemoryViewer';
import JourneyOverlay from './components/ui/JourneyOverlay';
import JourneyMilestonePanel from './components/ui/JourneyMilestonePanel';
import SpecialOverlay from './components/ui/SpecialOverlay';
import SpecialQualityPanel from './components/ui/SpecialQualityPanel';
import BookOverlay from './components/book/BookOverlay';
import BookReader from './components/book/BookReader';
import LittleWorldOverlay from './components/ui/LittleWorldOverlay';
import PromisesOverlay from './components/ui/PromisesOverlay';
import PromisePanel from './components/ui/PromisePanel';
import FinaleOverlay from './components/ui/FinaleOverlay';
import FinalLetterModal from './components/ui/FinalLetterModal';
import SectionNavigator from './components/ui/SectionNavigator';
import SurpriseModal from './components/ui/SurpriseModal';
import AdventureModal from './components/ui/AdventureModal';
import KeepsakeBoxModal from './components/ui/KeepsakeBoxModal';
import GrandFinaleOverlay from './components/ui/GrandFinaleOverlay';
import MiniMusicPlayer from './components/ui/MiniMusicPlayer';
import TouchOfMagicLayer from './components/ui/TouchOfMagicLayer';
import SectionTransitionOverlay from './components/ui/SectionTransitionOverlay';
import BunnySpeechBubble from './components/ui/BunnySpeechBubble';
import PaperPlaneUI from './components/ui/PaperPlaneUI';
import WebGLFallback from './components/ui/WebGLFallback';

function ExperienceStage() {
  const { currentPhase, webglContextLost, isKeepsakeBoxOpen, closeKeepsakeBox } =
    useExperience();
  const webglSupported = useMemo(() => isWebGLAvailable(), []);

  return (
    <div className="experience-root">
      {webglSupported && !webglContextLost ? <ExperienceCanvas /> : <WebGLFallback />}

      {currentPhase === PHASES.OPENING && <BirthdayOpeningController />}
      {currentPhase === PHASES.WELCOME && <WelcomeOverlay />}
      {currentPhase === PHASES.MEMORIES && <MemoriesOverlay />}
      {currentPhase === PHASES.JOURNEY && <JourneyOverlay />}
      {currentPhase === PHASES.SPECIAL && <SpecialOverlay />}
      {currentPhase === PHASES.BOOK && <BookOverlay />}
      {currentPhase === PHASES.LITTLE_WORLD && <LittleWorldOverlay />}
      {currentPhase === PHASES.PROMISES && <PromisesOverlay />}
      {currentPhase === PHASES.FINALE && <FinaleOverlay />}

      <MemoryViewer />
      <JourneyMilestonePanel />
      <SpecialQualityPanel />
      <BookReader />
      <PromisePanel />
      <FinalLetterModal />
      <SurpriseModal />
      <AdventureModal />
      <KeepsakeBoxModal isOpen={isKeepsakeBoxOpen} onClose={closeKeepsakeBox} />
      <GrandFinaleOverlay />
      <TouchOfMagicLayer />
      <MiniMusicPlayer />
      <BunnySpeechBubble />
      <PaperPlaneUI />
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
