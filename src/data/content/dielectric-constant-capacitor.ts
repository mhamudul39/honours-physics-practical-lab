import type { LabReportContent, VivaItem } from '../sharedTexts';

export const DIELECTRIC_TEXTS = {
  title: 'Dielectric Constant by Capacitor',
  objective:
    'To determine the dielectric constant (relative permittivity K) of a solid insulating slab from the change in capacitance of a parallel-plate capacitor using an LCR meter and micrometer screw gauge, verify C = Kε₀A/d via the C versus 1/d graph, and compare K with standard material values.',
  formulaBanner:
    'K = C / C₀ (same A, d)  |  C₀ = ε₀ A / d  |  C = K ε₀ A / d  |  K_slope = m / m₀',
} as const;

export const DIELECTRIC_PRECAUTIONS: string[] = [
  'Zero the LCR/capacitance meter with open test leads (stray lead capacitance null) before taking any C₀ or C measurement.',
  'Keep the two circular capacitor plates strictly parallel and flat; even a slight tilt introduces an uneven wedge air gap that lowers measured K.',
  'Measure the slab thickness and plate separation d at three different points with the micrometer screw gauge (checking for zero error) so the dielectric completely fills the gap without trapping air pockets.',
  'Use short, rigid, shielded connecting leads and keep hands well away from the plates while reading capacitance to avoid body-capacitance drift.',
  'Clean the brass plates and dielectric slab surface with a dry lint-free cloth to remove moisture or grease films that can alter surface conductivity and permittivity.',
  'Always switch the LCR meter Power OFF after completing all readings and never force the micrometer spindle tightly against a brittle glass slab.',
];

export const DIELECTRIC_REPORT: LabReportContent = {
  objective: DIELECTRIC_TEXTS.objective,
  theory: [
    'A parallel-plate capacitor consisting of two flat conducting plates of area A separated by a small uniform distance d (d ≪ √A) in dry air has capacitance C₀ = ε₀ A / d, where ε₀ = 8.854 × 10⁻¹² F/m is the permittivity of free space.',
    'When a uniform solid dielectric slab of relative permittivity (dielectric constant) K completely fills the space between the plates at the exact same separation d, electric polarization of the dielectric reduces the internal electric field by a factor of K for a given plate charge. Consequently, the potential difference drops by K and the capacitance increases to C = K ε₀ A / d = K C₀.',
    'Measuring paired values of air capacitance C₀ and dielectric-filled capacitance C at the same geometry (A, d) yields the dimensionless dielectric constant K = C / C₀ directly without requiring exact knowledge of ε₀. Plotting both C₀ and C against reciprocal separation 1/d produces two straight lines with slopes m₀ = ε₀ A and m = K ε₀ A, providing an independent graphical determination K = m / m₀.',
  ],
  formula: 'K = C / C₀   |   C₀ = ε₀ A / d   |   C = K ε₀ A / d   |   K = m / m₀',
  apparatus: [
    'Parallel-plate capacitor assembly with precision circular brass/aluminium plates (selectable D = 10.0, 12.0, or 15.0 cm)',
    'Digital LCR / Capacitance Meter (pF range with lead-zero calibration)',
    'Micrometer screw gauge (0.01 mm least count) and Vernier calipers for plate separation d, slab thickness, and plate diameter D',
    'Set of flat dielectric slabs (Bakelite, Acrylic/PMMA, Crown Glass, and Teflon/PTFE)',
    'Short shielded coaxial connecting leads and insulated base stand',
  ],
  procedure: [
    'Measure the diameter D of the circular capacitor plates in two perpendicular directions with Vernier calipers and compute plate area A = π(D/2)².',
    'Check the micrometer screw gauge for zero error and ensure both parallel plates are clean, dry, and strictly parallel.',
    'Connect the capacitor terminals to the digital LCR meter using short shielded leads, switch the meter Power ON, and verify zero stray-lead offset.',
    'With no dielectric slab between the plates (air gap), set the micrometer plate separation d (e.g., 1.50 mm) and record the air capacitance C₀ (pF).',
    'At the exact same separation d, gently slide the uniform dielectric slab snugly between the plates (eliminating any air gap) and record the enhanced capacitance C (pF).',
    'Repeat paired measurements of C₀ and C across at least 4–5 distinct plate separations d (e.g., 1.50 to 5.00 mm) using matched-thickness slabs.',
    'Compute 1/d (m⁻¹) and K = C / C₀ for each row, plot C and C₀ versus 1/d on the same axes to extract slopes m and m₀, and compare K against the standard dielectric constant table.',
  ],
  discussion: [
    'Both C₀ and C vary linearly with 1/d, confirming the parallel-plate relation C = K ε₀ A / d across the measured separation range.',
    'Because K = C / C₀ is a dimensionless ratio taken at identical plate area A and separation d, systematic geometry uncertainties largely cancel out, yielding close agreement between the mean ratio K and the C-vs-1/d slope ratio m / m₀.',
    'In real laboratory work, residual error arises primarily from thin trapped air films between a rigid slab and the metal plates (which act as a small capacitor in series and reduce apparent K) and from edge fringing fields when d becomes a noticeable fraction of plate diameter D.',
  ],
  precautions: DIELECTRIC_PRECAUTIONS,
};

export const DIELECTRIC_VIVA: VivaItem[] = [
  {
    id: 1,
    question: 'What is the physical definition of the dielectric constant K of a material?',
    answer:
      'The dielectric constant (relative permittivity) K is the dimensionless ratio of the capacitance C of a capacitor filled completely with the dielectric to its capacitance C₀ with vacuum (or air) between the same plates: K = C / C₀ = ε / ε₀.',
  },
  {
    id: 2,
    question: 'Why does inserting a dielectric slab increase the capacitance of a parallel-plate capacitor?',
    answer:
      'The external electric field polarizes the dielectric molecules, creating bound surface charges that oppose the applied field. This lowers the net electric field and potential difference V for a given free charge Q, thereby increasing capacitance C = Q / V by the factor K.',
  },
  {
    id: 3,
    question: 'Why must C₀ and C be measured at the exact same plate separation d and area A?',
    answer:
      'In C = K ε₀ A / d, the geometric factor ε₀ A / d cancels out in the ratio C / C₀ only when both measurements share identical plate area A and plate separation d.',
  },
  {
    id: 4,
    question: 'What is the slope of the C versus 1/d graph with and without a dielectric slab?',
    answer:
      'Without a dielectric (air), C₀ = (ε₀ A)(1/d), so the slope is m₀ = ε₀ A. With a dielectric slab of constant K, C = (K ε₀ A)(1/d), so the slope is m = K ε₀ A, and the ratio of slopes m / m₀ directly equals K.',
  },
  {
    id: 5,
    question: 'How does a tiny trapped air gap between the dielectric slab and a capacitor plate affect the measured K?',
    answer:
      'A trapped air layer acts as a low-permittivity capacitor connected in series with the dielectric slab, which lowers the total measured capacitance C and causes the experimental dielectric constant K to be underestimated.',
  },
  {
    id: 6,
    question: 'What are fringing fields, and why should plate separation d remain small compared to plate diameter D?',
    answer:
      'Near the rim of the plates, electric field lines bulge outward (fringing), adding extra edge capacitance not accounted for in the ideal formula C = ε₀ A / d. Keeping d ≪ D minimizes this edge effect.',
  },
  {
    id: 7,
    question: 'Why are Bakelite and Crown Glass values of K higher than that of Teflon (PTFE)?',
    answer:
      'Teflon is a symmetric non-polar polymer that exhibits only electronic polarization (K ≈ 2.1), whereas Bakelite and silicate Crown Glass contain polar molecular groups and ionic bonds with much larger electric polarizability (K ≈ 4.8 and 6.5).',
  },
  {
    id: 8,
    question: 'What are the SI units of dielectric constant K and vacuum permittivity ε₀?',
    answer:
      'Dielectric constant K = C / C₀ is strictly dimensionless (no units), while vacuum permittivity ε₀ = 8.854 × 10⁻¹² F/m (or C²·N⁻¹·m⁻²).',
  },
];
