/**
 * Phase 10 – The Unexpected Surprise Experience data.
 * Pure platonic friendship messages, zero invented dates or events.
 */

export const SECRET_GIFT_BOXES = [
  {
    id: 'gift_welcome',
    phase: 'welcome',
    title: 'A Little Welcome Secret',
    position: [-2.15, 0.28, 1.35],
    message:
      'Surprise! Even before exploring the whole world, remember that your presence alone makes ordinary days feel brighter, Akshi.',
  },
  {
    id: 'gift_memories',
    phase: 'memories',
    title: 'Hidden Memory Spark',
    position: [2.6, 0.35, -10.8],
    message:
      'Every quiet laugh, random chat, and simple moment with you turns into a memory worth keeping forever.',
  },
  {
    id: 'gift_special',
    phase: 'special',
    title: 'A Quiet Appreciation',
    position: [-2.75, 0.38, -51.6],
    message:
      'You never even try to be extraordinary — your kindness and cute little reactions just naturally make you one of a kind.',
  },
  {
    id: 'gift_little_world',
    phase: 'little_world',
    title: 'Cozy Corner Surprise',
    position: [2.65, 0.42, -81.4],
    message:
      'Whether you are sleepy, binge-watching a series, or smiling at tiny things — never change this adorable version of you!',
  },
];

export const HIDDEN_STARS = [
  {
    id: 'star_memories',
    phase: 'memories',
    label: 'Star of Warmth',
    position: [-2.7, 1.55, -11.4],
    hint: 'Floating near Our Little Memories',
    note: 'First Golden Star found! Your warmth makes every space feel welcoming.',
  },
  {
    id: 'star_journey',
    phase: 'journey',
    label: 'Star of Beginnings',
    position: [2.35, 1.45, -24.5],
    hint: 'Shining along Our Friendship Journey',
    note: 'Second Golden Star found! From simple beginnings to a bond like family.',
  },
  {
    id: 'star_special',
    phase: 'special',
    label: 'Star of Kindness',
    position: [2.65, 1.68, -52.2],
    hint: 'Glowing beside Why You’re So Special',
    note: 'Third Golden Star found! Your caring heart is your brightest quality.',
  },
  {
    id: 'star_book',
    phase: 'book',
    label: 'Star of Stories',
    position: [-1.85, 1.45, -66.8],
    hint: 'Resting near the 26 Little Things Book',
    note: 'Fourth Golden Star found! 26 letters are still not enough to describe how special you are.',
  },
  {
    id: 'star_promises',
    phase: 'promises',
    label: 'Star of Forever',
    position: [-2.6, 1.75, -98.4],
    hint: 'Hovering inside the Promise Garden',
    note: 'Fifth Golden Star found! A genuine friendship shines through every season.',
  },
];

export const TREASURE_HUNT_REWARD = {
  title: 'Five Stars, One Precious Friend',
  subtitle: 'You found all 5 hidden golden stars across the universe!',
  message:
    'Just like these hidden stars, the little ways you care, listen, and stand beside me shine quietly even when nobody is looking. Thank you for being my forever friend, Akshi.',
};

export const CONSTELLATION_STARS = [
  { id: 'c1', x: 50, y: 26, label: 'Kindness' },
  { id: 'c2', x: 34, y: 18, label: 'Warmth' },
  { id: 'c3', x: 20, y: 32, label: 'Laughter' },
  { id: 'c4', x: 26, y: 54, label: 'Trust' },
  { id: 'c5', x: 50, y: 78, label: 'Forever Bond' },
  { id: 'c6', x: 74, y: 54, label: 'Care' },
  { id: 'c7', x: 80, y: 32, label: 'Innocence' },
  { id: 'c8', x: 66, y: 18, label: 'Support' },
];

export const CONSTELLATION_EDGES = [
  [0, 1],
  [1, 2],
  [2, 3],
  [3, 4],
  [4, 5],
  [5, 6],
  [6, 7],
  [7, 0],
];

export const CONSTELLATION_MESSAGE = {
  title: 'The Constellation of Our Friendship',
  body: 'Every star represents a quality you bring into this friendship — kindness, trust, warmth, laughter, and quiet support. Connected together, they form a bond that never fades.',
};

export const COMPLIMENT_MIRROR_MESSAGES = [
  'Un manasu romba pure and kind, Akshi — that alone makes you truly rare.',
  'Nee sirikkumbodhu, around-la irukkura ellarukkum automatically oru positive vibe varum.',
  'Your patience to listen without judging is one of the safest feelings in the world.',
  'Unakku irukkura andha cute, childish innocence-ah eppavume lose pannidadha.',
  'You care like a second mother, guide like a good sister, and stay like a true best friend.',
  'Even on quiet, ordinary days, having you as a friend is something to be deeply grateful for.',
  'You don’t need to change a single thing about yourself — you are genuinely enough.',
];

export const FUTURE_WISHES = [
  {
    title: 'Endless Peace & Smiles',
    text: 'May every new year ahead bring you calm mornings, genuine laughter, and reasons to smile from your heart.',
  },
  {
    title: 'Every Dream Within Reach',
    text: 'Whatever goals and dreams you carry quietly in your heart, may you achieve them with confidence and joy.',
  },
  {
    title: 'Little Things You Love',
    text: 'May life always keep surprising you with cozy sleep, good series, sweet moments, and all the tiny joys you adore.',
  },
  {
    title: 'A Bond That Grows Stronger',
    text: 'No matter how busy life gets, may our friendship always remain a safe, warm place where we can be completely ourselves.',
  },
];

export const TIME_CAPSULE_DATA = {
  title: 'Golden Friendship Time Capsule',
  sealLabel: 'Sealed With Gratitude',
  message:
    'Whenever you feel tired, stressed, or doubt yourself — open this reminder in your heart: you are deeply valued, endlessly appreciated, and never alone. Your forever friend is always cheering for you, Akshi.',
};

export const FINAL_SECRET_ENVELOPE = {
  title: 'The Final Secret Envelope',
  subtitle: 'Unlocked by discovering every hidden surprise in Akshi’s World',
  salutation: 'One Extra Little Note for You, Akshi,',
  paragraphs: [
    'You explored every corner, found every hidden star, and opened every little surprise — just like how you always notice the small details in life.',
    'Thank you for being the kind of friend who makes life feel lighter, warmer, and more meaningful just by being yourself.',
    'Happy Birthday once again, Akshi! Stay blessed, stay happy, and keep shining in your own gentle way.',
  ],
  signature: 'Always cheering for you, Your Forever Friend ❤️',
};

export const SURPRISE_EXPERIENCE_IDS = [
  'constellation',
  'music_box',
  'treasure_hunt',
  'mirror',
  'future_wishes',
  'time_capsule',
];
