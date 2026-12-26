import type { ExperimentLearningGuide } from '../guideShared';

const guide: ExperimentLearningGuide = {
  instruments: [
    {
      id: 'sw-string',
      partKey: 'stretchedString',
      banglaName: 'Stretched Sonometer String',
      englishName: 'Stretched Sonometer String',
      whatItDoes:
        'Uniform taut metal string that supports transverse standing waves with stationary nodes and vibrating loops.',
      howToUse:
        'Keep the string straight, clean, and taut under a steady hanging load without exceeding its elastic limit.',
      commonMistakes:
        'Using a kinked wire or letting the string rub against the box edge instead of resting cleanly on the bridges.',
      beforeStarting:
        'Inspect the entire length of the wire for bends or kinks and verify it sits properly in the pulley groove.',
    },
    {
      id: 'sw-bridges',
      partKey: 'bridges',
      banglaName: 'Movable Knife-Edge Bridges',
      englishName: 'Movable Knife-Edge Bridges',
      whatItDoes:
        'Two sharp triangular wooden wedges that clamp fixed boundary nodes and define the vibrating length L.',
      howToUse:
        'Slide the right bridge along the metre scale to set L accurately (e.g., 40–80 cm) and read the inner edge separation.',
      commonMistakes:
        'Measuring from the outer edge of the bridge base instead of the sharp knife-edge touching the wire.',
      beforeStarting:
        'Make sure both bridges sit square to the string so they do not tilt or slide during resonance.',
    },
    {
      id: 'sw-pluck',
      partKey: 'pluckPoint',
      banglaName: 'Plucking / Excitation Point',
      englishName: 'Plucking / Excitation Point',
      whatItDoes:
        'Indicates the first antinode position x = L / (2n) where plucking or driving excites the n-th harmonic most strongly.',
      howToUse:
        'Align the exciter or pluck gently near L / (2n) from the left bridge; avoid plucking directly at a node.',
      commonMistakes:
        'Plucking at the exact midpoint (L/2) when trying to observe even harmonics (n = 2, 4), which kills those modes.',
      beforeStarting:
        'Note where the antinodes and nodes lie for the target harmonic n before sweeping frequency.',
    },
    {
      id: 'sw-mass',
      partKey: 'hangingMass',
      banglaName: 'Pulley & Hanging Mass (M)',
      englishName: 'Pulley & Hanging Mass (M)',
      whatItDoes:
        'Applies known horizontal tension T = M g to the stretched string, directly controlling transverse wave speed v = √(T / μ).',
      howToUse:
        'Add slotted masses gently onto the hanger and allow the weight to come completely to rest before measuring.',
      commonMistakes:
        'Measuring while the hanger is swinging or using a stiff pulley that reduces actual string tension.',
      beforeStarting:
        'Spin the pulley gently to verify smooth rotation and check the total mass M (including hanger).',
    },
    {
      id: 'sw-driver',
      partKey: 'frequencyDriver',
      banglaName: 'Frequency Driver & Digital Counter',
      englishName: 'Frequency Driver & Digital Counter',
      whatItDoes:
        'Drives the string at a selectable sinusoidal frequency f (Hz) and displays the resonance frequency digitally.',
      howToUse:
        'Switch ON the driver power, sweep slowly across the harmonic range, and note the exact Hz reading at peak loop amplitude.',
      commonMistakes:
        'Sweeping too rapidly past a narrow resonance peak or forgetting to switch the driver OFF after completing the lab.',
      beforeStarting:
        'Verify the frequency driver starts powered OFF and check its frequency readout scale.',
    },
  ],
  steps: [
    {
      stepNumber: 1,
      title: 'Mount the string and set known tension T',
      instruction:
        'Place the sonometer box flat on the table, pass the uniform string cleanly over both bridges and the pulley, and hang a known mass M (e.g., 2.0 kg) so tension T = M g.',
      simulationNote: 'Select hanging mass M (kg) in the controls below.',
      highlightPartKey: 'hangingMass',
    },
    {
      stepNumber: 2,
      title: 'Set vibrating length L between the bridges',
      instruction:
        'Position the two movable bridges along the metre scale to fix a convenient vibrating length L (such as 60.0 cm). Read both bridge knife-edges directly from above to avoid parallax.',
      simulationNote: 'Choose or adjust vibrating length L (cm) below.',
      highlightPartKey: 'bridges',
    },
    {
      stepNumber: 3,
      title: 'Switch ON the frequency driver and locate the antinode',
      instruction:
        'Switch ON the frequency driver power supply. Position the excitation / plucking point near the first antinode x = L / (2n) for the harmonic you want to excite.',
      simulationNote: 'Click Frequency Driver: ON and select target harmonic n.',
      highlightPartKey: 'frequencyDriver',
    },
    {
      stepNumber: 4,
      title: 'Find fundamental resonance (n = 1)',
      instruction:
        'Start with harmonic n = 1 and slowly sweep the driving frequency until the entire string vibrates in one clear loop with maximum amplitude at the center (L/2). Record f₁.',
      simulationNote: 'Sweep driving frequency f until resonance locks at 100%, then click Record Reading.',
      highlightPartKey: 'pluckPoint',
    },
    {
      stepNumber: 5,
      title: 'Measure higher harmonics (n = 2, 3, 4, 5)',
      instruction:
        'Keeping length L and mass M fixed, increase the frequency to locate the 2nd, 3rd, 4th, and 5th harmonics. Count the exact number of loops n and stationary nodes (n + 1) at each peak and record f_n.',
      simulationNote: 'Record at least 3 distinct harmonics (n = 1, 2, 3, 4...) to verify f_n = n f₁.',
      highlightPartKey: 'stretchedString',
    },
    {
      stepNumber: 6,
      title: 'Optional check: vary vibrating length L',
      instruction:
        'Shift the movable bridge to different lengths L (such as 40, 50, 70, 80 cm) at constant tension and record resonance frequencies to verify the inverse length law f ∝ 1/L.',
      simulationNote: 'Switch the graph tab to f vs 1/L after recording readings at multiple lengths.',
      highlightPartKey: 'bridges',
    },
    {
      stepNumber: 7,
      title: 'Plot graphs and determine f₁ and μ',
      instruction:
        'Plot f against n to confirm a straight line through the origin with slope f₁. Compute linear mass density μ = (n² T) / (4 L² f_n²) and wave speed v = 2 L f₁, then evaluate percentage errors.',
      simulationNote: 'Review the Live Graph, Calculation, and Result sections below.',
      highlightPartKey: 'stretchedString',
    },
    {
      stepNumber: 8,
      title: 'Verify percentage error and switch OFF the driver',
      instruction:
        'Check how closely your measured f_n / n values agree across all harmonics and compute percentage error for f₁ and linear mass density μ. Switch OFF the variable-frequency driver and unload excess weights when done.',
      simulationNote: 'Inspect the Result and Precautions sections and turn the frequency driver OFF.',
      highlightPartKey: 'frequencyDriver',
    },
  ],
};

export default guide;
