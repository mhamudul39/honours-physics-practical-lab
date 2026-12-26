import { LabReportContent, VivaItem } from '../sharedTexts';

export const POLARIMETER_TEXTS = {
  title: 'Polarimeter: Specific Rotation',
  subtitle:
    'Determine the specific rotation [α] of an optically active sugar solution using a Laurent half-shade polarimeter with sodium light.',
  objective:
    'To determine the specific rotation [α] of aqueous cane sugar (sucrose) solution using a Laurent half-shade polarimeter by measuring the water blank zero angle θ₀ and the optical rotation θ at several known concentrations c.',
  formulaBanner: '[α] = θ / (l · c)   where θ = θ_read − θ₀   |   Slope (θ vs c) = [α] · l',
  tableHeading: 'Observation Table: Analyzer Angles & Optical Rotation',
  vivaHeading: 'Viva Voce — Polarimeter: Specific Rotation',
  precautions: [
    'Rinse the glass polarimeter tube twice with distilled water before recording the blank reading θ₀, and rinse with each new sugar solution before filling.',
    'Trap any small air bubble inside the central bulge of the polarimeter tube so the light beam passes exclusively through liquid.',
    'Do not overtighten the glass end-caps on the sample tube, as mechanical stress makes glass doubly refracting and distorts polarization.',
    'Always use monochromatic sodium light because optical rotation depends strongly on wavelength (rotatory dispersion).',
    'Match the two halves of the Laurent half-shade field at the position of equal dim illumination rather than equal bright illumination, where the eye is most sensitive.',
    'Keep the solution temperature steady near room temperature (20°C) and use freshly prepared, clear, dust-free sugar solutions.',
  ],
};

export const POLARIMETER_VIVA: VivaItem[] = [
  {
    id: 1,
    question: 'What is optical activity?',
    answer:
      'Optical activity is the property of certain chiral substances (such as cane sugar solutions and quartz crystals) to rotate the plane of vibration of plane-polarized light passing through them.',
  },
  {
    id: 2,
    question: 'Define specific rotation [α] and state its standard units.',
    answer:
      'Specific rotation [α] at a given temperature and wavelength is the rotation in degrees produced by a 1 decimeter (10 cm) path length of a solution containing 1 g of optically active solute per mL: [α] = θ / (l · c), in ° dm⁻¹ (g/mL)⁻¹.',
  },
  {
    id: 3,
    question: 'Why is a Laurent half-shade quartz plate placed after the polarizer?',
    answer:
      'The human eye cannot judge the exact minimum intensity of a uniformly dark field accurately. Splitting the field into two adjacent semicircles polarized at a small angle lets the eye detect equal dim illumination with roughly 0.1° precision.',
  },
  {
    id: 4,
    question: 'Why must a distilled water blank reading θ₀ be taken first?',
    answer:
      'The circular vernier zero rarely aligns exactly with the crossed analyzer position, and the glass end-plates can introduce a small offset. Subtracting the water blank reading θ₀ gives the true rotation θ = θ_read − θ₀ caused solely by the sugar.',
  },
  {
    id: 5,
    question: 'What is the difference between dextrorotatory and levorotatory substances?',
    answer:
      'A dextrorotatory (+) substance rotates the plane of polarization clockwise when viewed looking toward the light source (like sucrose), whereas a levorotatory (−) substance rotates it counter-clockwise (like fructose).',
  },
  {
    id: 6,
    question: 'Why must monochromatic sodium light be used in a Laurent half-shade polarimeter?',
    answer:
      'Two reasons: optical rotation varies strongly with wavelength (rotatory dispersion), and the half-wave quartz plate of the Laurent half-shade device is cut specifically to give a λ/2 phase shift for sodium D-line light.',
  },
  {
    id: 7,
    question: 'Why does the glass polarimeter tube have a wider central bulge?',
    answer:
      'The central bulge acts as an air-bubble trap. Any stray air bubble rises into the bulge above the optical axis so it does not obstruct or scatter the polarized beam.',
  },
  {
    id: 8,
    question: 'Why is plotting rotation θ against concentration c superior to a single concentration measurement?',
    answer:
      'Biot’s law states θ = ([α] · l) c. Plotting θ vs c verifies linearity across multiple concentrations and yields [α] = Slope / l, averaging out individual visual matching uncertainties and any slight residual zero offset.',
  },
];

export const POLARIMETER_REPORT: LabReportContent = {
  objective: POLARIMETER_TEXTS.objective,
  apparatus: [
    'Monochromatic sodium vapor lamp',
    'Laurent half-shade polarimeter (Nicol polarizer, quartz half-shade plate, rotatable analyzer with circular vernier scale LC = 0.1°, observing eyepiece)',
    'Glass polarimeter tube of known length l (2.0 dm or 1.0 dm) with bubble trap',
    'Distilled water and pure cane sugar (sucrose) solutions of known concentrations c (g/mL)',
    'Analytical balance, volumetric flasks, and clean glass funnel',
  ],
  theory: [
    'When plane-polarized monochromatic light passes through an optically active solution of concentration c (g/mL) in a tube of length l (dm), the plane of polarization rotates by an angle θ proportional to both l and c (Biot’s law): θ = [α] · l · c.',
    'Measuring the analyzer half-shade match angle θ₀ for distilled water and θ_read for each sugar concentration yields θ = θ_read − θ₀. Plotting θ against c produces a straight line of slope [α] · l, giving [α] = Slope / l in ° dm⁻¹ (g/mL)⁻¹.',
  ],
  formula: '[α] = θ / (l · c)   |   Slope (θ vs c) = [α] · l   ⇒   [α] = Slope / l',
  procedure: [
    'Switch on the sodium lamp and allow it to reach steady monochromatic yellow emission.',
    'Fill the clean polarimeter tube of length l (in dm) with distilled water, trap any air bubble in the central bulge, and place the tube in the trough.',
    'Focus the eyepiece on the vertical dividing line of the Laurent half-shade field and rotate the analyzer until both halves show equal dim illumination; record the water blank angle θ₀.',
    'Empty and rinse the tube with the first known sugar solution of concentration c (g/mL), fill cleanly without bubbles, and return it to the polarimeter.',
    'Rotate the analyzer clockwise until the two halves of the half-shade field again reach equal dim illumination and record θ_read.',
    'Repeat the measurement for at least three distinct sugar concentrations c.',
    'Compute θ = θ_read − θ₀ for each concentration, plot θ versus c, obtain the linear slope ([α] · l), and compute [α] = Slope / l.',
  ],
  discussion: [
    'The linear proportionality between net optical rotation θ and concentration c confirms Biot’s law for aqueous sucrose solutions.',
    'Subtracting the water blank zero reading θ₀ removes vernier zero offset, while taking the slope across several concentrations reduces random half-shade matching uncertainty.',
  ],
  precautions: POLARIMETER_TEXTS.precautions,
};
