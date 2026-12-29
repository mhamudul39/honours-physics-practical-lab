import type { LabReportContent, VivaItem } from '../sharedTexts';

export const BETA_FOIL_TEXTS = {
  title: 'Beta Maximum Energy and Foil Thickness',
  objective:
    'To determine the maximum range R (mg/cm²) and end-point maximum kinetic energy E_max (MeV) of beta particles from a radioactive source by measuring their absorption through aluminium foils of increasing areal thickness using a Geiger–Müller counter.',
  formulaBanner:
    'log₁₀(R_net) = c + m·x  |  R = [log₁₀(R_bg) − c] / m  |  E_max (MeV) = (R + 133) / 542',
} as const;

export const BETA_FOIL_PRECAUTIONS: string[] = [
  'Operate the G-M tube strictly at its plateau operating voltage (480 V) and switch EHT OFF before changing setups.',
  'Always record the ambient background count rate R_bg (Source OUT) first with the beta source removed far from the bench.',
  'Keep the source-to-window distance fixed throughout the entire aluminium foil series so geometric solid angle remains constant.',
  'Place aluminium absorber foils flat and flush on the upper tray directly beneath the G-M window to minimize scattering loss.',
  'Use calibrated areal density values (mg/cm²) for stacked aluminium foils and avoid bending, creasing, or tearing thin foils.',
  'Take measurements across at least 3–5 distinct thicknesses in the active beta absorption region (above background) and optionally one thick foil past range R to confirm the background floor.',
  'Handle sealed radioactive beta discs with forceps and store them inside their lead container after completing observations.',
];

export const BETA_FOIL_REPORT: LabReportContent = {
  objective: BETA_FOIL_TEXTS.objective,
  theory: [
    'Unlike monoenergetic alpha particles, beta particles emitted in nuclear beta decay share decay energy continuously with an antineutrino, producing a continuous kinetic energy spectrum from zero up to a sharp endpoint maximum energy E_max.',
    'Because of this continuous energy spectrum combined with multiple elastic scattering in matter, the transmitted net beta count rate through aluminium foils of areal thickness x (measured in mg/cm², where x = ρ·t and ρ_Al = 2.70 g/cm³ = 270 mg/(cm²·mm)) decreases nearly exponentially over the active absorption region until it merges into the background/bremsstrahlung floor at the maximum beta range R.',
    'Plotting log₁₀(R_net) versus aluminium areal thickness x (mg/cm²) gives a nearly straight descending line log₁₀(R_net) = c + m·x with negative slope m = −μ_m / ln(10). Extrapolating this absorption line down to the background level log₁₀(R_bg) yields the maximum beta range R = [log₁₀(R_bg) − c] / m in mg/cm².',
    'Once the maximum range R (in mg/cm²) in aluminium is obtained, Feather’s empirical range–energy relation (valid for R ≥ 200 mg/cm², E_max ≥ 0.6 MeV) determines the endpoint beta energy: R = 542·E_max − 133, giving E_max (MeV) = (R + 133) / 542.',
  ],
  formula:
    'R_net = R_total − R_bg  |  log₁₀(R_net) = c + m·x  |  R = [log₁₀(R_bg) − c] / m (mg/cm²)  |  E_max = (R + 133) / 542 MeV',
  apparatus: [
    'End-window Geiger–Müller (G-M) tube mounted coaxially on a fixed shelf stand',
    'Stabilized EHT power supply and digital scaler–timer unit (480 V plateau)',
    'Sealed beta radioactive source disc placed on a fixed lower shelf',
    'Calibrated set of pure aluminium absorber foils of known areal density (mg/cm²)',
    'Long-handled forceps and shielded lead storage box',
  ],
  procedure: [
    'Verify the G-M EHT supply starts OFF, check the coaxial lead to the scaler, and keep the beta source shielded away from the stand.',
    'Select a fixed scaler counting gate time t (e.g., 60 s), switch EHT ON at 480 V with Source OUT, and record the ambient background count rate R_bg (cpm).',
    'Place the beta source on a fixed lower shelf (kept strictly constant for all foil readings) and record the unattenuated (x = 0 mg/cm²) count rate R_total.',
    'Insert calibrated aluminium absorber foils of increasing total areal thickness x (mg/cm²) onto the absorber tray between source and G-M window, recording counts and R_total at each thickness.',
    'Continue adding foils across at least 3–5 distinct thicknesses in the active beta absorption region, plus a thicker foil past the cutoff if desired to observe the background plateau.',
    'Subtract R_bg from R_total to obtain R_net and compute log₁₀(R_net) for each active absorption point.',
    'Plot log₁₀(Count Rate) versus aluminium thickness x (mg/cm²), fit the linear beta absorption slope m and intercept c, extrapolate to log₁₀(R_bg) to find range R, and compute E_max = (R + 133) / 542 MeV.',
  ],
  discussion: [
    'The semi-log absorption plot confirms rapid near-exponential attenuation of the continuous beta spectrum in aluminium before leveling off at the background and bremsstrahlung floor.',
    'Using Feather’s empirical relation E_max = (R + 133)/542 converts the extrapolated range R directly into the endpoint beta kinetic energy in MeV. Small residual deviations arise from air-gap and mica-window areal thickness (~3–5 mg/cm²), bremsstrahlung X-ray production in aluminium, and counting statistics.',
  ],
  precautions: BETA_FOIL_PRECAUTIONS,
};

export const BETA_FOIL_VIVA: VivaItem[] = [
  {
    id: 1,
    question: 'Why is aluminium foil thickness expressed in mg/cm² rather than millimetres?',
    answer:
      'Beta energy loss per unit path length depends mainly on electron density, which scales closely with mass per unit area (areal density x = ρ·t in mg/cm²). Expressing thickness in mg/cm² makes beta range nearly independent of absorber density and allows accurate stacking of very thin foils by weighing.',
  },
  {
    id: 2,
    question: 'Why is beta absorption approximately exponential even though each electron has a definite range?',
    answer:
      'Beta decay produces a continuous spectrum of electron energies from 0 up to E_max, and light beta particles undergo severe multiple scattering. The combination of continuous energies and tortuous paths produces an approximately exponential drop in count rate until the highest-energy electrons stop at range R.',
  },
  {
    id: 3,
    question: 'What is Feather’s empirical range–energy formula and its validity range?',
    answer:
      'Feather’s law relates maximum range R (in mg/cm² of aluminium) to endpoint energy E_max (in MeV) as R = 542·E_max − 133, or E_max = (R + 133)/542. It is accurate for beta energies E_max ≥ 0.6 MeV (R ≥ 200 mg/cm²).',
  },
  {
    id: 4,
    question: 'Why does the count rate not drop completely to zero even with very thick aluminium foils?',
    answer:
      'Beyond the maximum beta range R, ambient cosmic/environmental background persists, and high-energy beta particles decelerating in the absorber emit penetrating bremsstrahlung X-rays that produce a weak flat tail.',
  },
  {
    id: 5,
    question: 'Why is aluminium preferred over lead as the absorber in a beta range experiment?',
    answer:
      'Bremsstrahlung X-ray intensity scales with atomic number Z (roughly ∝ Z·E). Low-Z aluminium (Z = 13) minimizes interfering bremsstrahlung photons compared to high-Z lead (Z = 82), giving a much cleaner endpoint cutoff.',
  },
  {
    id: 6,
    question: 'Why must the source-to-window distance remain strictly constant while changing foils?',
    answer:
      'Changing the distance alters the geometric solid angle Ω/(4π), which changes the count rate independently of foil absorption and would distort the absorption slope and extrapolated range R.',
  },
  {
    id: 7,
    question: 'Why should the aluminium absorber foil be placed closer to the G-M window than to the source?',
    answer:
      'Placing the absorber near the detector window minimizes the detection of beta particles scattered at large angles from the foil edges, preserving a cleaner transmission geometry.',
  },
  {
    id: 8,
    question: 'How does the mica end-window of the G-M tube and the air column affect the true beta range?',
    answer:
      'Both the air column (~1.2 mg/cm² per cm) and the mica window (~1.5–2.5 mg/cm²) add a small extra areal thickness before the active gas volume. For precision work, this small intrinsic thickness is added to the extrapolated aluminium range R.',
  },
];
