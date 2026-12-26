import { LabReportContent, VivaItem } from '../sharedTexts';

export const MELDE_TEXTS = {
  title: "Melde's Experiment",
  subtitle: 'Frequency of an Electrically Maintained Tuning Fork',
  formulaBanner: 'Transverse: f = (p / 2l)√(mg / μ)   |   Longitudinal: f = (p / l)√(mg / μ)',
  tableHeading: "Observation Table — Melde's Method",
  objective:
    "Determine the frequency of an electrically maintained tuning fork by forming transverse standing waves on a stretched thread in both transverse and longitudinal arrangements (Melde's method).",
  precautions: [
    'Keep the cotton or silk thread strictly horizontal between the tuning fork prong and the top of the pulley.',
    'Use a very light, uniform, untwisted thread and measure its linear mass density μ carefully by weighing a known long length (at least 5 m).',
    'Include the mass of the light scale pan itself in the total suspended mass m = m_pan + m_added for every reading.',
    'Adjust the distance between the tuning fork and pulley slowly until stationary loops appear sharp with crisp, motionless nodes.',
    'Ensure the pulley turns freely with minimal friction so the horizontal tension equals mg accurately.',
    'Keep the vibration amplitude small and adjust the electromagnet contact screw smoothly so the fork vibrates steadily without sparking.',
    'Record readings in both transverse and longitudinal arrangements and check that both give the same fork frequency.',
    'Switch off the electromagnet DC supply immediately after completing measurements to avoid heating the coil.',
  ],
  vivaHeading: "Viva Voce Questions — Melde's Experiment",
};

export const MELDE_VIVA: VivaItem[] = [
  {
    id: 1,
    question: "What is the basic principle of Melde's experiment?",
    answer:
      'An electrically maintained tuning fork excites transverse stationary waves on a light stretched thread. Knowing the tension T = mg, thread linear mass density μ, vibrating length l, and number of loops p, the fork frequency is determined from the standing-wave relation.',
  },
  {
    id: 2,
    question: 'Why does the longitudinal arrangement have twice the factor (p/l instead of p/2l) in the frequency formula?',
    answer:
      'In the longitudinal arrangement, the fork prong pulls and releases the thread along its length. The thread executes only one complete transverse vibration for every two complete vibrations of the fork (parametric resonance), so f_fork = 2 f_thread = (p / l) √(mg / μ).',
  },
  {
    id: 3,
    question: 'What is the difference between transverse and longitudinal arrangements in this experiment?',
    answer:
      'In the transverse arrangement, the tuning fork prongs vibrate perpendicular to the thread, and the thread vibrates at the same frequency as the fork. In the longitudinal arrangement, the prongs vibrate parallel to the thread, and the thread vibrates transversely at half the fork frequency.',
  },
  {
    id: 4,
    question: 'Are the waves formed on the thread in the longitudinal arrangement longitudinal waves?',
    answer:
      'No! In both arrangements the visible stationary loops on the thread are transverse standing waves. The name "longitudinal arrangement" refers only to the direction of vibration of the tuning fork prongs relative to the thread.',
  },
  {
    id: 5,
    question: 'What is the distance between two consecutive nodes in a Melde standing wave?',
    answer:
      'The distance between two consecutive nodes equals half a wavelength (λ / 2), which corresponds to one complete loop. Therefore, for p loops in length l, we have l = p (λ / 2).',
  },
  {
    id: 6,
    question: 'Why is an electrically maintained tuning fork used instead of an ordinary hand-struck tuning fork?',
    answer:
      'An ordinary tuning fork dies out within a few seconds, making it impossible to adjust the load and length to form steady loops. The electromagnet interrupter supplies periodic impulses that keep the fork vibrating at constant amplitude indefinitely.',
  },
  {
    id: 7,
    question: 'Why should we include the mass of the scale pan when calculating tension T?',
    answer:
      'Tension in the thread is produced by the total weight hanging from the pulley end, which is the sum of the slotted weights and the scale pan itself: T = (m_pan + m_slotted) g. Omitting the pan introduces a systematic underestimate in tension and frequency.',
  },
  {
    id: 8,
    question: 'For a fixed number of loops p, what graph do you get when plotting l² against suspended mass m?',
    answer:
      'Since l² = (p² g / 4 f² μ) m in transverse mode (or (p² g / f² μ) m in longitudinal mode), plotting l² against m for a fixed p yields a straight line passing through the origin whose slope directly gives the fork frequency f.',
  },
];

export const MELDE_REPORT: LabReportContent = {
  objective: MELDE_TEXTS.objective,
  formula: MELDE_TEXTS.formulaBanner,
  apparatus: [
    'Electrically maintained tuning fork with electromagnet and contact interrupter',
    'DC power supply (4–6 V) with connecting wires and switch',
    'Light uniform cotton or silk thread of known linear mass density μ',
    'Frictionless pulley clamped to the edge of the table',
    'Light scale pan and fractional slotted weight box (5 g to 100 g)',
    'Metre scale (100–150 cm) for measuring vibrating thread length l',
  ],
  theory: [
    'When a stretched uniform thread of linear mass density μ and length l is set into steady transverse stationary vibrations under tension T = mg, the frequency of the thread forming p loops is f_thread = (p / 2l) √(mg / μ).',
    'In the transverse arrangement, the tuning fork prongs vibrate perpendicular to the length of the thread, so the thread vibrates with the same frequency as the fork: f = (p / 2l) √(mg / μ).',
    'In the longitudinal arrangement, the tuning fork prongs vibrate parallel to the thread. Each full cycle of the thread requires two full cycles of tension variation by the prong, so f = 2 f_thread = (p / l) √(mg / μ).',
    'For a fixed number of loops p, squaring gives l² ∝ m, and for a fixed vibrating length l, p ∝ 1 / √m. Both relations provide graphical checks of the standing-wave laws.',
  ],
  procedure: [
    'Weigh a measured length (e.g., 5–10 m) of the uniform thread on an accurate balance to determine its linear mass density μ = M / L (kg/m). Weigh the empty scale pan m_pan.',
    'Place the electrically maintained tuning fork in the transverse position (prongs perpendicular to the thread). Tie one end of the thread to a prong, pass it horizontally over the pulley, and tie the other end to the scale pan.',
    'Connect the DC supply through the electromagnet coil and switch ON the power. Adjust the contact screw until the tuning fork vibrates smoothly with steady amplitude.',
    'Place slotted weights in the pan so total mass is m = m_pan + m_added. Slide the fork stand slowly along the bench until clear, stationary standing-wave loops form with crisp nodes.',
    'Count the exact number of loops p and measure the vibrating thread length l between the fork prong and the top of the pulley using the metre scale.',
    'Repeat for several different masses m in transverse mode, then rotate the tuning fork by 90° into the longitudinal arrangement (prongs parallel to the thread) and take additional readings.',
    'Compute the fork frequency f for each observation, plot l² vs m (or p vs 1/√m), find the mean frequency, and calculate percentage error against the fork’s marked frequency.',
  ],
  precautions: MELDE_TEXTS.precautions,
  discussion: [
    'Transverse and longitudinal modes yield consistent values of the tuning fork frequency once the factor of 2 in the longitudinal formula is properly applied.',
    'Main sources of experimental uncertainty include pulley bearing friction (making actual tension slightly different from mg), slight non-uniformity of the thread linear density μ, and small parallax when locating nodes near the prong and pulley.',
  ],
};
