/**
 * Editable data for Phase 6 ("Akshi's Little World").
 * Keeps all zone metadata, playful messages, and collectible notes separate from 3D/UI code.
 */

export const WORLD_ZONES = [
  {
    id: 'sleepy-kingdom',
    number: '01',
    title: 'SLEEPY KINGDOM',
    subtitle: 'Dreamy clouds, soft pillows & peaceful naps',
    accentColor: '#9670BD',
    portalPosition: [-2.6, 0.25, -82.4],
    cameraPosition: [0, 1.45, -79.2],
    cameraTarget: [0, 0.45, -84.0],
  },
  {
    id: 'phone-world',
    number: '02',
    title: 'HER PHONE WORLD',
    subtitle: 'Floating apps, cute widgets & endless scrolls',
    accentColor: '#548CCB',
    portalPosition: [-0.9, 0.35, -85.4],
    cameraPosition: [0, 1.35, -79.0],
    cameraTarget: [0, 0.55, -84.0],
  },
  {
    id: 'series-cinema',
    number: '03',
    title: 'SERIES ADDICTION CINEMA',
    subtitle: 'Cozy screen, popcorn & one more episode',
    accentColor: '#D69A32',
    portalPosition: [0.9, 0.35, -85.4],
    cameraPosition: [0, 1.4, -79.0],
    cameraTarget: [0, 0.48, -84.0],
  },
  {
    id: 'little-things',
    number: '04',
    title: 'LITTLE THINGS SHE LOVES',
    subtitle: 'Tiny collectibles, flowers & sweet keepsakes',
    accentColor: '#E85D75',
    portalPosition: [2.6, 0.25, -82.4],
    cameraPosition: [0, 1.5, -79.2],
    cameraTarget: [0, 0.4, -84.0],
  },
];

export const SLEEPY_MESSAGES = [
  "Sleep is not just a habit. It's a whole lifestyle! 😴",
  'Konjam seekiram thoongu ma!',
  'Dream big... but sleep well!',
];

export const PHONE_APPS = [
  {
    id: 'nap-alarm',
    label: 'Nap Timer',
    color: '#9670BD',
    message: '5 more minutes... okay maybe 50 more minutes! 😴',
  },
  {
    id: 'series-queue',
    label: 'Watchlist',
    color: '#D69A32',
    message: 'Just one episode before sleep — famous last words! 🎬',
  },
  {
    id: 'music-vibe',
    label: 'Chill Mix',
    color: '#B97872',
    message: 'Headphones on, world off — pure peaceful vibes. 🎧',
  },
  {
    id: 'little-notes',
    label: 'Sweet Notes',
    color: '#D6B779',
    message: 'Reminder: You deserve all the happiest little moments today! ✨',
  },
];

export const LITTLE_THINGS_ITEMS = [
  {
    id: 'teddy',
    title: 'Cute Teddy',
    color: '#D6B779',
    message: 'Soft, warm, and always bringing an instant smile to the room.',
  },
  {
    id: 'flowers',
    title: 'Rose-Gold Blossoms',
    color: '#B97872',
    message: 'Fresh, gentle, and brightening every little corner effortlessly.',
  },
  {
    id: 'gift-box',
    title: 'Tiny Gift Box',
    color: '#E85D75',
    message: 'Because even the smallest thoughtful surprises mean so much.',
  },
  {
    id: 'stars',
    title: 'Golden Stars',
    color: '#D69A32',
    message: 'Little sparks of joy that make ordinary days feel magical.',
  },
  {
    id: 'stationery',
    title: 'Cute Stationery',
    color: '#548CCB',
    message: 'Pretty notebooks and pens for all your thoughts and little plans.',
  },
  {
    id: 'hearts',
    title: 'Warm Hearts',
    color: '#9670BD',
    message: 'A reminder of how genuinely cared for and appreciated you are.',
  },
];
