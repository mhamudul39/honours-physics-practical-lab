import type { LabReportContent, VivaItem } from '../sharedTexts';

export const AF_AMPLIFIER_TEXTS = {
  objective:
    'To measure the voltage gain A_v = V_out / V_in and frequency response (gain in dB versus log frequency) of a common-emitter audio-frequency (AF) transistor amplifier across low, midband, and high frequencies, and determine its midband gain, −3 dB cutoff frequencies (f_L and f_H), and bandwidth.',
  formulaBanner:
    'A_v = V_out / V_in   |   Gain (dB) = 20 log₁₀(A_v)   |   BW = f_H − f_L (at −3 dB)',
};

export const AF_AMPLIFIER_PRECAUTIONS: string[] = [
  'Keep the input sine-wave amplitude V_in small (typically 10–30 mV) so the transistor stays in its linear active region and the output waveform shows zero clipping or distortion.',
  'Verify the DC operating point (Q-point) with no AC signal before connecting the function generator, and always keep the DC supply OFF while wiring the circuit.',
  'Keep V_in strictly constant whenever sweeping the signal generator frequency, or re-read V_in at every frequency step so A_v = V_out / V_in remains accurate.',
  'Connect both oscilloscope channel grounds (input and output probes) strictly to the common emitter ground bus to prevent short-circuiting the emitter or collector.',
  'Take closely spaced readings near the low-frequency and high-frequency roll-off knees so the −3 dB cutoff frequencies f_L and f_H can be interpolated accurately on the semi-log graph.',
  'Ensure the emitter bypass capacitor C_E and coupling capacitors C_1, C_2 are wired with correct DC polarity when using electrolytic capacitors.',
];

export const AF_AMPLIFIER_VIVA: VivaItem[] = [
  {
    id: 1,
    question: 'Why is the common-emitter (CE) configuration preferred for an audio-frequency voltage amplifier?',
    answer:
      'A common-emitter amplifier provides both high voltage gain and high current gain (hence high power gain) with moderate input and output impedances, making it ideal for audio-frequency amplification stages.',
  },
  {
    id: 2,
    question: 'Why does the voltage gain of an RC-coupled AF amplifier drop at low frequencies?',
    answer:
      'At low frequencies the reactances of the input/output coupling capacitors (C_1, C_2) and the emitter bypass capacitor (C_E) increase as X_C = 1 / (2πfC). The coupling capacitors drop part of the signal voltage, and incomplete emitter bypassing introduces negative feedback that reduces gain.',
  },
  {
    id: 3,
    question: 'Why does the voltage gain fall off at high frequencies?',
    answer:
      'At high frequencies the internal transistor junction capacitances (collector-base Miller capacitance and base-emitter capacitance) and stray wiring capacitances present low shunt reactance across the signal path, bypassing high-frequency AC current to ground.',
  },
  {
    id: 4,
    question: 'What is the physical significance of the −3 dB cutoff frequencies f_L and f_H?',
    answer:
      'At the −3 dB points, the voltage gain drops to 1/√2 (≈ 70.7%) of the midband voltage gain A_v0, which corresponds to the output AC power falling to exactly half (50%) of the midband power. Hence f_L and f_H are called half-power frequencies.',
  },
  {
    id: 5,
    question: 'Why is the frequency response plotted on a logarithmic frequency axis with gain in decibels (dB)?',
    answer:
      'Audio amplifiers span several decades of frequency (from ~20 Hz to >100 kHz). A logarithmic frequency axis displays all decades evenly, while decibels (20 log₁₀ A_v) convert wide gain ratios into compact linear shifts where −3 dB directly marks the half-power bandwidth.',
  },
  {
    id: 6,
    question: 'What is the phase relationship between input voltage V_in and output voltage V_out in a CE AF amplifier?',
    answer:
      'In the midband region, the output voltage V_out at the collector is 180° out of phase with the input voltage V_in at the base, because an increase in base voltage increases collector current and lowers V_C = V_CC − I_C R_C.',
  },
  {
    id: 7,
    question: 'What is the function of the emitter bypass capacitor C_E and what happens if it is removed?',
    answer:
      'C_E provides a low-impedance AC path from the emitter to ground so the stabilizing DC emitter resistor R_E does not reduce AC gain. Removing C_E introduces strong negative AC feedback, sharply lowering voltage gain while widening bandwidth and improving linearity.',
  },
  {
    id: 8,
    question: 'What happens if the input AC signal V_in is made too large?',
    answer:
      'Excessive input drive pushes the transistor alternately into saturation and cutoff on positive and negative half-cycles, causing visible peak clipping (harmonic distortion) on the oscilloscope and invalidating small-signal linear gain measurements.',
  },
];

export const AF_AMPLIFIER_REPORT: LabReportContent = {
  objective: AF_AMPLIFIER_TEXTS.objective,
  theory: [
    'A single-stage RC-coupled common-emitter (CE) audio-frequency amplifier uses voltage-divider bias (R_1, R_2) and an emitter resistor R_E bypassed by C_E to establish a thermally stable Q-point in the active region.',
    'An AC sine wave from the function generator is fed to the base through input coupling capacitor C_1, and the amplified, 180°-inverted output signal is extracted from the collector through coupling capacitor C_2.',
    'Across the flat midband range, coupling and bypass reactances are negligible and shunt junction capacitances are open, yielding nearly constant voltage gain A_v0. Below the lower cutoff frequency f_L and above the upper cutoff frequency f_H, the gain drops by 3 dB (to 0.707 A_v0), defining the amplifier bandwidth BW = f_H − f_L.',
  ],
  formula:
    'A_v = V_out / V_in,   Gain (dB) = 20 log₁₀(A_v),   f_L & f_H at Gain_mid − 3 dB,   Bandwidth BW = f_H − f_L',
  apparatus: [
    'NPN silicon audio transistor stage (common-emitter voltage-divider bias)',
    'Regulated +12 V DC power supply',
    'Audio-frequency function generator (20 Hz – 200 kHz sine wave)',
    'Dual-channel cathode-ray / digital storage oscilloscope (CRO/DSO)',
    'Coupling capacitors C_1, C_2, emitter bypass capacitor C_E, and bias resistors R_1, R_2, R_C, R_E',
  ],
  procedure: [
    'Connect the CE AF amplifier circuit with DC power OFF, confirming polarity of electrolytic coupling and bypass capacitors.',
    'Switch ON the +12 V DC supply and verify that the transistor is biased in the linear active region.',
    'Set the function generator to a small unclipped sine wave (e.g. V_in = 20 mV at 1 kHz) and verify clean inverted output on the oscilloscope.',
    'Sweep the input frequency from low audio frequencies (20 Hz) through midband (1–10 kHz) to high frequencies (100–200 kHz), recording f, V_in, and V_out at each step.',
    'Compute A_v = V_out / V_in and Gain (dB) = 20 log₁₀(A_v) for every reading, plot Gain (dB) versus log₁₀(f), and determine midband gain, f_L, f_H, and bandwidth BW = f_H − f_L.',
  ],
  discussion: [
    'The measured semi-log frequency response confirms a flat midband plateau bounded by first-order low-frequency and high-frequency roll-off regions.',
    'Small discrepancies between measured and nominal cutoff frequencies arise from finite reading spacing around the −3 dB knees, capacitor tolerances, and oscilloscope reading resolution.',
  ],
  precautions: AF_AMPLIFIER_PRECAUTIONS,
};
