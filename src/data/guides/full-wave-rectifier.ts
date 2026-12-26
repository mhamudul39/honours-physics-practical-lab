import type { ExperimentLearningGuide } from '../guideShared';

const guide: ExperimentLearningGuide = {
  instruments: [
    {
      id: 'fw-ac-source',
      partKey: 'acSource',
      banglaName: 'Step-Down AC Transformer Supply (Centre-Tap / Standard 50 Hz)',
      englishName: 'Step-Down AC Transformer Supply (Centre-Tap / Standard 50 Hz)',
      whatItDoes:
        'Delivers safe low-voltage 50 Hz sinusoidal AC (3–15 V RMS) to the rectifier stage; uses a centre-tapped secondary for the 2-diode circuit or a standard two-wire secondary for the 4-diode bridge.',
      howToUse:
        'Confirm the transformer secondary voltage with power OFF first, and connect either both outer leads plus the centre tap (2-diode mode) or the two secondary leads across the AC bridge vertices.',
      commonMistakes:
        'Confusing half-secondary voltage with end-to-end secondary voltage on a centre-tapped transformer, or shorting the centre tap directly to one outer winding.',
      beforeStarting:
        'Verify AC mains power switch S1 is OFF before making any transformer connections.',
    },
    {
      id: 'fw-power-switch',
      partKey: 'powerSwitch',
      banglaName: 'AC Mains Power Switch (S1)',
      englishName: 'AC Mains Power Switch (S1)',
      whatItDoes:
        'Isolates AC power completely while you assemble the 2-diode centre-tapped or 4-diode bridge network and inspect diode and capacitor polarities.',
      howToUse:
        'Keep S1 OFF during wiring and whenever switching between centre-tapped and bridge configurations; switch S1 ON only to observe waveforms and take measurements.',
      commonMistakes:
        'Rewiring diodes or changing capacitor polarity while AC power is still ON.',
      beforeStarting:
        'Confirm S1 starts in the OFF position and output voltage reads 0.00 V.',
    },
    {
      id: 'fw-diodes',
      partKey: 'rectifierDiodes',
      banglaName: 'Rectifier Diode Stage (2-Diode Centre-Tap or 4-Diode Bridge)',
      englishName: 'Rectifier Diode Stage (2-Diode Centre-Tap or 4-Diode Bridge)',
      whatItDoes:
        'Steers both positive and negative AC half-cycles in the same direction through the load resistor R_L, producing continuous unidirectional pulses at twice the AC frequency (100 Hz).',
      howToUse:
        'In Centre-Tapped mode, one diode conducts per half-cycle (1 × 0.7 V drop). In Bridge mode, two diagonally opposite diodes conduct in series per half-cycle (2 × 0.7 V drop) without needing a centre-tapped transformer.',
      commonMistakes:
        'Reversing a single diode inside the 4-diode bridge, which creates a direct short across the transformer secondary on one half-cycle.',
      beforeStarting:
        'Trace all diode cathode bands carefully: in a bridge, two cathodes meet at the (+) DC output and two anodes meet at the (−) DC return.',
    },
    {
      id: 'fw-filter-cap',
      partKey: 'filterCapacitor',
      banglaName: 'Shunt Electrolytic Filter Capacitor (C = 100 μF)',
      englishName: 'Shunt Electrolytic Filter Capacitor (C = 100 μF)',
      whatItDoes:
        'Smooths the 100 Hz full-wave pulses into nearly steady DC; because discharge time between pulses is halved (10 ms vs 20 ms), ripple is roughly half that of a filtered half-wave rectifier.',
      howToUse:
        'Connect strictly in parallel across R_L with the positive (+) terminal tied to the positive DC rail and the negative (−) terminal tied to the DC return rail.',
      commonMistakes:
        'Reversing electrolytic capacitor polarity or neglecting to discharge the capacitor before changing circuit connections.',
      beforeStarting:
        'Keep the filter switch OPEN (OFF) first to measure unfiltered full-wave ripple factor and efficiency.',
    },
    {
      id: 'fw-load-resistor',
      partKey: 'loadResistor',
      banglaName: 'Load Resistor (R_L = 1.0 kΩ)',
      englishName: 'Load Resistor (R_L = 1.0 kΩ)',
      whatItDoes:
        'Carries unidirectional load current during both half-cycles and sets the discharge time constant τ = R_L C when the capacitor filter is connected.',
      howToUse:
        'Connect directly across the positive (+) and negative (−) DC output nodes and measure V_dc and AC ripple V_r(rms) across its terminals.',
      commonMistakes:
        'Connecting the load to the AC bridge input vertices instead of the DC (+) and (−) bridge output vertices.',
      beforeStarting:
        'Check that R_L = 1.0 kΩ is wired securely across the DC output terminals.',
    },
    {
      id: 'fw-scope',
      partKey: 'oscilloscope',
      banglaName: 'Dual-Trace Oscilloscope & Digital Multimeter (CRO / DMM)',
      englishName: 'Dual-Trace Oscilloscope & Digital Multimeter (CRO / DMM)',
      whatItDoes:
        'Displays the 50 Hz AC input sine wave alongside the 100 Hz full-wave rectified output waveform while measuring DC output V_dc and AC ripple voltage V_r(rms).',
      howToUse:
        'Compare input and output traces to confirm both half-cycles appear positive across R_L, and use DC/AC voltmeter readings to compute ripple factor γ and efficiency η.',
      commonMistakes:
        'Connecting two grounded oscilloscope probe clips across different bridge nodes, which can short-circuit one bridge diode unless using differential/isolated reference.',
      beforeStarting:
        'Confirm clean probe connections across the load resistor before energizing power.',
    },
  ],
  steps: [
    {
      stepNumber: 1,
      title: 'Keep AC power OFF and choose Centre-Tapped or Bridge circuit',
      instruction:
        'Verify the AC mains switch S1 is OFF. Assemble either the 2-diode Centre-Tapped rectifier (using both halves of the centre-tapped secondary) or the 4-diode Bridge rectifier (using a standard secondary), double-checking every diode cathode band.',
      highlightPartKey: 'rectifierDiodes',
    },
    {
      stepNumber: 2,
      title: 'Wire the 1.0 kΩ load resistor and oscilloscope probes across DC output',
      instruction:
        'Connect load resistor R_L = 1.0 kΩ across the (+) and (−) DC output rails and attach the oscilloscope and multimeter across R_L with the 100 μF capacitor filter switch OPEN (OFF).',
      highlightPartKey: 'loadResistor',
    },
    {
      stepNumber: 3,
      title: 'Select an initial low AC input voltage and close power switch S1',
      instruction:
        'Set the transformer secondary knob to an initial low voltage (such as 4.0 V RMS), verify polarity, and close AC power switch S1.',
      highlightPartKey: 'powerSwitch',
    },
    {
      stepNumber: 4,
      title: 'Observe double-frequency (100 Hz) full-wave pulses on the oscilloscope',
      instruction:
        'Inspect the dual-trace oscilloscope waveform. Confirm that both positive and negative AC half-cycles appear as positive pulses across R_L with no flat zero gaps and double the ripple frequency (100 Hz).',
      highlightPartKey: 'oscilloscope',
    },
    {
      stepNumber: 5,
      title: 'Measure V_dc, AC ripple voltage, ripple factor γ, and efficiency η',
      instruction:
        'Record DC output voltage V_dc, AC ripple V_r(rms), ripple factor γ = V_r(rms) / V_dc, and efficiency η across R_L at the chosen AC input voltage.',
      highlightPartKey: 'loadResistor',
    },
    {
      stepNumber: 6,
      title: 'Repeat across at least three distinct AC input voltages',
      instruction:
        'Step the transformer secondary voltage knob through at least three distinct RMS voltages (for example 4.0 V, 8.0 V, and 12.0 V RMS) and record each observation without duplicating input voltages.',
      highlightPartKey: 'acSource',
    },
    {
      stepNumber: 7,
      title: 'Switch the 100 μF capacitor filter ON and compare Centre-Tap vs Bridge',
      instruction:
        'Close the 100 μF filter capacitor switch across R_L to observe ultra-low 100 Hz ripple and elevated V_dc. You may also switch between Centre-Tapped (1 diode drop) and Bridge (2 diode drops) with power OFF to compare peak output drop.',
      highlightPartKey: 'filterCapacitor',
    },
    {
      stepNumber: 8,
      title: 'Plot V_dc vs AC input voltage and compare with a Half-Wave Rectifier',
      instruction:
        'Plot V_dc (V) against V_in (V RMS), calculate mean ripple factor γ, efficiency η, and percentage error, and compare the doubled DC output, halved ripple, and doubled efficiency against a half-wave rectifier before switching power OFF.',
      highlightPartKey: 'oscilloscope',
    },
  ],
};

export default guide;
