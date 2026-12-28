import { LabReportContent, VivaItem } from '../sharedTexts';

export const ADCDAC_TEXTS = {
  objective:
    'To study and verify the transfer characteristics, step size (1 LSB resolution), linearity, and quantization error of a 4-bit R-2R Ladder Digital-to-Analog Converter (DAC) and a 4-bit Analog-to-Digital Converter (ADC).',
  formulaBanner:
    '4-Bit DAC: V_out = V_ref · D / 2⁴  ·  Resolution (1 LSB) = V_ref / 16  ·  ADC Quantization Error: |e_q| ≤ ½ LSB',
};

export const ADCDAC_PRECAUTIONS: string[] = [
  'Use precision matched resistors (R and 2R within ±1% tolerance) in the R-2R ladder network to minimize differential and integral non-linearity.',
  'Verify that the reference voltage V_ref (+5.0 V or +8.0 V) is well regulated and does not droop when all four digital switches are set to logic 1.',
  'Zero-adjust the digital voltmeter and op-amp output offset with binary input 0000 before recording DAC staircase readings.',
  'In ADC mode, never allow the analog input voltage V_in to exceed V_ref, as inputs above full scale saturate the output at 1111₂ and introduce clipping error.',
  'Switch off the converter power supply before changing between DAC and ADC configurations or adjusting the reference rail.',
];

export const ADCDAC_REPORT: LabReportContent = {
  objective: ADCDAC_TEXTS.objective,
  theory: [
    'An n-bit Digital-to-Analog Converter (DAC) translates an n-bit binary number D = Σ B_i · 2ⁱ into a proportional analog voltage V_out = V_ref · (D / 2ⁿ). The R-2R ladder architecture uses only two resistor values (R and 2R), making precision matching far easier than in a binary-weighted resistor DAC. Each increment of 1 in the digital input raises the output by one least significant bit (1 LSB = V_ref / 2ⁿ), producing a uniform staircase up to the full-scale voltage V_FS = V_ref · (2ⁿ − 1) / 2ⁿ.',
    'An n-bit Analog-to-Digital Converter (ADC) samples and quantizes a continuous analog input V_in into the nearest discrete binary code D ∈ {0, 1, …, 2ⁿ − 1}. Because continuous voltage is mapped to discrete levels spaced by Δ = V_ref / 2ⁿ, an inherent quantization error e_q = V_in − D·Δ exists, bounded by ±½ LSB within the active conversion range.',
  ],
  formula:
    'V_out = V_ref · (8B₃ + 4B₂ + 2B₁ + B₀) / 16   |   1 LSB = V_ref / 16   |   % Resolution Error = |ΔV_meas − ΔV_theory| / ΔV_theory × 100%',
  apparatus: [
    '4-Bit R-2R Ladder DAC Network with Precision Matched Resistors (R = 10 kΩ, 2R = 20 kΩ)',
    'Operational Amplifier Output Buffer / Summing Stage (IC 741 / TL081)',
    '4-Bit Flash / Successive Approximation (SAR) ADC Module with LED Output Display (D₃–D₀)',
    'Regulated Reference Voltage Supply (V_ref = +5.0 V / +8.0 V) & Variable Analog Source (V_in)',
    '4½-Digit Digital Voltmeter (DVM) and 4-Bit Binary Logic Input Switches (B₃–B₀)',
  ],
  procedure: [
    'Ensure the converter power supply is OFF, verify the R-2R ladder and op-amp buffer connections, and select the reference voltage V_ref (+5.0 V or +8.0 V).',
    'Switch power ON in 4-bit R-2R DAC mode and set all four binary input switches B₃B₂B₁B₀ to 0000 to verify a near-zero voltmeter reading.',
    'Increment the 4-bit binary input through multiple codes spanning 0000 to 1111 (at least 3–6 well-spaced codes) and record the measured analog output V_out from the digital voltmeter.',
    'Plot V_out versus Digital Input Code D to inspect the staircase transfer curve and compute the measured step size (slope ΔV_out / ΔD) and percentage error against V_ref / 16.',
    'Switch to 4-bit ADC mode, apply known analog voltages V_in between 0 V and V_ref, and record the resulting 4-bit LED digital code D₃D₂D₁D₀ and quantization error e_q.',
    'Verify that the ADC quantization error remains within ±0.5 LSB across the linear conversion range and compute the measured conversion resolution.',
  ],
  discussion: [
    'The measured 4-bit R-2R ladder DAC transfer curve exhibits a uniform staircase with linear regression slope closely matching the theoretical 1 LSB resolution V_ref / 16.',
    'Small deviations arise from finite resistor tolerance in the R-2R network, op-amp input offset voltage, and inherent ±½ LSB quantization rounding in the 4-bit ADC.',
  ],
  precautions: ADCDAC_PRECAUTIONS,
};

export const ADCDAC_VIVA: VivaItem[] = [
  {
    id: 1,
    question: 'Why is an R-2R ladder DAC preferred over a binary-weighted resistor DAC for higher bit widths?',
    answer:
      'A binary-weighted DAC requires resistors spanning a ratio of 2ⁿ⁻¹ : 1 (which becomes impractical to match accurately above 4–6 bits), whereas an R-2R ladder requires only two resistor values (R and 2R) regardless of the number of bits.',
  },
  {
    id: 2,
    question: 'What is the resolution (1 LSB) of a 4-bit DAC operating with a +5.0 V reference?',
    answer:
      'Resolution = V_ref / 2ⁿ = 5.0 / 16 = 0.3125 V per digital step.',
  },
  {
    id: 3,
    question: 'Why is the maximum full-scale output voltage of a 4-bit DAC less than V_ref?',
    answer:
      'The largest 4-bit binary code is 1111₂ = 15, so the full-scale output is V_FS = (15 / 16) · V_ref = V_ref − 1 LSB (for example, 4.6875 V when V_ref = 5.0 V).',
  },
  {
    id: 4,
    question: 'What is quantization error in an ADC, and how can it be reduced?',
    answer:
      'Quantization error is the unavoidable rounding difference between the continuous analog input V_in and its discrete digital representation D·(V_ref / 2ⁿ), bounded by ±½ LSB. It can be reduced by increasing the bit resolution n (e.g., from 4-bit to 12-bit or 16-bit).',
  },
  {
    id: 5,
    question: 'Compare a Flash ADC with a Successive Approximation Register (SAR) ADC.',
    answer:
      'A Flash ADC uses 2ⁿ − 1 parallel comparators to convert in a single clock cycle (fastest, highest hardware cost), whereas a SAR ADC uses one comparator and an internal DAC to perform a binary search over n clock cycles (compact and lower power).',
  },
  {
    id: 6,
    question: 'How many comparators are needed to build a 4-bit Flash ADC?',
    answer:
      'An n-bit Flash ADC requires 2ⁿ − 1 comparators, so a 4-bit Flash ADC needs 2⁴ − 1 = 15 comparators.',
  },
  {
    id: 7,
    question: 'What do Differential Non-Linearity (DNL) and Integral Non-Linearity (INL) measure in a DAC?',
    answer:
      'DNL measures the deviation of any single step width from the ideal 1 LSB, while INL measures the maximum deviation of the actual transfer curve from the ideal straight line across the entire input range.',
  },
  {
    id: 8,
    question: 'Why does the R-2R ladder connect into an op-amp summing/buffer stage?',
    answer:
      'The op-amp presents a high input impedance (or virtual ground) to the ladder so that external measurement loads do not alter the precision R-2R current division ratios.',
  },
];
