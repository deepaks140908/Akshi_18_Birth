import * as THREE from 'three';

/**
 * Editable Friendship Journey milestone data ("HOW OUR LITTLE STORY BEGAN").
 * Preserves all seven exact milestone titles and descriptions in order,
 * arranged along one continuous winding miniature railway curve.
 */
export const JOURNEY_MILESTONES = [
  {
    id: 'first-bench',
    number: '01',
    title: 'FIRST BENCH',
    description: 'Everything started with one simple beginning.',
    symbol: 'bench',
    trackT: 0.04,
    position: [-3.8, -0.58, -21.5],
    cameraOffset: [2.1, 1.55, 2.9],
  },
  {
    id: 'beautiful-beginning',
    number: '02',
    title: 'BEAUTIFUL BEGINNING',
    description: 'A friendship that slowly became special.',
    symbol: 'twoLights',
    trackT: 0.2,
    position: [-1.2, -0.52, -25.2],
    cameraOffset: [2.2, 1.5, 2.8],
  },
  {
    id: 'growing-closer',
    number: '03',
    title: 'GROWING CLOSER',
    description: 'As time passed, our bond became stronger.',
    symbol: 'joiningPaths',
    trackT: 0.36,
    position: [2.2, -0.34, -28.6],
    cameraOffset: [-2.1, 1.65, 2.9],
  },
  {
    id: 'always-by-my-side',
    number: '04',
    title: 'ALWAYS BY MY SIDE',
    description: 'You stood beside me during my difficult times.',
    symbol: 'sideBySide',
    trackT: 0.52,
    position: [3.8, -0.5, -32.2],
    cameraOffset: [-2.2, 1.5, 2.8],
  },
  {
    id: 'my-safe-space',
    number: '05',
    title: 'MY SAFE SPACE',
    description: 'Someone I can share my thoughts, complaints and little worries with.',
    symbol: 'safeShelter',
    trackT: 0.68,
    position: [1.4, -0.42, -35.8],
    cameraOffset: [-2.0, 1.55, 2.9],
  },
  {
    id: 'a-bond-like-family',
    number: '06',
    title: 'A BOND LIKE FAMILY',
    description: 'More than a friend — a good sister, a second mother, and our little child.',
    symbol: 'familyBond',
    trackT: 0.84,
    position: [-2.2, -0.46, -39.2],
    cameraOffset: [2.1, 1.55, 2.9],
  },
  {
    id: 'stronger-every-day',
    number: '07',
    title: 'STRONGER EVERY DAY',
    description: 'A friendship I hope stays precious forever.',
    symbol: 'emeraldTree',
    trackT: 1.0,
    position: [0.2, -0.4, -43.0],
    cameraOffset: [0.4, 1.75, 3.6],
  },
];

let cachedCurve = null;
let cachedStationUs = null;

/**
 * Shared CatmullRomCurve3 connecting all 7 stations cleanly without overlap.
 */
export function getJourneyRailwayCurve() {
  if (!cachedCurve) {
    const pts = [
      new THREE.Vector3(-4.6, -0.6, -20.2),
      ...JOURNEY_MILESTONES.map(
        (m) => new THREE.Vector3(m.position[0], m.position[1], m.position[2])
      ),
    ];
    cachedCurve = new THREE.CatmullRomCurve3(pts, false, 'catmullrom', 0.45);
  }
  return cachedCurve;
}

/**
 * Exact arc-length u parameter [0..1] along getJourneyRailwayCurve() for each station.
 * Ensures the train stops precisely at every station's 3D coordinates.
 */
export function getStationCurveUs() {
  if (cachedStationUs) return cachedStationUs;
  const curve = getJourneyRailwayCurve();
  const samples = 800;
  cachedStationUs = JOURNEY_MILESTONES.map((m) => {
    const target = new THREE.Vector3(...m.position);
    let bestU = m.trackT;
    let bestDist = Infinity;
    for (let i = 0; i <= samples; i += 1) {
      const u = i / samples;
      const pt = curve.getPointAt(u);
      const d = pt.distanceToSquared(target);
      if (d < bestDist) {
        bestDist = d;
        bestU = u;
      }
    }
    return bestU;
  });
  return cachedStationUs;
}

/**
 * Zero-rerender shared train transform for smooth CameraRig third-person tracking.
 */
export const journeyTrainState = {
  isTravelling: false,
  stationIndex: 0,
  targetIndex: 0,
  t: 0.08,
  worldPos: new THREE.Vector3(...JOURNEY_MILESTONES[0].position),
  tangent: new THREE.Vector3(0.4, 0, -0.9).normalize(),
};
