import React from 'react';
import { HOME_TEXTS } from './experimentsContent';

/**
 * Single site-wide title used across <title>, Home page, headers, and printable reports.
 */
export const SITE_TITLE = HOME_TEXTS.title;

export type CourseId =
  | 'mechanics-properties-of-matter'
  | 'thermal-physics'
  | 'electricity-magnetism'
  | 'basic-electronics'
  | 'optics-i'
  | 'vibration-waves'
  | 'optics-ii'
  | 'analog-electronics'
  | 'modern-physics'
  | 'computer-programming'
  | 'digital-electronics-i'
  | 'numerical-methods'
  | 'digital-electronics-ii'
  | 'solid-state-physics'
  | 'spectroscopy-crystallography';

export interface CourseDefinition {
  /** Unique course key used in experiment.course */
  id: CourseId;
  /** Primary English course name */
  englishName: string;
  /** Bangla subtitle */
  banglaName: string;
  /** Combined headline: "<English> · <Bangla>" */
  headline: string;
}

/**
 * Central ordered list of all 15 practical lab courses in study progression order.
 * No course codes and no year/semester labels — order alone reflects progression.
 */
export const COURSES: CourseDefinition[] = [
  {
    id: 'mechanics-properties-of-matter',
    englishName: 'Mechanics and Properties of Matter Lab',
    banglaName: 'বলবিদ্যা ও পদার্থের ধর্ম ল্যাব',
    headline: 'Mechanics and Properties of Matter Lab · বলবিদ্যা ও পদার্থের ধর্ম ল্যাব',
  },
  {
    id: 'thermal-physics',
    englishName: 'Thermal Physics Lab',
    banglaName: 'তাপ পদার্থবিজ্ঞান ল্যাব',
    headline: 'Thermal Physics Lab · তাপ পদার্থবিজ্ঞান ল্যাব',
  },
  {
    id: 'electricity-magnetism',
    englishName: 'Electricity and Magnetism Lab',
    banglaName: 'তড়িৎ ও চুম্বকত্ব ল্যাব',
    headline: 'Electricity and Magnetism Lab · তড়িৎ ও চুম্বকত্ব ল্যাব',
  },
  {
    id: 'basic-electronics',
    englishName: 'Basic Electronics Lab',
    banglaName: 'মৌলিক ইলেকট্রনিক্স ল্যাব',
    headline: 'Basic Electronics Lab · মৌলিক ইলেকট্রনিক্স ল্যাব',
  },
  {
    id: 'optics-i',
    englishName: 'Optics Lab I',
    banglaName: 'আলোক ল্যাব ১',
    headline: 'Optics Lab I · আলোক ল্যাব ১',
  },
  {
    id: 'vibration-waves',
    englishName: 'Vibration and Waves Lab',
    banglaName: 'কম্পন ও তরঙ্গ ল্যাব',
    headline: 'Vibration and Waves Lab · কম্পন ও তরঙ্গ ল্যাব',
  },
  {
    id: 'optics-ii',
    englishName: 'Optics Lab II',
    banglaName: 'আলোক ল্যাব ২',
    headline: 'Optics Lab II · আলোক ল্যাব ২',
  },
  {
    id: 'analog-electronics',
    englishName: 'Analog Electronics Lab',
    banglaName: 'অ্যানালগ ইলেকট্রনিক্স ল্যাব',
    headline: 'Analog Electronics Lab · অ্যানালগ ইলেকট্রনিক্স ল্যাব',
  },
  {
    id: 'modern-physics',
    englishName: 'Modern Physics Lab',
    banglaName: 'আধুনিক পদার্থবিজ্ঞান ল্যাব',
    headline: 'Modern Physics Lab · আধুনিক পদার্থবিজ্ঞান ল্যাব',
  },
  {
    id: 'computer-programming',
    englishName: 'Computer Programming Lab',
    banglaName: 'কম্পিউটার প্রোগ্রামিং ল্যাব',
    headline: 'Computer Programming Lab · কম্পিউটার প্রোগ্রামিং ল্যাব',
  },
  {
    id: 'digital-electronics-i',
    englishName: 'Digital Electronics Lab I',
    banglaName: 'ডিজিটাল ইলেকট্রনিক্স ল্যাব ১',
    headline: 'Digital Electronics Lab I · ডিজিটাল ইলেকট্রনিক্স ল্যাব ১',
  },
  {
    id: 'numerical-methods',
    englishName: 'Numerical Methods Lab',
    banglaName: 'সংখ্যাগত পদ্ধতি ল্যাব',
    headline: 'Numerical Methods Lab · সংখ্যাগত পদ্ধতি ল্যাব',
  },
  {
    id: 'digital-electronics-ii',
    englishName: 'Digital Electronics Lab II',
    banglaName: 'ডিজিটাল ইলেকট্রনিক্স ল্যাব ২',
    headline: 'Digital Electronics Lab II · ডিজিটাল ইলেকট্রনিক্স ল্যাব ২',
  },
  {
    id: 'solid-state-physics',
    englishName: 'Solid State Physics Lab',
    banglaName: 'কঠিন অবস্থা পদার্থবিজ্ঞান ল্যাব',
    headline: 'Solid State Physics Lab · কঠিন অবস্থা পদার্থবিজ্ঞান ল্যাব',
  },
  {
    id: 'spectroscopy-crystallography',
    englishName: 'Spectroscopy and Crystallography Lab',
    banglaName: 'বর্ণালী ও কেলাসবিদ্যা ল্যাব',
    headline: 'Spectroscopy and Crystallography Lab · বর্ণালী ও কেলাসবিদ্যা ল্যাব',
  },
];

export type ExperimentStatus = 'ready' | 'coming-soon';

export interface ExperimentPageProps {
  onBackHome: () => void;
}

export interface ExperimentRegistryEntry {
  /** Unique identifier / URL slug (e.g. "flywheel" -> /flywheel) */
  id: string;
  /** Course ID matching an entry in COURSES */
  course: CourseId;
  /** Whether the interactive experiment page is built and ready */
  status: ExperimentStatus;
  /** Canonical real URL path (present for ready experiments, e.g. "/flywheel") */
  route?: string;
  /** Primary English title */
  englishName: string;
  /** Bangla subtitle displayed underneath the English title */
  banglaName: string;
  /** One-line Bangla description shown on the home page card */
  descriptionBn: string;
  /** Canonical English primary page title */
  title: string;
  /** Optional formula shown on the home card when known */
  formula?: string;
  /** Lazy-loaded experiment page component (present for ready experiments) */
  component?: React.LazyExoticComponent<React.FC<ExperimentPageProps>>;
}

function readyEntry(entry: {
  id: string;
  course: CourseId;
  englishName: string;
  banglaName: string;
  descriptionBn: string;
  formula?: string;
  component: React.LazyExoticComponent<React.FC<ExperimentPageProps>>;
}): ExperimentRegistryEntry {
  return {
    ...entry,
    status: 'ready',
    route: `/${entry.id}`,
    title: entry.englishName,
  };
}

function comingSoonEntry(entry: {
  id: string;
  course: CourseId;
  englishName: string;
  banglaName: string;
  descriptionBn: string;
  formula?: string;
}): ExperimentRegistryEntry {
  return {
    ...entry,
    status: 'coming-soon',
    title: entry.englishName,
  };
}

/**
 * SINGLE CENTRAL REGISTRY OF ALL 98 EXPERIMENTS ACROSS ALL 15 COURSES.
 * Home page course sections, cards, counts badge, search filtering, hash routes,
 * copy-link share URLs, and dynamic page titles are ALL generated from this list.
 *
 * Flipping an entry from `comingSoonEntry` to `readyEntry` automatically updates
 * cards, header counts, search results, and routing everywhere.
 */
export const EXPERIMENTS_REGISTRY: ExperimentRegistryEntry[] = [
  // 1. Mechanics and Properties of Matter Lab · বলবিদ্যা ও পদার্থের ধর্ম ল্যাব (9)
  readyEntry({
    id: 'measuring-instruments',
    course: 'mechanics-properties-of-matter',
    englishName: 'Measuring Instruments',
    banglaName: 'যন্ত্র পরিচিতি',
    descriptionBn: 'স্লাইড ক্যালিপার্স, স্ক্রু গেজ, স্ফেরোমিটার ও AVO মিটার দিয়ে নিখুঁত পরিমাপ।',
    formula: 'VC = 0.01 cm | LC = 0.01 mm | R = d²/(6h) + h/2',
    component: React.lazy(() =>
      import('../pages/MeasuringInstrumentsPage').then((m) => ({
        default: m.MeasuringInstrumentsPage,
      }))
    ),
  }),
  readyEntry({
    id: 'compound-pendulum',
    course: 'mechanics-properties-of-matter',
    englishName: 'Compound Pendulum: g and Radius of Gyration',
    banglaName: 'যৌগিক দোলক দিয়ে g ও চক্রগতির ব্যাসার্ধ নির্ণয়',
    descriptionBn: 'যৌগিক দোলকের দোলনকাল মেপে অভিকর্ষজ ত্বরণ g ও চক্রগতির ব্যাসার্ধ নির্ণয়।',
    formula: 'T = 2π√((k²+ℓ²)/(g·ℓ)) | k = √(ℓ₁·ℓ₂)',
    component: React.lazy(() =>
      import('../pages/CompoundPendulumPage').then((m) => ({
        default: m.CompoundPendulumPage,
      }))
    ),
  }),
  readyEntry({
    id: 'katers-pendulum',
    course: 'mechanics-properties-of-matter',
    englishName: "Kater's Pendulum",
    banglaName: 'কেটার দোলক দিয়ে g নির্ণয়',
    descriptionBn: 'বিপরীতমুখী কেটার দোলকের সমতুল্য দৈর্ঘ্য থেকে অভিকর্ষজ ত্বরণ g নির্ণয়।',
    formula: 'g = 4π²L / T²',
    component: React.lazy(() =>
      import('../pages/KatersPendulumPage').then((m) => ({
        default: m.KatersPendulumPage,
      }))
    ),
  }),
  readyEntry({
    id: 'flywheel',
    course: 'mechanics-properties-of-matter',
    englishName: 'Flywheel',
    banglaName: 'ফ্লাইহুইলের জড়তার ভ্রামক',
    descriptionBn: 'ঝুলন্ত ভর ও ঘূর্ণন সংখ্যা মেপে ফ্লাইহুইলের জড়তার ভ্রামক I নির্ণয়।',
    formula: 'I = mr²(gt²/2h − 1)·n₂/(n₁+n₂)',
    component: React.lazy(() =>
      import('../pages/FlywheelPage').then((m) => ({
        default: m.FlywheelPage,
      }))
    ),
  }),
  comingSoonEntry({
    id: 'youngs-modulus-bending',
    course: 'mechanics-properties-of-matter',
    englishName: "Young's Modulus by Bending",
    banglaName: 'বাঁকানো পদ্ধতিতে ইয়ং-এর গুণাঙ্ক',
    descriptionBn: 'দণ্ডের অবনমন মেপে উপাদানের ইয়ং-এর স্থিতিস্থাপক গুণাঙ্ক নির্ণয়।',
    formula: 'Y = MgL³ / (4bd³δ)',
  }),
  readyEntry({
    id: 'searles-apparatus',
    course: 'mechanics-properties-of-matter',
    englishName: "Elastic Constants by Searle's Apparatus",
    banglaName: 'সার্লের যন্ত্র দিয়ে স্থিতিস্থাপক ধ্রুবক',
    descriptionBn: 'ভার ও দৈর্ঘ্য বৃদ্ধি মেপে তারের ইয়ং-এর গুণাঙ্ক ও স্থিতিস্থাপক ধ্রুবক নির্ণয়।',
    formula: 'Y = MgL / (πr²e)',
    component: React.lazy(() =>
      import('../pages/SearlesApparatusPage').then((m) => ({
        default: m.SearlesApparatusPage,
      }))
    ),
  }),
  comingSoonEntry({
    id: 'surface-tension-water-capillary',
    course: 'mechanics-properties-of-matter',
    englishName: 'Surface Tension of Water by Capillary Rise',
    banglaName: 'কৈশিক নল দিয়ে পানির পৃষ্ঠটান',
    descriptionBn: 'কৈশিক নলে পানির উত্থান উচ্চতা মেপে পৃষ্ঠটান নির্ণয়।',
    formula: 'T = r(h + r/3)ρg / 2',
  }),
  comingSoonEntry({
    id: 'surface-tension-mercury-quincke',
    course: 'mechanics-properties-of-matter',
    englishName: "Surface Tension of Mercury by Quincke's Method",
    banglaName: 'কুইঙ্কের পদ্ধতিতে পারদের পৃষ্ঠটান',
    descriptionBn: 'পারদ ফোঁটার আকৃতি ও উচ্চতা মেপে পৃষ্ঠটান ও স্পর্শকোণ নির্ণয়।',
  }),
  comingSoonEntry({
    id: 'coefficient-of-viscosity-capillary',
    course: 'mechanics-properties-of-matter',
    englishName: 'Viscosity by Capillary Tube',
    banglaName: 'কৈশিক নল দিয়ে তরলের সান্দ্রতা',
    descriptionBn: 'পয়জুইলের সূত্র ব্যবহার করে কৈশিক নলে তরলের সান্দ্রতা গুণাঙ্ক নির্ণয়।',
    formula: 'η = πPr⁴ / (8Qℓ)',
  }),

  // 2. Thermal Physics Lab · তাপ পদার্থবিজ্ঞান ল্যাব (7)
  comingSoonEntry({
    id: 'thermal-conductivity-copper-searle',
    course: 'thermal-physics',
    englishName: "Thermal Conductivity of Copper by Searle's Apparatus",
    banglaName: 'সার্লের যন্ত্র দিয়ে তামার তাপ পরিবাহিতা',
    descriptionBn: 'স্থির অবস্থায় তাপ প্রবাহ মেপে সুপরিবাহী তামার তাপ পরিবাহিতা গুণাঙ্ক নির্ণয়।',
    formula: 'K = m·s·(θ₄−θ₃)·d / [A·t·(θ₁−θ₂)]',
  }),
  readyEntry({
    id: 'lees-disc',
    course: 'thermal-physics',
    englishName: "Thermal Conductivity of Bad Conductor by Lee's Method",
    banglaName: 'লি-এর পদ্ধতিতে কুপরিবাহীর তাপ পরিবাহিতা',
    descriptionBn: 'লি-এর ডিস্ক ও শীতলীকরণ বক্ররেখা থেকে কুপরিবাহীর তাপ পরিবাহিতা নির্ণয়।',
    formula: 'K = m·s·(dT/dt)·d / [A(T₁ − T₂)]',
    component: React.lazy(() =>
      import('../pages/LeesDiscPage').then((m) => ({
        default: m.LeesDiscPage,
      }))
    ),
  }),
  comingSoonEntry({
    id: 'platinum-resistance-thermometer',
    course: 'thermal-physics',
    englishName: 'Platinum Resistance Thermometer',
    banglaName: 'প্লাটিনাম রোধ থার্মোমিটার',
    descriptionBn: 'তাপমাত্রার সাথে রোধের পরিবর্তন মেপে রোধের উষ্ণতা গুণাঙ্ক নির্ণয়।',
    formula: 'α = (R₂ − R₁) / (R₁t₂ − R₂t₁)',
  }),
  comingSoonEntry({
    id: 'thermo-emf-thermocouple',
    course: 'thermal-physics',
    englishName: 'Thermo-emf of Thermocouple',
    banglaName: 'থার্মোকাপলের তাপ-তড়িচ্চালক বল',
    descriptionBn: 'দুই সংযোগস্থলের তাপমাত্রা পার্থক্য ও তাপ-তড়িচ্চালক বলের সম্পর্ক যাচাই।',
    formula: 'E = aT + bT²',
  }),
  comingSoonEntry({
    id: 'calibration-thermocouple-neutral-temp',
    course: 'thermal-physics',
    englishName: 'Thermocouple Calibration and Neutral Temperature',
    banglaName: 'থার্মোকাপল ক্রমাঙ্কন ও নিরপেক্ষ তাপমাত্রা',
    descriptionBn: 'তাপ-তড়িচ্চালক বল বনাম তাপমাত্রা লেখচিত্র থেকে নিরপেক্ষ তাপমাত্রা নির্ণয়।',
  }),
  comingSoonEntry({
    id: 'coefficient-of-linear-expansion',
    course: 'thermal-physics',
    englishName: 'Linear Expansion',
    banglaName: 'রৈখিক প্রসারণ গুণাঙ্ক',
    descriptionBn: 'তাপমাত্রা বৃদ্ধিতে ধাতব দণ্ডের দৈর্ঘ্য বৃদ্ধি মেপে রৈখিক প্রসারণ গুণাঙ্ক নির্ণয়।',
    formula: 'α = ΔL / (L₀ΔT)',
  }),
  comingSoonEntry({
    id: 'specific-heat-calorimeter',
    course: 'thermal-physics',
    englishName: 'Specific Heat by Calorimeter',
    banglaName: 'ক্যালোরিমিটার দিয়ে আপেক্ষিক তাপ',
    descriptionBn: 'মিশ্রণ পদ্ধতিতে কঠিন পদার্থ বা তরলের আপেক্ষিক তাপ নির্ণয়।',
  }),

  // 3. Electricity and Magnetism Lab · তড়িৎ ও চুম্বকত্ব ল্যাব (6)
  comingSoonEntry({
    id: 'ohms-law',
    course: 'electricity-magnetism',
    englishName: "Ohm's Law",
    banglaName: 'ওহমের সূত্র যাচাই',
    descriptionBn: 'বিভব পার্থক্য ও প্রবাহমাত্রা মেপে ওহমের সূত্র ও রোধের মান যাচাই।',
    formula: 'V = IR',
  }),
  comingSoonEntry({
    id: 'kirchhoffs-laws',
    course: 'electricity-magnetism',
    englishName: "Kirchhoff's Laws",
    banglaName: 'কিরশফের সূত্র',
    descriptionBn: 'বহুলুপ তড়িৎ বর্তনীতে প্রবাহ ও বিভব সূত্রের সত্যতা পরীক্ষা।',
    formula: 'ΣI = 0, ΣV = 0',
  }),
  readyEntry({
    id: 'meter-bridge',
    course: 'electricity-magnetism',
    englishName: 'Meter Bridge',
    banglaName: 'মিটার ব্রিজ দিয়ে অজানা রোধ',
    descriptionBn: 'হুইটস্টোন ব্রিজ নীতিতে ভারসাম্য বিন্দু থেকে অজানা রোধ নির্ণয়।',
    formula: 'X = S · ℓ / (100 − ℓ)',
    component: React.lazy(() =>
      import('../pages/MeterBridgePage').then((m) => ({
        default: m.MeterBridgePage,
      }))
    ),
  }),
  comingSoonEntry({
    id: 'specific-resistance-wire',
    course: 'electricity-magnetism',
    englishName: 'Specific Resistance',
    banglaName: 'তারের আপেক্ষিক রোধ',
    descriptionBn: 'তারের রোধ, দৈর্ঘ্য ও ব্যাসার্ধ মেপে উপাদানের আপেক্ষিক রোধ নির্ণয়।',
    formula: 'ρ = Rπr² / L',
  }),
  comingSoonEntry({
    id: 'post-office-box',
    course: 'electricity-magnetism',
    englishName: 'Post Office Box',
    banglaName: 'পোস্ট অফিস বক্স',
    descriptionBn: 'পোস্ট অফিস বক্স ব্যবহার করে উচ্চ নির্ভুলতায় অজানা রোধ নির্ণয়।',
    formula: 'X = (Q / P) · R',
  }),
  comingSoonEntry({
    id: 'millikans-oil-drop',
    course: 'electricity-magnetism',
    englishName: "Millikan's Experiment",
    banglaName: 'মিলিকান তেল-বিন্দু পরীক্ষা',
    descriptionBn: 'আহিত তেল-বিন্দুর গতি বিশ্লেষণ করে ইলেকট্রনের চার্জ কোয়ান্টায়ন নির্ণয়।',
    formula: 'q = ne',
  }),

  // 4. Basic Electronics Lab · মৌলিক ইলেকট্রনিক্স ল্যাব (7)
  comingSoonEntry({
    id: 'electronics-instrumentation',
    course: 'basic-electronics',
    englishName: 'Instrumentation',
    banglaName: 'ইলেকট্রনিক্স যন্ত্র পরিচিতি',
    descriptionBn: 'অসিলোস্কোপ, ফাংশন জেনারেটর ও পাওয়ার সাপ্লাই পরিচালনার প্রাথমিক অনুশীলন।',
  }),
  comingSoonEntry({
    id: 'iv-si-diode',
    course: 'basic-electronics',
    englishName: 'Si Diode I-V Characteristics',
    banglaName: 'Si ডায়োডের I-V বৈশিষ্ট্য',
    descriptionBn: 'সিলিকন ডায়োডের ফরোয়ার্ড ও রিভার্স বায়াস কারেন্ট-ভোল্টেজ লেখচিত্র অঙ্কন।',
  }),
  comingSoonEntry({
    id: 'iv-zener-diode',
    course: 'basic-electronics',
    englishName: 'Zener Diode I-V Characteristics',
    banglaName: 'জেনার ডায়োডের I-V বৈশিষ্ট্য',
    descriptionBn: 'জেনার ব্রেকডাউন ভোল্টেজ ও ভোল্টেজ রেগুলেশন বৈশিষ্ট্য নির্ণয়।',
  }),
  comingSoonEntry({
    id: 'half-wave-rectifier',
    course: 'basic-electronics',
    englishName: 'Half-Wave Rectifier',
    banglaName: 'অর্ধতরঙ্গ রেক্টিফায়ার',
    descriptionBn: 'একটি ডায়োড দিয়ে AC থেকে অর্ধতরঙ্গ DC আউটপুট ও রিপল পর্যবেক্ষণ।',
  }),
  comingSoonEntry({
    id: 'full-wave-rectifier',
    course: 'basic-electronics',
    englishName: 'Full-Wave Rectifier',
    banglaName: 'পূর্ণতরঙ্গ রেক্টিফায়ার',
    descriptionBn: 'ব্রিজ বা সেন্টার-ট্যাপ রেক্টিফায়ারের DC আউটপুট ও দক্ষতা পরিমাপ।',
  }),
  comingSoonEntry({
    id: 'transistor-characteristics',
    course: 'basic-electronics',
    englishName: 'Transistor Characteristics',
    banglaName: 'ট্রানজিস্টরের বৈশিষ্ট্য লেখচিত্র',
    descriptionBn: 'বাইপোলার ট্রানজিস্টরের ইনপুট ও আউটপুট বৈশিষ্ট্য বক্ররেখা অঙ্কন।',
  }),
  comingSoonEntry({
    id: 'transistor-amplifier',
    course: 'basic-electronics',
    englishName: 'Transistor Amplifier',
    banglaName: 'ট্রানজিস্টর অ্যামপ্লিফায়ার',
    descriptionBn: 'সিঙ্গেল-স্টেজ ট্রানজিস্টর বিবর্ধকের ভোল্টেজ গেইন ও ফ্রিকোয়েন্সি রেসপন্স।',
  }),

  // 5. Optics Lab I · আলোক ল্যাব ১ (7)
  comingSoonEntry({
    id: 'spectrometer-setup',
    course: 'optics-i',
    englishName: 'Spectrometer Setup',
    banglaName: 'স্পেকট্রোমিটার সেটআপ',
    descriptionBn: 'শুস্টার পদ্ধতিতে স্পেকট্রোমিটারের কলিম্যাটার, টেলিস্কোপ ও প্রিজম টেবিল সমন্বয়।',
  }),
  comingSoonEntry({
    id: 'refractive-index-prism',
    course: 'optics-i',
    englishName: 'Prism Refractive Index by Minimum Deviation',
    banglaName: 'ন্যূনতম বিচ্যুতিতে প্রিজমের প্রতিসরাঙ্ক',
    descriptionBn: 'প্রিজম কোণ ও ন্যূনতম বিচ্যুতি কোণ মেপে কাচের প্রতিসরাঙ্ক নির্ণয়।',
    formula: 'μ = sin[(A + δₘ)/2] / sin(A/2)',
  }),
  comingSoonEntry({
    id: 'dispersive-power-prism',
    course: 'optics-i',
    englishName: 'Dispersive Power of Prism',
    banglaName: 'প্রিজমের বিচ্ছুরণ ক্ষমতা',
    descriptionBn: 'বিভিন্ন বর্ণের আলোর প্রতিসরাঙ্ক থেকে প্রিজম উপাদানের বিচ্ছুরণ ক্ষমতা নির্ণয়।',
    formula: 'ω = (μᵥ − μᵣ) / (μᵧ − 1)',
  }),
  comingSoonEntry({
    id: 'wavelength-biprism',
    course: 'optics-i',
    englishName: 'Wavelength by Biprism',
    banglaName: 'বাইপ্রিজম দিয়ে আলোর তরঙ্গদৈর্ঘ্য',
    descriptionBn: 'ফ্রেনেল বাইপ্রিজমের ব্যতিচার ঝালর প্রস্থ থেকে আলোর তরঙ্গদৈর্ঘ্য নির্ণয়।',
    formula: 'λ = βd / D',
  }),
  comingSoonEntry({
    id: 'newtons-rings-radius',
    course: 'optics-i',
    englishName: "Newton's Rings: Radius of Curvature",
    banglaName: 'নিউটনের বলয়: বক্রতার ব্যাসার্ধ',
    descriptionBn: 'নিউটনের বলয়ের ব্যাস মেপে উত্তল লেন্সের বক্রতার ব্যাসার্ধ নির্ণয়।',
    formula: 'R = (Dₙ₊ₚ² − Dₙ²) / (4pλ)',
  }),
  comingSoonEntry({
    id: 'newtons-rings-wavelength',
    course: 'optics-i',
    englishName: "Newton's Rings: Sodium Wavelength",
    banglaName: 'নিউটনের বলয়: সোডিয়াম আলোর তরঙ্গদৈর্ঘ্য',
    descriptionBn: 'বক্রতার ব্যাসার্ধ জানা লেন্সে নিউটনের বলয় থেকে সোডিয়াম আলোর λ নির্ণয়।',
    formula: 'λ = (Dₙ₊ₚ² − Dₙ²) / (4pR)',
  }),
  comingSoonEntry({
    id: 'specific-rotation-polarimeter',
    course: 'optics-i',
    englishName: 'Polarimeter: Specific Rotation',
    banglaName: 'পোলারিমিটার দিয়ে আপেক্ষিক আবর্তন',
    descriptionBn: 'চিনির দ্রবণে সমবর্তন তলের ঘূর্ণন কোণ মেপে আপেক্ষিক আবর্তন নির্ণয়।',
    formula: 'S = θ / (l·c)',
  }),

  // 6. Vibration and Waves Lab · কম্পন ও তরঙ্গ ল্যাব (6)
  comingSoonEntry({
    id: 'spring-constant-effective-mass',
    course: 'vibration-waves',
    englishName: 'Spring Constant and Effective Mass',
    banglaName: 'স্প্রিং ধ্রুবক ও কার্যকর ভর',
    descriptionBn: 'দোলনকাল বনাম ভর লেখচিত্র থেকে স্প্রিং ধ্রুবক ও কার্যকর ভর নির্ণয়।',
    formula: 'T = 2π√[(M + m_eff) / k]',
  }),
  readyEntry({
    id: 'sonometer',
    course: 'vibration-waves',
    englishName: 'Sonometer',
    banglaName: 'সোনোমিটার: আড় কম্পনের সূত্র',
    descriptionBn: 'টানটান তারে অনুনাদ দৈর্ঘ্য মেপে সুরশলাকার কম্পাঙ্ক ও সূত্র যাচাই।',
    formula: 'n = (1 / 2ℓ)√(T / μ)',
    component: React.lazy(() =>
      import('../pages/SonometerPage').then((m) => ({
        default: m.SonometerPage,
      }))
    ),
  }),
  comingSoonEntry({
    id: 'meldes-experiment',
    course: 'vibration-waves',
    englishName: "Melde's Experiment",
    banglaName: 'মেল্ডের পরীক্ষা',
    descriptionBn: 'আড় ও অনুদৈর্ঘ্য স্থির তরঙ্গের লুপ সংখ্যা থেকে কম্পাঙ্ক নির্ণয়।',
    formula: 'n = (p / 2ℓ)√(T / μ)',
  }),
  comingSoonEntry({
    id: 'standing-waves-harmonics',
    course: 'vibration-waves',
    englishName: 'Standing Waves and Harmonics',
    banglaName: 'স্থির তরঙ্গ ও হারমোনিক',
    descriptionBn: 'মৌলিক ও উচ্চতর হারমোনিক মোডে তরঙ্গবেগ ও তরঙ্গদৈর্ঘ্য বিশ্লেষণ।',
    formula: 'v = fλ',
  }),
  comingSoonEntry({
    id: 'lissajous-figure',
    course: 'vibration-waves',
    englishName: 'Lissajous Figure',
    banglaName: 'লিসাজু চিত্র',
    descriptionBn: 'পরস্পর লম্ব দুটি স্পন্দনের লিসাজু চিত্র থেকে কম্পাঙ্ক অনুপাত নির্ণয়।',
    formula: 'fₓ / fᵧ = nᵧ / nₓ',
  }),
  comingSoonEntry({
    id: 'doppler-effect-ultrasonic',
    course: 'vibration-waves',
    englishName: 'Doppler Effect with Ultrasonic Waves',
    banglaName: 'অতিশব্দ তরঙ্গে ডপলার প্রভাব',
    descriptionBn: 'উৎস বা গ্রাহকের আপেক্ষিক গতির ফলে কম্পাঙ্ক পরিবর্তন পরিমাপ।',
  }),

  // 7. Optics Lab II · আলোক ল্যাব ২ (4)
  comingSoonEntry({
    id: 'youngs-double-slit',
    course: 'optics-ii',
    englishName: "Young's Double Slit",
    banglaName: 'ইয়ং-এর দ্বি-চির পরীক্ষা',
    descriptionBn: 'দ্বি-চির ব্যতিচার ঝালরের প্রস্থ মেপে আলোর তরঙ্গদৈর্ঘ্য নির্ণয়।',
    formula: 'λ = βd / D',
  }),
  comingSoonEntry({
    id: 'resolving-power-grating',
    course: 'optics-ii',
    englishName: 'Resolving Power of Grating',
    banglaName: 'গ্রেটিং-এর বিভেদন ক্ষমতা',
    descriptionBn: 'দুটি নিকটবর্তী বর্ণালী রেখা পৃথক করার জন্য গ্রেটিং-এর বিভেদন ক্ষমতা নির্ণয়।',
    formula: 'R = λ / dλ = nN',
  }),
  comingSoonEntry({
    id: 'single-slit-diffraction',
    course: 'optics-ii',
    englishName: 'Single Slit Diffraction',
    banglaName: 'একক চির অপবর্তন',
    descriptionBn: 'একক চিরের অপবর্তন নকশা থেকে চির প্রস্থ ও তীব্রতা বণ্টন নির্ণয়।',
    formula: 'a sinθ = mλ',
  }),
  comingSoonEntry({
    id: 'michelson-interferometer',
    course: 'optics-ii',
    englishName: 'Michelson Interferometer',
    banglaName: 'মাইকেলসন ইন্টারফেরোমিটার',
    descriptionBn: 'দর্পণের সরণ ও ঝালর গণনা করে আলোর তরঙ্গদৈর্ঘ্য সূক্ষ্মভাবে নির্ণয়।',
    formula: 'λ = 2Δd / N',
  }),

  // 8. Analog Electronics Lab · অ্যানালগ ইলেকট্রনিক্স ল্যাব (8)
  comingSoonEntry({
    id: 'transistor-ce-hybrid-params',
    course: 'analog-electronics',
    englishName: 'Transistor CE Characteristics and Hybrid Parameters',
    banglaName: 'CE ট্রানজিস্টর বৈশিষ্ট্য ও হাইব্রিড প্যারামিটার',
    descriptionBn: 'কমন-এমিটার বক্ররেখা থেকে ট্রানজিস্টরের h-প্যারামিটারসমূহ নির্ণয়।',
  }),
  comingSoonEntry({
    id: 'af-amplifier',
    course: 'analog-electronics',
    englishName: 'AF Amplifier',
    banglaName: 'অডিও ফ্রিকোয়েন্সি অ্যামপ্লিফায়ার',
    descriptionBn: 'অডিও বিবর্ধকের ব্যান্ডউইথ, ভোল্টেজ গেইন ও বিকৃতি বৈশিষ্ট্য পরিমাপ।',
  }),
  comingSoonEntry({
    id: 'phase-shift-oscillator',
    course: 'analog-electronics',
    englishName: 'Phase Shift Oscillator',
    banglaName: 'ফেজ শিফট অসিলেটর',
    descriptionBn: 'RC ফেজ শিফট নেটওয়ার্ক দিয়ে স্থিতিশীল সাইন ওয়েভ উৎপাদন ও কম্পাঙ্ক যাচাই।',
  }),
  comingSoonEntry({
    id: 'hartley-colpitts-oscillator',
    course: 'analog-electronics',
    englishName: 'Hartley/Colpitts Oscillator',
    banglaName: 'হার্টলি ও কলপিটস অসিলেটর',
    descriptionBn: 'LC ট্যাংক সার্কিটভিত্তিক উচ্চ-কম্পাঙ্ক অসিলেটরের কম্পাঙ্ক নির্ণয়।',
  }),
  comingSoonEntry({
    id: 'transistor-radio-receiver',
    course: 'analog-electronics',
    englishName: 'Transistor Radio Receiver',
    banglaName: 'ট্রানজিস্টর রেডিও রিসিভার',
    descriptionBn: 'রেডিও রিসিভারের টিউনিং, ডিটেকশন ও অডিও আউটপুট ধাপ পর্যবেক্ষণ।',
  }),
  comingSoonEntry({
    id: 'transistor-radio-transmitter',
    course: 'analog-electronics',
    englishName: 'Transistor Radio Transmitter',
    banglaName: 'ট্রানজিস্টর রেডিও ট্রান্সমিটার',
    descriptionBn: 'ক্যারিয়ার তরঙ্গ মডুলেশন ও ট্রান্সমিটারের আউটপুট সংকেত বিশ্লেষণ।',
  }),
  comingSoonEntry({
    id: 'fet-mosfet-characteristics',
    course: 'analog-electronics',
    englishName: 'FET and MOSFET Characteristics',
    banglaName: 'FET ও MOSFET বৈশিষ্ট্য',
    descriptionBn: 'ড্রেইন ও ট্রান্সফার বৈশিষ্ট্য লেখচিত্র থেকে ট্রান্সকনডাক্ট্যান্স নির্ণয়।',
  }),
  comingSoonEntry({
    id: 'ujt-characteristics',
    course: 'analog-electronics',
    englishName: 'UJT Characteristics',
    banglaName: 'UJT বৈশিষ্ট্য লেখচিত্র',
    descriptionBn: 'ইউনিজাংশন ট্রানজিস্টরের নেগেটিভ রেজিস্ট্যান্স অঞ্চল ও ইন্ট্রিনসিক অনুপাত নির্ণয়।',
  }),

  // 9. Modern Physics Lab · আধুনিক পদার্থবিজ্ঞান ল্যাব (6)
  comingSoonEntry({
    id: 'gm-counter-plateau',
    course: 'modern-physics',
    englishName: 'G-M Counter Plateau and Operating Voltage',
    banglaName: 'G-M কাউন্টার প্লাটো ও কার্যভোল্টেজ',
    descriptionBn: 'কাউন্ট রেট বনাম ভোল্টেজ লেখচিত্র থেকে প্লাটো অঞ্চল ও কার্যকর ভোল্টেজ নির্ণয়।',
  }),
  comingSoonEntry({
    id: 'gm-efficiency-beta',
    course: 'modern-physics',
    englishName: 'G-M Efficiency for Beta Counting',
    banglaName: 'বিটা গণনায় G-M কাউন্টারের দক্ষতা',
    descriptionBn: 'জ্ঞাত বিটা উৎসের বিপরীতে G-M টিউবের শনাক্তকরণ দক্ষতা নির্ণয়।',
  }),
  comingSoonEntry({
    id: 'inverse-square-law-gamma',
    course: 'modern-physics',
    englishName: 'Inverse Square Law for Gamma Rays',
    banglaName: 'গামা রশ্মির ব্যস্ত বর্গ সূত্র',
    descriptionBn: 'উৎস থেকে দূরত্বের সাথে গামা বিকিরণের তীব্রতা হ্রাসের সূত্র যাচাই।',
    formula: 'I ∝ 1 / d²',
  }),
  comingSoonEntry({
    id: 'gamma-absorption-coefficient',
    course: 'modern-physics',
    englishName: 'Gamma Absorption Coefficient',
    banglaName: 'গামা রশ্মির শোষণ গুণাঙ্ক',
    descriptionBn: 'শোষক পাতের পুরুত্ব বাড়িয়ে রৈখিক শোষণ গুণাঙ্ক ও অর্ধ-মান পুরুত্ব নির্ণয়।',
    formula: 'I = I₀e⁻μx',
  }),
  comingSoonEntry({
    id: 'beta-max-energy-foil',
    course: 'modern-physics',
    englishName: 'Beta Maximum Energy and Foil Thickness',
    banglaName: 'বিটা কণার সর্বোচ্চ শক্তি ও ফয়েল পুরুত্ব',
    descriptionBn: 'ধাতব ফয়েল শোষণ বক্ররেখা থেকে বিটা রশ্মির রেঞ্জ ও সর্বোচ্চ শক্তি নির্ণয়।',
  }),
  comingSoonEntry({
    id: 'e-by-m-electron',
    course: 'modern-physics',
    englishName: 'e/m of Electron',
    banglaName: 'ইলেকট্রনের আপেক্ষিক আধান e/m',
    descriptionBn: 'তড়িৎ ও চৌম্বক ক্ষেত্রে ইলেকট্রনের বৃত্তাকার পথ থেকে e/m অনুপাত নির্ণয়।',
    formula: 'e/m = 2V / (B²r²)',
  }),

  // 10. Computer Programming Lab · কম্পিউটার প্রোগ্রামিং ল্যাব (6)
  comingSoonEntry({
    id: 'programming-environment',
    course: 'computer-programming',
    englishName: 'Programming Environment',
    banglaName: 'প্রোগ্রামিং পরিবেশ পরিচিতি',
    descriptionBn: 'কম্পাইলার, এডিটর সেটআপ ও প্রথম প্রোগ্রাম লিখে রান করার অনুশীলন।',
  }),
  comingSoonEntry({
    id: 'io-library-functions',
    course: 'computer-programming',
    englishName: 'Input/Output and Library Functions',
    banglaName: 'ইনপুট/আউটপুট ও লাইব্রেরি ফাংশন',
    descriptionBn: 'ফরম্যাটেড ইনপুট-আউটপুট ও গাণিতিক লাইব্রেরি ফাংশন দিয়ে হিসাব সমাধান।',
  }),
  comingSoonEntry({
    id: 'selection-logic-functions',
    course: 'computer-programming',
    englishName: 'Selection Logic and Functions',
    banglaName: 'শর্তসাপেক্ষ লজিক ও ফাংশন',
    descriptionBn: 'if-else, switch এবং ইউজার-ডিফাইনড ফাংশন দিয়ে সমস্যার প্রোগ্রামিং।',
  }),
  comingSoonEntry({
    id: 'loops-array-string-pointer',
    course: 'computer-programming',
    englishName: 'Loops, Array, String, Pointer',
    banglaName: 'লুপ, অ্যারে, স্ট্রিং ও পয়েন্টার',
    descriptionBn: 'পুনরাবৃত্ত লুপ, ডেটা অ্যারে, স্ট্রিং প্রসেসিং ও মেমরি পয়েন্টার ব্যবহার।',
  }),
  comingSoonEntry({
    id: 'c-structure',
    course: 'computer-programming',
    englishName: 'Structure',
    banglaName: 'স্ট্রাকচার ডেটা টাইপ',
    descriptionBn: 'একাধিক ভিন্ন ডেটা একত্রে সংরক্ষণ ও প্রক্রিয়াকরণে স্ট্রাকচারের প্রয়োগ।',
  }),
  comingSoonEntry({
    id: 'text-file-handling',
    course: 'computer-programming',
    englishName: 'Text File Handling',
    banglaName: 'টেক্সট ফাইল পরিচালনা',
    descriptionBn: 'ফাইল থেকে পরীক্ষামূলক ডেটা পড়া, লেখা ও সংরক্ষণের প্রোগ্রাম অনুশীলন।',
  }),

  // 11. Digital Electronics Lab I · ডিজিটাল ইলেকট্রনিক্স ল্যাব ১ (8)
  comingSoonEntry({
    id: 'rc-wave-shaping-op-amp',
    course: 'digital-electronics-i',
    englishName: 'RC Wave Shaping and Op-Amp',
    banglaName: 'RC ওয়েভ শেপিং ও অপ-অ্যাম্প',
    descriptionBn: 'RC সার্কিট ও অপ-অ্যাম্পের মাধ্যমে তরঙ্গের আকৃতি পরিবর্তন পর্যবেক্ষণ।',
  }),
  comingSoonEntry({
    id: 'op-amp-inverting-cmrr',
    course: 'digital-electronics-i',
    englishName: 'Op-Amp Inverting/Non-Inverting and CMRR',
    banglaName: 'অপ-অ্যাম্প ইনভার্টিং/নন-ইনভার্টিং ও CMRR',
    descriptionBn: 'অপ-অ্যাম্প বিবর্ধকের ভোল্টেজ গেইন ও কমন-মোড রিজেকশন রেশিও পরিমাপ।',
    formula: 'Aᵥ = −R𝒻 / Rᵢₙ',
  }),
  comingSoonEntry({
    id: 'differentiator-integrator-summing',
    course: 'digital-electronics-i',
    englishName: 'Differentiator, Integrator, Summing Amplifier',
    banglaName: 'ডিফারেনশিয়েটর, ইন্টিগ্রেটর ও সামিং অ্যামপ্লিফায়ার',
    descriptionBn: 'অপ-অ্যাম্প ব্যবহার করে গাণিতিক অন্তরজ, সমাকলন ও যোগফল বর্তনী পরীক্ষা।',
  }),
  comingSoonEntry({
    id: 'pulse-generators-astable-monostable',
    course: 'digital-electronics-i',
    englishName: 'Pulse Generators: Astable and Monostable',
    banglaName: 'পালস জেনারেটর: অ্যাস্টেবল ও মনোস্টেবল',
    descriptionBn: 'মাল্টিভাইব্রেটর বর্তনী দিয়ে স্কয়ার ওয়েভ ও একক পালস তৈরি ও পরিমাপ।',
  }),
  comingSoonEntry({
    id: 'boolean-minimization-kmap',
    course: 'digital-electronics-i',
    englishName: 'Boolean Minimization and Karnaugh Map',
    banglaName: 'বুলিয়ান সরলীকরণ ও কার্নফ ম্যাপ',
    descriptionBn: 'কার্নফ ম্যাপ দিয়ে লজিক সমীকরণ সংক্ষেপ ও গেট বাস্তবায়ন যাচাই।',
  }),
  comingSoonEntry({
    id: 'combinational-logic-circuits',
    course: 'digital-electronics-i',
    englishName: 'Combinational Logic: Adders, Subtractors, Multiplexer, Encoder',
    banglaName: 'কম্বিনেশনাল লজিক বর্তনী',
    descriptionBn: 'অ্যাডার, সাবট্রাক্টর, মাল্টিপ্লেক্সার ও এনকোডারের ট্রুথ টেবিল পরীক্ষা।',
  }),
  comingSoonEntry({
    id: 'ic-555-timer',
    course: 'digital-electronics-i',
    englishName: 'IC-555 Timer',
    banglaName: 'IC-555 টাইমার',
    descriptionBn: 'IC-555 ব্যবহার করে অ্যাস্টেবল ও মনোস্টেবল মোডে পালস ও ডিউটি সাইকেল নির্ণয়।',
  }),
  comingSoonEntry({
    id: 'digital-logic-families',
    course: 'digital-electronics-i',
    englishName: 'Digital Logic Families',
    banglaName: 'ডিজিটাল লজিক ফ্যামিলি',
    descriptionBn: 'TTL ও CMOS গেটের ভোল্টেজ লেভেল, নয়েজ মার্জিন ও প্রপাগেশন ডিলে তুলনা।',
  }),

  // 12. Numerical Methods Lab · সংখ্যাগত পদ্ধতি ল্যাব (5)
  comingSoonEntry({
    id: 'matlab-equations-graphs',
    course: 'numerical-methods',
    englishName: 'MATLAB: Equations and Graphs',
    banglaName: 'MATLAB: সমীকরণ ও লেখচিত্র',
    descriptionBn: 'বীজগাণিতিক সমীকরণের মূল নির্ণয় ও দ্বি-মাত্রিক/ত্রি-মাত্রিক লেখচিত্র অঙ্কন।',
  }),
  comingSoonEntry({
    id: 'numerical-integrals-differentiation',
    course: 'numerical-methods',
    englishName: 'Integrals and Differentiation',
    banglaName: 'সংখ্যাগত সমাকলন ও অন্তরীকরণ',
    descriptionBn: 'ট্রাপিজয়ডাল ও সিম্পসন নিয়মে সমাকলন ও সসীম পার্থক্য অন্তরীকরণ।',
  }),
  comingSoonEntry({
    id: 'matrix-algebra',
    course: 'numerical-methods',
    englishName: 'Matrix Algebra',
    banglaName: 'ম্যাট্রিক্স বীজগণিত',
    descriptionBn: 'রৈখিক সমীকরণ জোট, বিপরীত ম্যাট্রিক্স ও আইগেনমান সংখ্যাগতভাবে সমাধান।',
  }),
  comingSoonEntry({
    id: 'ode-and-pde',
    course: 'numerical-methods',
    englishName: 'ODE and PDE',
    banglaName: 'সাধারণ ও আংশিক অন্তরক সমীকরণ',
    descriptionBn: 'রুঙ্গে-কুট্টা ও সসীম পার্থক্য পদ্ধতিতে অন্তরক সমীকরণের সমাধান।',
  }),
  comingSoonEntry({
    id: 'heat-and-wave-equation',
    course: 'numerical-methods',
    englishName: 'Heat and Wave Equation',
    banglaName: 'তাপ ও তরঙ্গ সমীকরণ',
    descriptionBn: 'এক-মাত্রিক তাপ পরিবহন ও তরঙ্গ সমীকরণের সংখ্যাগত সিমুলেশন ও বিশ্লেষণ।',
  }),

  // 13. Digital Electronics Lab II · ডিজিটাল ইলেকট্রনিক্স ল্যাব ২ (4)
  comingSoonEntry({
    id: 'sequential-logic-flip-flops',
    course: 'digital-electronics-ii',
    englishName: 'Sequential Logic and Flip-Flops',
    banglaName: 'সিকোয়েন্সিয়াল লজিক ও ফ্লিপ-ফ্লপ',
    descriptionBn: 'SR, JK, D ও T ফ্লিপ-ফ্লপের ক্লকড স্টেট পরিবর্তন ও ট্রুথ টেবিল যাচাই।',
  }),
  comingSoonEntry({
    id: 'digital-counters',
    course: 'digital-electronics-ii',
    englishName: 'Counters',
    banglaName: 'ডিজিটাল কাউন্টার',
    descriptionBn: 'রিপল ও সিঙ্ক্রোনাস কাউন্টার গঠন করে বাইনারি গণনা ধাপ পর্যবেক্ষণ।',
  }),
  comingSoonEntry({
    id: 'shift-registers',
    course: 'digital-electronics-ii',
    englishName: 'Shift Registers',
    banglaName: 'শিফট রেজিস্টার',
    descriptionBn: 'সিরিয়াল ও প্যারালাল ডেটা স্থানান্তরের জন্য শিফট রেজিস্টারের কার্যপ্রণালি।',
  }),
  comingSoonEntry({
    id: 'adc-and-dac',
    course: 'digital-electronics-ii',
    englishName: 'ADC and DAC',
    banglaName: 'অ্যানালগ-ডিজিটাল রূপান্তরকারী',
    descriptionBn: 'অ্যানালগ থেকে ডিজিটাল এবং ডিজিটাল থেকে অ্যানালগ রূপান্তরের নির্ভুলতা পরীক্ষা।',
  }),

  // 14. Solid State Physics Lab · কঠিন অবস্থা পদার্থবিজ্ঞান ল্যাব (7)
  comingSoonEntry({
    id: 'four-probe-germanium',
    course: 'solid-state-physics',
    englishName: 'Four-Probe Resistivity and Band Gap of Germanium',
    banglaName: 'ফোর-প্রোব রোধাঙ্ক ও জার্মেনিয়ামের ব্যান্ড গ্যাপ',
    descriptionBn: 'তাপমাত্রার সাথে রোধাঙ্ক পরিবর্তন মেপে জার্মেনিয়ামের নিষিদ্ধ ব্যান্ড গ্যাপ নির্ণয়।',
  }),
  comingSoonEntry({
    id: 'band-gap-semiconductor',
    course: 'solid-state-physics',
    englishName: 'Band Gap of Semiconductor',
    banglaName: 'অর্ধপরিবাহীর ব্যান্ড গ্যাপ',
    descriptionBn: 'রিভার্স স্যাচুরেশন কারেন্ট বনাম তাপমাত্রা থেকে অর্ধপরিবাহীর শক্তি ব্যবধান নির্ণয়।',
  }),
  comingSoonEntry({
    id: 'ferromagnetic-curie-temp',
    course: 'solid-state-physics',
    englishName: 'Ferromagnetic Curie Temperature',
    banglaName: 'ফেরোচৌম্বক কুরি তাপমাত্রা',
    descriptionBn: 'উত্তাপের ফলে চৌম্বক প্রবেশ্যতার পরিবর্তন মেপে কুরি তাপমাত্রা নির্ণয়।',
  }),
  comingSoonEntry({
    id: 'bh-curve-hysteresis',
    course: 'solid-state-physics',
    englishName: 'B-H Curve and Hysteresis Loop',
    banglaName: 'B-H বক্ররেখা ও হিস্টেরেসিস লুপ',
    descriptionBn: 'চৌম্বক পদার্থের হিস্টেরেসিস লুপ অঙ্কন করে শক্তি ক্ষয় ও রিটেন্টিভিটি নির্ণয়।',
  }),
  comingSoonEntry({
    id: 'hall-effect',
    course: 'solid-state-physics',
    englishName: 'Hall Effect',
    banglaName: 'হল প্রভাব',
    descriptionBn: 'হল ভোল্টেজ মেপে বাহকের ধরন, ঘনত্ব ও হল সহগ নির্ণয়।',
    formula: 'Rₕ = Vₕt / (IB)',
  }),
  comingSoonEntry({
    id: 'magnetoresistance',
    course: 'solid-state-physics',
    englishName: 'Magnetoresistance',
    banglaName: 'ম্যাগনেটোরেজিস্ট্যান্স',
    descriptionBn: 'চৌম্বক ক্ষেত্রের প্রভাবে অর্ধপরিবাহীর রোধ বৃদ্ধির শতকরা হার পরিমাপ।',
  }),
  comingSoonEntry({
    id: 'dielectric-constant-ferroelectric',
    course: 'solid-state-physics',
    englishName: 'Dielectric Constant of Ferroelectric Material',
    banglaName: 'ফেরোইলেকট্রিক পদার্থের পরাবৈদ্যুতিক ধ্রুবক',
    descriptionBn: 'তাপমাত্রার সাথে ধারকত্ব পরিবর্তন মেপে পরাবৈদ্যুতিক ধ্রুবক নির্ণয়।',
  }),

  // 15. Spectroscopy and Crystallography Lab · বর্ণালী ও কেলাসবিদ্যা ল্যাব (8)
  comingSoonEntry({
    id: 'xrd-indexing-cubic-crystal',
    course: 'spectroscopy-crystallography',
    englishName: 'XRD Indexing of Cubic Crystal',
    banglaName: 'ঘনক কেলাসের XRD ইনডেক্সিং',
    descriptionBn: 'এক্স-রে অপবর্তন পিক থেকে মিলার সূচক ও ল্যাটিস ধ্রুবক নির্ণয়।',
  }),
  comingSoonEntry({
    id: 'particle-size-scherrer',
    course: 'spectroscopy-crystallography',
    englishName: 'Particle Size by Scherrer Formula',
    banglaName: 'শেরার সূত্রে কণার আকার নির্ণয়',
    descriptionBn: 'XRD পিকের অর্ধ-উচ্চতা প্রস্থ থেকে ক্রিস্টালাইট কণার গড় আকার নির্ণয়।',
  }),
  comingSoonEntry({
    id: 'strain-williamson-hall',
    course: 'spectroscopy-crystallography',
    englishName: 'Strain by Williamson-Hall Plot',
    banglaName: 'উইলিয়ামসন-হল প্লটে বিকৃতি নির্ণয়',
    descriptionBn: 'উইলিয়ামসন-হল সরলরেখা বিশ্লেষণ করে ল্যাটিস বিকৃতি ও কণার আকার পৃথকীকরণ।',
  }),
  comingSoonEntry({
    id: 'heat-flow-phase-transitions',
    course: 'spectroscopy-crystallography',
    englishName: 'Heat Flow and Phase Transitions',
    banglaName: 'তাপ প্রবাহ ও দশা রূপান্তর',
    descriptionBn: 'তাপীয় বিশ্লেষণ বক্ররেখা থেকে গলন, কেলাসন ও দশা রূপান্তর শনাক্তকরণ।',
  }),
  comingSoonEntry({
    id: 'raman-spectra-force-constant',
    course: 'spectroscopy-crystallography',
    englishName: 'Raman Spectra and Force Constant',
    banglaName: 'রমন বর্ণালী ও বল ধ্রুবক',
    descriptionBn: 'রমন শিফট কম্পাঙ্ক থেকে অণুর বন্ধনের বল ধ্রুবক নির্ণয়।',
  }),
  comingSoonEntry({
    id: 'band-gap-tauc-plot',
    course: 'spectroscopy-crystallography',
    englishName: 'Band Gap by Tauc Plot',
    banglaName: 'টাউক প্লটে অপটিক্যাল ব্যান্ড গ্যাপ',
    descriptionBn: 'UV-Visible শোষণ ডেটা থেকে টাউক প্লট এঁকে অপটিক্যাল ব্যান্ড গ্যাপ নির্ণয়।',
  }),
  comingSoonEntry({
    id: 'ftir-force-constant',
    course: 'spectroscopy-crystallography',
    englishName: 'FTIR Force Constant',
    banglaName: 'FTIR বর্ণালী ও বল ধ্রুবক',
    descriptionBn: 'অবলোহিত শোষণ ব্যান্ডের তরঙ্গসংখ্যা থেকে কার্যকরী মূলক ও বল ধ্রুবক নির্ণয়।',
  }),
  comingSoonEntry({
    id: 'thin-film-thickness-uv-vis',
    course: 'spectroscopy-crystallography',
    englishName: 'Thin Film Thickness by UV-Visible Spectra',
    banglaName: 'UV-Visible বর্ণালীতে পাতলা ফিল্মের পুরুত্ব',
    descriptionBn: 'ব্যতিচার ফ্রিঞ্জ থেকে পাতলা ফিল্মের পুরুত্ব ও প্রতিসরাঙ্ক নির্ণয়।',
  }),
];

export type AppRoute = 'home' | 'not-found' | string;

export interface CourseSection<
  T extends Pick<
    ExperimentRegistryEntry,
    'course' | 'banglaName' | 'englishName' | 'descriptionBn' | 'title'
  > = ExperimentRegistryEntry
> {
  course: CourseDefinition;
  headline: string;
  sectionId: string;
  experiments: T[];
}

export function getReadyExperiments(): ExperimentRegistryEntry[] {
  return EXPERIMENTS_REGISTRY.filter((entry) => entry.status === 'ready');
}

export function getExperimentCounts(
  experiments: ExperimentRegistryEntry[] = EXPERIMENTS_REGISTRY
): { total: number; ready: number; comingSoon: number } {
  const ready = experiments.filter((entry) => entry.status === 'ready').length;
  return {
    total: experiments.length,
    ready,
    comingSoon: experiments.length - ready,
  };
}

export function getExperimentSlugs(): string[] {
  return getReadyExperiments().map((entry) => entry.id);
}

export function getExperimentById(id: string): ExperimentRegistryEntry | undefined {
  return EXPERIMENTS_REGISTRY.find((entry) => entry.id === id && entry.status === 'ready');
}

export function getAnyExperimentById(id: string): ExperimentRegistryEntry | undefined {
  return EXPERIMENTS_REGISTRY.find((entry) => entry.id === id);
}

export function getCourseSectionId(courseId: CourseId): string {
  return `course-${courseId}`;
}

export function getExperimentsByCourse(
  courseId: CourseId,
  experiments: ExperimentRegistryEntry[] = EXPERIMENTS_REGISTRY
): ExperimentRegistryEntry[] {
  return experiments.filter((entry) => entry.course === courseId);
}

/**
 * Filters experiments by English name, Bangla name, or Bangla description (case-insensitive).
 */
export function filterExperimentsByQuery<
  T extends Pick<
    ExperimentRegistryEntry,
    'banglaName' | 'englishName' | 'descriptionBn' | 'title'
  >
>(experiments: T[], query: string): T[] {
  const q = query.trim().toLowerCase();
  if (!q) return experiments;
  return experiments.filter(
    (entry) =>
      entry.englishName.toLowerCase().includes(q) ||
      entry.banglaName.toLowerCase().includes(q) ||
      entry.descriptionBn.toLowerCase().includes(q) ||
      entry.title.toLowerCase().includes(q)
  );
}

/**
 * Builds ordered course sections for the home page.
 * - When query is empty: returns all 15 courses in defined order.
 * - When query is non-empty: filters across all courses and hides empty courses.
 */
export function buildCourseSections<
  T extends Pick<
    ExperimentRegistryEntry,
    'course' | 'banglaName' | 'englishName' | 'descriptionBn' | 'title'
  >
>(
  courses: CourseDefinition[] = COURSES,
  experiments: T[],
  query = ''
): CourseSection<T>[] {
  const isSearching = query.trim().length > 0;
  const filtered = filterExperimentsByQuery(experiments, query);

  return courses
    .map((course) => ({
      course,
      headline: course.headline,
      sectionId: getCourseSectionId(course.id),
      experiments: filtered.filter((entry) => entry.course === course.id),
    }))
    .filter((section) => !isSearching || section.experiments.length > 0);
}

export function getExperimentRoute(id: string): string {
  const entry = getExperimentById(id);
  return entry?.route ?? '/';
}

export function buildDocumentTitle(route: AppRoute): string {
  if (route === 'home') {
    return `Honours Physics Practical Lab | ${SITE_TITLE}`;
  }
  if (route === 'not-found') {
    return `পৃষ্ঠাটি পাওয়া যায়নি (404) | ${SITE_TITLE}`;
  }
  const entry = getExperimentById(route);
  return entry
    ? `${entry.englishName} | ${SITE_TITLE}`
    : `পৃষ্ঠাটি পাওয়া যায়নি (404) | ${SITE_TITLE}`;
}
