/**
 * Complete 27-page A–Z Magical Memory Book data ("26 LITTLE THINGS ABOUT YOU").
 * Preserves all original headings, exact paragraphs, colour groups, and final note,
 * enriched with 3 mini-points, personal reminders, and scrapbook layout metadata.
 */

export const LETTER_COLORS = {
  AE: '#B97872', // A–E: Rose Gold
  FJ: '#548CCB', // F–J: Royal Blue
  KO: '#B99552', // K–O: Rich Gold
  PT: '#D6B779', // P–T: Champagne Gold
  UZ: '#9670BD', // U–Z: Royal Violet
  FINALE: '#D6B779', // Final Birthday Note: Champagne Gold
};

export function getLetterColor(letter) {
  if (!letter || letter === '★') return LETTER_COLORS.FINALE;
  const code = letter.charCodeAt(0);
  if (code >= 65 && code <= 69) return LETTER_COLORS.AE;
  if (code >= 70 && code <= 74) return LETTER_COLORS.FJ;
  if (code >= 75 && code <= 79) return LETTER_COLORS.KO;
  if (code >= 80 && code <= 84) return LETTER_COLORS.PT;
  return LETTER_COLORS.UZ;
}

export const AZ_BOOK_PAGES = [
  {
    pageNumber: 1,
    letter: 'A',
    title: 'Always There',
    body: 'En life-la difficult times varumbodhellam en side-la irundhirukka. Sometimes un presence mattume enakku strength kuduthirukku. Adhukku evlo thanks sonnalum pathaadhu ma!',
    accentColor: LETTER_COLORS.AE,
    label: 'Always by my side',
    miniPoints: [
      'Tough days-la silent-ah strength kuduppa',
      'Ketta nerathula eppavume kai vidama iruppa',
      'Un presence-e oru periya comfort ma',
    ],
    reminder: 'Un support eppavume enaku romba precious.',
    layoutVariant: 'split-left',
  },
  {
    pageNumber: 2,
    letter: 'B',
    title: 'Beautiful Heart',
    body: 'Un manasu romba beautiful. Others feelings-ah understand panni, avangalukku importance kudukkura un nature enakku romba pudikkum.',
    accentColor: LETTER_COLORS.AE,
    label: 'Purest soul',
    miniPoints: [
      'Ellaroda feelings-aiyum romba respect pannuva',
      'Kindness-ah natural-ah kaattuva',
      'Manasu romba clean and genuine',
    ],
    reminder: 'Indha beautiful heart eppavume ippadiye irukkanum.',
    layoutVariant: 'split-right',
  },
  {
    pageNumber: 3,
    letter: 'C',
    title: 'Cute Little Child',
    body: 'Engalukku nee oru kolandhai maadhiri dhaan! Un chinna chinna reactions and childish behaviour ellame romba cute. Eppavume ippadiye iru ma!',
    accentColor: LETTER_COLORS.AE,
    label: 'Our cutie pie',
    miniPoints: [
      'Chinna vishayathukku cute-ah react pannuva',
      'Un childish side paakkave romba happy-ah irukkum',
      'Namma group-oda sweetest little soul',
    ],
    reminder: 'Never lose that adorable childish side, Akshi!',
    layoutVariant: 'layered-card',
  },
  {
    pageNumber: 4,
    letter: 'D',
    title: 'Dreamy Sleeper',
    body: 'Thookam vandhutta unakku indha world-e marandhudum pola! Un sleep mela irukkura love-ku thani award kudukkalam.',
    accentColor: LETTER_COLORS.AE,
    label: 'Sleepyhead',
    miniPoints: [
      'Sleep time-na world-e mute aayidum',
      'Good rest edutha dhaan un mood super-ah irukkum',
      'Certified nap champion in our circle',
    ],
    reminder: 'Nalla thoongu ma, dreams ellam sweet-ah irukkatum.',
    layoutVariant: 'notebook-grid',
  },
  {
    pageNumber: 5,
    letter: 'E',
    title: 'Every Little Thing',
    body: 'Chinna chinna things-ah kooda evlo love pannuva! Unakku pudicha small things-la nee find panra happiness enakku romba special-ah theriyum.',
    accentColor: LETTER_COLORS.AE,
    label: 'Little joys',
    miniPoints: [
      'Simple moments-la kooda periya joy theduva',
      'Chinna surprises-ku romba happy aaguva',
      'Un excitement paakkumbodhe nalla irukkum',
    ],
    reminder: 'Life-oda little things ellame unaku happiness tharanum.',
    layoutVariant: 'split-left',
  },
  {
    pageNumber: 6,
    letter: 'F',
    title: 'Forever Grateful',
    body: 'En life-la un friendship kedachadhukku naan romba grateful. En difficult days-ah easier-ah maathinadhukkum, enna support pannadhukkum thanks ma!',
    accentColor: LETTER_COLORS.FJ,
    label: 'True gratitude',
    miniPoints: [
      'Hard days-la lighter-ah feel panna vechirukka',
      'Real friendship-na enna-nu kaatirukka',
      'Words-la solla mudiyadha alavu thanks',
    ],
    reminder: 'Thank you for being in my life, ma.',
    layoutVariant: 'split-right',
  },
  {
    pageNumber: 7,
    letter: 'G',
    title: 'Good Girl',
    body: 'Nee genuinely oru good girl. Un character, un care, un way of treating people ellame romba special. Eppavume ippadiye iru!',
    accentColor: LETTER_COLORS.FJ,
    label: 'Golden character',
    miniPoints: [
      'Ellarkittayum romba respectful-ah nadandhuppa',
      'Un principles and values romba strong',
      'Inside and out genuinely good person',
    ],
    reminder: 'Stay the exact same wonderful soul you are.',
    layoutVariant: 'layered-card',
  },
  {
    pageNumber: 8,
    letter: 'H',
    title: 'Happiness',
    body: 'Unkooda pesumbodhu automatically oru happiness varum. Serious conversations-ah irundhaalum, mokka jokes-ah irundhaalum, ellame special dhaan.',
    accentColor: LETTER_COLORS.FJ,
    label: 'Pure sunshine',
    miniPoints: [
      'Random chats kooda mood-ah lift pannidum',
      'Mokka jokes-la kooda sirippu varum',
      'Un presence-la oru positive vibe irukkum',
    ],
    reminder: 'Un smile eppavume bright-ah irukkanum.',
    layoutVariant: 'notebook-grid',
  },
  {
    pageNumber: 9,
    letter: 'I',
    title: 'Innocent Side',
    body: 'Unkitta irukkura andha innocent and childish side-ah eppavume lose pannidadha. Chinna vishayangalukku nee happy aaguradhu paakkave nalla irukkum.',
    accentColor: LETTER_COLORS.FJ,
    label: 'Sweet & pure',
    miniPoints: [
      'Un innocence dhaan un biggest charm',
      'Small joys-ku genuineness-oda sirippa',
      'Heart-la endha fake-um illadha character',
    ],
    reminder: 'Andha innocent smile eppavume pogakoodadhu.',
    layoutVariant: 'split-left',
  },
  {
    pageNumber: 10,
    letter: 'J',
    title: 'Just Be Yourself',
    body: "Yaarukkagavum unnoda real character-ah change pannika vendam. Un strengths, flaws, cute habits ellame serndhadhu dhaan nee. And that's special!",
    accentColor: LETTER_COLORS.FJ,
    label: '100% Real',
    miniPoints: [
      'Un original self-e romba amazing',
      'Cute habits ellame unakke unique',
      'Change aaga thevaiye illadha real person',
    ],
    reminder: 'Be unapologetically YOU, always.',
    layoutVariant: 'split-right',
  },
  {
    pageNumber: 11,
    letter: 'K',
    title: 'Kind Heart',
    body: 'Mathavanga feelings-ah purinjikka nee edukura effort romba special. Un kindness-ah eppavume maintain pannu ma.',
    accentColor: LETTER_COLORS.KO,
    label: 'Gentle soul',
    miniPoints: [
      'Quiet-ah ellarkum help panra manasu',
      'Others hurt aaga koodadhu-nu romba paappa',
      'Kindness dhaan un true superpower',
    ],
    reminder: 'Indha world-ku un maadhiri kind hearts romba thevai.',
    layoutVariant: 'layered-card',
  },
  {
    pageNumber: 12,
    letter: 'L',
    title: 'Little Things Lover',
    body: 'Unakku pudicha chinna chinna things, unexpected surprises, simple moments ellame unakku happiness kudukkum. Andha nature-ah naan romba love panren!',
    accentColor: LETTER_COLORS.KO,
    label: 'Simple joys',
    miniPoints: [
      'Cute collectibles and tiny gifts-na romba ishtam',
      'Unexpected small gestures-ah treasure pannuva',
      'Simple moments-ah kooda memorable aakiduva',
    ],
    reminder: 'Unakku pudicha ellame unna thedi varanum.',
    layoutVariant: 'notebook-grid',
  },
  {
    pageNumber: 13,
    letter: 'M',
    title: 'My Biggest Support',
    body: 'Ennoda ups and downs ellathulayum nee irundhirukka. Naan down-ah irundha nerathula nee kudutha support enakku romba important ma.',
    accentColor: LETTER_COLORS.KO,
    label: 'Steady pillar',
    miniPoints: [
      'Low moments-la enaku confidence kuduppa',
      'Give up panna vidama thooki viduva',
      'Eppavume en side-la irukkura strong support',
    ],
    reminder: 'Nee irukka dhaan neraya days easy aachu ma.',
    layoutVariant: 'split-left',
  },
  {
    pageNumber: 14,
    letter: 'N',
    title: 'Never Judging',
    body: 'Naan evlo polambinalum, same matter-ah thirumba sonnalum ketutu iruppa. Unkitta edhayum share panna mudiyura comfort enakku romba special.',
    accentColor: LETTER_COLORS.KO,
    label: 'Safe listener',
    miniPoints: [
      'Overthinking ellathaiyum patience-oda keppa',
      'Zero judgment, full understanding',
      'Manasu vittu pesa mudiyura safe zone',
    ],
    reminder: 'Unkitta pesunaale manasu romba light aagidum.',
    layoutVariant: 'split-right',
  },
  {
    pageNumber: 15,
    letter: 'O',
    title: 'Our Growing Bond',
    body: 'First bench-la start aana namma friendship, poga poga evlo strong aagiduchu! Namma bond innum ippadiye strong-ah irukkanum.',
    accentColor: LETTER_COLORS.KO,
    label: 'Growing stronger',
    miniPoints: [
      'Simple beginning-la irundhu deep bond',
      'Every phase-layum friendship innum close aachu',
      'Time poga poga innum precious aagudhu',
    ],
    reminder: 'Namma friendship eppavume ippadiye valaranum.',
    layoutVariant: 'layered-card',
  },
  {
    pageNumber: 16,
    letter: 'P',
    title: 'Precious Person',
    body: 'Neraya people life-la varalam. Aana sila perukku mattum dhaan namma heart-la separate place irukkum. Enakku nee appadi oru person.',
    accentColor: LETTER_COLORS.PT,
    label: 'Irreplaceable',
    miniPoints: [
      'Rare-ah kidaikkira genuine friend',
      'Heart-la eppavume oru special place',
      'Life-long treasure panna vendiya bond',
    ],
    reminder: 'You are truly one in a million, Akshi.',
    layoutVariant: 'notebook-grid',
  },
  {
    pageNumber: 17,
    letter: 'Q',
    title: 'Queen of Series',
    body: 'Oru episode start pannitu next, next-nu poite iruppa! Un series craze vera level. Aana konjam thoongavum ma!',
    accentColor: LETTER_COLORS.PT,
    label: 'Binge queen',
    miniPoints: [
      'One more episode-nu night full-ah paappa',
      'Series recommendations ellam top-tier',
      'Aana sleep-um skip panna koodadhu ma!',
    ],
    reminder: 'Next episode-ku munnadi konjam rest eduthuko!',
    layoutVariant: 'split-left',
  },
  {
    pageNumber: 18,
    letter: 'R',
    title: 'Real Friendship',
    body: 'Friendship-oda real value enna-nu enakku puriya vechadhula unakku oru important place irukku. Words mattum illa, support-um care-um dhaan important.',
    accentColor: LETTER_COLORS.PT,
    label: 'True meaning',
    miniPoints: [
      'Actions-la un care eppavume theriyum',
      'Show-off illadha pure affection',
      'Loyalty and honesty-ku best example',
    ],
    reminder: 'Real friendship looks exactly like ours.',
    layoutVariant: 'split-right',
  },
  {
    pageNumber: 19,
    letter: 'S',
    title: 'Sister & Second Mother',
    body: 'Nee enakku friend-ah mattum illa. Oru good sister maadhiriyum, second mother maadhiriyum irukka. Un mela irukkura affection romba special.',
    accentColor: LETTER_COLORS.PT,
    label: 'Like family',
    miniPoints: [
      'Oru sister maadhiri guide pannuva',
      'Second mother maadhiri care kaattuva',
      'Friendship-ah thaandi oru family bond',
    ],
    reminder: 'Family maadhiri romba close to heart ma.',
    layoutVariant: 'layered-card',
  },
  {
    pageNumber: 20,
    letter: 'T',
    title: 'Tiny Things, Big Smiles',
    body: 'Unakku pudicha chinna vishayam kooda evlo periya happiness kudukkum! Un smile-ku reason aagura andha small moments eppavume irukkanum.',
    accentColor: LETTER_COLORS.PT,
    label: 'Bright smiles',
    miniPoints: [
      'Chinna compliment-ke romba blush/happy aaguva',
      'Un smile-la oru genuine warmth irukku',
      'Little moments dhaan unaku big happiness',
    ],
    reminder: 'Keep smiling like that every single day.',
    layoutVariant: 'notebook-grid',
  },
  {
    pageNumber: 21,
    letter: 'U',
    title: 'Understanding You',
    body: 'Namma pesura vishayangal mattum illa, sila neram sollama irukkura feelings-ah kooda understand pannura un nature enakku pudikkum.',
    accentColor: LETTER_COLORS.UZ,
    label: 'Deep bond',
    miniPoints: [
      'Words illama kooda mood-ah purinjuppa',
      'Silent-ah irundhaalum enna aachu-nu keppa',
      'Un empathy romba rare-ana quality',
    ],
    reminder: 'Being understood by you is a blessing.',
    layoutVariant: 'split-left',
  },
  {
    pageNumber: 22,
    letter: 'V',
    title: 'Very Special',
    body: 'Unakku en life-la oru unique place irukku. Adha words-la full-ah explain panna mudiyadhu. But nee evlo special-nu mattum eppavume marandhudatha!',
    accentColor: LETTER_COLORS.UZ,
    label: 'One of a kind',
    miniPoints: [
      'Un place-ah describe panna words pathaadhu',
      'Eppavume top priority-la irukkura friend',
      'Life-la romba special chapter nee',
    ],
    reminder: 'Never forget how much you matter.',
    layoutVariant: 'split-right',
  },
  {
    pageNumber: 23,
    letter: 'W',
    title: 'Warmth of Your Care',
    body: 'Nee support pannura vidham, care kaattura vidham ellame enakku romba meaningful. Un care enakku neraya strength kuduthirukku.',
    accentColor: LETTER_COLORS.UZ,
    label: 'Warm & caring',
    miniPoints: [
      'Un words-la oru calm and comfort irukkum',
      'Care kaattura style romba thoughtful',
      'Difficult days-la romba strength kuduthirukku',
    ],
    reminder: 'Un care eppavume enaku oru big strength ma.',
    layoutVariant: 'layered-card',
  },
  {
    pageNumber: 24,
    letter: 'X',
    title: 'Xtra Special',
    body: 'X-la start aagura words kandupidikkaradhu kashtam! Aana nee mattum enakku extra special. Unakku oru separate category dhaan!',
    accentColor: LETTER_COLORS.UZ,
    label: 'Extraordinary',
    miniPoints: [
      'Ordinary category-la fit aagadha friend',
      'Every little habit makes you extra special',
      'Always deserves the very best things',
    ],
    reminder: 'Always in your own special league, Akshi!',
    layoutVariant: 'notebook-grid',
  },
  {
    pageNumber: 25,
    letter: 'Y',
    title: 'You Are Enough',
    body: 'Nee perfect-ah irukkanum-nu avasiyam illa. Nee nee-ah irundhaale podhum. Un happiness-um peace-um romba important ma.',
    accentColor: LETTER_COLORS.UZ,
    label: 'Peace & joy',
    miniPoints: [
      'Un peace of mind dhaan romba mukkiyam',
      'Just as you are, you are wonderful',
      'Unaku nalla vishayangal mattume nadakkanum',
    ],
    reminder: 'Un happiness eppavume first priority ma.',
    layoutVariant: 'split-left',
  },
  {
    pageNumber: 26,
    letter: 'Z',
    title: 'Zero Replacement',
    body: 'Un place-ah vera yaaralayum replace panna mudiyadhu. Namma friendship enakku precious. Eppavume indha bond ippadiye irukkanum!',
    accentColor: LETTER_COLORS.UZ,
    label: 'Forever bond',
    miniPoints: [
      'Zero replacement for your place in my life',
      'Years ponalum indha bond maaradhu',
      'Always grateful for our friendship',
    ],
    reminder: 'Forever precious, forever grateful.',
    layoutVariant: 'split-right',
  },
  {
    pageNumber: 27,
    letter: '★',
    title: 'A Final Note for You',
    isFinalNote: true,
    label: 'Happy Birthday!',
    body: `Indha 26 letters-la un pathi enakku thonunadha mattum dhaan ezhuthirukken. Innum solla neraya irukku.

Nee happy-ah irukkanum, un dreams ellam achieve pannanum, unakku pudicha chinna chinna things ellame kidaikkanum.

En life-la vandhu, en difficult times-la support panni, friendship-oda real value-ah puriya vechadhukku romba nandri ma.

Happy Birthday, Akshi! 🥹❤️

Stay the same. Keep smiling. Keep loving all your little things.

With lots of care and friendship,

Your Forever Friend ❤️`,
    accentColor: LETTER_COLORS.FINALE,
  },
];
