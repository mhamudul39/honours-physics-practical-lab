import type { ExperimentLearningGuide } from '../guideShared';

const xrdIndexingCubicGuide: ExperimentLearningGuide = {
  instruments: [
    {
      id: 'xrd-idx-tube',
      partKey: 'xrayTube',
      banglaName: 'Cu Kα X-Ray Tube & Safety Shutter',
      englishName: 'Cu Kα X-Ray Tube & Safety Shutter',
      whatItDoes:
        'Generates intense monochromatic Cu Kα X-rays (λ = 1.5406 Å) filtered through a nickel Kβ foil inside an interlocked lead-shielded housing.',
      howToUse:
        'Close the leaded safety cabinet fully before energizing the high-voltage generator (40 kV, 30 mA). Switch X-ray power OFF and confirm the beam shutter is closed before opening the door.',
      commonMistakes:
        'Attempting to load a sample while the shutter or high-voltage indicator is active, or forgetting to use the Cu Kα wavelength λ = 1.5406 Å in Bragg’s law.',
      beforeStarting:
        'Verify the radiation warning lamp, door interlocks, cooling water flow, and personal dosimeter badge before turning on the X-ray generator.',
    },
    {
      id: 'xrd-idx-goniometer',
      partKey: 'goniometer',
      banglaName: 'θ–2θ Goniometer & Powder Sample Stage',
      englishName: 'θ–2θ Goniometer & Powder Sample Stage',
      whatItDoes:
        'Holds the flat-pressed crystalline powder sample at angle θ to the incident X-ray beam while rotating the detector arm synchronously to 2θ.',
      howToUse:
        'Pack the finely ground powder flat and level with the holder rim, lock it at the goniometer center, and scan 2θ smoothly from 20° upward to locate all Bragg reflections.',
      commonMistakes:
        'Using the measured 2θ directly as θ in 2 d sin θ = λ instead of dividing by 2, or packing the powder uneven so every peak shifts slightly.',
      beforeStarting:
        'Check that the goniometer zero reference is aligned and the sample holder sits firmly on the stage.',
    },
    {
      id: 'xrd-idx-detector',
      partKey: 'detector',
      banglaName: 'X-Ray Scintillation Detector & Counter',
      englishName: 'X-Ray Scintillation Detector & Counter',
      whatItDoes:
        'Measures the diffracted X-ray intensity (relative counts) at each 2θ angle so Bragg peaks stand out clearly above the flat background.',
      howToUse:
        'Watch the intensity counter peak as you sweep across each reflection, tune 2θ to the exact peak maximum, and record both 2θ and relative intensity.',
      commonMistakes:
        'Recording background noise between peaks or logging the same reflection twice at nearly identical angles.',
      beforeStarting:
        'Confirm the receiving slit is clean and the pulse-height discriminator is set for Cu Kα photons.',
    },
  ],
  steps: [
    {
      stepNumber: 1,
      title: 'Check radiation safety interlocks and load the powder sample',
      instruction:
        'With the X-ray generator powered OFF, pack the finely ground cubic crystal powder (e.g., Aluminium or α-Iron) flat into the specimen holder, seat it flush on the goniometer axis, and close the lead-glass safety door completely.',
      simulationNote:
        'Choose your cubic powder sample while X-Ray Generator Power is OFF.',
      highlightPartKey: 'goniometer',
    },
    {
      stepNumber: 2,
      title: 'Energize the Cu Kα X-ray source safely',
      instruction:
        'Confirm all personnel stand outside the shielded cabinet, verify the interlock indicator is locked, and switch ON the Cu Kα X-ray tube (λ = 1.5406 Å) and detector electronics.',
      simulationNote:
        'Switch the X-Ray Generator & Detector Power ON to activate the beam.',
      highlightPartKey: 'xrayTube',
    },
    {
      stepNumber: 3,
      title: 'Scan 2θ and locate at least 5 Bragg diffraction peaks',
      instruction:
        'Sweep the goniometer from 20° across the pattern (up to 90° for Al/SC or 120° for α-Fe). Whenever the detector counts rise sharply into a diffraction peak, tune carefully to the exact peak maximum and record 2θ and relative intensity.',
      simulationNote:
        'Sweep the 2θ slider or jump to each detected reflection and record at least 5 distinct peaks.',
      highlightPartKey: 'detector',
    },
    {
      stepNumber: 4,
      title: 'Compute θ, sin² θ, and interplanar spacing d',
      instruction:
        'Divide each recorded 2θ by 2 to get θ, compute sin θ and sin² θ, and calculate d = λ / (2 sin θ) for each reflection using λ = 1.5406 Å.',
      simulationNote:
        'Inspect the live Observation Data Table for θ, sin² θ, and d values.',
      highlightPartKey: 'detector',
    },
    {
      stepNumber: 5,
      title: 'Index the pattern using cubic selection rules',
      instruction:
        'Divide every sin² θ value by the smallest sin² θ₁. Multiply the ratios by an integer (1, 2, or 3) until all values match integers N = h² + k² + l². Check which selection rule holds: all integers (SC), h + k + l even (BCC), or h, k, l all odd or all even (FCC), and assign each (h k l).',
      simulationNote:
        'Once 5 or more peaks are recorded, check the indexed (h k l) labels on the table, graph, and calculation.',
      highlightPartKey: 'goniometer',
    },
    {
      stepNumber: 6,
      title: 'Determine lattice constant a and verify from sin² θ vs (h² + k² + l²)',
      instruction:
        'Calculate a = d · √(h² + k² + l²) for each indexed reflection, take the mean lattice parameter a, and verify it against the straight-line slope m = λ² / (4 a²) of sin² θ versus (h² + k² + l²). Compare with the accepted value to obtain percentage error, then switch X-ray power OFF.',
      simulationNote:
        'Review the dual graphs, step-by-step calculation, and final Result section below.',
      highlightPartKey: 'xrayTube',
    },
  ],
};

export default xrdIndexingCubicGuide;
