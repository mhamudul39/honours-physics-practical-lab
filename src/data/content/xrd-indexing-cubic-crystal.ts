import type { LabReportContent, VivaItem } from '../sharedTexts';

export const XRD_IDX_TEXTS = {
  title: 'XRD Indexing of Cubic Crystal',
  subtitle: 'Powder X-Ray Diffractometer · Cubic Selection Rules & Lattice Parameter',
  objective:
    'Index the powder X-ray diffraction (XRD) pattern of a cubic crystal recorded with Cu Kα radiation (λ = 1.5406 Å), identify whether the Bravais lattice is Simple Cubic (SC), Body-Centered Cubic (BCC), or Face-Centered Cubic (FCC) from the allowed reflection rules, and determine its lattice parameter a.',
  footerFormula:
    '2 d sin θ = λ  |  d = a / √(h² + k² + l²)  |  sin² θ = [λ² / (4 a²)] (h² + k² + l²)',
};

export const XRD_IDX_PRECAUTIONS: string[] = [
  'Never open the interlocked radiation enclosure or place hands near the X-ray tube window while high-voltage X-ray generation is active; verify the radiation warning indicator is off before changing powder holders.',
  'Press the crystalline powder flat and flush with the top rim of the sample holder so sample-height displacement does not systematically shift all 2θ peak positions.',
  'Ensure the powder is finely ground and randomly oriented so every allowed (h k l) crystal plane contributes to the Debye–Scherrer cones without preferred orientation bias.',
  'Use a nickel Kβ filter or graphite monochromator so the measured reflections correspond cleanly to monochromatic Cu Kα radiation (λ = 1.5406 Å).',
  'Record at least 5 distinct diffraction peaks spanning low and high 2θ angles, because higher-angle reflections have smaller relative error in d and lattice constant a (Δd/d = −cot θ · Δθ).',
  'Remember that the goniometer displays 2θ, so always halve the measured peak angle to obtain θ before computing sin θ and sin² θ.',
];

export const XRD_IDX_REPORT: LabReportContent = {
  objective:
    'To record the powder X-ray diffraction pattern of a cubic specimen using Cu Kα radiation (λ = 1.5406 Å), assign Miller indices (h k l) to each peak, identify the cubic Bravais lattice (SC, BCC, or FCC), and determine the lattice constant a.',
  theory: [
    'In first-order X-ray diffraction from crystal planes of spacing d, constructive interference obeys Bragg’s law: 2 d sin θ = λ. For a cubic crystal of lattice parameter a, the interplanar spacing of planes with Miller indices (h k l) is d = a / √(h² + k² + l²).',
    'Combining both equations yields sin² θ = [λ² / (4 a²)] · (h² + k² + l²). Therefore, the ratio of sin² θ values of successive peaks equals the ratio of integers N = h² + k² + l² allowed by the geometric structure factor: Simple Cubic allows all integer triplets (N = 1, 2, 3, 4, 5, 6, 8, ...); BCC allows only h + k + l even (N = 2, 4, 6, 8, 10, ...); and FCC allows only h, k, l all odd or all even (N = 3, 4, 8, 11, 12, ...).',
    'Once every peak is indexed, a = d · √(h² + k² + l²) is computed for each reflection and averaged, and confirmed independently from the straight-line slope m = λ² / (4 a²) of sin² θ versus (h² + k² + l²).',
  ],
  formula:
    '2 d sin θ = λ   |   d = a / √(h² + k² + l²)   |   sin² θ = [λ² / (4 a²)] (h² + k² + l²)',
  apparatus: [
    'Powder X-ray diffractometer with sealed Cu Kα X-ray tube (λ = 1.5406 Å) and Ni Kβ filter',
    'Precision θ–2θ goniometer (20°–120° range) with divergence and receiving slits',
    'Scintillation / solid-state X-ray detector and pulse-height counter',
    'Interlocked lead-glass radiation shielding cabinet and radiation dosimeter',
    'Finely ground cubic powder specimens: Aluminium (Al, FCC), Alpha-Iron (α-Fe, BCC), or Simple Cubic reference',
  ],
  procedure: [
    'Confirm the X-ray high-voltage supply is OFF and the radiation beacon is extinguished before opening the shielded enclosure.',
    'Pack the finely ground cubic powder flush into the sample holder, mount it at the center of the θ–2θ goniometer, and latch the interlocked lead-glass door.',
    'Energize the Cu Kα X-ray tube (40 kV, 30 mA) and sweep the coupled θ–2θ goniometer across the diffraction range to locate at least five distinct Bragg peaks.',
    'At each intensity maximum, record the diffraction angle 2θ, compute θ = (2θ) / 2, sin θ, sin² θ, and d = λ / (2 sin θ).',
    'Divide each sin² θ by sin² θ₁ and scale by integer factors to match the allowed N = h² + k² + l² sequence of SC, BCC, or FCC and assign Miller indices (h k l).',
    'Compute a = d · √(h² + k² + l²) for every reflection, plot sin² θ versus (h² + k² + l²), verify a = λ / (2 √m) from the slope, and calculate percentage error against the reference lattice parameter.',
  ],
  discussion: [
    'The measured sin² θ ratios match the cubic structure-factor selection rules cleanly, allowing unambiguous assignment of the Bravais lattice and every (h k l) plane.',
    'The plot of sin² θ against (h² + k² + l²) passes straight through the origin, confirming that the lattice parameter a extracted from the slope agrees closely with the mean value averaged across individual reflections.',
    'Small residual discrepancies arise from slight goniometer zero-offset, finite slit divergence, and peak-centroid reading uncertainty (which shrinks at higher 2θ angles).',
  ],
  precautions: XRD_IDX_PRECAUTIONS,
};

export const XRD_IDX_VIVA: VivaItem[] = [
  {
    id: 1,
    question: 'Why does the powder XRD diffractometer measure 2θ instead of θ directly?',
    answer:
      'The incident X-ray beam makes an angle θ with the sample surface and the diffracted beam also leaves at angle θ from the surface, so the total deflection angle between the transmitted direct beam and the diffracted beam is 2θ. Keeping the detector arm coupled at 2θ maintains Bragg–Brentano focusing across the entire scan.',
  },
  {
    id: 2,
    question: 'What are the cubic selection rules for Simple Cubic, BCC, and FCC lattices?',
    answer:
      'From the geometric structure factor F(h k l): Simple Cubic allows all integer (h k l) reflections; BCC allows only reflections with h + k + l = even; FCC allows only reflections where h, k, and l are unmixed (all odd or all even).',
  },
  {
    id: 3,
    question: 'Why can no cubic crystal produce a diffraction peak with h² + k² + l² = 7 or 15?',
    answer:
      'No three integers h, k, and l satisfy h² + k² + l² = 7 or 15 (a number-theory result: integers of the form 4ᵃ(8b + 7) cannot be written as a sum of three squares). Thus N = 7 and N = 15 are arithmetically forbidden even in a Simple Cubic crystal.',
  },
  {
    id: 4,
    question: 'How can you immediately distinguish an FCC pattern from a BCC pattern using the first two peaks?',
    answer:
      'For FCC, the first two allowed reflections are (1 1 1) and (2 0 0) with N = 3 and 4, giving sin² θ₂ / sin² θ₁ = 4 / 3 ≈ 1.333 (a closely spaced pair). For BCC, the first two allowed reflections are (1 1 0) and (2 0 0) with N = 2 and 4, giving sin² θ₂ / sin² θ₁ = 4 / 2 = 2.000.',
  },
  {
    id: 5,
    question: 'How do you determine the lattice constant a from the graph of sin² θ versus (h² + k² + l²)?',
    answer:
      'Since sin² θ = [λ² / (4 a²)] · (h² + k² + l²), the plot is a straight line passing through the origin with slope m = λ² / (4 a²). Rearranging gives a = λ / (2 √m).',
  },
  {
    id: 6,
    question: 'Why is Cu Kα radiation (λ = 1.5406 Å) suitable for indexing metallic crystals?',
    answer:
      'Constructive diffraction requires λ ≤ 2 d. Metallic crystals have interplanar spacings on the order of 1–4 Å, so Cu Kα radiation at 1.5406 Å produces multiple sharp, well-separated diffraction peaks within the accessible 20°–120° goniometer range.',
  },
  {
    id: 7,
    question: 'Why are high-angle peaks more accurate for determining the lattice constant a?',
    answer:
      'Differentiating Bragg’s law gives Δd / d = −cot θ · Δθ. As θ approaches 90° (high 2θ), cot θ becomes very small, so a given angular measurement error Δθ causes a much smaller fractional error in d and therefore in a.',
  },
  {
    id: 8,
    question: 'What radiation safety precautions are mandatory when operating a powder X-ray diffractometer?',
    answer:
      'Always keep the lead-shielded safety enclosure closed and interlocked while the X-ray high-voltage supply is energized, monitor the X-ray ON beacon and personal dosimeter, never bypass shutter interlocks, and power down the tube or close the beam shutter before mounting or removing a sample.',
  },
];
