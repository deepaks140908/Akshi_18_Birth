import { useState } from 'react';
import { Heart, RotateCcw, Sparkles, X } from 'lucide-react';
import { useExperience } from '../../context/ExperienceContext';
import { playRibbonAndSeal } from '../../utils/soundEffects';

const KEEPSAKE_PARAGRAPHS = [
  'Akshi, unakku oru chinna reminder...',
  'Nee evlo special-nu sila neram unakke theriyama pogalam.',
  'Aana un kindness, un cute little habits, un understanding nature, and un friendship ellame romba valuable.',
  'Eppavume happy-ah iru ma. Unna nee appreciate panna marandhudatha.',
  'You deserve all the happiness in the world! ❤️',
];

/**
 * Phase 12 – Interactive 3D Champagne-Gold & Ruby Velvet Keepsake Box.
 * Ribbon loosens and lid opens to reveal Akshi's special reminder card.
 */
export default function KeepsakeBoxModal({ isOpen, onClose }) {
  const { isAudioEnabled } = useExperience();
  const [boxOpened, setBoxOpened] = useState(false);

  if (!isOpen) return null;

  const handleOpenBox = () => {
    playRibbonAndSeal(isAudioEnabled);
    setBoxOpened(true);
  };

  const handleClose = () => {
    onClose();
  };

  return (
    <div
      className="surprise-modal-backdrop"
      onClick={handleClose}
      role="dialog"
      aria-modal="true"
      aria-label="Special Keepsake Box"
    >
      <div className="surprise-modal-card keepsake-modal" onClick={(e) => e.stopPropagation()}>
        <button
          type="button"
          className="viewer-close-btn surprise-close-btn"
          onClick={handleClose}
          aria-label="Close keepsake box"
        >
          <X size={18} />
        </button>

        <div className="surprise-view">
          <p className="surprise-kicker">A SPECIAL MESSAGE FOR AKSHI</p>
          <h2 className="surprise-heading">The Velvet Keepsake Box</h2>

          {/* 3D Champagne-Gold & Ruby Velvet Box */}
          <div className={`keepsake-box-3d ${boxOpened ? 'is-opened' : ''}`}>
            <div className="keepsake-ribbon-h" aria-hidden="true" />
            <div className="keepsake-ribbon-v" aria-hidden="true" />

            <div className="keepsake-lid">
              <div className="keepsake-lid-trim" />
              <div className="keepsake-heart-seal" aria-hidden="true">
                <Heart size={16} fill="#722D42" color="#F4DFA9" />
              </div>
            </div>

            <div className="keepsake-base">
              <span className="keepsake-base-label">FOR AKSHI</span>
            </div>
          </div>

          {!boxOpened ? (
            <button type="button" className="surprise-action-btn" onClick={handleOpenBox}>
              <Sparkles size={15} />
              <span>Loosen Ribbon &amp; Open Box</span>
            </button>
          ) : (
            <div className="keepsake-card-reveal">
              {KEEPSAKE_PARAGRAPHS.map((line, idx) => (
                <p key={idx} className="keepsake-line">
                  {line}
                </p>
              ))}
              <p className="keepsake-signature">Your Forever Friend ❤️</p>
              <button
                type="button"
                className="puzzle-skip-btn"
                onClick={() => setBoxOpened(false)}
              >
                <RotateCcw size={14} />
                <span>Replay Box Opening</span>
              </button>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
