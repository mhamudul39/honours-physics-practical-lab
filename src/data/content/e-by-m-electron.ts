import { LabReportContent, VivaItem } from '../sharedTexts';

export const THOMSON_TEXTS = {
  objective:
    'To determine the specific charge (e/m) of the electron by Thomson’s magnetic deflection method using a fine-beam cathode-ray tube placed inside a uniform Helmholtz coil magnetic field.',
  formulaBanner:
    'e/m = 2V / (B² r²)   |   1/r² = [(e/m)/(2V)] B²   |   B = μ₀ (4/5)^(3/2) (N I / R)',
};

export const THOMSON_PRECAUTIONS: string[] = [
  'Keep both the high-voltage anode power supply and the Helmholtz coil DC supply OFF while checking wiring polarity and tube orientation.',
  'Align the plane of the Helmholtz coils parallel to the horizontal component of Earth’s magnetic field (or apply zero-field correction) to minimize stray deflection.',
  'Read the glowing electron beam diameter along the mirrored glass scale at eye level so the beam aligns with its reflection, eliminating parallax error.',
  'Keep the accelerating anode voltage V strictly constant throughout a complete series of coil-current readings.',
  'Do not exceed the rated maximum Helmholtz coil current (3.0 A) so coil heating does not drift resistance or field calibration.',
  'Dial down both coil current and anode voltage before switching off the cathode heater.',
];

export const THOMSON_REPORT: LabReportContent = {
  objective: THOMSON_TEXTS.objective,
  theory: [
    'In Thomson’s fine-beam e/m apparatus, electrons emitted from a heated cathode are accelerated through a known anode potential V, acquiring kinetic energy ½ m v² = e V, which gives speed v = √(2 (e/m) V).',
    'The narrow electron beam enters an evacuated glass bulb containing trace low-pressure helium or argon gas (making the trajectory visibly glow blue-violet) situated at the center of a pair of Helmholtz coils of radius R and N turns each separated by distance R. A coil current I establishes a highly uniform transverse magnetic field B = μ₀ (4/5)^(3/2) (N I / R) perpendicular to the beam velocity.',
    'Because the Lorentz magnetic force F = e v B always acts perpendicular to velocity, the electrons bend into a circular orbit of radius r such that e v B = m v² / r. Eliminating v gives the fundamental relation e/m = 2 V / (B² r²).',
    'Rearranging into linear form yields 1/r² = [(e/m) / (2 V)] B². Plotting 1/r² (in m⁻²) against B² (in mT²) at constant accelerating voltage V produces a straight line whose slope S directly determines the specific charge: e/m = 2 V × S × 10⁶ C/kg.',
  ],
  formula: 'e/m = 2V / (B² r²) = 2V × slope(1/r² vs B²) × 10⁶ C/kg',
  apparatus: [
    'Fine-beam cathode-ray tube (CRT) with heated electron gun and internal mirrored centimeter scale',
    'Matched pair of Helmholtz coils (N = 130 turns each, radius R = 0.150 m, spacing d = R)',
    'Regulated high-voltage DC anode power supply (150–300 V) with digital voltmeter',
    'Variable low-voltage DC Helmholtz coil supply (0–3.0 A) with digital ammeter',
    'Darkened viewing hood for clear parallax-free circular beam diameter readings',
  ],
  procedure: [
    'Verify all electron-gun, anode voltage, and Helmholtz coil series connections with power OFF.',
    'Switch power ON and select a fixed accelerating anode voltage V (e.g., 200 V) to maintain constant throughout the run.',
    'Increase the Helmholtz coil current I until the glowing electron beam curls into a closed circular ring completely inside the glass bulb.',
    'Measure the circular beam radius r (half the observed diameter on the mirrored cm scale) at five or six distinct coil currents I between 1.20 A and 2.70 A.',
    'Compute the Helmholtz magnetic field B = μ₀ (4/5)^(3/2) N I / R (mT), B² (mT²), and 1/r² (m⁻²) for each reading.',
    'Plot 1/r² versus B², measure the linear slope S, calculate e/m = 2 V × S × 10⁶ C/kg, and determine the percentage error against the accepted value.',
  ],
  discussion: [
    'The tight linear proportionality between 1/r² and B² confirms that the Lorentz magnetic force bends monoenergetic electrons into circular trajectories whose curvature is proportional to B.',
    'Small residual deviations arise mainly from glass-scale parallax, Earth’s ambient magnetic field (~0.05 mT), and finite beam thickness.',
  ],
  precautions: THOMSON_PRECAUTIONS,
};

export const THOMSON_VIVA: VivaItem[] = [
  {
    id: 1,
    question: 'Why does the electron beam follow a circular path inside the Helmholtz coils?',
    answer:
      'Because the electrons enter perpendicular to a uniform magnetic field B, the Lorentz force F = e v B has constant magnitude and always acts perpendicular to velocity, supplying the exact centripetal force m v² / r for uniform circular motion.',
  },
  {
    id: 2,
    question: 'Why are Helmholtz coils used instead of a single circular coil?',
    answer:
      'Two identical coaxial coils of radius R separated by distance R cancel both the first and second spatial derivatives of the axial magnetic field at the midpoint, creating a wide region of nearly uniform B across the entire electron orbit.',
  },
  {
    id: 3,
    question: 'How does the circular beam radius change if you increase the coil current I while keeping anode voltage V constant?',
    answer:
      'Increasing coil current I increases the magnetic field B proportionally, which increases the centripetal Lorentz force and shrinks the circular beam radius r inversely (r ∝ 1/B).',
  },
  {
    id: 4,
    question: 'What happens to the beam radius if you raise the accelerating voltage V at constant magnetic field B?',
    answer:
      'Raising V increases electron speed as v ∝ √V, so the circular radius expands proportionally to √V (r = (1/B)√(2V / (e/m))).',
  },
  {
    id: 5,
    question: 'Why is the glowing electron beam visible inside the evacuated glass bulb?',
    answer:
      'The tube contains a very low pressure of inert gas (such as helium or argon); occasional collisions excite gas atoms along the trajectory, which emit visible blue-violet light as they de-excite, outlining the electron path.',
  },
  {
    id: 6,
    question: 'Does the magnetic field change the kinetic energy or speed of the electrons?',
    answer:
      'No. Since the magnetic Lorentz force F = q(v × B) is always perpendicular to the electron velocity v, it does zero work and changes only the direction of motion, never the speed or kinetic energy.',
  },
  {
    id: 7,
    question: 'How can Earth’s magnetic field introduce systematic error in e/m, and how is it minimized?',
    answer:
      'Earth’s magnetic field adds to or subtracts from the Helmholtz field B, shifting the apparent beam radius. It is minimized by aligning the coil axis perpendicular to Earth’s field or averaging readings taken with reversed coil current polarity.',
  },
  {
    id: 8,
    question: 'Why is plotting 1/r² versus B² superior to computing e/m from a single reading?',
    answer:
      'Linear regression of 1/r² versus B² averages out random parallax errors across multiple beam radii and immediately reveals any constant offset or curvature caused by stray magnetic fields.',
  },
];
