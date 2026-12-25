export interface ApparatusDockInput {
  /** Current viewport width in CSS pixels */
  viewportWidth: number;
  /** Bottom edge of the sticky site header in CSS pixels (typically 56-68) */
  headerBottomPx: number;
  /** Top edge of the apparatus sentinel element in viewport coordinates */
  sentinelTopPx: number;
  /** Bottom edge of the data-entry boundary section (#data-table or #readings), or null if absent */
  dataSectionBottomPx: number | null;
  /** Compact docked height of the diagram frame in CSS pixels (used for release threshold) */
  dockedHeightPx: number;
}

/** Mobile breakpoint matching Tailwind's `md` (768px): sticky docking applies strictly on phones (< 768px). */
export const APPARATUS_STICKY_MAX_WIDTH = 767;

/**
 * Pure decision function determining whether the apparatus diagram should be
 * fixed/docked beneath the header on phone viewports.
 *
 * - Never docks on tablet/desktop (>= 768px).
 * - Docks once the diagram's natural position reaches the bottom of the sticky header.
 * - Stays docked while scrolling through controls and data entry (#data-table / #readings).
 * - Cleanly un-docks once the student scrolls past the data table into Graph / Calculation / Result / Viva.
 */
export function shouldDockApparatus(input: ApparatusDockInput): boolean {
  const {
    viewportWidth,
    headerBottomPx,
    sentinelTopPx,
    dataSectionBottomPx,
    dockedHeightPx,
  } = input;

  if (viewportWidth > APPARATUS_STICKY_MAX_WIDTH) {
    return false;
  }

  // Has not yet scrolled down to the apparatus diagram
  if (sentinelTopPx > headerBottomPx) {
    return false;
  }

  // If a data-entry section exists below, release once it has fully scrolled above the docked diagram
  if (dataSectionBottomPx !== null) {
    const releaseLinePx = headerBottomPx + Math.max(120, dockedHeightPx) + 32;
    if (dataSectionBottomPx <= releaseLinePx) {
      return false;
    }
  }

  return true;
}
