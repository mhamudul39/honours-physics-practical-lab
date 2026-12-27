import {
  AppRoute,
  SITE_TITLE,
  getExperimentById,
} from '../data/experimentsRegistry';

export const CANONICAL_ORIGIN = 'https://lab.physicslabbd.workers.dev';

export const OG_IMAGE_URL = `${CANONICAL_ORIGIN}/og-image.png`;
export const OG_IMAGE_WIDTH = '1200';
export const OG_IMAGE_HEIGHT = '630';
export const OG_IMAGE_ALT =
  'Physics Lab BD — Honours Physics Practical Lab';

export const HOME_SEO_TITLE = `${SITE_TITLE} | Physics Lab BD`;

export const HOME_SEO_DESCRIPTION =
  'Honours Physics Practical Lab by Physics Lab BD — interactive university physics practical simulations with apparatus guides, readings tables, zoomed graphs, step-by-step calculations, viva questions, and downloadable PDF lab reports.';

export const HOME_SEO_KEYWORDS =
  "Honours Physics Practical Lab, Physics Lab BD, Physics Practical Bangladesh, National University Physics Practical, BSc Honours Physics Lab, Measuring Instruments, Slide Calipers, Screw Gauge, Spherometer, AVO Meter, Compound Pendulum, Kater's Pendulum, Flywheel, Young's Modulus by Bending of a Beam, Searle's Apparatus, Surface Tension of Water by Capillary Rise, Surface Tension of Mercury by Quincke's Method, Viscosity of Water by Capillary Tube (Poiseuille's Method), Thermal Conductivity of Copper by Searle's Method, Lee's Method, Platinum Resistance Thermometer, Callendar and Griffiths Bridge, Thermo-emf of a Thermocouple, Thermocouple Calibration, Neutral Temperature, Inversion Temperature, Copper-Constantan Thermocouple, Seebeck Coefficient, Coefficient of Linear Expansion, Pullinger Steam Jacket Apparatus, Specific Heat of a Solid by Method of Mixtures, Regnault Calorimeter, Water Equivalent, Verification of Ohm's Law, Ohm's Law Practical, Rheostat Ammeter Voltmeter Circuit, Verification of Kirchhoff's Laws, KCL Junction Rule, KVL Loop Rule, Two-Loop DC Circuit, Meter Bridge, Specific Resistance of a Wire by Meter Bridge, Wire Resistivity Copper Nichrome Constantan, Resistance by Post Office Box, Post Office Box Wheatstone Bridge, Millikan Oil Drop Experiment, Elementary Charge e, Stokes Law Charge Quantization, Basic Electronics Instrumentation, Oscilloscope CRO DSO Function Generator Digital Multimeter DC Power Supply, V-I Characteristics of a Silicon Diode, Silicon Diode Forward Reverse Bias Knee Voltage Dynamic Resistance, V-I Characteristics of a Zener Diode, Zener Breakdown Voltage 5.1V Voltage Regulator Dynamic Resistance, Half-Wave Rectifier, Single Diode Rectifier Ripple Factor Efficiency Capacitor Filter, Full-Wave Rectifier, Centre-Tapped Bridge Rectifier 100Hz Ripple Efficiency Capacitor Filter, Transistor Characteristics CE Configuration, NPN BJT Input Output Characteristics Current Gain Beta, Transistor Amplifier, CE Amplifier Voltage Gain Frequency Response Bandwidth -3dB Cutoff, Spectrometer Setup and Adjustment, Optical Spectrometer Collimator Telescope Prism Table Vernier Scale, Refractive Index of a Prism, Prism Angle Reflection Method Minimum Deviation Snell Law, Dispersive Power of a Prism, Cauchy Dispersion Red Yellow Violet Spectral Lines Omega, Wavelength by Biprism, Fresnel Biprism Fringe Width Displacement Method, Newton's Rings Radius of Curvature, Newton's Rings Sodium Wavelength, Plano-Convex Lens Travelling Microscope, Polarimeter Specific Rotation, Laurent Half-Shade Polarimeter Sucrose Biot Law, Spring Constant and Effective Mass, Helical Spring Oscillation Period T Squared Graph, Sonometer, Melde's Experiment, Electrically Maintained Tuning Fork Transverse Longitudinal Standing Wave Loops, Standing Waves and Harmonics, Stretched String Harmonics Fundamental Frequency Linear Mass Density, Lissajous Figures, Oscilloscope XY Mode Frequency Ratio Phase Difference Tangencies, Doppler Effect with Ultrasonic Waves, Ultrasonic Doppler Shift Speed of Sound in Air 40 kHz Transmitter Receiver Frequency Counter, Young's Double Slit, Double Slit Interference Fringe Width Wavelength Monochromatic Light Optical Bench, Resolving Power of Grating, Plane Diffraction Grating Rayleigh Criterion Sodium Yellow Doublet Spectrometer Grating Constant, Single Slit Diffraction, Fraunhofer Diffraction Dark Minima Wavelength Optical Bench, Michelson Interferometer, Circular Haidinger Fringes Movable Mirror Micrometer Wavelength, Transistor CE Characteristics and Hybrid Parameters, Small Signal h-Parameters h_fe h_ie h_oe NPN Common Emitter Curves, interactive physics simulation, PDF lab report, viva questions";

export interface RouteSeoMeta {
  title: string;
  description: string;
  canonicalUrl: string;
  ogType: 'website' | 'article';
  ogImage: string;
  ogImageAlt: string;
  robots: string;
}

/**
 * Computes deterministic English SEO metadata (title, description,
 * canonical URL, Open Graph image, robots directive) for any application route.
 */
export function buildRouteSeo(route: AppRoute): RouteSeoMeta {
  if (route === 'home') {
    return {
      title: HOME_SEO_TITLE,
      description: HOME_SEO_DESCRIPTION,
      canonicalUrl: `${CANONICAL_ORIGIN}/`,
      ogType: 'website',
      ogImage: OG_IMAGE_URL,
      ogImageAlt: OG_IMAGE_ALT,
      robots: 'index, follow',
    };
  }

  if (route === 'about') {
    return {
      title: `About | ${SITE_TITLE}`,
      description:
        'Learn about Honours Physics Practical Lab by Physics Lab BD — built for Bangladeshi university physics students to practice instruments, take readings, plot graphs, and download PDF lab reports.',
      canonicalUrl: `${CANONICAL_ORIGIN}/about`,
      ogType: 'website',
      ogImage: OG_IMAGE_URL,
      ogImageAlt: OG_IMAGE_ALT,
      robots: 'index, follow',
    };
  }

  if (route === 'contact') {
    return {
      title: `Contact & Feedback | ${SITE_TITLE}`,
      description:
        'Report a mistake or send suggestions to Physics Lab BD. Let us know if you find any error in calculations, graphs, apparatus guides, or want to request a new experiment.',
      canonicalUrl: `${CANONICAL_ORIGIN}/contact`,
      ogType: 'website',
      ogImage: OG_IMAGE_URL,
      ogImageAlt: OG_IMAGE_ALT,
      robots: 'index, follow',
    };
  }

  if (route === 'not-found') {
    return {
      title: `Page Not Found (404) | ${SITE_TITLE}`,
      description: `The page you requested was not found. Return to ${SITE_TITLE} home to browse all honours physics practical experiments.`,
      canonicalUrl: `${CANONICAL_ORIGIN}/`,
      ogType: 'website',
      ogImage: OG_IMAGE_URL,
      ogImageAlt: OG_IMAGE_ALT,
      robots: 'noindex, follow',
    };
  }

  const entry = getExperimentById(route);
  if (!entry) {
    return {
      title: `Page Not Found (404) | ${SITE_TITLE}`,
      description: `The page you requested was not found. Return to ${SITE_TITLE} home.`,
      canonicalUrl: `${CANONICAL_ORIGIN}/`,
      ogType: 'website',
      ogImage: OG_IMAGE_URL,
      ogImageAlt: OG_IMAGE_ALT,
      robots: 'noindex, follow',
    };
  }

  return {
    title: `${entry.englishName} | ${SITE_TITLE}`,
    description: `${entry.englishName} — ${entry.descriptionEn} Interactive simulation, apparatus guide, readings table, graph, step-by-step calculation, viva questions, and downloadable PDF lab report for Honours Physics Practical.`,
    canonicalUrl: `${CANONICAL_ORIGIN}/${entry.id}`,
    ogType: 'website',
    ogImage: OG_IMAGE_URL,
    ogImageAlt: `${entry.englishName} | Physics Lab BD`,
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
 * Applies document title, meta description, canonical URL, Open Graph (with 1200x630 image),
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
    upsertMetaTag('property', 'og:image', seo.ogImage);
    upsertMetaTag('property', 'og:image:width', OG_IMAGE_WIDTH);
    upsertMetaTag('property', 'og:image:height', OG_IMAGE_HEIGHT);
    upsertMetaTag('property', 'og:image:alt', seo.ogImageAlt);
    upsertMetaTag('name', 'twitter:card', 'summary_large_image');
    upsertMetaTag('name', 'twitter:title', seo.title);
    upsertMetaTag('name', 'twitter:description', seo.description);
    upsertMetaTag('name', 'twitter:image', seo.ogImage);
    upsertCanonicalLink(seo.canonicalUrl);
  }
  return seo;
}
