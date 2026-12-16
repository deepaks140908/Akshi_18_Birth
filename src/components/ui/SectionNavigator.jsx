import { memo, useMemo, useState } from 'react';
import { Canvas } from '@react-three/fiber';
import { Compass, X } from 'lucide-react';
import { PHASES } from '../../config/phases';
import { isWebGLAvailable } from '../../utils/webgl';
import { useExperience } from '../../context/ExperienceContext';
import { useReducedMotion } from '../../hooks/useReducedMotion';
import SectionMiniature3D from '../../scene/SectionMiniature3D';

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
  } = useExperience();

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
                    <ambientLight intensity={0.75} color="#A5E6D3" />
                    <directionalLight position={[2, 3, 2]} intensity={1.2} />
                    <SectionMiniature3D
                      phaseId={previewPhase}
                      isHovered={hoveredPhase !== null}
                    />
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
          </div>
        </div>
      )}
    </>
  );
});

export default SectionNavigator;
