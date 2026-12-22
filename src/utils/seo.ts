import {
  AppRoute,
  SITE_TITLE,
  getExperimentById,
} from '../data/experimentsRegistry';

export const CANONICAL_ORIGIN =
  'https://honours-physics-practical-lab.physicslabbd.workers.dev';

export const HOME_SEO_TITLE = `Honours Physics Practical Lab | ${SITE_TITLE}`;

export const HOME_SEO_DESCRIPTION =
  'অনার্স ফিজিক্স প্র্যাকটিক্যাল ল্যাব (Bangladesh) — interactive honours physics practical simulations with real-lab apparatus, readings table, graphs, step-by-step calculation, viva questions, and printable lab reports. যন্ত্র পরিচিতি, রিডিং, গ্রাফ, হিসাব, ভাইভা ও ল্যাব রিপোর্টসহ অনার্স পদার্থবিজ্ঞান প্র্যাকটিক্যাল অনুশীলন।';

export const HOME_SEO_KEYWORDS =
  'Honours Physics Practical Lab, অনার্স ফিজিক্স প্র্যাকটিক্যাল ল্যাব, Physics Practical Bangladesh, National University Physics Practical, BSc Honours Physics Lab, Measuring Instruments, Slide Calipers, Screw Gauge, Spherometer, AVO Meter, Compound Pendulum, Kater\'s Pendulum, Flywheel, Searle\'s Apparatus, Lee\'s Method, Meter Bridge, Sonometer, interactive physics simulation Bangla, lab report, viva questions';

export interface RouteSeoMeta {
  title: string;
  description: string;
  canonicalUrl: string;
  ogType: 'website' | 'article';
  robots: string;
}

/**
 * Computes deterministic SEO metadata (title, Bangla+English description,
 * canonical URL, robots directive) for any application route.
 */
export function buildRouteSeo(route: AppRoute): RouteSeoMeta {
  if (route === 'home') {
    return {
      title: HOME_SEO_TITLE,
      description: HOME_SEO_DESCRIPTION,
      canonicalUrl: `${CANONICAL_ORIGIN}/`,
      ogType: 'website',
      robots: 'index, follow',
    };
  }

  if (route === 'not-found') {
    return {
      title: `পৃষ্ঠাটি পাওয়া যায়নি (404) | ${SITE_TITLE}`,
      description: `এই পৃষ্ঠাটি পাওয়া যায়নি। ${SITE_TITLE}-এর হোম পেজে ফিরে গিয়ে সব অনার্স ফিজিক্স প্র্যাকটিক্যাল এক্সপেরিমেন্ট দেখুন।`,
      canonicalUrl: `${CANONICAL_ORIGIN}/`,
      ogType: 'website',
      robots: 'noindex, follow',
    };
  }

  const entry = getExperimentById(route);
  if (!entry) {
    return {
      title: `পৃষ্ঠাটি পাওয়া যায়নি (404) | ${SITE_TITLE}`,
      description: `এই পৃষ্ঠাটি পাওয়া যায়নি। ${SITE_TITLE}-এর হোম পেজে ফিরে যান।`,
      canonicalUrl: `${CANONICAL_ORIGIN}/`,
      ogType: 'website',
      robots: 'noindex, follow',
    };
  }

  return {
    title: `${entry.englishName} | ${SITE_TITLE}`,
    description: `${entry.englishName} (${entry.banglaName}) — ${entry.descriptionBn} Interactive simulation, apparatus guide, readings table, graph, step-by-step calculation, viva questions & printable lab report for Honours Physics Practical in Bangladesh.`,
    canonicalUrl: `${CANONICAL_ORIGIN}/${entry.id}`,
    ogType: 'website',
    robots: 'index, follow',
  };
}

function upsertMetaTag(
  attribute: 'name' | 'property',
  key: string,
  content: string
): void {
  if (typeof document === 'undefined') return;
  let tag = document.head.querySelector<HTMLMetaElement>(
    `meta[${attribute}="${key}"]`
  );
  if (!tag) {
    tag = document.createElement('meta');
    tag.setAttribute(attribute, key);
    document.head.appendChild(tag);
  }
  tag.setAttribute('content', content);
}

function upsertCanonicalLink(href: string): void {
  if (typeof document === 'undefined') return;
  let link = document.head.querySelector<HTMLLinkElement>(
    'link[rel="canonical"]'
  );
  if (!link) {
    link = document.createElement('link');
    link.setAttribute('rel', 'canonical');
    document.head.appendChild(link);
  }
  link.setAttribute('href', href);
}

/**
 * Applies document title, meta description, canonical URL, Open Graph,
 * Twitter Card, and robots meta tags for the active route.
 */
export function applyRouteSeo(route: AppRoute): RouteSeoMeta {
  const seo = buildRouteSeo(route);
  if (typeof document !== 'undefined') {
    document.title = seo.title;
    upsertMetaTag('name', 'description', seo.description);
    upsertMetaTag('name', 'robots', seo.robots);
    upsertMetaTag('property', 'og:title', seo.title);
    upsertMetaTag('property', 'og:description', seo.description);
    upsertMetaTag('property', 'og:type', seo.ogType);
    upsertMetaTag('property', 'og:url', seo.canonicalUrl);
    upsertMetaTag('name', 'twitter:title', seo.title);
    upsertMetaTag('name', 'twitter:description', seo.description);
    upsertCanonicalLink(seo.canonicalUrl);
  }
  return seo;
}
