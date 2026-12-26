import type { ExperimentLearningGuide } from '../guideShared';

const guide: ExperimentLearningGuide = {
  instruments: [
    {
      id: 'sr-screw-gauge',
      partKey: 'screwGauge',
      banglaName: 'Micrometer Screw Gauge (LC = 0.01 mm)',
      englishName: 'Micrometer Screw Gauge (LC = 0.01 mm)',
      whatItDoes:
        'Measures the tiny diameter d of the test wire to 0.01 mm precision (pitch 0.5 mm, 50 circular divisions) so cross-sectional area A = πd²/4 can be calculated accurately.',
      howToUse:
        'Check for zero error first, gently grip the test wire using only the ratchet knob until it clicks, read the pitch scale (PSR) and circular scale (CSR), and repeat at three perpendicular positions along the wire.',
      commonMistakes:
        'Tightening the main thimble directly (which flattens soft copper wire) or forgetting to divide d by 2 or convert mm to meters when computing A = πd²/4.',
      beforeStarting:
        'Wipe the anvil and spindle faces clean, close them gently with the ratchet, and note any zero error.',
    },
    {
      id: 'sr-test-wire',
      partKey: 'testWire',
      banglaName: 'Test Resistance Wire (Copper / Constantan / Nichrome)',
      englishName: 'Test Resistance Wire (Copper / Constantan / Nichrome)',
      whatItDoes:
        'Uniform metallic wire of measured length L clamped across the left gap of the meter bridge whose electrical resistance R increases linearly with L.',
      howToUse:
        'Measure the exact active length L between the two binding screws with a metre scale, keep the wire free of kinks, and tighten both ends firmly into the left gap terminals.',
      commonMistakes:
        'Measuring total wire length instead of the effective length clamped between the binding posts, or letting bare loops touch each other and short-circuit.',
      beforeStarting:
        'Sandpaper the wire ends lightly so oxide layers do not add extra contact resistance at the brass clamps.',
    },
    {
      id: 'sr-resistance-box',
      partKey: 'resistanceBox',
      banglaName: 'Known Resistance Box (S)',
      englishName: 'Known Resistance Box (S)',
      whatItDoes:
        'Provides a known standard resistance S in the right gap of the meter bridge so unknown wire resistance follows R = S · ℓ / (100 − ℓ).',
      howToUse:
        'Remove calibrated brass plugs to select a known resistance S close to the wire resistance so the null balance length ℓ falls near the middle of the 100 cm wire (30–70 cm).',
      commonMistakes:
        'Leaving unused brass plugs loose in their tapered sockets, which inserts unwanted hidden resistance into S.',
      beforeStarting:
        'Twist every remaining brass plug firmly clockwise into its seat before closing the battery key.',
    },
    {
      id: 'sr-bridge-wire',
      partKey: 'bridgeWire',
      banglaName: '100 cm Meter Bridge Wire & Jockey (ℓ)',
      englishName: '100 cm Meter Bridge Wire & Jockey (ℓ)',
      whatItDoes:
        'Uniform 100 cm constantan or manganin slide wire mounted beside a metre scale; tapping the jockey divides it into balanced ratio lengths ℓ and (100 − ℓ).',
      howToUse:
        'Touch the jockey lightly at right angles to the bridge wire and step along it until the galvanometer reads zero, then read ℓ straight on at eye level.',
      commonMistakes:
        'Dragging the jockey across the wire while pressed down, which scratches flat spots and destroys uniform resistance per unit length.',
      beforeStarting:
        'Confirm the 0 cm end faces the left (test wire) gap and the 100 cm end faces the right (resistance box) gap.',
    },
    {
      id: 'sr-galvanometer',
      partKey: 'galvanometer',
      banglaName: 'Centre-Zero Galvanometer (G)',
      englishName: 'Centre-Zero Galvanometer (G)',
      whatItDoes:
        'Detects any current flowing between the central bridge junction and the jockey, showing zero deflection (0.0 div) only at exact Wheatstone balance.',
      howToUse:
        'Tap the jockey near 10 cm and 90 cm first to confirm opposite-side deflections, then narrow down smoothly until the pointer stands motionless at zero.',
      commonMistakes:
        'Recording a balance position while the pointer is still slightly off zero, or failing to check opposite deflections near the two ends.',
      beforeStarting:
        'Verify the pointer sits exactly at the center 0 mark when the battery key is open.',
    },
    {
      id: 'sr-battery-key',
      partKey: 'batteryKey',
      banglaName: 'DC Cell & One-Way Plug Key (K)',
      englishName: 'DC Cell & One-Way Plug Key (K)',
      whatItDoes:
        'Supplies a steady low DC voltage across the 0 cm and 100 cm ends of the meter bridge through a plug key that keeps current off between readings.',
      howToUse:
        'Close the plug key only while finding the null point and open it immediately afterward so neither the test wire nor the bridge wire heats up.',
      commonMistakes:
        'Leaving the key closed for long periods, which warms the wire and increases its resistance slightly.',
      beforeStarting:
        'Check battery voltage and tighten the connecting leads to the thick copper end strips.',
    },
  ],
  steps: [
    {
      stepNumber: 1,
      title: 'Measure wire diameter d with the micrometer screw gauge',
      instruction:
        'Check the screw gauge least count (0.01 mm) and zero error. Using the ratchet knob gently, measure the diameter of the chosen wire (Copper, Constantan, or Nichrome) at three different spots in perpendicular directions, average them to get d, and compute cross-sectional area A = πd²/4.',
      highlightPartKey: 'screwGauge',
    },
    {
      stepNumber: 2,
      title: 'Measure and clamp an initial wire length L in the left gap',
      instruction:
        'Straighten the test wire without stretching it, measure a clean effective length L (such as 40 cm) with a metre scale, and clamp its clean ends tightly across the left gap terminals of the meter bridge.',
      highlightPartKey: 'testWire',
    },
    {
      stepNumber: 3,
      title: 'Connect the resistance box, cell, key, and galvanometer',
      instruction:
        'Connect the known resistance box S across the right gap, wire the DC cell and open plug key across the 0 cm and 100 cm ends, and connect the centre-zero galvanometer between the central terminal and the jockey.',
      highlightPartKey: 'resistanceBox',
    },
    {
      stepNumber: 4,
      title: 'Select known resistance S and close the plug key',
      instruction:
        'Pick a known resistance S close to the expected resistance of your wire (for example 0.5 Ω for Copper, 2 Ω for Constantan, or 5 Ω for Nichrome) so the null point stays near the central region (20–80 cm), then insert the plug key.',
      highlightPartKey: 'batteryKey',
    },
    {
      stepNumber: 5,
      title: 'Locate the exact null balance point ℓ on the bridge wire',
      instruction:
        'Touch the jockey lightly near the 0 cm and 100 cm ends to verify opposite galvanometer deflections, then move it gently step by step until the galvanometer needle settles at exact zero (0.0 div). Record balance length ℓ (cm).',
      highlightPartKey: 'galvanometer',
    },
    {
      stepNumber: 6,
      title: 'Calculate wire resistance R for this length',
      instruction:
        'Open the plug key briefly to avoid wire heating and calculate the wire resistance using R = S · ℓ / (100 − ℓ).',
      highlightPartKey: 'bridgeWire',
    },
    {
      stepNumber: 7,
      title: 'Repeat for at least three distinct wire lengths L',
      instruction:
        'Keep the same wire material and diameter d, change the clamped active length L (for example 40 cm, 60 cm, 80 cm, 100 cm, and 120 cm), re-balance the meter bridge to exact null at each length, and record each pair (L, R).',
      highlightPartKey: 'testWire',
    },
    {
      stepNumber: 8,
      title: 'Plot R vs L, use the slope to find ρ, and compute % error',
      instruction:
        'Plot measured resistance R (Ω) on the vertical axis against wire length L (m) on the horizontal axis, draw the straight line through the origin, find its slope m = ΔR / ΔL, compute specific resistance ρ = m · A, and compare against the standard resistivity.',
      highlightPartKey: 'bridgeWire',
    },
  ],
};

export default guide;
