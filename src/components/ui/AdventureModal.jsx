import { useCallback, useMemo, useRef, useState } from 'react';
import {
  X,
  Lock,
  Unlock,
  Sparkles,
  RotateCcw,
  SkipForward,
  Check,
  Wand2,
} from 'lucide-react';
import { useExperience } from '../../context/ExperienceContext';
import {
  BUTTERFLY_COLLECTION_REWARD,
  GOLDEN_BUTTERFLIES,
  PUZZLE_BOX_CLUES,
  PUZZLE_BOX_REWARD,
  SPIN_WHEEL_OUTCOMES,
} from '../../data/adventure';
import { playRibbonAndSeal, playStarChime } from '../../utils/soundEffects';

/* ============================================================
   1. BIRTHDAY SECRET CHALLENGE – GOLDEN PUZZLE BOX
   ============================================================ */
function PuzzleBoxView({ isAudioEnabled }) {
  const [clueStep, setClueStep] = useState(0);
  const [unlocked, setUnlocked] = useState(false);
  const [feedback, setFeedback] = useState('');

  const currentClue = PUZZLE_BOX_CLUES[clueStep];

  const handleOption = (option) => {
    if (option === currentClue.answer) {
      playStarChime(isAudioEnabled);
      setFeedback('');
      if (clueStep + 1 >= PUZZLE_BOX_CLUES.length) {
        playRibbonAndSeal(isAudioEnabled);
        setUnlocked(true);
      } else {
        setClueStep((s) => s + 1);
      }
    } else {
      setFeedback(currentClue.hint);
    }
  };

  const handleSkip = () => {
    playRibbonAndSeal(isAudioEnabled);
    setUnlocked(true);
    setFeedback('');
  };

  const handleReplay = () => {
    setClueStep(0);
    setUnlocked(false);
    setFeedback('');
  };

  return (
    <div className="surprise-view">
      <p className="surprise-kicker">BIRTHDAY SECRET CHALLENGE</p>
      <h2 className="surprise-heading">The Golden Puzzle Box</h2>

      <div className={`puzzle-box-3d ${unlocked ? 'is-unlocked' : ''}`}>
        <div className="puzzle-box-lid">
          <div className="puzzle-box-dials">
            {[0, 1, 2].map((i) => {
              const solved = unlocked || i < clueStep;
              return (
                <span key={i} className={`puzzle-dial ${solved ? 'is-solved' : ''}`}>
                  {solved ? <Unlock size={13} /> : <Lock size={13} />}
                </span>
              );
            })}
          </div>
        </div>
        <div className="puzzle-box-body">
          {unlocked ? (
            <div className="puzzle-box-reveal">
              <Sparkles size={20} className="puzzle-reveal-icon" />
              <h3>{PUZZLE_BOX_REWARD.title}</h3>
              <p>{PUZZLE_BOX_REWARD.message}</p>
            </div>
          ) : (
            <p className="puzzle-box-locked-text">
              Solve 3 friendship clues to turn the golden dials ({clueStep}/3)
            </p>
          )}
        </div>
      </div>

      {!unlocked ? (
        <div className="puzzle-clue-card">
          <p className="puzzle-clue-prompt">{currentClue.prompt}</p>
          <div className="puzzle-clue-options">
            {currentClue.options.map((opt) => (
              <button
                key={opt}
                type="button"
                className="puzzle-option-btn"
                onClick={() => handleOption(opt)}
              >
                {opt}
              </button>
            ))}
          </div>
          {feedback && <p className="puzzle-clue-hint">{feedback}</p>}
          <button type="button" className="puzzle-skip-btn" onClick={handleSkip}>
            <SkipForward size={14} />
            <span>Skip Challenge &amp; Open</span>
          </button>
        </div>
      ) : (
        <button type="button" className="surprise-action-btn" onClick={handleReplay}>
          <RotateCcw size={15} />
          <span>Play Challenge Again</span>
        </button>
      )}
    </div>
  );
}

/* ============================================================
   2. FRIENDSHIP PUZZLE – 9-PIECE INTERACTIVE ILLUSTRATION
   ============================================================ */
const INITIAL_SHUFFLE = [4, 0, 7, 2, 8, 1, 6, 3, 5];

function FriendshipIllustrationTile({ pieceIndex }) {
  const col = pieceIndex % 3;
  const row = Math.floor(pieceIndex / 3);
  const viewX = col * 100;
  const viewY = row * 100;

  return (
    <svg
      viewBox={`${viewX} ${viewY} 100 100`}
      className="fp-tile-svg"
      aria-hidden="true"
    >
      <defs>
        <radialGradient id="fpBg" cx="50%" cy="45%" r="65%">
          <stop offset="0%" stopColor="#2A1925" />
          <stop offset="100%" stopColor="#09080B" />
        </radialGradient>
        <linearGradient id="fpGold" x1="0%" y1="0%" x2="100%" y2="100%">
          <stop offset="0%" stopColor="#F4DFA9" />
          <stop offset="50%" stopColor="#E7CC91" />
          <stop offset="100%" stopColor="#C49A52" />
        </linearGradient>
      </defs>

      {/* Full 300x300 original friendship crest artwork */}
      <rect x="0" y="0" width="300" height="300" fill="url(#fpBg)" />
      <circle
        cx="150"
        cy="150"
        r="124"
        fill="none"
        stroke="url(#fpGold)"
        strokeWidth="2.5"
        strokeDasharray="6 5"
      />
      <circle
        cx="150"
        cy="150"
        r="106"
        fill="none"
        stroke="rgba(231, 204, 145, 0.35)"
        strokeWidth="1.5"
      />

      {/* Crescent Moon */}
      <path
        d="M150 40a48 48 0 1 0 38 77a38 38 0 1 1-38-77Z"
        fill="url(#fpGold)"
        opacity="0.92"
      />

      {/* Two Intertwined Friendship Hearts */}
      <path
        d="M126 190c-22-14-36-28-36-45 0-14 11-24 24-24 8 0 15 4 19 10 4-6 11-10 19-10 13 0 24 10 24 24 0 17-14 31-36 45l-7 5-7-5Z"
        fill="rgba(114, 45, 66, 0.85)"
        stroke="url(#fpGold)"
        strokeWidth="3"
      />
      <path
        d="M174 202c-22-14-36-28-36-45 0-14 11-24 24-24 8 0 15 4 19 10 4-6 11-10 19-10 13 0 24 10 24 24 0 17-14 31-36 45l-7 5-7-5Z"
        fill="rgba(197, 140, 134, 0.68)"
        stroke="#F4DFA9"
        strokeWidth="3"
      />

      {/* Ribbons & Stars */}
      <path
        d="M48 228 Q150 264 252 228"
        fill="none"
        stroke="url(#fpGold)"
        strokeWidth="3.5"
      />
      <circle cx="64" cy="78" r="4" fill="#F4DFA9" />
      <circle cx="236" cy="84" r="4.5" fill="#F4DFA9" />
      <circle cx="228" cy="212" r="3.5" fill="#E7CC91" />
      <circle cx="72" cy="208" r="3.5" fill="#E7CC91" />
      <text
        x="150"
        y="258"
        textAnchor="middle"
        fill="#F4DFA9"
        fontSize="16"
        fontFamily="serif"
        letterSpacing="3"
      >
        FOREVER FRIENDS
      </text>
    </svg>
  );
}

function FriendshipPuzzleView({ isAudioEnabled }) {
  const [board, setBoard] = useState(INITIAL_SHUFFLE);
  const [selectedSlot, setSelectedSlot] = useState(null);
  const [draggedSlot, setDraggedSlot] = useState(null);

  const correctCount = useMemo(
    () => board.filter((piece, slotIdx) => piece === slotIdx).length,
    [board]
  );
  const isSolved = correctCount === 9;

  const swapSlots = useCallback(
    (a, b) => {
      if (a === b || a === null || b === null) return;
      setBoard((prev) => {
        const next = [...prev];
        [next[a], next[b]] = [next[b], next[a]];
        const nowSolved = next.every((piece, idx) => piece === idx);
        if (nowSolved) playRibbonAndSeal(isAudioEnabled);
        else playStarChime(isAudioEnabled);
        return next;
      });
    },
    [isAudioEnabled]
  );

  const handleTileTap = (slotIdx) => {
    if (isSolved) return;
    if (selectedSlot === null) {
      setSelectedSlot(slotIdx);
    } else if (selectedSlot === slotIdx) {
      setSelectedSlot(null);
    } else {
      swapSlots(selectedSlot, slotIdx);
      setSelectedSlot(null);
    }
  };

  const handlePlaceNextPiece = () => {
    if (isSolved) return;
    const targetSlot = board.findIndex((piece, idx) => piece !== idx);
    if (targetSlot === -1) return;
    const currentHolder = board.indexOf(targetSlot);
    swapSlots(targetSlot, currentHolder);
    setSelectedSlot(null);
  };

  const handleShuffle = () => {
    setBoard(INITIAL_SHUFFLE);
    setSelectedSlot(null);
  };

  return (
    <div className="surprise-view">
      <p className="surprise-kicker">FRIENDSHIP PUZZLE</p>
      <h2 className="surprise-heading">Piece Together Our Crest ({correctCount}/9)</h2>
      <p className="surprise-sub">
        Drag a piece onto another slot — or tap two pieces to swap them into place.
      </p>

      <div className={`fp-board ${isSolved ? 'is-solved' : ''}`}>
        {board.map((pieceIdx, slotIdx) => {
          const isCorrect = pieceIdx === slotIdx;
          const isSelected = selectedSlot === slotIdx;
          return (
            <button
              key={slotIdx}
              type="button"
              draggable={!isSolved}
              onDragStart={() => setDraggedSlot(slotIdx)}
              onDragOver={(e) => e.preventDefault()}
              onDrop={() => {
                if (draggedSlot !== null) swapSlots(draggedSlot, slotIdx);
                setDraggedSlot(null);
              }}
              onClick={() => handleTileTap(slotIdx)}
              className={`fp-slot ${isCorrect ? 'is-correct' : ''} ${
                isSelected ? 'is-selected' : ''
              }`}
              aria-label={`Puzzle slot ${slotIdx + 1}, piece ${pieceIdx + 1}`}
            >
              <FriendshipIllustrationTile pieceIndex={pieceIdx} />
              {isCorrect && (
                <span className="fp-snap-badge" aria-hidden="true">
                  <Check size={11} />
                </span>
              )}
            </button>
          );
        })}
      </div>

      {isSolved ? (
        <div className="surprise-reveal-box">
          <h3>Crest Completed! ✨</h3>
          <p>
            Every piece fits naturally — just like how our friendship fits into life with warmth,
            trust, and laughter.
          </p>
          <button type="button" className="surprise-action-btn" onClick={handleShuffle}>
            <RotateCcw size={15} />
            <span>Play Again</span>
          </button>
        </div>
      ) : (
        <div className="adventure-btn-row">
          <button type="button" className="surprise-action-btn" onClick={handlePlaceNextPiece}>
            <Wand2 size={15} />
            <span>Snap Next Piece</span>
          </button>
          <button type="button" className="puzzle-skip-btn" onClick={handleShuffle}>
            <RotateCcw size={14} />
            <span>Reset</span>
          </button>
        </div>
      )}
    </div>
  );
}

/* ============================================================
   3. SPIN THE SURPRISE – 3D CHAMPAGNE-GOLD PRIZE WHEEL
   ============================================================ */
function SpinWheelView({ isAudioEnabled }) {
  const [rotation, setRotation] = useState(0);
  const [isSpinning, setIsSpinning] = useState(false);
  const [outcome, setOutcome] = useState(null);
  const spinCountRef = useRef(0);

  const count = SPIN_WHEEL_OUTCOMES.length;
  const sliceDeg = 360 / count;

  const handleSpin = () => {
    if (isSpinning) return;
    setIsSpinning(true);
    setOutcome(null);
    playStarChime(isAudioEnabled);

    const targetIndex = (spinCountRef.current + Math.floor(Math.random() * count)) % count;
    spinCountRef.current += 1;

    // Align target slice to top pointer (0 deg)
    const sliceCenter = targetIndex * sliceDeg + sliceDeg / 2;
    const extraSpins = 360 * 4;
    const nextRotation =
      rotation + extraSpins + (360 - ((rotation + sliceCenter) % 360));

    setRotation(nextRotation);

    setTimeout(() => {
      setIsSpinning(false);
      setOutcome(SPIN_WHEEL_OUTCOMES[targetIndex]);
      playRibbonAndSeal(isAudioEnabled);
    }, 3400);
  };

  return (
    <div className="surprise-view">
      <p className="surprise-kicker">SPIN THE SURPRISE</p>
      <h2 className="surprise-heading">Champagne-Gold Prize Wheel</h2>
      <p className="surprise-sub">Give the golden wheel a spin for a playful birthday surprise!</p>

      <div className="wheel-stage">
        <div className="wheel-pointer" aria-hidden="true" />
        <div
          className="wheel-disc"
          style={{ transform: `rotate(${rotation}deg)` }}
        >
          <svg viewBox="0 0 200 200" className="wheel-svg">
            {SPIN_WHEEL_OUTCOMES.map((item, idx) => {
              const startAngle = (idx * sliceDeg - 90) * (Math.PI / 180);
              const endAngle = ((idx + 1) * sliceDeg - 90) * (Math.PI / 180);
              const x1 = 100 + 92 * Math.cos(startAngle);
              const y1 = 100 + 92 * Math.sin(startAngle);
              const x2 = 100 + 92 * Math.cos(endAngle);
              const y2 = 100 + 92 * Math.sin(endAngle);
              const midDeg = idx * sliceDeg + sliceDeg / 2;
              return (
                <g key={item.id}>
                  <path
                    d={`M100,100 L${x1},${y1} A92,92 0 0,1 ${x2},${y2} Z`}
                    fill={item.color}
                    stroke="#E7CC91"
                    strokeWidth="1.4"
                  />
                  <text
                    x="100"
                    y="32"
                    fill="#F4DFA9"
                    fontSize="7.5"
                    fontWeight="600"
                    textAnchor="middle"
                    transform={`rotate(${midDeg} 100 100)`}
                  >
                    {item.shortLabel}
                  </text>
                </g>
              );
            })}
            <circle cx="100" cy="100" r="18" fill="#141117" stroke="#F4DFA9" strokeWidth="2.5" />
            <text x="100" y="104" textAnchor="middle" fill="#F4DFA9" fontSize="10" fontFamily="serif">
              A
            </text>
          </svg>
        </div>
      </div>

      <button
        type="button"
        className="surprise-action-btn"
        onClick={handleSpin}
        disabled={isSpinning}
      >
        <Sparkles size={15} />
        <span>{isSpinning ? 'Spinning...' : outcome ? 'Spin Again' : 'Spin the Wheel'}</span>
      </button>

      {outcome && (
        <div className="surprise-reveal-box">
          <h3>{outcome.category}</h3>
          <p>{outcome.message}</p>
          {outcome.isButterflyEffect && (
            <div className="wheel-butterfly-burst" aria-hidden="true">
              <span>🦋</span>
              <span>✨</span>
              <span>🦋</span>
              <span>✨</span>
              <span>🦋</span>
            </div>
          )}
        </div>
      )}
    </div>
  );
}

/* ============================================================
   4. GOLDEN BUTTERFLY COLLECTION VIEW
   ============================================================ */
function ButterflyCollectionView({ collectedButterflyIds }) {
  const allCollected = collectedButterflyIds.length >= GOLDEN_BUTTERFLIES.length;

  return (
    <div className="surprise-view">
      <p className="surprise-kicker">GOLDEN BUTTERFLY COLLECTION</p>
      <h2 className="surprise-heading">
        Butterflies Found ({collectedButterflyIds.length}/{GOLDEN_BUTTERFLIES.length})
      </h2>
      <p className="surprise-sub">
        Five 3D golden butterflies flutter across different chapters. Tap them whenever you spot
        one!
      </p>

      <div className="treasure-star-list">
        {GOLDEN_BUTTERFLIES.map((bf) => {
          const collected = collectedButterflyIds.includes(bf.id);
          return (
            <div key={bf.id} className={`treasure-star-row ${collected ? 'is-found' : ''}`}>
              <span className="treasure-star-badge">{collected ? '🦋' : '✧'}</span>
              <div className="treasure-star-info">
                <strong>{collected ? bf.name : 'Undiscovered Butterfly'}</strong>
                <span>{collected ? bf.note : bf.hint}</span>
              </div>
            </div>
          );
        })}
      </div>

      {allCollected && (
        <div className="surprise-reveal-box">
          <h3>{BUTTERFLY_COLLECTION_REWARD.title}</h3>
          <p>{BUTTERFLY_COLLECTION_REWARD.message}</p>
        </div>
      )}
    </div>
  );
}

export default function AdventureModal() {
  const {
    activeAdventureModal,
    closeAdventureModal,
    collectedButterflyIds,
    activeButterflyToast,
    dismissButterflyToast,
    openAdventureModal,
    isAudioEnabled,
  } = useExperience();

  return (
    <>
      {activeButterflyToast && (
        <div className="secret-gift-toast is-butterfly" role="status">
          <div className="secret-gift-toast-head">
            <span className="secret-gift-badge">
              <span>
                🦋 Golden Butterfly {collectedButterflyIds.length}/{GOLDEN_BUTTERFLIES.length}
              </span>
            </span>
            <button
              type="button"
              className="surprise-close-mini"
              onClick={dismissButterflyToast}
              aria-label="Dismiss butterfly notification"
            >
              <X size={15} />
            </button>
          </div>
          <h4>{activeButterflyToast.name}</h4>
          <p>{activeButterflyToast.note}</p>
          {collectedButterflyIds.length >= GOLDEN_BUTTERFLIES.length && (
            <button
              type="button"
              className="surprise-action-btn is-compact"
              onClick={() => {
                dismissButterflyToast();
                openAdventureModal('butterfly_collection');
              }}
            >
              <Sparkles size={14} />
              <span>View Butterfly Finale</span>
            </button>
          )}
        </div>
      )}

      {activeAdventureModal && (
        <div
          className="surprise-modal-backdrop"
          onClick={closeAdventureModal}
          role="dialog"
          aria-modal="true"
        >
          <div className="surprise-modal-card" onClick={(e) => e.stopPropagation()}>
            <button
              type="button"
              className="viewer-close-btn surprise-close-btn"
              onClick={closeAdventureModal}
              aria-label="Close adventure"
            >
              <X size={18} />
            </button>

            {activeAdventureModal === 'puzzle_box' && (
              <PuzzleBoxView isAudioEnabled={isAudioEnabled} />
            )}
            {activeAdventureModal === 'friendship_puzzle' && (
              <FriendshipPuzzleView isAudioEnabled={isAudioEnabled} />
            )}
            {activeAdventureModal === 'spin_wheel' && (
              <SpinWheelView isAudioEnabled={isAudioEnabled} />
            )}
            {activeAdventureModal === 'butterfly_collection' && (
              <ButterflyCollectionView collectedButterflyIds={collectedButterflyIds} />
            )}
          </div>
        </div>
      )}
    </>
  );
}
