import { lazy, memo, Suspense } from 'react';
import { Sparkles, Star, Heart, Flower2, Check } from 'lucide-react';
import { LetterSticker, BirthdayCakeSticker } from './ScrapbookStickers';

const PageHero3D = lazy(() => import('./PageHero3D'));

const WASHI_PASTELS = [
  'rgba(185, 120, 114, 0.28)',
  'rgba(214, 183, 121, 0.28)',
  'rgba(84, 43, 57, 0.24)',
  'rgba(185, 149, 82, 0.28)',
  'rgba(150, 112, 189, 0.24)',
];

/**
 * Full-page immersive 3D scrapbook layout.
 * Preserves pure white/warm ivory background, single-side ornamental border,
 * exact original copy, 3 mini-points, personal reminder, 4–7 stickers, and 3D hero.
 */
const BookPage = memo(function BookPage({ page, totalPages }) {
  if (!page) return null;
  const {
    letter,
    title,
    body,
    accentColor,
    pageNumber,
    isFinalNote,
    label,
    miniPoints,
    reminder,
    layoutVariant = 'split-left',
  } = page;

  const washiColor = isFinalNote
    ? 'rgba(214, 185, 140, 0.36)'
    : WASHI_PASTELS[(pageNumber - 1) % WASHI_PASTELS.length];
  const washiPositionClass = pageNumber % 2 === 0 ? 'washi-top-left' : 'washi-top-right';

  const signatureMarker = 'Your Forever Friend ❤️';
  const hasSignature = isFinalNote && body.includes(signatureMarker);
  const bodyBeforeSignature = hasSignature
    ? body.slice(0, body.indexOf(signatureMarker)).trimEnd()
    : body;

  const heroFallback = (
    <div className="page-hero-3d is-fallback">
      {isFinalNote ? (
        <BirthdayCakeSticker />
      ) : (
        <LetterSticker letter={letter} accentColor={accentColor} />
      )}
    </div>
  );

  return (
    <div
      className={`book-page layout-${layoutVariant} ${isFinalNote ? 'is-final-note' : ''}`}
    >
      {/* 1. Pastel Washi Tape Strips (Stickers 1 & 2) */}
      <span
        className={`scrapbook-washi ${washiPositionClass}`}
        style={{ backgroundColor: washiColor }}
        aria-hidden="true"
      />
      <span
        className="scrapbook-washi washi-bottom-corner"
        style={{ backgroundColor: washiColor }}
        aria-hidden="true"
      />

      {/* 2. Margin Corner Doodles (Stickers 3, 4, 5, 6) */}
      <div className="scrapbook-margin-doodles" aria-hidden="true">
        <Star size={13} className="m-doodle m-doodle-1" style={{ color: accentColor }} />
        <Heart size={12} className="m-doodle m-doodle-2" style={{ color: '#B97872' }} />
        <Flower2 size={14} className="m-doodle m-doodle-3" style={{ color: '#B99552' }} />
        <Sparkles size={13} className="m-doodle m-doodle-4" style={{ color: '#D6B779' }} />
      </div>

      {/* Single-Side Delicate Ornamental Border (Left Side Only) */}
      <div className="page-side-ornament" aria-hidden="true">
        <span className="side-dot" style={{ backgroundColor: accentColor }} />
        <svg
          className="side-leaf"
          width="14"
          height="18"
          viewBox="0 0 14 18"
          fill="none"
          xmlns="http://www.w3.org/2000/svg"
        >
          <path
            d="M7 1C3.5 4.2 2 8.2 7 16.5C12 8.2 10.5 4.2 7 1Z"
            stroke={accentColor}
            strokeWidth="1.2"
            fill={accentColor}
            fillOpacity="0.16"
          />
          <path d="M7 3.5V15.5" stroke={accentColor} strokeWidth="0.9" />
        </svg>
        <span className="side-line" style={{ backgroundColor: accentColor }} />
        <span className="side-dot" style={{ backgroundColor: accentColor }} />
        <span className="side-dot side-dot--sm" style={{ backgroundColor: accentColor }} />
      </div>

      {/* Main Scrapbook Content Area */}
      <div className="page-content">
        {/* Top Meta & Handwritten Label */}
        <div className="page-meta-row">
          <span className="page-index">
            {isFinalNote
              ? `Final Note · ${pageNumber} / ${totalPages}`
              : `${letter} · Page ${pageNumber} of ${totalPages}`}
          </span>
          {label && (
            <span
              className="handwritten-label"
              style={{ borderColor: accentColor, color: accentColor }}
            >
              {label}
            </span>
          )}
        </div>

        {isFinalNote ? (
          /* Special Elaborate Final Birthday Page */
          <div className="final-spread">
            <div className="final-hero-col">
              <Suspense fallback={heroFallback}>
                <PageHero3D letter={letter} accentColor={accentColor} isFinalNote />
              </Suspense>
              <div className="final-sticker-strip" aria-hidden="true">
                <BirthdayCakeSticker />
                <div className="final-mini-badges">
                  <Star size={14} style={{ color: '#D6B779' }} />
                  <Heart size={14} style={{ color: '#B97872' }} />
                  <Flower2 size={14} style={{ color: '#B99552' }} />
                  <Sparkles size={14} style={{ color: '#9670BD' }} />
                </div>
              </div>
            </div>

            <div className="final-text-col">
              <h2 className="final-birthday-heading">Happy Birthday, Akshi!</h2>
              <div
                className="page-divider"
                style={{
                  background: `linear-gradient(90deg, ${accentColor}, transparent)`,
                }}
              />
              {hasSignature ? (
                <div className="final-body-wrap">
                  <p className="page-body is-final-body">{bodyBeforeSignature}</p>
                  <p className="final-signature-highlight">{signatureMarker}</p>
                </div>
              ) : (
                <p className="page-body is-final-body">{body}</p>
              )}
            </div>
          </div>
        ) : (
          /* Two-Column Balanced A–Z Scrapbook Spread */
          <div className="scrapbook-spread">
            {/* Visual 3D Hero + Sticker Column */}
            <div className="spread-visual-col">
              <div className="hero-3d-card" style={{ borderColor: `${accentColor}44` }}>
                <Suspense fallback={heroFallback}>
                  <PageHero3D letter={letter} accentColor={accentColor} />
                </Suspense>
                <span className="hero-3d-hint">Move pointer to interact</span>
              </div>

              <div className="visual-footer-row">
                <LetterSticker letter={letter} accentColor={accentColor} />
                {reminder && (
                  <blockquote
                    className="scrapbook-reminder"
                    style={{ borderLeftColor: accentColor }}
                  >
                    “{reminder}”
                  </blockquote>
                )}
              </div>
            </div>

            {/* Editorial Text + 3 Mini Points Column */}
            <div className="spread-text-col">
              <div className="page-letter-heading">
                <span className="page-drop-letter" style={{ color: accentColor }}>
                  {letter}
                </span>
                <h2 className="page-title">{title}</h2>
              </div>

              <div
                className="page-divider"
                style={{
                  background: `linear-gradient(90deg, ${accentColor}, transparent)`,
                }}
              />

              {/* Preserved Exact Original Paragraph */}
              <p className="page-body">{body}</p>

              {/* Additional Meaningful 3-Point Mini Section */}
              {miniPoints && miniPoints.length > 0 && (
                <div
                  className="scrapbook-mini-box"
                  style={{ borderColor: `${accentColor}38` }}
                >
                  <span className="mini-box-heading" style={{ color: accentColor }}>
                    Little Things I Notice
                  </span>
                  <ul className="mini-points-list">
                    {miniPoints.map((pt, idx) => (
                      <li key={idx} className="mini-point-item">
                        <Check
                          size={13}
                          strokeWidth={2.2}
                          className="mini-point-icon"
                          style={{ color: accentColor }}
                        />
                        <span>{pt}</span>
                      </li>
                    ))}
                  </ul>
                </div>
              )}
            </div>
          </div>
        )}

        {/* Subtle Scrapbook Footer */}
        <div className="scrapbook-page-footer">
          <span>Akshi&apos;s Little Scrapbook</span>
          <span>{`Page ${pageNumber} of ${totalPages}`}</span>
        </div>
      </div>
    </div>
  );
});

export default BookPage;
