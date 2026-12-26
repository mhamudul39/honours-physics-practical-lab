import { useEffect, useState } from 'react';
import { APPARATUS_STICKY_MAX_WIDTH } from './apparatusSticky';

const PHONE_MEDIA_QUERY = `(max-width: ${APPARATUS_STICKY_MAX_WIDTH}px)`;

function readIsPhone(): boolean {
  if (typeof window === 'undefined') return false;
  if (typeof window.matchMedia === 'function') {
    return window.matchMedia(PHONE_MEDIA_QUERY).matches;
  }
  return window.innerWidth <= APPARATUS_STICKY_MAX_WIDTH;
}

/**
 * Returns true on phone viewports (< 768px) and updates reactively on resize/orientation change.
 * Used to switch side-by-side apparatus SVGs into full-width single-scene view with the readout
 * panel stacked cleanly below on phones, while keeping desktop layout unchanged.
 */
export function useIsPhone(): boolean {
  const [isPhone, setIsPhone] = useState<boolean>(readIsPhone);

  useEffect(() => {
    if (typeof window === 'undefined' || typeof window.matchMedia !== 'function') {
      return;
    }
    const mql = window.matchMedia(PHONE_MEDIA_QUERY);
    const update = () => setIsPhone(mql.matches);
    update();
    if (typeof mql.addEventListener === 'function') {
      mql.addEventListener('change', update);
      return () => mql.removeEventListener('change', update);
    }
    mql.addListener(update);
    return () => mql.removeListener(update);
  }, []);

  return isPhone;
}
