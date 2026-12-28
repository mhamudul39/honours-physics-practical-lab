import { ExperimentLearningGuide } from '../guideShared';

export const HALL_EFFECT_LEARNING_GUIDE: ExperimentLearningGuide = {
  instruments: [
    {
      id: 'hall-slab',
      partKey: 'semiconductorSlab',
      banglaName: '',
      englishName: 'Semiconductor Crystal Slab (Hall Probe)',
      whatItDoes:
        'A thin rectangular semiconductor wafer (thickness t = 0.50 mm) carrying longitudinal current I across which the transverse Hall voltage V_H develops.',
      howToUse:
        'Keep the same crystal slab centered between the magnet poles for the full magnetic field sweep.',
      commonMistakes:
        'Swapping crystal slabs mid-series or tilting the slab out of the perpendicular magnetic field plane.',
      beforeStarting: 'Confirm the slab thickness t = 0.50 mm and keep supplies OFF during setup.',
    },
    {
      id: 'hall-magnet',
      partKey: 'electromagnet',
      banglaName: '',
      englishName: 'Electromagnet & Gaussmeter (B)',
      whatItDoes:
        'Generates a uniform transverse magnetic field B (0.10–0.60 T) perpendicular to the semiconductor slab and measures B directly in tesla.',
      howToUse:
        'Vary B smoothly in regular steps while holding sample current I constant to trace V_H vs B.',
      commonMistakes:
        'Recording duplicate field settings or forgetting to keep B perpendicular to the probe face.',
      beforeStarting: 'Ensure the electromagnet DC supply starts OFF.',
    },
    {
      id: 'hall-current',
      partKey: 'currentSupply',
      banglaName: '',
      englishName: 'Constant Current Supply & Milliammeter (I)',
      whatItDoes:
        'Drives a steady longitudinal current I (2.0–6.0 mA) through the semiconductor slab along its length.',
      howToUse:
        'Choose one constant probe current (e.g., 4.0 mA) and keep it unchanged across all magnetic field readings.',
      commonMistakes:
        'Changing the probe current between readings, which alters the slope ΔV_H / ΔB.',
      beforeStarting: 'Confirm the constant-current supply starts OFF.',
    },
    {
      id: 'hall-voltmeter',
      partKey: 'hallVoltmeter',
      banglaName: '',
      englishName: 'Signed Digital Hall Millivoltmeter (V_H)',
      whatItDoes:
        'Measures the transverse Hall potential difference V_H in millivolts, including its sign (+ or −).',
      howToUse:
        'Always record both the magnitude and algebraic sign of V_H; negative V_H indicates n-type electrons and positive V_H indicates p-type holes.',
      commonMistakes:
        'Dropping the minus sign on V_H and misidentifying an n-type crystal as p-type.',
      beforeStarting: 'Verify the millivoltmeter reads 0.00 mV when power is OFF.',
    },
    {
      id: 'hall-gaussmeter',
      partKey: 'electromagnet',
      banglaName: '',
      englishName: 'Digital Gaussmeter / Teslameter',
      whatItDoes:
        'Measures the exact magnetic flux density B in tesla at the center of the pole gap where the semiconductor slab sits.',
      howToUse:
        'Read B directly in tesla at each magnet current setting before recording the corresponding Hall voltage V_H.',
      commonMistakes:
        'Estimating B from coil current alone without accounting for iron-core saturation.',
      beforeStarting: 'Check that the Gaussmeter zeroes properly with the electromagnet switched OFF.',
    },
  ],
  steps: [
    {
      stepNumber: 1,
      title: 'Mount Semiconductor Slab with Power OFF',
      instruction:
        'Center the 0.50 mm semiconductor crystal slab between the electromagnet poles perpendicular to the magnetic field with both supplies OFF.',
      highlightPartKey: 'semiconductorSlab',
    },
    {
      stepNumber: 2,
      title: 'Set Constant Sample Current I & Switch Power ON',
      instruction:
        'Select a fixed probe current (e.g., I = 4.0 mA) on the constant-current supply and switch ON both the current supply and electromagnet.',
      highlightPartKey: 'currentSupply',
    },
    {
      stepNumber: 3,
      title: 'Measure Initial Hall Voltage at B = 0.10 T',
      instruction:
        'Adjust the electromagnet field to B = 0.10 T, note the magnitude and sign (+ or −) on the Hall millivoltmeter, and record the first reading.',
      highlightPartKey: 'electromagnet',
    },
    {
      stepNumber: 4,
      title: 'Sweep Magnetic Field B Across 0.20–0.60 T',
      instruction:
        'Increase B in regular steps (0.20, 0.30, 0.40, 0.50, and 0.60 T) without altering probe current I, recording signed V_H (mV) at each field.',
      highlightPartKey: 'hallVoltmeter',
    },
    {
      stepNumber: 5,
      title: 'Inspect the Linear V_H vs B Graph',
      instruction:
        'Verify that signed Hall voltage V_H varies linearly with magnetic field B, sloping downward for n-type carriers or upward for p-type carriers.',
      highlightPartKey: 'semiconductorSlab',
    },
    {
      stepNumber: 6,
      title: 'Compute Hall Coefficient R_H from Slope',
      instruction:
        'Calculate R_H = (slope × t) / I in m³/C using the linear slope ΔV_H / ΔB, slab thickness t = 0.50 mm, and fixed current I.',
      highlightPartKey: 'hallVoltmeter',
    },
    {
      stepNumber: 7,
      title: 'Determine Carrier Concentration n & Carrier Type',
      instruction:
        'Evaluate carrier density n = 1 / (e |R_H|) in m⁻³ and read the sign of R_H to classify the slab as n-type (electrons) or p-type (holes).',
      highlightPartKey: 'semiconductorSlab',
    },
    {
      stepNumber: 8,
      title: 'Switch Off Electromagnet & Current Supply',
      instruction:
        'Reduce the magnetic field and turn OFF both supplies once all observations are recorded.',
      highlightPartKey: 'electromagnet',
    },
  ],
};

export default HALL_EFFECT_LEARNING_GUIDE;
