import { useEffect, useRef, useState } from 'react';
import {
  X,
  Sparkles,
  Music,
  Volume2,
  VolumeX,
  Star,
  Gift,
  Heart,
  Lock,
  Unlock,
  ChevronRight,
} from 'lucide-react';
import { useExperience } from '../../context/ExperienceContext';
import {
  COMPLIMENT_MIRROR_MESSAGES,
  CONSTELLATION_EDGES,
  CONSTELLATION_MESSAGE,
  CONSTELLATION_STARS,
  FINAL_SECRET_ENVELOPE,
  FUTURE_WISHES,
  HIDDEN_STARS,
  TIME_CAPSULE_DATA,
  TREASURE_HUNT_REWARD,
} from '../../data/surprises';
import { startMusicBoxMelody, playStarChime, playRibbonAndSeal } from '../../utils/soundEffects';

function ConstellationView({ isAudioEnabled }) {
  const [litIndices, setLitIndices] = useState([0]);
  const allLit = litIndices.length === CONSTELLATION_STARS.length;

  const toggleStar = (idx) => {
    playStarChime(isAudioEnabled);
    setLitIndices((prev) => (prev.includes(idx) ? prev : [...prev, idx]));
  };

  const lightAll = () => {
    playRibbonAndSeal(isAudioEnabled);
    setLitIndices(CONSTELLATION_STARS.map((_, i) => i));
  };

  return (
    <div className="surprise-view">
      <p className="surprise-kicker">FRIENDSHIP CONSTELLATION</p>
      <h2 className="surprise-heading">Stars Connected By Friendship</h2>
      <p className="surprise-sub">
        Tap each golden star to connect them into your friendship constellation.
      </p>

      <div className="constellation-sky" role="group" aria-label="Interactive Star Constellation">
        <svg viewBox="0 0 100 100" className="constellation-svg">
          {CONSTELLATION_EDGES.map(([a, b], idx) => {
            const active = litIndices.includes(a) && litIndices.includes(b);
            const sa = CONSTELLATION_STARS[a];
            const sb = CONSTELLATION_STARS[b];
            return (
              <line
                key={idx}
                x1={sa.x}
                y1={sa.y}
                x2={sb.x}
                y2={sb.y}
                className={`constellation-line ${active ? 'is-lit' : ''}`}
              />
            );
          })}
        </svg>

        {CONSTELLATION_STARS.map((star, idx) => {
          const isLit = litIndices.includes(idx);
          return (
            <button
              key={star.id}
              type="button"
              className={`constellation-star-btn ${isLit ? 'is-lit' : ''}`}
              style={{ left: `${star.x}%`, top: `${star.y}%` }}
              onClick={() => toggleStar(idx)}
              aria-label={`Light star ${star.label}`}
            >
              <span className="constellation-star-dot" />
              <span className="constellation-star-label">{star.label}</span>
            </button>
          );
        })}
      </div>

      {!allLit ? (
        <button type="button" className="surprise-action-btn" onClick={lightAll}>
          <Sparkles size={15} />
          <span>Connect All Stars ({litIndices.length}/{CONSTELLATION_STARS.length})</span>
        </button>
      ) : (
        <div className="surprise-reveal-box">
          <h3>{CONSTELLATION_MESSAGE.title}</h3>
          <p>{CONSTELLATION_MESSAGE.body}</p>
        </div>
      )}
    </div>
  );
}

function MusicBoxView() {
  const [isOpen, setIsOpen] = useState(false);
  const [isPlaying, setIsPlaying] = useState(false);
  const stopRef = useRef(null);

  useEffect(() => {
    return () => {
      if (stopRef.current) {
        stopRef.current();
        stopRef.current = null;
      }
    };
  }, []);

  const handleTogglePlay = () => {
    if (!isOpen) setIsOpen(true);

    if (isPlaying) {
      if (stopRef.current) {
        stopRef.current();
        stopRef.current = null;
      }
      setIsPlaying(false);
    } else {
      stopRef.current = startMusicBoxMelody();
      setIsPlaying(true);
    }
  };

  return (
    <div className="surprise-view">
      <p className="surprise-kicker">MAGICAL MUSIC BOX</p>
      <h2 className="surprise-heading">A Melody Made For You</h2>
      <p className="surprise-sub">
        Open the golden music box to hear a soft original chime melody.
      </p>

      <div className={`music-box-stage ${isOpen ? 'is-open' : ''} ${isPlaying ? 'is-playing' : ''}`}>
        <div className="music-box-lid">
          <span className="music-box-crest">A</span>
        </div>
        <div className="music-box-interior">
          <div className="music-box-charm" aria-hidden="true">
            <Heart size={26} />
          </div>
          {isPlaying && (
            <div className="music-box-butterflies" aria-hidden="true">
              <span className="mb-sparkle s1">✦</span>
              <span className="mb-sparkle s2">✧</span>
              <span className="mb-sparkle s3">✦</span>
              <span className="mb-sparkle s4">❀</span>
            </div>
          )}
        </div>
        <div className="music-box-base">
          <span>ROYAL GOLDEN GALA</span>
        </div>
      </div>

      <button type="button" className="surprise-action-btn" onClick={handleTogglePlay}>
        {isPlaying ? <VolumeX size={15} /> : isOpen ? <Volume2 size={15} /> : <Music size={15} />}
        <span>{isPlaying ? 'Pause Melody' : isOpen ? 'Play Melody Again' : 'Open & Play Music Box'}</span>
      </button>
    </div>
  );
}

function TreasureHuntView({ foundStarIds }) {
  const allFound = foundStarIds.length >= HIDDEN_STARS.length;

  return (
    <div className="surprise-view">
      <p className="surprise-kicker">HIDDEN TREASURE HUNT</p>
      <h2 className="surprise-heading">Five Golden Stars ({foundStarIds.length}/{HIDDEN_STARS.length})</h2>
      <p className="surprise-sub">
        Five golden stars are hidden across the 3D universe. Explore at your own pace — nothing is blocked if you skip them.
      </p>

      <div className="treasure-star-list">
        {HIDDEN_STARS.map((star, idx) => {
          const found = foundStarIds.includes(star.id);
          return (
            <div key={star.id} className={`treasure-star-row ${found ? 'is-found' : ''}`}>
              <span className="treasure-star-badge">
                <Star size={15} fill={found ? '#F4DFA9' : 'none'} />
              </span>
              <div className="treasure-star-info">
                <strong>{found ? star.label : `Hidden Star ${idx + 1}`}</strong>
                <span>{found ? star.note : star.hint}</span>
              </div>
            </div>
          );
        })}
      </div>

      {allFound && (
        <div className="surprise-reveal-box">
          <h3>{TREASURE_HUNT_REWARD.title}</h3>
          <p>{TREASURE_HUNT_REWARD.message}</p>
        </div>
      )}
    </div>
  );
}

function MirrorView({ isAudioEnabled }) {
  const [index, setIndex] = useState(0);
  const [shimmerKey, setShimmerKey] = useState(0);

  const nextCompliment = () => {
    playStarChime(isAudioEnabled);
    setIndex((prev) => (prev + 1) % COMPLIMENT_MIRROR_MESSAGES.length);
    setShimmerKey((k) => k + 1);
  };

  return (
    <div className="surprise-view">
      <p className="surprise-kicker">MIRROR OF COMPLIMENTS</p>
      <h2 className="surprise-heading">What Makes You Special</h2>
      <p className="surprise-sub">Tap the golden mirror to reveal each heartfelt reminder.</p>

      <button
        type="button"
        className="mirror-frame-btn"
        onClick={nextCompliment}
        aria-label="Tap mirror for next compliment"
      >
        <div key={shimmerKey} className="mirror-shimmer" aria-hidden="true" />
        <span className="mirror-count">
          {index + 1} / {COMPLIMENT_MIRROR_MESSAGES.length}
        </span>
        <p className="mirror-quote">“{COMPLIMENT_MIRROR_MESSAGES[index]}”</p>
        <span className="mirror-tap-hint">Tap Mirror</span>
      </button>
    </div>
  );
}

function FutureWishesView() {
  const [wishIdx, setWishIdx] = useState(0);
  const current = FUTURE_WISHES[wishIdx];

  return (
    <div className="surprise-view">
      <p className="surprise-kicker">FUTURE FRIENDSHIP WISHES</p>
      <h2 className="surprise-heading">For All Your Tomorrows</h2>
      <p className="surprise-sub">Positive wishes for your happiness and our friendship ahead.</p>

      <div className="future-wish-card">
        <span className="future-wish-num">WISH 0{wishIdx + 1}</span>
        <h3>{current.title}</h3>
        <p>{current.text}</p>
      </div>

      <div className="future-wish-dots">
        {FUTURE_WISHES.map((w, i) => (
          <button
            key={w.title}
            type="button"
            className={`future-dot-btn ${i === wishIdx ? 'is-active' : ''}`}
            onClick={() => setWishIdx(i)}
            aria-label={`View wish ${i + 1}`}
          >
            {i + 1}
          </button>
        ))}
        <button
          type="button"
          className="surprise-action-btn"
          onClick={() => setWishIdx((prev) => (prev + 1) % FUTURE_WISHES.length)}
        >
          <span>Next Wish</span>
          <ChevronRight size={15} />
        </button>
      </div>
    </div>
  );
}

function TimeCapsuleView({ isAudioEnabled }) {
  const [unsealed, setUnsealed] = useState(false);

  const handleUnseal = () => {
    playRibbonAndSeal(isAudioEnabled);
    setUnsealed(true);
  };

  return (
    <div className="surprise-view">
      <p className="surprise-kicker">FRIENDSHIP TIME CAPSULE</p>
      <h2 className="surprise-heading">{TIME_CAPSULE_DATA.title}</h2>

      <div className={`capsule-shell ${unsealed ? 'is-unsealed' : ''}`}>
        <div className="capsule-cap-top" />
        <div className="capsule-body">
          {!unsealed ? (
            <div className="capsule-locked">
              <Lock size={22} />
              <span>{TIME_CAPSULE_DATA.sealLabel}</span>
            </div>
          ) : (
            <div className="capsule-message">
              <Unlock size={18} />
              <p>{TIME_CAPSULE_DATA.message}</p>
            </div>
          )}
        </div>
        <div className="capsule-cap-bottom" />
      </div>

      {!unsealed && (
        <button type="button" className="surprise-action-btn" onClick={handleUnseal}>
          <Sparkles size={15} />
          <span>Unseal Time Capsule</span>
        </button>
      )}
    </div>
  );
}

function FinalSecretView({ isAudioEnabled }) {
  const [opened, setOpened] = useState(false);

  const handleOpen = () => {
    playRibbonAndSeal(isAudioEnabled);
    setOpened(true);
  };

  return (
    <div className="surprise-view">
      <p className="surprise-kicker">FINAL SECRET UNLOCKED</p>
      <h2 className="surprise-heading">{FINAL_SECRET_ENVELOPE.title}</h2>
      <p className="surprise-sub">{FINAL_SECRET_ENVELOPE.subtitle}</p>

      {!opened ? (
        <button type="button" className="surprise-action-btn" onClick={handleOpen}>
          <Heart size={15} />
          <span>Break the Wax Seal &amp; Read</span>
        </button>
      ) : (
        <div className="final-secret-paper">
          <p className="final-secret-salutation">{FINAL_SECRET_ENVELOPE.salutation}</p>
          {FINAL_SECRET_ENVELOPE.paragraphs.map((p, idx) => (
            <p key={idx} className="final-secret-para">
              {p}
            </p>
          ))}
          <p className="final-secret-sign">{FINAL_SECRET_ENVELOPE.signature}</p>
        </div>
      )}
    </div>
  );
}

export default function SurpriseModal() {
  const {
    activeSurpriseModal,
    closeSurpriseModal,
    activeGiftPopup,
    closeSecretGift,
    activeStarToast,
    dismissStarToast,
    foundStarIds,
    isAudioEnabled,
    openSurpriseModal,
  } = useExperience();

  return (
    <>
      {/* Secret Gift Box Floating Toast */}
      {activeGiftPopup && (
        <div className="secret-gift-toast" role="dialog" aria-label={activeGiftPopup.title}>
          <div className="secret-gift-toast-head">
            <span className="secret-gift-badge">
              <Gift size={14} />
              <span>Secret Gift Found</span>
            </span>
            <button
              type="button"
              className="surprise-close-mini"
              onClick={closeSecretGift}
              aria-label="Close secret gift message"
            >
              <X size={15} />
            </button>
          </div>
          <h4>{activeGiftPopup.title}</h4>
          <p>{activeGiftPopup.message}</p>
        </div>
      )}

      {/* Golden Star Discovery Toast */}
      {activeStarToast && (
        <div className="secret-gift-toast is-star" role="status">
          <div className="secret-gift-toast-head">
            <span className="secret-gift-badge">
              <Star size={14} fill="#F4DFA9" />
              <span>
                Golden Star {foundStarIds.length}/{HIDDEN_STARS.length}
              </span>
            </span>
            <button
              type="button"
              className="surprise-close-mini"
              onClick={dismissStarToast}
              aria-label="Dismiss star notification"
            >
              <X size={15} />
            </button>
          </div>
          <h4>{activeStarToast.label}</h4>
          <p>{activeStarToast.note}</p>
          {foundStarIds.length >= HIDDEN_STARS.length && (
            <button
              type="button"
              className="surprise-action-btn is-compact"
              onClick={() => {
                dismissStarToast();
                openSurpriseModal('treasure_hunt');
              }}
            >
              <Sparkles size={14} />
              <span>Claim Starlight Reward</span>
            </button>
          )}
        </div>
      )}

      {/* Interactive Surprise Modals */}
      {activeSurpriseModal && (
        <div
          className="surprise-modal-backdrop"
          onClick={closeSurpriseModal}
          role="dialog"
          aria-modal="true"
        >
          <div className="surprise-modal-card" onClick={(e) => e.stopPropagation()}>
            <button
              type="button"
              className="viewer-close-btn surprise-close-btn"
              onClick={closeSurpriseModal}
              aria-label="Close surprise"
            >
              <X size={18} />
            </button>

            {activeSurpriseModal === 'constellation' && (
              <ConstellationView isAudioEnabled={isAudioEnabled} />
            )}
            {activeSurpriseModal === 'music_box' && <MusicBoxView />}
            {activeSurpriseModal === 'treasure_hunt' && (
              <TreasureHuntView foundStarIds={foundStarIds} />
            )}
            {activeSurpriseModal === 'mirror' && (
              <MirrorView isAudioEnabled={isAudioEnabled} />
            )}
            {activeSurpriseModal === 'future_wishes' && <FutureWishesView />}
            {activeSurpriseModal === 'time_capsule' && (
              <TimeCapsuleView isAudioEnabled={isAudioEnabled} />
            )}
            {activeSurpriseModal === 'final_secret' && (
              <FinalSecretView isAudioEnabled={isAudioEnabled} />
            )}
          </div>
        </div>
      )}
    </>
  );
}
