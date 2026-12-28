import type { ExperimentLearningGuide } from '../guideShared';

const BH_HYSTERESIS_LEARNING_GUIDE: ExperimentLearningGuide = {
  instruments: [
    {
      id: 'bh-solenoid',
      partKey: 'solenoidCore',
      banglaName: 'Magnetizing Solenoid & Ferromagnetic Core',
      englishName: 'Magnetizing Solenoid & Ferromagnetic Core',
      whatItDoes:
        'Primary solenoid coil (n₁ = 1000 turns/m) generates an alternating magnetizing field H = n₁I₁ inside the removable ferromagnetic core (Soft Iron, Silicon Steel, or Hard Steel), while a coaxial secondary coil senses dB/dt.',
      howToUse:
        'Insert the selected ferromagnetic core centrally inside the solenoid bobbin while AC supply power is OFF so the magnetic flux couples cleanly into the secondary pickup coil.',
      commonMistakes:
        'Swapping cores while the AC supply is energized or leaving the core half-inserted outside the pickup coil.',
      beforeStarting:
        'Confirm the core sample identity and verify primary and secondary coil connections are tight.',
    },
    {
      id: 'bh-ac-supply',
      partKey: 'acSupply',
      banglaName: 'AC Power Supply & Sense Resistor (R₁)',
      englishName: 'AC Power Supply & Sense Resistor (R₁)',
      whatItDoes:
        'Supplies sinusoidal 50/60 Hz magnetizing current I₁ to drive the core into full magnetic saturation, while series sense resistor R₁ converts I₁ into voltage V_X = I₁R₁ ∝ H.',
      howToUse:
        'Start with the power switch OFF. Energize ON after wiring verification and keep the drive amplitude sufficient to reach saturation tips cleanly.',
      commonMistakes:
        'Attempting to read loop points with the supply OFF or setting AC drive too weak to saturate the core (producing a minor loop instead of the full saturation loop).',
      beforeStarting:
        'Ensure the AC supply switch is OFF and the frequency (50 Hz or 60 Hz) matches your calculation.',
    },
    {
      id: 'bh-integrator',
      partKey: 'rcIntegrator',
      banglaName: 'RC Integrator Network (R₂, C)',
      englishName: 'RC Integrator Network (R₂, C)',
      whatItDoes:
        'Integrates the induced secondary pickup emf e = −N₂A(dB/dt) so the voltage V_Y across capacitor C is directly proportional to flux density B inside the core.',
      howToUse:
        'Select a time constant τ = R₂C much larger than 1/(2πf) (typically 0.05–0.20 s at 50 Hz) so integration is accurate without phase lag error.',
      commonMistakes:
        'Connecting the secondary coil directly to the oscilloscope without the RC integrator (which displays dB/dt instead of B) or choosing τ too small.',
      beforeStarting:
        'Verify the resistor R₂ and capacitor C values to confirm τ = R₂C ≫ 1/(2πf).',
    },
    {
      id: 'bh-oscilloscope',
      partKey: 'oscilloscopeXY',
      banglaName: 'X–Y Oscilloscope (B–H Loop Display)',
      englishName: 'X–Y Oscilloscope (B–H Loop Display)',
      whatItDoes:
        'Plots V_X (∝ H) horizontally against V_Y (∝ B) vertically in X–Y mode, displaying the live closed B–H hysteresis loop and cursor coordinates around the cycle.',
      howToUse:
        'Center the unpowered beam spot at the graticule origin (0, 0), switch AC power ON, and sweep the cursor around both upper and lower branches to log (H, B) points.',
      commonMistakes:
        'Leaving the oscilloscope in normal time-base mode instead of X–Y mode, or recording points on only one branch without closing the loop.',
      beforeStarting:
        'Check X-axis (H) and Y-axis (B) calibration scales and confirm zero center alignment.',
    },
  ],
  steps: [
    {
      stepNumber: 1,
      title: 'Mount ferromagnetic core and verify AC Power OFF',
      instruction:
        'With the AC supply switched OFF, place the chosen ferromagnetic core (Soft Iron, Silicon Steel, or Hard Steel) centrally inside the primary solenoid and pickup coil.',
      simulationNote: 'Select the core material in the bench controls while AC Power is OFF.',
      highlightPartKey: 'solenoidCore',
    },
    {
      stepNumber: 2,
      title: 'Verify RC integrator time constant and X–Y wiring',
      instruction:
        'Confirm sense resistor R₁ feeds oscilloscope X-input (V_X ∝ H) and the secondary pickup coil feeds the RC integrator (τ = R₂C ≫ 1/2πf) connected to oscilloscope Y-input (V_Y ∝ B).',
      simulationNote: 'Check the RC integrator preset (e.g., 100 kΩ · 1.0 µF, τ = 0.10 s) and AC frequency.',
      highlightPartKey: 'rcIntegrator',
    },
    {
      stepNumber: 3,
      title: 'Switch AC Supply Power ON and inspect the B–H trace',
      instruction:
        'Switch the AC supply ON and observe the closed S-shaped hysteresis loop centered at the origin on the X–Y oscilloscope screen.',
      simulationNote: 'Click AC Power ON to energize the solenoid and illuminate the oscilloscope loop.',
      highlightPartKey: 'acSupply',
    },
    {
      stepNumber: 4,
      title: 'Record upper descending branch points (0° to 180°)',
      instruction:
        'Start near positive saturation (φ = 0°) and sweep the cursor along the upper branch through H = 0 (positive remanence B_r at φ = 90°) and B = 0 (negative coercivity −H_c) down to negative saturation (φ = 180°). Record each distinct (H, B) point.',
      simulationNote: 'Use the phase cursor slider or step buttons to move along 0°–180° and record points.',
      highlightPartKey: 'oscilloscopeXY',
    },
    {
      stepNumber: 5,
      title: 'Record lower ascending branch points (180° to 360°)',
      instruction:
        'Continue sweeping from negative saturation along the lower branch through H = 0 (negative remanence −B_r at φ = 270°) and B = 0 (positive coercivity +H_c) back toward positive saturation. Recording 6–10 well-spaced points around the full loop yields accurate area integration.',
      simulationNote: 'Record points across 180°–355° to close the lower half of the hysteresis loop.',
      highlightPartKey: 'oscilloscopeXY',
    },
    {
      stepNumber: 6,
      title: 'Plot the B vs H hysteresis loop',
      instruction:
        'Plot magnetic flux density B (T) on the vertical axis against magnetizing field H (A/m) on the horizontal axis in cycle order to trace the enclosed hysteresis loop.',
      simulationNote: 'Inspect your recorded B vs H loop and shaded area in the live graph below.',
      highlightPartKey: 'oscilloscopeXY',
    },
    {
      stepNumber: 7,
      title: 'Calculate remanence B_r, coercivity H_c, and energy loss W_h',
      instruction:
        'Read remanence B_r from the H = 0 crossings, coercive field H_c from the B = 0 crossings, and compute enclosed loop area W_h = ∮ H dB = ½ |Σ (HᵢBᵢ₊₁ − Hᵢ₊₁Bᵢ)| in J/m³ per cycle.',
      simulationNote: 'Review the automatic Step-by-Step Calculation and Result cards below.',
      highlightPartKey: 'solenoidCore',
    },
    {
      stepNumber: 8,
      title: 'Switch AC Supply OFF and compare percentage errors',
      instruction:
        'Switch the AC supply OFF safely and compare your measured B_r, H_c, and hysteresis loss per cycle W_h against reference core values.',
      highlightPartKey: 'acSupply',
    },
  ],
};

export default BH_HYSTERESIS_LEARNING_GUIDE;
