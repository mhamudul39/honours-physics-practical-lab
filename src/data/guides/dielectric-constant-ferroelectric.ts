import type { ExperimentLearningGuide } from '../guideShared';

const ferroelectricDielectricGuide: ExperimentLearningGuide = {
  instruments: [
    {
      id: 'fe-pellet-oven',
      partKey: 'pelletOven',
      banglaName: 'BaTiO₃ Ferroelectric Pellet & Controlled Heating Oven',
      englishName: 'BaTiO₃ Ferroelectric Pellet & Controlled Heating Oven',
      whatItDoes:
        'Holds a silver-electroded Barium Titanate (BaTiO₃) parallel-plate pellet of known thickness d and diameter D inside an insulated electric heating chamber (25–200 °C).',
      howToUse:
        'Verify pellet thickness d (mm) and electrode diameter D (mm) before heating, ramp oven temperature carefully with fine steps near 110–130 °C, and allow cooling steps to observe thermal hysteresis.',
      commonMistakes:
        'Using coarse 30 °C steps across 100–140 °C and stepping right over the sharp Curie peak near 120 °C.',
      beforeStarting:
        'Confirm both the oven heater and LCR capacitance bridge start OFF and check the pellet dimensions d and D.',
    },
    {
      id: 'fe-lcr-bridge',
      partKey: 'lcrMeter',
      banglaName: 'Digital LCR Capacitance Bridge (Fixed 1.0 kHz)',
      englishName: 'Digital LCR Capacitance Bridge (Fixed 1.0 kHz)',
      whatItDoes:
        'Measures the AC capacitance C (in pF / nF) of the silver-electroded ferroelectric pellet at a fixed 1.0 kHz test frequency without polarizing the domains.',
      howToUse:
        'Switch Power ON, wait for oven temperature to settle at each step, and read capacitance C directly to compute ε_r = C d / (ε_0 A).',
      commonMistakes:
        'Forgetting unit conversions between pF (10⁻¹² F), mm (10⁻³ m), and mm² (10⁻⁶ m²) when substituting into ε_r = C d / (ε_0 A).',
      beforeStarting:
        'Verify the bridge is set to 1.0 kHz capacitance mode and leads are firmly clipped to the sample holder.',
    },
    {
      id: 'fe-thermometer',
      partKey: 'tempMeter',
      banglaName: 'Oven Thermometer / Digital Thermocouple Readout',
      englishName: 'Oven Thermometer / Digital Thermocouple Readout',
      whatItDoes:
        'Monitors the pellet chamber temperature T (°C) continuously across both the ferroelectric (< T_c) and paraelectric (> T_c) regions.',
      howToUse:
        'Pause briefly at each target temperature so the ceramic pellet and sensor share the same temperature before recording C.',
      commonMistakes:
        'Stopping immediately at the peak without collecting at least 3–4 paraelectric temperatures above T_c needed for the 1/ε_r versus T Curie–Weiss line.',
      beforeStarting:
        'Check that the sensor reads near room temperature (~25 °C) before energizing the heater.',
    },
  ],
  steps: [
    {
      stepNumber: 1,
      title: 'Measure pellet dimensions (d, D) and verify Power OFF',
      instruction:
        'Verify the BaTiO₃ pellet thickness d and silver electrode diameter D (computing electrode area A = πD²/4), mount the pellet inside the oven sample holder, and confirm both LCR meter and oven start Power OFF.',
      highlightPartKey: 'pelletOven',
    },
    {
      stepNumber: 2,
      title: 'Switch Power ON and take the room-temperature reading',
      instruction:
        'Switch ON the 1.0 kHz LCR bridge and oven controller, verify room temperature (~25 °C), and record the initial capacitance C to obtain the baseline ferroelectric dielectric constant ε_r.',
      highlightPartKey: 'lcrMeter',
    },
    {
      stepNumber: 3,
      title: 'Heat through the Curie peak with closer spacing near 120 °C',
      instruction:
        'In Heating mode, raise temperature in steps from 25 °C up to 180–200 °C—taking closely spaced steps near 110–130 °C to capture the sharp dielectric peak—recording at least 8 temperature points in total.',
      highlightPartKey: 'tempMeter',
    },
    {
      stepNumber: 4,
      title: 'Collect paraelectric readings well above T_c',
      instruction:
        'Record at least 3–4 steady readings between 126 °C and 190 °C in the cubic paraelectric phase so 1/ε_r versus T forms a well-defined Curie–Weiss straight line.',
      highlightPartKey: 'lcrMeter',
    },
    {
      stepNumber: 5,
      title: 'Record cooling points to observe first-order thermal hysteresis',
      instruction:
        'Switch to Cooling mode and record several points while cooling back through 130 °C → 105 °C, observing that the cooling peak shifts several degrees below the heating peak.',
      highlightPartKey: 'pelletOven',
    },
    {
      stepNumber: 6,
      title: 'Locate T_c, fit Curie–Weiss 1/ε_r vs T, and power down',
      instruction:
        'Determine T_c from the ε_r vs T peak (comparing with ~120 °C for BaTiO₃), compute C_cw = 1/slope and T_0 from the 1/ε_r vs T fit above T_c, and switch the oven and LCR meter OFF.',
      highlightPartKey: 'tempMeter',
    },
  ],
};

export default ferroelectricDielectricGuide;
