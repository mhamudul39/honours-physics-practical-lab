import type { LabReportContent, VivaItem } from '../sharedTexts';

export const QUINCKE_TEXTS = {
  title: "Surface Tension of Mercury by Quincke's Method",
  subtitle: 'Large Sessile Mercury Drop with Travelling Microscope',
  objective:
    'Determine the surface tension (T) of pure mercury by measuring the flat-top height (h) of a large sessile mercury drop on a clean horizontal glass plate using a travelling microscope.',
  apparatusHeading: 'Apparatus Setup (Flat Mercury Drop on Glass Plate & Travelling Microscope)',
  addReadingButton: 'Add Reading',
  tableHeading: 'Observation Table (Quincke Mercury Drop Readings)',
  vivaHeading: "Viva Questions & Answers (Quincke's Method for Mercury)",
  printReportButton: 'Download PDF Report',
};

export const QUINCKE_VIVA: VivaItem[] = [
  {
    id: 1,
    question: "What is the principle of Quincke's method for finding the surface tension of mercury?",
    answer:
      'A large mercury drop on a clean horizontal glass plate flattens at the top under gravity while surface tension holds its curved sides together. Equating the horizontal hydrostatic pressure force across a vertical section of the drop to the surface tension forces at the flat top and glass contact yields T = (ρ·g·h²) / [2·(1 − cos θ)] = (ρ·g·h²) / [4·sin²(θ/2)].',
  },
  {
    id: 2,
    question: 'Why must the mercury drop be large (diameter at least 1.5–2 cm) in this experiment?',
    answer:
      'Quincke’s formula assumes the upper surface of the drop is completely flat so curvature pressure at the top is zero. A small drop stays dome-shaped with a curved top, giving a smaller height h and underestimating surface tension.',
  },
  {
    id: 3,
    question: 'Why does mercury form a flat-topped non-wetting drop on glass with contact angle θ ≈ 140°?',
    answer:
      'Cohesive forces between mercury atoms are much stronger than adhesive forces between mercury and glass. Because mercury does not wet glass, its contact angle is obtuse (θ ≈ 140°), so the drop curls inward underneath.',
  },
  {
    id: 4,
    question: 'How does the exact Quincke angle-corrected formula differ from T = ρ·g·h² / 4?',
    answer:
      'The simplified formula T = ρ·g·h² / 4 assumes θ = 180° (sin² 90° = 1). For mercury on clean glass, θ ≈ 140°, so sin²(70°) ≈ 0.883 and 2(1 − cos 140°) = 4·sin²(70°) ≈ 3.532. Using the exact angle correction T = ρ·g·h² / [4·sin²(θ/2)] avoids an ~11.7% underestimate.',
  },
  {
    id: 5,
    question: 'How do you measure the exact height h of the mercury drop with a travelling microscope?',
    answer:
      'First focus the travelling microscope on a tiny chalk or lycopodium speck on the clean glass plate beside the drop to record base reading R₀. Then raise the microscope until the horizontal cross-wire touches the flat upper surface of the mercury drop (reading R₁). The drop height is h = R₁ − R₀.',
  },
  {
    id: 6,
    question: 'What does a graph of h² versus drop diameter D show?',
    answer:
      'For small drops, h² rises with diameter D because the top is curved. Once the drop is large enough to have a flat top (D ≥ 2 cm), h² levels off to a constant horizontal plateau equal to 4·T·sin²(θ/2) / (ρ·g), confirming that flat-drop height is independent of drop size.',
  },
  {
    id: 7,
    question: 'Why must the glass plate be perfectly clean, dry, and strictly horizontal?',
    answer:
      'Any tilt makes the heavy mercury drop roll or become thicker on one side, ruining the height measurement h. Dust, grease, or moisture changes the contact angle θ and contaminates the mercury surface, lowering its surface tension.',
  },
  {
    id: 8,
    question: 'What safety precautions are essential when handling liquid mercury in the laboratory?',
    answer:
      'Mercury vapour is highly toxic and cumulative. Always handle mercury over a rimmed spill tray in a well-ventilated room, never touch mercury with bare hands (wear nitrile gloves and use a clean glass dropper), keep jewellery away, and store mercury in a tightly sealed bottle immediately after the experiment.',
  },
];

export const QUINCKE_REPORT: LabReportContent = {
  objective:
    'To determine the surface tension (T) of pure mercury by measuring the height (h) of a large flat-topped mercury drop resting on a clean horizontal glass plate using Quincke’s method.',
  theory: [
    'When a large drop of pure mercury (density ρ ≈ 13,595 kg/m³) rests on a clean, dry, horizontal glass plate, strong cohesive forces prevent it from wetting the glass (contact angle θ ≈ 140°), while gravity flattens its upper surface.',
    'Balancing the horizontal hydrostatic thrust across a unit-width vertical slice of height h against the net horizontal surface tension force at the top (T) and glass base (−T cos θ) yields (1/2)ρgh² = T(1 − cos θ) = 2T sin²(θ/2). Solving for surface tension gives the exact angle-corrected Quincke formula: T = (ρ·g·h²) / [2·(1 − cos θ)] = (ρ·g·h²) / [4·sin²(θ/2)]. For θ = 180°, this reduces to the simplified form T = ρgh² / 4.',
  ],
  formula: 'T = (ρ · g · h²) / [2 · (1 − cos θ)] = (ρ · g · h²) / [4 · sin²(θ/2)]  (θ ≈ 140°)',
  apparatus: [
    'Pure, clean liquid mercury in a sealed dropper bottle (handled strictly with gloves over a spill tray)',
    'Optically flat, thoroughly cleaned and dried glass plate resting on a levelling table',
    'Spirit level to verify the glass plate is strictly horizontal',
    'Travelling microscope with vertical vernier scale (least count 0.01 mm)',
    'Fine chalk or lycopodium dust speck (for focusing on the clear glass surface) and bright side lamp',
    'Rimmed mercury containment tray, nitrile gloves, and millimetre scale to check drop diameter D',
  ],
  procedure: [
    'Wear nitrile gloves and place the clean, dry glass plate inside a rimmed spill tray on a rigid bench. Use a spirit level and levelling screws to make the glass plate strictly horizontal.',
    'Place a clean mercury drop of large diameter (D ≥ 2.0 cm) gently onto the centre of the glass plate using a clean glass pipette so its upper surface is visibly flat.',
    'Dust a tiny speck of chalk or focus on a fine reference mark on the glass plate beside the drop. Align the travelling microscope horizontal cross-wire on the glass surface and record the base reading R₀.',
    'Raise the travelling microscope vertically using the fine screw until the horizontal cross-wire is strictly tangent to the flat top of the mercury drop, and record the upper scale reading R₁.',
    'Compute the drop height h = R₁ − R₀ (in mm) and its square h² (in mm²).',
    'Repeat the measurement for at least three large flat-topped drops of different diameters (for example D = 2.0, 3.5, 4.5, and 6.0 cm) to confirm that h² stays constant on the flat-drop plateau.',
    'Plot h² (mm²) against drop diameter D (cm), find the mean h² for the large flat drops, compute T = (ρ·g·h²) / [4·sin²(θ/2)] with θ = 140°, and calculate the percentage error against standard mercury surface tension (≈ 0.465 N/m).',
  ],
  discussion: [
    'Plotting h² versus drop diameter D shows that once a mercury drop exceeds ~2 cm in diameter, its upper surface is flat and h² plateaus cleanly near 12.3 mm².',
    'Applying the exact Quincke angle correction 4·sin²(70°) ≈ 3.532 (for θ = 140°) instead of the simplified divisor 4 is essential; ignoring the contact angle underestimates surface tension by nearly 12%.',
    'Because T varies with h², a small error in measuring h produces twice the percentage error in T, making careful travelling microscope focusing on both the glass plate (R₀) and flat drop top (R₁) vital.',
    'Surface contamination, vibration, or a slightly tilted glass plate can slightly alter the measured drop height and account for small percentage deviations from 0.465 N/m.',
  ],
  precautions: [
    'SAFETY: Mercury vapour is toxic — handle with extreme care in a well-ventilated lab, use a spill tray, and never touch mercury with bare hands (always wear protective gloves).',
    'Clean and dry the glass plate thoroughly before placing the mercury so dust or grease does not alter the contact angle θ.',
    'Level the glass plate accurately with a spirit level so the mercury drop does not roll or become asymmetrical.',
    'Use a sufficiently large mercury drop (diameter at least 1.5–2.0 cm) so the upper surface is genuinely flat.',
    'Place the apparatus on a vibration-free table and turn the microscope vertical screw in one direction only to avoid backlash error.',
    'Collect and return all mercury safely to a tightly stoppered bottle immediately after completing the readings.',
  ],
};

// =========================================================================
// Viscosity of Water by Capillary Tube (Poiseuille's Method) (English Only)
// =========================================================================
