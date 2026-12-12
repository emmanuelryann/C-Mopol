import { useEffect } from 'react';

let activeLockCount = 0;
let savedScrollY = 0;
let prevStyles = null;

/**
 * Locks background page scrolling across desktop, Android, and iOS Safari
 * whenever `isLocked` is true. Supports nested overlays via reference counting.
 */
export function useBodyScrollLock(isLocked) {
  useEffect(() => {
    if (!isLocked || typeof document === 'undefined' || typeof window === 'undefined') {
      return undefined;
    }

    const htmlEl = document.documentElement;
    const bodyEl = document.body;

    if (activeLockCount === 0) {
      savedScrollY = window.scrollY || window.pageYOffset || 0;
      prevStyles = {
        htmlOverflow: htmlEl.style.overflow,
        htmlOverscroll: htmlEl.style.overscrollBehavior,
        bodyOverflow: bodyEl.style.overflow,
        bodyOverscroll: bodyEl.style.overscrollBehavior,
        bodyPosition: bodyEl.style.position,
        bodyTop: bodyEl.style.top,
        bodyLeft: bodyEl.style.left,
        bodyRight: bodyEl.style.right,
        bodyWidth: bodyEl.style.width,
      };

      htmlEl.style.overflow = 'hidden';
      htmlEl.style.overscrollBehavior = 'none';
      bodyEl.style.overflow = 'hidden';
      bodyEl.style.overscrollBehavior = 'none';
      bodyEl.style.position = 'fixed';
      bodyEl.style.top = `-${savedScrollY}px`;
      bodyEl.style.left = '0';
      bodyEl.style.right = '0';
      bodyEl.style.width = '100%';
    }

    activeLockCount += 1;

    return () => {
      activeLockCount = Math.max(0, activeLockCount - 1);
      if (activeLockCount === 0 && prevStyles) {
        htmlEl.style.overflow = prevStyles.htmlOverflow;
        htmlEl.style.overscrollBehavior = prevStyles.htmlOverscroll;
        bodyEl.style.overflow = prevStyles.bodyOverflow;
        bodyEl.style.overscrollBehavior = prevStyles.bodyOverscroll;
        bodyEl.style.position = prevStyles.bodyPosition;
        bodyEl.style.top = prevStyles.bodyTop;
        bodyEl.style.left = prevStyles.bodyLeft;
        bodyEl.style.right = prevStyles.bodyRight;
        bodyEl.style.width = prevStyles.bodyWidth;

        window.scrollTo(0, savedScrollY);
        prevStyles = null;
      }
    };
  }, [isLocked]);
}

export default useBodyScrollLock;
