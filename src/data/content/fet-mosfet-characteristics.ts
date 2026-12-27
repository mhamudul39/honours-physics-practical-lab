import type { LabReportContent, VivaItem } from '../sharedTexts';

export const FET_MOSFET_TEXTS = {
  objective:
    'To study the drain characteristics (I_D vs V_DS at constant V_GS) and transfer characteristics (I_D vs V_GS at constant V_DS) of an N-channel JFET or enhancement N-channel MOSFET, and determine its transconductance g_m, dynamic drain resistance r_d, and pinch-off (V_P) or threshold (V_th) voltage.',
  formulaBanner:
    'g_m = ΔI_D / ΔV_GS |_(V_DS)  (mS)   |   r_d = ΔV_DS / ΔI_D |_(V_GS, sat)  (Ω)   |   √I_D vs V_GS → V_P / V_th',
};

export const FET_MOSFET_PRECAUTIONS: string[] = [
  'Handle MOSFET devices with grounded anti-static precautions because the ultra-thin silicon dioxide gate insulating layer can be punctured permanently by electrostatic discharge (ESD).',
  'Always switch OFF both gate supply V_GG and drain supply V_DD before switching between the JFET and Enhancement MOSFET modules.',
  'Never forward-bias the gate-source PN junction of an N-channel JFET (keep V_GS ≤ 0 V); excessive forward gate current can damage the device.',
  'Ensure V_DS is kept well inside the flat saturation region (above pinch-off / overdrive) when sweeping the transfer curve and measuring r_d.',
  'Keep drain power dissipation P_D = V_DS × I_D below the transistor maximum rating and let meter readings stabilize before logging.',
];

export const FET_MOSFET_VIVA: VivaItem[] = [
  {
    id: 1,
    question: 'Why is a Field-Effect Transistor (FET) called a voltage-controlled unipolar device?',
    answer:
      'Its drain current is controlled by the electric field of the gate-source voltage V_GS with virtually zero gate current, and conduction relies on only one type of majority carrier (electrons in N-channel devices, holes in P-channel devices).',
  },
  {
    id: 2,
    question: 'What is the fundamental structural difference between a JFET and an enhancement MOSFET?',
    answer:
      'A JFET uses a reverse-biased PN junction to narrow an already-existing conducting channel (depletion mode), whereas an enhancement MOSFET uses an insulated SiO₂ gate capacitor to induce a conducting inversion channel only when V_GS exceeds V_th.',
  },
  {
    id: 3,
    question: 'Define pinch-off voltage V_P in a JFET and threshold voltage V_th in an enhancement MOSFET.',
    answer:
      'Pinch-off voltage V_P is the gate-source voltage at which the depletion layers meet and cut off the JFET channel (I_D → 0). Threshold voltage V_th is the minimum gate-source voltage required to form an inversion channel and start drain conduction in an enhancement MOSFET.',
  },
  {
    id: 4,
    question: 'How do you determine transconductance g_m from the transfer characteristic?',
    answer:
      'Transconductance is the slope of the transfer curve at constant V_DS: g_m = ΔI_D / ΔV_GS, measured in millisiemens (mS = mA/V).',
  },
  {
    id: 5,
    question: 'Why is the dynamic drain resistance r_d very large in the saturation region?',
    answer:
      'Once the channel is pinched off at the drain end, increasing V_DS produces only a very small increase in I_D (due to channel-length modulation), making r_d = ΔV_DS / ΔI_D typically tens of kilo-ohms.',
  },
  {
    id: 6,
    question: 'Why does the transfer curve I_D vs V_GS follow a parabolic shape rather than a straight line?',
    answer:
      'Both Shockley’s JFET equation and the MOSFET saturation equation depend quadratically on the effective gate overdrive voltage, so I_D varies with the square of (V_GS − V_P) or (V_GS − V_th).',
  },
  {
    id: 7,
    question: 'How can pinch-off V_P or threshold V_th be found accurately from active transfer readings?',
    answer:
      'Since √I_D is linearly proportional to V_GS in saturation, fitting a straight line to √I_D versus V_GS and finding its horizontal axis intercept (where √I_D = 0) yields V_P or V_th accurately.',
  },
  {
    id: 8,
    question: 'Why must MOSFET gates be protected against electrostatic discharge (ESD)?',
    answer:
      'The gate oxide insulation is nanometers thick and has extremely high input resistance (> 10¹² Ω), so even small static charges can develop breakdown voltages that permanently short the gate to the channel.',
  },
];

export const FET_MOSFET_REPORT: LabReportContent = {
  objective: FET_MOSFET_TEXTS.objective,
  theory: [
    'Field-Effect Transistors (FETs) are voltage-controlled unipolar semiconductor devices in which an electric field applied to the gate terminal modulates the conductivity of a semiconductor channel between source and drain.',
    'In an N-channel JFET, applying a negative gate-source voltage V_GS widens the depletion regions until conduction ceases at pinch-off V_P; in saturation, I_D = I_DSS (1 − V_GS / V_P)² (1 + V_DS / V_A). In an N-channel enhancement MOSFET, a positive gate voltage exceeding threshold V_th induces an inversion channel with saturation current I_D = k_n (V_GS − V_th)² (1 + V_DS / V_A).',
    'From the saturation drain family, dynamic drain resistance is r_d = ΔV_DS / ΔI_D (at constant V_GS). From the transfer curve at constant V_DS, transconductance is g_m = ΔI_D / ΔV_GS, and the linear intercept of √I_D vs V_GS yields V_P or V_th directly.',
  ],
  formula:
    'g_m = (ΔI_D / ΔV_GS)|_(V_DS) (mS);   r_d = (ΔV_DS / ΔI_D)|_(V_GS, sat) (Ω);   JFET: I_D = I_DSS (1 − V_GS/V_P)²;   MOSFET: I_D = k_n (V_GS − V_th)²',
  apparatus: [
    'N-Channel JFET and N-Channel Enhancement MOSFET transistor test bench',
    'Variable DC gate bias supply V_GG (negative for JFET, positive for enhancement MOSFET)',
    'Variable DC drain supply V_DD (0–15 V)',
    'Digital DC voltmeters for V_GS and V_DS',
    'Digital DC milliammeter for drain current I_D (0–20 mA)',
  ],
  procedure: [
    'Select the transistor module (N-channel JFET or Enhancement MOSFET) while keeping both V_GG and V_DD supplies switched OFF.',
    'Switch ON the DC supplies and choose Drain Characteristics mode.',
    'Fix V_GS at a conducting value (for example −1.0 V for JFET or +3.5 V for MOSFET) and sweep V_DS from the ohmic region into saturation (such as 0.5 V, 2 V, 6 V, 8 V, 10 V, 12 V), recording V_DS and I_D at each point.',
    'Optionally repeat the drain sweep for a second fixed V_GS value to display the drain characteristic family.',
    'Switch to Transfer Characteristics mode, fix V_DS well inside saturation (such as 8.0 V), and sweep V_GS across at least three to four active conducting bias levels.',
    'Record each (V_GS, I_D) pair and inspect both the Drain Family and Transfer Curve tabs on the live graph.',
    'Compute dynamic drain resistance r_d = ΔV_DS / ΔI_D from the saturation drain slope, transconductance g_m = ΔI_D / ΔV_GS from the transfer curve, and V_P or V_th from the √I_D vs V_GS intercept.',
  ],
  discussion: [
    'The drain characteristics clearly separate the low-V_DS ohmic (triode) region—where I_D increases rapidly with V_DS—from the nearly horizontal saturation region governed by channel-length modulation (producing a large dynamic resistance r_d in the tens of kilo-ohms).',
    'The parabolic transfer curve reflects the square-law gate control of both JFETs and MOSFETs, so plotting √I_D against V_GS straightens the curve and cleanly locates V_P or V_th.',
  ],
  precautions: FET_MOSFET_PRECAUTIONS,
};
