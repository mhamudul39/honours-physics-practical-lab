import { ExperimentLearningGuide } from '../guideShared';

export const GABS_LEARNING_GUIDE: ExperimentLearningGuide = {
  instruments: [
    {
      id: 'gabs-gm',
      partKey: 'gmTube',
      banglaName: '',
      englishName: 'Geiger–Müller (G-M) Tube',
      whatItDoes:
        'A cylindrical gas-filled ionization detector mounted vertically at the top of the collimator stand to count transmitted gamma photons.',
      howToUse:
        'Operate the tube strictly at its fixed plateau voltage (480 V) and keep its vertical alignment unchanged across all absorber plates.',
      commonMistakes:
        'Bumping the tube height or changing voltage mid-run introduces spurious count-rate changes.',
      beforeStarting: 'Confirm the EHT supply is OFF before positioning the stand or absorber rack.',
    },
    {
      id: 'gabs-absorber',
      partKey: 'absorberStack',
      banglaName: '',
      englishName: 'Metallic Absorber Plates & Slotted Rack',
      whatItDoes:
        'Holds calibrated Lead (Pb), Copper (Cu), or Aluminum (Al) sheets of known thickness x squarely across the gamma beam between source and detector.',
      howToUse:
        'Start with x = 0 cm (empty rack) for the unattenuated rate I₀, then stack plates of the same metal step by step.',
      commonMistakes:
        'Mixing plates of different metals or inserting sheets tilted at an angle alters the effective path thickness x.',
      beforeStarting: 'Select one metal sheet set and keep it fixed for the complete attenuation series.',
    },
    {
      id: 'gabs-source',
      partKey: 'sourceShelf',
      banglaName: '',
      englishName: 'Fixed Sealed Gamma Source Shelf',
      whatItDoes:
        'Supports the sealed Cs-137 gamma source at a constant distance beneath the absorber rack and G-M window.',
      howToUse:
        'Keep Source OUT during background counting, then place Source IN on the fixed lower shelf for all thickness readings.',
      commonMistakes:
        'Shifting the source shelf distance while swapping plates mixes inverse-square falloff into the attenuation measurement.',
      beforeStarting: 'Begin with Source OUT so ambient background R_bg is measured cleanly first.',
    },
    {
      id: 'gabs-hv',
      partKey: 'hvSupply',
      banglaName: '',
      englishName: 'Regulated EHT High Voltage Supply (480 V)',
      whatItDoes:
        'Provides steady plateau high voltage to the G-M anode so detector counting efficiency remains constant.',
      howToUse:
        'Switch EHT ON once the bench is checked and power it OFF after completing the readings.',
      commonMistakes:
        'Attempting to count before switching EHT ON.',
      beforeStarting: 'Verify the EHT power switch starts in the OFF state.',
    },
    {
      id: 'gabs-scaler',
      partKey: 'scalerCounter',
      banglaName: '',
      englishName: 'Digital Scaler Counter & Preset Timer',
      whatItDoes:
        'Counts transmitted gamma pulses over a fixed gate interval t (30 s or 60 s) so total and net count rates (cpm) can be computed.',
      howToUse:
        'Use the exact same gate time for background and every absorber thickness x, converting counts N into R_total = (N / t) × 60 cpm.',
      commonMistakes:
        'Forgetting to subtract background R_bg before taking ln(R_net) bends the semi-log graph upward at large thicknesses.',
      beforeStarting: 'Select a fixed counting interval (60 s or 30 s) before recording your first count.',
    },
  ],
  steps: [
    {
      stepNumber: 1,
      title: 'Inspect Collimated Stand with EHT OFF',
      instruction:
        'Verify the G-M tube, central absorber slot, and fixed source shelf are aligned vertically while the EHT power supply is OFF.',
      highlightPartKey: 'gmTube',
    },
    {
      stepNumber: 2,
      title: 'Select Absorber Material & Fixed Counting Time',
      instruction:
        'Choose one absorber metal set (Lead, Copper, or Aluminum) and select a fixed scaler gate time (such as 60 s) to keep constant for the entire run.',
      highlightPartKey: 'scalerCounter',
    },
    {
      stepNumber: 3,
      title: 'Measure Background Rate with Source OUT',
      instruction:
        'Ensure the gamma source is removed (Source OUT), switch EHT ON at 480 V, and record the ambient background count rate R_bg.',
      highlightPartKey: 'hvSupply',
    },
    {
      stepNumber: 4,
      title: 'Record Unattenuated Rate I₀ at x = 0 cm',
      instruction:
        'Place the gamma source on the fixed bottom shelf (Source IN) with zero absorber plates (x = 0.00 cm) and record the maximum count rate.',
      highlightPartKey: 'sourceShelf',
    },
    {
      stepNumber: 5,
      title: 'Insert Metallic Absorber Plates Step by Step',
      instruction:
        'Slide progressively thicker absorber plates into the central slot (at least 5–6 distinct thicknesses x) without moving the source shelf, recording counts at each step.',
      highlightPartKey: 'absorberStack',
    },
    {
      stepNumber: 6,
      title: 'Compute Net Count Rate R_net and ln(R_net)',
      instruction:
        'Subtract R_bg from each total count rate to obtain R_net(x) and calculate natural logarithm ln(R_net) for every thickness x.',
      highlightPartKey: 'scalerCounter',
    },
    {
      stepNumber: 7,
      title: 'Plot ln(R_net) vs x and Determine μ',
      instruction:
        'Inspect the straight-line semi-log plot of ln(R_net) versus absorber thickness x (cm) and obtain the linear attenuation coefficient μ = −slope.',
      highlightPartKey: 'absorberStack',
    },
    {
      stepNumber: 8,
      title: 'Compute Half-Value Thickness x₁/₂ and Power Down',
      instruction:
        'Calculate half-value thickness x₁/₂ = ln(2) / μ ≈ 0.693 / μ, switch EHT OFF, and optionally repeat with Copper or Aluminum to compare attenuation power.',
      highlightPartKey: 'hvSupply',
    },
  ],
};

export default GABS_LEARNING_GUIDE;
