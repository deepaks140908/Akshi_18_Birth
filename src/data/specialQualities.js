/**
 * Editable data for Phase 4 ("WHY YOU'RE SO SPECIAL").
 * Keep all five titles, descriptions, visual keys, and 3D coordinates here
 * so content can be updated without modifying 3D or UI components.
 */
export const SPECIAL_QUALITIES = [
  {
    id: 'a-beautiful-heart',
    letter: 'A',
    title: 'A BEAUTIFUL HEART',
    description:
      'Your kindness, understanding and the way you care about others make you a genuinely beautiful person.',
    visual: 'emeraldFlower',
    position: [-3.5, -0.34, -52.5],
    cameraOffset: [0.35, 0.95, 2.55],
  },
  {
    id: 'my-second-mother',
    letter: 'B',
    title: 'MY SECOND MOTHER',
    description:
      'You have cared for me in ways that feel like a second mother. Your support means more than words can explain.',
    visual: 'protectiveLight',
    position: [-1.85, -0.24, -54.5],
    cameraOffset: [0.2, 0.95, 2.55],
  },
  {
    id: 'a-good-sister',
    letter: 'C',
    title: 'A GOOD SISTER',
    description:
      "You're not just a friend. You're someone I can look up to, trust and share everything with, just like a sister.",
    visual: 'connectedObjects',
    position: [0, -0.18, -55.3],
    cameraOffset: [0, 0.98, 2.6],
  },
  {
    id: 'our-little-child',
    letter: 'D',
    title: 'OUR LITTLE CHILD',
    description:
      'Engalukku nee oru kolandhai maadhiri! Your cute reactions, childish behaviour and little habits make you so special. Never lose that side of yourself.',
    visual: 'plushTeddy',
    position: [1.85, -0.24, -54.5],
    cameraOffset: [-0.2, 0.95, 2.55],
  },
  {
    id: 'my-biggest-support',
    letter: 'E',
    title: 'MY BIGGEST SUPPORT',
    description:
      "During my difficult days, you stood beside me and gave me strength. I'll always be grateful for that.",
    visual: 'twinPillars',
    position: [0, -0.24, -53.8],
    cameraOffset: [0, 0.95, 2.55],
  },
];

/**
 * Zero-rerender shared first-person museum camera & door state.
 */
export const museumCameraState = {
  isMoving: false,
  camPos: [0, 1.55, -44.8],
  lookAt: [0, 0.85, -49.5],
};
