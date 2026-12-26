import type { ExperimentLearningGuide } from '../guideShared';

const guide: ExperimentLearningGuide = {
  instruments: [
    {
      id: 'pol-sodium-lamp',
      partKey: 'sodiumLamp',
      banglaName: 'Monochromatic Sodium Vapor Lamp',
      englishName: 'Monochromatic Sodium Vapor Lamp',
      whatItDoes:
        'Provides monochromatic yellow light essential for polarimetry because optical rotation varies with wavelength and the Laurent half-shade quartz plate is cut specifically for sodium light.',
      howToUse:
        'Switch the lamp ON after setting up the polarimeter tube and allow the yellow glow to become steady before matching the half-shade field.',
      commonMistakes:
        'Using white light, which causes different colors to rotate by different angles and makes equal-brightness half-shade matching impossible.',
      beforeStarting:
        'Keep the lamp switched OFF while rinsing and filling the glass polarimeter tube.',
    },
    {
      id: 'pol-half-shade',
      partKey: 'polarizerHalfShade',
      banglaName: 'Nicol Polarizer & Laurent Half-Shade Plate',
      englishName: 'Nicol Polarizer & Laurent Half-Shade Plate',
      whatItDoes:
        'Converts lamp light into plane-polarized light and splits the circular field into two slightly angled halves so the eye can detect the polarization plane to within 0.1°.',
      howToUse:
        'View the split circular field through the eyepiece and rotate the analyzer until both halves reach equal dim illumination.',
      commonMistakes:
        'Matching the field at equal bright illumination instead of equal dim illumination, where eye sensitivity is much poorer.',
      beforeStarting:
        'Confirm the optical axis between the lamp, polarizer, and trough is clean and unobstructed.',
    },
    {
      id: 'pol-sample-tube',
      partKey: 'sampleTube',
      banglaName: 'Glass Polarimeter Sample Tube (Length l in dm)',
      englishName: 'Glass Polarimeter Sample Tube (Length l in dm)',
      whatItDoes:
        'Contains distilled water or sugar solution of known concentration c (g/mL) over a precise optical path length l (2.0 dm or 1.0 dm).',
      howToUse:
        'Rinse the tube with the liquid to be tested, fill cleanly, trap any small air bubble in the central bulge, and tighten the glass end-caps gently.',
      commonMistakes:
        'Overtightening the end-caps (causing stress birefringence in the glass) or leaving air bubbles in the beam path.',
      beforeStarting:
        'Verify the exact tube length l in decimeters (1 dm = 10 cm) and prepare clean, dust-free sugar solutions.',
    },
    {
      id: 'pol-analyzer',
      partKey: 'analyzerVernier',
      banglaName: 'Rotatable Analyzer & Circular Vernier Scale (LC = 0.1°)',
      englishName: 'Rotatable Analyzer & Circular Vernier Scale (LC = 0.1°)',
      whatItDoes:
        'Measures the angular position of the rotated plane of polarization to 0.1° precision for both the water blank (θ₀) and sugar solutions (θ_read).',
      howToUse:
        'Rotate the analyzer smoothly until both halves of the field are equally dim, then read degrees plus the coinciding vernier tenth-degree mark.',
      commonMistakes:
        'Forgetting to subtract the water blank reading θ₀ from θ_read when computing net optical rotation θ.',
      beforeStarting:
        'Verify that the analyzer drum rotates smoothly and the circular vernier scale is cleanly legible.',
    },
    {
      id: 'pol-eyepiece',
      partKey: 'eyepieceTelescope',
      banglaName: 'Observing Telescope Eyepiece',
      englishName: 'Observing Telescope Eyepiece',
      whatItDoes:
        'Focuses sharply on the vertical dividing line of the Laurent half-shade plate so slight brightness differences between the two halves stand out clearly.',
      howToUse:
        'Adjust the eyepiece drawtube until the central vertical boundary line looks razor sharp before matching brightness.',
      commonMistakes:
        'Attempting to match brightness with an unfocused blurred dividing line, which introduces angular error.',
      beforeStarting:
        'Wipe the eyepiece glass gently and position your eye comfortably along the instrument axis.',
    },
  ],
  steps: [
    {
      stepNumber: 1,
      title: 'Rinse and fill the sample tube with distilled water',
      instruction:
        'With the sodium lamp OFF, rinse the glass polarimeter tube of known length l (dm) twice with distilled water, fill it completely, trap any tiny air bubble in the central bulge, and gently tighten the end-caps.',
      highlightPartKey: 'sampleTube',
    },
    {
      stepNumber: 2,
      title: 'Switch ON the monochromatic sodium vapor lamp',
      instruction:
        'Place the water-filled tube in the polarimeter trough, switch ON the sodium lamp, and wait for steady monochromatic yellow illumination.',
      highlightPartKey: 'sodiumLamp',
    },
    {
      stepNumber: 3,
      title: 'Focus the observing eyepiece on the half-shade boundary',
      instruction:
        'Look through the eyepiece and adjust focus until the vertical dividing line separating the left and right halves of the circular field is crisp and sharp.',
      highlightPartKey: 'eyepieceTelescope',
    },
    {
      stepNumber: 4,
      title: 'Match equal dim illumination and record water blank θ₀',
      instruction:
        'Rotate the analyzer through the dark transition until both halves of the half-shade field show equal dim brightness, then record the circular vernier angle as the water blank θ₀.',
      highlightPartKey: 'analyzerVernier',
    },
    {
      stepNumber: 5,
      title: 'Fill the sample tube with the first known sugar solution',
      instruction:
        'Empty the water, rinse the tube with a small amount of the first sugar solution of known concentration c (g/mL), fill without bubbles in the light path, and return it to the trough.',
      highlightPartKey: 'sampleTube',
    },
    {
      stepNumber: 6,
      title: 'Observe the brightness imbalance caused by optical rotation',
      instruction:
        'Look through the eyepiece and notice that the optically active sugar solution rotates the plane of polarization, making one semicircle brighter than the other.',
      highlightPartKey: 'polarizerHalfShade',
    },
    {
      stepNumber: 7,
      title: 'Rotate the analyzer to restore equal dim illumination and record θ_read',
      instruction:
        'Turn the analyzer smoothly clockwise until both halves return to equal dim brightness, record θ_read, and calculate net rotation θ = θ_read − θ₀.',
      highlightPartKey: 'analyzerVernier',
    },
    {
      stepNumber: 8,
      title: 'Repeat across at least three distinct sugar concentrations',
      instruction:
        'Rinse, fill, match, and record θ_read for at least three distinct known concentrations c using the same tube length l.',
      highlightPartKey: 'sampleTube',
    },
    {
      stepNumber: 9,
      title: 'Plot θ vs c, compute specific rotation [α], and switch lamp OFF',
      instruction:
        'Plot optical rotation θ (°) against concentration c (g/mL), determine the straight-line slope ([α] · l), compute [α] = Slope / l in ° dm⁻¹ (g/mL)⁻¹, and switch the lamp OFF.',
      highlightPartKey: 'sodiumLamp',
    },
  ],
};

export default guide;
