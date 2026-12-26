import type { ExperimentLearningGuide } from '../guideShared';

const guide: ExperimentLearningGuide = {
  instruments: [
    {
      id: 'sn-box',
      partKey: 'soundBox',
      banglaName: 'Hollow Wooden Sound Box',
      englishName: 'Hollow Wooden Sound Box',
      whatItDoes:
        'Hollow wooden resonator that amplifies the tiny transverse vibrations of the wire into a clear audible sound.',
      howToUse:
        'Set the box firmly on a flat table and press the stem of the vibrating tuning fork gently on its top.',
      commonMistakes:
        'Blocking the sound holes with a notebook or hand, which muffles resonance.',
      beforeStarting:
        'Check that the box sits level and the mounted metre scale is clearly readable.',
    },
    {
      id: 'sn-wire',
      partKey: 'wire',
      banglaName: 'Sonometer Wire',
      englishName: 'Sonometer Wire',
      whatItDoes:
        'Stretched metal wire between two bridges that forms a transverse standing wave at resonance.',
      howToUse:
        'Keep the wire taut with hanging weights and avoid kinking or twisting it by hand.',
      commonMistakes:
        'Using a kinked or rusted wire whose linear mass density (μ) is uneven.',
      beforeStarting:
        'Check that the wire is smooth, straight, and uniform in diameter.',
    },
    {
      id: 'sn-bridge',
      partKey: 'bridge',
      banglaName: 'Movable Bridges',
      englishName: 'Movable Bridges',
      whatItDoes:
        'Two sharp triangular wooden wedges that define the vibrating length (ℓ) of the wire.',
      howToUse:
        'Slide the movable bridge slowly left or right to tune the wire until resonance occurs.',
      commonMistakes:
        'Tilting a bridge sideways or misreading the distance between the two knife edges.',
      beforeStarting:
        'Verify both bridges slide smoothly and make crisp contact underneath the wire.',
    },
    {
      id: 'sn-pulley',
      partKey: 'pulley',
      banglaName: 'Pulley',
      englishName: 'Pulley',
      whatItDoes:
        'Converts the vertical weight (M·g) smoothly into horizontal tension (T) along the wire.',
      howToUse:
        'Make sure the wire sits cleanly inside the central groove of the pulley.',
      commonMistakes:
        'Using a stiff or jammed pulley, which makes actual wire tension lower than M·g.',
      beforeStarting:
        'Spin the pulley lightly to verify it turns freely.',
    },
    {
      id: 'sn-weight',
      partKey: 'weight',
      banglaName: 'Hanging Weights (M)',
      englishName: 'Hanging Weights (M)',
      whatItDoes:
        'Applies known tension T = M·g (with 1–5 kg masses) to the sonometer wire.',
      howToUse:
        'Add or remove slotted masses carefully and wait for the wire to steady before tuning.',
      commonMistakes:
        'Letting the hanger rub against the table edge.',
      beforeStarting:
        'Ensure the total hanging load stays safely within the wire’s elastic limit.',
    },
    {
      id: 'sn-fork',
      partKey: 'tuningFork',
      banglaName: 'Tuning Fork (n)',
      englishName: 'Tuning Fork (n)',
      whatItDoes:
        'Produces a pure reference frequency (such as 256, 320, 384, or 512 Hz) to excite resonance in the wire.',
      howToUse:
        'Strike one prong gently on a rubber pad and press the fork stem against the wooden sound box.',
      commonMistakes:
        'Hitting the fork against a hard table or metal edge, which can alter its frequency.',
      beforeStarting:
        'Read the stamped frequency (Hz) on the tuning fork carefully.',
    },
    {
      id: 'sn-rider',
      partKey: 'paperRider',
      banglaName: 'Paper Rider',
      englishName: 'Paper Rider',
      whatItDoes:
        'Tiny folded V-shaped paper rider placed midway between the bridges. It gets thrown off cleanly at exact resonance.',
      howToUse:
        'Fold a lightweight slip of paper and rest it gently at the exact midpoint (ℓ/2) of the vibrating segment.',
      commonMistakes:
        'Making the rider too heavy or placing it off-centre away from the antinode.',
      beforeStarting:
        'Switch off room fans so air drafts do not blow the rider off early.',
    },
  ],
  steps: [
    {
      stepNumber: 1,
      title: 'Set up the sonometer and wire',
      instruction:
        'Place the hollow wooden sound box on a flat table. Pass the wire over both bridges and cleanly through the pulley groove, verifying the pulley spins smoothly.',
      highlightPartKey: 'soundBox',
    },
    {
      stepNumber: 2,
      title: 'Apply tension (T) to the wire',
      instruction:
        'Place a known mass M (e.g., 2.0 kg) gently on the hanging pan. Calculate and note the tension T = M·g in newtons.',
      simulationNote: 'Set hanging mass M below and note tension T.',
      highlightPartKey: 'weight',
    },
    {
      stepNumber: 3,
      title: 'Place the paper rider at the midpoint',
      instruction:
        'Turn off ceiling fans so drafts do not disturb the wire. Rest a tiny V-shaped paper rider gently at the exact midpoint (ℓ/2) between the two bridges.',
      highlightPartKey: 'paperRider',
    },
    {
      stepNumber: 4,
      title: 'Strike the tuning fork',
      instruction:
        'Select a tuning fork (e.g., 256 Hz), strike it gently on a rubber pad (never on a hard bench), and press its stem onto the sound box.',
      simulationNote: 'Choose the tuning fork frequency below.',
      highlightPartKey: 'tuningFork',
    },
    {
      stepNumber: 5,
      title: 'Slide the second bridge to locate resonance (ℓ)',
      instruction:
        'Keep the left bridge fixed (e.g., at 10 cm) and slowly move the right bridge while repeatedly sounding the fork. At exact resonance, wire amplitude peaks and the paper rider flips off.',
      simulationNote: 'Adjust the length slider or drag the bridge until the paper rider jumps off.',
      highlightPartKey: 'bridge',
    },
    {
      stepNumber: 6,
      title: 'Read resonating length ℓ on the scale',
      instruction:
        'Look perpendicularly at the metre scale and subtract the two bridge positions to get ℓ (cm). Take two trials (increasing and decreasing length) and record the mean ℓ.',
      highlightPartKey: 'wire',
    },
    {
      stepNumber: 7,
      title: 'Repeat for multiple tuning forks',
      instruction:
        'Keeping tension T constant, repeat with 3–4 other forks (e.g., 320, 384, 512 Hz) and tabulate (n, ℓ, 1/ℓ, n×ℓ).',
      simulationNote: 'Add a reading to the table for each tuning fork frequency.',
      highlightPartKey: 'tuningFork',
    },
    {
      stepNumber: 8,
      title: 'Verify n·ℓ = constant and plot n vs 1/ℓ',
      instruction:
        'Compute n × ℓ and 1/ℓ for every row. Plot 1/ℓ on the x-axis and frequency n on the y-axis to verify a straight line through the origin (n ∝ 1/ℓ).',
      simulationNote: 'Inspect the Graph and Calculation sections below.',
      highlightPartKey: 'pulley',
    },
    {
      stepNumber: 9,
      title: 'Compute μ, error, and follow precautions',
      instruction:
        'Calculate linear mass density μ = T / (4n²ℓ²) from mean n·ℓ or the graph slope and find percentage error. Always use a rubber pad, keep the pulley friction-free, and centre the rider.',
      simulationNote: 'Review the Result and Precautions sections below.',
      highlightPartKey: 'paperRider',
    },
  ],
};

export default guide;
