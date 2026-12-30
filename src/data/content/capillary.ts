import type { LabReportContent, VivaItem } from '../sharedTexts';

export const CAPILLARY_TEXTS = {
  title: 'Surface Tension of Water by Capillary Rise',
  subtitle: 'Capillary Tube Method with Travelling Microscope',
  objective:
    'Determine the surface tension (T) of pure water by measuring its capillary rise height (h) in clean glass tubes of different inner radii (r) using a travelling microscope.',
  apparatusHeading: 'Apparatus Setup (Capillary Tube, Beaker & Travelling Microscope)',
  addReadingButton: 'Add Reading',
  tableHeading: 'Observation Table (Capillary Rise Readings)',
  vivaHeading: 'Viva Questions & Answers (Surface Tension by Capillary Rise)',
  printReportButton: 'Download PDF Report',
};

export const CAPILLARY_VIVA: VivaItem[] = [
  {
    id: 1,
    question: 'What is surface tension, and what is its SI unit?',
    answer:
      'Surface tension (T) is the tangential force per unit length acting along the free surface of a liquid, trying to minimize its surface area. Its SI unit is newton per metre (N/m) or joule per square metre (J/m²).',
  },
  {
    id: 2,
    question: 'Why does water rise inside a clean glass capillary tube?',
    answer:
      'Adhesive force between water molecules and clean glass is stronger than cohesive force between water molecules. Water wets glass, forms a concave meniscus, and the lower pressure beneath the curved meniscus pulls the water column upward until balanced by hydrostatic pressure.',
  },
  {
    id: 3,
    question: 'What is the angle of contact θ for pure water and clean glass?',
    answer:
      'For pure water in contact with thoroughly clean glass, the angle of contact θ is nearly 0°, so cos θ ≈ 1 and T = (r·h·ρ·g) / (2·cos θ) simplifies to T = r·h·ρ·g / 2.',
  },
  {
    id: 4,
    question: 'Why does water rise higher in a narrower capillary tube?',
    answer:
      'From Jurin’s law, h = (2·T·cos θ) / (r·ρ·g). Capillary rise height h is inversely proportional to the inner radius r (h ∝ 1/r), so halving the tube radius doubles the height of the water column.',
  },
  {
    id: 5,
    question: 'How does temperature affect the surface tension of water?',
    answer:
      'Surface tension decreases steadily as temperature increases because higher thermal agitation weakens intermolecular cohesive forces. For pure water, T falls from about 0.0742 N/m at 10°C to 0.0728 N/m at 20°C and 0.0696 N/m at 40°C.',
  },
  {
    id: 6,
    question: 'Why is the capillary tube cleaned carefully with chromic acid or soap and rinsed with distilled water?',
    answer:
      'Even a tiny trace of grease, oil, or dust increases the angle of contact θ above 0° and lowers the capillary rise h, leading to a large underestimate of surface tension.',
  },
  {
    id: 7,
    question: 'Why do we use a bent pointer needle touching the water surface in the beaker?',
    answer:
      'Because the beaker rim and water edges create optical distortion, a sharp bent pointer tip set to just touch its own reflection on the water surface gives a crisp, accurate lower reference reading (R₀) for the travelling microscope.',
  },
  {
    id: 8,
    question: 'What is the meniscus correction (r/3) in the capillary rise formula?',
    answer:
      'The formula T = r·h·ρ·g / 2 neglects the small volume of liquid sitting above the bottom of the hemispherical concave meniscus. Including that liquid volume adds r/3 to h, giving the corrected formula T = r·(h + r/3)·ρ·g / 2. For very fine bores (r ≪ h), r/3 is less than 1% of h.',
  },
];

export const CAPILLARY_REPORT: LabReportContent = {
  objective:
    'To determine the surface tension (T) of water at a chosen temperature by measuring the capillary rise height (h) in fine glass tubes of different radii (r) using a travelling microscope.',
  theory: [
    'When a clean glass capillary tube of narrow uniform inner radius r is dipped vertically into pure water, adhesive attraction between water and glass pulls the liquid upward along the inner wall, creating a concave meniscus with contact angle θ ≈ 0° (cos θ ≈ 1).',
    'At equilibrium, the upward vertical component of surface tension force around the inner circumference (2πr · T cos θ) balances the weight of the raised water column of height h (πr²h · ρg). Equating the two yields T = (r · h · ρ · g) / (2 · cos θ). Rewriting as h = [2T cos θ / (ρg)] · (1/r) shows that plotting h against 1/r gives a straight line through the origin whose slope m = dh / d(1/r) yields T = (m · ρ · g) / (2 · cos θ).',
  ],
  formula: 'T = (r · h · ρ · g) / (2 · cos θ)  |  h = [2T cos θ / (ρg)] · (1/r)',
  apparatus: [
    'Set of clean glass capillary tubes of uniform fine bores (radius r = 0.20–0.65 mm)',
    'Glass beaker filled with clean distilled water',
    'Travelling microscope with vertical vernier scale (least count 0.001 cm = 0.01 mm)',
    'Retort stand with rubber-lined clamp and bent brass pointer needle',
    'Laboratory thermometer (0°C–50°C) to measure water temperature',
    'Beaker support stand and cleaning solution (distilled water / dilute soap)',
  ],
  procedure: [
    'Clean each glass capillary tube thoroughly with soap solution and rinse several times with distilled water so no grease remains inside the bore.',
    'Fill a clean beaker with distilled water, measure its temperature with a thermometer, and note the corresponding water density ρ.',
    'Clamp a capillary tube vertically on the stand so its lower end dips cleanly below the water surface without touching the beaker bottom, and adjust the bent pointer needle so its tip just touches the free water surface.',
    'Focus the travelling microscope horizontally onto the lowest point (vertex) of the inverted concave meniscus inside the tube and record the vertical scale reading R₁.',
    'Lower the beaker carefully without disturbing the pointer, focus the travelling microscope onto the pointer tip, and record the lower reference reading R₀. Compute capillary rise height h = R₁ − R₀.',
    'Repeat the measurement for at least three capillary tubes of different known inner radii r at the same water temperature.',
    'Plot h (cm) on the y-axis against 1/r (mm⁻¹) on the x-axis, find the best-fit straight-line slope m = dh / d(1/r), and calculate T = (m · ρ · g) / (2 · cos θ) and percentage error.',
  ],
  discussion: [
    'The linear graph of h versus 1/r confirms Jurin’s law that capillary rise is inversely proportional to inner tube radius at constant temperature.',
    'Because pure water surface tension decreases noticeably as temperature rises (for example, ≈ 0.0728 N/m at 20°C versus ≈ 0.0712 N/m at 30°C), keeping water temperature constant throughout a run is essential.',
    'The travelling microscope eliminates parallax error and resolves meniscus height to 0.01 mm, though small visual focusing uncertainties and bore non-uniformity account for residual percentage error.',
    'For very fine tubes (r ≈ 0.20–0.60 mm), the meniscus volume correction r/3 is small (~0.5%) compared to h, while grease contamination or tilted tubes introduce much larger systematic errors.',
  ],
  precautions: [
    'Clean the capillary tubes and beaker thoroughly with distilled water so the glass is completely grease-free and contact angle θ stays near 0°.',
    'Clamp the capillary tube strictly vertical; a tilted tube alters the vertical height measurement.',
    'Adjust the bent pointer tip so it just kisses the free water surface (meeting its own image) without dipping deep below the surface.',
    'Wait a few moments after dipping the tube so the meniscus settles and air bubbles are absent from the water column.',
    'Focus the travelling microscope cross-wire tangentially on the lowest point of the concave meniscus and turn the fine screw in one direction only to avoid backlash.',
    'Keep the water temperature steady during a complete set of readings and record the temperature for every run.',
  ],
};

// =========================================================================
// Surface Tension of Mercury by Quincke's Method (English Only)
// =========================================================================
