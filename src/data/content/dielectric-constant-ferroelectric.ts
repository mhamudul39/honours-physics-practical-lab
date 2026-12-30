import type { LabReportContent, VivaItem } from '../sharedTexts';

export const FE_TEXTS = {
  pageTitle: 'Dielectric Constant of Ferroelectric Material',
  objective:
    'To measure the capacitance C(T) of a silver-electroded Barium Titanate (BaTiO₃) ferroelectric pellet at 1 kHz as a function of temperature during heating and cooling, locate the ferroelectric Curie temperature T_c from the sharp dielectric peak, and verify the Curie–Weiss law ε_r = C_cw / (T − T_0) in the paraelectric phase above T_c.',
  formulaSummary:
    'ε_r = C d / (ε_0 A)  |  ε_0 = 8.854 × 10⁻¹² F/m  |  T > T_c: ε_r = C_cw / (T − T_0)  |  1/ε_r = (T − T_0) / C_cw',
} as const;

export const FE_PRECAUTIONS: string[] = [
  'Measure the BaTiO₃ pellet thickness d and silver electrode diameter D accurately before mounting, because ε_r = C d / (ε_0 A) scales directly with d / A.',
  'Keep the LCR meter frequency fixed at 1.0 kHz and zero-trim stray lead capacitance before heating so lead effects do not offset high-temperature capacitance.',
  'Heat the sample holder slowly and take closely spaced temperature steps (every 4–6 °C) across 105–135 °C so the sharp dielectric peak at T_c (~120 °C) is not missed.',
  'Continue recording several paraelectric points well above T_c (up to 180–200 °C) so the linear Curie–Weiss plot of 1/ε_r versus T yields an accurate slope 1/C_cw and intercept T_0.',
  'Record several points while cooling back through the transition to observe the characteristic first-order thermal hysteresis of Barium Titanate.',
  'Avoid overheating the ceramic pellet holder above 200 °C or touching the hot furnace assembly; switch both the oven and LCR meter OFF when finished.',
];

export const FE_REPORT: LabReportContent = {
  objective: FE_TEXTS.objective,
  theory: [
    'A ferroelectric crystal such as Barium Titanate (BaTiO₃) possesses a spontaneous electric polarization below its Curie temperature T_c (~120 °C) because its unit cell has a non-centrosymmetric tetragonal perovskite structure in which the central Ti⁴⁺ ion is displaced relative to the oxygen octahedron. When placed as the dielectric between silver parallel-plate electrodes of area A = πD²/4 and thickness d, its relative dielectric constant is obtained from the measured capacitance C as ε_r = C d / (ε_0 A), where ε_0 = 8.854 × 10⁻¹² F/m.',
    'As temperature rises toward T_c, lattice softening increases polarizability dramatically, producing a sharp dielectric anomaly (peak in ε_r) at the ferroelectric-to-paraelectric phase transition where the crystal transforms from tetragonal to centrosymmetric cubic symmetry. Because BaTiO₃ undergoes a first-order transition, cooling exhibits thermal hysteresis with the cooling peak occurring several degrees below the heating peak.',
    'Above T_c, spontaneous polarization vanishes and the material becomes paraelectric, obeying the Curie–Weiss law ε_r(T) = C_cw / (T − T_0), where C_cw is the Curie–Weiss constant and T_0 (< T_c for a first-order transition) is the extrapolated Curie–Weiss temperature. Plotting 1/ε_r against T above T_c gives a straight line of slope 1/C_cw whose x-axis intercept locates T_0.',
  ],
  formula:
    'ε_r = C d / (ε_0 A)  |  A = π D² / 4  |  T > T_c: 1 / ε_r = (T − T_0) / C_cw  |  C_cw = 1 / slope',
  apparatus: [
    'Silver-electroded Barium Titanate (BaTiO₃) ceramic ferroelectric pellet of known thickness d and diameter D',
    'High-temperature spring-contact dielectric sample holder inside a controlled electric oven (25–200 °C)',
    'Digital LCR meter / capacitance bridge operating at fixed frequency f = 1.0 kHz',
    'Calibrated thermometer / thermocouple mounted beside the pellet with digital temperature display',
    'Micrometer screw gauge and Vernier callipers for measuring pellet thickness d and electrode diameter D',
  ],
  procedure: [
    'Measure the pellet thickness d and silver electrode diameter D (to compute A = πD²/4), seat the BaTiO₃ pellet cleanly inside the spring-contact sample holder, and confirm oven and LCR power start OFF.',
    'Connect the sample holder leads to the 1.0 kHz LCR capacitance bridge and switch Power ON.',
    'In Heating mode, record room-temperature (~25 °C) capacitance C and raise oven temperature in steady steps—using finer spacing across 105–135 °C near the sharp peak—continuing up to 180–200 °C (at least 8 temperature points overall).',
    'Switch to Cooling mode and record several (T, C) readings while cooling back through T_c to demonstrate thermal hysteresis.',
    'Convert each capacitance C into dielectric constant ε_r = C d / (ε_0 A) and compute 1/ε_r.',
    'Plot ε_r vs T (distinguishing heating and cooling) to identify the peak Curie temperature T_c, plot 1/ε_r vs T above T_c to extract C_cw = 1/slope and intercept T_0, compare T_c with the accepted ~120 °C for BaTiO₃, and switch Power OFF.',
  ],
  discussion: [
    'The capacitance and dielectric constant of BaTiO₃ surged sharply near 120 °C as the tetragonal ferroelectric lattice softened into the cubic paraelectric phase, confirming the classic ferroelectric Curie anomaly.',
    'Cooling measurements peaked several degrees lower than heating measurements due to first-order thermal hysteresis, while 1/ε_r versus T above T_c followed a tight straight line verifying the Curie–Weiss law with C_cw ~ 1.45 × 10⁵ K and T_0 < T_c.',
  ],
  precautions: FE_PRECAUTIONS,
};

export const FE_VIVA: VivaItem[] = [
  {
    id: 1,
    question: 'What is a ferroelectric material, and why does Barium Titanate exhibit spontaneous polarization below 120 °C?',
    answer:
      'A ferroelectric material possesses a spontaneous electric dipole moment even without an applied electric field, whose direction can be reversed by an external field. Below ~120 °C, BaTiO₃ adopts a non-centrosymmetric tetragonal perovskite structure in which the Ti⁴⁺ ion is displaced off-centre relative to the O²⁻ octahedron, creating a net dipole per unit cell.',
  },
  {
    id: 2,
    question: 'How is the relative dielectric constant ε_r calculated from the measured LCR bridge capacitance C?',
    answer:
      'Treating the silver-electroded pellet as a parallel-plate capacitor of area A = πD²/4 and thickness d, C = ε_0 ε_r A / d, so ε_r = C d / (ε_0 A), where ε_0 = 8.854 × 10⁻¹² F/m.',
  },
  {
    id: 3,
    question: 'Why does the dielectric constant show a sharp peak at the ferroelectric Curie temperature T_c?',
    answer:
      'Near T_c, the restoring force opposing ionic displacement softens dramatically (soft optical phonon mode), so even a tiny 1 kHz test electric field induces a huge polarization response, driving ε_r to a sharp maximum right at the tetragonal-to-cubic phase transition.',
  },
  {
    id: 4,
    question: 'State the Curie–Weiss law for a ferroelectric above T_c and explain how C_cw and T_0 are found graphically.',
    answer:
      'In the paraelectric phase (T > T_c), ε_r = C_cw / (T − T_0), so 1/ε_r = (1/C_cw) T − (T_0/C_cw). Plotting 1/ε_r versus T yields a straight line whose slope equals 1/C_cw (giving C_cw = 1/slope) and whose x-axis intercept where 1/ε_r = 0 gives the Curie–Weiss temperature T_0.',
  },
  {
    id: 5,
    question: 'Why is the extrapolated Curie–Weiss temperature T_0 slightly lower than the peak Curie temperature T_c in BaTiO₃?',
    answer:
      'Barium Titanate undergoes a first-order phase transition with a discontinuous jump in spontaneous polarization at T_c. In Landau theory for first-order transitions, the paraelectric limit of metastability T_0 lies ~10–15 °C below the actual transition temperature T_c (whereas T_0 = T_c only for ideal second-order transitions).',
  },
  {
    id: 6,
    question: 'What causes the cooling curve peak to occur at a lower temperature than the heating curve peak?',
    answer:
      'Because the tetragonal-to-cubic transition in BaTiO₃ is first-order, nucleating the new crystal phase requires overcoming a free-energy barrier (superheating on heating and supercooling on cooling), producing genuine thermal hysteresis between the heating and cooling ε_r(T) curves.',
  },
  {
    id: 7,
    question: 'Why is the capacitance measured at a fixed AC frequency such as 1 kHz instead of DC?',
    answer:
      'A capacitance bridge requires an alternating voltage to measure capacitive reactance 1/(2πfC). Operating at 1 kHz avoids slow space-charge and electrode-polarization artifacts at very low frequencies while remaining well below the GHz dielectric relaxation cutoff.',
  },
  {
    id: 8,
    question: 'What happens to the spontaneous polarization of BaTiO₃ when heated above T_c?',
    answer:
      'Above T_c (~120 °C), thermal agitation restores centrosymmetric cubic perovskite symmetry where the Ti⁴⁺ ion sits symmetrically at the cell centre. All spontaneous polarization and ferroelectric domains disappear, leaving a linear paraelectric dielectric.',
  },
];
