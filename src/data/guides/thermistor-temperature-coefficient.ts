import type { ExperimentLearningGuide } from '../guideShared';

const thermistorGuide: ExperimentLearningGuide = {
  instruments: [
    {
      id: 'th-bath',
      partKey: 'bath',
      banglaName: 'Stirred Water Bath & Electric Heater',
      englishName: 'Stirred Water Bath & Electric Heater',
      whatItDoes:
        'Heats water uniformly from 25 °C to 95 °C so the immersed thermistor reaches controlled thermal equilibrium at each measurement point.',
      howToUse:
        'Raise bath temperature in steady 10 °C – 15 °C steps, stir gently, and pause briefly before reading the ohmmeter.',
      commonMistakes:
        'Recording resistance while temperature is still rapidly rising or letting the probe rest against the hot bottom of the beaker.',
      beforeStarting:
        'Check water level so both the thermistor bead and thermometer bulb are immersed mid-depth with heater power OFF.',
    },
    {
      id: 'th-probe',
      partKey: 'thermistor',
      banglaName: 'NTC Semiconductor Thermistor Probe',
      englishName: 'NTC Semiconductor Thermistor Probe',
      whatItDoes:
        'Metal-oxide semiconductor bead whose electrical resistance falls exponentially with absolute temperature according to R(T) = R₀ exp[B(1/T − 1/T₀)].',
      howToUse:
        'Submerge the waterproof glass sheath vertically beside the thermometer bulb and keep lead insulation dry.',
      commonMistakes:
        'Allowing moisture into the probe leads, which adds a parallel leakage path and lowers high-resistance readings.',
      beforeStarting:
        'Note the nominal 25 °C resistance rating of the NTC thermistor probe (10 kΩ, 4.7 kΩ, or 47 kΩ).',
    },
    {
      id: 'th-thermometer',
      partKey: 'thermometer',
      banglaName: 'Precision Laboratory Thermometer',
      englishName: 'Precision Laboratory Thermometer',
      whatItDoes:
        'Measures water-bath temperature t (°C) directly next to the thermistor bead so absolute temperature T(K) = t + 273.15 can be computed accurately.',
      howToUse:
        'Read the meniscus at eye level to 0.1 °C right as the ohmmeter reading stabilizes.',
      commonMistakes:
        'Forgetting to add 273.15 to convert Celsius to Kelvin before computing 1/T and plotting ln(R) vs 1000/T.',
      beforeStarting:
        'Inspect the mercury/alcohol column for breaks and clamp the bulb at the exact same immersion depth as the thermistor.',
    },
    {
      id: 'th-ohmmeter',
      partKey: 'ohmmeter',
      banglaName: 'Digital Ohmmeter',
      englishName: 'Digital Ohmmeter',
      whatItDoes:
        'Measures the thermistor resistance R (Ω) across a wide range using a very small excitation current to prevent self-heating.',
      howToUse:
        'Switch power ON, select auto-ranging Ω mode, and record R (Ω) once the digits stop drifting.',
      commonMistakes:
        'Using an analog meter with high test current that self-heats the thermistor bead above the water-bath temperature.',
      beforeStarting:
        'Verify test leads are tightly seated in Ω(+) and COM jacks while meter power is OFF.',
    },
  ],
  steps: [
    {
      stepNumber: 1,
      title: 'Mount thermistor and thermometer in water bath (Power OFF)',
      instruction:
        'Clamp the waterproof NTC thermistor probe and precision thermometer side-by-side at mid-depth in the water bath and connect the probe leads to the digital ohmmeter.',
      highlightPartKey: 'bath',
    },
    {
      stepNumber: 2,
      title: 'Select NTC probe and switch Heater & Ohmmeter ON',
      instruction:
        'Confirm the nominal probe rating (10 kΩ, 4.7 kΩ, or 47 kΩ) and switch ON the heater and digital ohmmeter.',
      simulationNote: 'Choose the NTC probe and toggle Heater & Meter Power ON below.',
      highlightPartKey: 'ohmmeter',
    },
    {
      stepNumber: 3,
      title: 'Record baseline room-temperature resistance',
      instruction:
        'Stir the bath gently, wait for thermal equilibrium near 25 °C – 30 °C, and record t (°C), T (K), 1000/T, R (Ω), and ln(R).',
      simulationNote: 'Record your starting temperature point into the observation table.',
      highlightPartKey: 'thermometer',
    },
    {
      stepNumber: 4,
      title: 'Heat bath in steady steps up to 90 °C',
      instruction:
        'Increase bath temperature in regular 10 °C – 15 °C steps (e.g., 40 °C, 55 °C, 70 °C, 85 °C), recording equilibrated resistance R at each step.',
      simulationNote: 'Use the temperature slider or +10 °C button to record at least 3–5 distinct temperatures.',
      highlightPartKey: 'thermistor',
    },
    {
      stepNumber: 5,
      title: 'Plot ln(R) vs 1000/T and determine B and α',
      instruction:
        'Verify that ln(R) vs 1000/T forms a straight line, multiply its slope by 1000 to obtain material constant B (K), compute α = −B / T₀² at 298.15 K, and switch the heater OFF.',
      highlightPartKey: 'ohmmeter',
    },
  ],
};

export default thermistorGuide;
