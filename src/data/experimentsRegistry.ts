import React from 'react';
import { HOME_TEXTS } from './sharedTexts';

/**
 * Single site-wide title used across <title>, Home page, headers, and PDF reports.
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
  /** Legacy compatibility field (empty in English-only mode) */
  banglaName: string;
  /** Course headline (English only) */
  headline: string;
}

/**
 * Central ordered list of all 15 practical lab courses in study progression order.
 */
export const COURSES: CourseDefinition[] = [
  {
    id: 'mechanics-properties-of-matter',
    englishName: 'Mechanics and Properties of Matter Lab',
    banglaName: '',
    headline: 'Mechanics and Properties of Matter Lab',
  },
  {
    id: 'thermal-physics',
    englishName: 'Thermal Physics Lab',
    banglaName: '',
    headline: 'Thermal Physics Lab',
  },
  {
    id: 'electricity-magnetism',
    englishName: 'Electricity and Magnetism Lab',
    banglaName: '',
    headline: 'Electricity and Magnetism Lab',
  },
  {
    id: 'basic-electronics',
    englishName: 'Basic Electronics Lab',
    banglaName: '',
    headline: 'Basic Electronics Lab',
  },
  {
    id: 'optics-i',
    englishName: 'Optics Lab I',
    banglaName: '',
    headline: 'Optics Lab I',
  },
  {
    id: 'vibration-waves',
    englishName: 'Vibration and Waves Lab',
    banglaName: '',
    headline: 'Vibration and Waves Lab',
  },
  {
    id: 'optics-ii',
    englishName: 'Optics Lab II',
    banglaName: '',
    headline: 'Optics Lab II',
  },
  {
    id: 'analog-electronics',
    englishName: 'Analog Electronics Lab',
    banglaName: '',
    headline: 'Analog Electronics Lab',
  },
  {
    id: 'modern-physics',
    englishName: 'Modern Physics Lab',
    banglaName: '',
    headline: 'Modern Physics Lab',
  },
  {
    id: 'computer-programming',
    englishName: 'Computer Programming Lab',
    banglaName: '',
    headline: 'Computer Programming Lab',
  },
  {
    id: 'digital-electronics-i',
    englishName: 'Digital Electronics Lab I',
    banglaName: '',
    headline: 'Digital Electronics Lab I',
  },
  {
    id: 'numerical-methods',
    englishName: 'Numerical Methods Lab',
    banglaName: '',
    headline: 'Numerical Methods Lab',
  },
  {
    id: 'digital-electronics-ii',
    englishName: 'Digital Electronics Lab II',
    banglaName: '',
    headline: 'Digital Electronics Lab II',
  },
  {
    id: 'solid-state-physics',
    englishName: 'Solid State Physics Lab',
    banglaName: '',
    headline: 'Solid State Physics Lab',
  },
  {
    id: 'spectroscopy-crystallography',
    englishName: 'Spectroscopy and Crystallography Lab',
    banglaName: '',
    headline: 'Spectroscopy and Crystallography Lab',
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
  /** Legacy compatibility field (empty in English-only mode) */
  banglaName: string;
  /** One-line clear English description shown on the home page card */
  descriptionEn: string;
  /** Alias of descriptionEn for backward compatibility */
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
  descriptionEn: string;
  formula?: string;
  component: React.LazyExoticComponent<React.FC<ExperimentPageProps>>;
}): ExperimentRegistryEntry {
  return {
    ...entry,
    banglaName: '',
    descriptionBn: entry.descriptionEn,
    status: 'ready',
    route: `/${entry.id}`,
    title: entry.englishName,
  };
}

function comingSoonEntry(entry: {
  id: string;
  course: CourseId;
  englishName: string;
  descriptionEn: string;
  formula?: string;
}): ExperimentRegistryEntry {
  return {
    ...entry,
    banglaName: '',
    descriptionBn: entry.descriptionEn,
    status: 'coming-soon',
    title: entry.englishName,
  };
}

/**
 * SINGLE CENTRAL REGISTRY OF ALL 98 EXPERIMENTS ACROSS ALL 15 COURSES.
 * Home page course sections, cards, counts badge, search filtering, routes,
 * copy-link share URLs, and dynamic page titles are ALL generated from this list.
 */
export const EXPERIMENTS_REGISTRY: ExperimentRegistryEntry[] = [
  // 1. Mechanics and Properties of Matter Lab (9)
  readyEntry({
    id: 'measuring-instruments',
    course: 'mechanics-properties-of-matter',
    englishName: 'Measuring Instruments',
    descriptionEn: 'Practice accurate readings with Slide Calipers, Screw Gauge, Spherometer, and AVO Meter.',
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
    descriptionEn: 'Measure oscillation periods of a drilled metal bar to find g and radius of gyration k.',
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
    descriptionEn: 'Match periods about two knife edges to find g from the equivalent pendulum length.',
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
    descriptionEn: 'Measure fall time and revolution counts of a falling weight to find moment of inertia I.',
    formula: 'I = mr²(gt²/2h − 1)·n₂/(n₁+n₂)',
    component: React.lazy(() =>
      import('../pages/FlywheelPage').then((m) => ({
        default: m.FlywheelPage,
      }))
    ),
  }),
  readyEntry({
    id: 'youngs-modulus-bending',
    course: 'mechanics-properties-of-matter',
    englishName: "Young's Modulus by Bending of a Beam",
    descriptionEn: "Measure central depression of a loaded rectangular beam on knife edges to find Young's modulus Y.",
    formula: 'δ = WL³ / (48YI) | I = bd³ / 12',
    component: React.lazy(() =>
      import('../pages/YoungsModulusBendingPage').then((m) => ({
        default: m.YoungsModulusBendingPage,
      }))
    ),
  }),
  readyEntry({
    id: 'searles-apparatus',
    course: 'mechanics-properties-of-matter',
    englishName: "Elastic Constants by Searle's Apparatus",
    descriptionEn: "Measure wire extension and torsion period to find Young's modulus, rigidity, and Poisson's ratio.",
    formula: 'Y = MgL / (πr²e)',
    component: React.lazy(() =>
      import('../pages/SearlesApparatusPage').then((m) => ({
        default: m.SearlesApparatusPage,
      }))
    ),
  }),
  readyEntry({
    id: 'surface-tension-water-capillary',
    course: 'mechanics-properties-of-matter',
    englishName: 'Surface Tension of Water by Capillary Rise',
    descriptionEn: 'Measure the rise of water inside a fine capillary tube to determine surface tension.',
    formula: 'T = (r h ρ g) / (2 cos θ)',
    component: React.lazy(() =>
      import('../pages/CapillaryRisePage').then((m) => ({
        default: m.CapillaryRisePage,
      }))
    ),
  }),
  readyEntry({
    id: 'surface-tension-mercury-quincke',
    course: 'mechanics-properties-of-matter',
    englishName: "Surface Tension of Mercury by Quincke's Method",
    descriptionEn: 'Measure the profile height of a large mercury drop to find surface tension and contact angle.',
    formula: 'T = ρgh² / [4 sin²(θ/2)]',
    component: React.lazy(() =>
      import('../pages/QuinckeMercuryPage').then((m) => ({
        default: m.QuinckeMercuryPage,
      }))
    ),
  }),
  readyEntry({
    id: 'coefficient-of-viscosity-capillary',
    course: 'mechanics-properties-of-matter',
    englishName: "Viscosity of Water by Capillary Tube (Poiseuille's Method)",
    descriptionEn: "Measure steady water flow rate under a constant pressure head to find water's coefficient of viscosity.",
    formula: 'η = πr⁴ρght / (8Vℓ)',
    component: React.lazy(() =>
      import('../pages/PoiseuilleViscosityPage').then((m) => ({
        default: m.PoiseuilleViscosityPage,
      }))
    ),
  }),

  // 2. Thermal Physics Lab (7)
  readyEntry({
    id: 'thermal-conductivity-copper-searle',
    course: 'thermal-physics',
    englishName: "Thermal Conductivity of Copper by Searle's Method",
    descriptionEn: 'Heat a lagged copper bar with steam and collect cooling water to measure thermal conductivity K.',
    formula: 'K = m·s·(θ₂ − θ₁)·L / [A·(T₁ − T₂)·t]',
    component: React.lazy(() =>
      import('../pages/SearleCopperPage').then((m) => ({
        default: m.SearleCopperPage,
      }))
    ),
  }),
  readyEntry({
    id: 'lees-disc',
    course: 'thermal-physics',
    englishName: "Thermal Conductivity of Bad Conductor by Lee's Method",
    descriptionEn: "Use steady-state temperatures and a cooling curve to find a poor conductor's thermal conductivity.",
    formula: 'K = m·s·(dT/dt)·d / [A(T₁ − T₂)]',
    component: React.lazy(() =>
      import('../pages/LeesDiscPage').then((m) => ({
        default: m.LeesDiscPage,
      }))
    ),
  }),
  readyEntry({
    id: 'platinum-resistance-thermometer',
    course: 'thermal-physics',
    englishName: 'Platinum Resistance Thermometer',
    descriptionEn: 'Balance a Callendar-Griffiths bridge across ice, steam, and unknown baths to find temperature and α.',
    formula: 't = 100(Rₜ − R₀)/(R₁₀₀ − R₀) | α = slope / R₀',
    component: React.lazy(() =>
      import('../pages/PlatinumThermometerPage').then((m) => ({
        default: m.PlatinumThermometerPage,
      }))
    ),
  }),
  readyEntry({
    id: 'thermo-emf-thermocouple',
    course: 'thermal-physics',
    englishName: 'Thermo-emf of a Thermocouple',
    descriptionEn: 'Heat a Copper-Constantan junction against an ice bath to fit E = a·t + b·t² and find Seebeck slope.',
    formula: 'E = a·t + b·t² | S = dE/dt = a + 2b·t',
    component: React.lazy(() =>
      import('../pages/ThermoEmfPage').then((m) => ({
        default: m.ThermoEmfPage,
      }))
    ),
  }),
  readyEntry({
    id: 'calibration-thermocouple-neutral-temp',
    course: 'thermal-physics',
    englishName: 'Thermocouple Calibration and Neutral Temperature',
    descriptionEn: 'Plot thermo-emf against temperature to calibrate a thermocouple and find neutral temperature.',
    formula: 'E = a·t − b·t² | tₙ = a / (2b) | tᵢ = 2tₙ',
    component: React.lazy(() =>
      import('../pages/ThermocoupleNeutralPage').then((m) => ({
        default: m.ThermocoupleNeutralPage,
      }))
    ),
  }),
  readyEntry({
    id: 'coefficient-of-linear-expansion',
    course: 'thermal-physics',
    englishName: 'Coefficient of Linear Expansion',
    descriptionEn:
      'Heat a metal rod in a steam jacket and measure its expansion with a micrometer or spherometer to find α.',
    formula: 'α = ΔL / (L₀·ΔT)',
    component: React.lazy(() =>
      import('../pages/LinearExpansionPage').then((m) => ({
        default: m.LinearExpansionPage,
      }))
    ),
  }),
  readyEntry({
    id: 'specific-heat-calorimeter',
    course: 'thermal-physics',
    englishName: 'Specific Heat of a Solid by Method of Mixtures',
    descriptionEn:
      'Drop heated metal pieces into calorimeter water to measure equilibrium temperature and find specific heat s.',
    formula: 's = (m_w + W)(θ − θ₁) / [m_m(θ₂ − θ)]',
    component: React.lazy(() =>
      import('../pages/SpecificHeatCalorimeterPage').then((m) => ({
        default: m.SpecificHeatCalorimeterPage,
      }))
    ),
  }),
  readyEntry({
    id: 'stefan-boltzmann-law',
    course: 'thermal-physics',
    englishName: 'Stefan-Boltzmann Law',
    descriptionEn:
      'Measure steady-state electrical power P = V·I of a glowing emitter in an evacuated chamber across absolute temperatures to plot log₁₀(P) vs log₁₀(T), verify P ∝ T⁴, and find σ.',
    formula: 'P = εσA(T⁴ − T₀⁴) · log₁₀(P) = 4 log₁₀(T) + C',
    component: React.lazy(() =>
      import('../pages/StefanBoltzmannPage').then((m) => ({
        default: m.StefanBoltzmannPage,
      }))
    ),
  }),
  readyEntry({
    id: 'thermistor-temperature-coefficient',
    course: 'thermal-physics',
    englishName: 'Thermistor Temperature Coefficient',
    descriptionEn:
      'Measure NTC thermistor resistance across water-bath temperatures, plot ln(R) vs 1000/T, and determine material constant B and temperature coefficient α = −B/T².',
    formula: 'R = R₀ exp[B(1/T − 1/T₀)] · α = −B / T²',
    component: React.lazy(() =>
      import('../pages/ThermistorTempPage').then((m) => ({
        default: m.ThermistorTempPage,
      }))
    ),
  }),

  // 3. Electricity and Magnetism Lab (6)
  readyEntry({
    id: 'ohms-law',
    course: 'electricity-magnetism',
    englishName: "Verification of Ohm's Law",
    descriptionEn:
      "Vary circuit current with a rheostat, measure voltage and current across a selectable resistor, and verify V = IR from the V vs I straight-line graph.",
    formula: 'V = IR',
    component: React.lazy(() =>
      import('../pages/OhmsLawPage').then((m) => ({
        default: m.OhmsLawPage,
      }))
    ),
  }),
  readyEntry({
    id: 'kirchhoffs-laws',
    course: 'electricity-magnetism',
    englishName: "Verification of Kirchhoff's Laws",
    descriptionEn:
      "Measure branch currents I₁, I₂, I₃ and loop voltages in a two-loop DC circuit with two batteries and three resistors to verify KCL and KVL.",
    formula: 'I₁ = I₂ + I₃, ΣV = 0',
    component: React.lazy(() =>
      import('../pages/KirchhoffsLawsPage').then((m) => ({
        default: m.KirchhoffsLawsPage,
      }))
    ),
  }),
  readyEntry({
    id: 'meter-bridge',
    course: 'electricity-magnetism',
    englishName: 'Meter Bridge',
    descriptionEn: 'Locate the null balance point on a 100 cm wire to determine an unknown resistance X.',
    formula: 'X = S · ℓ / (100 − ℓ)',
    component: React.lazy(() =>
      import('../pages/MeterBridgePage').then((m) => ({
        default: m.MeterBridgePage,
      }))
    ),
  }),
  readyEntry({
    id: 'specific-resistance-wire',
    course: 'electricity-magnetism',
    englishName: 'Specific Resistance of a Wire by Meter Bridge',
    descriptionEn:
      'Measure wire diameter with a screw gauge and resistance across lengths on a meter bridge to determine resistivity ρ from the R vs L slope.',
    formula: 'ρ = R·A / L | A = πd² / 4',
    component: React.lazy(() =>
      import('../pages/SpecificResistancePage').then((m) => ({
        default: m.SpecificResistancePage,
      }))
    ),
  }),
  readyEntry({
    id: 'post-office-box',
    course: 'electricity-magnetism',
    englishName: 'Resistance by Post Office Box',
    descriptionEn:
      'Use a Wheatstone bridge resistance box with selectable P and Q ratio plugs (10, 100, 1000 Ω) and rheostat arm R to determine an unknown resistance X.',
    formula: 'X = R · Q / P',
    component: React.lazy(() =>
      import('../pages/PostOfficeBoxPage').then((m) => ({
        default: m.PostOfficeBoxPage,
      }))
    ),
  }),
  readyEntry({
    id: 'millikans-oil-drop',
    course: 'electricity-magnetism',
    englishName: 'Millikan Oil Drop Experiment',
    descriptionEn:
      'Measure terminal fall time of oil droplets under Stokes law and balance them with an electric field to verify charge quantization and find e.',
    formula: 'q = mgd / V = n·e',
    component: React.lazy(() =>
      import('../pages/MillikanOilDropPage').then((m) => ({
        default: m.MillikanOilDropPage,
      }))
    ),
  }),
  readyEntry({
    id: 'dielectric-constant-capacitor',
    course: 'electricity-magnetism',
    englishName: 'Dielectric Constant by Capacitor',
    descriptionEn:
      'Measure parallel-plate capacitance without (C₀) and with a dielectric slab (C) across micrometer separations d using an LCR meter, plot C versus 1/d, and determine K = C / C₀.',
    formula: 'K = C / C₀ | C = K ε₀ A / d | K_slope = m / m₀',
    component: React.lazy(() =>
      import('../pages/DielectricCapacitorPage').then((m) => ({
        default: m.DielectricCapacitorPage,
      }))
    ),
  }),
  readyEntry({
    id: 'magnetic-field-solenoid-hall-probe',
    course: 'electricity-magnetism',
    englishName: 'Magnetic Field of Solenoid by Hall Probe',
    descriptionEn:
      'Map the axial magnetic field profile B(x) inside and outside a finite solenoid and sweep centre field B vs current I using a calibrated Hall probe and digital Gaussmeter.',
    formula: 'B_centre = μ₀ n I | B(x) finite solenoid',
    component: React.lazy(() =>
      import('../pages/SolenoidHallPage').then((m) => ({
        default: m.SolenoidHallPage,
      }))
    ),
  }),

  // 4. Basic Electronics Lab (7)
  readyEntry({
    id: 'electronics-instrumentation',
    course: 'basic-electronics',
    englishName: 'Basic Electronics Instrumentation',
    descriptionEn:
      'Operate a digital multimeter, DC power supply, function generator, and oscilloscope from zero; measure period T and peak voltage from screen divisions to verify f = 1/T.',
    formula: 'f = 1 / T | V_p = N_v × (V/div) | T = N_h × (Time/div)',
    component: React.lazy(() =>
      import('../pages/ElectronicsInstrumentationPage').then((m) => ({
        default: m.ElectronicsInstrumentationPage,
      }))
    ),
  }),
  readyEntry({
    id: 'iv-si-diode',
    course: 'basic-electronics',
    englishName: 'V-I Characteristics of a Silicon Diode',
    descriptionEn:
      'Plot forward and reverse current-voltage curves of a silicon p-n junction diode using a rheostat potential divider, find knee voltage and dynamic resistance from the slope, and measure reverse saturation current.',
    formula: 'r_d = ΔV / ΔI | V_knee (x-intercept) | R_dc = V / I',
    component: React.lazy(() =>
      import('../pages/SiliconDiodePage').then((m) => ({
        default: m.SiliconDiodePage,
      }))
    ),
  }),
  readyEntry({
    id: 'iv-zener-diode',
    course: 'basic-electronics',
    englishName: 'V-I Characteristics of a Zener Diode',
    descriptionEn:
      'Plot forward and reverse current-voltage curves of a silicon Zener diode using a rheostat potential divider and protection resistor, find Zener breakdown voltage V_Z and dynamic breakdown resistance from the slope, and respect the maximum power rating.',
    formula: 'r_z = ΔV / ΔI | V_Z (breakdown) | P = V × I ≤ P_max',
    component: React.lazy(() =>
      import('../pages/ZenerDiodePage').then((m) => ({
        default: m.ZenerDiodePage,
      }))
    ),
  }),
  readyEntry({
    id: 'half-wave-rectifier',
    course: 'basic-electronics',
    englishName: 'Half-Wave Rectifier',
    descriptionEn:
      'Observe single-diode AC to pulsating DC conversion on a dual-trace oscilloscope with selectable capacitor filter, measure DC output voltage V_dc, ripple factor, and efficiency across distinct input voltages, and plot V_dc versus input voltage.',
    formula: 'V_dc = V_p / π | γ = V_r(rms) / V_dc | η = (P_dc / P_ac) × 100%',
    component: React.lazy(() =>
      import('../pages/HalfWaveRectifierPage').then((m) => ({
        default: m.HalfWaveRectifierPage,
      }))
    ),
  }),
  readyEntry({
    id: 'full-wave-rectifier',
    course: 'basic-electronics',
    englishName: 'Full-Wave Rectifier',
    descriptionEn:
      'Compare Centre-Tapped (2-diode) and Bridge (4-diode) full-wave rectifiers on a dual-trace oscilloscope with selectable capacitor filter, measure V_dc, ripple factor, and efficiency, plot V_dc versus input voltage, and compare with a half-wave rectifier.',
    formula: 'V_dc = 2 V_p / π | γ = V_r(rms) / V_dc | η = (P_dc / P_ac) × 100%',
    component: React.lazy(() =>
      import('../pages/FullWaveRectifierPage').then((m) => ({
        default: m.FullWaveRectifierPage,
      }))
    ),
  }),
  readyEntry({
    id: 'transistor-characteristics',
    course: 'basic-electronics',
    englishName: 'Transistor Characteristics (CE Configuration)',
    descriptionEn:
      'Measure common-emitter input characteristics (I_B vs V_BE) and output family curves (I_C vs V_CE) of a silicon NPN transistor across at least three distinct base currents, and determine DC and AC current gain β safely within device ratings.',
    formula: 'β_dc = I_C / I_B | β_ac = ΔI_C / ΔI_B | r_i = ΔV_BE / ΔI_B',
    component: React.lazy(() =>
      import('../pages/TransistorCharacteristicsPage').then((m) => ({
        default: m.TransistorCharacteristicsPage,
      }))
    ),
  }),
  readyEntry({
    id: 'transistor-amplifier',
    course: 'basic-electronics',
    englishName: 'Transistor Amplifier',
    descriptionEn:
      'Measure voltage gain A_v = V_out/V_in and 180° phase inversion of a single-stage CE transistor amplifier on a dual-trace oscilloscope across at least five frequencies, plot gain versus frequency, and determine bandwidth from the −3 dB cutoff points.',
    formula: 'A_v = V_out / V_in | BW = f_H − f_L (−3 dB)',
    component: React.lazy(() =>
      import('../pages/TransistorAmplifierPage').then((m) => ({
        default: m.TransistorAmplifierPage,
      }))
    ),
  }),
  readyEntry({
    id: 'solar-cell-characteristics',
    course: 'basic-electronics',
    englishName: 'Solar Cell Characteristics',
    descriptionEn:
      'Trace illuminated silicon solar cell I–V and P–V characteristic curves across load resistances to determine V_oc, I_sc, P_max, fill factor FF, and conversion efficiency η.',
    formula: 'P = V·I · FF = P_max / (V_oc·I_sc) · η = P_max / P_in',
    component: React.lazy(() =>
      import('../pages/SolarCellPage').then((m) => ({
        default: m.SolarCellPage,
      }))
    ),
  }),

  // 5. Optics Lab I (7)
  readyEntry({
    id: 'spectrometer-setup',
    course: 'optics-i',
    englishName: 'Spectrometer Setup and Adjustment',
    descriptionEn:
      'Learn optical spectrometer parts from zero, focus the eyepiece, telescope, and collimator for parallel rays, level the prism table with a spirit bubble, and practice reading hidden circular vernier scale angles.',
    formula: "VC = 1' (0.0167°) | Angle = MSR + VSR × VC",
    component: React.lazy(() =>
      import('../pages/SpectrometerSetupPage').then((m) => ({
        default: m.SpectrometerSetupPage,
      }))
    ),
  }),
  readyEntry({
    id: 'refractive-index-prism',
    course: 'optics-i',
    englishName: 'Refractive Index of a Prism',
    descriptionEn:
      'Measure prism angle A by the reflection method and minimum deviation D_m by rotating the prism table with selectable light sources, plot deviation versus incidence angle with D_m marked, and compute refractive index μ.',
    formula: 'A = |T₂ − T₁|/2 | μ = sin[(A + D_m)/2] / sin(A/2)',
    component: React.lazy(() =>
      import('../pages/RefractiveIndexPrismPage').then((m) => ({
        default: m.RefractiveIndexPrismPage,
      }))
    ),
  }),
  readyEntry({
    id: 'dispersive-power-prism',
    course: 'optics-i',
    englishName: 'Dispersive Power of a Prism',
    descriptionEn:
      'Measure minimum deviation for Red, Yellow, and Violet spectral lines on the same optical glass prism to obtain μ_r, μ_y, and μ_v, plot μ versus wavelength λ, and determine dispersive power ω.',
    formula: 'ω = (μ_v − μ_r) / (μ_y − 1)',
    component: React.lazy(() =>
      import('../pages/DispersivePowerPrismPage').then((m) => ({
        default: m.DispersivePowerPrismPage,
      }))
    ),
  }),
  readyEntry({
    id: 'wavelength-biprism',
    course: 'optics-i',
    englishName: 'Wavelength by Biprism',
    descriptionEn:
      "Measure interference fringe width with Fresnel's biprism and virtual source separation by the convex lens displacement method to determine light wavelength.",
    formula: 'λ = βd / D',
    component: React.lazy(() =>
      import('../pages/BiprismWavelengthPage').then((m) => ({
        default: m.BiprismWavelengthPage,
      }))
    ),
  }),
  readyEntry({
    id: 'newtons-rings-radius',
    course: 'optics-i',
    englishName: "Newton's Rings: Radius of Curvature",
    descriptionEn:
      "Measure dark Newton's ring diameters with sodium light (λ = 589 nm) and plot D_n² versus ring number n to determine the radius of curvature R of a plano-convex lens.",
    formula: 'D_n² = 4 n λ R',
    component: React.lazy(() =>
      import('../pages/NewtonsRingsRadiusPage').then((m) => ({
        default: m.NewtonsRingsRadiusPage,
      }))
    ),
  }),
  readyEntry({
    id: 'newtons-rings-wavelength',
    course: 'optics-i',
    englishName: "Newton's Rings: Sodium Wavelength",
    descriptionEn:
      "Use a plano-convex lens of known radius of curvature R and measure dark Newton's ring diameters to determine the wavelength of sodium light.",
    formula: 'λ = (Dₙ₊ₚ² − Dₙ²) / (4pR)',
    component: React.lazy(() =>
      import('../pages/NewtonsRingsWavelengthPage').then((m) => ({
        default: m.NewtonsRingsWavelengthPage,
      }))
    ),
  }),
  readyEntry({
    id: 'specific-rotation-polarimeter',
    course: 'optics-i',
    englishName: 'Polarimeter: Specific Rotation',
    descriptionEn:
      'Match the Laurent half-shade polarimeter for distilled water and sugar solutions to plot rotation θ versus concentration c and find specific rotation [α].',
    formula: '[α] = θ / (l·c)',
    component: React.lazy(() =>
      import('../pages/PolarimeterPage').then((m) => ({
        default: m.PolarimeterPage,
      }))
    ),
  }),

  // 6. Vibration and Waves Lab (6)
  readyEntry({
    id: 'spring-constant-effective-mass',
    course: 'vibration-waves',
    englishName: 'Spring Constant and Effective Mass',
    descriptionEn:
      'Time 20 vertical oscillations across distinct added masses and plot T² versus m to determine spring constant k and effective mass m_eff.',
    formula: 'T² = (4π² / k)(m + m_eff)',
    component: React.lazy(() =>
      import('../pages/SpringConstantPage').then((m) => ({
        default: m.SpringConstantPage,
      }))
    ),
  }),
  readyEntry({
    id: 'sonometer',
    course: 'vibration-waves',
    englishName: 'Sonometer',
    descriptionEn: 'Find resonance lengths of a stretched wire to verify transverse vibration laws and fork frequency.',
    formula: 'n = (1 / 2ℓ)√(T / μ)',
    component: React.lazy(() =>
      import('../pages/SonometerPage').then((m) => ({
        default: m.SonometerPage,
      }))
    ),
  }),
  readyEntry({
    id: 'meldes-experiment',
    course: 'vibration-waves',
    englishName: "Melde's Experiment",
    descriptionEn:
      'Form transverse and longitudinal standing-wave loops on a stretched thread to determine the frequency of an electrically maintained tuning fork.',
    formula: 'f = (p / 2l)√(mg / μ)',
    component: React.lazy(() =>
      import('../pages/MeldesExperimentPage').then((m) => ({
        default: m.MeldesExperimentPage,
      }))
    ),
  }),
  readyEntry({
    id: 'standing-waves-harmonics',
    course: 'vibration-waves',
    englishName: 'Standing Waves and Harmonics',
    descriptionEn:
      'Excite fundamental and higher harmonic modes on a stretched string to verify f_n = n f₁ and determine fundamental frequency and linear mass density μ.',
    formula: 'f_n = (n / 2L)√(T / μ)',
    component: React.lazy(() =>
      import('../pages/StandingWavesPage').then((m) => ({
        default: m.StandingWavesPage,
      }))
    ),
  }),
  readyEntry({
    id: 'lissajous-figure',
    course: 'vibration-waves',
    englishName: 'Lissajous Figures',
    descriptionEn:
      'Determine frequency ratios and phase difference from stationary Lissajous patterns on an oscilloscope in X–Y mode.',
    formula: 'f_y / f_x = n_x / n_y',
    component: React.lazy(() =>
      import('../pages/LissajousFigurePage').then((m) => ({
        default: m.LissajousFigurePage,
      }))
    ),
  }),
  readyEntry({
    id: 'doppler-effect-ultrasonic',
    course: 'vibration-waves',
    englishName: 'Doppler Effect with Ultrasonic Waves',
    descriptionEn:
      'Measure approaching and receding ultrasonic frequency shifts on a motorized track to verify Doppler equations and determine the speed of sound in air.',
    formula: "f' = f₀ · v / (v ∓ v_s)",
    component: React.lazy(() =>
      import('../pages/DopplerUltrasonicPage').then((m) => ({
        default: m.DopplerUltrasonicPage,
      }))
    ),
  }),
  readyEntry({
    id: 'ultrasonic-velocity-liquid',
    course: 'vibration-waves',
    englishName: 'Ultrasonic Velocity in Liquid',
    descriptionEn:
      'Locate successive standing-wave detector current maxima with a micrometer reflector in an ultrasonic interferometer cell to determine liquid wavelength λ and velocity v = fλ.',
    formula: 'Δx = λ / 2 | λ = 2Δx | v = f · λ',
    component: React.lazy(() =>
      import('../pages/UltrasonicLiquidPage').then((m) => ({
        default: m.UltrasonicLiquidPage,
      }))
    ),
  }),

  // 7. Optics Lab II (4)
  readyEntry({
    id: 'youngs-double-slit',
    course: 'optics-ii',
    englishName: "Young's Double Slit",
    descriptionEn:
      'Measure double-slit interference fringe positions with a micrometer eyepiece on an optical bench to find fringe width β and determine the wavelength of monochromatic light.',
    formula: 'λ = βd / D',
    component: React.lazy(() =>
      import('../pages/YoungsDoubleSlitPage').then((m) => ({
        default: m.YoungsDoubleSlitPage,
      }))
    ),
  }),
  readyEntry({
    id: 'resolving-power-grating',
    course: 'optics-ii',
    englishName: 'Resolving Power of Grating',
    descriptionEn:
      'Measure diffraction angles of the sodium yellow doublet across spectral orders using a plane diffraction grating and spectrometer to determine resolving power R = λ/Δλ = mN.',
    formula: 'R = λ / Δλ = mN',
    component: React.lazy(() =>
      import('../pages/ResolvingPowerGratingPage').then((m) => ({
        default: m.ResolvingPowerGratingPage,
      }))
    ),
  }),
  readyEntry({
    id: 'single-slit-diffraction',
    course: 'optics-ii',
    englishName: 'Single Slit Diffraction',
    descriptionEn:
      'Measure symmetric Fraunhofer dark minima positions across orders for a known slit width and screen distance to determine the wavelength of monochromatic light.',
    formula: 'a sin θ = mλ',
    component: React.lazy(() =>
      import('../pages/SingleSlitDiffractionPage').then((m) => ({
        default: m.SingleSlitDiffractionPage,
      }))
    ),
  }),
  readyEntry({
    id: 'michelson-interferometer',
    course: 'optics-ii',
    englishName: 'Michelson Interferometer',
    descriptionEn:
      'Count circular Haidinger fringe shifts as the movable mirror translates via micrometer screw to determine the wavelength of monochromatic light.',
    formula: 'λ = 2d / N',
    component: React.lazy(() =>
      import('../pages/MichelsonInterferometerPage').then((m) => ({
        default: m.MichelsonInterferometerPage,
      }))
    ),
  }),
  readyEntry({
    id: 'laser-wavelength-diffraction-grating',
    course: 'optics-ii',
    englishName: 'Laser Wavelength by Diffraction Grating',
    descriptionEn:
      'Project a laser beam through a transmission diffraction grating onto a graduated screen, measure bright-spot positions y across orders m, plot sin θ vs m, and determine laser wavelength λ.',
    formula: 'd = 1 / N | tan θ = y / L | d sin θ = m λ',
    component: React.lazy(() =>
      import('../pages/LaserGratingPage').then((m) => ({
        default: m.LaserGratingPage,
      }))
    ),
  }),

  // 8. Analog Electronics Lab (8)
  readyEntry({
    id: 'transistor-ce-hybrid-params',
    course: 'analog-electronics',
    englishName: 'Transistor CE Characteristics and Hybrid Parameters',
    descriptionEn:
      'Measure common-emitter output and input characteristic curve families of an NPN transistor to extract small-signal hybrid parameters h_fe, h_ie, and h_oe.',
    formula: 'h_fe = ΔI_C/ΔI_B · h_ie = ΔV_BE/ΔI_B · h_oe = ΔI_C/ΔV_CE',
    component: React.lazy(() =>
      import('../pages/TransistorHybridParamsPage').then((m) => ({
        default: m.TransistorHybridParamsPage,
      }))
    ),
  }),
  readyEntry({
    id: 'af-amplifier',
    course: 'analog-electronics',
    englishName: 'AF Amplifier',
    descriptionEn:
      'Measure voltage gain and semi-log frequency response of a common-emitter audio-frequency amplifier to find midband gain, −3 dB cutoffs, and bandwidth.',
    formula: 'A_v = V_out / V_in · Gain (dB) = 20 log₁₀(A_v) · BW = f_H − f_L',
    component: React.lazy(() =>
      import('../pages/AfAmplifierPage').then((m) => ({
        default: m.AfAmplifierPage,
      }))
    ),
  }),
  readyEntry({
    id: 'phase-shift-oscillator',
    course: 'analog-electronics',
    englishName: 'Phase Shift Oscillator',
    descriptionEn:
      'Measure the sinusoidal output period of a three-section RC phase-shift oscillator for varied R and C values and verify f = 1 / (2π R C √6).',
    formula: 'f = 1 / (2π R C √6) · f = 1 / T',
    component: React.lazy(() =>
      import('../pages/PhaseShiftOscillatorPage').then((m) => ({
        default: m.PhaseShiftOscillatorPage,
      }))
    ),
  }),
  readyEntry({
    id: 'hartley-colpitts-oscillator',
    course: 'analog-electronics',
    englishName: 'Hartley and Colpitts Oscillator',
    descriptionEn:
      'Measure LC oscillation frequencies of tapped-inductor Hartley and split-capacitor Colpitts transistor oscillators and verify f = 1 / (2π √(L C)).',
    formula: 'f = 1 / [2π √((L₁+L₂)C)] · f = 1 / [2π √(L C_eq)]',
    component: React.lazy(() =>
      import('../pages/HartleyColpittsPage').then((m) => ({
        default: m.HartleyColpittsPage,
      }))
    ),
  }),
  readyEntry({
    id: 'transistor-radio-receiver',
    course: 'analog-electronics',
    englishName: 'Transistor Radio Receiver',
    descriptionEn:
      'Tune an AM transistor radio receiver across frequencies near and away from resonance to measure selectivity, −3 dB bandwidth, and quality factor Q.',
    formula: 'f₀ = 1 / (2π √(L C)) · BW = f₂ − f₁ · Q = f₀ / BW',
    component: React.lazy(() =>
      import('../pages/RadioReceiverPage').then((m) => ({
        default: m.RadioReceiverPage,
      }))
    ),
  }),
  readyEntry({
    id: 'transistor-radio-transmitter',
    course: 'analog-electronics',
    englishName: 'Transistor Radio Transmitter',
    descriptionEn:
      'Measure carrier frequency, modulation index m from the AM envelope, linear modulation sensitivity, and sideband frequencies f_c ± f_m of a transistor AM transmitter.',
    formula: 'm = (A_max − A_min) / (A_max + A_min) · SB = f_c ± f_m',
    component: React.lazy(() =>
      import('../pages/RadioTransmitterPage').then((m) => ({
        default: m.RadioTransmitterPage,
      }))
    ),
  }),
  readyEntry({
    id: 'fet-mosfet-characteristics',
    course: 'analog-electronics',
    englishName: 'FET and MOSFET Characteristics',
    descriptionEn:
      'Measure drain and transfer characteristic curves of an N-channel JFET or enhancement MOSFET to determine transconductance g_m, dynamic drain resistance r_d, and V_P or V_th.',
    formula: 'g_m = ΔI_D / ΔV_GS · r_d = ΔV_DS / ΔI_D · √I_D vs V_GS',
    component: React.lazy(() =>
      import('../pages/FetMosfetPage').then((m) => ({
        default: m.FetMosfetPage,
      }))
    ),
  }),
  readyEntry({
    id: 'ujt-characteristics',
    course: 'analog-electronics',
    englishName: 'UJT Characteristics and Relaxation Oscillator',
    descriptionEn:
      'Plot emitter V-I characteristics of a UJT across peak, negative resistance, and valley points to find intrinsic stand-off ratio η, and measure relaxation oscillator periods across RC pairs.',
    formula: 'η = (V_P − V_D) / V_BB · f ≈ 1 / [R C ln(1/(1−η))]',
    component: React.lazy(() =>
      import('../pages/UjtCharacteristicsPage').then((m) => ({
        default: m.UjtCharacteristicsPage,
      }))
    ),
  }),

  // 9. Modern Physics Lab (7)
  readyEntry({
    id: 'gm-counter-plateau',
    course: 'modern-physics',
    englishName: 'G-M Counter Plateau and Operating Voltage',
    descriptionEn:
      'Measure background and voltage-sweep count rates of a Geiger-Muller tube to plot the plateau curve and determine plateau length, slope (% per 100 V), and operating voltage.',
    formula: 'R_net = R_total − R_bg · Slope (%/100 V) · V_op = (V₁ + V₂)/2',
    component: React.lazy(() =>
      import('../pages/GmCounterPage').then((m) => ({
        default: m.GmCounterPage,
      }))
    ),
  }),
  readyEntry({
    id: 'gm-efficiency-beta',
    course: 'modern-physics',
    englishName: 'G-M Efficiency for Beta Counting',
    descriptionEn:
      'Measure background-corrected beta count rates of an end-window Geiger-Muller tube across source-to-window distances d to verify R_net vs 1/d² and determine solid-angle corrected intrinsic beta efficiency.',
    formula: 'R_net = R_total − R_bg · Ω/(4π) = ½[1 − d/√(d²+a²)] · ε_int = R_net / (S·Ω/4π)',
    component: React.lazy(() =>
      import('../pages/GmEfficiencyBetaPage').then((m) => ({
        default: m.GmEfficiencyBetaPage,
      }))
    ),
  }),
  readyEntry({
    id: 'inverse-square-law-gamma',
    course: 'modern-physics',
    englishName: 'Inverse Square Law with GM Counter',
    descriptionEn:
      'Measure background-corrected gamma count rates across source-to-detector distances to verify R_net ∝ 1/r² and the theoretical log-log slope of −2.00.',
    formula: 'R_net = K / r² · log₁₀(R_net) = −2 log₁₀(r) + log₁₀(K)',
    component: React.lazy(() =>
      import('../pages/InverseSquareGammaPage').then((m) => ({
        default: m.InverseSquareGammaPage,
      }))
    ),
  }),
  readyEntry({
    id: 'gamma-absorption-coefficient',
    course: 'modern-physics',
    englishName: 'Gamma Absorption Coefficient',
    descriptionEn:
      'Measure exponential gamma attenuation through lead, copper, or aluminum absorber plates to determine linear attenuation coefficient μ and half-value thickness x₁/₂.',
    formula: 'I(x) = I₀e^(−μx) · ln(R_net) = ln(I₀) − μx · x₁/₂ = ln(2)/μ',
    component: React.lazy(() =>
      import('../pages/GammaAbsorptionPage').then((m) => ({
        default: m.GammaAbsorptionPage,
      }))
    ),
  }),
  readyEntry({
    id: 'photoelectric-effect',
    course: 'modern-physics',
    englishName: 'Photoelectric Effect',
    descriptionEn:
      "Measure stopping potential V₀ across monochromatic spectral filters in a vacuum photocell to plot V₀ vs frequency and determine Planck's constant h and cathode work function φ.",
    formula: 'eV₀ = hf − φ · V₀ = (h/e)f − (φ/e)',
    component: React.lazy(() =>
      import('../pages/PhotoelectricEffectPage').then((m) => ({
        default: m.PhotoelectricEffectPage,
      }))
    ),
  }),
  readyEntry({
    id: 'franck-hertz-experiment',
    course: 'modern-physics',
    englishName: 'Franck-Hertz Experiment',
    descriptionEn:
      'Sweep accelerating voltage in a mercury or neon Franck-Hertz tube to observe periodic collector current peaks and dips and determine the first atomic excitation potential.',
    formula: 'ΔE = eΔV = e(V_{p,n+1} − V_{p,n})',
    component: React.lazy(() =>
      import('../pages/FranckHertzPage').then((m) => ({
        default: m.FranckHertzPage,
      }))
    ),
  }),
  readyEntry({
    id: 'beta-max-energy-foil',
    course: 'modern-physics',
    englishName: 'Beta Maximum Energy and Foil Thickness',
    descriptionEn:
      'Measure beta attenuation through calibrated aluminium absorber foils (mg/cm²) with a G-M counter, plot log₁₀(count rate) vs thickness, extrapolate maximum range R to background, and determine E_max (MeV).',
    formula: 'log₁₀(R_net) = c + m·x · R = [log₁₀(R_bg) − c]/m · E_max = (R + 133)/542',
    component: React.lazy(() =>
      import('../pages/BetaMaxEnergyFoilPage').then((m) => ({
        default: m.BetaMaxEnergyFoilPage,
      }))
    ),
  }),
  readyEntry({
    id: 'e-by-m-electron',
    course: 'modern-physics',
    englishName: 'Determination of e/m by Thomson Method',
    descriptionEn:
      'Measure the circular radius of an electron beam in a uniform Helmholtz magnetic field at constant anode voltage, plot 1/r² vs B², and determine specific charge e/m.',
    formula: 'e/m = 2V / (B²r²) · 1/r² = [(e/m)/(2V)]B²',
    component: React.lazy(() =>
      import('../pages/ThomsonEmPage').then((m) => ({
        default: m.ThomsonEmPage,
      }))
    ),
  }),
  readyEntry({
    id: 'atomic-spectra-hydrogen-balmer',
    course: 'modern-physics',
    englishName: 'Atomic Spectra of Hydrogen (Balmer Series)',
    descriptionEn:
      'Measure diffraction grating angles of visible hydrogen Balmer emission lines (H-α, H-β, H-γ, H-δ), plot 1/λ vs (1/4 − 1/n²), and determine the Rydberg constant R_H.',
    formula: 'd sin θ = m λ · 1/λ = R_H(1/4 − 1/n²)',
    component: React.lazy(() =>
      import('../pages/HydrogenBalmerPage').then((m) => ({
        default: m.HydrogenBalmerPage,
      }))
    ),
  }),

  // 10. Computer Programming Lab (6)
  readyEntry({
    id: 'programming-environment',
    course: 'computer-programming',
    englishName: 'Programming Environment',
    descriptionEn:
      'Set up the C compiler and editor, understand preprocessing, compilation, and linking, debug build errors, and run Hello World and simple arithmetic C programs.',
    formula: '#include <stdio.h> → int main(void) { ... } → return 0;',
    component: React.lazy(() =>
      import('../pages/ProgrammingEnvironmentPage').then((m) => ({
        default: m.ProgrammingEnvironmentPage,
      }))
    ),
  }),
  readyEntry({
    id: 'io-library-functions',
    course: 'computer-programming',
    englishName: 'Input/Output and Library Functions',
    descriptionEn:
      'Use formatted scanf/printf specifiers and <math.h> library functions (sqrt, pow, sin, log) to compute circle area A = πr², hypotenuse √(a² + b²), and scientific formulas.',
    formula: 'A = π·pow(r, 2) | h = sqrt(a² + b²) | sin(θ), log(x)',
    component: React.lazy(() =>
      import('../pages/IoLibraryFunctionsPage').then((m) => ({
        default: m.IoLibraryFunctionsPage,
      }))
    ),
  }),
  readyEntry({
    id: 'selection-logic-functions',
    course: 'computer-programming',
    englishName: 'Selection Logic and Functions',
    descriptionEn:
      'Implement and test C if-else, switch-case branching, and user-defined functions (gradePoint, maxOfThree, factorial), trace branch paths, and verify function return values.',
    formula: 'if/else if + switch → GPA | max(a, b, c) | n! by User Function',
    component: React.lazy(() =>
      import('../pages/SelectionLogicPage').then((m) => ({
        default: m.SelectionLogicPage,
      }))
    ),
  }),
  readyEntry({
    id: 'loops-array-string-pointer',
    course: 'computer-programming',
    englishName: 'Loops, Array, String, Pointer',
    descriptionEn:
      'Traverse integer arrays with for/while loops (sum, average, maximum), measure and reverse null-terminated C strings, and inspect contiguous memory addresses via pointer dereferencing *(p + k).',
    formula: 'S = Σ a[i] | x̄ = S/n | *(p + k) = a[k]',
    component: React.lazy(() =>
      import('../pages/LoopsArrayStringPointerPage').then((m) => ({
        default: m.LoopsArrayStringPointerPage,
      }))
    ),
  }),
  readyEntry({
    id: 'c-structure',
    course: 'computer-programming',
    englishName: 'Structure',
    descriptionEn:
      'Define C struct Student records (name, roll, subject marks) in an array of structures, compute total, average, and grade per student, sort records, and plot student averages.',
    formula: 'Total = m₁ + m₂ + m₃ | Avg = Total / 3.0 | Grade Boundaries',
    component: React.lazy(() =>
      import('../pages/CStructurePage').then((m) => ({
        default: m.CStructurePage,
      }))
    ),
  }),
  readyEntry({
    id: 'text-file-handling',
    course: 'computer-programming',
    englishName: 'Text File Handling',
    descriptionEn:
      'Read, write, and append text files in C using fopen modes ("w", "a", "r"), fprintf, fgets, and fclose, and verify exact line, word, and character counts with content matching.',
    formula: 'fopen(file, "w" | "a" | "r") | Line Count L | Word Count W',
    component: React.lazy(() =>
      import('../pages/TextFileHandlingPage').then((m) => ({
        default: m.TextFileHandlingPage,
      }))
    ),
  }),

  // 11. Digital Electronics Lab I (9)
  readyEntry({
    id: 'rc-wave-shaping-op-amp',
    course: 'digital-electronics-i',
    englishName: 'RC Wave Shaping and Op-Amp',
    descriptionEn:
      'Study differentiator and integrator square-wave shaping using RC networks and an IC 741 op-amp stage on a dual-trace oscilloscope, measure τ = RC, frequency, and peak amplitudes, and verify conditions for good differentiation (τ ≪ T) and integration (τ ≫ T).',
    formula: 'τ = RC | Differentiator: τ ≪ T | Integrator: τ ≫ T',
    component: React.lazy(() =>
      import('../pages/RCWaveShapingOpAmpPage').then((m) => ({
        default: m.RCWaveShapingOpAmpPage,
      }))
    ),
  }),
  readyEntry({
    id: 'op-amp-inverting-non-inverting',
    course: 'digital-electronics-i',
    englishName: 'Op-Amp Inverting and Non-Inverting Amplifier',
    descriptionEn:
      'Measure closed-loop voltage gain and phase inversion (180° vs 0°) of an IC 741 operational amplifier in Inverting and Non-Inverting configurations across multiple feedback resistors R_f.',
    formula: 'Aᵥ = −R𝒻 / R₁ (180°) · Aᵥ = 1 + R𝒻 / R₁ (0°)',
    component: React.lazy(() =>
      import('../pages/OpAmpAmplifierPage').then((m) => ({
        default: m.OpAmpAmplifierPage,
      }))
    ),
  }),
  readyEntry({
    id: 'op-amp-integrator-differentiator',
    course: 'digital-electronics-i',
    englishName: 'Op-Amp Integrator and Differentiator',
    descriptionEn:
      'Observe IC 741 Integrator and Differentiator output waveforms (Square → Triangle, Triangle → Square, Sine ±90°) and measure frequency-dependent output amplitude across RC networks.',
    formula: 'V_out = −(1/RC)∫V_in dt · V_out = −RC dV_in/dt',
    component: React.lazy(() =>
      import('../pages/OpAmpIntDiffPage').then((m) => ({
        default: m.OpAmpIntDiffPage,
      }))
    ),
  }),
  readyEntry({
    id: 'pulse-generators-astable-monostable',
    course: 'digital-electronics-i',
    englishName: 'Pulse Generators: Astable and Monostable',
    descriptionEn:
      'Build IC 555 astable (free-running rectangular wave) and monostable (triggerable one-shot) multivibrators, enter R_A, R_B, and C, observe Pin 3 output and capacitor timing waveforms on an oscilloscope, and verify f = 1.44 / ((R_A + 2R_B)C) and T_W = 1.1 RC.',
    formula: 'Astable: f = 1.44 / ((R_A + 2R_B)C) | Monostable: T_W = 1.1 RC',
    component: React.lazy(() =>
      import('../pages/PulseGenerators555Page').then((m) => ({
        default: m.PulseGenerators555Page,
      }))
    ),
  }),
  readyEntry({
    id: 'boolean-minimization-kmap',
    course: 'digital-electronics-i',
    englishName: 'Boolean Minimization and Karnaugh Map',
    descriptionEn:
      'Simplify 3-variable and 4-variable Boolean functions using a Gray-code Karnaugh map, form power-of-two prime implicant groups, and verify the minimized SOP expression across all truth-table rows.',
    formula: 'F = Σm_i → Min SOP | Group 2^k cells (Prime Implicants)',
    component: React.lazy(() =>
      import('../pages/BooleanKmapPage').then((m) => ({
        default: m.BooleanKmapPage,
      }))
    ),
  }),
  readyEntry({
    id: 'combinational-logic-circuits',
    course: 'digital-electronics-i',
    englishName: 'Combinational Logic: Adders, Subtractors, Multiplexer, Encoder',
    descriptionEn:
      'Construct and verify truth tables of Full Adder, Full Subtractor, 4-to-1 Multiplexer, and 4-to-2 Priority Encoder circuits using 74xx TTL logic ICs and output LEDs.',
    formula: 'FA: S = A⊕B⊕C_in, C_out = AB + BC_in + AC_in | FS · MUX · Encoder',
    component: React.lazy(() =>
      import('../pages/CombinationalLogicPage').then((m) => ({
        default: m.CombinationalLogicPage,
      }))
    ),
  }),
  readyEntry({
    id: 'multiplexer-and-demultiplexer',
    course: 'digital-electronics-i',
    englishName: 'Multiplexer and Demultiplexer',
    descriptionEn: 'Verify truth tables and channel routing of a 4-to-1 MUX and 1-to-4 DEMUX using select lines S₁S₀.',
    formula: "Y = Σ m_k(S₁,S₀)·I_k | Y_k = m_k(S₁,S₀)·D_in",
    component: React.lazy(() =>
      import('../pages/MuxDemuxPage').then((m) => ({
        default: m.MuxDemuxPage,
      }))
    ),
  }),
  readyEntry({
    id: 'ic-555-timer',
    course: 'digital-electronics-i',
    englishName: 'IC-555 Timer',
    descriptionEn:
      'Study IC-555 astable and monostable characteristics by entering R_A, R_B, C, and V_CC, measuring T_H, T_L, period T, frequency f, and duty cycle D on an oscilloscope, and verifying f = 1.44 / ((R_A + 2R_B)C) and D = (R_A + R_B) / (R_A + 2R_B).',
    formula: 'f = 1.44 / ((R_A + 2R_B)C) | D = (R_A + R_B) / (R_A + 2R_B) | T_W = 1.1 R_A C',
    component: React.lazy(() =>
      import('../pages/Ic555TimerPage').then((m) => ({
        default: m.Ic555TimerPage,
      }))
    ),
  }),
  readyEntry({
    id: 'digital-logic-families',
    course: 'digital-electronics-i',
    englishName: 'Digital Logic Families',
    descriptionEn:
      'Compare TTL (74LS04), CMOS (74HC04), and ECL (MC10102) logic families by sweeping V_in vs V_out to plot voltage transfer curves and determine V_IL, V_IH, V_OL, V_OH, noise margins, static power, and propagation delay.',
    formula: 'NM_H = V_OH,min − V_IH,min | NM_L = V_IL,max − V_OL,max | SPP = P_D × t_pd',
    component: React.lazy(() =>
      import('../pages/DigitalLogicFamiliesPage').then((m) => ({
        default: m.DigitalLogicFamiliesPage,
      }))
    ),
  }),

  // 12. Numerical Methods Lab (6)
  readyEntry({
    id: 'matlab-equations-graphs',
    course: 'numerical-methods',
    englishName: 'MATLAB: Equations and Graphs',
    descriptionEn:
      'Solve polynomial equations with roots(), solve 2×2 and 3×3 linear systems using A \\ b, and plot 2D trigonometric and damped curves with independent analytical verification.',
    formula: 'p(r) = 0 via roots(p) | x = A \\ b | y_1 = sin(x), y_2 = cos(x)',
    component: React.lazy(() =>
      import('../pages/MatlabEquationsGraphsPage').then((m) => ({
        default: m.MatlabEquationsGraphsPage,
      }))
    ),
  }),
  readyEntry({
    id: 'numerical-differentiation-interpolation',
    course: 'numerical-methods',
    englishName: 'Numerical Differentiation and Interpolation',
    descriptionEn: 'Compute forward and central finite-difference derivatives across step sizes h and evaluate Lagrange interpolating polynomials P_n(x) through tabulated data points.',
    formula: 'D_c = [f(x+h)−f(x−h)]/(2h) | P_n(x) = Σ y_i L_i(x)',
    component: React.lazy(() =>
      import('../pages/NumDiffInterpPage').then((m) => ({
        default: m.NumDiffInterpPage,
      }))
    ),
  }),
  readyEntry({
    id: 'gauss-elimination-linear-equations',
    course: 'numerical-methods',
    englishName: 'Solving Linear Equations by Gauss Elimination',
    descriptionEn: 'Solve 3×3 and 4×4 linear systems Ax = b by Gauss elimination with partial pivoting, back substitution, and direct substitution residual verification.',
    formula: 'Ax = b → [U | c] | ‖Ax − b‖∞ ≈ 0',
    component: React.lazy(() =>
      import('../pages/GaussEliminationPage').then((m) => ({
        default: m.GaussEliminationPage,
      }))
    ),
  }),
  readyEntry({
    id: 'ode-runge-kutta',
    course: 'numerical-methods',
    englishName: 'Ordinary Differential Equation: Runge-Kutta Method',
    descriptionEn: 'Solve first-order initial-value ODEs dy/dx = f(x, y) by Euler’s method and Classical 4th-Order Runge-Kutta (RK4) and compare global error against exact solutions.',
    formula: 'y_{n+1} = y_n + (k₁ + 2k₂ + 2k₃ + k₄)/6 | O(h⁴) vs O(h)',
    component: React.lazy(() =>
      import('../pages/OdeRungeKuttaPage').then((m) => ({
        default: m.OdeRungeKuttaPage,
      }))
    ),
  }),
  readyEntry({
    id: 'curve-fitting-least-squares',
    course: 'numerical-methods',
    englishName: 'Curve Fitting by Least Squares',
    descriptionEn: 'Fit straight lines and polynomials (linear, quadratic, cubic) to editable (x, y) experimental data via normal equations (XᵀX)a = Xᵀy, R², and residual plots.',
    formula: '(XᵀX)a = Xᵀy | R² = 1 − SS_res/SS_tot',
    component: React.lazy(() =>
      import('../pages/CurveFittingPage').then((m) => ({
        default: m.CurveFittingPage,
      }))
    ),
  }),
  readyEntry({
    id: 'heat-and-wave-equation',
    course: 'numerical-methods',
    englishName: 'Heat and Wave Equation',
    descriptionEn:
      'Solve the 1D Heat Equation (explicit FTCS, r ≤ 0.5) and 1D Wave Equation (explicit CFL, λ ≤ 1.0) numerically and compare multi-time spatial profiles u(x, t) against exact Fourier solutions.',
    formula: 'Heat: r = αΔt/Δx² ≤ 0.5 | Wave: λ = cΔt/Δx ≤ 1.0',
    component: React.lazy(() =>
      import('../pages/HeatWaveEquationPage').then((m) => ({
        default: m.HeatWaveEquationPage,
      }))
    ),
  }),

  // 13. Digital Electronics Lab II (5)
  readyEntry({
    id: 'sequential-logic-flip-flops',
    course: 'digital-electronics-ii',
    englishName: 'Sequential Logic and Flip-Flops',
    descriptionEn:
      'Verify SR, D (IC 7474), JK (IC 7476), and T flip-flop truth tables, edge-triggered timing waveforms, forbidden SR state, and active-LOW asynchronous PRE\' and CLR\' overrides.',
    formula: "D: Q_next = D | JK: Q_next = J·Q' + K'·Q | T: Q_next = T ⊕ Q",
    component: React.lazy(() =>
      import('../pages/SequentialFlipFlopsPage').then((m) => ({
        default: m.SequentialFlipFlopsPage,
      }))
    ),
  }),
  readyEntry({
    id: 'digital-counters',
    course: 'digital-electronics-ii',
    englishName: 'Counters',
    descriptionEn:
      'Build and verify asynchronous ripple counters (IC 7493 Mod-16/Mod-6), Mod-10 BCD decade counter (IC 7490), and synchronous JK counters with frequency division f_out = f_clock / N and ripple delay comparison.',
    formula: '2^n ≥ N | f_out = f_clock / N | t_ripple = n·t_pd vs t_sync = 1·t_pd',
    component: React.lazy(() =>
      import('../pages/DigitalCountersPage').then((m) => ({
        default: m.DigitalCountersPage,
      }))
    ),
  }),
  readyEntry({
    id: 'shift-registers',
    course: 'digital-electronics-ii',
    englishName: 'Shift Registers',
    descriptionEn:
      'Build and verify SISO, SIPO, PISO, and PIPO 4-bit shift registers (IC 7495 / 74164 / 74165), plus Ring (n states) and Johnson (2n states) feedback counters, with pulse-by-pulse timing diagrams and transfer times.',
    formula: 'SISO Delay = n pulses | t_transfer = N_pulses / f_clock | Ring = n | Johnson = 2n',
    component: React.lazy(() =>
      import('../pages/ShiftRegistersPage').then((m) => ({
        default: m.ShiftRegistersPage,
      }))
    ),
  }),
  readyEntry({
    id: 'counter-and-shift-register',
    course: 'digital-electronics-ii',
    englishName: 'Counter and Shift Register',
    descriptionEn: 'Verify a 4-bit JK flip-flop modulo-16 binary counter and right/left shift register with live timing diagram.',
    formula: 'Mod-16: N = 2⁴ = 16 | Q(t+1) = [Q(t) + 1] mod 16',
    component: React.lazy(() =>
      import('../pages/CounterShiftRegisterPage').then((m) => ({
        default: m.CounterShiftRegisterPage,
      }))
    ),
  }),
  readyEntry({
    id: 'adc-and-dac',
    course: 'digital-electronics-ii',
    englishName: 'ADC and DAC',
    descriptionEn: 'Measure 4-bit R-2R ladder DAC staircase voltages and 4-bit ADC quantization codes to verify 1 LSB resolution.',
    formula: 'V_out = V_ref · D / 16 | 1 LSB = V_ref / 16',
    component: React.lazy(() =>
      import('../pages/AdcDacPage').then((m) => ({
        default: m.AdcDacPage,
      }))
    ),
  }),

  // 14. Solid State Physics Lab (8)
  readyEntry({
    id: 'four-probe-resistivity',
    course: 'solid-state-physics',
    englishName: 'Four Probe Resistivity',
    descriptionEn:
      'Measure inner-probe voltage V across outer-probe currents I on a semiconductor wafer with equally spaced collinear probes, apply thickness correction F(W/s), and determine resistivity ρ and conductivity σ.',
    formula: 'ρ = 2πs (V / I) · F(W/s) | σ = 1 / ρ',
    component: React.lazy(() =>
      import('../pages/FourProbePage').then((m) => ({
        default: m.FourProbePage,
      }))
    ),
  }),
  readyEntry({
    id: 'four-probe-germanium',
    course: 'solid-state-physics',
    englishName: 'Four-Probe Resistivity and Band Gap of Germanium',
    descriptionEn:
      'Measure temperature-dependent resistivity ρ(T) of a Germanium wafer inside a heating oven using four collinear probes with Valdes thickness correction G_7(W/s), plot ln(σ) vs 1000/T, and find band gap E_g.',
    formula: 'ρ = 2πs(V/I) / G_7(W/s) | ln(σ) = ln(σ_0) − (E_g / 2k_B)(1/T)',
    component: React.lazy(() =>
      import('../pages/FourProbeGermaniumPage').then((m) => ({
        default: m.FourProbeGermaniumPage,
      }))
    ),
  }),
  readyEntry({
    id: 'band-gap-semiconductor',
    course: 'solid-state-physics',
    englishName: 'Band Gap of Semiconductor',
    descriptionEn:
      'Measure reverse saturation current of a germanium p-n junction diode across oil-bath temperatures, plot ln(I_s) vs 1000/T, and determine the forbidden energy band gap E_g.',
    formula: 'ln(I_s) = −(E_g / 2k_B)(1/T) + C · E_g = −2k_B × slope',
    component: React.lazy(() =>
      import('../pages/BandGapSemiconductorPage').then((m) => ({
        default: m.BandGapSemiconductorPage,
      }))
    ),
  }),
  readyEntry({
    id: 'ferromagnetic-curie-temp',
    course: 'solid-state-physics',
    englishName: 'Ferromagnetic Curie Temperature',
    descriptionEn:
      'Measure secondary-coil induced emf proportional to permeability μ_r(T) during heating and cooling inside a tube furnace to locate the ferromagnetic-to-paramagnetic Curie temperature T_c.',
    formula: 'E(T) ∝ μ_r(T) = 1 + χ(T) | T > T_c: χ(T) = C / (T − T_c)',
    component: React.lazy(() =>
      import('../pages/FerromagneticCuriePage').then((m) => ({
        default: m.FerromagneticCuriePage,
      }))
    ),
  }),
  readyEntry({
    id: 'bh-curve-hysteresis',
    course: 'solid-state-physics',
    englishName: 'B-H Curve and Hysteresis Loop',
    descriptionEn:
      'Trace the magnetic B–H hysteresis loop of a ferromagnetic core inside an AC solenoid using an RC integrator and X–Y oscilloscope to determine remanence B_r, coercivity H_c, and hysteresis energy loss W_h = ∮ H dB.',
    formula: 'W_h = ∮ H dB (J/m³) | B_r (H=0) | H_c (B=0)',
    component: React.lazy(() =>
      import('../pages/BhHysteresisPage').then((m) => ({
        default: m.BhHysteresisPage,
      }))
    ),
  }),
  readyEntry({
    id: 'hall-effect',
    course: 'solid-state-physics',
    englishName: 'Hall Effect',
    descriptionEn:
      'Measure signed Hall voltage V_H across a semiconductor slab versus magnetic field B at constant probe current to determine Hall coefficient R_H, carrier density n, and carrier type.',
    formula: 'R_H = V_H t / (I B) · n = 1 / (e |R_H|)',
    component: React.lazy(() =>
      import('../pages/HallEffectPage').then((m) => ({
        default: m.HallEffectPage,
      }))
    ),
  }),
  readyEntry({
    id: 'magnetoresistance',
    course: 'solid-state-physics',
    englishName: 'Magnetoresistance',
    descriptionEn:
      'Measure the percentage increase in resistance MR = [R(B) − R(0)] / R(0) of a Bismuth, InSb, or Ge specimen in a transverse magnetic field (+B and −B) to verify quadratic scaling MR = a B² and determine coefficient a.',
    formula: 'MR = [R(B) − R(0)] / R(0) = a B²',
    component: React.lazy(() =>
      import('../pages/MagnetoresistancePage').then((m) => ({
        default: m.MagnetoresistancePage,
      }))
    ),
  }),
  readyEntry({
    id: 'dielectric-constant-ferroelectric',
    course: 'solid-state-physics',
    englishName: 'Dielectric Constant of Ferroelectric Material',
    descriptionEn:
      'Measure capacitance of a silver-electroded BaTiO₃ pellet at 1.0 kHz during heating and cooling to determine dielectric constant ε_r(T), Curie transition temperature T_c, thermal hysteresis, and Curie–Weiss constant C.',
    formula: 'ε_r = C d / (ε_0 A) | T > T_c: ε_r = C_cw / (T − T_0)',
    component: React.lazy(() =>
      import('../pages/FerroelectricDielectricPage').then((m) => ({
        default: m.FerroelectricDielectricPage,
      }))
    ),
  }),
  readyEntry({
    id: 'crystal-structure-cubic-lattice',
    course: 'solid-state-physics',
    englishName: 'Crystal Structure and Cubic Lattice',
    descriptionEn:
      'Analyze SC, BCC, and FCC unit cells to verify hard-sphere lattice parameter a(r), cell volume a³, atomic packing factor APF, and theoretical crystal density ρ = ZM/(N_A a³).',
    formula: 'a(r) · ρ = Z·M / (N_A·a³) · APF',
    component: React.lazy(() =>
      import('../pages/CubicLatticePage').then((m) => ({
        default: m.CubicLatticePage,
      }))
    ),
  }),

  // 15. Spectroscopy and Crystallography Lab (10)
  readyEntry({
    id: 'x-ray-diffraction-bragg-law',
    course: 'spectroscopy-crystallography',
    englishName: 'X-Ray Diffraction and Bragg Law',
    descriptionEn: 'Determine crystal interplanar lattice spacing d from θ–2θ X-ray diffraction peaks using Bragg’s law (2d sin θ = nλ), plot Intensity vs 2θ, and identify the crystal plane.',
    formula: '2 d sin θ = n λ | d = n λ / (2 sin θ)',
    component: React.lazy(() =>
      import('../pages/XrayBraggPage').then((m) => ({
        default: m.XrayBraggPage,
      }))
    ),
  }),
  readyEntry({
    id: 'beer-lambert-law-spectrophotometer',
    course: 'spectroscopy-crystallography',
    englishName: 'Beer-Lambert Law Spectrophotometer',
    descriptionEn:
      'Measure UV–Vis transmittance %T and absorbance A = −log₁₀(T) across known standard concentrations to verify A = εcl, find molar absorptivity ε, and determine an unknown concentration c_x.',
    formula: 'A = −log₁₀(T) = ε · c · l · c_x = A_x / (εl)',
    component: React.lazy(() =>
      import('../pages/BeerLambertPage').then((m) => ({
        default: m.BeerLambertPage,
      }))
    ),
  }),
  readyEntry({
    id: 'xrd-indexing-cubic-crystal',
    course: 'spectroscopy-crystallography',
    englishName: 'XRD Indexing of Cubic Crystal',
    descriptionEn:
      'Index powder X-ray diffraction peaks (Cu Kα, λ = 1.5406 Å) to assign Miller indices (h k l), identify Simple Cubic, BCC, or FCC lattices from selection rules, and determine lattice parameter a.',
    formula: '2 d sin θ = λ | sin² θ = [λ² / (4 a²)] (h² + k² + l²)',
    component: React.lazy(() =>
      import('../pages/XrdIndexingCubicPage').then((m) => ({
        default: m.XrdIndexingCubicPage,
      }))
    ),
  }),
  readyEntry({
    id: 'particle-size-scherrer',
    course: 'spectroscopy-crystallography',
    englishName: 'Particle Size by Scherrer Formula',
    descriptionEn:
      'Measure nanopowder XRD peak FWHM (ZnO or TiO₂) and silicon standard instrumental broadening βᵢ, convert corrected β to radians, and calculate average crystallite size D using the Scherrer formula.',
    formula: 'D = K λ / (β cos θ) | β = √(βₘ² − βᵢ²)',
    component: React.lazy(() =>
      import('../pages/ParticleSizeScherrerPage').then((m) => ({
        default: m.ParticleSizeScherrerPage,
      }))
    ),
  }),
  readyEntry({
    id: 'strain-williamson-hall',
    course: 'spectroscopy-crystallography',
    englishName: 'Strain by Williamson-Hall Plot',
    descriptionEn:
      'Measure nanopowder XRD peak widths (ZnO or TiO₂), subtract LaB₆ instrumental broadening, convert β to radians, and plot β cos θ vs 4 sin θ to separate lattice microstrain ε and true crystallite size D.',
    formula: 'β cos θ = Kλ/D + 4 ε sin θ | β = β_obs − β_inst',
    component: React.lazy(() =>
      import('../pages/WilliamsonHallPage').then((m) => ({
        default: m.WilliamsonHallPage,
      }))
    ),
  }),
  readyEntry({
    id: 'heat-flow-phase-transitions',
    course: 'spectroscopy-crystallography',
    englishName: 'Heat Flow and Phase Transitions',
    descriptionEn:
      'Measure steady-state temperatures along a composite copper–aluminium series bar to find unknown thermal conductivity k₂ via Fourier law, and record a solid-to-liquid heating curve to determine melting plateau temperature T_m.',
    formula: 'k₁ |dT/dx|₁ = k₂ |dT/dx|₂ | Plateau T = T_m',
    component: React.lazy(() =>
      import('../pages/HeatFlowPhasePage').then((m) => ({
        default: m.HeatFlowPhasePage,
      }))
    ),
  }),
  readyEntry({
    id: 'raman-spectra-force-constant',
    course: 'spectroscopy-crystallography',
    englishName: 'Raman Spectra and Force Constant',
    descriptionEn:
      'Record 532 nm laser Raman spectra of liquid CCl₄ or crystalline silicon, measure Stokes and anti-Stokes shifts Δν̃ relative to the Rayleigh line, and determine chemical bond force constant k.',
    formula: 'Δν̃ = (1/λᵢ − 1/λₛ) | ν = c Δν̃ | k = 4π² μ ν²',
    component: React.lazy(() =>
      import('../pages/RamanSpectroscopyPage').then((m) => ({
        default: m.RamanSpectroscopyPage,
      }))
    ),
  }),
  readyEntry({
    id: 'band-gap-tauc-plot',
    course: 'spectroscopy-crystallography',
    englishName: 'Band Gap by Tauc Plot',
    descriptionEn:
      'Measure UV-Visible absorbance of ZnO or TiO₂ thin films across 300–800 nm after blank glass baseline correction, construct a direct-allowed Tauc plot of (α hν)² vs hν, and extrapolate to find E_g.',
    formula: 'hν = 1240/λ | α = 2.303 A/t | (α hν)² = C(hν − E_g)',
    component: React.lazy(() =>
      import('../pages/TaucBandGapPage').then((m) => ({
        default: m.TaucBandGapPage,
      }))
    ),
  }),
  readyEntry({
    id: 'ftir-force-constant',
    course: 'spectroscopy-crystallography',
    englishName: 'FTIR Force Constant',
    descriptionEn:
      'Record mid-infrared FTIR transmittance spectra (4000–400 cm⁻¹) of an organic film or KBr pellet after background subtraction, identify functional group and fingerprint bands, and calculate the C=O bond force constant k.',
    formula: 'ν = c ν̃ | μ = m₁m₂/(m₁+m₂) | k = 4π² μ ν²',
    component: React.lazy(() =>
      import('../pages/FtirSpectroscopyPage').then((m) => ({
        default: m.FtirSpectroscopyPage,
      }))
    ),
  }),
  readyEntry({
    id: 'thin-film-thickness-uv-vis',
    course: 'spectroscopy-crystallography',
    englishName: 'Thin Film Thickness by UV-Visible Spectra',
    descriptionEn:
      'Zero with a blank glass slide and record UV-Visible transmittance interference fringes (400–900 nm) of ZnO or TiO₂ thin films to calculate mean film thickness d in nm and μm from consecutive fringe pairs.',
    formula: '2 n d = m λ | d = m λ₁ λ₂ / [2 n (λ₁ − λ₂)]',
    component: React.lazy(() =>
      import('../pages/ThinFilmInterferencePage').then((m) => ({
        default: m.ThinFilmInterferencePage,
      }))
    ),
  }),
];

export type AppRoute = 'home' | 'about' | 'contact' | 'not-found' | string;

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

function normalizeSearchText(raw: string): string {
  return raw
    .toLowerCase()
    .replace(/['’`]/g, '')
    .replace(/[-–—_/.,:;()|]+/g, ' ')
    .replace(/\s+/g, ' ')
    .trim();
}

/**
 * Tokenised, order-independent experiment search (normalizes hyphens, punctuation, and case).
 * Every token in the query must match somewhere in the title, description, formula, or slug.
 */
export function filterExperimentsByQuery<
  T extends Pick<
    ExperimentRegistryEntry,
    'banglaName' | 'englishName' | 'descriptionBn' | 'title'
  > &
    Partial<Pick<ExperimentRegistryEntry, 'descriptionEn' | 'formula' | 'id'>>
>(experiments: T[], query: string): T[] {
  const normalizedQuery = normalizeSearchText(query);
  if (!normalizedQuery) return experiments;
  const tokens = normalizedQuery.split(' ').filter(Boolean);
  if (tokens.length === 0) return experiments;

  return experiments.filter((entry) => {
    const rawHaystack = [
      entry.englishName,
      entry.banglaName,
      entry.descriptionEn ?? '',
      entry.descriptionBn,
      entry.title,
      entry.formula ?? '',
      entry.id ?? '',
    ].join(' ');
    const normalizedHaystack = normalizeSearchText(rawHaystack);
    const compactHaystack = normalizedHaystack.replace(/\s+/g, '');

    return tokens.every(
      (token) =>
        normalizedHaystack.includes(token) ||
        (token.length >= 3 && compactHaystack.includes(token))
    );
  });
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
    return `${SITE_TITLE} | Physics Lab BD`;
  }
  if (route === 'about') {
    return `About | ${SITE_TITLE}`;
  }
  if (route === 'contact') {
    return `Contact & Feedback | ${SITE_TITLE}`;
  }
  if (route === 'not-found') {
    return `Page Not Found (404) | ${SITE_TITLE}`;
  }
  const entry = getExperimentById(route);
  return entry
    ? `${entry.englishName} | ${SITE_TITLE}`
    : `Page Not Found (404) | ${SITE_TITLE}`;
}
