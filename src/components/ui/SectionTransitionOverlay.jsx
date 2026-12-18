import { useExperience } from '../../context/ExperienceContext';
import { PHASE_CONFIG } from '../../config/phases';

/**
 * Unified, non-blocking cinematic transition veil connecting all sections.
 * Uses subtle section-specific golden lighting variations and restrained dust motes
 * with zero extra WebGL contexts.
 */
export default function SectionTransitionOverlay() {
  const { transitionState, perfSettings } = useExperience();

  if (!transitionState.active || perfSettings.reducedMotion) return null;

  const target = transitionState.targetPhase || 'welcome';
  const chapterLabel = PHASE_CONFIG[target]?.chapter;

  return (
    <div
      key={transitionState.key}
      className={`section-transition-veil is-${target}`}
      aria-hidden="true"
    >
      <div className="stv-aura" />
      <div className="stv-sweep" />
      <div className="stv-dust">
        <span className="stv-mote m1" />
        <span className="stv-mote m2" />
        <span className="stv-mote m3" />
        <span className="stv-mote m4" />
        <span className="stv-mote m5" />
        <span className="stv-mote m6" />
      </div>
      {chapterLabel && <span className="stv-chapter">{chapterLabel}</span>}
    </div>
  );
}
