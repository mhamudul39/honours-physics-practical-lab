import type { LabReportContent, VivaItem } from '../sharedTexts';

export const HALF_WAVE_TEXTS = {
  title: 'Half-Wave Rectifier',
  subtitle: 'Single Silicon Diode · Dual-Trace Oscilloscope · Capacitor Filter · Ripple Factor & Efficiency',
  objective:
    'Observe AC-to-pulsating-DC conversion in a single-diode half-wave rectifier with and without a shunt capacitor filter, measure DC output voltage V_dc, ripple factor γ, and rectification efficiency η across at least three distinct AC input voltages, and plot V_dc versus AC input voltage.',
  apparatusHeading:
    'Labelled Apparatus Setup (AC Transformer, Power Switch S1, Silicon Diode D1, 100 μF Filter Capacitor, 1.0 kΩ Load & CRO/DMM)',
  tableHeading: 'Observation Table (Half-Wave Rectifier — V_in, V_dc, AC Ripple, γ & Efficiency η)',
  vivaHeading: 'Viva Questions & Answers (Half-Wave Rectifier)',
  addReadingButton: 'Add Reading',
  printReportButton: 'Download PDF Report',
};

export const HALF_WAVE_VIVA: VivaItem[] = [
  {
    id: 1,
    question: 'What is a half-wave rectifier, and why does only half of the AC cycle appear across the load?',
    answer:
      'A half-wave rectifier uses a single p-n junction diode in series with a load resistor to convert sinusoidal AC into pulsating DC. The diode is forward-biased and conducts during the positive half-cycle, while during the negative half-cycle it is reverse-biased and blocks current completely.',
  },
  {
    id: 2,
    question: 'What is the ripple factor γ, and what is its ideal value for an unfiltered half-wave rectifier?',
    answer:
      'The ripple factor γ = V_r(rms) / V_dc = √((V_rms(out) / V_dc)² − 1) measures how much unwanted AC fluctuation remains relative to the useful DC output. For an ideal unfiltered half-wave rectifier, V_rms = V_p/2 and V_dc = V_p/π, giving γ = √((π/2)² − 1) ≈ 1.21.',
  },
  {
    id: 3,
    question: 'What is the maximum theoretical rectification efficiency η of a half-wave rectifier, and why is it low?',
    answer:
      'The maximum theoretical efficiency is η = (P_dc / P_ac) × 100% = (4 / π²) × 100% ≈ 40.6%. It is low because the diode blocks the entire negative half-cycle of input power and much of the remaining output power is still AC ripple rather than steady DC.',
  },
  {
    id: 4,
    question: 'How does connecting a shunt capacitor filter across the load reduce ripple and increase V_dc?',
    answer:
      'During the positive peak, the diode charges the capacitor nearly up to V_p. Once the AC input drops below the capacitor voltage, the diode turns off and the capacitor slowly discharges through the load resistor R_L with time constant τ = R_L C, filling the zero-volt gaps, raising V_dc close to V_p, and sharply lowering γ.',
  },
  {
    id: 5,
    question: 'What is the fundamental ripple frequency of a half-wave rectifier powered by a 50 Hz AC mains supply?',
    answer:
      'Because only one positive pulse reaches the load during each complete input cycle, the output ripple frequency equals the input AC frequency: f_ripple = f_in = 50 Hz.',
  },
  {
    id: 6,
    question: 'What is Peak Inverse Voltage (PIV) for a half-wave rectifier diode, and why does it matter?',
    answer:
      'Peak Inverse Voltage is the maximum reverse voltage the diode must safely withstand during the non-conducting negative half-cycle. For an unfiltered half-wave rectifier, PIV = V_m (and with a capacitor filter charged to V_m, PIV rises up to 2 V_m); choosing a diode with a lower rating causes reverse breakdown.',
  },
  {
    id: 7,
    question: 'Why is the measured output peak slightly smaller than the transformer secondary peak V_m = √2 V_in?',
    answer:
      'A silicon diode requires roughly 0.7 V to overcome its internal potential barrier before conducting, plus a small voltage drop across its forward dynamic resistance r_f. Therefore the load peak is approximately V_p ≈ V_m − 0.7 V.',
  },
  {
    id: 8,
    question: 'Why must you observe polarity carefully when connecting an electrolytic filter capacitor?',
    answer:
      'Electrolytic capacitors use a thin oxide dielectric layer formed only for one voltage polarity. Connecting the positive terminal to negative voltage destroys the dielectric, causing heavy reverse leakage current, heating, and possible rupture.',
  },
];

export const HALF_WAVE_REPORT: LabReportContent = {
  objective:
    'To construct a single-diode half-wave rectifier, observe input and output waveforms on a dual-trace oscilloscope with and without a 100 μF shunt capacitor filter, measure V_dc, ripple factor γ, and efficiency η across at least three distinct AC input voltages, and plot V_dc versus AC input voltage.',
  theory: [
    'A half-wave rectifier converts alternating current (AC) into unidirectional pulsating direct current (DC) using one silicon p-n junction diode D1 in series with load resistor R_L. During each positive half-cycle where v_in(t) exceeds the silicon knee (~0.7 V), D1 conducts and delivers current through R_L; during each negative half-cycle, D1 blocks current so v_out(t) = 0.',
    'For an unfiltered half-wave pulse of peak amplitude V_p = V_m − V_γ, the average DC voltage is V_dc = V_p / π and the total RMS output voltage is V_rms(out) = V_p / 2. The AC ripple component is V_r(rms) = √(V_rms(out)² − V_dc²), giving an ideal ripple factor γ = V_r(rms) / V_dc ≈ 1.21 and ideal rectification efficiency η = (P_dc / P_ac) × 100% ≈ 40.6%.',
    'Adding a shunt electrolytic capacitor C across R_L stores energy near each positive peak and discharges exponentially (τ = R_L C) through R_L during the non-conducting interval. This raises V_dc toward V_p and reduces ripple factor roughly to γ ≈ 1 / (2√3 f R_L C).',
  ],
  formula: 'V_dc = V_p / π  |  V_r(rms) = √(V_rms² − V_dc²)  |  γ = V_r(rms) / V_dc  |  η = (P_dc / P_ac) × 100%',
  apparatus: [
    'Step-down AC transformer supply (3–15 V RMS, 50 Hz) with AC mains power switch S1',
    'Silicon rectifier diode (1N4007, V_γ ≈ 0.7 V)',
    'Load resistor R_L = 1.0 kΩ',
    'Switchable electrolytic filter capacitor C = 100 μF (polarized)',
    'Dual-trace Cathode-Ray / Digital Storage Oscilloscope (CRO/DSO)',
    'Digital Multimeter (DC V and AC V ranges) and connecting leads',
  ],
  procedure: [
    'Keep the AC power switch OFF. Connect the step-down transformer secondary, silicon diode D1 (cathode band toward output), and load resistor R_L = 1.0 kΩ in series.',
    'Ensure the 100 μF capacitor filter switch is OPEN (OFF). Connect oscilloscope Channel 1 across the transformer secondary and Channel 2 across R_L with a shared common ground clip.',
    'Select an initial AC input voltage (e.g. 4.0 V RMS), verify polarity, and close the AC power switch S1.',
    'Observe the dual-trace oscilloscope showing full sine input on CH1 and positive half-wave pulses (50 Hz) on CH2.',
    'Measure DC output voltage V_dc and AC ripple voltage V_r(rms) across R_L, then compute ripple factor γ = V_r(rms) / V_dc and rectification efficiency η.',
    'Repeat measurements for at least three distinct AC input voltages (e.g. 4.0 V, 8.0 V, 12.0 V RMS) without duplicating settings.',
    'Close the 100 μF capacitor filter switch across R_L, observe how the waveform smooths out and V_dc rises while ripple plunges, and record filtered readings for comparison.',
    'Plot V_dc versus AC input voltage V_in (RMS), evaluate mean ripple factor, efficiency, and percentage errors, then switch AC power OFF.',
  ],
  discussion: [
    'In unfiltered half-wave operation, DC output voltage V_dc rises linearly with AC input voltage V_in (offset slightly by the ~0.7 V silicon diode threshold), while ripple factor stays close to the theoretical 1.21 and efficiency remains just under 40.6% due to diode forward resistance.',
    'Connecting the 100 μF shunt capacitor filter dramatically smooths the 50 Hz pulsating output, cutting ripple factor by more than 90% and lifting V_dc close to the peak input voltage.',
  ],
  precautions: [
    'ALWAYS START WITH AC POWER OFF: Keep mains power switch S1 OFF while building the circuit, checking diode orientation, or connecting the capacitor.',
    'CHECK DIODE AND CAPACITOR POLARITY: Ensure the diode cathode band faces the positive output rail and the electrolytic capacitor (+) lead connects strictly to the positive node.',
    'USE COMMON OSCILLOSCOPE GROUND: Connect both Channel 1 and Channel 2 ground clips to the exact same bottom return node to avoid shorting out the diode.',
    'DO NOT EXCEED DIODE PIV OR CAPACITOR VOLTAGE RATING: Keep secondary peak voltage well below the voltage ratings of both the 1N4007 diode and the electrolytic capacitor.',
    'DISCHARGE THE FILTER CAPACITOR BEFORE DISMANTLING: Switch AC power OFF and let the 100 μF capacitor discharge through R_L before disconnecting leads.',
  ],
};
