import { memo } from 'react';

const PASTELS = {
  rose: '#FAD2DC',
  roseDeep: '#E85D75',
  sky: '#D3E6FA',
  skyDeep: '#548CCB',
  sage: '#D4EFE0',
  sageDeep: '#4C9B76',
  gold: '#FCE9C2',
  goldDeep: '#D69A32',
  lavender: '#E6DAF7',
  lavenderDeep: '#9670BD',
  peach: '#FFE0CC',
  cream: '#FFF9EE',
};

/**
 * Cute letter-specific SVG sticker illustrations with die-cut sticker styling.
 */
export const LetterSticker = memo(function LetterSticker({ letter, accentColor }) {
  const renderArt = () => {
    switch (letter) {
      case 'A': // Small heart and helping hands
        return (
          <>
            <path d="M16 42 C18 34, 24 33, 28 36 L32 38" stroke="#E0A882" strokeWidth="4" strokeLinecap="round" fill="none" />
            <path d="M48 42 C46 34, 40 33, 36 36 L32 38" stroke="#E0A882" strokeWidth="4" strokeLinecap="round" fill="none" />
            <path d="M32 30 C32 30, 21 23, 21 16 C21 12.5, 24 10, 27.5 10 C30 10, 32 12, 32 12 C32 12, 34 10, 36.5 10 C40 10, 43 12.5, 43 16 C43 23, 32 30, 32 30Z" fill={PASTELS.roseDeep} />
          </>
        );
      case 'B': // Flowers and a cute heart
        return (
          <>
            <circle cx="20" cy="22" r="5" fill={PASTELS.rose} />
            <circle cx="20" cy="22" r="2.2" fill={PASTELS.goldDeep} />
            <circle cx="44" cy="20" r="4.5" fill={PASTELS.sky} />
            <circle cx="44" cy="20" r="2" fill={PASTELS.goldDeep} />
            <path d="M32 45 C32 45, 20 36, 20 28 C20 24, 23.5 21, 27 21 C29.8 21, 32 23.2, 32 23.2 C32 23.2, 34.2 21, 37 21 C40.5 21, 44 24, 44 28 C44 36, 32 45, 32 45Z" fill={PASTELS.roseDeep} />
          </>
        );
      case 'C': // Cute teddy / baby character
        return (
          <>
            <circle cx="21" cy="18" r="5.5" fill="#D8A77A" />
            <circle cx="43" cy="18" r="5.5" fill="#D8A77A" />
            <circle cx="21" cy="18" r="2.8" fill={PASTELS.rose} />
            <circle cx="43" cy="18" r="2.8" fill={PASTELS.rose} />
            <circle cx="32" cy="30" r="13" fill="#E6BC92" />
            <ellipse cx="32" cy="34" rx="5.5" ry="4" fill={PASTELS.cream} />
            <circle cx="27" cy="27" r="1.8" fill="#2A2A2A" />
            <circle cx="37" cy="27" r="1.8" fill="#2A2A2A" />
            <circle cx="32" cy="32.5" r="1.8" fill={PASTELS.roseDeep} />
            <circle cx="23.5" cy="31.5" r="2.2" fill={PASTELS.rose} opacity="0.7" />
            <circle cx="40.5" cy="31.5" r="2.2" fill={PASTELS.rose} opacity="0.7" />
          </>
        );
      case 'D': // Moon, pillow and sleeping character
        return (
          <>
            <path d="M42 13 C36 13, 32 18, 32 23 C32 28, 36 33, 42 33 C37 35, 30 32, 29 24 C28 16, 35 11, 42 13Z" fill={PASTELS.goldDeep} />
            <rect x="16" y="34" width="32" height="12" rx="6" fill={PASTELS.rose} stroke={PASTELS.roseDeep} strokeWidth="1.5" />
            <circle cx="26" cy="33" r="6.5" fill="#FFE6D5" />
            <path d="M23.5 33.5 Q25 35 26.5 33.5" stroke="#333" strokeWidth="1.2" fill="none" strokeLinecap="round" />
            <text x="41" y="26" fontSize="8" fill={PASTELS.lavenderDeep} fontWeight="bold">zZ</text>
          </>
        );
      case 'E': // Tiny gifts and sparkles
        return (
          <>
            <rect x="17" y="25" width="18" height="16" rx="2.5" fill={PASTELS.rose} stroke={PASTELS.roseDeep} strokeWidth="1.5" />
            <rect x="24.5" y="25" width="3" height="16" fill={PASTELS.roseDeep} />
            <rect x="17" y="31.5" width="18" height="3" fill={PASTELS.roseDeep} />
            <rect x="33" y="31" width="13" height="11" rx="2" fill={PASTELS.gold} stroke={PASTELS.goldDeep} strokeWidth="1.5" />
            <rect x="38.5" y="31" width="2" height="11" fill={PASTELS.goldDeep} />
            <path d="M24 14 L25.5 18 L29.5 19.5 L25.5 21 L24 25 L22.5 21 L18.5 19.5 L22.5 18 Z" fill={PASTELS.goldDeep} />
          </>
        );
      case 'F': // Friendship bracelet
      case 'R':
        return (
          <>
            <circle cx="32" cy="32" r="14" fill="none" stroke={PASTELS.skyDeep} strokeWidth="4" strokeDasharray="5 3" />
            <circle cx="32" cy="18" r="3.5" fill={PASTELS.roseDeep} />
            <circle cx="46" cy="32" r="3.5" fill={PASTELS.goldDeep} />
            <circle cx="32" cy="46" r="3.5" fill={PASTELS.sageDeep} />
            <circle cx="18" cy="32" r="3.5" fill={PASTELS.lavenderDeep} />
          </>
        );
      case 'G': // Smiling flower
        return (
          <>
            {[0, 60, 120, 180, 240, 300].map((deg) => (
              <ellipse
                key={deg}
                cx="32"
                cy="18"
                rx="5.5"
                ry="9"
                fill={PASTELS.sky}
                transform={`rotate(${deg} 32 32)`}
              />
            ))}
            <circle cx="32" cy="32" r="8.5" fill={PASTELS.gold} stroke={PASTELS.goldDeep} strokeWidth="1.5" />
            <circle cx="29" cy="30.5" r="1.3" fill="#2A2A2A" />
            <circle cx="35" cy="30.5" r="1.3" fill="#2A2A2A" />
            <path d="M29 34 Q32 37 35 34" stroke="#2A2A2A" strokeWidth="1.3" fill="none" strokeLinecap="round" />
          </>
        );
      case 'H': // Happy sunshine
      case 'W':
        return (
          <>
            {[0, 45, 90, 135, 180, 225, 270, 315].map((deg) => (
              <line
                key={deg}
                x1="32"
                y1="12"
                x2="32"
                y2="17"
                stroke={PASTELS.goldDeep}
                strokeWidth="2.6"
                strokeLinecap="round"
                transform={`rotate(${deg} 32 32)`}
              />
            ))}
            <circle cx="32" cy="32" r="11" fill={PASTELS.gold} stroke={PASTELS.goldDeep} strokeWidth="2" />
            <circle cx="28.5" cy="30.5" r="1.4" fill="#2A2A2A" />
            <circle cx="35.5" cy="30.5" r="1.4" fill="#2A2A2A" />
            <path d="M28.5 34.5 Q32 38 35.5 34.5" stroke="#2A2A2A" strokeWidth="1.4" fill="none" strokeLinecap="round" />
          </>
        );
      case 'I': // Cute little star
      case 'V':
        return (
          <>
            <path
              d="M32 13 L37.2 24.4 L49.6 25.8 L40.4 34.2 L42.9 46.5 L32 40.3 L21.1 46.5 L23.6 34.2 L14.4 25.8 L26.8 24.4 Z"
              fill={letter === 'I' ? PASTELS.sky : PASTELS.lavender}
              stroke={accentColor}
              strokeWidth="2"
              strokeLinejoin="round"
            />
            <circle cx="29" cy="30" r="1.3" fill="#2A2A2A" />
            <circle cx="35" cy="30" r="1.3" fill="#2A2A2A" />
            <path d="M29.5 33.5 Q32 36 34.5 33.5" stroke="#2A2A2A" strokeWidth="1.3" fill="none" strokeLinecap="round" />
          </>
        );
      case 'J': // Small butterfly
        return (
          <>
            <ellipse cx="23" cy="26" rx="9" ry="7" fill={PASTELS.sky} stroke={PASTELS.skyDeep} strokeWidth="1.5" transform="rotate(-20 23 26)" />
            <ellipse cx="41" cy="26" rx="9" ry="7" fill={PASTELS.sky} stroke={PASTELS.skyDeep} strokeWidth="1.5" transform="rotate(20 41 26)" />
            <ellipse cx="25" cy="37" rx="7" ry="5.5" fill={PASTELS.lavender} stroke={PASTELS.lavenderDeep} strokeWidth="1.5" transform="rotate(20 25 37)" />
            <ellipse cx="39" cy="37" rx="7" ry="5.5" fill={PASTELS.lavender} stroke={PASTELS.lavenderDeep} strokeWidth="1.5" transform="rotate(-20 39 37)" />
            <rect x="30.5" y="21" width="3" height="22" rx="1.5" fill="#2C3E50" />
          </>
        );
      case 'K': // Green leaves
        return (
          <>
            <path d="M20 42 C18 26, 28 16, 44 16 C44 32, 34 42, 20 42Z" fill={PASTELS.sage} stroke={PASTELS.sageDeep} strokeWidth="1.8" />
            <path d="M21 41 L41 19" stroke={PASTELS.sageDeep} strokeWidth="1.5" strokeLinecap="round" />
            <path d="M27 45 C27 35, 34 29, 46 31 C45 41, 38 46, 27 45Z" fill={PASTELS.sageDeep} opacity="0.82" />
          </>
        );
      case 'L': // Tiny gifts and flowers
        return (
          <>
            <rect x="20" y="27" width="20" height="17" rx="2.5" fill={PASTELS.sage} stroke={PASTELS.sageDeep} strokeWidth="1.6" />
            <rect x="28.5" y="27" width="3" height="17" fill={PASTELS.sageDeep} />
            <rect x="20" y="34" width="20" height="3" fill={PASTELS.sageDeep} />
            <circle cx="43" cy="21" r="5" fill={PASTELS.rose} />
            <circle cx="43" cy="21" r="2.2" fill={PASTELS.goldDeep} />
          </>
        );
      case 'M': // Supporting hands
        return (
          <>
            <path d="M16 38 C19 30, 26 29, 32 34 C38 29, 45 30, 48 38" stroke={PASTELS.sageDeep} strokeWidth="4" strokeLinecap="round" fill="none" />
            <circle cx="32" cy="22" r="7" fill={PASTELS.gold} stroke={PASTELS.goldDeep} strokeWidth="1.8" />
          </>
        );
      case 'N': // Chat bubbles
        return (
          <>
            <rect x="15" y="17" width="22" height="15" rx="6" fill={PASTELS.sage} stroke={PASTELS.sageDeep} strokeWidth="1.6" />
            <rect x="27" y="29" width="22" height="15" rx="6" fill={PASTELS.cream} stroke={PASTELS.sageDeep} strokeWidth="1.6" />
            <circle cx="22" cy="24.5" r="1.4" fill={PASTELS.sageDeep} />
            <circle cx="26" cy="24.5" r="1.4" fill={PASTELS.sageDeep} />
            <circle cx="30" cy="24.5" r="1.4" fill={PASTELS.sageDeep} />
          </>
        );
      case 'O': // Two connected hearts
      case 'S':
        return (
          <>
            <path d="M25 38 C25 38, 16 31, 16 25 C16 22, 18.5 20, 21 20 C23 20, 25 21.8, 25 21.8 C25 21.8, 27 20, 29 20 C31.5 20, 34 22, 34 25 C34 31, 25 38, 25 38Z" fill={PASTELS.roseDeep} />
            <path d="M39 42 C39 42, 30 35, 30 29 C30 26, 32.5 24, 35 24 C37 24, 39 25.8, 39 25.8 C39 25.8, 41 24, 43 24 C45.5 24, 48 26, 48 29 C48 35, 39 42, 39 42Z" fill={accentColor} opacity="0.88" />
          </>
        );
      case 'P': // Gift box
      case 'X':
        return (
          <>
            <rect x="19" y="24" width="26" height="21" rx="3" fill={letter === 'P' ? PASTELS.gold : PASTELS.lavender} stroke={accentColor} strokeWidth="1.8" />
            <rect x="30" y="24" width="4" height="21" fill={accentColor} />
            <rect x="19" y="32" width="26" height="4" fill={accentColor} />
            <ellipse cx="27" cy="20" rx="5" ry="3.5" fill="none" stroke={accentColor} strokeWidth="2" />
            <ellipse cx="37" cy="20" rx="5" ry="3.5" fill="none" stroke={accentColor} strokeWidth="2" />
          </>
        );
      case 'Q': // TV screen and series-related doodles
        return (
          <>
            <rect x="16" y="21" width="32" height="22" rx="4" fill="#2A3A3A" stroke={PASTELS.goldDeep} strokeWidth="2" />
            <rect x="20" y="25" width="24" height="14" rx="2" fill={PASTELS.sky} />
            <polygon points="29,28.5 37,32 29,35.5" fill={PASTELS.goldDeep} />
            <line x1="26" y1="15" x2="31" y2="21" stroke={PASTELS.goldDeep} strokeWidth="1.8" strokeLinecap="round" />
            <line x1="38" y1="15" x2="33" y2="21" stroke={PASTELS.goldDeep} strokeWidth="1.8" strokeLinecap="round" />
          </>
        );
      case 'T': // Tiny stars and smiley stickers
        return (
          <>
            <circle cx="29" cy="33" r="11" fill={PASTELS.gold} stroke={PASTELS.goldDeep} strokeWidth="1.8" />
            <circle cx="25.5" cy="31" r="1.4" fill="#2A2A2A" />
            <circle cx="32.5" cy="31" r="1.4" fill="#2A2A2A" />
            <path d="M25.5 35.5 Q29 39 32.5 35.5" stroke="#2A2A2A" strokeWidth="1.4" fill="none" strokeLinecap="round" />
            <path d="M44 16 L45.5 19.5 L49 21 L45.5 22.5 L44 26 L42.5 22.5 L39 21 L42.5 19.5 Z" fill={PASTELS.roseDeep} />
          </>
        );
      case 'U': // Two friends together
        return (
          <>
            <circle cx="24" cy="23" r="5.5" fill={PASTELS.lavender} stroke={PASTELS.lavenderDeep} strokeWidth="1.6" />
            <path d="M16 42 C16 34, 32 34, 32 42" fill={PASTELS.lavender} stroke={PASTELS.lavenderDeep} strokeWidth="1.6" />
            <circle cx="40" cy="23" r="5.5" fill={PASTELS.rose} stroke={PASTELS.roseDeep} strokeWidth="1.6" />
            <path d="M32 42 C32 34, 48 34, 48 42" fill={PASTELS.rose} stroke={PASTELS.roseDeep} strokeWidth="1.6" />
          </>
        );
      case 'Y': // Smiling cloud
        return (
          <>
            <path d="M20 39 H44 C48 39, 50 35, 48 31.5 C46.5 29, 43.5 29, 42.5 29 C41.5 23.5, 36.5 20, 31 21 C26.5 21.8, 23 25.5, 22.5 30 C18.5 30, 16 33, 16.5 36 C17 38, 18.5 39, 20 39Z" fill={PASTELS.sky} stroke={PASTELS.lavenderDeep} strokeWidth="1.8" />
            <circle cx="28" cy="31.5" r="1.2" fill="#2A2A2A" />
            <circle cx="36" cy="31.5" r="1.2" fill="#2A2A2A" />
            <path d="M29.5 34.5 Q32 36.5 34.5 34.5" stroke="#2A2A2A" strokeWidth="1.3" fill="none" strokeLinecap="round" />
          </>
        );
      case 'Z': // Heart with a ribbon
        return (
          <>
            <path d="M32 45 C32 45, 17 35, 17 25 C17 20.5, 20.5 17, 25 17 C28.2 17, 31 19, 32 21 C33 19, 35.8 17, 39 17 C43.5 17, 47 20.5, 47 25 C47 35, 32 45, 32 45Z" fill={PASTELS.lavender} stroke={PASTELS.lavenderDeep} strokeWidth="1.8" />
            <path d="M18 30 Q32 25 46 30" stroke={PASTELS.goldDeep} strokeWidth="3" fill="none" />
            <circle cx="32" cy="27.5" r="3" fill={PASTELS.goldDeep} />
          </>
        );
      default:
        return null;
    }
  };

  return (
    <div className="scrapbook-sticker" aria-hidden="true">
      <svg width="64" height="64" viewBox="0 0 64 64" fill="none">
        <circle cx="32" cy="32" r="29" fill="#FFFFFF" />
        <circle cx="32" cy="32" r="27" fill="#FFFDF8" stroke={accentColor} strokeWidth="1.2" strokeDasharray="3 3" opacity="0.55" />
        {renderArt()}
      </svg>
    </div>
  );
});

/**
 * Beautiful Birthday Cake SVG illustration for the Final Birthday Page.
 */
export const BirthdayCakeSticker = memo(function BirthdayCakeSticker() {
  return (
    <div className="final-cake-sticker" aria-hidden="true">
      <svg width="88" height="88" viewBox="0 0 88 88" fill="none">
        <circle cx="44" cy="44" r="41" fill="#FFFDF8" stroke="#D6B98C" strokeWidth="1.5" strokeDasharray="4 3" />
        {/* Candle flames */}
        <path d="M34 22 C34 19, 36 17, 36 17 C36 17, 38 19, 38 22 C38 23.5, 34 23.5, 34 22Z" fill="#D69A32" />
        <path d="M42 20 C42 17, 44 15, 44 15 C44 15, 46 17, 46 20 C46 21.5, 42 21.5, 42 20Z" fill="#E85D75" />
        <path d="M50 22 C50 19, 52 17, 52 17 C52 17, 54 19, 54 22 C54 23.5, 50 23.5, 50 22Z" fill="#D69A32" />
        {/* Candles */}
        <rect x="35" y="24" width="2.5" height="9" rx="1" fill="#548CCB" />
        <rect x="42.75" y="22" width="2.5" height="11" rx="1" fill="#E85D75" />
        <rect x="50.5" y="24" width="2.5" height="9" rx="1" fill="#4C9B76" />
        {/* Top cake tier */}
        <rect x="27" y="33" width="34" height="15" rx="4" fill="#FAD2DC" stroke="#E85D75" strokeWidth="1.5" />
        <path d="M27 38 Q33 42 39 38 Q44 42 49 38 Q55 42 61 38" stroke="#FFFFFF" strokeWidth="2.5" fill="none" strokeLinecap="round" />
        {/* Bottom cake tier */}
        <rect x="20" y="48" width="48" height="18" rx="5" fill="#FCE9C2" stroke="#D6B98C" strokeWidth="1.6" />
        <path d="M20 54 Q28 58 36 54 Q44 58 52 54 Q60 58 68 54" stroke="#D69A32" strokeWidth="2" fill="none" strokeLinecap="round" />
        {/* Cake plate */}
        <rect x="15" y="66" width="58" height="4" rx="2" fill="#D6B98C" />
      </svg>
    </div>
  );
});
