import { LabReportContent, VivaItem } from '../sharedTexts';

export const BH_HYSTERESIS_TEXTS = {
  objective:
    'To trace the B–H hysteresis loop of a ferromagnetic core sample using an AC solenoid, RC integrator, and X–Y oscilloscope, and determine its remanence (B_r), coercive field (H_c), and hysteresis energy loss per unit volume per cycle.',
  formulaBanner:
    'Energy Loss / Cycle: W_h = ∮ H dB = ½ |Σ (HᵢBᵢ₊₁ − Hᵢ₊₁Bᵢ)| (J/m³)   |   H ∝ V_X,  B ∝ V_Y',
};

export const BH_HYSTERESIS_PRECAUTIONS: string[] = [
  'Keep the AC power supply switched OFF while inserting or swapping ferromagnetic core samples inside the magnetizing solenoid.',
  'Ensure the RC integrator time constant τ = R₂C is much larger than the AC period T/(2π) (e.g., τ ≥ 0.05 s at 50 Hz) so capacitor voltage V_Y integrates secondary emf accurately without phase distortion.',
  'Confirm the oscilloscope is switched strictly to X–Y mode with zero DC offset centered at the graticule origin before reading loop coordinates.',
  'Record points spanning both the upper (descending H) and lower (ascending H) branches — including saturation tips, H = 0 crossings (remanence), and B = 0 crossings (coercivity) — so the polygon faithfully represents the full hysteresis loop area.',
  'Avoid overheating the solenoid primary coil by limiting AC current amplitude to the rated saturation drive of the core.',
  'Keep external strong magnets and stray ferromagnetic objects away from the solenoid and pickup coil during measurement.',
];

export const BH_HYSTERESIS_REPORT: LabReportContent = {
  objective: BH_HYSTERESIS_TEXTS.objective,
  theory: [
    'When a ferromagnetic specimen is placed inside a solenoid driven by an alternating current I₁, the magnetizing field H = n₁I₁ alternates periodically between +H_max and −H_max. Because magnetic domain wall motion is irreversible, the magnetic flux density B inside the core lags behind H, tracing a closed B–H hysteresis loop.',
    'The voltage V_X = I₁R₁ across a series sense resistor R₁ is directly proportional to H and is fed to the horizontal (X) input of an oscilloscope in X–Y mode. A secondary pickup coil of N₂ turns surrounding the core of area A develops an induced emf e = −N₂A(dB/dt). Passing this emf through an RC integrator with time constant R₂C ≫ 1/(2πf) yields an output voltage V_Y = (N₂A / R₂C) B proportional to B, fed to the vertical (Y) input.',
    'The key magnetic parameters read from the loop are saturation flux density B_s, remanence (retentivity) B_r where H = 0, and coercive field H_c where B = 0. By thermodynamics of magnetization, the hysteresis energy dissipated as heat per unit volume per AC cycle equals the enclosed loop area W_h = ∮ H dB (in J/m³ per cycle), evaluated directly from ordered recorded points (Hᵢ, Bᵢ) by the Shoelace formula W_h = ½ |Σ (HᵢBᵢ₊₁ − Hᵢ₊₁Bᵢ)|.',
  ],
  formula: 'W_h = ∮ H dB = ½ |Σ (HᵢBᵢ₊₁ − Hᵢ₊₁Bᵢ)| (J/m³ per cycle)  |  P_h = f · W_h (W/m³)',
  apparatus: [
    'Primary magnetizing solenoid (n₁ = 1000 turns/m) with removable ferromagnetic core samples (Soft Iron, Silicon Steel, Hard Carbon Steel)',
    'Step-down AC power supply (50 / 60 Hz) with current sense resistor R₁ = 2.0 Ω',
    'Secondary pickup coil (N₂ = 200 turns, A = 2.0 cm²) connected to an RC integrator (R₂, C)',
    'Dual-channel Cathode Ray / Digital Oscilloscope operated in X–Y display mode',
  ],
  procedure: [
    'With AC supply Power OFF, insert the chosen ferromagnetic core centrally inside the solenoid and verify the RC integrator time constant τ = R₂C and AC frequency f.',
    'Connect sense resistor voltage V_X to oscilloscope CH-X (proportional to H) and RC integrator capacitor voltage V_Y to CH-Y (proportional to B) in X–Y mode.',
    'Switch the AC supply Power ON to magnetize the core symmetrically to saturation and observe the stationary closed B–H hysteresis loop on the oscilloscope screen.',
    'Move the phase cursor smoothly around the complete AC cycle (0° to 360°), recording (H, B) pairs on both the upper descending branch (0°–180°) and lower ascending branch (180°–360°), especially near saturation tips, H = 0 (remanence), and B = 0 (coercivity).',
    'Plot B (T) against H (A/m) from the recorded points to verify the closed hysteresis loop.',
    'Evaluate the enclosed loop area W_h = ∮ H dB via the Shoelace formula to find energy loss per unit volume per cycle (J/m³), read remanence B_r and coercivity H_c from axis crossings, and compare with reference core values.',
  ],
  discussion: [
    'Soft ferromagnetic materials such as Silicon Steel and annealed Soft Iron exhibit narrow loops with low coercivity H_c and small energy loss W_h, making them ideal for AC transformer cores.',
    'Hard Carbon Steel exhibits a wide loop with high coercivity H_c and large hysteresis area, suited for permanent magnets rather than alternating-field cores.',
  ],
  precautions: BH_HYSTERESIS_PRECAUTIONS,
};

export const BH_HYSTERESIS_VIVA: VivaItem[] = [
  {
    id: 1,
    question: 'What is magnetic hysteresis and why does it occur in ferromagnetic materials?',
    answer:
      'Magnetic hysteresis is the lagging of magnetic flux density B behind the applied magnetizing field H when a ferromagnetic material is cycled in an alternating field. It occurs because magnetic domain walls encounter lattice imperfections and impurities, causing irreversible jumps (Barkhausen effect) that dissipate energy as heat.',
  },
  {
    id: 2,
    question: 'What do the area, y-intercept, and x-intercept of a B–H hysteresis loop represent?',
    answer:
      'The enclosed area ∮ H dB represents the hysteresis energy lost as heat per unit volume per cycle (J/m³). The y-intercept (at H = 0) is the remanence or retentivity B_r, and the x-intercept (at B = 0) is the coercive field H_c needed to demagnetize the core.',
  },
  {
    id: 3,
    question: 'Why is an RC integrator circuit required between the secondary pickup coil and the oscilloscope Y-input?',
    answer:
      'By Faraday’s law, the secondary coil outputs an induced emf e = −N₂A(dB/dt) proportional to the time derivative of B rather than B itself. The RC integrator integrates this emf over time so the capacitor voltage V_Y = (N₂A / R₂C) B is directly proportional to flux density B.',
  },
  {
    id: 4,
    question: 'What condition must the RC integrator time constant τ = R₂C satisfy for accurate integration?',
    answer:
      'The time constant must satisfy R₂C ≫ 1/(2πf) (or R₂ ≫ 1/(ωC)), so the current through R₂ is determined almost entirely by the resistor and the capacitor voltage remains small compared with the induced emf.',
  },
  {
    id: 5,
    question: 'How is the oscilloscope X-deflection voltage made proportional to the magnetizing field H?',
    answer:
      'A small non-inductive sense resistor R₁ is connected in series with the primary solenoid. Since H = n₁I₁ and V_X = I₁R₁, the horizontal voltage V_X = (R₁/n₁) H is strictly proportional to H.',
  },
  {
    id: 6,
    question: 'Why is laminated Silicon Steel preferred over Hard Steel for AC transformer cores?',
    answer:
      'Silicon Steel has a very narrow B–H loop (low coercivity H_c and small loop area W_h), minimizing hysteresis heat loss per cycle, while silicon addition increases electrical resistivity and laminations suppress eddy-current losses.',
  },
  {
    id: 7,
    question: 'How does hysteresis power loss per unit volume depend on the AC supply frequency f?',
    answer:
      'Because one complete hysteresis loop is traversed during every AC cycle, the hysteresis power loss per unit volume is P_h = f · W_h = f ∮ H dB (in W/m³), increasing linearly with frequency f.',
  },
  {
    id: 8,
    question: 'What properties of the B–H loop are desirable for a permanent magnet material?',
    answer:
      'A permanent magnet requires both high remanence (retentivity) B_r so it retains strong magnetization after the field is removed, and high coercivity H_c so it resists demagnetization by stray fields or mechanical shock.',
  },
];
