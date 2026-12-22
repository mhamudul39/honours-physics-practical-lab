import { AppRoute, getExperimentSlugs } from '../data/experimentsRegistry';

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

function normalizeSlug(raw: string): string {
  let decoded = raw;
  try {
    decoded = decodeURIComponent(raw);
  } catch {
    decoded = raw;
  }
  return decoded
    .split('?')[0]
    .replace(/^\/+/, '')
    .replace(/\/+$/, '')
    .trim();
}

/**
 * Resolves a real URL pathname (e.g. "/", "/flywheel", "/unknown") into
 * 'home', a ready experiment slug, or 'not-found'.
 */
export function resolveRouteFromPathname(pathname: string): AppRoute {
  const cleaned = normalizeSlug(pathname);
  if (!cleaned || cleaned === 'index.html') {
    return 'home';
  }

  const validSlugs = getExperimentSlugs();
  if (validSlugs.includes(cleaned)) {
    return cleaned;
  }

  return 'not-found';
}

/**
 * Checks if a legacy hash route (e.g. "#/flywheel", "#/", "#/home", or "#flywheel")
 * is present and returns the canonical real URL path to redirect/replace to.
 * Returns null for in-page section anchors (#apparatus, #viva, #course-...) or empty hash.
 */
export function resolveLegacyHashRedirect(hash: string): string | null {
  if (!hash || hash === '#') {
    return null;
  }

  // Standard legacy hash routes: #/, #/flywheel, #/home, #/anything
  if (hash.startsWith('#/')) {
    const cleaned = normalizeSlug(hash.slice(2));
    if (!cleaned || cleaned === 'home') {
      return '/';
    }
    return `/${cleaned}`;
  }

  // Bare hash like #flywheel (only redirect if it matches a known ready slug,
  // never touch in-page section anchors like #apparatus or #course-*)
  const bare = normalizeSlug(hash.replace(/^#/, ''));
  if (!bare || IN_PAGE_SECTION_ANCHORS.has(bare) || bare.startsWith('course-')) {
    return null;
  }

  if (getExperimentSlugs().includes(bare)) {
    return `/${bare}`;
  }

  return null;
}

/**
 * Resolves the active route from window.location.pathname and window.location.hash,
 * returning an optional `redirectTo` real path when a legacy hash URL was visited.
 */
export function resolveLocationRoute(
  pathname: string,
  hash: string
): { route: AppRoute; redirectTo: string | null } {
  const legacyTarget = resolveLegacyHashRedirect(hash);
  if (legacyTarget !== null) {
    return {
      route: resolveRouteFromPathname(legacyTarget),
      redirectTo: legacyTarget,
    };
  }

  return {
    route: resolveRouteFromPathname(pathname),
    redirectTo: null,
  };
}

/**
 * Legacy helper: resolves a window.location.hash string to 'home', a ready experiment slug,
 * 'not-found' for unknown #/ paths, or null for in-page section anchors.
 */
export function resolveRouteFromHash(hash: string): AppRoute | null {
  if (!hash || hash === '#' || hash === '#/') {
    return 'home';
  }
  const cleaned = normalizeSlug(hash.replace(/^#\/?/, ''));
  if (!cleaned || cleaned === 'home') {
    return 'home';
  }
  if (IN_PAGE_SECTION_ANCHORS.has(cleaned) || cleaned.startsWith('course-')) {
    return null;
  }
  if (getExperimentSlugs().includes(cleaned)) {
    return cleaned;
  }
  return 'not-found';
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
 * Builds a clean absolute shareable real-path URL for a specific experiment slug
 * (e.g. "https://honours-physics-practical-lab.physicslabbd.workers.dev/flywheel").
 */
export function buildExperimentShareUrl(
  origin: string,
  experimentId: string
): string {
  const cleanOrigin = normalizeShareOrigin(origin);
  const cleanSlug = normalizeSlug(experimentId);
  return cleanSlug ? `${cleanOrigin}/${cleanSlug}` : `${cleanOrigin}/`;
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
