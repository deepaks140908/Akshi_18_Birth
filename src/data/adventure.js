/**
 * Phase 11 – Akshi's Interactive Birthday Adventure data.
 * Uses only known friendship context; zero invented memories or sensitive prompts.
 */

export const PUZZLE_BOX_CLUES = [
  {
    id: 'clue_1',
    prompt: 'Clue 1: Where did our simple friendship story first begin?',
    options: ['First Bench', 'A Busy Train', 'A Rainy Roof'],
    answer: 'First Bench',
    hint: 'Think of the very first milestone in Our Friendship Journey.',
  },
  {
    id: 'clue_2',
    prompt: 'Clue 2: As time passed, what happened to our bond?',
    options: ['It Faded Away', 'Stronger Every Day', 'Remained Strangers'],
    answer: 'Stronger Every Day',
    hint: 'Our seventh milestone celebrates how this bond grew.',
  },
  {
    id: 'clue_3',
    prompt: 'Clue 3: Who stood beside you during difficult times?',
    options: ['A Passing Shadow', 'A True Friend', 'Nobody at All'],
    answer: 'A True Friend',
    hint: 'Someone who listens without judging and cares like family.',
  },
];

export const PUZZLE_BOX_REWARD = {
  title: 'The Golden Puzzle Box Opens!',
  message:
    'Just like unlocking this golden box, you unlocked a special place in my life through simple moments, quiet care, and genuine friendship. Happy Birthday, Akshi!',
};

export const SPIN_WHEEL_OUTCOMES = [
  {
    id: 'appreciation',
    shortLabel: 'Sweet Note',
    category: 'Sweet Appreciation',
    color: '#722D42',
    message:
      'Your kindness and patience make people around you feel genuinely understood and valued, Akshi.',
  },
  {
    id: 'birthday_wish',
    shortLabel: 'Birthday Wish',
    category: 'Cute Birthday Wish',
    color: '#21151D',
    message:
      'Happy Birthday, Akshi! May this year bring you calm mornings, bright smiles, and everything your heart hopes for.',
  },
  {
    id: 'sleep_reminder',
    shortLabel: 'Sleep Alert',
    category: 'Friendly Sleep Reminder',
    color: '#542B39',
    message:
      'Official Friendship Reminder: Konjam seekiram thoongu ma! Series next episode tomorrow-um paakkalam! 😴',
  },
  {
    id: 'friendship_quote',
    shortLabel: 'Quote',
    category: 'Friendship Quote',
    color: '#141117',
    message:
      '“True friendship isn’t about big promises — it’s about showing up, listening quietly, and staying genuine.”',
  },
  {
    id: 'butterfly_burst',
    shortLabel: 'Butterflies',
    category: 'Golden Butterfly Magic',
    color: '#80602F',
    isButterflyEffect: true,
    message:
      'A swirl of golden butterflies just flew out for you — a little sparkle of joy for your special day!',
  },
  {
    id: 'bonus_secret',
    shortLabel: 'Bonus Gift',
    category: 'Hidden Bonus Message',
    color: '#3A1D2B',
    message:
      'Bonus Secret: No matter how old we get, your cute, childish reactions will always be our favourite part of you!',
  },
];

export const GOLDEN_BUTTERFLIES = [
  {
    id: 'bf_welcome',
    phase: 'welcome',
    name: 'Dawn Goldwing',
    position: [2.05, 1.35, 1.1],
    hint: 'Fluttering near The Gift',
    note: 'You caught Dawn Goldwing! A gentle start to your birthday adventure.',
  },
  {
    id: 'bf_memories',
    phase: 'memories',
    name: 'Memory Monarch',
    position: [-2.2, 1.85, -10.4],
    hint: 'Gliding above Our Little Memories',
    note: 'Memory Monarch collected! Every shared smile lingers like golden dust.',
  },
  {
    id: 'bf_journey',
    phase: 'journey',
    name: 'Pathway Flutter',
    position: [-2.3, 1.55, -26.5],
    hint: 'Dancing beside Our Friendship Journey',
    note: 'Pathway Flutter collected! Every step of friendship is worth celebrating.',
  },
  {
    id: 'bf_special',
    phase: 'special',
    name: 'Starlight Swallowtail',
    position: [2.35, 1.9, -54.0],
    hint: 'Hovering near Why You’re So Special',
    note: 'Starlight Swallowtail collected! Your genuine heart shines effortlessly.',
  },
  {
    id: 'bf_promises',
    phase: 'promises',
    name: 'Lantern Aurelia',
    position: [2.45, 1.85, -97.6],
    hint: 'Resting near the Promise Garden lanterns',
    note: 'Lantern Aurelia collected! All five golden butterflies are now yours.',
  },
];

export const BUTTERFLY_COLLECTION_REWARD = {
  title: 'All Five Golden Butterflies Collected!',
  message:
    'Like golden butterflies drawn to warm light, good moments naturally gather around a kind heart like yours. Keep shining, Akshi!',
};
