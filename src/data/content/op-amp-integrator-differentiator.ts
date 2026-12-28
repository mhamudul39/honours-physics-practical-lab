import { LabReportContent, VivaItem } from '../sharedTexts';

export const OPAMP_INTDIFF_TEXTS = {
  objective:
    'To study the output waveforms and frequency-dependent amplitude response of an operational amplifier (IC 741) wired as an Integrator (V_out = −(1/RC) ∫ V_in dt) and Differentiator (V_out = −RC · dV_in/dt) for square, triangle, and sinusoidal inputs, verifying Square → Triangle integration and Triangle → Square differentiation.',
  formulaBanner:
    'Integrator: V_out = −(1/RC) ∫ V_in dt  (Square → Triangle, V_out ∝ 1/f)  ·  Differentiator: V_out = −RC · dV_in/dt  (Triangle → Square, V_out ∝ f)',
};

export const OPAMP_INTDIFF_PRECAUTIONS: string[] = [
  'Check IC 741 ±15 V dual power supply connections and component polarity (resistor R and capacitor C placement) with power OFF before energizing.',
  'Use a non-polarized polyester or ceramic capacitor C (0.01 µF) so bidirectional AC currents charge and discharge symmetrically without distortion.',
  'Keep the output peak voltage safely below ±13.5 V saturation rails—avoid excessively low frequencies in the Integrator or excessively high frequencies in the Differentiator.',
  'Tie the function generator ground, ±15 V supply common, and dual-trace oscilloscope reference clips to a single common 0 V ground node.',
  'Keep the RC preset fixed throughout one observation set while varying waveform shape and input frequency f so the amplitude-frequency comparison remains consistent.',
];

export const OPAMP_INTDIFF_REPORT: LabReportContent = {
  objective: OPAMP_INTDIFF_TEXTS.objective,
  theory: [
    'An Op-Amp Integrator places resistor R at the inverting (−) input and capacitor C in the negative feedback path while grounding the non-inverting (+) terminal. Because the inverting input acts as a virtual ground, input current V_in/R flows into capacitor C, giving V_out(t) = −(1/RC) ∫ V_in(t) dt. A constant-level square wave integrates into a linear-ramp triangle wave of peak amplitude V_out = V_in / (4 f R C), while a sine wave integrates into a +90° phase-shifted cosine wave of amplitude V_in / (2π f R C).',
    'An Op-Amp Differentiator interchanges the passive elements: capacitor C is placed at the inverting (−) input and resistor R in the feedback loop. The capacitor current C (dV_in/dt) passes through feedback resistor R, producing V_out(t) = −R C (dV_in/dt). Consequently, a constant-slope triangle wave differentiates into an inverted square wave of peak amplitude V_out = 4 f R C V_in, while a sine wave differentiates into a −90° phase-shifted cosine wave of amplitude 2π f R C V_in.',
    'Because the Integrator output amplitude scales inversely with frequency (V_out ∝ 1/f) and the Differentiator output scales linearly with frequency (V_out ∝ f), plotting V_out versus frequency f alongside dual-channel waveforms simultaneously verifies both time-domain calculus and RC time-constant accuracy.',
  ],
  formula:
    'Integrator (Square → Triangle): V_out = V_in / (4 f RC)   |   Differentiator (Triangle → Square): V_out = 4 f RC V_in   |   Sine: V_out = V_in / (2π f RC) or 2π f RC V_in',
  apparatus: [
    'Operational Amplifier IC 741 mounted on breadboard / analog lab trainer',
    'Precision resistor R (10 kΩ or 20 kΩ) and non-polarized capacitor C (0.01 µF)',
    'Regulated Dual DC Power Supply (±15 V with common 0 V ground)',
    'Multi-Waveform Function Generator (Square, Triangle, Sine; 200 Hz – 5 kHz, 0.5 – 3.0 V peak)',
    'Dual-Trace Oscilloscope (CH1: Input V_in, CH2: Output V_out)',
  ],
  procedure: [
    'With the ±15 V dual power supply OFF, assemble the IC 741 Integrator with resistor R (10 kΩ) on the inverting input and capacitor C (0.01 µF) in the feedback loop.',
    'Connect the function generator to V_in and attach oscilloscope CH1 to V_in and CH2 to V_out with common grounds.',
    'Switch the ±15 V supply ON, select a Square wave input (e.g., V_in = 1.00 V peak, f = 1000 Hz), and confirm on the dual-trace oscilloscope that the output is an inverted Triangle wave.',
    'Record frequency f, V_in, V_out, and output waveform shape across multiple frequencies (e.g., 500, 1000, 2000, 4000 Hz), verifying the 1/f amplitude decay.',
    'Rewire for the Differentiator (C on input, R in feedback), apply a Triangle wave input, and confirm that CH2 produces an inverted Square wave whose amplitude rises linearly with frequency (∝ f).',
    'Also observe Sine wave inputs to verify ±90° phase shifts, then compare measured V_out and inferred RC time constant against theoretical predictions.',
  ],
  discussion: [
    'Dual-channel oscilloscope traces clearly confirm Square → Triangle waveform conversion in the Integrator and Triangle → Square conversion in the Differentiator.',
    'Measured output amplitudes closely follow the theoretical 1/f law for integration and linear f law for differentiation, yielding an empirical RC time constant matching the nominal R × C value within ~1%.',
  ],
  precautions: OPAMP_INTDIFF_PRECAUTIONS,
};

export const OPAMP_INTDIFF_VIVA: VivaItem[] = [
  {
    id: 1,
    question: 'Why does an op-amp integrator convert a square wave into a triangle wave?',
    answer:
      'During each half-cycle of a square wave, the input voltage is constant (+V_in or −V_in), so a constant current ±V_in/R charges or discharges the feedback capacitor linearly, producing straight positive and negative voltage ramps that form a triangle wave.',
  },
  {
    id: 2,
    question: 'Why does an op-amp differentiator convert a triangle wave into a square wave?',
    answer:
      'A triangle wave has a constant positive slope (+4 f V_in) on the rising edge and a constant negative slope (−4 f V_in) on the falling edge. Multiplying this constant derivative by −RC yields two alternating constant output levels—an inverted square wave.',
  },
  {
    id: 3,
    question: 'How does the output amplitude of an integrator vary with input frequency f?',
    answer:
      'The capacitive reactance X_C = 1/(2πfC) decreases as frequency increases, so the closed-loop gain magnitude falls inversely with frequency (V_out ∝ 1/f), making the integrator behave like an active low-pass filter.',
  },
  {
    id: 4,
    question: 'How does the output amplitude of a differentiator vary with input frequency f?',
    answer:
      'Because the input capacitor reactance decreases as 1/(2πfC), the differentiator gain R/X_C = 2πfRC rises linearly with frequency (V_out ∝ f), making it act like an active high-pass filter.',
  },
  {
    id: 5,
    question: 'What happens if a pure square wave is applied to an ideal op-amp differentiator?',
    answer:
      'The abrupt vertical transitions of a square wave have an extremely large derivative dV_in/dt, producing sharp alternating positive and negative voltage spikes (impulses) at every rising and falling edge.',
  },
  {
    id: 6,
    question: 'Why is a high-value resistor R_f often placed in parallel with capacitor C in a practical integrator?',
    answer:
      'At DC (f = 0), an ideal capacitor is an open circuit, so tiny op-amp input offset voltages would integrate continuously until the output saturates at ±13.5 V. A large parallel feedback resistor R_f limits DC gain and prevents drift saturation.',
  },
  {
    id: 7,
    question: 'Why is a small stabilizing resistor R_s often connected in series with the input capacitor of a practical differentiator?',
    answer:
      'An ideal differentiator amplifies high-frequency noise without bound (gain ∝ f) and can become unstable. A small series resistor R_s caps the high-frequency gain at R/R_s and prevents oscillations.',
  },
  {
    id: 8,
    question: 'What phase shift is observed between input and output when a sine wave passes through an op-amp integrator versus a differentiator?',
    answer:
      'Because V_out = −(1/RC) ∫ sin(ωt) dt = +(1/ωRC) cos(ωt), the inverting integrator introduces a +90° phase lead, whereas the inverting differentiator yields −ωRC cos(ωt), a −90° phase lag.',
  },
];
