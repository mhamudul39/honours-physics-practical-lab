import { LabReportContent, VivaItem } from '../sharedTexts';

export const FH_TEXTS = {
  objective:
    'To demonstrate the quantization of atomic energy levels using a Franck-Hertz gas-filled tube, plot collector current I against accelerating voltage V, and determine the first excitation potential of mercury (or neon) atoms from successive current peak spacings.',
  formulaBanner:
    'ΔE = e ΔV = e (V_{p,n+1} − V_{p,n})  |  First Excitation Potential = Mean Peak Spacing ΔV (V)',
};

export const FH_PRECAUTIONS: string[] = [
  'Keep the oven heater and accelerating DC power supply OFF before verifying tube connections and retarding voltage.',
  'Allow the mercury tube oven to stabilize at ~180 °C so the mercury vapor pressure gives a short electron mean free path.',
  'Increase the accelerating voltage V slowly in fine 0.1–0.2 V steps near each current peak and dip so the exact peak voltages are captured accurately.',
  'Never exceed the maximum rated accelerating voltage of the tube to avoid gas ionization breakdown.',
  'Use the voltage spacing ΔV between successive peaks (rather than the first peak position alone) to eliminate the unknown cathode-grid contact potential.',
  'Keep the same Franck-Hertz tube installed throughout a complete I–V sweep.',
];

export const FH_REPORT: LabReportContent = {
  objective: FH_TEXTS.objective,
  theory: [
    'In the Franck-Hertz experiment, thermionic electrons emitted from a heated cathode are accelerated toward a perforated grid by a variable accelerating potential V inside a glass tube filled with dilute mercury vapor (or neon gas). A small opposing retarding potential V_r (~1.5 V) between the grid and collector plate rejects electrons that have lost almost all their kinetic energy near the grid.',
    'When electron kinetic energy eV is below the first atomic excitation energy ΔE of the gas atoms, collisions with atoms are purely elastic and electrons lose negligible energy, so the collector current I rises smoothly with V.',
    'As soon as electrons gain kinetic energy equal to the first excitation energy ΔE (4.90 eV for mercury 6¹S₀ → 6³P₁, or 18.70 eV for neon), they undergo inelastic collisions, transferring energy ΔE to excite the atoms and dropping to near-zero kinetic energy. Unable to overcome the retarding potential V_r, they fail to reach the collector and the current drops sharply into a dip.',
    'Raising V further accelerates those slowed electrons again until they experience a second, third, and fourth inelastic collision. Consequently, the collector current I versus V curve exhibits equally spaced peaks separated by ΔV = V_{p,n+1} − V_{p,n}. Taking the mean spacing cancels contact potential differences and directly gives the first excitation potential in volts (and excitation energy in eV).',
  ],
  formula: 'ΔV = V_{p,n+1} − V_{p,n}   |   Excitation Energy ΔE = e ΔV (eV)',
  apparatus: [
    'Franck-Hertz tetrode/triode tube filled with mercury vapor (in 180 °C oven) or neon gas',
    'Temperature-controlled heating oven for mercury vapor pressure control',
    'Variable DC accelerating voltage supply (0–30 V for Hg / 0–65 V for Ne) with digital voltmeter',
    'Fixed DC retarding voltage supply (V_r ≈ 1.5–2.0 V) between grid and collector',
    'Sensitive digital picoammeter / nanoammeter (0–80 nA)',
  ],
  procedure: [
    'Verify the Franck-Hertz tube, oven, accelerating supply, retarding potential, and picoammeter connections with power initially OFF.',
    'Switch power ON and allow the filament and oven temperature to stabilize.',
    'Gradually sweep the accelerating voltage V upward from 0 V while watching the collector current I on the picoammeter.',
    'Carefully step across each current crest (peak) and subsequent trough (dip), recording (V, I) at every peak and intermediate dip across at least 2–3 successive peaks.',
    'Plot collector current I (nA) against accelerating voltage V (V) and mark all successive current peak voltages V_{p1}, V_{p2}, V_{p3}, ...',
    'Calculate the spacing ΔV = V_{p,n+1} − V_{p,n} between adjacent peaks, average them to find the first excitation potential, and compare with the accepted atomic value.',
  ],
  discussion: [
    'The periodic peaks and sharp dips in collector current provide direct electrical evidence that atomic energy states are discrete rather than continuous.',
    'Subtracting adjacent peak positions removes the constant contact-potential shift between cathode and grid electrodes, yielding an accurate excitation energy.',
  ],
  precautions: FH_PRECAUTIONS,
};

export const FH_VIVA: VivaItem[] = [
  {
    id: 1,
    question: 'What fundamental quantum principle does the Franck-Hertz experiment demonstrate?',
    answer:
      'It directly demonstrates that bound electrons inside atoms occupy discrete, quantized energy levels, so atoms can only absorb specific discrete packets of energy during electron collisions.',
  },
  {
    id: 2,
    question: 'Why does the collector current drop sharply right after each peak?',
    answer:
      'Once accelerating electrons reach the atomic excitation energy, they undergo inelastic collisions with gas atoms and lose almost all their kinetic energy, leaving them unable to overcome the small retarding potential to reach the collector plate.',
  },
  {
    id: 3,
    question: 'Why do we measure the spacing ΔV between successive peaks instead of reading the first peak voltage directly?',
    answer:
      'Different work functions of the cathode and grid produce an unknown contact potential offset V_c that shifts every peak equally. Taking the difference V_{p,n+1} − V_{p,n} cancels V_c completely.',
  },
  {
    id: 4,
    question: 'What is the role of the small retarding potential V_r between the grid and collector?',
    answer:
      'The retarding voltage turns back low-energy electrons that just suffered an inelastic collision near the grid, creating sharp, clearly resolved dips in the collector current.',
  },
  {
    id: 5,
    question: 'Why is a mercury Franck-Hertz tube heated in an oven to around 180 °C?',
    answer:
      'At room temperature mercury vapor pressure is too low for frequent collisions; heating to ~180 °C increases the vapor density so the electron mean free path becomes much smaller than the cathode-to-grid distance.',
  },
  {
    id: 6,
    question: 'What happens to the excited mercury or neon atoms immediately after an inelastic collision?',
    answer:
      'They relax back to the ground state (or a lower state) by emitting photons of characteristic wavelength—253.7 nm ultraviolet light for mercury or visible red-orange light bands for neon.',
  },
  {
    id: 7,
    question: 'Why do successive current peaks grow taller as accelerating voltage increases?',
    answer:
      'Higher accelerating voltage increases space-charge-limited electron extraction from the cathode, so a larger total electron flux reaches the collector at higher voltages.',
  },
  {
    id: 8,
    question: 'What is the difference between excitation potential and ionization potential?',
    answer:
      'Excitation potential lifts a bound atomic electron to a higher bound level (e.g., 4.9 eV in Hg), whereas ionization potential completely removes the electron from the atom (10.4 eV in Hg), causing gas breakdown.',
  },
];
