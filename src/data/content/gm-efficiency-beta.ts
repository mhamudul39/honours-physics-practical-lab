import type { LabReportContent, VivaItem } from '../sharedTexts';

export const GM_BETA_TEXTS = {
  title: 'G-M Efficiency for Beta Counting',
  objective:
    'To determine the absolute and solid-angle corrected intrinsic counting efficiency of an end-window Geiger–Müller (G-M) tube using a calibrated beta source of known activity, and to verify the linear relationship between net count rate and inverse squared distance (1/d²).',
  formulaBanner:
    'R_net = R_total − R_bg  |  Ω/(4π) = ½[1 − d/√(d² + a²)]  |  ε_int = R_net / [S · Ω/(4π)] × 100%',
} as const;

export const GM_BETA_PRECAUTIONS: string[] = [
  'Operate the G-M tube strictly at its plateau operating voltage (480 V) and never exceed the upper breakdown voltage.',
  'Always record the ambient background count rate (Source OUT) with the beta source removed far from the bench before measuring source counts.',
  'Never touch the delicate thin mica end-window of the G-M tube, as even slight mechanical contact can rupture the gas seal.',
  'Keep the beta disc centered coaxially beneath the G-M window on the shelf stand so the circular solid-angle formula Ω/(4π) = ½[1 − d/√(d² + a²)] remains exact.',
  'Use sufficiently large counting intervals (at least 30–60 s) so random Poisson counting fluctuations stay small.',
  'Avoid placing the beta source too close to the window where dead-time losses and air-scatter geometry distortions become significant.',
  'Handle sealed radioactive sources with forceps, minimize exposure time, and return the source to its lead storage container immediately after measurement.',
];

export const GM_BETA_REPORT: LabReportContent = {
  objective: GM_BETA_TEXTS.objective,
  theory: [
    'A Geiger–Müller (G-M) counter detects ionizing beta particles (electrons) that enter its thin mica end-window and trigger a Townsend gas-multiplication avalanche inside the argon–halogen filling gas.',
    'If a sealed beta source has calibrated activity A (in µCi), its isotropic emission rate is S = A × 3.7 × 10⁴ Bq (disintegrations per second). Only the fraction of beta particles subtended by the circular G-M end-window of radius a at axial distance d reaches the detector. This geometric solid-angle fraction is G(d) = Ω/(4π) = ½[1 − d / √(d² + a²)].',
    'After subtracting the ambient background rate R_bg from the gross measured count rate R_total, the net detected rate is R_net = R_total − R_bg. The absolute efficiency is ε_abs = (R_net / S) × 100%, while the intrinsic beta counting efficiency (corrected for geometric solid angle) is ε_int = [R_net / (S · Ω/(4π))] × 100%.',
    'For distances d ≫ a, the solid-angle fraction simplifies to Ω/(4π) ≈ a² / (4d²), predicting a linear relationship R_net = [ε_int · S · a² / 4] · (1/d²). Plotting R_net versus 1/d² produces a straight line whose slope independently confirms the solid-angle corrected efficiency.',
  ],
  formula:
    'S = A(µCi) × 3.7×10⁴ Bq  |  R_net = R_total − R_bg  |  Ω/(4π) = ½[1 − d/√(d² + a²)]  |  ε_int = [R_net / (S · Ω/4π)] × 100%',
  apparatus: [
    'End-window Geiger–Müller (G-M) tube with thin mica window (window radius a = 1.25 cm)',
    'Stabilized EHT power supply and digital scaler–timer unit (operating at 480 V plateau)',
    'Calibrated sealed beta radioactive source of known activity A (µCi)',
    'Graduated coaxial source–detector shelf stand (vertical distance scale d in cm)',
    'Lead shielding castle and long-handled source handling forceps',
  ],
  procedure: [
    'Verify the G-M tube EHT supply is initially OFF, connect the coaxial signal cable cleanly to the scaler, and keep the beta source inside its shielded container away from the tube.',
    'Enter the calibrated beta source activity A (µCi) and select a fixed scaler counting gate time t (e.g., 60 s).',
    'Switch the EHT supply ON at the plateau operating voltage (480 V) and keep the source OUT of the stand to record the ambient background count N_bg and background rate R_bg = N_bg / t (cps).',
    'Place the beta source coaxially on a measured shelf distance d (e.g., 5.0 cm) below the mica end-window, accumulate counts over the same gate time t, and record N and R_total = N / t.',
    'Repeat measurements across at least 3–6 distinct distances d (e.g., 5, 8, 10, 12, 15 cm) without changing the source, activity, or counting time.',
    'Subtract R_bg from each R_total to obtain R_net, calculate the solid-angle fraction Ω/(4π) = ½[1 − d/√(d² + a²)] and incident rate S·Ω/(4π), and compute ε_int = R_net / [S·Ω/(4π)] × 100%.',
    'Plot R_net (cps) versus 1/d² (cm⁻²) to verify the linear inverse-square trend and compare the mean intrinsic efficiency against the reference value.',
  ],
  discussion: [
    'The solid-angle corrected intrinsic beta efficiency remains nearly constant across different source-to-window distances, confirming that the steep drop in gross count rate with distance is governed primarily by the geometric solid angle Ω/(4π) ∝ 1/d².',
    'Small deviations from 100% intrinsic efficiency arise from absorption of low-energy beta particles in the mica end-window and air column, backscattering from the source mount, and finite G-M tube dead time.',
  ],
  precautions: GM_BETA_PRECAUTIONS,
};

export const GM_BETA_VIVA: VivaItem[] = [
  {
    id: 1,
    question: 'What is the difference between absolute efficiency and intrinsic efficiency of a G-M counter?',
    answer:
      'Absolute efficiency (ε_abs = R_net / S) is the ratio of detected counts to all particles emitted by the source in all 4π directions, so it depends strongly on distance. Intrinsic efficiency (ε_int = R_net / [S · Ω/(4π)]) divides by only the particles incident on the detector window, making it a property of the detector and radiation energy.',
  },
  {
    id: 2,
    question: 'Why must a beta G-M tube have a very thin mica end-window?',
    answer:
      'Beta particles are light charged electrons that lose energy rapidly in solid matter. A thin mica window (typically 1.5–2.5 mg/cm²) allows medium- and high-energy beta particles to enter the sensitive gas volume without being absorbed before detection.',
  },
  {
    id: 3,
    question: 'How is the geometric solid-angle fraction Ω/(4π) calculated for a point source on the axis of a circular window?',
    answer:
      'For an axial point source at distance d from a circular window of radius a, the solid angle subtended is Ω = 2π[1 − d / √(d² + a²)], so the fraction of isotropic emissions striking the window is Ω/(4π) = ½[1 − d / √(d² + a²)].',
  },
  {
    id: 4,
    question: 'Why does plotting R_net versus 1/d² yield a nearly straight line?',
    answer:
      'When d is significantly larger than window radius a, the binomial expansion gives Ω/(4π) ≈ a² / (4d²). Since R_net = ε_int · S · Ω/(4π), R_net is directly proportional to 1/d² with slope ε_int · S · a² / 4.',
  },
  {
    id: 5,
    question: 'Why is background count subtracted from every reading?',
    answer:
      'Cosmic rays and natural environmental radioactivity produce a steady background rate R_bg even with no source present. Subtracting R_bg isolates the true net count rate R_net coming solely from the beta source.',
  },
  {
    id: 6,
    question: 'Why is the intrinsic efficiency of a G-M counter much higher for beta particles than for gamma rays?',
    answer:
      'Beta particles are directly ionizing charged particles that create many electron–ion pairs along their path inside the fill gas, giving high intrinsic efficiency (~50–95%). Uncharged gamma photons rarely interact with the low-density gas, yielding < 1–2% efficiency.',
  },
  {
    id: 7,
    question: 'What factors cause the measured intrinsic beta efficiency to be less than 100%?',
    answer:
      'Low-energy beta particles from the continuous beta spectrum are absorbed in the air gap and mica end-window before reaching the active gas volume, and very high count rates suffer dead-time counting losses.',
  },
  {
    id: 8,
    question: 'Why must the EHT voltage be kept strictly on the G-M plateau during efficiency measurements?',
    answer:
      'On the plateau region (typically around 450–500 V), the count rate is nearly independent of small voltage fluctuations, ensuring stable, reproducible efficiency without drifting or entering continuous discharge.',
  },
];
