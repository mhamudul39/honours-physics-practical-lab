import type { LabReportContent, VivaItem } from '../sharedTexts';

export const SCHERRER_TEXTS = {
  title: 'Particle Size by Scherrer Formula',
  subtitle: 'Powder X-Ray Diffractometer · Peak Broadening (FWHM) & Crystallite Size',
  objective:
    'Determine the average crystallite (domain) size D of a nanopowder (ZnO or TiO₂) from the broadening of its Cu Kα X-ray diffraction peaks (λ = 0.15406 nm) using the Scherrer formula after subtracting instrumental broadening measured on a large-crystallite silicon standard.',
  footerFormula:
    'β = √(βₘ² − βᵢ²)  |  β(rad) = β(°) × π/180  |  D = K λ / (β cos θ)  (K = 0.9, λ = 0.15406 nm)',
};

export const SCHERRER_PRECAUTIONS: string[] = [
  'Keep the lead-glass radiation enclosure door closed and interlocked whenever the Cu Kα X-ray tube is powered ON; switch X-ray power OFF before swapping between the silicon standard and the nanopowder holder.',
  'Always measure the instrumental broadening βᵢ using a well-annealed, large-crystallite standard (such as standard Si powder) under identical slit widths and scan settings.',
  'Always convert the corrected FWHM β from degrees to radians (β rad = β° × π / 180) before substituting into D = K λ / (β cos θ); forgetting this conversion causes a 57.3× error in D.',
  'Remember that the diffractometer records 2θ, so divide 2θ by 2 to obtain θ before evaluating cos θ.',
  'Use at least 4 clean, non-overlapping nanopowder peaks and average the resulting D values to reduce random peak-fitting scatter.',
  'Recognize that Scherrer broadening becomes unreliable for crystallites larger than ~100–200 nm (where sample broadening approaches instrumental broadening) and that microstrain can also broaden peaks if present.',
];

export const SCHERRER_REPORT: LabReportContent = {
  objective:
    'To measure the full width at half maximum (FWHM) of powder X-ray diffraction peaks from a nanopowder specimen and a large-crystallite silicon standard using Cu Kα radiation (λ = 0.15406 nm), correct for instrumental broadening, and determine the average crystallite size D via the Scherrer formula.',
  theory: [
    'In an infinite ideal crystal, X-ray diffraction peaks are razor-sharp. When crystal domains shrink to the nanometer scale, fewer parallel lattice planes interfere constructively, causing each diffraction peak to broaden inversely with crystallite size (smaller crystallites produce broader peaks).',
    'The measured full width at half maximum (βₘ) combines true sample broadening (β) and diffractometer instrumental broadening (βᵢ) in quadrature for Gaussian profiles: β = √(βₘ² − βᵢ²). After converting β from degrees into radians via β(rad) = β(°) × (π / 180), the average coherently diffracting crystallite size D is given by the Scherrer equation: D = K λ / (β cos θ), where shape factor K = 0.9, Cu Kα wavelength λ = 0.15406 nm, and θ = (2θ) / 2.',
    'Note that D represents the average coherent crystalline domain size (crystallite size), which can be smaller than the physical particle or agglomerate size observed in a scanning or transmission electron microscope (SEM/TEM).',
  ],
  formula:
    'β = √(βₘ² − βᵢ²)   |   β(rad) = β(°) × π/180   |   D = K λ / (β cos θ)',
  apparatus: [
    'Powder X-ray diffractometer with monochromatic Cu Kα X-ray source (λ = 1.5406 Å = 0.15406 nm)',
    'Precision θ–2θ goniometer (20°–70° scan range) with fixed divergence and receiving slits',
    'Scintillation detector and digital peak-profile FWHM analyzer',
    'Large-crystallite silicon (Si) calibration standard for measuring instrumental broadening βᵢ',
    'Nanopowder specimens: Zinc Oxide (ZnO, wurtzite) and Titanium Dioxide (TiO₂, anatase)',
  ],
  procedure: [
    'Verify the X-ray tube high voltage is OFF, open the radiation cabinet, mount the large-crystallite Silicon (Si) standard, and latch the interlocked enclosure door.',
    'Power ON the Cu Kα source, scan across the Si (1 1 1) reflection near 2θ = 28.44°, and record its narrow FWHM as the instrumental broadening βᵢ.',
    'Power OFF the tube, replace the silicon standard with the chosen nanopowder (ZnO or TiO₂) using identical slit widths, close the door, and restore power.',
    'Scan across the nanopowder diffraction pattern and record the peak angle 2θ and measured FWHM βₘ at 50% of peak maximum for at least four clean reflections.',
    'Subtract instrumental broadening in quadrature: β(°) = √(βₘ² − βᵢ²), then convert β to radians: β(rad) = β(°) × π / 180.',
    'Compute D = K λ / (β cos θ) with K = 0.9 and λ = 0.15406 nm for each peak, average the crystallite sizes, and evaluate percentage error against the stated nanopowder crystallite size.',
  ],
  discussion: [
    'Subtracting the Silicon standard instrumental width βᵢ isolates the true finite-size broadening β of the nanopowder.',
    'Consistent D values across multiple (h k l) reflections confirm that peak broadening is dominated by nanometer-scale crystallite size, with smaller crystallites (such as TiO₂ compared to ZnO) visibly producing broader peaks.',
    'Because polycrystalline particles often consist of agglomerated crystal domains, the Scherrer crystallite size D is a lower bound on the physical particle diameter seen by electron microscopy.',
  ],
  precautions: SCHERRER_PRECAUTIONS,
};

export const SCHERRER_VIVA: VivaItem[] = [
  {
    id: 1,
    question: 'Why do smaller crystallites produce broader X-ray diffraction peaks?',
    answer:
      'Constructive and destructive interference off the exact Bragg angle relies on summing waves from many parallel crystal planes. In a nanometer-sized crystallite there are far fewer lattice planes, so incomplete cancellation occurs near θ, broadening the peak inversely with crystallite size D.',
  },
  {
    id: 2,
    question: 'What is the most common calculation mistake students make when applying the Scherrer formula?',
    answer:
      'Substituting the FWHM β directly in degrees instead of converting it to radians (β rad = β° × π / 180). Because 1 radian equals 57.296 degrees, using degrees underestimates the crystallite size D by a factor of 57.3.',
  },
  {
    id: 3,
    question: 'Why must we measure a large-crystallite standard such as silicon before calculating D?',
    answer:
      'Even a perfect crystal produces a finite peak width βᵢ due to slit widths, beam divergence, and detector geometry. Measuring βᵢ on a large-crystallite standard (where size broadening is negligible) lets us subtract instrumental broadening via β = √(βₘ² − βᵢ²).',
  },
  {
    id: 4,
    question: 'What does the dimensionless shape factor K = 0.9 represent in D = K λ / (β cos θ)?',
    answer:
      'K is the Scherrer constant (typically 0.89–0.94, commonly taken as 0.9) that accounts for the average crystallite shape (roughly spherical) and the definition of peak width using full width at half maximum (FWHM).',
  },
  {
    id: 5,
    question: 'Is the Scherrer crystallite size D always identical to the particle size seen in an SEM or TEM microscope?',
    answer:
      'No. The Scherrer equation measures the average size of coherently diffracting single-crystal domains (crystallites). A physical particle seen in an SEM or TEM image may be a polycrystalline grain or agglomerate made of several smaller crystallites, so microscope particle size is often larger than or equal to Scherrer size.',
  },
  {
    id: 6,
    question: 'Why is the Scherrer formula generally limited to crystallites smaller than about 100–200 nm?',
    answer:
      'For crystallites larger than ~100–200 nm, size broadening β becomes much smaller than the instrumental broadening βᵢ of a standard laboratory diffractometer, so subtracting βᵢ² from βₘ² amplifies small measurement uncertainties severely.',
  },
  {
    id: 7,
    question: 'What other crystal defect besides small crystallite size can broaden XRD peaks?',
    answer:
      'Non-uniform lattice microstrain (from dislocations, vacancies, or internal stress) also broadens peaks, with broadening proportional to tan θ rather than 1 / cos θ. When significant strain is present, a Williamson–Hall plot is used to separate size and strain.',
  },
  {
    id: 8,
    question: 'How does the peak broadening depend on diffraction angle 2θ for a fixed crystallite size D?',
    answer:
      'Rearranging the Scherrer equation gives β = K λ / (D cos θ). Because cos θ decreases as 2θ increases, higher-angle reflections from the same crystallite size appear slightly broader than low-angle reflections.',
  },
];
