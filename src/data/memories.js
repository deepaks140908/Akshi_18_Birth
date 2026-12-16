/**
 * Reusable Memory Universe data structure.
 *
 * To add real photographs later without modifying component logic:
 * 1. Place image files inside `public/memory/` (e.g. `our-first-memory.jpg`).
 * 2. Ensure `src` matches `/memory/<filename>` (or set to null for an empty frame).
 * 3. Optionally add a `caption` string.
 *
 * Empty or missing files automatically render an elegant empty glass frame
 * with a clear placeholder message.
 */
export const MEMORIES = [
  {
    id: 'our-first-memory',
    title: 'Our First Memory',
    src: '/memory/our-first-memory.jpg',
    caption: '',
    position: [-2.75, 0.72, -11.4],
    rotation: [0, 0.28, 0],
    islandIndex: 0,
  },
  {
    id: 'little-moments',
    title: 'Little Moments',
    src: '/memory/little-moments.jpg',
    caption: '',
    position: [-0.95, 1.05, -13.1],
    rotation: [0, 0.1, 0],
    islandIndex: 1,
  },
  {
    id: 'beautiful-memories',
    title: 'Beautiful Memories',
    src: '/memory/beautiful-memories.jpg',
    caption: '',
    position: [0.95, 1.05, -13.1],
    rotation: [0, -0.1, 0],
    islandIndex: 2,
  },
  {
    id: 'always-special',
    title: 'Always Special',
    src: '/memory/always-special.jpg',
    caption: '',
    position: [2.75, 0.72, -11.4],
    rotation: [0, -0.28, 0],
    islandIndex: 3,
  },
];
