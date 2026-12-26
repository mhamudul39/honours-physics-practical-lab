import type { ExperimentLearningGuide } from '../guideShared';

const guide: ExperimentLearningGuide = {
  instruments: [
    {
      id: 'ymb-beam',
      partKey: 'beam',
      banglaName: 'Rectangular Beam',
      englishName: 'Rectangular Beam',
      whatItDoes:
        'Uniform rectangular bar (steel, brass, or wood) whose Young’s modulus Y is determined from its downward bending under a central load.',
      howToUse:
        'Rest the beam flat and symmetrically across both knife edges so equal overhang extends beyond each support.',
      commonMistakes:
        'Using a warped bar or confusing breadth b (horizontal width) with thickness d (vertical depth).',
      beforeStarting:
        'Check that the beam is straight, clean, and uniform in cross-section along its length.',
    },
    {
      id: 'ymb-knife-edges',
      partKey: 'knifeEdges',
      banglaName: 'Knife-Edge Supports (L)',
      englishName: 'Knife-Edge Supports (L)',
      whatItDoes:
        'Two sharp, rigid triangular supports placed distance L apart that define the simply supported bending span of the beam.',
      howToUse:
        'Set both supports parallel on a solid bench and measure the exact distance L between their top edges with a metre scale.',
      commonMistakes:
        'Placing the knife edges unevenly or letting them shift slightly while loading weights.',
      beforeStarting:
        'Ensure both supports are at the exact same height and rest solidly without wobbling.',
    },
    {
      id: 'ymb-hanger',
      partKey: 'hanger',
      banglaName: 'Central Hanger Stirrup',
      englishName: 'Central Hanger Stirrup',
      whatItDoes:
        'Narrow knife-edge loop hooked around the exact midpoint (L/2) of the beam to apply a concentrated vertical load.',
      howToUse:
        'Mark the midpoint of the span with a pencil and seat the hanger loop squarely on that mark.',
      commonMistakes:
        'Hanging the stirrup off-centre, which reduces the measured depression and makes the formula inaccurate.',
      beforeStarting:
        'Confirm the empty hanger hangs vertically and freely without rubbing the bench.',
    },
    {
      id: 'ymb-weights',
      partKey: 'weights',
      banglaName: 'Slotted Weights (M)',
      englishName: 'Slotted Weights (M)',
      whatItDoes:
        'Calibrated brass/iron masses placed on the hanger to apply known central forces W = M·g in equal steps.',
      howToUse:
        'Add masses gently one step at a time during loading, then remove them in reverse order during unloading.',
      commonMistakes:
        'Dropping weights onto the pan or loading past the elastic limit, which permanently bends the beam.',
      beforeStarting:
        'Verify the stamped mass of every slotted weight before placing it on the hanger.',
    },
    {
      id: 'ymb-instrument',
      partKey: 'measuringInstrument',
      banglaName: 'Travelling Microscope / Spherometer',
      englishName: 'Travelling Microscope / Spherometer',
      whatItDoes:
        'Precision vertical measuring instrument (least count 0.01 mm) that measures the tiny central depression δ of the beam.',
      howToUse:
        'Align the microscope horizontal cross-wire on the midpoint pin (or bring the spherometer screw just into contact) and read main + vernier/circular scale.',
      commonMistakes:
        'Reversing the micrometer screw back and forth (backlash error) or misreading the vernier division.',
      beforeStarting:
        'Check the least count, focus the eyepiece clearly, and note the zero-load reference reading.',
    },
    {
      id: 'ymb-calipers',
      partKey: 'calipersScale',
      banglaName: 'Screw Gauge, Calipers & Scale',
      englishName: 'Screw Gauge, Calipers & Scale',
      whatItDoes:
        'Measures the beam span L (metre scale), breadth b (slide calipers), and vertical thickness d (screw gauge) needed for I = b·d³/12.',
      howToUse:
        'Take at least 5 measurements of b and d along the beam, apply zero-error correction, and average them.',
      commonMistakes:
        'Skipping zero-error correction on the screw gauge; because d is cubed, small errors in d cause large errors in Y.',
      beforeStarting:
        'Check zero errors on both the slide calipers and screw gauge before measuring the beam.',
    },
  ],
  steps: [
    {
      stepNumber: 1,
      title: 'Measure beam breadth b and thickness d',
      instruction:
        'Use slide calipers at five spots along the bar to find mean breadth b, and a screw gauge at five spots to find mean vertical thickness d. Apply zero-error correction and compute I = b·d³ / 12.',
      highlightPartKey: 'calipersScale',
    },
    {
      stepNumber: 2,
      title: 'Set the two knife edges at span L',
      instruction:
        'Place the two heavy knife-edge supports parallel on a rigid horizontal table at a known span L (such as 80 cm) measured carefully with a metre scale.',
      highlightPartKey: 'knifeEdges',
    },
    {
      stepNumber: 3,
      title: 'Rest the beam symmetrically and mark the midpoint',
      instruction:
        'Lay the rectangular beam squarely on the knife edges with equal overhang on both ends. Locate and mark the exact midpoint (L/2) between the two supports.',
      highlightPartKey: 'beam',
    },
    {
      stepNumber: 4,
      title: 'Attach the central hanger and reference pin',
      instruction:
        'Hook the narrow hanger stirrup at the exact midpoint mark and fix a fine vertical pin directly above it so the vertical displacement can be tracked cleanly.',
      highlightPartKey: 'hanger',
    },
    {
      stepNumber: 5,
      title: 'Record the zero-load reference reading',
      instruction:
        'Focus the travelling microscope horizontal cross-wire on the pin tip (or bring the spherometer central leg into light contact) with only the empty hanger on the beam. Record this zero-load reading.',
      highlightPartKey: 'measuringInstrument',
    },
    {
      stepNumber: 6,
      title: 'Load the beam in equal steps and measure depression δ',
      instruction:
        'Place slotted masses gently in equal steps (for example, 0.5 kg steps for steel or 0.25 kg for wood). After vibrations stop, refocus the instrument and subtract the zero-load reading to get depression δ.',
      simulationNote: 'Increase the hanging load in steps and record each loading reading in the table.',
      highlightPartKey: 'weights',
    },
    {
      stepNumber: 7,
      title: 'Stay within the elastic limit and take unloading readings',
      instruction:
        'Stop loading well before the beam approaches its elastic limit. Then remove the masses step by step, recording unloading depressions at the same loads to average out hysteresis and backlash.',
      simulationNote: 'Switch to Unloading and record matching depressions as you remove weights.',
      highlightPartKey: 'weights',
    },
    {
      stepNumber: 8,
      title: 'Plot depression δ versus load W and find the slope',
      instruction:
        'Plot central load W = M·g (N) on the horizontal axis and mean depression δ (mm) on the vertical axis. Draw the best-fit straight line through your points and calculate its slope m = dδ/dW.',
      simulationNote: 'Inspect your auto-scaled δ vs W graph and best-fit slope below.',
      highlightPartKey: 'measuringInstrument',
    },
    {
      stepNumber: 9,
      title: "Compute Young's modulus Y and percentage error",
      instruction:
        'Convert the slope m to m/N and compute Y = L³ / (48·I·m). Compare your result against the standard value for the beam material to find the percentage error and review precautions.',
      simulationNote: 'Check the Calculation, Result, and Precautions sections below.',
      highlightPartKey: 'beam',
    },
  ],
};

export default guide;
