import type { LabReportContent, VivaItem } from '../sharedTexts';

export const HYBRID_PARAMS_TEXTS = {
  title: 'Transistor CE Characteristics and Hybrid Parameters',
  subtitle: 'Input & Output Curves and Small-Signal h-Parameters (h_fe, h_ie, h_oe)',
  objective:
    'To study the common-emitter (CE) output characteristics (I_C versus V_CE for fixed base currents I_B) and input characteristics (I_B versus V_BE for fixed collector-emitter voltage V_CE) of an NPN bipolar junction transistor, and determine its small-signal hybrid parameters h_fe, h_ie (Ω), and h_oe (S) at the active operating point.',
  formulaBanner:
    'h_fe = ΔI_C / ΔI_B |_(V_CE)  |  h_ie = ΔV_BE / ΔI_B |_(V_CE)  |  h_oe = ΔI_C / ΔV_CE |_(I_B)',
  precautions: [
    'Verify the emitter (E), base (B), and collector (C) pinout of the NPN transistor before wiring the circuit.',
    'Always include a current-limiting base resistor R_B in series with the base supply V_BB to protect the forward-biased base-emitter junction.',
    'Keep both DC supplies set to zero before switching power ON, and increase V_BB and V_CC gradually.',
    'Never exceed the safe collector current or power dissipation limits of the transistor while sweeping V_CE.',
    'Hold I_B strictly constant when recording an output curve (I_C vs V_CE), and hold V_CE strictly constant when recording an input curve (I_B vs V_BE).',
    'Extract hybrid parameters strictly inside the linear active region (well above the saturation knee V_CE > 1.5 V and above the B-E turn-on knee).',
    'Switch OFF both DC power supplies immediately after completing all measurements.',
  ],
  vivaHeading: 'Viva Voce — Transistor CE Characteristics & Hybrid Parameters',
};

export const HYBRID_PARAMS_VIVA: VivaItem[] = [
  {
    id: 1,
    question: 'Why are the small-signal parameters h_ie, h_re, h_fe, and h_oe called "hybrid" parameters?',
    answer:
      'They are called hybrid parameters because they have mixed physical dimensions: h_ie is an impedance (Ω), h_oe is an admittance (S), while h_fe and h_re are dimensionless current and voltage ratios.',
  },
  {
    id: 2,
    question: 'What are the exact definitions and SI units of h_fe, h_ie, and h_oe?',
    answer:
      'h_fe = (ΔI_C / ΔI_B) at constant V_CE (dimensionless AC forward current gain); h_ie = (ΔV_BE / ΔI_B) at constant V_CE (input resistance in ohms, Ω); h_oe = (ΔI_C / ΔV_CE) at constant I_B (output conductance in siemens, S).',
  },
  {
    id: 3,
    question: 'Why are hybrid parameters particularly convenient for characterizing bipolar junction transistors?',
    answer:
      'The h-parameters are defined under AC short-circuit output (ΔV_CE = 0) and AC open-circuit input (ΔI_B = 0) conditions, which are easy to realize experimentally with low-impedance voltage sources and high-impedance current sources without risking transistor oscillation.',
  },
  {
    id: 4,
    question: 'Why does collector current I_C still rise slightly with V_CE in the active region (giving non-zero h_oe)?',
    answer:
      'Increasing reverse bias across the collector-base junction widens its depletion layer and narrows the effective neutral base width (the Early effect), reducing base recombination and slightly increasing I_C, which gives a finite positive slope h_oe = ΔI_C / ΔV_CE.',
  },
  {
    id: 5,
    question: 'Why must h-parameters be evaluated in the active region rather than the saturation region?',
    answer:
      'Linear small-signal amplifier operation occurs around a Q-point in the active region where the emitter-base junction is forward biased and the collector-base junction is reverse biased. In saturation both junctions are forward biased and I_C is no longer controlled linearly by I_B.',
  },
  {
    id: 6,
    question: 'How does the small-signal input resistance h_ie depend on the DC quiescent base current I_B?',
    answer:
      'Because the base-emitter junction obeys the exponential diode law, its dynamic slope r_π = h_ie ≈ V_T / I_B is inversely proportional to quiescent base current I_B (decreasing as I_B increases).',
  },
  {
    id: 7,
    question: 'What is the physical meaning of the fourth hybrid parameter h_re = (ΔV_BE / ΔV_CE) at constant I_B?',
    answer:
      'h_re is the reverse voltage feedback ratio representing how weakly collector-emitter voltage fluctuations feed back to the input base-emitter voltage via base-width modulation. Its typical magnitude is very small (~10⁻⁴).',
  },
  {
    id: 8,
    question: 'Why is a microammeter connected in the base circuit while a milliammeter is connected in the collector circuit?',
    answer:
      'In common-emitter configuration, I_C ≈ h_fe · I_B with h_fe typically around 50 to 250, so base current is on the order of tens of microamperes (μA) whereas collector current is on the order of milliamperes (mA).',
  },
];

export const HYBRID_PARAMS_REPORT: LabReportContent = {
  objective: HYBRID_PARAMS_TEXTS.objective,
  theory: [
    'A bipolar junction transistor in common-emitter (CE) configuration can be modelled as a linear two-port network for small AC signals around a DC quiescent operating point (Q-point) using two hybrid equations: ΔV_BE = h_ie · ΔI_B + h_re · ΔV_CE and ΔI_C = h_fe · ΔI_B + h_oe · ΔV_CE.',
    'From the output characteristic family (I_C vs V_CE at constant I_B), the vertical spacing between curves at constant active V_CE yields the forward current gain h_fe = (ΔI_C / ΔI_B)|_(V_CE), while the active-region slope along a fixed-I_B curve yields the output admittance h_oe = (ΔI_C / ΔV_CE)|_(I_B) in siemens (S).',
    'From the input characteristic curve (I_B vs V_BE at constant active V_CE), the inverse slope above the base-emitter conduction knee yields the input impedance h_ie = (ΔV_BE / ΔI_B)|_(V_CE) in ohms (Ω).',
  ],
  formula:
    'h_fe = (ΔI_C / ΔI_B)|_(V_CE)  |  h_ie = (ΔV_BE / ΔI_B)|_(V_CE) [Ω]  |  h_oe = (ΔI_C / ΔV_CE)|_(I_B) [S]',
  apparatus: [
    'NPN silicon bipolar junction transistor (e.g., BC547B or 2N2222A) on breadboard/trainer kit',
    'Two regulated variable DC power supplies (base supply V_BB and collector supply V_CC)',
    'Current-limiting base resistor R_B',
    'DC microammeter (0–100 μA) for base current I_B and DC milliammeter (0–15 mA) for collector current I_C',
    'Two DC voltmeters for base-emitter voltage V_BE (0–1 V) and collector-emitter voltage V_CE (0–12 V)',
  ],
  procedure: [
    'Wire the common-emitter NPN circuit with emitter grounded, microammeter and resistor R_B in the base branch, milliammeter in the collector branch, and voltmeters across B–E and C–E.',
    'Ensure both DC supplies start switched OFF, then switch power ON.',
    'In Output Characteristics mode, fix base current I_B (e.g., 40 μA), vary V_CE across the active region (such as 2.0 V, 6.0 V, 10.0 V), and record (I_B, V_CE, I_C).',
    'Repeat at constant active V_CE (e.g., 6.0 V) for additional fixed base currents (such as I_B = 20 μA and 60 μA) so ΔI_C / ΔI_B can be evaluated at constant V_CE.',
    'Switch to Input Characteristics mode, hold V_CE constant (e.g., 6.0 V), vary V_BE across the active base conduction range, and record at least two or three distinct (V_BE, I_B) points.',
    'Plot both characteristic families and calculate h_fe, h_ie (Ω), and h_oe (S) directly from the active-region increments around the Q-point, then switch power OFF.',
  ],
  discussion: [
    'The measured output characteristics clearly display saturation and near-horizontal active curves with slight upward Early slope (giving finite h_oe), while the input curve exhibits a silicon B–E knee followed by steady conduction slope (giving h_ie). Extracting h_fe, h_ie, and h_oe at the Q-point fully characterizes small-signal CE transistor amplification.',
  ],
  precautions: HYBRID_PARAMS_TEXTS.precautions,
};
