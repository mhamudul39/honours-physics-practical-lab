import { ExperimentLearningGuide } from '../guideShared';

export const BAND_GAP_LEARNING_GUIDE: ExperimentLearningGuide = {
  instruments: [
    {
      id: 'bg-bath',
      partKey: 'oilBath',
      banglaName: '',
      englishName: 'Heated Oil Bath / Electric Oven',
      whatItDoes:
        'Heats the immersed germanium diode uniformly from 30 °C to 80 °C while preventing rapid air drafts or temperature gradients.',
      howToUse:
        'Raise temperature in steady 10 °C steps and allow thermal equilibrium before reading the microammeter.',
      commonMistakes:
        'Heating past 85 °C or recording readings while the bath temperature is still drifting.',
      beforeStarting: 'Confirm the heater and DC bias supply start OFF at room temperature.',
    },
    {
      id: 'bg-diode',
      partKey: 'geDiode',
      banglaName: '',
      englishName: 'Reverse-Biased Germanium (Ge) Diode',
      whatItDoes:
        'Acts as the semiconductor test junction whose thermally generated minority carriers produce the reverse saturation current I_s.',
      howToUse:
        'Keep the same diode specimen immersed inside the bath throughout a complete temperature sweep.',
      commonMistakes:
        'Connecting the diode in forward bias instead of reverse bias, which causes large majority-carrier current.',
      beforeStarting: 'Verify the cathode (n-side) connects to the positive DC terminal.',
    },
    {
      id: 'bg-thermometer',
      partKey: 'thermometer',
      banglaName: '',
      englishName: 'Digital Thermometer (°C / K)',
      whatItDoes:
        'Measures the oil-bath temperature adjacent to the diode and converts it to absolute temperature T in kelvin (T = °C + 273.15).',
      howToUse:
        'Read T in kelvin for calculating 1000/T; never substitute Celsius directly into the Arrhenius equation.',
      commonMistakes:
        'Using °C instead of kelvin in 1000/T, which completely invalidates the slope and E_g.',
      beforeStarting: 'Check that the probe sits directly alongside the diode body in the bath.',
    },
    {
      id: 'bg-supply',
      partKey: 'biasSupply',
      banglaName: '',
      englishName: 'Regulated Reverse-Bias DC Supply',
      whatItDoes:
        'Applies a steady reverse voltage (e.g., 2.0 V) across the p-n junction so reverse saturation current flows cleanly.',
      howToUse:
        'Set V_R once before starting and leave it unchanged across all temperature measurements.',
      commonMistakes:
        'Changing the reverse bias voltage mid-run or applying excessive voltage near junction breakdown.',
      beforeStarting: 'Verify the supply starts in the OFF position.',
    },
    {
      id: 'bg-ammeter',
      partKey: 'microammeter',
      banglaName: '',
      englishName: 'Digital Microammeter (µA)',
      whatItDoes:
        'Measures the reverse saturation current I_s in microamperes across the full heating range.',
      howToUse:
        'Observe how I_s rises exponentially with temperature and record its steady reading at each step.',
      commonMistakes:
        'Forgetting to take the natural logarithm ln(I_s) when computing the Arrhenius slope.',
      beforeStarting: 'Confirm the microammeter reads 0.00 µA with power OFF.',
    },
  ],
  steps: [
    {
      stepNumber: 1,
      title: 'Inspect Reverse-Bias Wiring with Power OFF',
      instruction:
        'Check that the germanium diode is connected in reverse bias in series with the microammeter and immersed beside the thermometer inside the oil bath with power OFF.',
      highlightPartKey: 'geDiode',
    },
    {
      stepNumber: 2,
      title: 'Select Fixed Reverse Bias & Switch Power ON',
      instruction:
        'Set the DC reverse-bias supply to a constant voltage (2.0 V) and turn ON the power supply and oil-bath heater.',
      highlightPartKey: 'biasSupply',
    },
    {
      stepNumber: 3,
      title: 'Record Baseline Reading at 30 °C (303.15 K)',
      instruction:
        'Wait for the thermometer to stabilize at 30 °C, read the reverse saturation current I_s on the microammeter, and record the first data row.',
      highlightPartKey: 'thermometer',
    },
    {
      stepNumber: 4,
      title: 'Step Temperature Up Across 40–80 °C',
      instruction:
        'Increase the oil-bath temperature in 10 °C intervals (40, 50, 60, 70, and 80 °C), recording the stabilized I_s (µA) at each temperature without changing V_R.',
      highlightPartKey: 'oilBath',
    },
    {
      stepNumber: 5,
      title: 'Convert T to 1000/T and Compute ln(I_s)',
      instruction:
        'For every row, verify T (K) = °C + 273.15, compute 1000/T (K⁻¹), and evaluate the natural logarithm ln(I_s).',
      highlightPartKey: 'microammeter',
    },
    {
      stepNumber: 6,
      title: 'Inspect the Arrhenius Plot of ln(I_s) vs 1000/T',
      instruction:
        'Examine the straight-line plot of ln(I_s) against 1000/T and confirm the linear negative slope m = −E_g / (2000 k_B).',
      highlightPartKey: 'geDiode',
    },
    {
      stepNumber: 7,
      title: 'Calculate Band Gap E_g in Electron-Volts',
      instruction:
        'Multiply the slope by −2000 k_B (where k_B = 8.6173 × 10⁻⁵ eV/K) to find E_g in eV and compare with the accepted 0.66 eV value for germanium.',
      highlightPartKey: 'oilBath',
    },
    {
      stepNumber: 8,
      title: 'Power Down Heater & Reverse-Bias Supply',
      instruction:
        'Turn OFF the oil-bath heater and DC supply after completing measurements so the diode cools safely.',
      highlightPartKey: 'biasSupply',
    },
  ],
};

export default BAND_GAP_LEARNING_GUIDE;
