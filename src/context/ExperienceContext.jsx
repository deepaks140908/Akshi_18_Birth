import { createContext, useContext, useState, useCallback, useMemo, useEffect, useRef } from 'react';
import { PHASES, PHASE_CONFIG, OPENING_STAGES } from '../config/phases';
import { PERFORMANCE_MODES, getPerformanceSettings } from '../config/performance';
import { useReducedMotion } from '../hooks/useReducedMotion';
import { MEMORIES } from '../data/memories';
import { JOURNEY_MILESTONES } from '../data/journey';
import { SPECIAL_QUALITIES } from '../data/specialQualities';
import { AZ_BOOK_PAGES } from '../data/azBook';
import { WORLD_ZONES } from '../data/littleWorld';
import { FRIENDSHIP_PROMISES } from '../data/promises';
import { HIDDEN_STARS, SURPRISE_EXPERIENCE_IDS } from '../data/surprises';
import { PAPER_PLANE_MESSAGES } from '../data/paperPlaneMessages';
import { playRibbonAndSeal, playStarChime } from '../utils/soundEffects';
import { stopDanceInstrumental } from '../utils/audioEngine';

const SURPRISE_STORAGE_KEY = 'akshi_birthday_surprises_v1';

function loadSurpriseProgress() {
  if (typeof window === 'undefined') {
    return {
      foundStarIds: [],
      openedGiftIds: [],
      discoveredSurprises: [],
      collectedButterflyIds: [],
    };
  }
  try {
    const raw = window.localStorage.getItem(SURPRISE_STORAGE_KEY);
    if (!raw) {
      return {
        foundStarIds: [],
        openedGiftIds: [],
        discoveredSurprises: [],
        collectedButterflyIds: [],
      };
    }
    const parsed = JSON.parse(raw);
    return {
      foundStarIds: Array.isArray(parsed.foundStarIds) ? parsed.foundStarIds : [],
      openedGiftIds: Array.isArray(parsed.openedGiftIds) ? parsed.openedGiftIds : [],
      discoveredSurprises: Array.isArray(parsed.discoveredSurprises)
        ? parsed.discoveredSurprises
        : [],
      collectedButterflyIds: Array.isArray(parsed.collectedButterflyIds)
        ? parsed.collectedButterflyIds
        : [],
    };
  } catch {
    return {
      foundStarIds: [],
      openedGiftIds: [],
      discoveredSurprises: [],
      collectedButterflyIds: [],
    };
  }
}

const ExperienceContext = createContext(null);

const CAKE_CANDLE_COUNT = 18;
const createCandlesState = (lit) => Array(CAKE_CANDLE_COUNT).fill(lit);

/**
 * Provides global phase, memory, journey, special qualities, book state,
 * Little World zone state, Promise Garden state, and audio state.
 */
export function ExperienceProvider({ children }) {
  const [currentPhase, setCurrentPhase] = useState(PHASES.OPENING);
  const [openingStage, setOpeningStage] = useState(OPENING_STAGES.ROYAL_DOOR_INTRO);
  const [candlesLit, setCandlesLit] = useState(() => createCandlesState(true));
  const [cakeCutDone, setCakeCutDone] = useState(false);
  const [cakeCelebrationStage, setCakeCelebrationStage] = useState('idle'); // 'idle' | 'fireworks' | 'title' | 'fading' | 'done'
  const [isReady, setIsReady] = useState(false);
  const [isAudioEnabled, setIsAudioEnabled] = useState(false);
  const [selectedMemoryIndex, setSelectedMemoryIndex] = useState(null);
  const [rabbitState, setRabbitStateRaw] = useState('IDLE');
  const [rabbitTargetIndex, setRabbitTargetIndex] = useState(null);
  const rabbitStateRef = useRef('IDLE');
  const queuedMemoryIndexRef = useRef(null);
  const rabbitTargetIndexRef = useRef(null);

  const setRabbitState = useCallback((nextState) => {
    rabbitStateRef.current = nextState;
    setRabbitStateRaw(nextState);
  }, []);

  const setRabbitTarget = useCallback((nextIdx) => {
    rabbitTargetIndexRef.current = nextIdx;
    setRabbitTargetIndex(nextIdx);
  }, []);

  const setQueuedMemory = useCallback((nextIdx) => {
    queuedMemoryIndexRef.current = nextIdx;
  }, []);
  const [selectedMilestoneIndex, setSelectedMilestoneIndex] = useState(null);
  const [journeyStationIndex, setJourneyStationIndex] = useState(-1);
  const [journeyTargetIndex, setJourneyTargetIndex] = useState(-1);
  const [isTrainTravelling, setIsTrainTravelling] = useState(false);
  const [selectedQualityIndex, setSelectedQualityIndex] = useState(null);
  const [museumStage, setMuseumStage] = useState('EXTERIOR'); // 'EXTERIOR' | 'ENTERING' | 'INSIDE' | 'WALKING' | 'EXITING'
  const [museumFromIndex, setMuseumFromIndex] = useState(0);
  const [visitedQualityIndices, setVisitedQualityIndices] = useState([]);
  const pendingQualityIndexRef = useRef(null);
  const [isBookOpen, setIsBookOpen] = useState(false);
  const [currentPageIndex, setCurrentPageIndex] = useState(0);
  const [activeWorldZone, setActiveWorldZone] = useState(null);
  const [visitedWorldZones, setVisitedWorldZones] = useState([]);
  const [worldMessage, setWorldMessage] = useState(null);
  const [selectedPromiseIndex, setSelectedPromiseIndex] = useState(null);
  const [openedPromiseIds, setOpenedPromiseIds] = useState([]);
  const [finaleStage, setFinaleStage] = useState('closed'); // 'closed' | 'opening' | 'reading' | 'folding_to_bench' | 'celebration'
  const [isForeverMessageVisible, setIsForeverMessageVisible] = useState(false);
  const [performanceMode, setPerformanceMode] = useState(PERFORMANCE_MODES.AUTO);
  const [webglContextLost, setWebglContextLost] = useState(false);
  const [isNavigatorOpen, setIsNavigatorOpen] = useState(false);

  // Phase 10: Unexpected Surprise state (persisted locally, zero server required)
  const initialProgress = useMemo(() => loadSurpriseProgress(), []);
  const [foundStarIds, setFoundStarIds] = useState(initialProgress.foundStarIds);
  const [openedGiftIds, setOpenedGiftIds] = useState(initialProgress.openedGiftIds);
  const [discoveredSurprises, setDiscoveredSurprises] = useState(
    initialProgress.discoveredSurprises
  );
  const [activeSurpriseModal, setActiveSurpriseModal] = useState(null);
  const [activeGiftPopup, setActiveGiftPopup] = useState(null);
  const [activeStarToast, setActiveStarToast] = useState(null);
  const [collectedButterflyIds, setCollectedButterflyIds] = useState(
    initialProgress.collectedButterflyIds
  );
  const [activeButterflyToast, setActiveButterflyToast] = useState(null);
  const [activeAdventureModal, setActiveAdventureModal] = useState(null);
  const [isKeepsakeBoxOpen, setIsKeepsakeBoxOpen] = useState(false);
  const [isGrandFinaleOpen, setIsGrandFinaleOpen] = useState(false);
  const [isMascotTalking, setIsMascotTalking] = useState(false);
  const [bunnySpeech, setBunnySpeech] = useState(null);
  const [paperPlaneStage, setPaperPlaneStageRaw] = useState('FLYING');
  const [paperPlaneIndex, setPaperPlaneIndex] = useState(0);
  const paperPlaneStageRef = useRef('FLYING');

  const setPaperPlaneStage = useCallback((next) => {
    paperPlaneStageRef.current = next;
    setPaperPlaneStageRaw(next);
  }, []);
  const [transitionState, setTransitionState] = useState({
    active: false,
    targetPhase: null,
    key: 0,
  });
  const transitionTimersRef = useRef([]);
  const isTransitioningRef = useRef(false);

  useEffect(() => {
    try {
      window.localStorage.setItem(
        SURPRISE_STORAGE_KEY,
        JSON.stringify({
          foundStarIds,
          openedGiftIds,
          discoveredSurprises,
          collectedButterflyIds,
        })
      );
    } catch {
      // Ignore storage quota errors cleanly
    }
  }, [foundStarIds, openedGiftIds, discoveredSurprises, collectedButterflyIds]);

  const prefersReducedMotion = useReducedMotion();
  const perfSettings = useMemo(
    () => getPerformanceSettings(performanceMode, prefersReducedMotion),
    [performanceMode, prefersReducedMotion]
  );

  const phaseConfig = useMemo(
    () => PHASE_CONFIG[currentPhase] || PHASE_CONFIG[PHASES.WELCOME],
    [currentPhase]
  );

  useEffect(() => {
    return () => {
      transitionTimersRef.current.forEach(clearTimeout);
      transitionTimersRef.current = [];
    };
  }, []);

  const resetOverlays = useCallback(() => {
    setSelectedMemoryIndex(null);
    setRabbitState('IDLE');
    setRabbitTarget(null);
    setQueuedMemory(null);
    setSelectedMilestoneIndex(null);
    setJourneyStationIndex(-1);
    setJourneyTargetIndex(-1);
    setIsTrainTravelling(false);
    setSelectedQualityIndex(null);
    setMuseumStage('EXTERIOR');
    setMuseumFromIndex(0);
    setVisitedQualityIndices([]);
    pendingQualityIndexRef.current = null;
    setIsBookOpen(false);
    setActiveWorldZone(null);
    setWorldMessage(null);
    setSelectedPromiseIndex(null);
    setFinaleStage('closed');
    setIsForeverMessageVisible(false);
    setIsNavigatorOpen(false);
    setActiveGiftPopup(null);
    setActiveSurpriseModal(null);
    setBunnySpeech(null);
  }, [setRabbitState, setRabbitTarget, setQueuedMemory]);

  const goToPhase = useCallback(
    (phaseId) => {
      if (!PHASE_CONFIG[phaseId]) return;

      if (phaseId === currentPhase) {
        resetOverlays();
        return;
      }

      // Prevent rapid repeated clicks from stacking simultaneous transitions
      if (isTransitioningRef.current) return;

      if (prefersReducedMotion) {
        resetOverlays();
        setCurrentPhase(phaseId);
        return;
      }

      isTransitioningRef.current = true;
      transitionTimersRef.current.forEach(clearTimeout);
      resetOverlays();

      setTransitionState((prev) => ({
        active: true,
        targetPhase: phaseId,
        key: prev.key + 1,
      }));

      const swapTimer = setTimeout(() => {
        setCurrentPhase(phaseId);
      }, 240);

      const endTimer = setTimeout(() => {
        isTransitioningRef.current = false;
        setTransitionState((prev) => ({ ...prev, active: false }));
      }, 780);

      transitionTimersRef.current = [swapTimer, endTimer];
    },
    [currentPhase, prefersReducedMotion, resetOverlays]
  );

  const enterWorld = useCallback(() => goToPhase(PHASES.MEMORIES), [goToPhase]);
  const backToWorld = useCallback(() => goToPhase(PHASES.WELCOME), [goToPhase]);
  const enterJourney = useCallback(() => goToPhase(PHASES.JOURNEY), [goToPhase]);
  const backToMemories = useCallback(() => goToPhase(PHASES.MEMORIES), [goToPhase]);
  const enterSpecial = useCallback(() => goToPhase(PHASES.SPECIAL), [goToPhase]);
  const backToJourney = useCallback(() => goToPhase(PHASES.JOURNEY), [goToPhase]);
  const enterBook = useCallback(() => goToPhase(PHASES.BOOK), [goToPhase]);
  const backToSpecial = useCallback(() => goToPhase(PHASES.SPECIAL), [goToPhase]);
  const enterLittleWorld = useCallback(() => goToPhase(PHASES.LITTLE_WORLD), [goToPhase]);
  const backToBook = useCallback(() => goToPhase(PHASES.BOOK), [goToPhase]);
  const enterPromises = useCallback(() => goToPhase(PHASES.PROMISES), [goToPhase]);
  const backToLittleWorld = useCallback(() => goToPhase(PHASES.LITTLE_WORLD), [goToPhase]);
  const enterFinale = useCallback(() => goToPhase(PHASES.FINALE), [goToPhase]);
  const backToPromises = useCallback(() => goToPhase(PHASES.PROMISES), [goToPhase]);
  const returnToBeginning = useCallback(() => goToPhase(PHASES.WELCOME), [goToPhase]);

  const selectMemory = useCallback((index) => {
    if (index >= 0 && index < MEMORIES.length) setSelectedMemoryIndex(index);
  }, []);

  const requestMemory = useCallback(
    (index) => {
      if (index < 0 || index >= MEMORIES.length) return;
      // Strict single-flight guard using ref to prevent rapid double-clicks
      if (rabbitStateRef.current !== 'IDLE') return;
      setSelectedMemoryIndex(null);
      setQueuedMemory(null);
      setRabbitTarget(index);
      setRabbitState('WALKING_TO_PHOTO');
    },
    [setRabbitState, setRabbitTarget, setQueuedMemory]
  );

  const openViewerFromRabbit = useCallback(
    (index) => {
      if (index < 0 || index >= MEMORIES.length) return;
      if (rabbitTargetIndexRef.current !== index) return;
      setSelectedMemoryIndex(index);
      setRabbitState('VIEWER_OPEN');
    },
    [setRabbitState]
  );

  const closeMemory = useCallback(() => {
    if (rabbitStateRef.current !== 'VIEWER_OPEN' && selectedMemoryIndex === null) return;
    setSelectedMemoryIndex(null);
    setQueuedMemory(null);
    if (rabbitTargetIndexRef.current !== null) {
      setRabbitState('RETURNING_CURRENT_PHOTO');
    } else {
      setRabbitState('IDLE');
    }
  }, [selectedMemoryIndex, setRabbitState, setQueuedMemory]);

  const advanceRabbitAfterPlace = useCallback(() => {
    if (queuedMemoryIndexRef.current !== null) {
      const nextIdx = queuedMemoryIndexRef.current;
      setQueuedMemory(null);
      setRabbitTarget(nextIdx);
      setRabbitState('WALKING_TO_NEXT_PHOTO');
      return;
    }
    setRabbitState('RETURNING_TO_IDLE');
  }, [setRabbitState, setRabbitTarget, setQueuedMemory]);

  const finishRabbitReturnToIdle = useCallback(() => {
    setRabbitTarget(null);
    setQueuedMemory(null);
    setRabbitState('IDLE');
  }, [setRabbitState, setRabbitTarget, setQueuedMemory]);

  const nextMemory = useCallback(() => {
    // Only allow Next when the viewer is fully open; prevent rapid overlapping transitions
    if (rabbitStateRef.current !== 'VIEWER_OPEN') return;
    const base = rabbitTargetIndexRef.current ?? selectedMemoryIndex ?? 0;
    const target = (base + 1) % MEMORIES.length;
    setSelectedMemoryIndex(null);
    setQueuedMemory(target);
    setRabbitState('RETURNING_CURRENT_PHOTO');
  }, [selectedMemoryIndex, setRabbitState, setQueuedMemory]);

  const prevMemory = useCallback(() => {
    // Only allow Prev when the viewer is fully open; prevent rapid overlapping transitions
    if (rabbitStateRef.current !== 'VIEWER_OPEN') return;
    const base = rabbitTargetIndexRef.current ?? selectedMemoryIndex ?? 0;
    const target = (base - 1 + MEMORIES.length) % MEMORIES.length;
    setSelectedMemoryIndex(null);
    setQueuedMemory(target);
    setRabbitState('RETURNING_CURRENT_PHOTO');
  }, [selectedMemoryIndex, setRabbitState, setQueuedMemory]);

  const clickPaperPlane = useCallback(() => {
    if (
      paperPlaneStageRef.current === 'LETTER_OPEN' ||
      paperPlaneStageRef.current === 'FINAL_MESSAGE' ||
      paperPlaneStageRef.current === 'DONE'
    ) {
      return;
    }
    setPaperPlaneStage('LETTER_OPEN');
  }, [setPaperPlaneStage]);

  const closePaperPlaneLetter = useCallback(() => {
    if (paperPlaneStageRef.current !== 'LETTER_OPEN') return;
    if (paperPlaneIndex >= PAPER_PLANE_MESSAGES.length - 1) {
      setPaperPlaneStage('FINAL_MESSAGE');
    } else {
      setPaperPlaneStage('READY_FOR_NEXT');
    }
  }, [paperPlaneIndex, setPaperPlaneStage]);

  const sendNextPaperPlane = useCallback(() => {
    if (paperPlaneStageRef.current !== 'READY_FOR_NEXT') return;
    setPaperPlaneIndex((prev) => Math.min(prev + 1, PAPER_PLANE_MESSAGES.length - 1));
    setPaperPlaneStage('FLYING');
  }, [setPaperPlaneStage]);

  const dismissPaperPlaneFinal = useCallback(() => {
    if (paperPlaneStageRef.current !== 'FINAL_MESSAGE') return;
    setPaperPlaneStage('DONE');
  }, [setPaperPlaneStage]);

  const selectMilestone = useCallback(
    (index) => {
      if (isTrainTravelling) return;
      if (index < -1 || index >= JOURNEY_MILESTONES.length) return;
      if (index === journeyStationIndex) {
        setSelectedMilestoneIndex(index >= 0 ? index : null);
        return;
      }
      setSelectedMilestoneIndex(null);
      setJourneyTargetIndex(index);
      setIsTrainTravelling(true);
    },
    [isTrainTravelling, journeyStationIndex]
  );

  const clearMilestone = useCallback(() => {
    if (isTrainTravelling) return;
    setSelectedMilestoneIndex(null);
  }, [isTrainTravelling]);

  const nextMilestone = useCallback(() => {
    if (isTrainTravelling) return;
    const nextIdx = Math.min(JOURNEY_MILESTONES.length - 1, journeyStationIndex + 1);
    if (nextIdx === journeyStationIndex) return;
    setSelectedMilestoneIndex(null);
    setJourneyTargetIndex(nextIdx);
    setIsTrainTravelling(true);
  }, [isTrainTravelling, journeyStationIndex]);

  const prevMilestone = useCallback(() => {
    if (isTrainTravelling) return;
    const prevIdx = Math.max(-1, journeyStationIndex - 1);
    if (prevIdx === journeyStationIndex) return;
    setSelectedMilestoneIndex(null);
    setJourneyTargetIndex(prevIdx);
    setIsTrainTravelling(true);
  }, [isTrainTravelling, journeyStationIndex]);

  const completeTrainArrival = useCallback((arrivedIndex) => {
    setJourneyStationIndex(arrivedIndex);
    setJourneyTargetIndex(arrivedIndex);
    setIsTrainTravelling(false);
    setSelectedMilestoneIndex(arrivedIndex >= 0 ? arrivedIndex : null);
  }, []);

  const selectQuality = useCallback(
    (index) => {
      if (index < 0 || index >= SPECIAL_QUALITIES.length) return;
      if (museumStage === 'ENTERING' || museumStage === 'EXITING' || museumStage === 'WALKING') {
        return;
      }
      if (museumStage === 'EXTERIOR') {
        pendingQualityIndexRef.current = null;
        setMuseumFromIndex(index);
        setSelectedQualityIndex(index);
        setVisitedQualityIndices((prev) => (prev.includes(index) ? prev : [...prev, index]));
        setMuseumStage('ENTERING');
      } else if (museumStage === 'INSIDE' && index !== selectedQualityIndex) {
        setMuseumFromIndex(selectedQualityIndex ?? 0);
        setSelectedQualityIndex(index);
        setVisitedQualityIndices((prev) => (prev.includes(index) ? prev : [...prev, index]));
        setMuseumStage('WALKING');
      }
    },
    [museumStage, selectedQualityIndex]
  );

  const clearQuality = useCallback(() => {
    if (museumStage === 'ENTERING' || museumStage === 'EXITING' || museumStage === 'WALKING') {
      return;
    }
    if (museumStage === 'INSIDE') {
      pendingQualityIndexRef.current = null;
      setMuseumFromIndex(selectedQualityIndex ?? 0);
      setMuseumStage('EXITING');
    } else {
      setSelectedQualityIndex(null);
      setMuseumStage('EXTERIOR');
    }
  }, [museumStage, selectedQualityIndex]);

  const nextQuality = useCallback(() => {
    if (museumStage !== 'INSIDE') return;
    const current = selectedQualityIndex ?? 0;
    if (current >= SPECIAL_QUALITIES.length - 1) return;
    const nextIdx = current + 1;
    setMuseumFromIndex(current);
    setSelectedQualityIndex(nextIdx);
    setVisitedQualityIndices((prev) => (prev.includes(nextIdx) ? prev : [...prev, nextIdx]));
    setMuseumStage('WALKING');
  }, [museumStage, selectedQualityIndex]);

  const prevQuality = useCallback(() => {
    if (museumStage !== 'INSIDE') return;
    const current = selectedQualityIndex ?? 0;
    if (current <= 0) return;
    const prevIdx = current - 1;
    setMuseumFromIndex(current);
    setSelectedQualityIndex(prevIdx);
    setVisitedQualityIndices((prev) => (prev.includes(prevIdx) ? prev : [...prev, prevIdx]));
    setMuseumStage('WALKING');
  }, [museumStage, selectedQualityIndex]);

  const finishMuseumEnter = useCallback(() => {
    setMuseumStage((prev) => (prev === 'ENTERING' ? 'INSIDE' : prev));
  }, []);

  const finishMuseumWalk = useCallback(() => {
    setMuseumStage((prev) => (prev === 'WALKING' ? 'INSIDE' : prev));
  }, []);

  const finishMuseumExit = useCallback(() => {
    pendingQualityIndexRef.current = null;
    setSelectedQualityIndex(null);
    setMuseumStage('EXTERIOR');
  }, []);

  const openBook = useCallback(() => setIsBookOpen(true), []);
  const closeBook = useCallback(() => setIsBookOpen(false), []);
  const nextBookPage = useCallback(() => {
    setCurrentPageIndex((prev) => Math.min(prev + 1, AZ_BOOK_PAGES.length - 1));
  }, []);
  const prevBookPage = useCallback(() => {
    setCurrentPageIndex((prev) => Math.max(prev - 1, 0));
  }, []);
  const goToBookPage = useCallback((index) => {
    if (index >= 0 && index < AZ_BOOK_PAGES.length) setCurrentPageIndex(index);
  }, []);

  const enterWorldZone = useCallback((zoneId) => {
    if (WORLD_ZONES.some((z) => z.id === zoneId)) {
      setWorldMessage(null);
      setActiveWorldZone(zoneId);
      setVisitedWorldZones((prev) => (prev.includes(zoneId) ? prev : [...prev, zoneId]));
    }
  }, []);

  const exitWorldZone = useCallback(() => {
    setWorldMessage(null);
    setActiveWorldZone(null);
  }, []);

  const showWorldMessage = useCallback((title, text, accentColor = '#D6B98C') => {
    setWorldMessage({ title, text, accentColor });
  }, []);

  const clearWorldMessage = useCallback(() => {
    setWorldMessage(null);
  }, []);

  const selectPromise = useCallback((index) => {
    if (index >= 0 && index < FRIENDSHIP_PROMISES.length) {
      setSelectedPromiseIndex(index);
      const id = FRIENDSHIP_PROMISES[index].id;
      setOpenedPromiseIds((prev) => (prev.includes(id) ? prev : [...prev, id]));
    }
  }, []);

  const closePromise = useCallback(() => {
    setSelectedPromiseIndex(null);
  }, []);

  const nextPromise = useCallback(() => {
    setSelectedPromiseIndex((prev) => {
      const next = prev === null ? 0 : Math.min(prev + 1, FRIENDSHIP_PROMISES.length - 1);
      const id = FRIENDSHIP_PROMISES[next].id;
      setOpenedPromiseIds((list) => (list.includes(id) ? list : [...list, id]));
      return next;
    });
  }, []);

  const prevPromise = useCallback(() => {
    setSelectedPromiseIndex((prev) => {
      const next = prev === null ? 0 : Math.max(prev - 1, 0);
      const id = FRIENDSHIP_PROMISES[next].id;
      setOpenedPromiseIds((list) => (list.includes(id) ? list : [...list, id]));
      return next;
    });
  }, []);

  const isPromisesCompleted = openedPromiseIds.length === FRIENDSHIP_PROMISES.length;

  const openFinalLetter = useCallback(() => {
    setFinaleStage((prev) => (prev === 'closed' ? 'opening' : prev));
  }, []);

  const finishEnvelopeOpening = useCallback(() => {
    setFinaleStage((prev) => (prev === 'opening' ? 'reading' : prev));
  }, []);

  const completeLetterReading = useCallback(() => {
    setIsForeverMessageVisible(false);
    setFinaleStage('folding_to_bench');
  }, []);

  const finishFoldingToBench = useCallback(() => {
    setFinaleStage((prev) => (prev === 'folding_to_bench' ? 'celebration' : prev));
  }, []);

  const revealForeverMessage = useCallback(() => {
    setIsForeverMessageVisible(true);
  }, []);

  const replayFinale = useCallback(() => {
    setIsForeverMessageVisible(false);
    setFinaleStage('closed');
  }, []);

  // Birthday Opening State Machine Controls (enforces strict order)
  const openRoyalDoors = useCallback(() => {
    setOpeningStage((prev) =>
      prev === OPENING_STAGES.ROYAL_DOOR_INTRO ? OPENING_STAGES.DOOR_OPENING : prev
    );
  }, []);

  const completeDoorOpening = useCallback(() => {
    setOpeningStage((prev) =>
      prev === OPENING_STAGES.DOOR_OPENING ? OPENING_STAGES.MASCOT_WELCOME_DANCE : prev
    );
  }, []);

  const completeMascotWelcomeDance = useCallback(() => {
    stopDanceInstrumental();
    setOpeningStage((prev) =>
      prev === OPENING_STAGES.MASCOT_WELCOME_DANCE ? OPENING_STAGES.CAKE : prev
    );
  }, []);

  const startCelebration = useCallback(() => {
    setOpeningStage((prev) =>
      prev === OPENING_STAGES.INTRO || prev === OPENING_STAGES.CAKE
        ? OPENING_STAGES.CANDLE_BLOW
        : prev
    );
  }, []);

  const extinguishCandle = useCallback((index) => {
    setCandlesLit((prev) => {
      if (!prev[index]) return prev;
      const next = [...prev];
      next[index] = false;
      return next;
    });
  }, []);

  const extinguishAllCandles = useCallback(() => {
    setCandlesLit(createCandlesState(false));
  }, []);

  const proceedToCakeCut = useCallback(() => {
    setOpeningStage((prev) =>
      prev === OPENING_STAGES.CANDLE_BLOW ? OPENING_STAGES.CAKE_CUT : prev
    );
  }, []);

  const triggerCakeCut = useCallback(() => {
    setCakeCutDone(true);
    setCakeCelebrationStage('idle');
  }, []);

  const proceedToGiftBox = useCallback(() => {
    setOpeningStage((prev) =>
      prev === OPENING_STAGES.CAKE_CUT ? OPENING_STAGES.GIFT_BOX : prev
    );
  }, []);

  const startPortalTransition = useCallback(() => {
    setOpeningStage((prev) =>
      prev === OPENING_STAGES.GIFT_BOX ? OPENING_STAGES.PORTAL_TRANSITION : prev
    );
  }, []);

  const completeOpeningToMainWorld = useCallback(() => {
    setOpeningStage(OPENING_STAGES.MAIN_WORLD);
    goToPhase(PHASES.WELCOME);
  }, [goToPhase]);

  const skipToGiftBox = useCallback(() => {
    stopDanceInstrumental();
    setCandlesLit(createCandlesState(false));
    setCakeCutDone(true);
    setCakeCelebrationStage('done');
    setOpeningStage(OPENING_STAGES.GIFT_BOX);
  }, []);

  const skipOpeningToMainWorld = useCallback(() => {
    stopDanceInstrumental();
    setOpeningStage(OPENING_STAGES.MAIN_WORLD);
    goToPhase(PHASES.WELCOME);
  }, [goToPhase]);

  const replayBirthdayOpening = useCallback(() => {
    stopDanceInstrumental();
    setCandlesLit(createCandlesState(true));
    setCakeCutDone(false);
    setCakeCelebrationStage('idle');
    setOpeningStage(OPENING_STAGES.CAKE);
    goToPhase(PHASES.OPENING);
  }, [goToPhase]);

  const isFinalSecretUnlocked = useMemo(
    () =>
      foundStarIds.length >= HIDDEN_STARS.length &&
      SURPRISE_EXPERIENCE_IDS.every((id) => discoveredSurprises.includes(id)),
    [foundStarIds, discoveredSurprises]
  );

  const markSurpriseDiscovered = useCallback((id) => {
    setDiscoveredSurprises((prev) => (prev.includes(id) ? prev : [...prev, id]));
  }, []);

  const discoverStar = useCallback(
    (star) => {
      if (!star) return;
      playStarChime(isAudioEnabled);
      setFoundStarIds((prev) => {
        const next = prev.includes(star.id) ? prev : [...prev, star.id];
        if (next.length >= HIDDEN_STARS.length) {
          setDiscoveredSurprises((d) =>
            d.includes('treasure_hunt') ? d : [...d, 'treasure_hunt']
          );
        }
        return next;
      });
      setActiveStarToast({
        id: star.id,
        label: star.label,
        note: star.note,
      });
    },
    [isAudioEnabled]
  );

  const dismissStarToast = useCallback(() => setActiveStarToast(null), []);

  const openSecretGift = useCallback(
    (gift) => {
      if (!gift) return;
      playRibbonAndSeal(isAudioEnabled);
      setOpenedGiftIds((prev) => (prev.includes(gift.id) ? prev : [...prev, gift.id]));
      setActiveGiftPopup(gift);
    },
    [isAudioEnabled]
  );

  const closeSecretGift = useCallback(() => setActiveGiftPopup(null), []);

  const openSurpriseModal = useCallback(
    (modalId) => {
      setIsNavigatorOpen(false);
      setActiveAdventureModal(null);
      setActiveSurpriseModal(modalId);
      if (SURPRISE_EXPERIENCE_IDS.includes(modalId)) {
        markSurpriseDiscovered(modalId);
      }
    },
    [markSurpriseDiscovered]
  );

  const closeSurpriseModal = useCallback(() => setActiveSurpriseModal(null), []);

  const collectButterfly = useCallback(
    (butterfly) => {
      if (!butterfly) return;
      playStarChime(isAudioEnabled);
      setCollectedButterflyIds((prev) =>
        prev.includes(butterfly.id) ? prev : [...prev, butterfly.id]
      );
      setActiveButterflyToast(butterfly);
    },
    [isAudioEnabled]
  );

  const dismissButterflyToast = useCallback(() => setActiveButterflyToast(null), []);

  const openAdventureModal = useCallback((modalId) => {
    setIsNavigatorOpen(false);
    setActiveSurpriseModal(null);
    setActiveAdventureModal(modalId);
  }, []);

  const closeAdventureModal = useCallback(() => setActiveAdventureModal(null), []);

  const openKeepsakeBox = useCallback(() => {
    setIsNavigatorOpen(false);
    setIsKeepsakeBoxOpen(true);
  }, []);

  const closeKeepsakeBox = useCallback(() => setIsKeepsakeBoxOpen(false), []);

  const launchGrandFinale = useCallback(() => {
    setIsNavigatorOpen(false);
    setIsGrandFinaleOpen(true);
  }, []);

  const closeGrandFinale = useCallback(() => setIsGrandFinaleOpen(false), []);

  const value = useMemo(
    () => ({
      currentPhase,
      phaseConfig,
      goToPhase,
      enterWorld,
      backToWorld,
      enterJourney,
      backToMemories,
      enterSpecial,
      backToJourney,
      enterBook,
      backToSpecial,
      enterLittleWorld,
      backToBook,
      enterPromises,
      backToLittleWorld,
      enterFinale,
      backToPromises,
      returnToBeginning,
      isReady,
      setIsReady,
      isAudioEnabled,
      setIsAudioEnabled,
      selectedMemoryIndex,
      selectMemory,
      closeMemory,
      nextMemory,
      prevMemory,
      rabbitState,
      setRabbitState,
      rabbitTargetIndex,
      requestMemory,
      openViewerFromRabbit,
      advanceRabbitAfterPlace,
      finishRabbitReturnToIdle,
      selectedMilestoneIndex,
      journeyStationIndex,
      journeyTargetIndex,
      isTrainTravelling,
      selectMilestone,
      clearMilestone,
      nextMilestone,
      prevMilestone,
      completeTrainArrival,
      selectedQualityIndex,
      museumStage,
      museumFromIndex,
      visitedQualityIndices,
      selectQuality,
      clearQuality,
      nextQuality,
      prevQuality,
      finishMuseumEnter,
      finishMuseumWalk,
      finishMuseumExit,
      isBookOpen,
      openBook,
      closeBook,
      currentPageIndex,
      nextBookPage,
      prevBookPage,
      goToBookPage,
      activeWorldZone,
      visitedWorldZones,
      enterWorldZone,
      exitWorldZone,
      worldMessage,
      showWorldMessage,
      clearWorldMessage,
      selectedPromiseIndex,
      openedPromiseIds,
      selectPromise,
      closePromise,
      nextPromise,
      prevPromise,
      isPromisesCompleted,
      finaleStage,
      isForeverMessageVisible,
      openFinalLetter,
      finishEnvelopeOpening,
      completeLetterReading,
      finishFoldingToBench,
      revealForeverMessage,
      replayFinale,
      performanceMode,
      setPerformanceMode,
      perfSettings,
      webglContextLost,
      setWebglContextLost,
      openingStage,
      setOpeningStage,
      candlesLit,
      cakeCutDone,
      cakeCelebrationStage,
      setCakeCelebrationStage,
      openRoyalDoors,
      completeDoorOpening,
      completeMascotWelcomeDance,
      startCelebration,
      extinguishCandle,
      extinguishAllCandles,
      proceedToCakeCut,
      triggerCakeCut,
      proceedToGiftBox,
      startPortalTransition,
      completeOpeningToMainWorld,
      skipToGiftBox,
      skipOpeningToMainWorld,
      replayBirthdayOpening,
      isNavigatorOpen,
      setIsNavigatorOpen,
      foundStarIds,
      openedGiftIds,
      discoveredSurprises,
      activeSurpriseModal,
      activeGiftPopup,
      activeStarToast,
      isFinalSecretUnlocked,
      discoverStar,
      dismissStarToast,
      openSecretGift,
      closeSecretGift,
      openSurpriseModal,
      closeSurpriseModal,
      markSurpriseDiscovered,
      collectedButterflyIds,
      activeButterflyToast,
      activeAdventureModal,
      collectButterfly,
      dismissButterflyToast,
      openAdventureModal,
      closeAdventureModal,
      isKeepsakeBoxOpen,
      openKeepsakeBox,
      closeKeepsakeBox,
      isGrandFinaleOpen,
      launchGrandFinale,
      closeGrandFinale,
      isMascotTalking,
      setIsMascotTalking,
      bunnySpeech,
      setBunnySpeech,
      paperPlaneStage,
      paperPlaneIndex,
      clickPaperPlane,
      closePaperPlaneLetter,
      sendNextPaperPlane,
      dismissPaperPlaneFinal,
      transitionState,
    }),
    [
      currentPhase,
      phaseConfig,
      goToPhase,
      enterWorld,
      backToWorld,
      enterJourney,
      backToMemories,
      enterSpecial,
      backToJourney,
      enterBook,
      backToSpecial,
      enterLittleWorld,
      backToBook,
      enterPromises,
      backToLittleWorld,
      enterFinale,
      backToPromises,
      returnToBeginning,
      isReady,
      isAudioEnabled,
      selectedMemoryIndex,
      selectMemory,
      closeMemory,
      nextMemory,
      prevMemory,
      rabbitState,
      setRabbitState,
      rabbitTargetIndex,
      requestMemory,
      openViewerFromRabbit,
      advanceRabbitAfterPlace,
      finishRabbitReturnToIdle,
      selectedMilestoneIndex,
      journeyStationIndex,
      journeyTargetIndex,
      isTrainTravelling,
      selectMilestone,
      clearMilestone,
      nextMilestone,
      prevMilestone,
      completeTrainArrival,
      selectedQualityIndex,
      museumStage,
      museumFromIndex,
      visitedQualityIndices,
      selectQuality,
      clearQuality,
      nextQuality,
      prevQuality,
      finishMuseumEnter,
      finishMuseumWalk,
      finishMuseumExit,
      isBookOpen,
      openBook,
      closeBook,
      currentPageIndex,
      nextBookPage,
      prevBookPage,
      goToBookPage,
      activeWorldZone,
      visitedWorldZones,
      enterWorldZone,
      exitWorldZone,
      worldMessage,
      showWorldMessage,
      clearWorldMessage,
      selectedPromiseIndex,
      openedPromiseIds,
      selectPromise,
      closePromise,
      nextPromise,
      prevPromise,
      isPromisesCompleted,
      finaleStage,
      isForeverMessageVisible,
      openFinalLetter,
      finishEnvelopeOpening,
      completeLetterReading,
      finishFoldingToBench,
      revealForeverMessage,
      replayFinale,
      performanceMode,
      perfSettings,
      webglContextLost,
      openingStage,
      candlesLit,
      cakeCutDone,
      cakeCelebrationStage,
      openRoyalDoors,
      completeDoorOpening,
      completeMascotWelcomeDance,
      startCelebration,
      extinguishCandle,
      extinguishAllCandles,
      proceedToCakeCut,
      triggerCakeCut,
      proceedToGiftBox,
      startPortalTransition,
      completeOpeningToMainWorld,
      skipToGiftBox,
      skipOpeningToMainWorld,
      replayBirthdayOpening,
      isNavigatorOpen,
      foundStarIds,
      openedGiftIds,
      discoveredSurprises,
      activeSurpriseModal,
      activeGiftPopup,
      activeStarToast,
      isFinalSecretUnlocked,
      discoverStar,
      dismissStarToast,
      openSecretGift,
      closeSecretGift,
      openSurpriseModal,
      closeSurpriseModal,
      markSurpriseDiscovered,
      collectedButterflyIds,
      activeButterflyToast,
      activeAdventureModal,
      collectButterfly,
      dismissButterflyToast,
      openAdventureModal,
      closeAdventureModal,
      isKeepsakeBoxOpen,
      openKeepsakeBox,
      closeKeepsakeBox,
      isGrandFinaleOpen,
      launchGrandFinale,
      closeGrandFinale,
      isMascotTalking,
      bunnySpeech,
      paperPlaneStage,
      paperPlaneIndex,
      clickPaperPlane,
      closePaperPlaneLetter,
      sendNextPaperPlane,
      dismissPaperPlaneFinal,
      transitionState,
    ]
  );

  return (
    <ExperienceContext.Provider value={value}>
      {children}
    </ExperienceContext.Provider>
  );
}

export function useExperience() {
  const ctx = useContext(ExperienceContext);
  if (!ctx) {
    throw new Error('useExperience must be used within an ExperienceProvider');
  }
  return ctx;
}
