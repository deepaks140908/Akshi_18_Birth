export const MUSEUM_CENTER = [0, -0.65, -55.2];
export const MUSEUM_EXHIBIT_RADIUS = 4.25;
export const MUSEUM_PATH_RADIUS = 2.65;

/**
 * Editable data for Phase 4 ("WHY YOU'RE SO SPECIAL" / Magical Friendship Museum).
 * All five titles and descriptions are preserved verbatim.
 */
export const SPECIAL_QUALITIES = [
  {
    id: 'a-beautiful-heart',
    letter: 'A',
    title: 'A BEAUTIFUL HEART',
    description:
      'Your kindness, understanding and the way you care about others make you a genuinely beautiful person.',
    visual: 'emeraldFlower',
    angle: (-Math.PI * 2) / 3,
  },
  {
    id: 'my-second-mother',
    letter: 'B',
    title: 'MY SECOND MOTHER',
    description:
      'You have cared for me in ways that feel like a second mother. Your support means more than words can explain.',
    visual: 'protectiveLight',
    angle: -Math.PI / 3,
  },
  {
    id: 'a-good-sister',
    letter: 'C',
    title: 'A GOOD SISTER',
    description:
      "You're not just a friend. You're someone I can look up to, trust and share everything with, just like a sister.",
    visual: 'connectedObjects',
    angle: 0,
  },
  {
    id: 'our-little-child',
    letter: 'D',
    title: 'OUR LITTLE CHILD',
    description:
      'Engalukku nee oru kolandhai maadhiri! Your cute reactions, childish behaviour and little habits make you so special. Never lose that side of yourself.',
    visual: 'plushTeddy',
    angle: Math.PI / 3,
  },
  {
    id: 'my-biggest-support',
    letter: 'E',
    title: 'MY BIGGEST SUPPORT',
    description:
      'Even when my light felt like it was fading, you helped me shine again. Thank you for being my light during difficult moments. ❤️',
    visual: 'twinPillars',
    angle: (Math.PI * 2) / 3,
  },
].map((q) => ({
  ...q,
  position: [
    MUSEUM_CENTER[0] + Math.sin(q.angle) * MUSEUM_EXHIBIT_RADIUS,
    -0.24,
    MUSEUM_CENTER[2] - Math.cos(q.angle) * MUSEUM_EXHIBIT_RADIUS,
  ],
}));

/**
 * Helper to compute circular walking path position & exhibit lookAt at angle theta.
 */
export function getCircularCameraPose(theta, isMobile = false) {
  const camR = isMobile ? 1.85 : 2.25;
  const cx = MUSEUM_CENTER[0] + Math.sin(theta) * camR;
  const cz = MUSEUM_CENTER[2] - Math.cos(theta) * camR;
  const tx = MUSEUM_CENTER[0] + Math.sin(theta) * MUSEUM_EXHIBIT_RADIUS;
  const tz = MUSEUM_CENTER[2] - Math.cos(theta) * MUSEUM_EXHIBIT_RADIUS;
  return {
    camPos: [cx, isMobile ? 0.92 : 0.86, cz],
    lookAt: [tx, 0.16, tz],
  };
}

/**
 * Zero-rerender shared first-person museum camera & door state.
 */
export const museumCameraState = {
  isMoving: false,
  camPos: [0, 1.55, -44.8],
  lookAt: [0, 0.85, -49.5],
};

/**
 * Subtle camera focus offset driven by the My Biggest Support candle-lighting sequence.
 */
export const supportCameraOffset = {
  zoom: 0,
  lookShiftX: 0,
  lookShiftY: 0,
};
