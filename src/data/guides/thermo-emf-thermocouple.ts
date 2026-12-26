import type { ExperimentLearningGuide } from '../guideShared';

const guide: ExperimentLearningGuide = {
  instruments: [
    {
      id: 'te-copper-constantan',
      partKey: 'copperConstantan',
      banglaName: 'Copper–Constantan Thermocouple Wires',
      englishName: 'Copper–Constantan Thermocouple Wires',
      whatItDoes:
        'Two dissimilar metal wires (pure Copper and Constantan alloy) joined at a hot junction and a cold junction to generate a temperature-dependent Seebeck emf E = a·t + b·t².',
      howToUse:
        'Keep the two insulated wires cleanly separated except at the twisted/soldered hot and cold junctions, and connect the free Copper ends to the measuring terminals.',
      commonMistakes:
        'Letting bare Copper and Constantan strands touch partway along their length, which creates a false extra junction.',
      beforeStarting:
        'Inspect both junctions for clean, tight electrical contact and verify the glass insulating sleeves are intact.',
    },
    {
      id: 'te-cold-ice-bath',
      partKey: 'coldIceBath',
      banglaName: 'Cold Junction Ice Bath (0°C)',
      englishName: 'Cold Junction Ice Bath (0°C)',
      whatItDoes:
        'Holds the reference cold junction firmly at 0.0°C using pure melting crushed ice and distilled water so thermo-emf is measured against a fixed zero point.',
      howToUse:
        'Pack finely crushed ice snugly around the glass test tube holding the cold junction and replenish ice as it melts.',
      commonMistakes:
        'Leaving the cold junction exposed to room air (~25°C) or letting the ice melt away, which lowers every E reading by ~1 mV.',
      beforeStarting:
        'Prepare fresh crushed ice from clean water and check that the cold junction rests deep inside the slush at 0°C.',
    },
    {
      id: 'te-hot-bath',
      partKey: 'hotBath',
      banglaName: 'Heated Oil / Sand Bath (0–300°C)',
      englishName: 'Heated Oil / Sand Bath (0–300°C)',
      whatItDoes:
        'Provides uniform, controllable heating for the hot junction from room temperature up to 300°C without open-flame fluctuations.',
      howToUse:
        'Heat gradually with the electric mantle or burner and stir gently so the hot junction and thermometer reach uniform temperature at each step.',
      commonMistakes:
        'Heating too fast so the thermometer lags behind the metal junction, or resting the junction directly on the hot vessel floor.',
      beforeStarting:
        'Ensure the bath sits safely on a heatproof stand and never exceed the safe temperature rating of the oil or sand bath.',
    },
    {
      id: 'te-hot-thermometer',
      partKey: 'hotThermometer',
      banglaName: 'High-Range Thermometer (0–360°C)',
      englishName: 'High-Range Thermometer (0–360°C)',
      whatItDoes:
        'Measures the hot junction temperature t (°C) accurately across the full 0–300°C experimental range.',
      howToUse:
        'Suspend the thermometer bulb right beside the hot junction at the same immersion depth and read the mercury column at eye level.',
      commonMistakes:
        'Using a standard 0–110°C thermometer above 100°C, which can burst the glass stem, or reading from an angle (parallax error).',
      beforeStarting:
        'Confirm the thermometer range covers at least 300°C and that the mercury thread is unbroken.',
    },
    {
      id: 'te-measuring-meter',
      partKey: 'measuringMeter',
      banglaName: 'Millivoltmeter / Galvanometer',
      englishName: 'Millivoltmeter / Galvanometer',
      whatItDoes:
        'Either reads thermo-emf E directly in millivolts (high-impedance millivoltmeter) or detects exact zero current (centre-zero galvanometer) when balancing a potentiometer.',
      howToUse:
        'Check the zero reading with both junctions at 0°C, observe the live deflection cleanly, and match polarity (+ Copper lead to + terminal).',
      commonMistakes:
        'Reversing the Copper leads (giving negative deflection) or recording a potentiometer reading while the galvanometer is still off zero.',
      beforeStarting:
        'Verify mechanical zero on the meter dial and tighten the binding screws cleanly.',
    },
    {
      id: 'te-potentiometer-wire',
      partKey: 'potentiometerWire',
      banglaName: 'Slide-Wire Potentiometer (k = 0.16 mV/cm)',
      englishName: 'Slide-Wire Potentiometer (k = 0.16 mV/cm)',
      whatItDoes:
        'Calibrated 100 cm low-range resistance wire with uniform potential gradient k = 0.16 mV/cm (0–16 mV full scale) for zero-current null measurement of E = k·l.',
      howToUse:
        'Tap the sliding jockey lightly along the calibrated wire until the galvanometer shows zero deflection, then read balance length l (cm).',
      commonMistakes:
        'Dragging the jockey hard along the wire or forgetting to confirm the wire gradient k before taking readings.',
      beforeStarting:
        'Confirm the auxiliary driver cell and series resistance keep the potential gradient steady at 0.16 mV/cm.',
    },
  ],
  steps: [
    {
      stepNumber: 1,
      title: 'Inspect and connect the Copper–Constantan thermocouple',
      instruction:
        'Check that the Copper and Constantan wires are cleanly joined at both ends and insulated along their lengths. Connect the two free Copper leads to the millivoltmeter or potentiometer terminals.',
      highlightPartKey: 'copperConstantan',
    },
    {
      stepNumber: 2,
      title: 'Place the cold junction in melting crushed ice (0°C)',
      instruction:
        'Pack a beaker or Dewar flask with finely crushed clean ice and a little distilled water, and immerse the cold junction deeply so its temperature stays locked at 0°C.',
      highlightPartKey: 'coldIceBath',
    },
    {
      stepNumber: 3,
      title: 'Mount the hot junction and 0–360°C thermometer together',
      instruction:
        'Lower the hot junction and the bulb of the high-range thermometer side by side into the centre of the oil or sand bath without touching the vessel bottom.',
      highlightPartKey: 'hotThermometer',
    },
    {
      stepNumber: 4,
      title: 'Check the zero reference reading at 0°C',
      instruction:
        'Confirm that when both junctions are at 0°C, there is no temperature difference and the thermo-emf reads 0.00 mV with zero offset error.',
      highlightPartKey: 'measuringMeter',
    },
    {
      stepNumber: 5,
      title: 'Choose direct millivoltmeter or null potentiometer mode',
      instruction:
        'Use a high-impedance digital millivoltmeter for direct E (mV) readings, or switch to a calibrated low-range slide-wire potentiometer (k = 0.16 mV/cm) for zero-current null measurements.',
      simulationNote: 'Select Millivoltmeter or Potentiometer mode below before taking readings.',
      highlightPartKey: 'potentiometerWire',
    },
    {
      stepNumber: 6,
      title: 'Heat the hot junction in steady steps from 50°C to 300°C',
      instruction:
        'Warm the oil or sand bath gently to a target temperature (such as 50°C, 100°C, 150°C, 200°C, 250°C, and 300°C), stir smoothly, and let the thermometer stabilize before reading.',
      simulationNote: 'Set the hot junction temperature between 50°C and 300°C while keeping the cold junction in ice.',
      highlightPartKey: 'hotBath',
    },
    {
      stepNumber: 7,
      title: 'Measure thermo-emf E (and balance null if using potentiometer)',
      instruction:
        'Read E directly in millivolts on the millivoltmeter—or slide the potentiometer jockey until the centre-zero galvanometer reads zero deflection and compute E = k·l.',
      simulationNote: 'In Potentiometer mode, balance the galvanometer to null, then add the reading to the table.',
      highlightPartKey: 'measuringMeter',
    },
    {
      stepNumber: 8,
      title: 'Verify the cold junction ice bath and collect at least 4–6 points',
      instruction:
        'Check between readings that melting ice still surrounds the cold junction at 0°C, and gather readings across the 50°C–300°C range so the slight quadratic bend is clearly visible.',
      simulationNote: 'Record at least 3 readings at distinct hot junction temperatures (up to 300°C).',
      highlightPartKey: 'coldIceBath',
    },
    {
      stepNumber: 9,
      title: 'Plot E vs t, fit E = a·t + b·t², and find Seebeck slope S',
      instruction:
        'Plot thermo-emf E (mV) against hot junction temperature t (°C), fit the parabolic curve E = a·t + b·t², calculate the Seebeck coefficient S = dE/dt = a + 2bt at 100°C, and find the percentage error.',
      simulationNote: 'Inspect your auto-scaled E vs t curve, fitted coefficients, and final result below.',
      highlightPartKey: 'copperConstantan',
    },
  ],
};

export default guide;
