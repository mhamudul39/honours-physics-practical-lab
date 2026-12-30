import type { ExperimentLearningGuide } from '../guideShared';

const magnetoresistanceGuide: ExperimentLearningGuide = {
  instruments: [
    {
      id: 'mr-electromagnet',
      partKey: 'electromagnet',
      banglaName: 'Electromagnet, Polarity Reverser & Gaussmeter',
      englishName: 'Electromagnet, Polarity Reverser & Gaussmeter',
      whatItDoes:
        'Generates a uniform transverse magnetic field B (0 to ±0.60 T) across the pole gap, with an ammeter reading magnet current I_m and a calibrated gaussmeter displaying signed field B.',
      howToUse:
        'Start at I_m = 0.00 A (B = 0.00 T), ramp forward (+B) in steady steps up to 0.60 T, then switch polarity to Reversed (−B) to repeat matching negative fields.',
      commonMistakes:
        'Forgetting to record the B = 0.00 T zero-field baseline, or switching the magnet supply OFF abruptly from high current.',
      beforeStarting:
        'Confirm the electromagnet power supply starts OFF and the pole-gap polarity switch is set to Forward (+B).',
    },
    {
      id: 'mr-probe',
      partKey: 'probeSample',
      banglaName: 'Magnetoresistance Probe (Bismuth / n-InSb / n-Ge)',
      englishName: 'Magnetoresistance Probe (Bismuth / n-InSb / n-Ge)',
      whatItDoes:
        'Holds the high-mobility semimetal or semiconductor element strictly perpendicular to the magnetic field so the Lorentz force deflects charge carriers and lengthens their drift paths.',
      howToUse:
        'Centre the probe between the flat magnet poles and keep its orientation fixed while sweeping B.',
      commonMistakes:
        'Tilting the probe so B is no longer perpendicular to the current, which reduces the effective transverse component B sin θ.',
      beforeStarting:
        'Check which probe is mounted (Bismuth, n-InSb, or n-Ge) and note its stated low-field coefficient a.',
    },
    {
      id: 'mr-meters',
      partKey: 'probeMeters',
      banglaName: 'Constant-Current Probe Source & Digital Millivoltmeter',
      englishName: 'Constant-Current Probe Source & Digital Millivoltmeter',
      whatItDoes:
        'Maintains a steady, low-mA DC current I (5–20 mA) through the probe while measuring the resulting voltage V (mV) to three decimal places so R(B) = V/I can be resolved accurately.',
      howToUse:
        'Set a constant sample current (e.g., 10 mA) and keep it unchanged while recording V at each magnetic field B.',
      commonMistakes:
        'Changing sample current mid-run without clearing old readings, or using excessive current that self-heats the probe.',
      beforeStarting:
        'Confirm the probe supply starts OFF and verify zero offset on the millivoltmeter.',
    },
  ],
  steps: [
    {
      stepNumber: 1,
      title: 'Centre the probe in the pole gap and verify Power OFF',
      instruction:
        'Mount the bismuth or semiconductor probe midway between the electromagnet pole faces perpendicular to the field lines. Confirm both the electromagnet supply and probe current source start Power OFF.',
      highlightPartKey: 'probeSample',
    },
    {
      stepNumber: 2,
      title: 'Switch Power ON and record the zero-field resistance R(0)',
      instruction:
        'Set constant probe current I (e.g., 10 mA), switch Power ON, confirm magnet current I_m = 0.00 A (B = 0.00 T), and record the zero-field voltage V(0) to obtain R(0) = V(0) / I.',
      highlightPartKey: 'probeMeters',
    },
    {
      stepNumber: 3,
      title: 'Sweep forward magnetic field (+B) across at least 6 points',
      instruction:
        'In Forward (+B) polarity, increase magnet current in steady steps from 0.00 T up to 0.60 T (at least 6 field values), recording both gaussmeter field B and probe voltage V after each step settles.',
      highlightPartKey: 'electromagnet',
    },
    {
      stepNumber: 4,
      title: 'Reverse field polarity (−B) to check even symmetry',
      instruction:
        'Return magnet current to zero, flip the reversing switch to Reversed (−B), and repeat measurements at matching negative field magnitudes to verify that MR(−B) equals MR(+B).',
      highlightPartKey: 'electromagnet',
    },
    {
      stepNumber: 5,
      title: 'Compute R(B), MR(%), and B² and inspect both graphs',
      instruction:
        'Calculate R(B) = V/I and MR(%) = 100 · [R(B) − R(0)] / R(0) for every reading. Examine the parabolic symmetry of MR(%) vs B and verify that MR(%) vs B² forms a straight line through the origin.',
      highlightPartKey: 'probeMeters',
    },
    {
      stepNumber: 6,
      title: 'Determine constant a, verify percentage error, and power down',
      instruction:
        'Find the sample constant a (in T⁻²) from the through-origin slope of MR versus B², compare against the stated probe value to compute percentage error, ramp magnet current back to 0 A, and switch Power OFF.',
      highlightPartKey: 'electromagnet',
    },
  ],
};

export default magnetoresistanceGuide;
