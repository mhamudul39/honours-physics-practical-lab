import { LabReportContent, VivaItem } from '../sharedTexts';

export const FOUR_PROBE_TEXTS = {
  objective:
    'To determine the electrical resistivity (ρ) and electrical conductivity (σ) of a semiconductor wafer at room temperature by the collinear four-probe method using a finite-thickness correction factor.',
  formulaBanner:
    'ρ = 2πs (V / I) · F(W/s)   |   F(W/s) = 1 / G₇(W/s)   |   σ = 1 / ρ',
};

export const FOUR_PROBE_PRECAUTIONS: string[] = [
  'Keep the constant current source switched OFF while mounting or repositioning the semiconductor wafer under the four-probe head.',
  'Lower the spring-loaded collinear probes gently and perpendicularly onto the clean wafer surface so the brittle semiconductor crystal does not crack or chip.',
  'Use low probe currents (typically 1–20 mA) to avoid Joule self-heating of the wafer, since semiconductor resistivity depends strongly on temperature.',
  'Measure the wafer thickness W accurately with a micrometer screw gauge at multiple spots and verify the probe spacing s before computing the correction factor F(W/s).',
  'Always connect the constant current source to the outer probes (1 & 4) and the high-impedance digital millivoltmeter to the inner probes (2 & 3) so contact resistance is excluded.',
  'Place the wafer on a clean insulating (mica or ceramic) base plate so the non-conducting bottom boundary condition for G₇(W/s) holds strictly.',
  'Wait briefly after changing current I for the millivoltmeter display to stabilize and reverse polarity if checking for thermal EMF offsets.',
];

export const FOUR_PROBE_REPORT: LabReportContent = {
  objective: FOUR_PROBE_TEXTS.objective,
  theory: [
    'In the two-probe method, metal-semiconductor contact resistance and spreading resistance distort the true bulk resistivity of a semiconductor. In the collinear four-probe method, a steady current I is passed through the two outer probes (1 and 4) while the floating potential difference V is measured across the two inner probes (2 and 3) with a high-impedance millivoltmeter drawing negligible current.',
    'For a semi-infinite homogeneous specimen with equal collinear probe spacing s, the bulk resistivity is ρ₀ = 2πs(V/I). When a wafer has finite thickness W resting on a non-conducting insulating surface, the method of electrical images gives the Valdes correction divisor G₇(W/s) = 1 + 4 Σ [1/√(1 + (2nW/s)²) − 1/√(4 + (2nW/s)²)].',
    'Defining the multiplicative thickness correction factor F(W/s) = 1 / G₇(W/s), the corrected resistivity is ρ = 2πs(V/I)F(W/s) in Ω·cm. Extracting the straight-line slope m = dV/dI (in Ω, since mV/mA = V/A) from the linear V versus I plot gives ρ = 2πs · m · F(W/s) and electrical conductivity σ = 1/ρ in S/cm.',
  ],
  formula: 'ρ = 2πs (V / I) · F(W/s)   |   F(W/s) = 1 / G₇(W/s)   |   σ = 1 / ρ',
  apparatus: [
    'Four-probe arrangement with four collinear, equally spaced spring-loaded probes (spacing s)',
    'Semiconductor wafer specimen (n-Si, p-Si, n-Ge, or p-Ge) mounted on an insulating base',
    'Regulated DC constant current power supply (1–20 mA) with digital milliammeter',
    'High-impedance digital millivoltmeter (0.01 mV resolution)',
    'Micrometer screw gauge (for wafer thickness W) and travelling microscope (for probe spacing s)',
  ],
  procedure: [
    'Measure wafer thickness W with a micrometer screw gauge and confirm the equal spacing s between adjacent collinear probes.',
    'Place the clean semiconductor wafer on the insulating base plate and gently lower the four-probe head onto its center.',
    'Connect the outer probes (1 and 4) to the constant current supply (initially OFF) and the inner probes (2 and 3) to the high-impedance digital millivoltmeter.',
    'Switch the constant current supply ON and set a small steady current I (e.g., 2.0 mA). Record the stable inner-probe voltage V (mV).',
    'Increase current I in distinct steps across at least 3–5 values (keeping current moderate to avoid Joule heating) and record each (I, V) pair.',
    'Plot inner-probe voltage V (mV) against outer-probe current I (mA) and determine the straight-line slope m = dV/dI (in Ω).',
    'Compute the finite-thickness correction factor F(W/s) = 1/G₇(W/s), then determine resistivity ρ = 2πs · m · F(W/s) in Ω·cm, conductivity σ = 1/ρ in S/cm, and percentage error.',
  ],
  discussion: [
    'The linear proportionality between inner-probe voltage V and outer-probe current I confirms ohmic conduction in the semiconductor wafer without significant Joule self-heating.',
    'Applying the Valdes finite-thickness correction factor F(W/s) accounts for lateral current confinement in thin wafers (W ≤ s), recovering accurate bulk resistivity ρ and conductivity σ.',
  ],
  precautions: FOUR_PROBE_PRECAUTIONS,
};

export const FOUR_PROBE_VIVA: VivaItem[] = [
  {
    id: 1,
    question:
      'Why is the four-probe method preferred over the two-probe method for measuring semiconductor resistivity?',
    answer:
      'Semiconductors form high, non-ohmic contact and spreading resistances at metal probe junctions. By passing current through the outer pair (1, 4) and measuring voltage across the inner pair (2, 3) with a high-impedance voltmeter, virtually zero current flows through the voltage probes, eliminating contact resistance errors.',
  },
  {
    id: 2,
    question: 'Why must the four probes be collinear and equally spaced?',
    answer:
      'Equal collinear spacing s gives the clean analytical potential distribution V = (ρI)/(2πs) for a semi-infinite medium and allows standard tabulated Valdes correction factors G₇(W/s) to be applied directly without complex geometric integrals.',
  },
  {
    id: 3,
    question:
      'What is the physical meaning of the finite-thickness correction factor F(W/s) = 1/G₇(W/s)?',
    answer:
      'In a semi-infinite block, current spreads freely in three dimensions (hemispherical shells). When wafer thickness W is comparable to or smaller than probe spacing s, the insulating bottom surface confines current flow laterally, increasing the measured voltage V for a given I. Multiplying by F(W/s) < 1 corrects for this confinement.',
  },
  {
    id: 4,
    question:
      'What does the four-probe resistivity formula reduce to for a very thin wafer (W ≪ s)?',
    answer:
      'When W/s ≪ 1, G₇(W/s) approaches (2 ln 2)/(W/s), so F(W/s) → (W/s)/(2 ln 2) and ρ = 2πs(V/I)F(W/s) reduces to the classic sheet-resistivity relation ρ = (π / ln 2) · W · (V / I) ≈ 4.5324 · W · (V / I).',
  },
  {
    id: 5,
    question: 'Why should the probe current I be kept relatively small during the experiment?',
    answer:
      'Excessive current causes Joule heating (I²R) inside the wafer and minority-carrier injection near the contacts. Because semiconductor resistivity drops sharply with rising temperature, self-heating bends the V–I curve away from linearity and produces an underestimated resistivity.',
  },
  {
    id: 6,
    question: 'Why must the wafer rest on an insulating (non-conducting) base plate?',
    answer:
      'A conducting metal base would short-circuit part of the probe current through the bottom face, changing the boundary condition from insulating (G₇) to conducting (G₆) and drastically lowering the measured inner-probe voltage.',
  },
  {
    id: 7,
    question:
      'How are electrical resistivity ρ and electrical conductivity σ related, and what are their common semiconductor units?',
    answer:
      'Conductivity is the reciprocal of resistivity: σ = 1/ρ. In semiconductor characterization, resistivity ρ is commonly expressed in Ω·cm (1 Ω·cm = 0.01 Ω·m) and conductivity σ in S/cm (Ω⁻¹·cm⁻¹).',
  },
  {
    id: 8,
    question:
      'Why is the slope of the V vs I graph more reliable than computing ρ from a single (I, V) reading?',
    answer:
      'Fitting a straight line across multiple distinct currents averages out random reading noise and eliminates any constant zero-offset or thermal EMF (Seebeck voltage) across the inner probes, since a constant offset shifts the y-intercept without changing the slope dV/dI.',
  },
];
