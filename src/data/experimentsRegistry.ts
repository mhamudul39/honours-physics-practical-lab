import React from 'react';
import { HOME_TEXTS } from './experimentsContent';

/**
 * Single site-wide title used across <title>, Home page, headers, and printable reports.
 */
export const SITE_TITLE = HOME_TEXTS.title;

export type SectorId =
  | 'mechanics'
  | 'heat'
  | 'electricity'
  | 'vibration-waves'
  | 'optics'
  | 'electronics'
  | 'modern-nuclear';

export interface SectorDefinition {
  /** Unique sector key used in experiment.sector */
  id: SectorId;
  /** English sector name matching university syllabus */
  englishName: string;
  /** Bangla sector name */
  banglaName: string;
  /** Combined display headline: "<English> · <Bangla>" */
  headline: string;
}

/**
 * Central ordered list of physics practical lab sectors.
 * Home page sections are generated automatically from this list in order.
 */
export const SECTORS: SectorDefinition[] = [
  {
    id: 'mechanics',
    englishName: 'Mechanics Lab',
    banglaName: 'বলবিদ্যা ল্যাব',
    headline: 'Mechanics Lab · বলবিদ্যা ল্যাব',
  },
  {
    id: 'heat',
    englishName: 'Heat Lab',
    banglaName: 'তাপ ল্যাব',
    headline: 'Heat Lab · তাপ ল্যাব',
  },
  {
    id: 'electricity',
    englishName: 'Electricity Lab',
    banglaName: 'তড়িৎ ল্যাব',
    headline: 'Electricity Lab · তড়িৎ ল্যাব',
  },
  {
    id: 'vibration-waves',
    englishName: 'Vibration and Waves Lab',
    banglaName: 'কম্পন ও তরঙ্গ ল্যাব',
    headline: 'Vibration and Waves Lab · কম্পন ও তরঙ্গ ল্যাব',
  },
  {
    id: 'optics',
    englishName: 'Optics Lab',
    banglaName: 'আলোক ল্যাব',
    headline: 'Optics Lab · আলোক ল্যাব',
  },
  {
    id: 'electronics',
    englishName: 'Electronics Lab',
    banglaName: 'ইলেকট্রনিক্স ল্যাব',
    headline: 'Electronics Lab · ইলেকট্রনিক্স ল্যাব',
  },
  {
    id: 'modern-nuclear',
    englishName: 'Modern and Nuclear Lab',
    banglaName: 'আধুনিক ও নিউক্লিয়ার ল্যাব',
    headline: 'Modern and Nuclear Lab · আধুনিক ও নিউক্লিয়ার ল্যাব',
  },
];

export type ExperimentStatus = 'ready' | 'coming-soon';

export interface ExperimentPageProps {
  onBackHome: () => void;
}

export interface ExperimentRegistryEntry {
  /** Unique identifier / URL slug (e.g. "flywheel" -> /#/flywheel) */
  id: string;
  /** Sector ID matching an entry in SECTORS */
  sector: SectorId;
  /** Whether the interactive experiment page is built and ready */
  status: ExperimentStatus;
  /** Canonical hash route (present for ready experiments) */
  route?: string;
  /** Primary English title matching university syllabus */
  englishName: string;
  /** Bangla subtitle displayed underneath the English title */
  banglaName: string;
  /** Canonical English primary page title */
  title: string;
  /** Optional formula shown on the home card when known */
  formula?: string;
  /** Lazy-loaded experiment page component (present for ready experiments) */
  component?: React.LazyExoticComponent<React.FC<ExperimentPageProps>>;
}

function readyEntry(entry: {
  id: string;
  sector: SectorId;
  englishName: string;
  banglaName: string;
  formula?: string;
  component: React.LazyExoticComponent<React.FC<ExperimentPageProps>>;
}): ExperimentRegistryEntry {
  return {
    ...entry,
    status: 'ready',
    route: `/#/${entry.id}`,
    title: entry.englishName,
  };
}

function comingSoonEntry(entry: {
  id: string;
  sector: SectorId;
  englishName: string;
  banglaName: string;
  formula?: string;
}): ExperimentRegistryEntry {
  return {
    ...entry,
    status: 'coming-soon',
    title: entry.englishName,
  };
}

/**
 * SINGLE CENTRAL REGISTRY OF ALL EXPERIMENTS ACROSS ALL 7 SECTORS.
 * Home page sector sections, cards, search filtering, hash routes,
 * copy-link share URLs, and dynamic page titles are ALL generated from this list.
 *
 * To activate a coming-soon experiment in the future:
 * 1. Create its page component under src/pages/<Name>Page.tsx using ExperimentShell.
 * 2. Switch its entry from `comingSoonEntry(...)` to `readyEntry(...)` with `component`.
 */
export const EXPERIMENTS_REGISTRY: ExperimentRegistryEntry[] = [
  // 1. Mechanics Lab · বলবিদ্যা ল্যাব
  readyEntry({
    id: 'measuring-instruments',
    sector: 'mechanics',
    englishName: 'Measuring Instruments: Slide Calipers, Screw Gauge, Spherometer, AVO Meter',
    banglaName: 'যন্ত্র পরিচিতি',
    formula: 'VC = 0.01 cm | LC = 0.01 mm | R = d²/(6h) + h/2',
    component: React.lazy(() =>
      import('../pages/MeasuringInstrumentsPage').then((m) => ({
        default: m.MeasuringInstrumentsPage,
      }))
    ),
  }),
  comingSoonEntry({
    id: 'compound-pendulum',
    sector: 'mechanics',
    englishName: 'Determination of g by Compound Pendulum',
    banglaName: 'যৌগিক দোলক দিয়ে g নির্ণয়',
    formula: 'g = 4π²L / T²',
  }),
  readyEntry({
    id: 'katers-pendulum',
    sector: 'mechanics',
    englishName: "Determination of g by Kater's Pendulum",
    banglaName: 'কেটার দোলক দিয়ে g নির্ণয়',
    formula: 'g = 4π²L / T²',
    component: React.lazy(() =>
      import('../pages/KatersPendulumPage').then((m) => ({
        default: m.KatersPendulumPage,
      }))
    ),
  }),
  readyEntry({
    id: 'flywheel',
    sector: 'mechanics',
    englishName: 'Moment of Inertia of a Flywheel',
    banglaName: 'ফ্লাইহুইলের জড়তার ভ্রামক',
    formula: 'I = mr²(gt²/2h − 1)·n₂/(n₁+n₂)',
    component: React.lazy(() =>
      import('../pages/FlywheelPage').then((m) => ({
        default: m.FlywheelPage,
      }))
    ),
  }),
  comingSoonEntry({
    id: 'youngs-modulus-bending',
    sector: 'mechanics',
    englishName: "Young's Modulus by Bending",
    banglaName: 'বাঁকানো পদ্ধতিতে ইয়ং-এর গুণাঙ্ক',
    formula: 'Y = MgL³ / (4bd³δ)',
  }),
  readyEntry({
    id: 'searles-apparatus',
    sector: 'mechanics',
    englishName: "Elastic Constants by Searle's Apparatus",
    banglaName: 'সার্লের যন্ত্র দিয়ে স্থিতিস্থাপক ধ্রুবক',
    formula: 'Y = MgL / (πr²e)',
    component: React.lazy(() =>
      import('../pages/SearlesApparatusPage').then((m) => ({
        default: m.SearlesApparatusPage,
      }))
    ),
  }),
  comingSoonEntry({
    id: 'surface-tension-water-capillary',
    sector: 'mechanics',
    englishName: 'Surface Tension of Water by Capillary Rise',
    banglaName: 'কৈশিক নল দিয়ে পানির পৃষ্ঠটান',
    formula: 'T = r(h + r/3)ρg / 2',
  }),
  comingSoonEntry({
    id: 'surface-tension-mercury-quincke',
    sector: 'mechanics',
    englishName: "Surface Tension of Mercury by Quincke's Method",
    banglaName: 'কুইঙ্কের পদ্ধতিতে পারদের পৃষ্ঠটান',
  }),
  comingSoonEntry({
    id: 'coefficient-of-viscosity-capillary',
    sector: 'mechanics',
    englishName: 'Coefficient of Viscosity by Capillary Tube',
    banglaName: 'কৈশিক নল দিয়ে তরলের সান্দ্রতা',
    formula: 'η = πPr⁴ / (8Ql)',
  }),

  // 2. Heat Lab · তাপ ল্যাব
  comingSoonEntry({
    id: 'specific-heat-calorimeter',
    sector: 'heat',
    englishName: 'Specific Heat by Calorimeter Method',
    banglaName: 'ক্যালোরিমিটার দিয়ে আপেক্ষিক তাপ',
  }),
  comingSoonEntry({
    id: 'coefficient-of-linear-expansion',
    sector: 'heat',
    englishName: 'Coefficient of Linear Expansion',
    banglaName: 'রৈখিক প্রসারণ গুণাঙ্ক',
    formula: 'α = ΔL / (L₀ΔT)',
  }),
  readyEntry({
    id: 'lees-disc',
    sector: 'heat',
    englishName: "Thermal Conductivity of Bad Conductor by Lee's Method",
    banglaName: 'লি-এর পদ্ধতিতে কুপরিবাহীর তাপ পরিবাহিতা',
    formula: 'K = m·s·(dT/dt)·d / [A(T₁ − T₂)]',
    component: React.lazy(() =>
      import('../pages/LeesDiscPage').then((m) => ({
        default: m.LeesDiscPage,
      }))
    ),
  }),
  comingSoonEntry({
    id: 'thermal-conductivity-copper-searle',
    sector: 'heat',
    englishName: "Thermal Conductivity of Copper by Searle's Apparatus",
    banglaName: 'সার্লের যন্ত্র দিয়ে তামার তাপ পরিবাহিতা',
    formula: 'K = m·s·(θ₄−θ₃)·d / [A·t·(θ₁−θ₂)]',
  }),
  comingSoonEntry({
    id: 'platinum-resistance-thermometer',
    sector: 'heat',
    englishName: 'Temperature Coefficient of Resistance by Platinum Resistance Thermometer',
    banglaName: 'প্লাটিনাম রোধ থার্মোমিটার',
    formula: 'α = (R₂ − R₁) / (R₁t₂ − R₂t₁)',
  }),
  comingSoonEntry({
    id: 'thermo-emf-thermocouple',
    sector: 'heat',
    englishName: 'Thermo-emf of a Thermocouple',
    banglaName: 'থার্মোকাপলের তাপ-তড়িচ্চালক বল',
    formula: 'E = aT + bT²',
  }),
  comingSoonEntry({
    id: 'calibration-thermocouple-neutral-temp',
    sector: 'heat',
    englishName: 'Calibration of Thermocouple and Neutral Temperature',
    banglaName: 'থার্মোকাপল ক্রমাঙ্কন',
  }),

  // 3. Electricity Lab · তড়িৎ ল্যাব
  comingSoonEntry({
    id: 'ohms-law',
    sector: 'electricity',
    englishName: "Verification of Ohm's Law",
    banglaName: 'ওহমের সূত্র যাচাই',
    formula: 'V = IR',
  }),
  comingSoonEntry({
    id: 'kirchhoffs-laws',
    sector: 'electricity',
    englishName: "Kirchhoff's Laws",
    banglaName: 'কিরশফের সূত্র',
    formula: 'ΣI = 0, ΣV = 0',
  }),
  readyEntry({
    id: 'meter-bridge',
    sector: 'electricity',
    englishName: 'Unknown Resistance by Meter Bridge',
    banglaName: 'মিটার ব্রিজ দিয়ে অজানা রোধ',
    formula: 'X = S · l / (100 − l)',
    component: React.lazy(() =>
      import('../pages/MeterBridgePage').then((m) => ({
        default: m.MeterBridgePage,
      }))
    ),
  }),
  comingSoonEntry({
    id: 'specific-resistance-wire',
    sector: 'electricity',
    englishName: 'Specific Resistance of a Wire',
    banglaName: 'তারের আপেক্ষিক রোধ',
    formula: 'ρ = Rπr² / L',
  }),
  comingSoonEntry({
    id: 'post-office-box',
    sector: 'electricity',
    englishName: 'Unknown Resistance by Post Office Box',
    banglaName: 'পোস্ট অফিস বক্স',
    formula: 'X = (Q / P) · R',
  }),
  comingSoonEntry({
    id: 'calibration-of-thermocouple',
    sector: 'electricity',
    englishName: 'Calibration of a Thermocouple',
    banglaName: 'থার্মোকাপল ক্রমাঙ্কন',
  }),
  comingSoonEntry({
    id: 'millikans-oil-drop',
    sector: 'electricity',
    englishName: "Millikan's Experiment: Quantization of Charge",
    banglaName: 'মিলিকান পরীক্ষা',
    formula: 'q = ne',
  }),

  // 4. Vibration and Waves Lab · কম্পন ও তরঙ্গ ল্যাব
  comingSoonEntry({
    id: 'spring-constant-effective-mass',
    sector: 'vibration-waves',
    englishName: 'Spring Constant and Effective Mass',
    banglaName: 'স্প্রিং ধ্রুবক ও কার্যকর ভর',
    formula: 'T = 2π√[(M + m_eff) / k]',
  }),
  readyEntry({
    id: 'sonometer',
    sector: 'vibration-waves',
    englishName: 'Sonometer: Laws of Transverse Vibration',
    banglaName: 'সনোমিটার',
    formula: 'n = (1 / 2l)√(T / μ)',
    component: React.lazy(() =>
      import('../pages/SonometerPage').then((m) => ({
        default: m.SonometerPage,
      }))
    ),
  }),
  comingSoonEntry({
    id: 'meldes-experiment',
    sector: 'vibration-waves',
    englishName: "Melde's Experiment",
    banglaName: 'মেল্ডের পরীক্ষা',
    formula: 'n = (p / 2l)√(T / μ)',
  }),
  comingSoonEntry({
    id: 'standing-waves-harmonics',
    sector: 'vibration-waves',
    englishName: 'Standing Waves and Harmonics',
    banglaName: 'স্থির তরঙ্গ ও হারমোনিক',
    formula: 'v = fλ',
  }),
  comingSoonEntry({
    id: 'lissajous-figure',
    sector: 'vibration-waves',
    englishName: 'Frequency Ratio by Lissajous Figure',
    banglaName: 'লিসাজু চিত্র',
    formula: 'fₓ / fᵧ = nᵧ / nₓ',
  }),
  comingSoonEntry({
    id: 'doppler-effect-ultrasonic',
    sector: 'vibration-waves',
    englishName: 'Doppler Effect with Ultrasonic Waves',
    banglaName: 'ডপলার প্রভাব',
  }),

  // 5. Optics Lab · আলোক ল্যাব
  comingSoonEntry({
    id: 'spectrometer-setup',
    sector: 'optics',
    englishName: 'Spectrometer Setup and Adjustment',
    banglaName: 'স্পেকট্রোমিটার সেটআপ',
  }),
  comingSoonEntry({
    id: 'refractive-index-prism',
    sector: 'optics',
    englishName: 'Refractive Index of Prism by Minimum Deviation',
    banglaName: 'প্রিজমের প্রতিসরাঙ্ক',
    formula: 'μ = sin[(A + δₘ)/2] / sin(A/2)',
  }),
  comingSoonEntry({
    id: 'dispersive-power-prism',
    sector: 'optics',
    englishName: 'Dispersive Power of a Prism',
    banglaName: 'প্রিজমের বিচ্ছুরণ ক্ষমতা',
    formula: 'ω = (μᵥ − μᵣ) / (μᵧ − 1)',
  }),
  comingSoonEntry({
    id: 'newtons-rings',
    sector: 'optics',
    englishName: "Newton's Rings",
    banglaName: 'নিউটনের বলয়',
    formula: 'λ = (Dₙ₊ₚ² − Dₙ²) / (4pR)',
  }),
  comingSoonEntry({
    id: 'wavelength-biprism',
    sector: 'optics',
    englishName: 'Wavelength of Light by Biprism',
    banglaName: 'বাইপ্রিজম দিয়ে তরঙ্গদৈর্ঘ্য',
    formula: 'λ = βd / D',
  }),
  comingSoonEntry({
    id: 'specific-rotation-polarimeter',
    sector: 'optics',
    englishName: 'Specific Rotation by Polarimeter',
    banglaName: 'পোলারিমিটার',
    formula: 'S = θ / (l·c)',
  }),
  comingSoonEntry({
    id: 'youngs-double-slit',
    sector: 'optics',
    englishName: "Young's Double Slit Experiment",
    banglaName: 'ইয়ং-এর দ্বি-চির পরীক্ষা',
    formula: 'λ = βd / D',
  }),
  comingSoonEntry({
    id: 'single-slit-diffraction',
    sector: 'optics',
    englishName: 'Single Slit Diffraction',
    banglaName: 'একক চির অপবর্তন',
    formula: 'a sinθ = mλ',
  }),
  comingSoonEntry({
    id: 'resolving-power-grating',
    sector: 'optics',
    englishName: 'Resolving Power of a Grating',
    banglaName: 'গ্রেটিং-এর বিভেদন ক্ষমতা',
    formula: 'R = λ / dλ = nN',
  }),
  comingSoonEntry({
    id: 'michelson-interferometer',
    sector: 'optics',
    englishName: 'Michelson Interferometer',
    banglaName: 'মাইকেলসন ইন্টারফেরোমিটার',
    formula: 'λ = 2Δd / N',
  }),

  // 6. Electronics Lab · ইলেকট্রনিক্স ল্যাব
  comingSoonEntry({
    id: 'oscilloscope-function-generator',
    sector: 'electronics',
    englishName: 'Instrumentation: Oscilloscope and Function Generator',
    banglaName: 'যন্ত্র পরিচিতি',
  }),
  comingSoonEntry({
    id: 'iv-si-diode',
    sector: 'electronics',
    englishName: 'I-V Characteristics of Si Diode',
    banglaName: 'Si ডায়োড',
  }),
  comingSoonEntry({
    id: 'iv-zener-diode',
    sector: 'electronics',
    englishName: 'I-V Characteristics of Zener Diode',
    banglaName: 'জেনার ডায়োড',
  }),
  comingSoonEntry({
    id: 'half-wave-rectifier',
    sector: 'electronics',
    englishName: 'Half Wave Rectifier',
    banglaName: 'অর্ধতরঙ্গ রেক্টিফায়ার',
  }),
  comingSoonEntry({
    id: 'full-wave-rectifier',
    sector: 'electronics',
    englishName: 'Full Wave Rectifier',
    banglaName: 'পূর্ণতরঙ্গ রেক্টিফায়ার',
  }),
  comingSoonEntry({
    id: 'transistor-characteristics',
    sector: 'electronics',
    englishName: 'Transistor Characteristics',
    banglaName: 'ট্রানজিস্টর বৈশিষ্ট্য',
  }),
  comingSoonEntry({
    id: 'transistor-amplifier',
    sector: 'electronics',
    englishName: 'Transistor Amplifier',
    banglaName: 'ট্রানজিস্টর অ্যামপ্লিফায়ার',
  }),
  comingSoonEntry({
    id: 'op-amp-amplifier',
    sector: 'electronics',
    englishName: 'Op-Amp: Inverting and Non-Inverting Amplifier',
    banglaName: 'অপ-অ্যাম্প',
    formula: 'Aᵥ = −R𝒻 / Rᵢₙ',
  }),
  comingSoonEntry({
    id: 'ic-555-timer',
    sector: 'electronics',
    englishName: 'IC-555 Timer',
    banglaName: 'IC-555 টাইমার',
  }),
  comingSoonEntry({
    id: 'logic-gates-boolean',
    sector: 'electronics',
    englishName: 'Logic Gates and Boolean Minimization',
    banglaName: 'লজিক গেট',
  }),
  comingSoonEntry({
    id: 'flip-flops-counters',
    sector: 'electronics',
    englishName: 'Flip-Flops and Counters',
    banglaName: 'ফ্লিপ-ফ্লপ ও কাউন্টার',
  }),

  // 7. Modern and Nuclear Lab · আধুনিক ও নিউক্লিয়ার ল্যাব
  comingSoonEntry({
    id: 'e-by-m-electron',
    sector: 'modern-nuclear',
    englishName: 'e/m of Electron',
    banglaName: 'ইলেকট্রনের e/m',
    formula: 'e/m = 2V / (B²r²)',
  }),
  comingSoonEntry({
    id: 'band-gap-semiconductor',
    sector: 'modern-nuclear',
    englishName: 'Band Gap of Semiconductor',
    banglaName: 'অর্ধপরিবাহীর ব্যান্ড গ্যাপ',
  }),
  comingSoonEntry({
    id: 'hall-effect',
    sector: 'modern-nuclear',
    englishName: 'Hall Effect',
    banglaName: 'হল প্রভাব',
    formula: 'Rₕ = Vₕt / (IB)',
  }),
  comingSoonEntry({
    id: 'gm-counter-plateau',
    sector: 'modern-nuclear',
    englishName: 'G-M Counter: Plateau and Operating Voltage',
    banglaName: 'G-M কাউন্টার',
  }),
  comingSoonEntry({
    id: 'inverse-square-law-gamma',
    sector: 'modern-nuclear',
    englishName: 'Inverse Square Law for Gamma Rays',
    banglaName: 'গামা রশ্মির ব্যস্ত বর্গ সূত্র',
    formula: 'I ∝ 1 / d²',
  }),
  comingSoonEntry({
    id: 'absorption-coefficient-gamma',
    sector: 'modern-nuclear',
    englishName: 'Absorption Coefficient of Gamma Rays',
    banglaName: 'গামা রশ্মির শোষণ গুণাঙ্ক',
    formula: 'I = I₀e⁻μx',
  }),
];

export type AppRoute = 'home' | string;

export interface SectorSection<
  T extends Pick<ExperimentRegistryEntry, 'sector' | 'banglaName' | 'englishName' | 'title'> = ExperimentRegistryEntry
> {
  sector: SectorDefinition;
  headline: string;
  sectionId: string;
  experiments: T[];
}

export function getReadyExperiments(): ExperimentRegistryEntry[] {
  return EXPERIMENTS_REGISTRY.filter((entry) => entry.status === 'ready');
}

export function getExperimentSlugs(): string[] {
  return getReadyExperiments().map((entry) => entry.id);
}

export function getExperimentById(id: string): ExperimentRegistryEntry | undefined {
  return EXPERIMENTS_REGISTRY.find((entry) => entry.id === id && entry.status === 'ready');
}

export function getSectorSectionId(sectorId: SectorId): string {
  return `sector-${sectorId}`;
}

export function getExperimentsBySector(
  sectorId: SectorId,
  experiments: ExperimentRegistryEntry[] = EXPERIMENTS_REGISTRY
): ExperimentRegistryEntry[] {
  return experiments.filter((entry) => entry.sector === sectorId);
}

/**
 * Filters experiments by English or Bangla name (case-insensitive substring match).
 */
export function filterExperimentsByQuery<
  T extends Pick<ExperimentRegistryEntry, 'banglaName' | 'englishName' | 'title'>
>(experiments: T[], query: string): T[] {
  const q = query.trim().toLowerCase();
  if (!q) return experiments;
  return experiments.filter(
    (entry) =>
      entry.englishName.toLowerCase().includes(q) ||
      entry.banglaName.toLowerCase().includes(q) ||
      entry.title.toLowerCase().includes(q)
  );
}

/**
 * Builds ordered sector sections for the home page.
 * - When query is empty: returns all 7 sectors in defined order.
 * - When query is non-empty: filters across all sectors and hides empty sectors.
 */
export function buildSectorSections<
  T extends Pick<ExperimentRegistryEntry, 'sector' | 'banglaName' | 'englishName' | 'title'>
>(
  sectors: SectorDefinition[] = SECTORS,
  experiments: T[],
  query = ''
): SectorSection<T>[] {
  const isSearching = query.trim().length > 0;
  const filtered = filterExperimentsByQuery(experiments, query);

  return sectors
    .map((sector) => ({
      sector,
      headline: sector.headline,
      sectionId: getSectorSectionId(sector.id),
      experiments: filtered.filter((entry) => entry.sector === sector.id),
    }))
    .filter((section) => !isSearching || section.experiments.length > 0);
}

export function getExperimentRoute(id: string): string {
  const entry = getExperimentById(id);
  return entry?.route ?? '/#/';
}

export function buildDocumentTitle(route: AppRoute): string {
  if (route === 'home') {
    return SITE_TITLE;
  }
  const entry = getExperimentById(route);
  return entry ? `${entry.englishName} | ${SITE_TITLE}` : SITE_TITLE;
}
