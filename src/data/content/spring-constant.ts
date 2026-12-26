import { LabReportContent, VivaItem } from '../sharedTexts';

export const SPRING_CONSTANT_TEXTS = {
  title: 'Spring Constant and Effective Mass',
  subtitle:
    'Measure the vertical oscillation period T for different hanging masses m to determine the spring constant k and effective mass m_eff of a helical spring.',
  objective:
    'To determine the spring constant (force constant) k and the effective mass m_eff of a vertical helical spring by timing 20 oscillations for several distinct added masses m and plotting T² against m.',
  formulaBanner: 'T² = (4π² / k)(m + m_eff)   ⇒   k = 4π² / Slope   |   m_eff = Intercept / Slope',
  tableHeading: 'Observation Table: 20-Oscillation Timing vs Added Mass',
  vivaHeading: 'Viva Voce — Spring Constant and Effective Mass',
  precautions: [
    'Clamp the upper end of the helical spring rigidly to a heavy retort stand so the support does not vibrate during vertical oscillations.',
    'Displace the hanger straight downward by a small vertical amplitude (1–2 cm) so the motion stays purely vertical without sideways swinging.',
    'Do not overload the spring beyond its elastic limit, which would permanently deform the coils and invalidate Hooke’s law.',
    'Start and stop the stopwatch as the pointer passes its mean equilibrium position in the same direction (e.g. moving downward), where speed is highest and timing error is smallest.',
    'Count oscillation zero at the instant the stopwatch starts, then stop accurately on the 20th complete cycle to compute T = t₂₀ / 20.',
    'Include the mass of the weight hanger in the total added mass m recorded in the table.',
  ],
};

export const SPRING_CONSTANT_VIVA: VivaItem[] = [
  {
    id: 1,
    question: 'What is the physical meaning of the spring constant k?',
    answer:
      'The spring constant k (force constant) is the restoring force required per unit elastic extension or compression of the spring: k = F / x, expressed in N/m.',
  },
  {
    id: 2,
    question: 'Why does the graph of T² against added mass m have a positive y-intercept instead of passing through the origin?',
    answer:
      'A real helical spring has non-zero mass whose coils move with the oscillating load. Its kinetic energy adds an effective mass m_eff to the hanging load m, so T² = (4π²/k)(m + m_eff) has a non-zero intercept (4π²/k) m_eff at m = 0.',
  },
  {
    id: 3,
    question: 'What is the theoretical value of the effective mass m_eff of a uniform helical spring of mass m_s?',
    answer:
      'Integrating the kinetic energy along a uniform spring whose velocity varies linearly from zero at the fixed clamp to v at the moving end yields m_eff = m_s / 3 (one-third of the spring’s total mass).',
  },
  {
    id: 4,
    question: 'Why do we time 20 complete oscillations instead of a single oscillation?',
    answer:
      'Human start/stop reaction error (around ±0.1–0.2 s) is divided by 20 when computing T = t₂₀ / 20, reducing the uncertainty in period T by a factor of 20.',
  },
  {
    id: 5,
    question: 'Why should the stopwatch be triggered as the mass passes through the equilibrium position rather than at the extreme turning points?',
    answer:
      'At the equilibrium position the mass moves fastest, so the exact instant it crosses the pointer mark is sharply defined. At the turning points the mass slows down and reverses, making the exact instant difficult to judge.',
  },
  {
    id: 6,
    question: 'Does the period T of a vertical spring-mass oscillator depend on local gravity g?',
    answer:
      'No. Gravity shifts the static equilibrium position downward by mg/k, but the restoring force about equilibrium is still −kΔy. Therefore T = 2π√((m + m_eff)/k) is independent of g.',
  },
  {
    id: 7,
    question: 'How does the oscillation amplitude affect the time period T?',
    answer:
      'Within the elastic (Hookean) limit and for purely vertical motion, simple harmonic motion is isochronous: the period T is independent of small amplitude.',
  },
  {
    id: 8,
    question: 'What happens to the spring constant k if the helical spring is cut cleanly into two equal halves?',
    answer:
      'Each half has half as many coils, so under the same load F each half stretches only half as much. Thus each half has twice the stiffness: k_half = 2k.',
  },
];

export const SPRING_CONSTANT_REPORT: LabReportContent = {
  objective: SPRING_CONSTANT_TEXTS.objective,
  apparatus: [
    'Heavy retort stand with rigid clamp and bosshead',
    'Vertical helical steel spring',
    'Weight hanger with horizontal pointer and set of slotted masses (50 g to 300 g)',
    'Vertical millimeter scale mounted beside the pointer',
    'Digital stopwatch (least count 0.01 s)',
  ],
  theory: [
    'For a mass m suspended from a vertical helical spring of force constant k and effective mass m_eff (theoretically m_s / 3 for a uniform spring of mass m_s), small vertical oscillations obey simple harmonic motion with period T = 2π √((m + m_eff) / k).',
    'Squaring both sides yields the linear equation T² = (4π² / k) m + (4π² / k) m_eff. Plotting T² (s²) against added mass m (kg) yields a straight line with Slope = 4π² / k and y-intercept b = (4π² / k) m_eff. Hence k = 4π² / Slope (N/m) and m_eff = (b / Slope) × 1000 (g).',
  ],
  formula: 'T² = (4π² / k)(m + m_eff)   ⇒   k = 4π² / Slope,   m_eff = Intercept / Slope',
  procedure: [
    'Suspend the helical spring vertically from a rigid retort stand clamp and place a vertical millimeter scale beside the pointer.',
    'Attach the weight hanger and slotted masses for the first known total added mass m (in grams) and allow the system to settle at static equilibrium.',
    'Pull the hanger gently straight downward by about 1–2 cm and release smoothly to begin purely vertical harmonic oscillations.',
    'Start the stopwatch as the pointer crosses its equilibrium mark moving downward, count 20 complete oscillations, and stop the stopwatch to record t₂₀.',
    'Compute the time period T = t₂₀ / 20 and squared period T².',
    'Repeat the 20-oscillation timing for at least three distinct added masses m.',
    'Plot T² (s²) against added mass m (kg), determine the best-fit slope (4π² / k) and y-intercept b, then calculate k = 4π² / Slope and m_eff = (b / Slope) × 1000 g.',
  ],
  discussion: [
    'The positive y-intercept of the T² vs m straight line directly confirms that the moving coils of the helical spring contribute an effective inertia m_eff ≈ m_s / 3.',
    'Timing 20 complete oscillations across a wide range of hanging masses minimizes start/stop reaction error and constrains both k and m_eff accurately.',
  ],
  precautions: SPRING_CONSTANT_TEXTS.precautions,
};
