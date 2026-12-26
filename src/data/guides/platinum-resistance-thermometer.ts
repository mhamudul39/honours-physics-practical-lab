import type { ExperimentLearningGuide } from '../guideShared';

const guide: ExperimentLearningGuide = {
  instruments: [
    {
      id: 'prt-platinum-coil',
      partKey: 'platinumTube',
      banglaName: 'Platinum Resistance Thermometer Tube',
      englishName: 'Platinum Resistance Thermometer Tube',
      whatItDoes:
        'Contains a fine pure platinum wire wound non-inductively on a mica cross inside a protective glass or porcelain tube. Its resistance rises linearly with temperature.',
      howToUse:
        'Immerse the lower end deep enough into the bath so the entire platinum coil is surrounded evenly, and wait until the resistance stops drifting.',
      commonMistakes:
        'Taking a balance reading before the coil reaches thermal equilibrium with the bath, or bumping the fragile stem.',
      beforeStarting:
        'Verify all four terminals (two platinum leads P, P and two compensating leads C, C) are clean and clearly labelled.',
    },
    {
      id: 'prt-bath',
      partKey: 'tempBath',
      banglaName: 'Constant-Temperature Bath (Ice / Steam / Unknown)',
      englishName: 'Constant-Temperature Bath (Ice / Steam / Unknown)',
      whatItDoes:
        'Holds the thermometer at fixed reference temperatures — crushed ice (0°C), steady steam (100°C), intermediate calibration baths, or an unknown bath.',
      howToUse:
        'Stir water baths gently for uniform temperature, pack moist pure crushed ice snugly around the stem for 0°C, and keep steady steam flow for 100°C.',
      commonMistakes:
        'Using dirty ice or letting the thermometer bulb touch the hot bottom wall of a heated vessel.',
      beforeStarting:
        'Prepare clean crushed ice, check the steam hypsometer vent, and ensure the thermometer sits vertically at the centre of the bath.',
    },
    {
      id: 'prt-ratio-supply',
      partKey: 'ratioArms',
      banglaName: 'Equal Ratio Arms (P = Q) & Low-Current Supply',
      englishName: 'Equal Ratio Arms (P = Q) & Low-Current Supply',
      whatItDoes:
        'Two matched standard coils (P = Q = 10 Ω) and a low-current DC cell (~5 mA) with tapping key that power the bridge without self-heating the platinum wire.',
      howToUse:
        'Close the tapping key only briefly while checking galvanometer deflection so current stays minimal and coil self-heating is avoided.',
      commonMistakes:
        'Using a high voltage supply or keeping the key closed continuously, which warms the platinum coil by Joule heating (I²R).',
      beforeStarting:
        'Verify the series current-limiting resistor is connected so bridge current remains small (~5 mA).',
    },
    {
      id: 'prt-resistance-box',
      partKey: 'resistanceBox',
      banglaName: 'Resistance Box (R_box) & Dummy Leads',
      englishName: 'Resistance Box (R_box) & Dummy Leads',
      whatItDoes:
        'Provides known standard resistance R_box in series with the thermometer’s compensating dummy leads, cancelling copper lead resistance automatically.',
      howToUse:
        'Select an integer resistance value R_box close to the platinum coil resistance so the null balance point falls near the middle of the slide wire.',
      commonMistakes:
        'Forgetting to include the compensating dummy leads in series with R_box, or leaving plugs loose in the resistance box.',
      beforeStarting:
        'Firmly twist all unused brass plugs tight and check that the compensating terminals (C, C) are wired in series with R_box.',
    },
    {
      id: 'prt-slide-wire',
      partKey: 'slideWire',
      banglaName: 'Callendar–Griffiths Slide Wire & Jockey (l)',
      englishName: 'Callendar–Griffiths Slide Wire & Jockey (l)',
      whatItDoes:
        'Uniform 100 cm calibrated resistance wire (ρ = 0.02 Ω/cm) with a sliding jockey J that balances fractional resistance changes via Rₜ = R_box + 2ρ(l − 50).',
      howToUse:
        'Tap the jockey lightly along the wire near the centre until the galvanometer shows zero deflection, then read position l cleanly at eye level.',
      commonMistakes:
        'Scraping the jockey hard across the wire, which wears flat spots and ruins wire uniformity.',
      beforeStarting:
        'Confirm the 50 cm midpoint mark is clearly visible and the wire is clean and taut.',
    },
    {
      id: 'prt-galvanometer',
      partKey: 'galvanometer',
      banglaName: 'Centre-Zero Galvanometer (G)',
      englishName: 'Centre-Zero Galvanometer (G)',
      whatItDoes:
        'Detects tiny bridge imbalance currents between the P–Q junction and the sliding jockey, showing deflection left or right until exact null (0.0 div) is reached.',
      howToUse:
        'Watch the needle swing left or right as you test jockey positions; the true balance point lies exactly where the needle stays motionless at zero.',
      commonMistakes:
        'Recording a reading while the needle still deflects slightly off zero instead of fine-tuning to exact null.',
      beforeStarting:
        'Check that the mechanical zero of the galvanometer rests cleanly at 0 when no key is pressed.',
    },
  ],
  steps: [
    {
      stepNumber: 1,
      title: 'Wire the Callendar–Griffiths bridge with dummy leads',
      instruction:
        'Connect the platinum coil leads (P, P) in the right bridge arm and the compensating dummy leads (C, C) in series with the resistance box R_box in the left arm, with equal ratio coils P = Q.',
      highlightPartKey: 'resistanceBox',
    },
    {
      stepNumber: 2,
      title: 'Set a very small bridge current to avoid self-heating',
      instruction:
        'Connect the low-voltage DC cell through a current-limiting resistor (~5 mA) and tapping key. Never pass large currents through the platinum wire, as Joule heating (I²R) raises its temperature.',
      highlightPartKey: 'ratioArms',
    },
    {
      stepNumber: 3,
      title: 'Immerse the thermometer in the Ice Point bath (0°C)',
      instruction:
        'Pack clean, moist crushed ice around the lower end of the platinum thermometer tube and wait until the coil reaches thermal equilibrium at 0°C.',
      simulationNote: 'Choose Ice Point (0°C) below to measure R₀.',
      highlightPartKey: 'tempBath',
    },
    {
      stepNumber: 4,
      title: 'Balance the bridge at 0°C to measure R₀',
      instruction:
        'Set R_box close to the coil resistance (e.g., 10 Ω) and tap the jockey along the 100 cm wire until the centre-zero galvanometer shows exact zero deflection. Record l and R₀ = R_box + 2ρ(l − 50).',
      simulationNote: 'Adjust Resistance Box R and slide the jockey until the galvanometer reads zero, then record the reading.',
      highlightPartKey: 'galvanometer',
    },
    {
      stepNumber: 5,
      title: 'Measure resistance at intermediate known baths',
      instruction:
        'Transfer the thermometer to constant-temperature water baths (such as 25°C, 50°C, or 75°C), allow thermal equilibrium, re-balance the bridge to null, and record each resistance.',
      simulationNote: 'Measure additional known bath temperatures to strengthen your R vs t straight line.',
      highlightPartKey: 'platinumTube',
    },
    {
      stepNumber: 6,
      title: 'Measure steam-point resistance R₁₀₀ at 100°C',
      instruction:
        'Suspend the platinum tube inside a steady steam hypsometer at 100°C (above boiling water). Increase R_box so null stays near the wire centre, balance the galvanometer to zero, and record R₁₀₀.',
      simulationNote: 'Select Steam Point (100°C), balance the bridge, and add R₁₀₀ to the table.',
      highlightPartKey: 'slideWire',
    },
    {
      stepNumber: 7,
      title: 'Measure resistance Rₜ in the Unknown Bath',
      instruction:
        'Place the thermometer into the unknown-temperature bath, wait for steady equilibrium, balance the Callendar–Griffiths bridge carefully to null, and record the measured resistance Rₜ.',
      simulationNote: 'Select Unknown Bath (?°C), find the exact null point, and add Rₜ to the table.',
      highlightPartKey: 'tempBath',
    },
    {
      stepNumber: 8,
      title: 'Plot R versus t and determine the slope and α',
      instruction:
        'Plot measured resistance R (Ω) on the vertical axis against known temperature t (°C) on the horizontal axis. Draw the best-fit straight line, measure its slope m = dR/dt, and compute α = slope / R₀.',
      simulationNote: 'Inspect your auto-scaled R vs t straight-line graph and slope below.',
      highlightPartKey: 'slideWire',
    },
    {
      stepNumber: 9,
      title: 'Compute unknown temperature t and percentage error',
      instruction:
        'Calculate the unknown bath temperature using t = 100 · (Rₜ − R₀) / (R₁₀₀ − R₀). Compare your measured α against the standard value of pure platinum (0.00385 °C⁻¹) to find percentage error.',
      simulationNote: 'Review the Calculation, Result, and Precautions sections below.',
      highlightPartKey: 'galvanometer',
    },
  ],
};

export default guide;
