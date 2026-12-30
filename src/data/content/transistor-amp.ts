import type { LabReportContent, VivaItem } from '../sharedTexts';

export const TRANSISTOR_AMP_TEXTS = {
  title: 'Transistor Amplifier',
  subtitle: 'Common-Emitter RC-Coupled Voltage Amplifier · Frequency Response · −3 dB Bandwidth',
  objective:
    'Measure the voltage gain A_v = V_out / V_in of a Common-Emitter RC-coupled silicon NPN transistor amplifier across at least five distinct frequencies from low audio to high frequency, observe the 180° phase inversion between input and output, and determine the mid-band gain A_mid and −3 dB bandwidth BW = f_H − f_L.',
  apparatusHeading:
    'Labelled Apparatus Setup (Signal Generator, Coupling Capacitors, +12 V DC Supply, Bias Network, BC547 Transistor & Dual-Trace Oscilloscope)',
  tableHeading: 'Observation Table (Frequency Response: f, V_in, V_out, A_v & Gain in dB)',
  vivaHeading: 'Viva Questions & Answers (Transistor Amplifier)',
  addReadingButton: 'Add Reading',
  printReportButton: 'Download PDF Report',
};

export const TRANSISTOR_AMP_VIVA: VivaItem[] = [
  {
    id: 1,
    question: 'Why does a Common-Emitter (CE) transistor amplifier produce a 180° phase shift between input and output voltages?',
    answer:
      'During the positive half-cycle of the input signal, base-emitter voltage and base current increase, which increases collector current I_C. Because V_out = V_CC − I_C R_C, a larger voltage drop across R_C pulls the collector voltage down, producing a negative output half-cycle (180° phase inversion).',
  },
  {
    id: 2,
    question: 'What is the role of the input and output coupling capacitors (C_in and C_out) in an RC-coupled amplifier?',
    answer:
      'Coupling capacitors block DC bias voltages from leaking into the signal generator or load while offering low reactance to AC signals so the audio signal passes cleanly into the base and out of the collector.',
  },
  {
    id: 3,
    question: 'Why is an emitter bypass capacitor C_E connected in parallel with the emitter resistor R_E?',
    answer:
      'Resistor R_E stabilizes the DC Q-point against temperature drift, but if left unbypassed it introduces negative AC feedback that sharply reduces voltage gain. Placing C_E in parallel shorts AC signals to ground around R_E so the amplifier achieves high mid-band voltage gain.',
  },
  {
    id: 4,
    question: 'Why does the voltage gain of an RC-coupled amplifier drop at very low frequencies?',
    answer:
      'Capacitive reactance X_C = 1 / (2πfC) increases as frequency f decreases. At low frequencies, C_in, C_out, and C_E drop a significant share of the AC signal voltage, causing overall gain to fall below the mid-band plateau.',
  },
  {
    id: 5,
    question: 'Why does the voltage gain fall off at very high frequencies?',
    answer:
      'At high frequencies, internal transistor junction capacitances (base-emitter and collector-base Miller capacitance) and stray wiring capacitances act like low-reactance paths to ground, shunting part of the AC signal away and reducing gain.',
  },
  {
    id: 6,
    question: 'How are the lower cutoff frequency f_L, upper cutoff frequency f_H, and bandwidth BW defined?',
    answer:
      'The cutoff (half-power) frequencies f_L and f_H are the frequencies where voltage gain drops to 1 / √2 ≈ 0.707 of the mid-band gain A_mid (a drop of −3 dB, where output power is halved). The amplifier bandwidth is BW = f_H − f_L.',
  },
  {
    id: 7,
    question: 'Why must the AC input signal amplitude V_in be kept small (for example 10–30 mV)?',
    answer:
      'Because the amplifier multiplies V_in by roughly 80×, an input signal that is too large drives the collector voltage toward +12 V (cutoff) or near 0 V (saturation), causing flat-topped waveform clipping and invalid gain readings.',
  },
  {
    id: 8,
    question: 'Why is voltage-divider biasing (R1, R2, R_E) preferred for a CE amplifier stage?',
    answer:
      'Voltage-divider biasing makes the DC operating point (Q-point) nearly independent of variations in transistor current gain β and temperature, keeping the quiescent collector voltage centred near V_CC / 2 for maximum undistorted output swing.',
  },
];

export const TRANSISTOR_AMP_REPORT: LabReportContent = {
  objective:
    'To study the frequency response of a Common-Emitter RC-coupled silicon NPN transistor amplifier, measure its voltage gain A_v = V_out / V_in across at least five distinct frequencies, observe 180° phase inversion, and determine its mid-band gain A_mid and −3 dB bandwidth BW = f_H − f_L.',
  theory: [
    'In a single-stage Common-Emitter (CE) RC-coupled amplifier, voltage-divider resistors R1 and R2 together with emitter resistor R_E establish a stable DC quiescent Q-point in the middle of the active region of the NPN transistor (BC547) powered by +12 V DC.',
    'A small AC input signal V_in is coupled to the base through capacitor C_in, while emitter bypass capacitor C_E shorts AC signals around R_E for maximum mid-band voltage gain A_v = V_out / V_in (approximately 80 in the mid-band), with a 180° phase inversion between V_in and V_out.',
    'Across frequency, gain follows a band-pass response: coupling and bypass capacitors cause roll-off below the lower −3 dB cutoff f_L, mid-band gain stays flat near A_mid, and internal junction capacitances cause roll-off above the upper −3 dB cutoff f_H. At both half-power frequencies, A_v = 0.707 × A_mid (−3 dB), and bandwidth is BW = f_H − f_L.',
  ],
  formula: 'A_v = V_out / V_in  |  Gain (dB) = 20 log₁₀(A_v)  |  A_(-3 dB) = 0.707 × A_mid  |  BW = f_H − f_L',
  apparatus: [
    'Silicon NPN transistor (BC547) in Common-Emitter RC-coupled amplifier circuit',
    'Voltage-divider bias and load resistors (R1, R2, R_C, R_E) and coupling/bypass capacitors (C_in, C_out, C_E)',
    'Regulated +12 V DC power supply with power switch S1',
    'Audio signal generator (20 Hz to 500 kHz, Sine/Triangle wave, 10–40 mV amplitude)',
    'Dual-trace Cathode Ray Oscilloscope (CRO) for simultaneous V_in and V_out observation',
  ],
  procedure: [
    'Keep DC power switch S1 OFF while inspecting the Common-Emitter RC-coupled amplifier circuit and verifying electrolytic capacitor polarity and transistor pinout.',
    'Connect the signal generator to the input capacitor C_in and attach oscilloscope Channel 1 to V_in and Channel 2 to V_out with a shared ground clip.',
    'Set a small undistorted input signal (such as 20 mV peak sine wave at 1 kHz) and switch +12 V DC power ON.',
    'Confirm clean amplification and 180° phase inversion on the dual-trace oscilloscope without waveform clipping.',
    'Keep V_in constant and sweep frequency across low-frequency (20–300 Hz), mid-band (1–20 kHz), and high-frequency (60–500 kHz) bands, recording V_in, V_out, and A_v = V_out / V_in at five or more distinct frequencies.',
    'Plot voltage gain A_v versus frequency on a logarithmic frequency axis, mark the 0.707 × A_mid (−3 dB) line to find f_L, f_H, and bandwidth BW = f_H − f_L, then switch DC power OFF.',
  ],
  discussion: [
    'The measured frequency response confirms three distinct regions: low-frequency roll-off dominated by coupling/bypass capacitors, a flat mid-band plateau near A_mid ≈ 80, and high-frequency roll-off governed by transistor junction capacitances.',
    'Dual-trace oscilloscope waveforms clearly show the characteristic 180° phase inversion of the Common-Emitter topology whenever the input amplitude stays within linear limits.',
  ],
  precautions: [
    'START WITH DC POWER OFF: Keep switch S1 OFF while checking resistor values, transistor pins, and electrolytic capacitor polarity.',
    'KEEP INPUT AMPLITUDE SMALL: Use 10–30 mV peak input so the amplified output waveform stays unclipped in the linear active region.',
    'MAINTAIN CONSTANT V_in ACROSS FREQUENCIES: Re-check the input amplitude on Channel 1 whenever changing generator frequency.',
    'MATCH UNITS BEFORE DIVIDING: Convert mV and V to the same unit before calculating A_v = V_out / V_in.',
    'SPAN ALL THREE FREQUENCY BANDS: Take readings across low, mid-band, and high frequencies so both −3 dB cutoff points f_L and f_H are clearly captured.',
  ],
};
