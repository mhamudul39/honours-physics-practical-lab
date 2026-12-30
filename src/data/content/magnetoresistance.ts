import type { LabReportContent, VivaItem } from '../sharedTexts';

export const MR_TEXTS = {
  pageTitle: 'Magnetoresistance',
  objective:
    'To measure the change in electrical resistance R(B) of a bismuth or semiconductor probe placed perpendicular to a magnetic field B at constant sample current, verify the low-field quadratic dependence MR = a B² and ±B symmetry, and determine the magnetoresistance coefficient a.',
  formulaSummary:
    'R(B) = V / I  |  MR = [R(B) − R(0)] / R(0)  |  MR (%) = 100 · a B²  |  a = Slope of MR vs B² (T⁻²)',
} as const;

export const MR_PRECAUTIONS: string[] = [
  'Mount the magnetoresistance probe strictly perpendicular to the magnetic field lines at the centre of the electromagnet pole gap so the field across the sample is uniform.',
  'Keep the sample DC current I strictly constant and small (5–20 mA) to avoid Joule heating, which would otherwise raise sample resistance independently of the magnetic field.',
  'Record the zero-field resistance R(0) carefully with the electromagnet current set to 0.00 A before ramping the field, ensuring no residual pole magnetization biases the baseline.',
  'Measure sample voltage V at each field value only after both the electromagnet current ammeter and the gaussmeter reading have stabilized.',
  'Reverse the electromagnet polarity and repeat measurements at matching negative field magnitudes (−B) to verify that transverse magnetoresistance is an even function of B and free from Hall-voltage misalignment.',
  'Reduce the electromagnet current smoothly back to zero before switching the magnet power supply OFF to avoid large inductive voltage spikes.',
];

export const MR_REPORT: LabReportContent = {
  objective: MR_TEXTS.objective,
  theory: [
    'When a current-carrying semiconductor or semimetal such as bismuth is placed in a transverse magnetic field B, moving charge carriers experience the Lorentz force F = q(v × B), which deflects them sideways from the applied electric field direction. Although the transverse Hall electric field balances the average Lorentz force for carriers moving at the mean drift speed, real solids contain carriers with a thermal spread of velocities (and in bismuth, both electrons and holes with different mobilities).',
    'Faster and slower carriers remain deflected into curved cyclotron arcs between lattice collisions, lengthening their effective path length and reducing their forward drift component along the sample. Consequently, the electrical resistance increases with magnetic field: R(B) > R(0).',
    'The fractional magnetoresistance ratio is defined as MR = [R(B) − R(0)] / R(0) (often expressed as a percentage). At low magnetic fields (μB ≪ 1), transverse magnetoresistance increases quadratically with field strength, MR = a B², and is symmetric under field reversal (MR(+B) = MR(−B)). Plotting MR versus B² yields a straight line through the origin whose slope directly gives the sample constant a in T⁻².',
  ],
  formula:
    'R(B) = V / I  |  MR = [R(B) − R(0)] / R(0)  |  MR = a B²  |  Slope of MR vs B² = a (T⁻²)',
  apparatus: [
    'Electromagnet with flat parallel pole pieces, constant-current magnet power supply, polarity reversing switch, and magnet ammeter (0–4 A)',
    'Calibrated digital Hall gaussmeter (0–0.60 T) positioned in the pole gap',
    'Magnetoresistance probe (Bismuth, n-type InSb, or n-type Germanium) mounted transversely in the pole gap',
    'Regulated constant-current DC source (5–20 mA) driving the probe',
    'High-resolution digital millivoltmeter (0.001 mV resolution) across the probe terminals',
  ],
  procedure: [
    'Mount the selected magnetoresistance probe cleanly at the centre of the electromagnet pole gap with its current axis perpendicular to the magnetic field B.',
    'Confirm both the sample current supply and electromagnet power start OFF. Set a constant probe current I (e.g., 10 mA) and switch Power ON.',
    'With magnet current I_m = 0.00 A (B = 0.00 T), record the zero-field voltage V(0) to obtain R(0) = V(0) / I.',
    'In Forward (+B) polarity, step the electromagnet current across at least 6 field values from 0.00 T up to 0.60 T, recording magnetic field B and steady probe voltage V at each step.',
    'Switch the electromagnet polarity to Reversed (−B) and repeat measurements at matching negative field magnitudes to verify even symmetry MR(+B) = MR(−B).',
    'Calculate R(B) = V/I, MR(%) = 100·[R(B) − R(0)]/R(0), and B², plot MR(%) vs B and MR(%) vs B², determine the sample constant a from the through-origin slope, compute percentage error against the stated setup value, and ramp the magnet down to zero before switching OFF.',
  ],
  discussion: [
    'The measured resistance increased cleanly with magnetic field magnitude in both forward (+B) and reversed (−B) directions, confirming the symmetric parabolic behaviour predicted by Lorentz-force carrier deflection.',
    'Plotting MR against B² linearized the low-field data through the origin with high R², yielding a magnetoresistance constant a in close agreement with the stated probe specification.',
  ],
  precautions: MR_PRECAUTIONS,
};

export const MR_VIVA: VivaItem[] = [
  {
    id: 1,
    question: 'What is the physical origin of ordinary transverse magnetoresistance in a semiconductor or bismuth?',
    answer:
      'In a transverse magnetic field B, charge carriers experience a Lorentz force q(v × B) that deflects them sideways. Because carriers have a distribution of velocities (or both electrons and holes are present in bismuth), the Hall field only cancels the Lorentz force on average; faster and slower carriers follow curved paths between collisions, lengthening their effective trajectories and increasing electrical resistance.',
  },
  {
    id: 2,
    question: 'Why does magnetoresistance vary quadratically with B (MR = a B²) at low magnetic fields?',
    answer:
      'By Onsager symmetry, resistance must be an even function of magnetic field (R(B) = R(−B)) in an isotropic non-magnetic conductor, so the first-order term in B vanishes. Expanding in powers of the dimensionless Hall angle (μB) therefore starts at second order: MR ∝ (μB)² = a B² for μB ≪ 1.',
  },
  {
    id: 3,
    question: 'Why is Bismuth or n-type InSb commonly used in undergraduate magnetoresistance labs instead of copper?',
    answer:
      'Since low-field magnetoresistance scales with the square of carrier mobility (a ∝ μ²), high-mobility materials like Bismuth and n-InSb produce easily measurable 5–25% resistance changes at benchtop fields under 0.6 T, whereas ordinary metals like copper have much lower mobility and show negligible change at room temperature.',
  },
  {
    id: 4,
    question: 'Why do we repeat the measurements with the magnetic field reversed (−B)?',
    answer:
      'True magnetoresistance is an even function of B (MR(+B) = MR(−B)), whereas any stray Hall voltage caused by slightly misaligned voltage leads is an odd function of B (changing sign when B reverses). Comparing +B and −B verifies symmetry and reveals any unwanted Hall pickup.',
  },
  {
    id: 5,
    question: 'Why must the sample current I be held strictly constant throughout the field sweep?',
    answer:
      'We calculate R(B) = V/I and detect small percentage changes over R(0). If I drifts or causes Joule self-heating of the sample, the resulting temperature-induced change in resistance can easily mask or distort the true magnetic field dependence.',
  },
  {
    id: 6,
    question: 'What happens if the magnetic field is aligned parallel to the current (longitudinal magnetoresistance) instead of perpendicular?',
    answer:
      'When B is parallel to the drift velocity v, the cross product v × B vanishes for carriers moving along the current axis, so the Lorentz deflection is greatly reduced and longitudinal magnetoresistance is much smaller than transverse magnetoresistance.',
  },
  {
    id: 7,
    question: 'Why does a simplified single-carrier Drude model with identical carrier speeds predict zero magnetoresistance?',
    answer:
      'If every carrier moved at the exact same drift velocity, the transverse Hall electric field would cancel the Lorentz force identically on every single carrier, leaving all paths straight and R(B) = R(0). Non-zero magnetoresistance requires either a velocity/relaxation-time distribution, non-spherical Fermi surfaces, or two-carrier (electron + hole) conduction.',
  },
  {
    id: 8,
    question: 'Why should the electromagnet current be reduced gradually to zero before switching off the power supply?',
    answer:
      'A laboratory electromagnet has large inductance L. Abruptly interrupting the magnet current creates a huge back-emf (−L dI/dt) that can damage the power supply switches, arc across contacts, or induce voltage spikes in the sensitive probe circuit.',
  },
];
