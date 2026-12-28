import { LabReportContent, VivaItem } from '../sharedTexts';

export const HALL_TEXTS = {
  objective:
    'To study the Hall effect in a rectangular semiconductor crystal slab, measure the transverse Hall voltage V_H as a function of magnetic field B at constant probe current I, and determine the Hall coefficient R_H, majority carrier concentration n, and semiconductor type (n-type or p-type).',
  formulaBanner:
    'V_H = (R_H I B) / t  |  R_H = (V_H t) / (I B)  |  n = 1 / (e |R_H|)  |  Sign(R_H) → n-type (−) or p-type (+)',
};

export const HALL_PRECAUTIONS: string[] = [
  'Keep both the constant-current supply and electromagnet power supply OFF while mounting the semiconductor Hall probe between the magnet pole pieces.',
  'Align the broad face of the semiconductor slab strictly perpendicular to the uniform magnetic field B between the pole faces.',
  'Maintain a constant probe current I throughout the entire magnetic field sweep so V_H varies strictly linearly with B.',
  'Note the exact polarity (+ or −) of the Hall millivoltmeter carefully, because the sign of V_H determines whether majority carriers are electrons (n-type) or holes (p-type).',
  'Avoid excessive probe current that could Joule-heat the thin semiconductor crystal and alter its carrier concentration.',
  'Measure the magnetic field B at the exact central region of the pole gap where the Hall slab is positioned.',
];

export const HALL_REPORT: LabReportContent = {
  objective: HALL_TEXTS.objective,
  theory: [
    'When a current-carrying semiconductor slab of thickness t is placed in a transverse magnetic field B perpendicular to the current I, moving charge carriers experience the Lorentz force F = q(v_d × B) that deflects them toward one lateral face of the crystal.',
    'Charge accumulates on the transverse faces until the resulting transverse Hall electric field E_H exactly balances the magnetic force: qE_H = qv_d B. This produces a measurable transverse Hall voltage V_H = (R_H I B) / t across the width of the slab.',
    'The Hall coefficient R_H = V_H t / (I B) has units of m³/C and is inversely proportional to majority carrier concentration: R_H = −1/(n e) for n-type semiconductors (electrons) and R_H = +1/(p e) for p-type semiconductors (holes).',
    'Plotting signed Hall voltage V_H (mV) against magnetic field B (T) at fixed probe current I yields a straight line through the origin with slope S = ΔV_H / ΔB = R_H I / t. From the slope we calculate R_H = S·t / I, carrier density n = 1 / (e |R_H|), and identify the carrier type from the sign of R_H.',
  ],
  formula: 'R_H = (V_H t) / (I B)   |   Slope = ΔV_H / ΔB = R_H I / t   |   n = 1 / (e |R_H|)',
  apparatus: [
    'Rectangular semiconductor crystal slab mounted on a Hall probe PCB (thickness t = 0.50 mm)',
    'Electromagnet with flat pole pieces and variable DC magnet power supply (0.10–0.60 T)',
    'Constant-current DC probe supply (2.0–6.0 mA) with digital milliammeter',
    'High-impedance signed digital Hall millivoltmeter (0.01 mV resolution)',
    'Calibrated digital Gaussmeter / Teslameter for magnetic field B',
  ],
  procedure: [
    'Position the semiconductor slab centrally between the electromagnet pole faces perpendicular to the magnetic field with both supplies OFF.',
    'Select a constant probe current I (e.g., 4.0 mA) and switch the constant-current supply and electromagnet ON.',
    'Set the magnetic field to B = 0.10 T using the Gaussmeter readout and record the signed Hall voltage V_H (mV) on the millivoltmeter.',
    'Increase the magnetic field B in regular steps (0.20, 0.30, 0.40, 0.50, and 0.60 T) while holding probe current I strictly constant, recording V_H at each field.',
    'Plot signed Hall voltage V_H (mV) against magnetic field B (T) and determine the linear slope S = ΔV_H / ΔB.',
    'Calculate Hall coefficient R_H = S·t / I (m³/C), majority carrier concentration n = 1 / (e |R_H|) (m⁻³), and identify n-type (R_H < 0) or p-type (R_H > 0) conduction.',
  ],
  discussion: [
    'The linear proportionality between Hall voltage V_H and magnetic field B at constant sample current confirms the transverse Lorentz-force equilibrium.',
    'Because the Hall coefficient directly reveals both the sign and density of majority carriers, Hall measurements remain the primary characterization technique in semiconductor physics.',
  ],
  precautions: HALL_PRECAUTIONS,
};

export const HALL_VIVA: VivaItem[] = [
  {
    id: 1,
    question: 'What is the Hall effect?',
    answer:
      'The Hall effect is the production of a transverse voltage difference (Hall voltage V_H) across a current-carrying conductor or semiconductor when a magnetic field is applied perpendicular to the current flow.',
  },
  {
    id: 2,
    question: 'How does the Hall effect distinguish between n-type and p-type semiconductors?',
    answer:
      'Although electrons and holes drift in opposite directions for the same conventional current, the magnetic Lorentz force q(v_d × B) deflects both toward the same side of the slab, creating opposite charge polarities and opposite signs of V_H and R_H (negative for n-type, positive for p-type).',
  },
  {
    id: 3,
    question: 'Why is the Hall voltage much larger in semiconductors than in metals?',
    answer:
      'Since R_H = 1/(n e), Hall voltage is inversely proportional to carrier concentration n. Semiconductors have orders-of-magnitude fewer charge carriers than metals, producing millivolt Hall voltages instead of nanovolts.',
  },
  {
    id: 4,
    question: 'Why must the semiconductor slab be made very thin (t ≈ 0.5 mm)?',
    answer:
      'Because V_H = R_H I B / t is inversely proportional to thickness t, using a thin crystal maximizes the transverse Hall voltage for clean, accurate measurement.',
  },
  {
    id: 5,
    question: 'What is the physical meaning and SI unit of the Hall coefficient R_H?',
    answer:
      'The Hall coefficient R_H = E_H / (J B) equals the transverse Hall electric field per unit current density and unit magnetic field; its SI unit is m³/C (or Ω·m/T).',
  },
  {
    id: 6,
    question: 'Why is a high-impedance digital voltmeter used to measure V_H?',
    answer:
      'A high input impedance prevents drawing appreciable current from the transverse Hall contacts, avoiding ohmic voltage drop across the crystal’s internal resistance.',
  },
  {
    id: 7,
    question: 'What is the Hall angle θ_H?',
    answer:
      'The Hall angle is the angle between the total electric field inside the slab and the applied longitudinal electric field, given by tan(θ_H) = E_H / E_x = μ B, where μ is carrier mobility.',
  },
  {
    id: 8,
    question: 'How is carrier mobility μ obtained once R_H and electrical conductivity σ are known?',
    answer:
      'Using σ = n e μ and |R_H| = 1/(n e), the Hall mobility is simply μ_H = |R_H| σ = |R_H| / ρ.',
  },
];
