import type { LabReportContent, VivaItem } from '../sharedTexts';

export const RADIO_RECEIVER_TEXTS = {
  objective:
    'To assemble and tune a transistor AM radio receiver, measure its demodulated audio output voltage across test carrier frequencies near and away from resonance, plot the selectivity response curve, and determine the resonant frequency f₀, −3 dB bandwidth, and quality factor Q.',
  formulaBanner:
    'f₀ = 1 / [2π √(L C)]   |   BW = f₂ − f₁ (at 0.707 V_max)   |   Q = f₀ / BW',
};

export const RADIO_RECEIVER_PRECAUTIONS: string[] = [
  'Keep the +9 V DC supply switched OFF while inspecting the ferrite-rod coil, variable capacitor, germanium diode detector, and audio transistor stage.',
  'Maintain a constant RF signal generator carrier amplitude and modulation depth throughout the selectivity sweep so V_out variations reflect tuning selectivity only.',
  'Keep the variable tuning capacitor C strictly fixed during one selectivity sweep; shifting C mid-sweep moves the resonant peak f₀ and invalidates the bandwidth measurement.',
  'Use loose inductive coupling between the RF test generator and the ferrite-rod antenna so the generator output impedance does not heavily damp the tank circuit Q factor.',
  'Take closely spaced frequency readings around the resonant peak and near the 70.7% (−3 dB) points on both sides for accurate bandwidth interpolation.',
  'Orient the ferrite-rod antenna away from fluorescent lamps and mains power transformers to minimize 50 Hz hum pickup.',
];

export const RADIO_RECEIVER_VIVA: VivaItem[] = [
  {
    id: 1,
    question: 'What is the role of the parallel LC tank circuit in an AM radio receiver?',
    answer:
      'The parallel LC tank circuit acts as a frequency-selective bandpass filter. At its resonant frequency f₀ = 1 / (2π√(LC)), its impedance is maximum, producing maximum RF signal voltage across the tank while rejecting stations at other frequencies.',
  },
  {
    id: 2,
    question: 'What does the selectivity of a radio receiver mean?',
    answer:
      'Selectivity is the ability of a receiver to accept a desired station carrier frequency while rejecting adjacent-channel stations. Higher tank quality factor Q gives a narrower −3 dB bandwidth and sharper selectivity.',
  },
  {
    id: 3,
    question: 'Why is a germanium diode (such as OA79 or 1N34A) preferred over a silicon diode in a simple AM envelope detector?',
    answer:
      'A germanium diode has a much lower forward cut-in voltage (~0.2–0.3 V compared to ~0.7 V for silicon), allowing it to demodulate weak RF broadcast signals without losing low-amplitude envelope peaks.',
  },
  {
    id: 4,
    question: 'How is the −3 dB bandwidth defined on a voltage-versus-frequency selectivity curve?',
    answer:
      'The −3 dB (half-power) frequencies f₁ and f₂ are the lower and upper frequencies where the output voltage drops to 1/√2 ≈ 0.7071 of the peak resonant output voltage V_max. The bandwidth is BW = f₂ − f₁.',
  },
  {
    id: 5,
    question: 'How is the quality factor Q of the tuned circuit related to resonant frequency and bandwidth?',
    answer:
      'Q = f₀ / BW = f₀ / (f₂ − f₁). A higher Q indicates lower energy loss per cycle in the LC tank and a sharper, narrower resonance peak.',
  },
  {
    id: 6,
    question: 'What happens to the resonant frequency f₀ if the variable tuning capacitance C is quadrupled?',
    answer:
      'Since f₀ = 1 / (2π√(LC)) is inversely proportional to √C, quadrupling C reduces the resonant tuning frequency f₀ to half of its original value.',
  },
  {
    id: 7,
    question: 'Why is an RC filter placed immediately after the detector diode?',
    answer:
      'The detector diode rectifies the modulated RF carrier into pulses. The shunt detector capacitor C_d bypasses the high-frequency RF carrier to ground while discharging slowly through R_d to follow the audio modulation envelope smoothly.',
  },
  {
    id: 8,
    question: 'What happens if the receiver selectivity bandwidth is made excessively narrow (very high Q)?',
    answer:
      'An AM signal occupies a total bandwidth of 2 f_m (both lower and upper sidebands). If the receiver −3 dB bandwidth is narrower than 2 f_m, higher audio frequencies in the sidebands are attenuated, causing muffled audio (sideband cutting).',
  },
];

export const RADIO_RECEIVER_REPORT: LabReportContent = {
  objective: RADIO_RECEIVER_TEXTS.objective,
  theory: [
    'An AM transistor radio receiver extracts a desired broadcast station from incoming electromagnetic waves using four fundamental stages: a ferrite-rod antenna coupled to a parallel LC tuning tank, a diode envelope detector, a transistor audio-frequency (AF) amplifier, and an acoustic speaker or oscilloscope output.',
    'The parallel LC tank resonates at f₀ = 1 / [2π √(L C)], presenting maximum impedance at f₀ and attenuating off-resonance frequencies according to V_out(f) = V_peak / √[1 + Q² (f/f₀ − f₀/f)²].',
    'By sweeping a constant-amplitude modulated RF test generator across frequencies below, at, and above resonance while keeping C fixed, the measured selectivity curve yields the resonant peak f₀, the lower and upper −3 dB (0.707 V_max) frequencies f₁ and f₂, the bandwidth BW = f₂ − f₁, and the loaded quality factor Q = f₀ / BW.',
  ],
  formula:
    'f₀ = 1 / [2π √(L C)],   V_(−3 dB) = 0.7071 · V_max,   BW = f₂ − f₁,   Q = f₀ / BW',
  apparatus: [
    'Ferrite-rod antenna coil (known inductance L = 200 μH or 250 μH) and variable tuning capacitor C (60–450 pF)',
    'Germanium envelope detector diode (OA79/1N34A) with RC envelope filter (R_d, C_d)',
    'Common-emitter NPN transistor audio amplifier stage and speaker / oscilloscope output',
    'Modulated AM RF test signal generator (450–1650 kHz, 1 kHz test tone)',
    'Regulated +9 V DC power supply',
  ],
  procedure: [
    'Inspect the ferrite-rod LC tank, diode detector, AF transistor amplifier, and speaker/oscilloscope connections with the +9 V DC supply OFF.',
    'Select the receiver tank coil and set the variable tuning capacitor C to a fixed dial capacitance (e.g. 125 pF).',
    'Switch ON the +9 V DC supply and couple the modulated RF test generator loosely to the antenna coil.',
    'Tune the RF test station frequency across resonance to locate the peak demodulated audio output voltage V_max, recording f and V_out at peak and across both lower and upper skirts.',
    'Plot V_out versus frequency f, draw the 0.707 V_max (−3 dB) horizontal line to find f₁ and f₂, calculate BW = f₂ − f₁ and Q = f₀ / BW, and compare f₀ with 1 / [2π √(L C)].',
  ],
  discussion: [
    'The plotted selectivity curve shows a pronounced maximum at the LC resonant frequency f₀ with symmetric roll-off skirts on either side.',
    'Minor differences between measured and theoretical f₀ or Q arise from stray coil/wiring capacitance, detector loading on the LC tank, and finite frequency step spacing around the −3 dB points.',
  ],
  precautions: RADIO_RECEIVER_PRECAUTIONS,
};
