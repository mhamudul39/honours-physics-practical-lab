import type { LabReportContent, VivaItem } from '../sharedTexts';

export const PRISM_REFRACTIVE_TEXTS = {
  title: 'Refractive Index of a Prism',
  subtitle: 'Dense Flint Glass Prism · Reflection Method for Angle A · Minimum Deviation D_m · μ',
  objective:
    'Determine the refracting angle A of a Dense Flint Glass triangular prism by the reflection method (2A = |T₂ − T₁|), measure its angle of minimum deviation D_m for monochromatic light across at least three distinct angles of incidence, and compute the refractive index μ = sin((A + D_m) / 2) / sin(A / 2).',
  apparatusHeading:
    'Labelled Apparatus Setup (Monochromatic Lamp, Collimator, Levelled Prism Table, Glass Prism, Telescope & Vernier Scale)',
  tableHeading: 'Observation Table (Step 1: Prism Angle A & Step 2: Incidence i vs Deviation δ)',
  vivaHeading: 'Viva Questions & Answers (Refractive Index of a Prism)',
  addReadingButton: 'Add Reading',
  printReportButton: 'Download PDF Report',
};

export const PRISM_REFRACTIVE_VIVA: VivaItem[] = [
  {
    id: 1,
    question: 'Why does the angle between the two reflected beams in Step 1 equal twice the prism angle (2A)?',
    answer:
      'When parallel light strikes both polished faces meeting at apex A, geometry of reflection shows that each reflected beam turns away from the incident direction by twice the grazing angle of that face. Summing both sides gives a total angular separation between the two reflected beams of exactly 2A, so A = |T₂ − T₁| / 2.',
  },
  {
    id: 2,
    question: 'What is the angle of minimum deviation D_m of a glass prism?',
    answer:
      'As you vary the angle of incidence i, the angle of deviation δ between incident and emergent rays first decreases, reaches a unique lowest value called minimum deviation D_m, and then increases again. At D_m, the ray travels symmetrically through the prism (i₁ = i₂ and r₁ = r₂ = A / 2).',
  },
  {
    id: 3,
    question: 'Write the prism refractive index formula and state the condition under which it holds.',
    answer:
      'The formula is μ = sin((A + D_m) / 2) / sin(A / 2), where A is the refracting angle of the prism and D_m is the angle of minimum deviation. It holds strictly at the symmetric minimum-deviation position where i₁ = i₂ = (A + D_m) / 2 and r₁ = r₂ = A / 2.',
  },
  {
    id: 4,
    question: 'How do you recognize the exact minimum deviation position while looking through the spectrometer telescope?',
    answer:
      'Follow the refracted slit image with the telescope while steadily rotating the prism table in one direction. The image moves toward smaller deviation, momentarily stops, and then turns back in the opposite direction even though you keep turning the prism the same way. That exact turn-around point is minimum deviation D_m.',
  },
  {
    id: 5,
    question: 'Why must the prism table remain clamped fixed while taking T₁ and T₂ in Step 1?',
    answer:
      'The relation |T₂ − T₁| = 2A assumes both reflections occur from the same stationary prism orientation. If the prism table shifts between reading T₁ and reading T₂, the difference no longer equals 2A.',
  },
  {
    id: 6,
    question: 'Why do we use a monochromatic light source (such as Sodium Yellow 589.3 nm) instead of white light here?',
    answer:
      'White light splits into a wide rainbow band because glass has a slightly different refractive index for every wavelength. A monochromatic lamp produces a single sharp vertical slit line, letting you measure D_m and μ for one well-defined wavelength.',
  },
  {
    id: 7,
    question: 'How does the deviation curve δ versus incidence angle i behave around minimum deviation?',
    answer:
      'The δ vs i graph forms an asymmetric U-shaped curve: it falls steeply on the smaller-incidence side, reaches a smooth rounded bottom at (i_m, D_m), and rises more gradually on the larger-incidence side.',
  },
  {
    id: 8,
    question: 'Why should you handle the glass prism only by its top and bottom triangular faces?',
    answer:
      'Fingerprints or grease on the optically polished rectangular refracting faces scatter light, dim the slit image, and degrade the sharpness needed for accurate cross-wire alignment.',
  },
];

export const PRISM_REFRACTIVE_REPORT: LabReportContent = {
  objective:
    'To determine the refracting angle A of a Dense Flint Glass triangular prism by the reflection method, measure its minimum deviation D_m for monochromatic light across at least three distinct angles of incidence, and calculate the refractive index μ of the prism material.',
  theory: [
    'In Step 1 (Reflection Method), parallel light from the collimator strikes the refracting edge A of the prism and reflects from both polished faces at telescope angles T₁ and T₂. By the law of reflection, the angular separation between the two reflected beams equals twice the prism angle: 2A = |T₂ − T₁|, so A = |T₂ − T₁| / 2.',
    'In Step 2 (Minimum Deviation Method), monochromatic light enters one polished face at incidence angle i and emerges from the second face bent through deviation angle δ = i + e − A. Plotting δ against i yields a U-shaped curve with a unique minimum D_m where the ray passes symmetrically inside the prism (i = e and r₁ = r₂ = A / 2).',
    'Applying Snell’s law at minimum deviation yields i_m = (A + D_m) / 2 and r_m = A / 2, giving the refractive index formula μ = sin((A + D_m) / 2) / sin(A / 2).',
  ],
  formula: 'A = |T₂ − T₁| / 2  |  δ = i + e − A  |  μ = sin((A + D_m) / 2) / sin(A / 2)',
  apparatus: [
    'Adjusted optical prism spectrometer with 1′ circular vernier scale',
    'Dense Flint Glass triangular prism with two polished faces and one frosted base',
    'Monochromatic light source (Sodium Yellow 589.3 nm or selectable spectral line)',
    'Spirit level and magnifying glass for vernier readings',
  ],
  procedure: [
    'Start with the monochromatic lamp OFF, verify that the spectrometer is focused for parallel rays and the prism table is level, then switch the lamp ON and record the direct-ray reading T₀.',
    'Step 1 (Angle of Prism A): Place the prism centrally with apex A facing the collimator and clamp the prism table fixed. Align the telescope on the left reflected slit image (T₁) and right reflected slit image (T₂), and calculate A = |T₂ − T₁| / 2.',
    'Step 2 (Minimum Deviation D_m): Turn one polished face toward the collimator so light refracts through the prism.',
    'Rotate the prism table slowly while tracking the refracted slit image with the telescope until the image pauses and reverses direction at minimum deviation D_m.',
    'Record deviation δ at three or more distinct angles of incidence i spanning below, near, and above minimum deviation.',
    'Plot δ versus i with D_m clearly marked, calculate refractive index μ = sin((A + D_m) / 2) / sin(A / 2), compare with the standard flint glass value, and switch the lamp OFF.',
  ],
  discussion: [
    'Separating the experiment cleanly into Step 1 (prism angle A) and Step 2 (minimum deviation D_m) ensures both geometric and optical parameters are measured directly on the same prism.',
    'The plotted δ vs i curve displays the classic U-shaped minimum at D_m, yielding a Dense Flint Glass refractive index near 1.652 for Sodium Yellow light (589.3 nm).',
  ],
  precautions: [
    'START WITH LAMP OFF: Keep the monochromatic lamp switched OFF while placing or repositioning the glass prism.',
    'CLAMP THE PRISM TABLE IN STEP 1: Never move the prism between measuring T₁ and T₂.',
    'HANDLE PRISM BY TOP AND BOTTOM ONLY: Avoid touching the polished refracting faces with bare fingers.',
    'KEEP THE SLIT NARROW AND VERTICAL: A fine slit lets you centre the cross-wire accurately on both reflected and refracted images.',
    'VERIFY THE TURN-AROUND POINT FOR D_m: Sweep slightly past minimum deviation on both sides to confirm the exact lowest deviation reading.',
  ],
};
