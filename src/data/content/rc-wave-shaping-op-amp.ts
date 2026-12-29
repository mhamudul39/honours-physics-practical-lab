import type { LabReportContent, VivaItem } from '../sharedTexts';

export const RC_WAVE_TEXTS = {
  title: 'RC Wave Shaping and Op-Amp',
  subtitle: 'Differentiator and Integrator Wave Shaping with RC Networks and IC 741 Op-Amp',
  objective:
    'To study square-wave shaping using passive RC differentiator (C–R high-pass) and RC integrator (R–C low-pass) networks coupled with an IC 741 operational amplifier stage, measure frequency, input amplitude, output amplitude, and time constant τ = RC across different τ/T ratios, and verify the exact conditions for good differentiation (τ ≪ T) and good integration (τ ≫ T).',
} as const;

export const RC_WAVE_PRECAUTIONS: string[] = [
  'Keep the dual ±12 V DC op-amp supply and function generator output switched OFF while assembling or modifying the RC circuit.',
  'Verify the square-wave input frequency f and peak amplitude V_in on CH1 of the oscilloscope before connecting CH2 to the shaped output.',
  'Check the nominal resistor R and capacitor C values (and avoid electrolytic polarized capacitors for bipolar AC square waves) so τ = RC is accurate.',
  'Ensure the oscilloscope CH1 and CH2 probes are set to DC coupling with identical ground references so low-frequency tilt and DC offsets are not distorted.',
  'Keep peak output voltage below the IC 741 saturation rails (±12 V); reduce V_in if differentiator spikes clip flat at the top or bottom.',
  'Take at least 3–4 distinct readings spanning small, moderate, and large τ/T ratios under the same circuit mode to demonstrate the wave-shaping transition cleanly.',
];

export const RC_WAVE_REPORT: LabReportContent = {
  objective: RC_WAVE_TEXTS.objective,
  theory: [
    'An RC wave-shaping network alters the shape of a periodic square wave of period T = 1/f according to the ratio of its time constant τ = RC to the signal period T.',
    'In a C–R high-pass differentiator (output across R), each ±2 V_in edge produces a steady-state exponential spike with peak V_out(peak) = 2 V_in / (1 + e^(−T/2τ)). Good differentiation (sharp spikes) occurs when τ ≪ T (τ/T ≤ 0.10).',
    'In an R–C low-pass integrator (output across C), the capacitor charges and discharges toward ±V_in with steady-state peak V_out(peak) = V_in · tanh(T / 4τ). Good integration (linear triangular wave) occurs when τ ≫ T (τ/T ≥ 1.00, ideal ≥ 5.0).',
    'Coupling the RC network to an IC 741 op-amp buffer (0°) or inverting active stage (180°) eliminates oscilloscope load effects while limiting output swing to the ±12 V supply rails.',
  ],
  formula:
    'τ = R·C  |  T = 1/f  |  Differentiator: V_out = 2V_in / (1 + e^(−T/2τ))  |  Integrator: V_out = V_in·tanh(T/4τ)',
  apparatus: [
    'Function generator (square wave, 50 Hz – 10 kHz, 0.5 – 10 V peak)',
    'Resistors R (1 kΩ – 100 kΩ) and non-polarized capacitors C (1 nF – 500 nF)',
    'IC 741 Operational Amplifier with ±12 V dual DC power supply',
    'Dual-trace oscilloscope (CH1 input square wave, CH2 shaped output waveform)',
    'Breadboard and shielded BNC connecting leads',
  ],
  procedure: [
    'Assemble either the C–R differentiator or R–C integrator network on the breadboard and connect its output to the IC 741 op-amp buffer or inverting stage with ±12 V power OFF.',
    'Connect the function generator square wave to both the circuit input and oscilloscope CH1, and connect the op-amp output to CH2 (DC coupled, common ground).',
    'Switch ON the ±12 V op-amp power supply and function generator, set initial R, C, frequency f, and input amplitude V_in, and verify an unclipped square wave on CH1.',
    'Observe the shaped waveform on CH2, measure the peak output amplitude V_out, calculate τ = RC, T = 1/f, and τ/T, and record the reading.',
    'Repeat for at least 3–4 distinct combinations of f, R, and C spanning small, medium, and large τ/T ratios to observe spikes, exponential ramps, and triangular/square transitions.',
    'Compare measured V_out against theoretical V_out, evaluate the percentage error, and verify the exact τ/T condition for good differentiation or integration.',
  ],
  discussion: [
    'The dual-trace waveform plots demonstrate directly how the ratio τ/T = fRC governs square-wave shaping: sharp spikes appear for a C–R differentiator only when τ ≪ T (τ/T ≤ 0.10), while a clean linear triangular wave appears for an R–C integrator when τ ≫ T (τ/T ≥ 1.00, ideal ≥ 5.0).',
    'Adding an IC 741 op-amp voltage follower or inverting stage isolates the passive RC network from oscilloscope loading, keeping measured output amplitudes closely aligned with the exact steady-state RC equations.',
  ],
  precautions: RC_WAVE_PRECAUTIONS,
};

export const RC_WAVE_VIVA: VivaItem[] = [
  {
    id: 1,
    question: 'What is the time constant τ of an RC wave-shaping network and what does it represent physically?',
    answer:
      'The time constant is τ = R × C (seconds). Physically, it is the time required for a charging capacitor to reach 63.2% of its final voltage (or for a discharging capacitor/differentiator spike to decay to 36.8% of its initial value) after an abrupt step edge.',
  },
  {
    id: 2,
    question: 'What is the exact condition for a good RC differentiator when fed with a square wave of period T?',
    answer:
      'Good differentiation requires τ ≪ T (practically τ ≤ 0.1 T, or T / τ ≥ 10). Under this condition, the capacitor charges almost completely within a small fraction of each half-cycle, so the voltage across R drops rapidly to zero and forms sharp positive and negative spikes at the square-wave edges.',
  },
  {
    id: 3,
    question: 'What is the exact condition for a good RC integrator driven by a square wave of period T?',
    answer:
      'Good integration requires τ ≫ T (practically τ ≥ T, and ideally τ ≥ 5 T to 10 T). Because the capacitor can only charge a small fraction of the way toward ±V_in during each half-cycle T/2, the exponential curve stays on its initial linear slope and produces a clean triangular waveform.',
  },
  {
    id: 4,
    question: 'Why can the peak output voltage of an RC differentiator reach nearly 2 V_in (twice the input peak amplitude)?',
    answer:
      'When a symmetric square wave switches instantaneously from −V_in to +V_in, the total voltage step is ΔV = 2 V_in. Since the voltage across a capacitor cannot change instantaneously, the entire 2 V_in jump appears immediately across resistor R, giving V_out(peak) = 2 V_in / (1 + e^(−T/2τ)) → 2 V_in for τ ≪ T.',
  },
  {
    id: 5,
    question: 'Why is an operational amplifier (IC 741) stage paired with the passive RC wave-shaping network?',
    answer:
      'An op-amp voltage follower (buffer) provides very high input impedance and very low output impedance, preventing the oscilloscope or downstream load from loading the RC network and altering τ = RC. An inverting active op-amp stage additionally provides controlled gain or 180° phase inversion.',
  },
  {
    id: 6,
    question: 'What happens to an RC differentiator output if τ is made much larger than the square-wave period T?',
    answer:
      'When τ ≫ T, the capacitor barely charges during each half-cycle, so the voltage across R scarcely decays. Instead of sharp spikes, the output passes through as an almost unchanged (only slightly tilted) square wave of amplitude ≈ V_in.',
  },
  {
    id: 7,
    question: 'Why does the output amplitude of an RC integrator decrease as the input frequency f increases?',
    answer:
      'For an integrator, V_out(peak) = V_in · tanh(T / 4τ) ≈ V_in / (4 f R C) when τ ≫ T. At higher frequency f, each half-period T/2 is shorter, giving the capacitor less time to charge and linearly reducing the triangular peak amplitude inversely with frequency.',
  },
  {
    id: 8,
    question: 'What happens if the theoretical differentiator spike exceeds the IC 741 ±12 V supply rails?',
    answer:
      'The op-amp enters output saturation and clips the spike flat near ±12 V (slightly less in real IC 741 hardware), distorting the true peak height and causing the measured amplitude to deviate from the ideal unsaturated formula.',
  },
];
