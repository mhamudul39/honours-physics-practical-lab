import type { ExperimentLearningGuide } from '../guideShared';

const guide: ExperimentLearningGuide = {
  instruments: [
    {
      id: 'hw-ac-source',
      partKey: 'acSource',
      banglaName: 'Step-Down AC Transformer Supply (50 Hz)',
      englishName: 'Step-Down AC Transformer Supply (50 Hz)',
      whatItDoes:
        'Steps down mains AC voltage to safe low-voltage sinusoidal AC (3–15 V RMS at 50 Hz) and electrically isolates the rectifier bench circuit from mains.',
      howToUse:
        'Select the desired secondary RMS output voltage with the mains switch OFF, and verify the AC secondary voltage with a multimeter or oscilloscope Channel 1.',
      commonMistakes:
        'Confusing RMS input voltage V_in with peak voltage V_m = √2 V_in, or exceeding the diode peak inverse voltage (PIV) rating.',
      beforeStarting:
        'Keep the mains power switch OFF while wiring all transformer secondary leads and check tight banana-plug contacts.',
    },
    {
      id: 'hw-power-switch',
      partKey: 'powerSwitch',
      banglaName: 'AC Mains Power Switch (S1)',
      englishName: 'AC Mains Power Switch (S1)',
      whatItDoes:
        'Safely energizes or de-energizes the rectifier circuit so you can wire, inspect polarity, and discharge the filter capacitor with zero voltage present.',
      howToUse:
        'Keep S1 open (OFF) during setup and whenever connecting or disconnecting the capacitor filter; close S1 only when ready to observe waveforms and record data.',
      commonMistakes:
        'Leaving AC power ON while rewiring the diode or connecting an electrolytic capacitor, risking short circuits or reverse-polarity damage.',
      beforeStarting:
        'Verify S1 starts in the OFF position and all meter readouts sit at 0.00 V.',
    },
    {
      id: 'hw-diode',
      partKey: 'diode',
      banglaName: 'Silicon Rectifier Diode (D1, 1N4007)',
      englishName: 'Silicon Rectifier Diode (D1, 1N4007)',
      whatItDoes:
        'Acts as a one-way electronic valve that conducts during positive AC half-cycles (above its ~0.7 V silicon barrier) and blocks current during negative half-cycles.',
      howToUse:
        'Connect the anode (P-side) toward the transformer live secondary terminal and the silver-banded cathode (N-side) toward the positive end of load resistor R_L.',
      commonMistakes:
        'Reversing the diode polarity (which flips DC output negative) or forgetting its ~0.7 V forward voltage drop when analysing low AC input voltages.',
      beforeStarting:
        'Confirm the silver cathode band faces the load resistor R_L and the diode is rated well above the peak inverse voltage V_m.',
    },
    {
      id: 'hw-filter-cap',
      partKey: 'filterCapacitor',
      banglaName: 'Shunt Electrolytic Filter Capacitor (C = 100 μF)',
      englishName: 'Shunt Electrolytic Filter Capacitor (C = 100 μF)',
      whatItDoes:
        'Charges rapidly toward peak voltage during each positive pulse and discharges slowly through R_L between pulses, filling the empty negative half-cycles and sharply reducing ripple.',
      howToUse:
        'Connect strictly in parallel across load resistor R_L with its positive (+) lead tied to the diode cathode node and its negative (−) lead tied to the common return rail.',
      commonMistakes:
        'Connecting a polarized electrolytic capacitor backwards, which causes overheating, leakage, or capacitor failure.',
      beforeStarting:
        'Start with the filter switch OPEN (OFF) to study unfiltered half-wave rectification first, and verify capacitor polarity (+ to cathode) before switching it in.',
    },
    {
      id: 'hw-load-resistor',
      partKey: 'loadResistor',
      banglaName: 'Load Resistor (R_L = 1.0 kΩ)',
      englishName: 'Load Resistor (R_L = 1.0 kΩ)',
      whatItDoes:
        'Provides a known resistive load across which the pulsating or filtered DC output voltage develops and determines the filter discharge time constant τ = R_L C.',
      howToUse:
        'Wire R_L between the diode cathode output node and the transformer return terminal, and measure both DC output voltage and AC ripple directly across it.',
      commonMistakes:
        'Leaving the load open-circuited when measuring filtered ripple, which hides capacitor discharge and gives an unrealistic zero-ripple reading.',
      beforeStarting:
        'Confirm R_L = 1.0 kΩ is firmly seated across the output terminals.',
    },
    {
      id: 'hw-scope',
      partKey: 'oscilloscope',
      banglaName: 'Dual-Trace Oscilloscope & Digital Multimeter (CRO / DMM)',
      englishName: 'Dual-Trace Oscilloscope & Digital Multimeter (CRO / DMM)',
      whatItDoes:
        'Displays both the sinusoidal AC input (Channel 1) and the rectified load voltage (Channel 2) simultaneously while measuring DC average voltage V_dc and AC ripple voltage V_r(rms).',
      howToUse:
        'Connect Channel 1 across the transformer secondary, Channel 2 across R_L (sharing the same common ground rail), and read V_dc on DC volts and V_r(rms) on AC volts.',
      commonMistakes:
        'Connecting the two oscilloscope ground clips to different nodes, which shorts out the rectifier diode or transformer winding.',
      beforeStarting:
        'Verify both probe ground clips share the exact same bottom return node before switching AC power ON.',
    },
  ],
  steps: [
    {
      stepNumber: 1,
      title: 'Inspect components with AC power OFF and wire the half-wave circuit',
      instruction:
        'Keep the AC mains power switch OFF. Connect the step-down transformer secondary in series with silicon diode D1 (cathode band facing the output) and the 1.0 kΩ load resistor R_L back to the common return rail.',
      highlightPartKey: 'diode',
    },
    {
      stepNumber: 2,
      title: 'Connect the oscilloscope and multimeter across the input and load',
      instruction:
        'Attach oscilloscope Channel 1 across the AC transformer secondary and Channel 2 plus the multimeter directly across R_L, ensuring all ground leads share the exact same common return rail.',
      highlightPartKey: 'oscilloscope',
    },
    {
      stepNumber: 3,
      title: 'Verify capacitor filter is disconnected before energizing power',
      instruction:
        'Confirm the 100 μF electrolytic filter capacitor switch is OPEN (OFF) and check its polarity (+ lead toward the diode cathode). Select an initial low AC secondary voltage such as 4.0 V RMS.',
      highlightPartKey: 'filterCapacitor',
    },
    {
      stepNumber: 4,
      title: 'Switch AC power ON and observe unfiltered half-wave pulses',
      instruction:
        'Close the AC power switch S1. Observe on the dual-trace oscilloscope that positive half-cycles pass through D1 to R_L while negative half-cycles are clipped completely flat to 0 V at the 50 Hz ripple frequency.',
      highlightPartKey: 'powerSwitch',
    },
    {
      stepNumber: 5,
      title: 'Record V_dc, AC ripple voltage, ripple factor, and efficiency',
      instruction:
        'Measure average DC output voltage V_dc, AC ripple voltage V_r(rms), ripple factor γ = V_r(rms) / V_dc, and rectification efficiency η at the chosen AC input voltage and record the observation.',
      highlightPartKey: 'loadResistor',
    },
    {
      stepNumber: 6,
      title: 'Repeat across at least three distinct AC input voltages',
      instruction:
        'Adjust the transformer secondary voltage knob to at least three distinct RMS values (for example 4.0 V, 8.0 V, and 12.0 V RMS) and record V_dc, V_r(rms), γ, and η at each setting without duplicating voltages.',
      highlightPartKey: 'acSource',
    },
    {
      stepNumber: 7,
      title: 'Switch the 100 μF capacitor filter ON and observe ripple reduction',
      instruction:
        'Connect the 100 μF shunt capacitor across R_L. Watch the oscilloscope waveform flatten into a high DC level with small sawtooth charging/discharging ripple, and record filtered readings to compare γ and V_dc against the unfiltered case.',
      highlightPartKey: 'filterCapacitor',
    },
    {
      stepNumber: 8,
      title: 'Plot V_dc versus AC input voltage and verify experimental results',
      instruction:
        'Plot V_dc (V) against AC input voltage V_in (V RMS) to verify linear scaling, compute mean ripple factor γ, rectification efficiency η, and percentage error, then switch AC power OFF at the end of the session.',
      highlightPartKey: 'oscilloscope',
    },
  ],
};

export default guide;
