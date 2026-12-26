import type { ExperimentLearningGuide } from '../guideShared';

const guide: ExperimentLearningGuide = {
  instruments: [
    {
      id: 'sl-ref-wire',
      partKey: 'referenceWire',
      banglaName: 'Reference Wire',
      englishName: 'Reference Wire',
      whatItDoes:
        'Carries a constant dead load to cancel out thermal expansion and any slight yielding of the ceiling support.',
      howToUse:
        'Do not add extra slotted weights to this wire; keep it taut and undisturbed as a reference.',
      commonMistakes:
        'Accidentally placing experimental weights on the reference wire hanger.',
      beforeStarting:
        'Check that both wires hang from the same rigid support and have no kinks.',
    },
    {
      id: 'sl-test-wire',
      partKey: 'testWire',
      banglaName: 'Test Wire',
      englishName: 'Test Wire',
      whatItDoes:
        'The wire whose Young’s modulus (Y) is determined. It stretches slightly as load M is added.',
      howToUse:
        'Wait for the wire to stop oscillating after adding a weight, then measure its extension e with the micrometer screw.',
      commonMistakes:
        'Loading beyond the elastic limit and causing permanent stretching.',
      beforeStarting:
        'Record the wire length (L) and mean radius (r) accurately before loading.',
    },
    {
      id: 'sl-frame',
      partKey: 'frame',
      banglaName: 'Frames & Spirit Level',
      englishName: 'Frames & Spirit Level',
      whatItDoes:
        'Connects the two hanging frames via a sensitive spirit level so even tiny extensions tilt the bubble.',
      howToUse:
        'After adding a load, turn the micrometer screw until the spirit level bubble returns exactly to centre.',
      commonMistakes:
        'Recording the screw reading before the bubble is truly centred.',
      beforeStarting:
        'Ensure the two frames do not touch or rub each other and the bubble is clearly visible.',
    },
    {
      id: 'sl-weight',
      partKey: 'weight',
      banglaName: 'Slotted Weights',
      englishName: 'Slotted Weights',
      whatItDoes:
        'Applies known stretching force (M·g) to the test wire in 0.5 kg steps.',
      howToUse:
        'Place each weight gently on the hanger without jerking and wait for steady equilibrium.',
      commonMistakes:
        'Dropping weights abruptly or bumping the hanger during readings.',
      beforeStarting:
        'Verify each slotted weight mass (0.5 kg) and ensure the hanger hangs freely.',
    },
    {
      id: 'sl-screw',
      partKey: 'screwGauge',
      banglaName: 'Micrometer Screw Gauge',
      englishName: 'Micrometer Screw Gauge',
      whatItDoes:
        'Measures the tiny wire extension (e) down to fractions of a millimetre.',
      howToUse:
        'Always turn the screw in the same direction to avoid backlash error and read both pitch and circular scales.',
      commonMistakes:
        'Reversing the screw back and forth or forcing it tightly.',
      beforeStarting:
        'Note the initial zero reading of the micrometer with only the dead load attached.',
    },
  ],
  steps: [
    {
      stepNumber: 1,
      title: 'Suspend both wires and inspect',
      instruction:
        'Hang the reference wire and test wire side by side from the same rigid ceiling beam. Confirm both are of the same material, kink-free, and clear of each other.',
      highlightPartKey: 'referenceWire',
    },
    {
      stepNumber: 2,
      title: 'Measure wire length L and radius r',
      instruction:
        'Measure the effective length L of the test wire with a metre scale. Use a screw gauge at three spots in two perpendicular directions to find mean diameter d and radius r = d/2.',
      highlightPartKey: 'testWire',
    },
    {
      stepNumber: 3,
      title: 'Hang the 1.0 kg dead load',
      instruction:
        'Attach a 1.0 kg dead load to both hangers to keep the wires straight and taut. Remember that M in the formula is the additional load added above this dead load.',
      highlightPartKey: 'frame',
    },
    {
      stepNumber: 4,
      title: 'Centre the spirit level for initial reading',
      instruction:
        'With only the dead load hanging, adjust the micrometer screw until the spirit level bubble is centred. Record this initial reading (l₀).',
      highlightPartKey: 'screwGauge',
    },
    {
      stepNumber: 5,
      title: 'Add load M in steps (Loading)',
      instruction:
        'Gently add 0.5 kg steps to the test wire hanger. Wait briefly for creep to settle, re-centre the bubble by turning the screw in one direction, and record extension e.',
      simulationNote: 'In Loading mode below, increase load M and record each reading.',
      highlightPartKey: 'weight',
    },
    {
      stepNumber: 6,
      title: 'Remove load (Unloading) and find mean e',
      instruction:
        'Load up to 4.0–4.5 kg (staying below the elastic limit ≈ 5.0 kg). Then remove weights step by step, taking Unloading readings at the same loads, and compute the mean extension e.',
      simulationNote: 'Switch to Unloading mode and take matching readings, then check η and σ.',
      highlightPartKey: 'weight',
    },
    {
      stepNumber: 7,
      title: 'Plot the M versus e graph',
      instruction:
        'Plot load M (kg) on the x-axis and extension e (mm or m) on the y-axis. Draw the best-fit straight line through the origin and find its slope (e/M).',
      simulationNote: 'Inspect the straight-line fit on the graph below.',
      highlightPartKey: 'screwGauge',
    },
    {
      stepNumber: 8,
      title: 'Calculate Young’s Modulus Y',
      instruction:
        'Use Y = (M·g·L) / (π·r²·e) with all values converted to SI units (M in kg; L, r, e in metres) to obtain Y in N/m² (Pa).',
      simulationNote: 'Check the automatic step-by-step calculation below.',
      highlightPartKey: 'testWire',
    },
    {
      stepNumber: 9,
      title: 'Check error and precautions',
      instruction:
        'Compare mean Y with the standard value (2.0 × 10¹¹ Pa for steel) to find percentage error. Stay within the elastic limit, turn the screw one way only, and avoid swinging hangers.',
      simulationNote: 'Review the Result and Precautions sections below.',
      highlightPartKey: 'frame',
    },
  ],
};

export default guide;
