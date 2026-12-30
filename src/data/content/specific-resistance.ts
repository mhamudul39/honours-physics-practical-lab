import type { LabReportContent, VivaItem } from '../sharedTexts';

export const SPECIFIC_RESISTANCE_TEXTS = {
  title: 'Specific Resistance of a Wire by Meter Bridge',
  subtitle: '',
  objective:
    'To determine the specific resistance (resistivity ρ) of a selectable metal wire (Copper, Constantan, or Nichrome) by measuring its diameter d with a micrometer screw gauge, finding its resistance R at three or more distinct lengths L using a meter bridge, and computing ρ = (slope ΔR/ΔL) · A from the R versus L straight-line graph.',
  apparatusHeading:
    'Labelled Apparatus Setup (Meter Bridge, Test Wire L, Resistance Box S, Galvanometer G, Plug Key & Micrometer Screw Gauge)',
  tableHeading: 'Observation Table (Wire Length L, Diameter d & Meter Bridge Balance Readings)',
  vivaHeading: 'Viva Questions & Answers (Specific Resistance of a Wire by Meter Bridge)',
  addReadingButton: 'Add Reading',
  printReportButton: 'Download PDF Report',
};

export const SPECIFIC_RESISTANCE_VIVA: VivaItem[] = [
  {
    id: 1,
    question: 'What is specific resistance (electrical resistivity ρ), and what is its SI unit?',
    answer:
      'Specific resistance (resistivity ρ) is an intrinsic material property defined as the electrical resistance of a conductor of unit length (1 m) and unit cross-sectional area (1 m²): ρ = R · A / L. Its SI unit is the ohm-metre (Ω·m).',
  },
  {
    id: 2,
    question: 'Does the specific resistance ρ of a wire change if we double its length or halve its diameter?',
    answer:
      'No. Resistance R changes with geometry (R = ρL/A), but specific resistance ρ depends only on the material of the wire and its temperature, not on its length or thickness.',
  },
  {
    id: 3,
    question: 'Why must the wire diameter d be measured very carefully with a micrometer screw gauge at several perpendicular positions?',
    answer:
      'Because cross-sectional area A = πd²/4 depends on the square of diameter d, any small percentage error in d produces twice that percentage error in A and in ρ. Taking perpendicular readings at multiple spots averages out slight ovality or uneven thickness.',
  },
  {
    id: 4,
    question: 'What is the working principle of the Meter Bridge?',
    answer:
      'A Meter Bridge works on the balanced Wheatstone bridge principle. When the galvanometer shows zero deflection at balance length ℓ (cm), the ratio of resistances in the two gaps equals the ratio of wire lengths: R / S = ℓ / (100 − ℓ), giving R = S · ℓ / (100 − ℓ).',
  },
  {
    id: 5,
    question: 'Why should the null balance point ℓ be kept near the middle of the bridge wire (around 30–70 cm)?',
    answer:
      'The fractional error in R = S · ℓ / (100 − ℓ) due to a small length error Δℓ is minimized at ℓ = 50 cm and grows sharply near 0 cm or 100 cm. Keeping ℓ in the central region also minimizes end-resistance errors at the copper end strips.',
  },
  {
    id: 6,
    question: 'How is specific resistance ρ obtained from the R versus L graph, and why is the slope method better?',
    answer:
      'Since R = (ρ / A) · L, plotting R (y-axis) against L (x-axis) gives a straight line through the origin with slope m = ΔR / ΔL = ρ / A, so ρ = m · A. Using the slope across multiple lengths averages out random null-point scatter and removes fixed contact resistance offsets.',
  },
  {
    id: 7,
    question: 'Why should we never slide or scrape the jockey while pressing it firmly on the meter bridge wire?',
    answer:
      'Dragging a pressed jockey wears flat grooves along the uniform constantan/manganin bridge wire, changing its local cross-sectional area so resistance is no longer strictly proportional to length ℓ.',
  },
  {
    id: 8,
    question: 'Why is the resistivity of Nichrome (~1.10 × 10⁻⁶ Ω·m) much higher than that of pure Copper (~1.68 × 10⁻⁸ Ω·m)?',
    answer:
      'Pure Copper has a very regular crystal lattice with long electron mean free path and low scattering, giving very low resistivity. Alloys like Nichrome and Constantan contain disordered foreign atoms that scatter conduction electrons strongly, producing much higher resistivity.',
  },
];

export const SPECIFIC_RESISTANCE_REPORT: LabReportContent = {
  objective:
    'To measure the diameter d of a given wire (Copper, Constantan, or Nichrome) with a micrometer screw gauge, measure its electrical resistance R across at least three distinct lengths L using a Meter Bridge, and determine its specific resistance ρ from the slope of the R versus L graph.',
  theory: [
    'The electrical resistance R of a uniform metallic wire at constant temperature is directly proportional to its length L and inversely proportional to its cross-sectional area A: R = ρ · (L / A), where ρ is the specific resistance (resistivity) of the wire material in Ω·m.',
    'Measuring the mean wire diameter d with a 0.01 mm micrometer screw gauge yields the circular cross-sectional area A = π · d² / 4.',
    'In a balanced Meter Bridge (Wheatstone bridge) with test wire resistance R in the left gap and known resistance box S in the right gap, zero galvanometer deflection at balance length ℓ (cm) gives R = S · ℓ / (100 − ℓ). Plotting R (Ω) on the vertical axis against L (m) on the horizontal axis yields a straight line through the origin with slope m = ΔR / ΔL = ρ / A, so ρ = m · A.',
  ],
  formula: 'A = π·d² / 4   |   R = S·ℓ / (100 − ℓ)   |   ρ = (Slope ΔR / ΔL) · A',
  apparatus: [
    '100 cm Meter Bridge with thick copper strips, metre scale, and sliding brass jockey',
    'Micrometer Screw Gauge (pitch 0.5 mm, 50 divisions, least count 0.01 mm) for wire diameter d',
    'Selectable uniform test wire specimens: Copper, Constantan, and Nichrome',
    'Calibrated Known Resistance Box (S: 0.2 Ω to 10 Ω)',
    'Centre-zero galvanometer (G), low-voltage DC cell, one-way plug key (K), and metre scale',
  ],
  procedure: [
    'Check the zero error and least count (0.01 mm) of the micrometer screw gauge. Measure the diameter of the chosen wire gently with the ratchet at three perpendicular spots, compute mean diameter d, and calculate cross-sectional area A = πd²/4.',
    'Clean the ends of the test wire, measure an effective clamped length L (such as 40 cm) with a metre scale, and tighten it across the left gap of the meter bridge.',
    'Connect the calibrated known resistance box S across the right gap, the DC cell and open plug key across the bridge ends (0 cm and 100 cm), and the centre-zero galvanometer between the middle terminal and the jockey.',
    'Select a suitable resistance S so the null balance point falls comfortably in the central region (20–80 cm), close the plug key, and verify opposite deflections near both ends of the wire.',
    'Touch the jockey lightly along the bridge wire until the galvanometer settles strictly at 0.0 div; record the balance length ℓ (cm) and calculate R = S · ℓ / (100 − ℓ).',
    'Open the plug key between readings to prevent Joule heating of the wire.',
    'Repeat for at least 3 to 5 distinct clamped lengths L of the same wire (such as 40, 60, 80, 100, and 120 cm) without changing the wire material.',
    'Plot resistance R (Ω) against wire length L (m), measure the straight-line slope m = ΔR / ΔL through the origin, compute specific resistance ρ = m · A, and find the percentage error against the standard value.',
  ],
  discussion: [
    'Measured resistance R rises linearly with clamped wire length L through the origin, directly verifying R = (ρ / A) · L.',
    'Determining specific resistance from the R versus L slope (ρ = m · A) averages out random balance-point reading fluctuations and cancels fixed lead or binding-post contact resistance.',
    'Because A depends on d², accurate ratchet-controlled screw gauge measurement of diameter d is essential for low percentage error against standard Copper (1.68 × 10⁻⁸ Ω·m), Constantan (4.90 × 10⁻⁷ Ω·m), or Nichrome (1.10 × 10⁻⁶ Ω·m).',
  ],
  precautions: [
    'Measure wire diameter d at least three times in mutually perpendicular directions using only the screw gauge ratchet knob so soft wire is not compressed.',
    'Keep the null balance point ℓ comfortably near the center of the bridge wire (20–80 cm) by choosing an appropriate known resistance S to minimize end-error sensitivity.',
    'Tap the jockey lightly and vertically on the bridge wire—never drag or scrape it across the wire surface.',
    'Open the battery plug key whenever not actively taking a null reading so current does not heat the test wire and alter its resistance.',
    'Clean all wire ends and tighten every brass binding screw and unused resistance-box plug firmly to eliminate stray contact resistance.',
    'Measure only the exact active length L clamped between the left-gap binding posts, keeping the wire straight without kinks or touching coils.',
  ],
};
