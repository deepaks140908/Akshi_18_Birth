/**
 * Phase registry for Akshi's World.
 * Includes the Phase 1 Cinematic Birthday Opening sequence and all 8 chapters.
 */
export const PHASES = {
  OPENING: 'opening',
  WELCOME: 'welcome',
  MEMORIES: 'memories',
  JOURNEY: 'journey',
  SPECIAL: 'special',
  BOOK: 'book',
  LITTLE_WORLD: 'little_world',
  PROMISES: 'promises',
  FINALE: 'finale',
};

export const OPENING_STAGES = {
  ROYAL_DOOR_INTRO: 'ROYAL_DOOR_INTRO',
  DOOR_OPENING: 'DOOR_OPENING',
  MASCOT_WELCOME_DANCE: 'MASCOT_WELCOME_DANCE',
  INTRO: 'INTRO',
  CAKE: 'CAKE',
  CANDLE_BLOW: 'CANDLE_BLOW',
  CAKE_CUT: 'CAKE_CUT',
  GIFT_BOX: 'GIFT_BOX',
  PORTAL_TRANSITION: 'PORTAL_TRANSITION',
  MAIN_WORLD: 'MAIN_WORLD',
};

export const PHASE_CONFIG = {
  [PHASES.OPENING]: {
    id: PHASES.OPENING,
    chapter: 'CELEBRATION',
    label: 'Birthday Opening',
    cameraPosition: [0, 1.55, 6.2],
    cameraTarget: [-0.25, 0.55, 0],
    fov: 42,
  },
  [PHASES.WELCOME]: {
    id: PHASES.WELCOME,
    chapter: 'CHAPTER I',
    label: 'The Gift',
    cameraPosition: [0, 1.35, 6.4],
    cameraTarget: [0, 0.55, 0],
    fov: 42,
  },
  [PHASES.MEMORIES]: {
    id: PHASES.MEMORIES,
    chapter: 'CHAPTER II',
    label: 'Our Little Memories',
    cameraPosition: [0, 1.48, -5.6],
    cameraTarget: [0, 0.72, -12.3],
    fov: 44,
  },
  [PHASES.JOURNEY]: {
    id: PHASES.JOURNEY,
    chapter: 'CHAPTER III',
    label: 'Our Friendship Journey',
    cameraPosition: [0, 2.75, -17.0],
    cameraTarget: [0, -0.05, -30.5],
    fov: 46,
  },
  [PHASES.SPECIAL]: {
    id: PHASES.SPECIAL,
    chapter: 'CHAPTER IV',
    label: "Why You're So Special",
    cameraPosition: [0, 2.15, -45.8],
    cameraTarget: [0, 0.55, -53.8],
    fov: 44,
  },
  [PHASES.BOOK]: {
    id: PHASES.BOOK,
    chapter: 'CHAPTER V',
    label: '26 Little Things About You',
    cameraPosition: [0, 1.4, -62.5],
    cameraTarget: [0, 0.42, -68.0],
    fov: 42,
  },
  [PHASES.LITTLE_WORLD]: {
    id: PHASES.LITTLE_WORLD,
    chapter: 'CHAPTER VI',
    label: "Akshi's Little World",
    cameraPosition: [0, 2.65, -75.8],
    cameraTarget: [0, 0.35, -83.8],
    fov: 44,
  },
  [PHASES.PROMISES]: {
    id: PHASES.PROMISES,
    chapter: 'CHAPTER VII',
    label: 'Our Friendship Promises',
    cameraPosition: [0, 2.35, -93.2],
    cameraTarget: [0, 0.85, -101.2],
    fov: 44,
  },
  [PHASES.FINALE]: {
    id: PHASES.FINALE,
    chapter: 'CHAPTER VIII',
    label: 'A Letter From Your Forever Friend',
    cameraPosition: [0, 1.55, -110.2],
    cameraTarget: [0, 0.55, -116.5],
    fov: 44,
  },
};

export const PHASE_ORDER = [
  PHASES.OPENING,
  PHASES.WELCOME,
  PHASES.MEMORIES,
  PHASES.JOURNEY,
  PHASES.SPECIAL,
  PHASES.BOOK,
  PHASES.LITTLE_WORLD,
  PHASES.PROMISES,
  PHASES.FINALE,
];
