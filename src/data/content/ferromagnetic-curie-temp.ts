import type { LabReportContent, VivaItem } from '../sharedTexts';

export const CURIE_TEXTS = {
  pageTitle: 'Ferromagnetic Curie Temperature',
  objective:
    'To investigate the variation of secondary-coil induced emf (proportional to magnetic permeability μ_r) with temperature for a ferromagnetic core inside an electric furnace during heating and cooling, and hence determine its Curie temperature T_c.',
  formulaSummary:
    'E(T) ∝ μ_r(T) = 1 + χ(T)  |  T < T_c: Ferromagnetic  |  T > T_c: χ(T) = C / (T − T_c) (Paramagnetic)',
} as const;

export const CURIE_PRECAUTIONS: string[] = [
  'Keep the primary AC excitation current I_p (100 mA at 1 kHz) strictly constant throughout both heating and cooling sweeps so variations in secondary emf reflect changes in core permeability alone.',
  'Heat the electric furnace gradually and allow the thermocouple and ferromagnetic core to approach thermal equilibrium before recording each temperature–emf pair, minimizing thermal lag.',
  'Take closer temperature intervals (every 10–15 °C) near the expected Curie transition where the induced emf drops sharply, so the steepest-slope inflection point T_c is located accurately.',
  'Continue heating at least 40–60 °C above the sharp drop to confirm that the induced emf flattens out to a small, nearly constant paramagnetic/air-core baseline.',
  'Switch to cooling mode and record several points as the furnace cools back through T_c to verify that ferromagnetic ordering recovers reversibly.',
  'Do not touch the hot ceramic furnace tube or thermocouple sheath during or immediately after the run, and switch the furnace and AC oscillator OFF when finished.',
];

export const CURIE_REPORT: LabReportContent = {
  objective: CURIE_TEXTS.objective,
  theory: [
    'Below the Curie temperature T_c, exchange interactions align atomic magnetic moments within Weiss domains inside a ferromagnetic specimen, giving a very high relative permeability μ_r ≫ 1. When the ferromagnetic rod forms the core of a coaxial primary–secondary transformer coil driven by a constant AC current I_p at frequency f, the mutual inductance M ∝ μ_r(T) induces a large RMS emf E(T) in the secondary pickup coil.',
    'As furnace temperature T rises toward T_c, thermal energy k_B T increasingly disrupts spin alignment across domains. Just below T_c, spontaneous magnetization collapses rapidly and the induced secondary emf E(T) drops steeply to a small, nearly constant baseline corresponding to the air-core/paramagnetic flux linkage.',
    'Above T_c, the material behaves as a paramagnet obeying the Curie–Weiss law χ(T) = C / (T − T_c), with μ_r ≈ 1. Plotting induced emf E(T) against temperature T for both heating and cooling reveals the sharp ferromagnetic-to-paramagnetic transition; the steepest falling slope (inflection point) locates the Curie temperature T_c (for example 358 °C for pure Nickel, 210 °C for Mn–Zn soft ferrite, and 115 °C for Cu–Ni Monel alloy).',
  ],
  formula:
    'E(T) = ω M(T) I_p ∝ μ_r(T)  |  T_c = inflection point of maximum |dE/dT|  |  Above T_c: χ(T) = C / (T − T_c)',
  apparatus: [
    'Electric tube furnace with variable power / PID temperature controller (30–460 °C)',
    'Coaxial primary excitation coil and secondary pickup coil wound on heat-resistant ceramic former',
    'Ferromagnetic specimen rod (Pure Nickel, Mn–Zn Soft Ferrite, or Cu–Ni Monel alloy)',
    'Constant-amplitude AC oscillator / current source (100 mA RMS, 1.0 kHz) driving the primary coil',
    'Digital AC millivoltmeter connected across the secondary pickup coil',
    'K-type thermocouple touching the core with digital temperature meter (°C)',
  ],
  procedure: [
    'Insert the chosen ferromagnetic specimen rod cleanly inside the coaxial transformer coil inside the electric tube furnace and ensure the thermocouple junction contacts the specimen.',
    'Confirm the furnace and AC primary power start OFF. Verify connections from the 1 kHz AC source to the primary coil and from the secondary pickup coil to the AC millivoltmeter.',
    'Switch Power ON, verify constant primary current I_p = 100 mA, and record the initial low-temperature induced emf E (mV) and temperature T (°C).',
    'In Heating mode, increase furnace temperature in regular steps (at least 8 points spanning well below T_c, closely spaced across the steep drop, and continuing well above T_c onto the flat paramagnetic baseline).',
    'Switch to Cooling mode and record several points while the specimen cools back through T_c to verify magnetic reversibility and note minor thermal lag.',
    'Plot E (mV) against T (°C) for heating and cooling, determine T_c from the steepest-drop inflection point, compare against the accepted literature value to calculate percentage error, and switch Power OFF.',
  ],
  discussion: [
    'The sharp collapse in secondary induced emf directly tracks the loss of long-range ferromagnetic domain alignment as thermal agitation overcomes exchange coupling at the Curie temperature T_c.',
    'Recording cooling points confirms that the ferromagnetic–paramagnetic phase transition is reversible, with a small 3–4 °C offset between heating and cooling curves arising from finite thermal lag between the core interior and thermocouple junction.',
  ],
  precautions: CURIE_PRECAUTIONS,
};

export const CURIE_VIVA: VivaItem[] = [
  {
    id: 1,
    question: 'What is the ferromagnetic Curie temperature T_c?',
    answer:
      'The Curie temperature T_c is the critical temperature above which a ferromagnetic material loses its spontaneous magnetization and long-range domain alignment, transforming into a paramagnetic state because thermal energy overcomes quantum exchange interactions.',
  },
  {
    id: 2,
    question: 'Why is the secondary-coil induced emf proportional to the relative permeability of the specimen?',
    answer:
      'For a primary coil carrying constant AC current I_p at fixed angular frequency ω, the magnetic flux linking the secondary coil is Φ ∝ μ_r(T) I_p. By Faraday’s law, the induced RMS emf E = ω M I_p is therefore directly proportional to the core’s relative permeability μ_r(T).',
  },
  {
    id: 3,
    question: 'Why does the induced emf NOT drop completely to zero above the Curie temperature?',
    answer:
      'Even after ferromagnetic ordering vanishes (μ_r → 1), the primary and secondary coils still share air-core magnetic flux (plus a very small paramagnetic contribution), producing a small constant baseline induced emf E_base above T_c.',
  },
  {
    id: 4,
    question: 'State the Curie–Weiss law and explain its physical meaning above T_c.',
    answer:
      'Above T_c, magnetic susceptibility obeys χ(T) = C / (T − T_c), where C is the Curie constant and T_c is the Curie temperature. It describes how paramagnetic susceptibility decreases hyperbolically with temperature while diverging as T approaches T_c from above.',
  },
  {
    id: 5,
    question: 'What causes the small temperature difference between the heating and cooling curves?',
    answer:
      'Thermal lag between the furnace heater, the thermocouple sensor, and the interior of the ferromagnetic rod causes the measured temperature to lead slightly during heating and lag slightly during cooling, shifting the two curves by a few degrees Celsius even though the phase transition itself is reversible.',
  },
  {
    id: 6,
    question: 'Why must the primary AC current and frequency be kept constant during the entire run?',
    answer:
      'Because induced emf scales as E ∝ f · I_p · μ_r(T), any drift in primary current I_p or frequency f would alter E independently of temperature and distort the shape of the transition curve and measured T_c.',
  },
  {
    id: 7,
    question: 'How does the accepted Curie temperature of Nickel compare with Iron and Mn–Zn soft ferrite?',
    answer:
      'Pure Nickel has an accepted Curie temperature of 358 °C (631 K), which is much lower than pure Iron (~770 °C) and easily reached in a standard bench tube furnace, while Mn–Zn soft ferrite has an even lower T_c around 210 °C.',
  },
  {
    id: 8,
    question: 'What is the Hopkinson effect sometimes observed just below the Curie temperature?',
    answer:
      'Just below T_c, magnetic anisotropy drops slightly faster than spontaneous magnetization, temporarily making domain walls easier to move in weak AC fields. This can produce a modest shoulder or slight rise in initial permeability immediately before the sharp collapse at T_c.',
  },
];
