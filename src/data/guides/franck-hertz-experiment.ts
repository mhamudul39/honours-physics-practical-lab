import { ExperimentLearningGuide } from '../guideShared';

export const FRANCK_HERTZ_LEARNING_GUIDE: ExperimentLearningGuide = {
  instruments: [
    {
      id: 'fh-tube',
      partKey: 'fhTube',
      banglaName: '',
      englishName: 'Franck-Hertz Gas-Filled Tube & Oven',
      whatItDoes:
        'Contains a heated cathode, perforated accelerating grid, and collector plate sealed in dilute mercury vapor (in a 180 °C oven) or neon gas.',
      howToUse:
        'Keep the same tube selected throughout a complete accelerating-voltage sweep so all peaks come from the same atomic species.',
      commonMistakes:
        'Switching between mercury and neon tubes mid-sweep mixes two completely different excitation energies.',
      beforeStarting: 'Verify the tube heater and accelerating supply start in the OFF state.',
    },
    {
      id: 'fh-accel',
      partKey: 'accelSupply',
      banglaName: '',
      englishName: 'Variable Accelerating Voltage Supply (V)',
      whatItDoes:
        'Accelerates thermionic electrons from the cathode to the grid across a finely adjustable DC potential.',
      howToUse:
        'Sweep V upward in small steps, slowing down whenever the collector current stops rising so you pinpoint each crest (peak) and trough (dip).',
      commonMistakes:
        'Jumping across voltage too coarsely and skipping over narrow current peaks.',
      beforeStarting: 'Start the sweep near 0.0 V with power OFF.',
    },
    {
      id: 'fh-retarding',
      partKey: 'retardingStage',
      banglaName: '',
      englishName: 'Grid-to-Collector Retarding Stage (V_r)',
      whatItDoes:
        'Applies a small reverse potential (~1.5–2.0 V) that blocks electrons slowed by inelastic collisions from reaching the collector.',
      howToUse:
        'Observe how the collector current drops sharply once electron kinetic energy matches an atomic excitation threshold.',
      commonMistakes:
        'Confusing the first peak voltage (which includes contact potential) with the true excitation potential ΔV.',
      beforeStarting: 'Confirm retarding potential is active when power is turned ON.',
    },
    {
      id: 'fh-ammeter',
      partKey: 'picoammeter',
      banglaName: '',
      englishName: 'Sensitive Collector Picoammeter / Nanoammeter (I)',
      whatItDoes:
        'Measures the tiny collector electron current I in nanoamperes as a function of accelerating voltage V.',
      howToUse:
        'Watch the current rise to a maximum, pause (Local Peak), drop into a valley (Local Dip), and rise again at regular voltage intervals.',
      commonMistakes:
        'Recording only rising-slope points without capturing at least two successive peaks.',
      beforeStarting: 'Verify the meter reads 0.00 nA with power OFF.',
    },
    {
      id: 'fh-oven',
      partKey: 'fhTube',
      banglaName: '',
      englishName: 'Thermostated Heating Oven & Thermometer',
      whatItDoes:
        'Maintains mercury vapor at ~180 °C so the gas density produces an electron mean free path much shorter than the cathode-to-grid gap.',
      howToUse:
        'Allow the oven to stabilize at operating temperature before sweeping accelerating voltage V.',
      commonMistakes:
        'Sweeping the mercury tube while cold, which prevents sharp inelastic collision dips from forming.',
      beforeStarting: 'Confirm the oven thermostat starts OFF before turning on the apparatus.',
    },
  ],
  steps: [
    {
      stepNumber: 1,
      title: 'Inspect Tube, Oven & Circuit with Power OFF',
      instruction:
        'Check the cathode, accelerating grid, collector plate, retarding bias, and picoammeter connections with the power supply OFF.',
      highlightPartKey: 'fhTube',
    },
    {
      stepNumber: 2,
      title: 'Switch Power ON & Stabilize Heater/Oven',
      instruction:
        'Turn ON the Franck-Hertz power supply so the thermionic cathode emits electrons and the vapor pressure reaches operating equilibrium.',
      highlightPartKey: 'accelSupply',
    },
    {
      stepNumber: 3,
      title: 'Sweep Accelerating Voltage to Locate First Peak',
      instruction:
        'Increase V smoothly while watching collector current I rise; use fine steps when I slows and reaches its first maximum (Local Peak), then record (V, I).',
      highlightPartKey: 'picoammeter',
    },
    {
      stepNumber: 4,
      title: 'Trace the First Inelastic-Collision Dip',
      instruction:
        'Continue increasing V past the first peak and watch collector current fall sharply into a trough (Local Dip) as electrons transfer energy to gas atoms; record the dip.',
      highlightPartKey: 'retardingStage',
    },
    {
      stepNumber: 5,
      title: 'Locate & Record Subsequent Peaks and Dips',
      instruction:
        'Continue sweeping upward to record the second, third (and higher) current peaks along with intermediate dips to trace the periodic Franck-Hertz curve.',
      highlightPartKey: 'accelSupply',
    },
    {
      stepNumber: 6,
      title: 'Inspect Collector Current I vs Voltage V Graph',
      instruction:
        'Examine the plotted I–V curve with marked peaks and verify the uniform spacing between consecutive maxima.',
      highlightPartKey: 'fhTube',
    },
    {
      stepNumber: 7,
      title: 'Calculate Peak Spacings ΔV & First Excitation Potential',
      instruction:
        'Subtract adjacent peak voltages ΔV = V_{p,n+1} − V_{p,n}, compute their mean value in volts (excitation energy in eV), and compare with the accepted atomic value.',
      highlightPartKey: 'picoammeter',
    },
    {
      stepNumber: 8,
      title: 'Return Voltage to Zero & Switch Power OFF',
      instruction:
        'Dial the accelerating voltage back to 0.0 V and turn OFF the heater oven and DC supplies.',
      highlightPartKey: 'accelSupply',
    },
  ],
};

export default FRANCK_HERTZ_LEARNING_GUIDE;
