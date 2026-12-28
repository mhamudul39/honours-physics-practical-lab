import { LabReportContent, VivaItem } from '../sharedTexts';

export const XRAY_BRAGG_TEXTS = {
  objective:
    'To determine the interplanar lattice spacing d of a single crystal from X-ray diffraction peaks using Bragg’s law (2d sin θ = nλ), plot diffracted intensity versus 2θ, and identify the diffracting crystal plane.',
  formulaBanner:
    'Bragg’s Law: 2 d sin θ = n λ  ⇒  d = n λ / (2 sin θ)  (θ = 2θ / 2, λ in Å, d in Å)',
};

export const XRAY_BRAGG_PRECAUTIONS: string[] = [
  'Keep the lead-glass radiation interlock shield closed whenever X-ray Tube HV Power is switched ON, and turn HV Power OFF before changing the crystal sample.',
  'Confirm the exact characteristic X-ray wavelength λ (for example, Cu Kα = 1.5406 Å or Mo Kα = 0.7107 Å) before starting the 2θ scan.',
  'Maintain strict θ–2θ coupling on the Bragg goniometer so that when the crystal rotates by angle θ, the detector arm rotates by exactly 2θ.',
  'Sweep slowly across each diffraction maximum in fine 0.05°–0.1° steps to locate the true peak apex rather than recording on a flank.',
  'Verify that the diffraction order n (1, 2, 3, …) matches the sequential Bragg peak being measured; assigning the wrong order scales the calculated d spacing by an integer factor.',
  'Keep the crystal sample and X-ray wavelength unchanged throughout a single set of peak recordings so all measured d values correspond to the same lattice plane.',
];

export const XRAY_BRAGG_REPORT: LabReportContent = {
  objective: XRAY_BRAGG_TEXTS.objective,
  theory: [
    'When a monochromatic beam of X-rays of wavelength λ strikes parallel atomic planes separated by interplanar spacing d at a glancing angle θ, coherent X-rays scattered by adjacent planes travel an extra optical path length of 2d sin θ.',
    'Constructive interference produces a sharp intensity maximum whenever this path difference equals an integral multiple of the wavelength: 2d sin θ = nλ (Bragg’s law), where n = 1, 2, 3, … is the order of diffraction.',
    'In a θ–2θ Bragg diffractometer, the crystal table rotates through θ while the Geiger or scintillation detector arm rotates through 2θ to collect the specularly diffracted beam. Recording the peak angles 2θ_n for at least three diffraction orders yields d = nλ / (2 sin θ_n) in angstroms (Å), which uniquely identifies the diffracting crystal plane (hkl).',
  ],
  formula: '2 d sin θ = n λ   ⇒   d = n λ / (2 sin θ)   (with θ = 2θ / 2)',
  apparatus: [
    'Monochromatic X-Ray Tube Source with HV Supply & Collimator Slit (Cu Kα / Mo Kα / Co Kα)',
    'Single-Crystal Sample Mounted on θ–2θ Precision Goniometer Stage (NaCl, KCl, Si, or Calcite)',
    'Rotating Scintillation / Geiger-Müller Detector Arm Sweeping Angle 2θ',
    'Digital Ratemeter / Counter (Intensity in counts per second, cps)',
  ],
  procedure: [
    'With X-ray Tube HV Power OFF, mount the chosen crystal sample on the goniometer center and verify the characteristic X-ray source wavelength λ (e.g., Cu Kα = 1.5406 Å).',
    'Close the radiation shield and energize X-ray Tube HV Power ON to direct the collimated monochromatic X-ray beam onto the crystal face.',
    'Sweep the detector arm across 2θ while monitoring the counter ratemeter; note the steady low background count away from Bragg angles.',
    'Slow down near each sharp intensity spike and fine-tune 2θ until the counter reaches its peak maximum, then record diffraction order n, 2θ, θ = 2θ/2, and peak intensity.',
    'Continue sweeping to higher angles to record at least three distinct Bragg diffraction peaks (n = 1, 2, 3).',
    'Compute d = nλ / (2 sin θ) for every recorded peak, find the mean lattice spacing d in angstroms (Å), identify the crystal plane, and evaluate percentage error against the reference value.',
  ],
  discussion: [
    'Across successive diffraction orders n = 1, 2, 3, the ratio sin θ_n / n remains constant for a fixed crystal plane, yielding consistent lattice spacing d in angstroms.',
    'Peak intensities naturally diminish at higher orders n because of the atomic form factor and Lorentz-polarization dependence on scattering angle.',
  ],
  precautions: XRAY_BRAGG_PRECAUTIONS,
};

export const XRAY_BRAGG_VIVA: VivaItem[] = [
  {
    id: 1,
    question: 'State Bragg’s law and define every symbol in the equation.',
    answer:
      'Bragg’s law is 2d sin θ = nλ, where d is the interplanar spacing between parallel crystal planes, θ is the glancing angle between the incident X-ray beam and the atomic plane, n is the positive integer order of diffraction (1, 2, 3, …), and λ is the X-ray wavelength.',
  },
  {
    id: 2,
    question: 'Why does the X-ray detector rotate through 2θ while the crystal stage rotates through θ?',
    answer:
      'Because the incident beam makes glancing angle θ with the crystal plane and the diffracted beam leaves at equal glancing angle θ on the opposite side, the total angle between the transmitted incident direction and the diffracted beam is 2θ.',
  },
  {
    id: 3,
    question: 'Why are X-rays used instead of visible light to measure crystal lattice spacing?',
    answer:
      'Constructive diffraction requires λ ≤ 2d. Interatomic plane spacings in crystals are on the order of 1–4 Å (0.1–0.4 nm), which matches X-ray wavelengths (~0.5–2 Å), whereas visible light (4000–7000 Å) is thousands of times too long to satisfy sin θ ≤ 1.',
  },
  {
    id: 4,
    question: 'What is the maximum possible order of diffraction n_max for a given plane spacing d and wavelength λ?',
    answer:
      'Since sin θ cannot exceed 1, nλ / (2d) ≤ 1 implies n_max = floor(2d / λ). For example, NaCl (200) with d = 2.82 Å and Cu Kα λ = 1.5406 Å gives 2d / λ = 3.66, so at most 3 orders (n = 1, 2, 3) can occur.',
  },
  {
    id: 5,
    question: 'How does changing from Cu Kα (1.5406 Å) to shorter-wavelength Mo Kα (0.7107 Å) affect the diffraction peaks?',
    answer:
      'Because sin θ = nλ / (2d), decreasing λ shifts every diffraction peak to a smaller 2θ angle and allows more higher-order peaks (larger n_max) to appear within the same angular scan range.',
  },
  {
    id: 6,
    question: 'Why is the Bragg angle θ measured from the crystal plane rather than from the surface normal?',
    answer:
      'In X-ray crystallography, θ is defined as the glancing angle to the reflecting planes so the path difference between waves reflected from successive planes is directly 2d sin θ (instead of 2d cos i as in optical thin-film reflection).',
  },
  {
    id: 7,
    question: 'Why do higher-order Bragg diffraction peaks (n = 2, 3) have lower intensity than the first-order peak?',
    answer:
      'As scattering angle increases, the atomic form factor f(sin θ / λ) decreases due to destructive interference across the finite electron cloud of each atom, and thermal vibration (Debye-Waller factor) further damps high-angle peaks.',
  },
  {
    id: 8,
    question: 'How is lattice spacing d_hkl related to the cubic lattice constant a for a cubic crystal?',
    answer:
      'For a cubic crystal with Miller indices (hkl), d_hkl = a / √(h² + k² + l²). For example, for NaCl (200) with a = 5.640 Å, d_200 = 5.640 / 2 = 2.820 Å.',
  },
];
