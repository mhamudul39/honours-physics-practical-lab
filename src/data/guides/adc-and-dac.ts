import { ExperimentLearningGuide } from '../guideShared';

export const ADC_DAC_LEARNING_GUIDE: ExperimentLearningGuide = {
  instruments: [
    {
      id: 'adcdac-core',
      partKey: 'converterCore',
      banglaName: '',
      englishName: '4-Bit R-2R Ladder DAC & 4-Bit Flash / SAR ADC Core',
      whatItDoes:
        'Weights four binary inputs through a precision R-2R resistor ladder and op-amp buffer to produce V_out (DAC), or quantizes an analog input V_in into 16 discrete 4-bit codes (ADC).',
      howToUse:
        'Observe the active R-2R weighted branches in DAC mode or the staircase quantizer level in ADC mode as inputs change.',
      commonMistakes:
        'Mixing DAC and ADC readings or changing V_ref mid-run without clearing the observation table.',
      beforeStarting: 'Confirm the converter power supply is OFF and check the selected mode and V_ref.',
    },
    {
      id: 'adcdac-in',
      partKey: 'inputStage',
      banglaName: '',
      englishName: '4-Bit Binary Switches (B₃–B₀) / Variable Analog Source (V_in)',
      whatItDoes:
        'Applies digital words 0000₂–1111₂ (decimal 0–15) to the DAC ladder, or supplies a smooth DC voltage V_in (0 to V_ref) to the ADC input.',
      howToUse:
        'Set at least 3–6 well-spaced digital codes (DAC) or analog voltages (ADC) spanning the full range so linear regression accurately determines 1 LSB.',
      commonMistakes:
        'Testing only adjacent codes near zero, which magnifies measurement noise on the slope.',
      beforeStarting: 'Set initial input to 0000₂ (DAC) or 0.00 V (ADC) to check zero-scale alignment.',
    },
    {
      id: 'adcdac-out',
      partKey: 'outputStage',
      banglaName: '',
      englishName: 'Digital Voltmeter (DVM) / 4-Bit LED Output Display (D₃–D₀)',
      whatItDoes:
        'Reads the DAC analog output voltage V_out to 0.0001 V precision, or displays the quantized 4-bit binary word D₃D₂D₁D₀ on four LEDs in ADC mode.',
      howToUse:
        'Record the full four-decimal DVM reading in DAC mode, or read D₃ (MSB) through D₀ (LSB) from top to bottom in ADC mode.',
      commonMistakes:
        'Rounding V_out to one decimal place, which obscures the 1 LSB step size and small ladder deviations.',
      beforeStarting: 'Verify the DVM reads 0.0000 V and all LEDs are OFF before energizing.',
    },
    {
      id: 'adcdac-vref',
      partKey: 'vrefRail',
      banglaName: '',
      englishName: 'Precision Reference Voltage Rail (V_ref = +5.0 V / +8.0 V)',
      whatItDoes:
        'Establishes the exact conversion scale so each digital step corresponds to 1 LSB = V_ref / 16.',
      howToUse:
        'Choose either +5.0 V or +8.0 V before starting a run and keep it unchanged across all recorded points.',
      commonMistakes:
        'Applying an ADC input V_in above V_ref, which saturates the output at 1111₂.',
      beforeStarting: 'Confirm V_ref matches the value noted in your observation table.',
    },
    {
      id: 'adcdac-psu',
      partKey: 'powerSupply',
      banglaName: '',
      englishName: 'Regulated Converter Power Supply (+5 V / ±12 V)',
      whatItDoes:
        'Powers the logic switches, precision reference regulator, op-amp buffer, and comparator stages.',
      howToUse:
        'Switch ON before recording voltages or digital codes, and turn OFF when resetting or changing hardware connections.',
      commonMistakes:
        'Attempting to log DVM or ADC LED states while power is OFF.',
      beforeStarting: 'Ensure the power supply starts OFF.',
    },
  ],
  steps: [
    {
      stepNumber: 1,
      title: 'Inspect R-2R Ladder & Reference Rail with Power OFF',
      instruction:
        'Verify the converter power supply is OFF, check the R-2R ladder and op-amp buffer connections, and select V_ref (+5.0 V or +8.0 V).',
      highlightPartKey: 'powerSupply',
    },
    {
      stepNumber: 2,
      title: 'Switch Power ON in 4-Bit R-2R DAC Mode',
      instruction:
        'Select 4-Bit R-2R DAC mode, switch the converter power supply ON, and confirm the digital voltmeter activates.',
      highlightPartKey: 'converterCore',
    },
    {
      stepNumber: 3,
      title: 'Verify Zero-Scale Output at 0000₂',
      instruction:
        'Set binary switches B₃B₂B₁B₀ to 0000 (decimal 0), confirm V_out reads 0.0000 V, and record this baseline reading.',
      highlightPartKey: 'inputStage',
    },
    {
      stepNumber: 4,
      title: 'Measure Staircase Output Across Binary Codes 0–15',
      instruction:
        'Set multiple binary codes spanning the 4-bit range (e.g., 0001, 0100, 1000, 1100, 1111) and record the measured DVM voltage V_out at each step.',
      highlightPartKey: 'outputStage',
    },
    {
      stepNumber: 5,
      title: 'Inspect the Live Staircase Transfer Plot & Linearity',
      instruction:
        'Examine the V_out vs Digital Code D graph to verify uniform steps and linear slope matching 1 LSB = V_ref / 16.',
      highlightPartKey: 'converterCore',
    },
    {
      stepNumber: 6,
      title: 'Test 4-Bit ADC Quantization Across V_in',
      instruction:
        'Switch to 4-Bit ADC mode, vary the analog input voltage V_in smoothly between 0 V and V_ref, and observe the four output LEDs D₃–D₀ stepping from 0000₂ to 1111₂.',
      highlightPartKey: 'inputStage',
    },
    {
      stepNumber: 7,
      title: 'Record ADC Codes & Verify ±½ LSB Quantization Bound',
      instruction:
        'Record at least 3–5 distinct analog voltages V_in along with their quantized binary codes and verify that quantization error |e_q| remains within ±0.5 LSB.',
      highlightPartKey: 'outputStage',
    },
    {
      stepNumber: 8,
      title: 'Evaluate Measured Resolution, Error & Power OFF',
      instruction:
        'Compare the regression-derived 1 LSB step size against V_ref / 16 in the Result section, review percentage error, and switch the converter power supply OFF.',
      highlightPartKey: 'powerSupply',
    },
  ],
};

export default ADC_DAC_LEARNING_GUIDE;
