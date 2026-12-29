import type { ExperimentLearningGuide } from '../learningGuides';

const guide: ExperimentLearningGuide = {
  instruments: [
    {
      id: 'rcws-fgen',
      partKey: 'functionGen',
      banglaName: 'Function Generator (Square Wave)',
      englishName: 'Function Generator (Square Wave)',
      whatItDoes:
        'Generates a clean, symmetric bipolar square wave of adjustable frequency f (50 Hz – 10 kHz) and peak amplitude V_in (0.5 – 10 V) to drive the RC shaping network.',
      howToUse:
        'Select square-wave output, dial in the required frequency f and peak amplitude V_in, and confirm both values directly on CH1 of the oscilloscope.',
      commonMistakes:
        'Leaving a DC offset turned on or driving V_in too high so differentiator spikes saturate the op-amp rails.',
      beforeStarting:
        'Verify the output amplitude knob starts at a moderate level (4–5 V) and the signal output switch is OFF while wiring.',
    },
    {
      id: 'rcws-rcnet',
      partKey: 'rcNetwork',
      banglaName: 'RC Wave-Shaping Network',
      englishName: 'RC Wave-Shaping Network',
      whatItDoes:
        'Forms either a C–R high-pass differentiator (series capacitor C, shunt resistor R) or an R–C low-pass integrator (series resistor R, shunt capacitor C) with time constant τ = R·C.',
      howToUse:
        'Insert precision resistor R (kΩ) and non-polarized capacitor C (nF) into the breadboard according to the chosen topology, and compute τ = R·C in milliseconds.',
      commonMistakes:
        'Swapping R and C positions (turning an integrator into a differentiator) or using a polarized electrolytic capacitor on a bipolar square wave.',
      beforeStarting:
        'Confirm component markings with a colour-code check or LCR meter before powering the circuit.',
    },
    {
      id: 'rcws-opamp',
      partKey: 'opAmp',
      banglaName: 'IC 741 Operational Amplifier Stage',
      englishName: 'IC 741 Operational Amplifier Stage',
      whatItDoes:
        'Buffers the RC network output (voltage follower, 0° phase) or provides an active inverting stage (180° phase) with high input impedance so oscilloscope loading does not alter τ = RC.',
      howToUse:
        'Connect Pin 7 to +12 V, Pin 4 to −12 V, and wire either the non-inverting unity buffer or equal-resistor inverting feedback loop before enabling power.',
      commonMistakes:
        'Reversing the ±12 V supply rails or forgetting the common ground reference between the power supply, function generator, and oscilloscope.',
      beforeStarting:
        'Double-check IC 741 pin numbering from the notch and keep the dual ±12 V supply OFF until wiring is verified.',
    },
    {
      id: 'rcws-cro',
      partKey: 'oscilloscope',
      banglaName: 'Dual-Trace Oscilloscope (CH1 & CH2)',
      englishName: 'Dual-Trace Oscilloscope (CH1 & CH2)',
      whatItDoes:
        'Displays the input square wave on CH1 and the shaped output waveform on CH2 simultaneously so phase, spike decay, triangular linearity, and peak amplitudes can be measured.',
      howToUse:
        'Set both channels to DC coupling, trigger stably on the rising edge of CH1, adjust Volts/div and Time/div for 2 clear cycles, and measure V_in and V_out peaks.',
      commonMistakes:
        'Using AC coupling on CH2 (which adds an extra internal differentiator!) or mistaking peak-to-peak voltage for peak amplitude.',
      beforeStarting:
        'Zero both CH1 and CH2 baselines on the centre graticule line with GND coupling, then switch both back to DC.',
    },
    {
      id: 'rcws-power',
      partKey: 'powerSwitch',
      banglaName: 'Dual ±12 V Supply & Signal Power Switch',
      englishName: 'Dual ±12 V Supply & Signal Power Switch',
      whatItDoes:
        'Energizes the ±12 V op-amp rails and enables the function generator square-wave drive safely once the circuit is assembled.',
      howToUse:
        'Turn power ON only after verifying the RC topology and op-amp connections; switch OFF before rewiring between differentiator and integrator setups.',
      commonMistakes:
        'Trying to read waveforms while power is OFF or changing breadboard components with ±12 V still live.',
      beforeStarting:
        'Ensure the power switch starts OFF and both ±12 V current-limit indicators are normal.',
    },
  ],
  steps: [
    {
      stepNumber: 1,
      title: 'Inspect components and verify power is OFF',
      instruction:
        'Confirm that both the ±12 V dual DC power supply and function generator output are switched OFF. Measure or check the exact markings of resistor R (kΩ) and non-polarized capacitor C (nF).',
      highlightPartKey: 'powerSwitch',
    },
    {
      stepNumber: 2,
      title: 'Assemble the RC network and IC 741 op-amp stage',
      instruction:
        'Build the C–R differentiator (series C, shunt R to ground) or R–C integrator (series R, shunt C to ground) on the breadboard, and wire its node to the IC 741 voltage follower (0°) or inverting active stage (180°).',
      simulationNote: 'Select RC Differentiator or RC Integrator and the Op-Amp stage below.',
      highlightPartKey: 'rcNetwork',
    },
    {
      stepNumber: 3,
      title: 'Connect the function generator and dual-trace oscilloscope',
      instruction:
        'Connect the function generator square-wave output to the RC input and oscilloscope CH1. Connect the op-amp output to CH2, tie all grounds together, and set both CH1 and CH2 to DC coupling.',
      highlightPartKey: 'oscilloscope',
    },
    {
      stepNumber: 4,
      title: 'Energize ±12 V rails and set initial square wave',
      instruction:
        'Switch ON the ±12 V DC supply and function generator. Set a moderate square-wave amplitude (e.g., V_in = 4–5 V peak) and initial frequency f so 2 full periods appear stably on the screen.',
      simulationNote: 'Switch Power ON and configure f, R, C, and V_in.',
      highlightPartKey: 'functionGen',
    },
    {
      stepNumber: 5,
      title: 'Observe waveform shape and measure V_out peak',
      instruction:
        'Compare CH2 against CH1 on the oscilloscope. Read the peak output amplitude V_out (V), verify whether spikes, curved ramps, or linear triangles appear, and note any ±12 V op-amp rail clipping.',
      highlightPartKey: 'oscilloscope',
    },
    {
      stepNumber: 6,
      title: 'Compute τ = RC, period T = 1/f, and ratio τ/T',
      instruction:
        'Calculate the network time constant τ = R × C (ms), the square-wave period T = 1/f (ms), and the dimensionless ratio τ/T that governs wave-shaping fidelity.',
      highlightPartKey: 'rcNetwork',
    },
    {
      stepNumber: 7,
      title: 'Repeat across small, medium, and large τ/T ratios',
      instruction:
        'Vary frequency f, resistance R, or capacitance C across at least 3–4 distinct settings spanning τ ≪ T, τ ~ T, and τ ≫ T (keeping the same circuit mode) and tabulate every reading.',
      simulationNote: 'Use the quick presets or sliders and add at least 3 distinct readings to the table.',
      highlightPartKey: 'functionGen',
    },
    {
      stepNumber: 8,
      title: 'Verify theoretical amplitudes and shaping conditions',
      instruction:
        'Compare each measured V_out against the analytical formula, compute the percentage error, and confirm that good differentiation occurs for τ ≤ 0.1 T while good integration occurs for τ ≥ T (ideal τ ≥ 5 T).',
      simulationNote: 'Inspect the Live Waveform Graph, Step-by-Step Calculation, and Result below.',
      highlightPartKey: 'opAmp',
    },
  ],
};

export default guide;
