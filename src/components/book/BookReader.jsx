import { memo, useEffect, useRef, useState } from 'react';
import { ChevronLeft, ChevronRight, X } from 'lucide-react';
import { AZ_BOOK_PAGES } from '../../data/azBook';
import { PHASES } from '../../config/phases';
import { useExperience } from '../../context/ExperienceContext';
import BookPage from './BookPage';
import PageTurn from './PageTurn';

/**
 * Interactive 27-page reading view ("26 LITTLE THINGS ABOUT YOU").
 * Supports Previous/Next controls, keyboard arrows, Escape to close,
 * and mobile touch swipe gestures.
 */
const BookReader = memo(function BookReader() {
  const {
    currentPhase,
    isBookOpen,
    closeBook,
    currentPageIndex,
    nextBookPage,
    prevBookPage,
  } = useExperience();

  const [turnDirection, setTurnDirection] = useState('next');
  const [isBookTilting, setIsBookTilting] = useState(false);
  const touchStartX = useRef(null);
  const isTurningRef = useRef(false);
  const turnTimerRef = useRef(null);

  const isVisible = currentPhase === PHASES.BOOK && isBookOpen;
  const currentPage = AZ_BOOK_PAGES[currentPageIndex];
  const isFirst = currentPageIndex === 0;
  const isLast = currentPageIndex === AZ_BOOK_PAGES.length - 1;

  useEffect(() => {
    return () => {
      if (turnTimerRef.current) clearTimeout(turnTimerRef.current);
    };
  }, []);

  const triggerPageTurn = (dir, action) => {
    if (isTurningRef.current) return;
    isTurningRef.current = true;
    setTurnDirection(dir);
    setIsBookTilting(true);
    action();
    if (turnTimerRef.current) clearTimeout(turnTimerRef.current);
    turnTimerRef.current = setTimeout(() => {
      isTurningRef.current = false;
      setIsBookTilting(false);
    }, 580);
  };

  const handleNext = () => {
    if (isLast) return;
    triggerPageTurn('next', nextBookPage);
  };

  const handlePrev = () => {
    if (isFirst) return;
    triggerPageTurn('prev', prevBookPage);
  };

  useEffect(() => {
    if (!isVisible) return undefined;

    const handleKeyDown = (e) => {
      if (e.key === 'Escape') closeBook();
      if (e.key === 'ArrowRight' && currentPageIndex < AZ_BOOK_PAGES.length - 1) {
        triggerPageTurn('next', nextBookPage);
      }
      if (e.key === 'ArrowLeft' && currentPageIndex > 0) {
        triggerPageTurn('prev', prevBookPage);
      }
    };

    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [isVisible, closeBook, nextBookPage, prevBookPage, currentPageIndex]);

  if (!isVisible || !currentPage) return null;

  const handleTouchStart = (e) => {
    touchStartX.current = e.touches[0].clientX;
  };

  const handleTouchEnd = (e) => {
    if (touchStartX.current === null) return;
    const deltaX = e.changedTouches[0].clientX - touchStartX.current;
    touchStartX.current = null;
    if (Math.abs(deltaX) > 48) {
      if (deltaX < 0) handleNext();
      else handlePrev();
    }
  };

  return (
    <div
      className="book-reader-backdrop"
      role="dialog"
      aria-modal="true"
      aria-label="26 Little Things About You"
    >
      <div
        className={`book-reader-shell ${isBookTilting ? `is-turning-${turnDirection}` : ''}`}
        onTouchStart={handleTouchStart}
        onTouchEnd={handleTouchEnd}
      >
        {/* Top Bar with Close Book Control */}
        <div className="book-reader-topbar">
          <span className="book-reader-label">26 LITTLE THINGS ABOUT YOU</span>
          <button
            type="button"
            className="book-close-btn"
            onClick={closeBook}
            aria-label="Close book"
          >
            <X size={16} strokeWidth={1.6} />
            <span>Close Book</span>
          </button>
        </div>

        {/* Single White Diary Page with Controlled PageTurn */}
        <PageTurn pageKey={currentPage.pageNumber} direction={turnDirection}>
          <BookPage page={currentPage} totalPages={AZ_BOOK_PAGES.length} />
        </PageTurn>

        {/* Previous / Next Controls */}
        <div className="book-reader-controls">
          <button
            type="button"
            className="viewer-nav-btn"
            onClick={handlePrev}
            disabled={isFirst || isBookTilting}
            aria-label="Previous page"
          >
            <ChevronLeft size={17} strokeWidth={1.6} />
            <span>Previous</span>
          </button>

          <span className="book-progress-text">
            {`${currentPage.letter} · ${currentPage.pageNumber} / ${AZ_BOOK_PAGES.length}`}
          </span>

          <button
            type="button"
            className="viewer-nav-btn"
            onClick={handleNext}
            disabled={isLast || isBookTilting}
            aria-label="Next page"
          >
            <span>Next</span>
            <ChevronRight size={17} strokeWidth={1.6} />
          </button>
        </div>
      </div>
    </div>
  );
});

export default BookReader;
