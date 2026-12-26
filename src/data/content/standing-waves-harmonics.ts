import { LabReportContent, VivaItem } from '../sharedTexts';

export const STANDING_WAVES_TEXTS = {
  title: 'Standing Waves and Harmonics',
  subtitle: 'Harmonic Modes on a Stretched String & Verification of f_n = n f₁',
  formulaBanner: 'f_n = n f₁ = (n / 2L)√(T / μ)   |   T = M g   |   μ = n² T / (4 L² f_n²)',
  tableHeading: 'Observation Table — Standing Waves & Harmonics',
  objective:
    'Study standing waves and higher harmonics on a stretched sonometer-type string, verify the harmonic law f_n = n f₁ and inverse length relation f ∝ 1/L, and determine the fundamental frequency f₁ and linear mass density μ of the string.',
  precautions: [
    'Use a uniform, kink-free metal string and verify the pulley turns freely so string tension equals T = M g accurately.',
    'Keep both movable bridges upright and perpendicular to the string so their sharp edges define clean boundary nodes.',
    'Measure the vibrating length L strictly between the inner knife-edges of the two bridges without parallax error.',
    'Excite or pluck the string at an antinode (such as L / 2n from a bridge) so the desired n-th harmonic forms strongly without suppressing it.',
    'Sweep the driving frequency slowly near each resonance and record the exact frequency where the standing-wave amplitude peaks sharply.',
    'Wait for the hanging mass to stop swinging before taking any resonance measurement.',
    'Do not overload the string beyond its elastic limit, and switch off the frequency driver power when measurements are finished.',
  ],
  vivaHeading: 'Viva Voce Questions — Standing Waves and Harmonics',
};

export const STANDING_WAVES_VIVA: VivaItem[] = [
  {
    id: 1,
    question: 'What is a standing (stationary) wave on a stretched string?',
    answer:
      'A standing wave is formed by the superposition of two identical transverse waves of the same frequency and amplitude travelling in opposite directions along the string after reflection from the fixed bridges. Energy does not propagate past the fixed nodes.',
  },
  {
    id: 2,
    question: 'What are nodes and antinodes, and how many of each appear in the n-th harmonic?',
    answer:
      'Nodes are points of permanent zero displacement, and antinodes are points of maximum vibration amplitude. For a string fixed at both bridges oscillating in the n-th harmonic, there are n vibrating loops, n antinodes, and (n + 1) nodes including the two bridges.',
  },
  {
    id: 3,
    question: 'How does the wavelength λ_n of the n-th harmonic relate to the vibrating string length L?',
    answer:
      'Because each loop equals half a wavelength (λ_n / 2) and n loops span length L, we have L = n (λ_n / 2), so λ_n = 2 L / n.',
  },
  {
    id: 4,
    question: 'Why are the harmonic frequencies integer multiples of the fundamental frequency (f_n = n f₁)?',
    answer:
      'The wave speed v = √(T / μ) depends only on tension T and linear mass density μ, so it is the same for all modes. Combining v = f_n λ_n with λ_n = 2 L / n gives f_n = n (v / 2L) = n f₁.',
  },
  {
    id: 5,
    question: 'Where should you pluck or excite the string to excite the n-th harmonic strongly?',
    answer:
      'Plucking or driving the string at an antinode—such as distance L / (2n) from either bridge—strongly excites the n-th harmonic, whereas plucking at a node (like L/2 for even harmonics) suppresses that harmonic.',
  },
  {
    id: 6,
    question: 'What physical quantity does the slope of the f versus n graph represent?',
    answer:
      'Since f_n = f₁ · n, plotting measured resonant frequency f against harmonic number n at constant length L and tension T produces a straight line through the origin whose slope equals the fundamental frequency f₁.',
  },
  {
    id: 7,
    question: 'How does the fundamental frequency change if the vibrating length L is halved at constant tension?',
    answer:
      'Because f₁ = (1 / 2L) √(T / μ) is inversely proportional to L, halving the vibrating length doubles the fundamental frequency (and plotting f versus 1/L gives a straight line through the origin).',
  },
  {
    id: 8,
    question: 'How is the linear mass density μ of the string determined from the harmonic measurements?',
    answer:
      'Rearranging f_n = (n / 2L) √(T / μ) yields μ = (n² T) / (4 L² f_n²), where T = M g is in newtons, L is in metres, and f_n is in hertz, giving μ in kg/m.',
  },
];

export const STANDING_WAVES_REPORT: LabReportContent = {
  objective: STANDING_WAVES_TEXTS.objective,
  formula: STANDING_WAVES_TEXTS.formulaBanner,
  apparatus: [
    'Sonometer-type hollow wooden sounding box with mounted metre scale',
    'Uniform stretched metal string passing over a frictionless pulley',
    'Two sharp triangular movable bridges to adjust vibrating length L',
    'Weight hanger and slotted masses M (1.0 kg to 5.0 kg) for tension T = M g',
    'Electromagnetic / mechanical variable-frequency driver with digital Hz readout',
    'Plucking marker / paper rider for locating antinodes and nodes',
  ],
  theory: [
    'Transverse waves travel along a stretched uniform string of linear mass density μ under tension T = M g with speed v = √(T / μ).',
    'When the string is bounded by two fixed bridges separated by length L, reflection produces standing waves only when an integer number n of half-wavelengths fits between the bridges: L = n (λ_n / 2).',
    'The allowed harmonic frequencies are therefore f_n = (n / 2L) √(T / μ) = n f₁, where f₁ = (1 / 2L) √(T / μ) is the fundamental frequency (n = 1).',
    'Plotting f against n for fixed L and T yields a straight line through the origin with slope f₁. Plotting f against 1/L for fixed n and T also yields a straight line through the origin. Linear mass density follows from μ = (n² T) / (4 L² f_n²).',
  ],
  procedure: [
    'Place the sonometer box on a level bench, check that the uniform wire passes cleanly over both movable bridges and the pulley groove, and hang a known mass M (e.g., 2.0 kg) so tension T = M g.',
    'Set the two movable bridges to a chosen vibrating length L (e.g., 60.0 cm) and note the exact separation on the metre scale.',
    'Switch ON the variable-frequency string driver positioned near an antinode (plucking point L / 2n).',
    'Starting with the fundamental mode (n = 1), slowly sweep the driving frequency until the string vibrates with maximum steady amplitude in 1 single loop. Record (L, M, T, n = 1, f₁).',
    'Increase the driving frequency smoothly to locate successive higher harmonics (n = 2, 3, 4, 5 loops), counting the stationary nodes and antinodes for each mode and recording f_n.',
    'To verify the inverse-length law f ∝ 1/L as well, shift the movable bridge to additional lengths L (e.g., 40, 50, 70, 80 cm) at fixed tension and record resonance frequencies.',
    'Plot f vs n (extracting fundamental frequency f₁ from the slope) and f vs 1/L, calculate the string linear mass density μ and wave speed v, and evaluate percentage errors.',
  ],
  precautions: STANDING_WAVES_TEXTS.precautions,
  discussion: [
    'The linear f versus n plot passes cleanly through the origin, confirming that harmonic frequencies on a stretched string form exact integer multiples f_n = n f₁.',
    'Minor experimental deviations arise from finite string stiffness (slight inharmonicity at higher n), pulley bearing friction slightly altering T from M g, and small uncertainty in locating exact bridge contact points.',
  ],
};
