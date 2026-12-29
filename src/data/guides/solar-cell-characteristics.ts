import type { ExperimentLearningGuide } from '../guideShared';

const solarCellGuide: ExperimentLearningGuide = {
  instruments: [
    {
      id: 'sc-lamp',
      partKey: 'lamp',
      banglaName: 'Calibrated Illumination Lamp & Optical Bench',
      englishName: 'Calibrated Illumination Lamp & Optical Bench',
      whatItDoes:
        'Provides steady, calibrated optical irradiance E (W/m²) perpendicular to the silicon solar cell surface.',
      howToUse:
        'Position the lamp at a fixed distance along the optical bench (20 cm, 26 cm, or 34 cm) and keep it unchanged throughout an entire I–V sweep.',
      commonMistakes:
        'Shifting the lamp distance mid-experiment or leaving the lamp on excessively so the solar cell heats up and drops V_oc.',
      beforeStarting:
        'Verify the lamp power switch is OFF while checking electrical connections and optical alignment.',
    },
    {
      id: 'sc-cell',
      partKey: 'cell',
      banglaName: 'Silicon Photovoltaic Solar Cell (A = 12.0 cm²)',
      englishName: 'Silicon Photovoltaic Solar Cell (A = 12.0 cm²)',
      whatItDoes:
        'Semiconductor p–n junction wafer (Mono-Si or Poly-Si) that converts incident optical power P_in = E·A into DC voltage and load current.',
      howToUse:
        'Mount the silicon wafer perpendicular to the incident light beam so the full 12.0 cm² active area is uniformly illuminated.',
      commonMistakes:
        'Allowing shadows across part of the active wafer or reversing voltmeter/milliammeter polarity.',
      beforeStarting:
        'Check that the cell surface is clean and record its active illuminated area A = 12.0 cm².',
    },
    {
      id: 'sc-rheostat',
      partKey: 'rheostat',
      banglaName: 'Variable Load Resistor (Rheostat)',
      englishName: 'Variable Load Resistor (Rheostat)',
      whatItDoes:
        'Varies external load resistance R_L smoothly from 0 Ω (short circuit) through the knee region up to ∞ (open circuit).',
      howToUse:
        'Start at R_L = 0 Ω to measure I_sc, step slowly across 0.5 Ω – 3.0 Ω around the maximum power point, and open the circuit (∞) for V_oc.',
      commonMistakes:
        'Taking too few points in the 1.0 Ω – 2.5 Ω knee region and missing the sharp peak of the P–V curve.',
      beforeStarting:
        'Slide the rheostat smoothly from end to end to ensure clean, low-resistance wiper contact.',
    },
    {
      id: 'sc-meters',
      partKey: 'meters',
      banglaName: 'Digital Voltmeter (V) & Milliammeter (I)',
      englishName: 'Digital Voltmeter (V) & Milliammeter (I)',
      whatItDoes:
        'Simultaneously read terminal voltage V (in V) across the solar cell and load current I (in mA) delivered through the rheostat.',
      howToUse:
        'Connect the milliammeter in series with the load and the voltmeter directly across the solar cell terminals; multiply V × I for power P in mW.',
      commonMistakes:
        'Connecting the voltmeter outside the milliammeter so meter resistance alters the low-resistance voltage reading.',
      beforeStarting:
        'Confirm both digital displays read zero/blank while the illumination lamp is OFF.',
    },
  ],
  steps: [
    {
      stepNumber: 1,
      title: 'Verify wiring and optical alignment with Lamp OFF',
      instruction:
        'Connect the solar cell, milliammeter, and variable load rheostat in a closed series loop, connect the voltmeter in parallel across the cell terminals, and align the cell normal to the lamp beam.',
      highlightPartKey: 'cell',
    },
    {
      stepNumber: 2,
      title: 'Fix lamp distance to set incident irradiance E',
      instruction:
        'Lock the calibrated halogen lamp at a chosen distance (e.g., 20 cm for 1000 W/m²) so incident optical power P_in = E · A_cell remains strictly constant during the sweep.',
      simulationNote: 'Choose the silicon cell specimen and lamp distance preset below.',
      highlightPartKey: 'lamp',
    },
    {
      stepNumber: 3,
      title: 'Switch Lamp ON and measure short-circuit current I_sc',
      instruction:
        'Switch ON the illumination lamp, set the load resistance to R_L = 0 Ω (short circuit), confirm V = 0.000 V, and record the short-circuit current I_sc (mA).',
      simulationNote: 'Switch Lamp Power ON, select 0 Ω (SC), and record the first row.',
      highlightPartKey: 'meters',
    },
    {
      stepNumber: 4,
      title: 'Sweep load resistance across the flat plateau and knee',
      instruction:
        'Increase R_L carefully in fine steps across 0.5 Ω, 1.0 Ω, 1.3 Ω, 1.6 Ω, and 2.0 Ω, recording V, I, and output power P = V·I at each setting to locate the peak P_max.',
      simulationNote: 'Use the load presets or slider to record closely spaced points around the knee.',
      highlightPartKey: 'rheostat',
    },
    {
      stepNumber: 5,
      title: 'Measure high-load points and open-circuit voltage V_oc',
      instruction:
        'Continue increasing R_L (3.0 Ω, 5.0 Ω, 12 Ω) and finally open the load switch (R_L = ∞) to record open-circuit voltage V_oc at I = 0.0 mA.',
      simulationNote: 'Select ∞ (OC) and record the open-circuit voltage point.',
      highlightPartKey: 'meters',
    },
    {
      stepNumber: 6,
      title: 'Plot I–V & P–V curves and compute FF and efficiency η',
      instruction:
        'Inspect the I–V and P–V graphs, read V_oc, I_sc, and P_max from the table, calculate Fill Factor FF = P_max / (V_oc · I_sc) and efficiency η = (P_max / P_in) × 100%, then switch the lamp OFF.',
      highlightPartKey: 'cell',
    },
  ],
};

export default solarCellGuide;
