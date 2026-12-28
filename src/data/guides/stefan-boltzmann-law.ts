import { ExperimentLearningGuide } from '../guideShared';

export const STEFAN_BOLTZMANN_LEARNING_GUIDE: ExperimentLearningGuide = {
  instruments: [
    {
      id: 'sb-chamber',
      partKey: 'radiationChamber',
      banglaName: '',
      englishName: 'Evacuated Blackbody Chamber & Glowing Emitter',
      whatItDoes:
        'Holds an electrically heated blackened radiation disc or tungsten filament under vacuum at ambient wall temperature T₀ = 300 K so heat leaves purely by thermal radiation.',
      howToUse:
        'Keep one emitter selected for the full temperature sweep and observe its incandescent color shift from red to yellow-white as temperature rises.',
      commonMistakes:
        'Changing the emitter mid-run mixes two different surface areas A and emissivities ε in the same table.',
      beforeStarting: 'Confirm the heater power supply is OFF and the emitter is cold.',
    },
    {
      id: 'sb-pyrometer',
      partKey: 'pyrometer',
      banglaName: '',
      englishName: 'Optical Pyrometer / Temperature Sensor (T)',
      whatItDoes:
        'Measures the absolute surface temperature T of the glowing emitter in kelvin (1000–2200 K) without drawing heat away by contact.',
      howToUse:
        'Set each steady-state operating temperature T across a wide range (e.g., 1000 K to 2200 K) to get high accuracy on the log₁₀(P) vs log₁₀(T) slope.',
      commonMistakes:
        'Recording temperatures in °C instead of absolute kelvin K when taking log₁₀(T) and T⁴.',
      beforeStarting: 'Verify ambient enclosure temperature is 300 K.',
    },
    {
      id: 'sb-supply',
      partKey: 'heaterSupply',
      banglaName: '',
      englishName: 'Variable DC Heater Supply',
      whatItDoes:
        'Delivers steady electrical power P = V · I to maintain the emitter at each chosen equilibrium temperature T.',
      howToUse:
        'Switch power ON and raise temperature smoothly in steps of 200 K, allowing thermal steady state at each point before recording.',
      commonMistakes:
        'Recording voltage and current before steady state or forgetting to switch power ON.',
      beforeStarting: 'Start with the DC supply switched OFF.',
    },
    {
      id: 'sb-voltmeter',
      partKey: 'viMeters',
      banglaName: '',
      englishName: 'Precision Digital Voltmeter (V)',
      whatItDoes:
        'Measures the steady-state DC potential difference V across the glowing radiator terminals in volts.',
      howToUse:
        'Read V simultaneously with heater current I at each stabilized temperature T to calculate radiated power P = V · I.',
      commonMistakes:
        'Measuring voltage before the filament temperature has reached steady state.',
      beforeStarting: 'Confirm the voltmeter reads 0.00 V with the DC supply OFF.',
    },
    {
      id: 'sb-ammeter',
      partKey: 'viMeters',
      banglaName: '',
      englishName: 'Precision Digital Ammeter (I)',
      whatItDoes:
        'Measures the steady-state heater current I flowing through the blackened disc or tungsten filament in amperes.',
      howToUse:
        'Record I together with V at every temperature step and verify that P = V · I increases rapidly as T⁴.',
      commonMistakes:
        'Confusing current and voltage columns or omitting the ambient correction (T⁴ − T₀⁴) when computing σ.',
      beforeStarting: 'Confirm the ammeter reads 0.000 A with power OFF.',
    },
  ],
  steps: [
    {
      stepNumber: 1,
      title: 'Inspect Chamber, Emitter & Meters with Power OFF',
      instruction:
        'Verify the evacuated chamber, selected emitter, optical pyrometer alignment, voltmeter, and ammeter connections while the DC supply is OFF.',
      highlightPartKey: 'radiationChamber',
    },
    {
      stepNumber: 2,
      title: 'Switch Power ON & Select Emitter',
      instruction:
        'Turn ON the DC heater supply and keep the chosen emitter (Blackened Disc A or Tungsten Filament B) fixed for the entire run.',
      highlightPartKey: 'heaterSupply',
    },
    {
      stepNumber: 3,
      title: 'Stabilize at Initial Temperature (1000 K) & Record',
      instruction:
        'Set emitter temperature to 1000 K, confirm steady dull-red glow on the pyrometer, read V and I, and record the first observation.',
      highlightPartKey: 'pyrometer',
    },
    {
      stepNumber: 4,
      title: 'Sweep Across 5–6 Higher Temperatures up to 2200 K',
      instruction:
        'Step temperature upward (e.g., 1200, 1400, 1600, 1800, 2000, 2200 K), recording V, I, and P = V · I at each steady state.',
      highlightPartKey: 'viMeters',
    },
    {
      stepNumber: 5,
      title: 'Inspect Live log₁₀(P) vs log₁₀(T) Graph',
      instruction:
        'Observe the plotted log₁₀(P) against log₁₀(T) points and verify that they fall tightly along a straight line.',
      highlightPartKey: 'radiationChamber',
    },
    {
      stepNumber: 6,
      title: 'Verify Power-Law Exponent n from Graph Slope',
      instruction:
        'Check the linear regression slope n = Δ(log₁₀ P) / Δ(log₁₀ T) to verify the fourth-power Stefan-Boltzmann relation (n ≈ 4.00).',
      highlightPartKey: 'pyrometer',
    },
    {
      stepNumber: 7,
      title: 'Compute Stefan-Boltzmann Constant σ & Percentage Error',
      instruction:
        'Calculate σ = P / [ε A (T⁴ − T₀⁴)] for each row, average across all readings, and compare against 5.670 × 10⁻⁸ W m⁻² K⁻⁴.',
      highlightPartKey: 'viMeters',
    },
    {
      stepNumber: 8,
      title: 'Cool Emitter & Switch Power OFF',
      instruction:
        'Lower the emitter temperature smoothly and turn OFF the DC heater supply.',
      highlightPartKey: 'heaterSupply',
    },
  ],
};

export default STEFAN_BOLTZMANN_LEARNING_GUIDE;
