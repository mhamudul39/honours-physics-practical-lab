import type { LabReportContent, VivaItem } from '../sharedTexts';

export const PHASE_SHIFT_TEXTS = {
  objective:
    'To measure the sinusoidal output period T and frequency f = 1 / T of an RC phase-shift oscillator for several values of feedback resistance R and capacitance C, plot measured frequency f versus 1 / (R C), and verify the oscillation formula f = 1 / (2π R C √6).',
  formulaBanner:
    'f_measured = 1 / T   |   f_theory = 1 / (2π R C √6)   |   Slope of f vs 1/(RC) = 1 / (2π √6)',
};

export const PHASE_SHIFT_PRECAUTIONS: string[] = [
  'Use closely matched resistor (R) and capacitor (C) values across all three RC ladder sections so each stage contributes equal phase shift and the √6 factor holds accurately.',
  'Adjust the inverting amplifier feedback gain slightly above the Barkhausen threshold (|A_v| ≥ 29) so oscillations start reliably without severe square-wave clipping.',
  'Always switch OFF the DC power supply before swapping resistors or capacitors in the 3-section RC feedback network.',
  'Measure the output waveform period T across a clean, stable sinusoidal cycle on the oscilloscope using an appropriate timebase scale.',
  'Avoid using extremely low R values that overload the op-amp or transistor output stage, or very high R values where input bias impedance loads the final RC section.',
  'Record at least 3–5 well-spaced combinations of R and C so the linear graph of f versus 1/(RC) determines the slope accurately.',
];

export const PHASE_SHIFT_VIVA: VivaItem[] = [
  {
    id: 1,
    question: 'What is the Barkhausen criterion for sustained sinusoidal oscillations?',
    answer:
      'For sustained oscillations, the total phase shift around the closed feedback loop must be 0° (or 360°), and the magnitude of the loop gain |Aβ| must equal unity (1). Practically, |Aβ| is set slightly greater than 1 for startup and stabilized to 1 at steady amplitude.',
  },
  {
    id: 2,
    question: 'Why are at least three RC sections required in an RC phase-shift oscillator?',
    answer:
      'A single RC section can produce a maximum phase shift strictly less than 90° (approaching 90° only at infinite attenuation). Three cascaded RC sections easily achieve the required 180° feedback phase shift (approximately 60° per section) at a finite attenuation factor of 1/29.',
  },
  {
    id: 3,
    question: 'How is the total 360° loop phase shift obtained in an RC phase-shift oscillator?',
    answer:
      'The inverting amplifier (inverting op-amp or common-emitter transistor stage) provides 180° of phase inversion, and the three-section RC feedback ladder provides the remaining 180° at the unique oscillation frequency f = 1 / (2π R C √6).',
  },
  {
    id: 4,
    question: 'Why must the inverting amplifier voltage gain |A_v| be at least 29?',
    answer:
      'At the frequency where the three identical cascaded RC sections produce 180° phase shift, the network attenuation factor is β = 1/29. To satisfy the Barkhausen loop gain condition |Aβ| ≥ 1, the amplifier gain must be at least |A_v| = 1/β = 29.',
  },
  {
    id: 5,
    question: 'Where does the √6 factor in f = 1 / (2π R C √6) come from?',
    answer:
      'Writing the transfer function of three cascaded identical high-pass RC sections gives an imaginary term proportional to (1 − 6 / (ωRC)²). Setting the imaginary part to zero for exact 180° phase shift yields ωRC = 1/√6, or f = 1 / (2π R C √6).',
  },
  {
    id: 6,
    question: 'What happens to the output waveform if the amplifier gain is set much larger than 29?',
    answer:
      'Excess loop gain drives the amplifier rapidly into its positive and negative supply rails, distorting the clean sine wave into a clipped waveform approaching a square wave and slightly shifting the oscillation frequency.',
  },
  {
    id: 7,
    question: 'Why are RC phase-shift oscillators mainly used at audio and low frequencies rather than RF?',
    answer:
      'At radio frequencies (MHz), the required R and C values become comparable to stray wiring and junction capacitances, and amplifier phase lag plus limited slew rate degrade stability; LC or crystal oscillators are preferred at RF.',
  },
  {
    id: 8,
    question: 'What does the slope of the graph of measured frequency f against 1 / (R C) represent?',
    answer:
      'Since f = [1 / (2π √6)] · [1 / (R C)], the graph of f versus 1/(RC) is a straight line through the origin whose slope equals the dimensionless theoretical constant 1 / (2π √6) ≈ 0.06497.',
  },
];

export const PHASE_SHIFT_REPORT: LabReportContent = {
  objective: PHASE_SHIFT_TEXTS.objective,
  theory: [
    'An RC phase-shift oscillator consists of an inverting amplifier providing 180° phase shift connected in a closed loop with three identical cascaded RC networks that contribute an additional 180° phase shift at one unique frequency.',
    'Applying Kirchhoff loop analysis to three identical RC sections shows that the feedback transfer ratio becomes real and negative (β = −1/29) when ω R C = 1 / √6, which defines the oscillation frequency f = 1 / (2π R C √6).',
    'By varying R and C across several combinations, measuring the output sine wave period T on an oscilloscope, and plotting f = 1 / T versus 1 / (R C), the linear slope directly verifies the theoretical constant 1 / (2π √6).',
  ],
  formula: 'f = 1 / (2π R C √6),   f_measured = 1 / T',
  apparatus: [
    'Inverting op-amp (741) or common-emitter NPN transistor amplifier stage',
    'Three matched RC phase-shift feedback sections (variable R and C decade boxes)',
    'Regulated DC power supply (±12 V for op-amp or +12 V for BJT stage)',
    'Cathode-ray / digital storage oscilloscope (CRO/DSO) with calibrated timebase',
  ],
  procedure: [
    'Inspect the inverting amplifier and three-section RC feedback ladder with DC power switched OFF.',
    'Select matched values of R (kΩ) and C (nF) for all three RC sections.',
    'Switch ON the DC supply and observe the self-starting sinusoidal waveform on the oscilloscope.',
    'Measure the waveform period T accurately on the oscilloscope timebase and compute measured frequency f = 1 / T.',
    'Repeat for at least 3–5 distinct (R, C) combinations, plot f against 1 / (R C), determine the best-fit slope, and compare against 1 / (2π √6).',
  ],
  discussion: [
    'The measured oscillation frequencies scale linearly with 1 / (R C), confirming the inverse proportionality to the RC time constant.',
    'Minor percentage deviations arise from finite resistor/capacitor tolerances, loading of the final RC section by the inverting input resistor, and oscilloscope period reading precision.',
  ],
  precautions: PHASE_SHIFT_PRECAUTIONS,
};
