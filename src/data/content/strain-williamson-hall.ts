import type { LabReportContent, VivaItem } from '../sharedTexts';

export const WH_TEXTS = {
  title: 'Strain and Size by Williamson-Hall Plot',
  subtitle: 'Cu Kα Powder X-Ray Diffraction · Separating Crystallite Size & Lattice Strain',
  objective:
    'Separate crystallite size broadening from lattice microstrain broadening in a nanopowder X-ray diffraction pattern (ZnO or TiO₂) using the Williamson-Hall plot, and determine both crystallite size D (nm) and lattice strain ε.',
  footerFormula:
    'β cos θ = Kλ / D + 4 ε sin θ   |   λ = 0.15406 nm, K = 0.9   |   β (rad) = β (°) × π / 180',
} as const;

export const WH_PRECAUTIONS: string[] = [
  'Keep the X-ray diffractometer radiation enclosure interlocked and closed whenever the Cu Kα tube is energized; never expose hands or eyes to the primary X-ray beam.',
  'Measure a well-annealed crystalline standard (such as LaB₆ or Si powder) under identical slit settings to obtain instrumental broadening βinst and subtract it from every observed peak FWHM.',
  'Convert every corrected FWHM β from degrees into radians (β rad = β deg × π / 180) before computing β cos θ; forgetting this conversion causes a 57.3× error in both size and strain.',
  'Remember that XRD peaks are recorded at diffraction angle 2θ, so divide 2θ by 2 to obtain the Bragg angle θ used in cos θ and 4 sin θ.',
  'Record at least 5 well-resolved peaks spanning a wide 2θ angular range (at least 18°–40°) so the high-angle reflections constrain the Williamson-Hall slope ε accurately.',
  'Pack the nanopowder smoothly and flush with the sample holder rim to prevent sample-displacement peak shifts and asymmetric broadening.',
];

export const WH_REPORT: LabReportContent = {
  objective:
    'To separate crystallite size broadening from lattice microstrain broadening in a nanopowder X-ray diffraction pattern (ZnO or TiO₂) using the Williamson-Hall method and determine crystallite size D and lattice strain ε.',
  theory: [
    'In X-ray diffraction of nanomaterials, peak broadening (FWHM β, after removing instrumental broadening βinst) originates from two independent physical sources: finite crystallite size (βsize) and non-uniform lattice microstrain (βstrain). The simple Scherrer equation attributes all broadening to crystallite size alone, which systematically underestimates D whenever internal strain is present.',
    'Size broadening follows the Scherrer relation βsize = Kλ / (D cos θ) (with K = 0.9 and Cu Kα wavelength λ = 0.15406 nm), whereas lattice strain broadening follows the Stokes–Wilson relation βstrain = 4 ε tan θ, where ε = Δd / d is the dimensionless microstrain.',
    'Assuming additive broadening βtotal = βsize + βstrain = Kλ / (D cos θ) + 4 ε tan θ and multiplying both sides by cos θ gives the Williamson-Hall equation: β cos θ = Kλ / D + 4 ε sin θ (with β in radians). Plotting β cos θ on the y-axis against 4 sin θ on the x-axis produces a straight line whose slope equals the lattice microstrain ε and whose y-intercept equals Kλ / D, yielding the true strain-corrected crystallite size D = Kλ / intercept.',
  ],
  formula:
    'β cos θ = Kλ / D + 4 ε sin θ   |   Slope = ε   |   Intercept = Kλ / D   |   β (rad) = β (°) × π / 180',
  apparatus: [
    'Powder X-ray diffractometer with Cu Kα sealed tube source (λ = 0.15406 nm, Ni β-filter)',
    'Annealed LaB₆ / Si crystalline reference standard for instrumental FWHM calibration (βinst = 0.10°)',
    'Nanopowder sample (ball-milled ZnO or anatase TiO₂) mounted in a flat low-background holder',
    'Scintillation / solid-state strip X-ray detector and goniometer controller',
  ],
  procedure: [
    'Ensure the X-ray tube starts powered OFF and verify the interlocked lead-glass radiation doors are securely closed.',
    'Energize the Cu Kα X-ray diffractometer and measure the annealed reference standard to determine the instrumental broadening βinst = 0.10°.',
    'Mount the ZnO or TiO₂ nanopowder sample flat in the goniometer sample stage.',
    'Scan 2θ across the diffraction pattern and record at least 5 distinct Bragg peaks spanning a wide 2θ range, logging peak position 2θ, observed FWHM βobs, and instrumental-corrected FWHM β = βobs − βinst.',
    'Convert each corrected FWHM β from degrees to radians (β rad = β deg × π / 180), compute θ = 2θ / 2, x = 4 sin θ, and y = β cos θ.',
    'Plot β cos θ against 4 sin θ, fit a straight line y = m x + c, read microstrain ε = slope (and ε × 100%), compute true crystallite size D = Kλ / intercept, and compare both with the accepted values.',
  ],
  discussion: [
    'A positive slope on the Williamson-Hall plot directly proves tensile microstrain broadening in the nanopowder; if broadening were purely due to finite crystallite size (Scherrer assumption), β cos θ would be constant with zero slope.',
    'Because the Scherrer-only calculation lumps strain broadening into βsize, it yields a noticeably smaller apparent crystallite size than the Williamson-Hall intercept value D.',
    'High-angle peaks carry much larger 4 sin θ leverage than low-angle peaks, making wide-angle 2θ coverage crucial for separating slope ε from intercept Kλ / D.',
  ],
  precautions: WH_PRECAUTIONS,
};

export const WH_VIVA: VivaItem[] = [
  {
    id: 1,
    question:
      'What is the key physical difference between the Scherrer method and the Williamson-Hall method?',
    answer:
      'The Scherrer formula assumes that all XRD peak broadening (after instrumental correction) comes solely from finite crystallite size D, ignoring crystal defects. The Williamson-Hall method separates size broadening (which scales as 1 / cos θ) from lattice microstrain broadening (which scales as tan θ), allowing both true crystallite size D and microstrain ε to be determined simultaneously.',
  },
  {
    id: 2,
    question: 'What does a positive slope on a Williamson-Hall plot signify physically?',
    answer:
      'Because the Williamson-Hall equation is β cos θ = Kλ / D + 4 ε sin θ, the slope equals the lattice microstrain ε. A positive slope indicates tensile microstrain (variation in interplanar spacing Δd / d caused by dislocations, grain boundaries, or ball-milling defects), whereas a zero slope indicates an essentially strain-free sample where Scherrer alone would suffice.',
  },
  {
    id: 3,
    question: 'Why does the Scherrer formula underestimate crystallite size when strain is present?',
    answer:
      'When microstrain is present, the total broadening β = βsize + βstrain is larger than βsize alone. Plugging the larger total β into D = Kλ / (β cos θ) puts a larger number in the denominator, yielding an artificially small apparent crystallite size.',
  },
  {
    id: 4,
    question: 'Why must the FWHM β be converted from degrees to radians before plotting β cos θ?',
    answer:
      'Both the Scherrer derivation (from Δ(2θ) = λ / (D cos θ)) and the Bragg-differentiation strain derivation (Δ(2θ) = 4 ε tan θ) rely on calculus differentials d(sin θ) = cos θ dθ, which hold strictly when angles are measured in radians. Using degrees makes β cos θ 57.3 times too large, inflating ε by 57.3× and shrinking D by 57.3×.',
  },
  {
    id: 5,
    question: 'How is instrumental broadening determined and why must it be removed first?',
    answer:
      'Slit widths, beam divergence, and detector geometry broaden every diffraction line even for a perfect large crystal. Measuring a strain-free, large-grain standard such as annealed LaB₆ or Si gives βinst, which is subtracted from the measured peak FWHM so only true sample broadening enters the Williamson-Hall plot.',
  },
  {
    id: 6,
    question: 'What causes lattice microstrain ε in nanopowders such as ball-milled ZnO or TiO₂?',
    answer:
      'Microstrain arises from non-uniform local variations in lattice spacing d caused by point defects (vacancies or interstitials), dislocations, stacking faults, grain-boundary stress, and mechanical deformation during synthesis or high-energy ball milling.',
  },
  {
    id: 7,
    question: 'Why do we need at least 5 peaks covering a wide 2θ range for an accurate Williamson-Hall plot?',
    answer:
      'Strain broadening grows rapidly with angle via 4 sin θ while size broadening produces a constant intercept in β cos θ. Recording peaks across a wide 2θ span gives a broad 4 sin θ range, dramatically reducing uncertainty in both the fitted slope (ε) and the extrapolated y-intercept (Kλ / D).',
  },
  {
    id: 8,
    question: 'What could cause scattered points or a negative slope on an experimental Williamson-Hall plot?',
    answer:
      'Anisotropic crystallite shapes or direction-dependent elastic moduli cause different (hkl) planes to broaden differently, creating scatter around a single line. A slightly negative slope usually indicates compressive microstrain, overlapping peaks, or inaccurate background/instrumental subtraction.',
  },
];
