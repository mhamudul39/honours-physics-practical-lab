import React, { useEffect, useRef, useState } from 'react';
import {
  APPARATUS_STICKY_MAX_WIDTH,
  shouldDockApparatus,
} from '../utils/apparatusSticky';

interface ApparatusDiagramFrameProps {
  title: string;
  testIdPrefix: string;
  /** Optional readout/instrument panel rendered below the apparatus diagram on phone (< 768px) only */
  mobilePanel?: React.ReactNode;
  children: React.ReactNode;
}

/**
 * Full-width apparatus diagram frame.
 * - On desktop (>= md): static full content-width frame with zero outer margins.
 * - On phone (< md): edge-to-edge full width at natural position; when the student
 *   scrolls down to controls and data entry, docks cleanly beneath the sticky header
 *   at a compact readable height without remounting the SVG or causing layout jump.
 */
export const ApparatusDiagramFrame: React.FC<ApparatusDiagramFrameProps> = ({
  title,
  testIdPrefix,
  mobilePanel,
  children,
}) => {
  const sentinelRef = useRef<HTMLDivElement>(null);
  const frameRef = useRef<HTMLDivElement>(null);
  const naturalHeightRef = useRef<number>(0);
  const dockedHeightRef = useRef<number>(148);
  const isDockedRef = useRef<boolean>(false);

  const [isDocked, setIsDocked] = useState(false);
  const [headerBottom, setHeaderBottom] = useState(56);
  const [placeholderHeight, setPlaceholderHeight] = useState<number>(0);

  useEffect(() => {
    if (typeof window === 'undefined') return;

    let rafId: number | null = null;

    const measureAndUpdate = () => {
      rafId = null;
      const vw = window.innerWidth;
      const sentinel = sentinelRef.current;
      const frame = frameRef.current;
      if (!sentinel || !frame) return;

      if (vw > APPARATUS_STICKY_MAX_WIDTH) {
        if (isDockedRef.current) {
          isDockedRef.current = false;
          setIsDocked(false);
        }
        return;
      }

      const headerEl = document.querySelector('header');
      const nextHeaderBottom = headerEl
        ? Math.round(headerEl.getBoundingClientRect().bottom)
        : 56;
      setHeaderBottom((prev) => (prev === nextHeaderBottom ? prev : nextHeaderBottom));

      if (!isDockedRef.current) {
        const h = Math.round(frame.getBoundingClientRect().height);
        if (h > 40) {
          naturalHeightRef.current = h;
        }
      } else {
        const dh = Math.round(frame.getBoundingClientRect().height);
        if (dh > 40) {
          dockedHeightRef.current = dh;
        }
      }

      const dataSection =
        document.getElementById('data-table') ?? document.getElementById('readings');
      const dataSectionBottomPx = dataSection
        ? dataSection.getBoundingClientRect().bottom
        : null;

      const nextDocked = shouldDockApparatus({
        viewportWidth: vw,
        headerBottomPx: nextHeaderBottom,
        sentinelTopPx: sentinel.getBoundingClientRect().top,
        dataSectionBottomPx,
        dockedHeightPx: dockedHeightRef.current,
      });

      if (nextDocked !== isDockedRef.current) {
        if (nextDocked && naturalHeightRef.current > 0) {
          setPlaceholderHeight(naturalHeightRef.current);
        }
        isDockedRef.current = nextDocked;
        setIsDocked(nextDocked);
      }
    };

    const scheduleUpdate = () => {
      if (rafId === null) {
        rafId = window.requestAnimationFrame(measureAndUpdate);
      }
    };

    measureAndUpdate();
    window.addEventListener('scroll', scheduleUpdate, { passive: true });
    window.addEventListener('resize', scheduleUpdate, { passive: true });

    let resizeObserver: ResizeObserver | null = null;
    if (typeof ResizeObserver !== 'undefined') {
      resizeObserver = new ResizeObserver(scheduleUpdate);
      const headerEl = document.querySelector('header');
      if (headerEl) resizeObserver.observe(headerEl);
      if (frameRef.current) resizeObserver.observe(frameRef.current);
    }

    return () => {
      if (rafId !== null) window.cancelAnimationFrame(rafId);
      window.removeEventListener('scroll', scheduleUpdate);
      window.removeEventListener('resize', scheduleUpdate);
      resizeObserver?.disconnect();
    };
  }, []);

  return (
    <>
      <div
        ref={sentinelRef}
        style={
          isDocked && placeholderHeight > 0
            ? { minHeight: `${placeholderHeight}px` }
            : undefined
        }
        className="-mx-3 w-[calc(100%+1.5rem)] sm:mx-0 sm:w-full"
      >
        <div
          ref={frameRef}
          data-testid={`${testIdPrefix}-frame`}
          data-sticky-docked={isDocked ? 'true' : 'false'}
          aria-label={title}
          style={isDocked ? { top: `${headerBottom}px` } : undefined}
          className={
            isDocked
              ? 'apparatus-diagram-frame apparatus-diagram-docked fixed inset-x-0 z-20 border-b border-slate-700/90 bg-[#0b1120]/96 backdrop-blur-md shadow-[0_8px_24px_rgba(0,0,0,0.55)] overflow-hidden'
              : 'apparatus-diagram-frame w-full rounded-none sm:rounded-xl border-y border-x-0 sm:border border-slate-800 bg-[#0b1120] p-0 overflow-hidden'
          }
        >
          {children}
        </div>
      </div>
      {mobilePanel && (
        <div
          data-testid={`${testIdPrefix}-mobile-panel`}
          className="md:hidden mt-2"
        >
          {mobilePanel}
        </div>
      )}
    </>
  );
};
