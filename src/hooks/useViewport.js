import { useEffect, useState } from 'react';

function getViewportState() {
  if (typeof window === 'undefined') {
    return {
      width: 1280,
      height: 800,
      isSmallPhone: false,
      isMobile: false,
      isTablet: false,
      isLandscape: false,
    };
  }

  const width = window.innerWidth;
  const height = window.innerHeight;
  return {
    width,
    height,
    isSmallPhone: width < 360,
    isMobile: width < 768,
    isTablet: width >= 768 && width < 1024,
    isLandscape: width > height && height < 520,
  };
}

/**
 * Reactive viewport and orientation hook for responsive 3D camera framing
 * and touch-device adaptation.
 */
export function useViewport() {
  const [viewport, setViewport] = useState(getViewportState);

  useEffect(() => {
    let timeoutId = null;

    const handleResize = () => {
      if (timeoutId) clearTimeout(timeoutId);
      timeoutId = setTimeout(() => {
        setViewport(getViewportState());
      }, 120);
    };

    window.addEventListener('resize', handleResize);
    window.addEventListener('orientationchange', handleResize);
    return () => {
      if (timeoutId) clearTimeout(timeoutId);
      window.removeEventListener('resize', handleResize);
      window.removeEventListener('orientationchange', handleResize);
    };
  }, []);

  return viewport;
}
