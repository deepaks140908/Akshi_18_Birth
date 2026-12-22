import { lazy, memo, Suspense, useMemo, useState } from 'react';
import { Canvas } from '@react-three/fiber';
import { Compass, Lock, Sparkles, Star, X } from 'lucide-react';
import { PHASES } from '../../config/phases';
import { isWebGLAvailable } from '../../utils/webgl';
import { useExperience } from '../../context/ExperienceContext';
import { useReducedMotion } from '../../hooks/useReducedMotion';
import { HIDDEN_STARS } from '../../data/surprises';
import { GOLDEN_BUTTERFLIES } from '../../data/adventure';

const SectionMiniature3D = lazy(() => import('../../scene/SectionMiniature3D'));

const SECTIONS = [
  {
    id: PHASES.OPENING,
    chapter: 'OPENING',
    title: 'Birthday Opening',
    description: 'Cake celebration, candle wish & gift portal',
  },
  {
    id: PHASES.MEMORIES,
    chapter: 'CHAPTER II',
    title: 'Our Memory Universe',
    description: 'Floating glass frames in a midnight garden',
  },
  {
    id: PHASES.JOURNEY,
    chapter: 'CHAPTER III',
    title: 'Our Friendship Journey',
    description: 'Seven milestones along a golden pathway',
  },
  {
    id: PHASES.SPECIAL,
    chapter: 'CHAPTER IV',
    title: "Why You're So Special",
    description: 'Five glowing displays celebrating who you are',
  },
  {
    id: PHASES.BOOK,
    chapter: 'CHAPTER V',
    title: 'A–Z Magical Book',
    description: '26 little things & a final birthday note',
  },
  {
    id: PHASES.LITTLE_WORLD,
    chapter: 'CHAPTER VI',
    title: "Akshi's Little World",
    description: 'Sleepy Kingdom, Phone, Cinema & Collectibles',
  },
  {
    id: PHASES.PROMISES,
    chapter: 'CHAPTER VII',
    title: 'Our Friendship Promises',
    description: 'Seven glowing lanterns around the friendship tree',
  },
  {
    id: PHASES.FINALE,
    chapter: 'CHAPTER VIII',
    title: 'Final Birthday Letter',
    description: 'Emerald envelope, wax seal & forever note',
  },
];

/**
 * Interactive 3D Section Navigation Drawer ("Universe Map").
 * Uses a single shared WebGL preview canvas that renders the miniature LOD
 * 3D hero object of the hovered/active section, avoiding multiple WebGL contexts.
 */
const SectionNavigator = memo(function SectionNavigator() {
  const {
    currentPhase,
    goToPhase,
    replayBirthdayOpening,
    isNavigatorOpen,
    setIsNavigatorOpen,
    perfSettings,
    webglContextLost,
    foundStarIds,
    discoveredSurprises,
    isFinalSecretUnlocked,
    openSurpriseModal,
    collectedButterflyIds,
    openAdventureModal,
    openKeepsakeBox,
    launchGrandFinale,
  } = useExperience();

  const ADVENTURE_ITEMS = [
    { id: 'puzzle_box', title: 'Golden Puzzle Box', desc: 'Solve 3 easy friendship clues' },
    { id: 'friendship_puzzle', title: 'Friendship Puzzle', desc: '9-piece interactive crest' },
    { id: 'spin_wheel', title: 'Spin the Surprise', desc: 'Champagne-gold prize wheel' },
    {
      id: 'butterfly_collection',
      title: `Butterflies (${collectedButterflyIds.length}/${GOLDEN_BUTTERFLIES.length})`,
      desc: 'Collect 3D golden butterflies',
    },
  ];

  const SURPRISE_ITEMS = [
    { id: 'constellation', title: 'Friendship Constellation', desc: 'Connect the golden stars' },
    { id: 'music_box', title: 'Magical Music Box', desc: 'Soft celesta melody & sparkles' },
    {
      id: 'treasure_hunt',
      title: `Treasure Hunt (${foundStarIds.length}/${HIDDEN_STARS.length})`,
      desc: 'Five golden stars across chapters',
    },
    { id: 'mirror', title: 'Mirror of Compliments', desc: 'Tap to reveal heartfelt reminders' },
    { id: 'future_wishes', title: 'Future Friendship Wishes', desc: 'Positive wishes for tomorrow' },
    { id: 'time_capsule', title: 'Friendship Time Capsule', desc: 'Unseal a golden keepsake note' },
  ];

  const prefersReducedMotion = useReducedMotion();
  const webglSupported = useMemo(() => isWebGLAvailable(), []);
  const [hoveredPhase, setHoveredPhase] = useState(null);

  const previewPhase =
    hoveredPhase ||
    (currentPhase === PHASES.WELCOME ? PHASES.MEMORIES : currentPhase);
  const activeSection = SECTIONS.find((s) => s.id === previewPhase) || SECTIONS[0];

  const handleSelectSection = (sectionId) => {
    if (sectionId === PHASES.OPENING) {
      replayBirthdayOpening();
    } else {
      goToPhase(sectionId);
    }
    setIsNavigatorOpen(false);
  };

  return (
    <>
      {/* Floating Universe Map Trigger (Always accessible, unobtrusive) */}
      <button
        type="button"
        className="universe-map-fab"
        onClick={() => setIsNavigatorOpen(true)}
        aria-label="Open 3D Universe Map"
      >
        <Compass size={15} strokeWidth={1.6} />
        <span>Universe Map</span>
      </button>

      {isNavigatorOpen && (
        <div
          className="universe-map-backdrop"
          role="dialog"
          aria-modal="true"
          aria-label="Akshi's World Chapters"
          onClick={() => setIsNavigatorOpen(false)}
        >
          <div className="universe-map-modal" onClick={(e) => e.stopPropagation()}>
            <header className="universe-map-header">
              <div>
                <span className="universe-map-eyebrow">AKSHI&apos;S WORLD</span>
                <h2 className="universe-map-title">Explore Every Chapter</h2>
              </div>
              <button
                type="button"
                className="viewer-close-btn"
                onClick={() => setIsNavigatorOpen(false)}
                aria-label="Close Universe Map"
              >
                <X size={18} />
              </button>
            </header>

            <div className="universe-map-body">
              {/* Single Shared 3D Miniature Preview Stage */}
              <div className="universe-preview-stage">
                {webglSupported && !webglContextLost ? (
                  <Canvas
                    dpr={perfSettings.dpr}
                    frameloop={prefersReducedMotion ? 'demand' : 'always'}
                    camera={{ position: [0, 0.35, 2.35], fov: 38, near: 0.1, far: 15 }}
                    gl={{ antialias: true, alpha: true, powerPreference: 'low-power' }}
                  >
                    <ambientLight intensity={0.75} color="#F6EBDD" />
                    <directionalLight position={[2, 3, 2]} intensity={1.2} />
                    <Suspense fallback={null}>
                      <SectionMiniature3D
                        phaseId={previewPhase}
                        isHovered={hoveredPhase !== null}
                      />
                    </Suspense>
                  </Canvas>
                ) : (
                  <div className="universe-preview-fallback">
                    <span>{activeSection.chapter}</span>
                  </div>
                )}

                <div className="universe-preview-caption">
                  <span className="preview-chapter">{activeSection.chapter}</span>
                  <strong className="preview-name">{activeSection.title}</strong>
                  <p className="preview-desc">{activeSection.description}</p>
                </div>
              </div>

              {/* 8 Section Navigation Cards */}
              <nav className="universe-grid" aria-label="Birthday sections">
                {SECTIONS.map((section) => {
                  const isCurrent =
                    currentPhase === section.id ||
                    (section.id === PHASES.MEMORIES && currentPhase === PHASES.WELCOME);
                  return (
                    <button
                      key={section.id}
                      type="button"
                      className={`universe-card ${isCurrent ? 'is-current' : ''}`}
                      onMouseEnter={() => setHoveredPhase(section.id)}
                      onMouseLeave={() => setHoveredPhase(null)}
                      onFocus={() => setHoveredPhase(section.id)}
                      onClick={() => handleSelectSection(section.id)}
                    >
                      <span className="universe-card-chapter">{section.chapter}</span>
                      <span className="universe-card-title">{section.title}</span>
                      <span className="universe-card-desc">{section.description}</span>
                    </button>
                  );
                })}
              </nav>
            </div>

            {/* Phase 10: Optional Secret Treasures & Hidden Surprises */}
            <section className="universe-surprises-section" aria-label="Secret Treasures">
              <div className="universe-surprises-head">
                <span className="universe-map-eyebrow">
                  <Sparkles size={12} /> SECRET TREASURES (OPTIONAL)
                </span>
                <span className="universe-surprises-progress">
                  <Star size={12} fill="#F4DFA9" /> {foundStarIds.length}/{HIDDEN_STARS.length} Stars
                </span>
              </div>

              <div className="universe-surprises-grid">
                {SURPRISE_ITEMS.map((item) => {
                  const done = discoveredSurprises.includes(item.id);
                  return (
                    <button
                      key={item.id}
                      type="button"
                      className={`universe-surprise-pill ${done ? 'is-discovered' : ''}`}
                      onClick={() => openSurpriseModal(item.id)}
                    >
                      <strong>{item.title}</strong>
                      <span>{item.desc}</span>
                    </button>
                  );
                })}

                <button
                  type="button"
                  className={`universe-surprise-pill is-final-secret ${
                    isFinalSecretUnlocked ? 'is-unlocked' : 'is-locked'
                  }`}
                  disabled={!isFinalSecretUnlocked}
                  onClick={() => openSurpriseModal('final_secret')}
                >
                  <strong>
                    {!isFinalSecretUnlocked && <Lock size={12} />} Final Secret Envelope
                  </strong>
                  <span>
                    {isFinalSecretUnlocked
                      ? 'Unlocked! Tap to break the wax seal'
                      : 'Discover all 5 stars & surprises to unlock'}
                  </span>
                </button>
              </div>
            </section>

            {/* Phase 11: Interactive Birthday Adventure */}
            <section className="universe-surprises-section" aria-label="Birthday Adventure">
              <div className="universe-surprises-head">
                <span className="universe-map-eyebrow">
                  <Sparkles size={12} /> BIRTHDAY ADVENTURE (OPTIONAL)
                </span>
                <span className="universe-surprises-progress">
                  🦋 {collectedButterflyIds.length}/{GOLDEN_BUTTERFLIES.length} Butterflies
                </span>
              </div>

              <div className="universe-surprises-grid">
                {ADVENTURE_ITEMS.map((item) => (
                  <button
                    key={item.id}
                    type="button"
                    className="universe-surprise-pill"
                    onClick={() => openAdventureModal(item.id)}
                  >
                    <strong>{item.title}</strong>
                    <span>{item.desc}</span>
                  </button>
                ))}
                <button
                  type="button"
                  className="universe-surprise-pill"
                  onClick={openKeepsakeBox}
                >
                  <strong>Velvet Keepsake Box</strong>
                  <span>A special reminder message for Akshi</span>
                </button>
                <button
                  type="button"
                  className="universe-surprise-pill is-discovered"
                  onClick={launchGrandFinale}
                >
                  <strong>ONE LAST SURPRISE ✨</strong>
                  <span>Grand cinematic birthday finale</span>
                </button>
              </div>
            </section>
          </div>
        </div>
      )}
    </>
  );
});

export default SectionNavigator;
