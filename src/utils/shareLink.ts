import { getExperimentSlugs } from '../data/experimentsRegistry';

const IN_PAGE_SECTION_ANCHORS = new Set([
  'top',
  'instrument-guide',
  'step-guide',
  'apparatus',
  'readings',
  'data-table',
  'graph',
  'calculation',
  'result',
  'precautions',
  'viva',
]);

/**
 * Resolves a window.location.hash string to 'home' or a registered experiment slug.
 * Returns null for in-page section anchors so scrolling to #section never navigates
 * away from the current experiment.
 */
export function resolveRouteFromHash(hash: string): string | null {
  const cleaned = hash
    .replace(/^#\/?/, '')
    .split('?')[0]
    .replace(/\/+$/, '')
    .trim();

  if (!cleaned || cleaned === 'home') {
    return 'home';
  }
  if (IN_PAGE_SECTION_ANCHORS.has(cleaned) || cleaned.startsWith('sector-')) {
    return null;
  }

  const validSlugs = getExperimentSlugs();
  if (validSlugs.includes(cleaned)) {
    return cleaned;
  }
  return 'home';
}

/**
 * Maps AI Studio's owner-only dev preview origin (`ais-dev-...`) to the
 * shared app origin (`ais-pre-...`) so copied links never point to the
 * private editor preview that always forces owner Google sign-in.
 */
export function normalizeShareOrigin(origin: string): string {
  return origin.replace(/\/+$/, '').replace(/^(https?:\/\/)ais-dev-/, '$1ais-pre-');
}

/**
 * Builds a clean absolute shareable hash URL for a specific experiment slug.
 */
export function buildExperimentShareUrl(
  origin: string,
  pathname: string,
  experimentId: string
): string {
  const cleanOrigin = normalizeShareOrigin(origin);
  const cleanPath = pathname && pathname !== '/' ? pathname.replace(/\/+$/, '') : '';
  return `${cleanOrigin}${cleanPath}/#/${experimentId}`;
}

/**
 * Copies text to the clipboard using navigator.clipboard with a safe
 * textarea/execCommand fallback for sandboxed iframes.
 */
export async function copyTextToClipboard(text: string): Promise<boolean> {
  try {
    if (
      typeof navigator !== 'undefined' &&
      navigator.clipboard &&
      typeof navigator.clipboard.writeText === 'function'
    ) {
      await navigator.clipboard.writeText(text);
      return true;
    }
  } catch {
    // Fall through to legacy textarea copy
  }

  try {
    if (typeof document === 'undefined') return false;
    const textarea = document.createElement('textarea');
    textarea.value = text;
    textarea.setAttribute('readonly', '');
    textarea.style.position = 'fixed';
    textarea.style.opacity = '0';
    textarea.style.left = '-9999px';
    document.body.appendChild(textarea);
    textarea.select();
    textarea.setSelectionRange(0, text.length);
    const ok = document.execCommand('copy');
    document.body.removeChild(textarea);
    return ok;
  } catch {
    return false;
  }
}
