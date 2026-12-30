import type { LabReportContent, VivaItem } from '../sharedTexts';

export const ZENER_DIODE_TEXTS = {
  title: 'V-I Characteristics of a Zener Diode',
  subtitle: 'Reverse Zener Breakdown · Voltage Regulation · Forward Bias & Dynamic Resistance',
  objective:
    'Study the forward and reverse current-voltage (V-I) characteristics of a silicon Zener diode using a rheostat potential divider and series protection resistor, determine the Zener breakdown voltage V_Z and dynamic breakdown resistance r_z = ΔV/ΔI from at least five distinct reverse readings, and verify safe operation within the power rating.',
  apparatusHeading:
    'Labelled Apparatus Setup (DC Supply, Rheostat Potential Divider, 100 Ω Protection Resistor, Zener Diode, Voltmeter & Milliammeter)',
  tableHeading: 'Observation Table (Reverse Breakdown V_r, I_r & Forward Bias V_f, I_f in mA)',
  vivaHeading: 'Viva Questions & Answers (V-I Characteristics of a Zener Diode)',
  addReadingButton: 'Add Reading',
  printReportButton: 'Download PDF Report',
};

export const ZENER_DIODE_VIVA: VivaItem[] = [
  {
    id: 1,
    question: 'What is a Zener diode, and how does it differ from an ordinary silicon p-n junction diode?',
    answer:
      'A Zener diode is a heavily doped silicon p-n junction engineered with a very narrow depletion layer so that it undergoes sharp, reversible, non-destructive reverse breakdown at a precise Zener voltage V_Z (such as 5.1 V). Ordinary diodes are lightly doped and are usually damaged if driven into reverse breakdown.',
  },
  {
    id: 2,
    question: 'How does a Zener diode behave in forward bias versus reverse bias?',
    answer:
      'In forward bias, a Zener diode behaves just like an ordinary silicon diode with a forward knee voltage of about 0.7 V. In reverse bias, it blocks current cleanly until the applied voltage reaches V_Z, after which reverse current rises sharply while the voltage across the diode stays nearly constant.',
  },
  {
    id: 3,
    question: 'What is the physical mechanism behind Zener breakdown near 5.1 V?',
    answer:
      'Because the p and n regions are heavily doped, the depletion layer is extremely thin. Around 5 V reverse bias, the electric field across this thin barrier becomes intense enough (~10⁶ V/cm) to pull valence electrons directly across the band gap by quantum tunneling (Zener effect), producing a steep rise in reverse current.',
  },
  {
    id: 4,
    question: 'Why must a series current-limiting resistor always be used with a Zener diode in reverse breakdown?',
    answer:
      'Once breakdown starts, the Zener diode clamps the voltage near V_Z and its dynamic resistance drops to only a few ohms. The series resistor R_s absorbs the remaining voltage (V_tap − V_Z) and limits current I_r = (V_tap − V_Z) / R_s so power dissipation P = V_Z × I_r never exceeds the diode power rating.',
  },
  {
    id: 5,
    question: 'What is the maximum power rating precaution for a Zener diode, and how do you calculate maximum safe current?',
    answer:
      'Every Zener diode has a maximum allowable power dissipation P_max (for example 400–500 mW). Since P = V_Z × I_Z, the maximum safe current is I_Z(max) = P_max / V_Z (about 78 mA for a 400 mW, 5.1 V Zener). Exceeding P_max overheats and permanently destroys the junction.',
  },
  {
    id: 6,
    question: 'What is dynamic Zener resistance r_z, and why should a good voltage regulator have a very small r_z?',
    answer:
      'Dynamic Zener resistance r_z = ΔV_r / ΔI_r is the inverse slope of the steep linear breakdown line on the I–V graph. A smaller r_z means the diode voltage changes by a tiny amount even when reverse current varies widely, giving tighter voltage regulation.',
  },
  {
    id: 7,
    question: 'Why is a Zener diode widely used as a DC voltage regulator?',
    answer:
      'In the reverse breakdown region, the voltage across the Zener diode remains nearly constant at V_Z over a wide range of currents. Placing a load in parallel with a reverse-biased Zener diode (fed through a series resistor) keeps the load voltage steady even if input voltage or load current fluctuates.',
  },
  {
    id: 8,
    question: 'What is the difference between Zener breakdown and avalanche breakdown?',
    answer:
      'Zener breakdown occurs in heavily doped junctions at lower reverse voltages (below ~5–6 V) via direct quantum tunneling across a thin depletion layer, and has a negative temperature coefficient. Avalanche breakdown dominates above ~6 V in more lightly doped junctions through impact ionization (carrier multiplication), and has a positive temperature coefficient.',
  },
];

export const ZENER_DIODE_REPORT: LabReportContent = {
  objective:
    'To plot the forward and reverse V-I characteristics of a silicon Zener diode using a rheostat potential divider and series protection resistor, determine the Zener breakdown voltage V_Z and dynamic resistance r_z = ΔV/ΔI from at least five distinct reverse readings, and verify safe power dissipation.',
  theory: [
    'A Zener diode is a heavily doped silicon p-n junction designed specifically to operate reliably in the reverse breakdown region. In forward bias, it conducts just like a conventional silicon diode with a forward cut-in (knee) voltage near 0.7 V.',
    'In reverse bias, current stays practically zero until the applied voltage reaches the Zener breakdown voltage V_Z (nominally 5.1 V for a 1N4733A diode). Beyond V_Z, strong electric fields across the narrow depletion layer trigger sharp breakdown conduction while clamping the terminal voltage nearly constant.',
    'From the steep linear portion of the reverse breakdown I–V curve, extrapolating the tangent line back to I = 0 gives the experimental Zener breakdown voltage V_Z, and its inverse slope gives the dynamic breakdown resistance r_z = ΔV / ΔI. Throughout breakdown, diode power dissipation P = V_r × I_r must stay strictly below the maximum power rating P_max.',
  ],
  formula: 'r_z = ΔV / ΔI  |  V_Z = breakdown V-intercept  |  P = V × I ≤ P_max',
  apparatus: [
    'Silicon Zener diode (1N4733A, nominal 5.1 V, 400 mW safe lab rating) with marked cathode band',
    'Regulated DC Power Supply (0–14.5 V reverse / 0–6.5 V forward) with Power Key (K)',
    'Rheostat wired as a 3-terminal potential divider (potentiometer) for fine voltage control',
    'Series current-limiting protection resistor R_s = 100 Ω',
    'DC Voltmeter connected strictly in parallel across the Zener diode terminals',
    'DC Milliammeter (0–100 mA) wired strictly in series with the diode branch',
  ],
  procedure: [
    'Identify the cathode band (N-side) and anode (P-side) of the Zener diode. With the power key OFF, wire the DC supply across the two fixed terminals of the rheostat potential divider.',
    'Connect the rheostat wiper through the 100 Ω series protection resistor and milliammeter (mA) to the Zener cathode (N), returning the anode (P) to the negative terminal (reverse bias).',
    'Connect the DC voltmeter strictly in parallel directly across the Zener diode terminals.',
    'Move the rheostat wiper to 0.00 V, verify polarity carefully, and close the DC power key.',
    'Increase the reverse voltage smoothly from 0 V upward, taking at least 5 distinct reverse readings spanning both the flat pre-breakdown region and the steep breakdown region (I_r ≥ 5 mA), while strictly keeping power P = V_r × I_r ≤ 400 mW.',
    'Return the rheostat wiper to 0.00 V, switch the power key OFF, and reverse the Zener diode polarity for forward bias (Anode P to +, Cathode N to −).',
    'Close the power key and record forward-bias readings (V_f, I_f) across the forward knee region to verify normal silicon diode conduction.',
    'Plot I versus V on both sides (Quadrant I forward and Quadrant III reverse). Find Zener breakdown voltage V_Z from the breakdown tangent intercept and compute dynamic resistance r_z = ΔV / ΔI.',
  ],
  discussion: [
    'The bipolar I–V graph clearly displays two distinct regimes: normal silicon forward conduction above ~0.7 V in Quadrant I, and sharp, stable Zener breakdown near 5.1 V in Quadrant III.',
    'Because the dynamic breakdown resistance r_z = ΔV / ΔI is very small (~10 Ω), the voltage across the Zener diode changes very little across a large change in reverse current — confirming its suitability as a voltage regulator.',
    'Maintaining the 100 Ω series resistor and keeping P = V × I strictly below 400 mW protects the diode from thermal runaway.',
  ],
  precautions: [
    'NEVER EXCEED THE MAXIMUM POWER RATING: Monitor P = V × I continuously and never let Zener power dissipation exceed the safe 400 mW limit, or the diode will overheat and burn out.',
    'ALWAYS USE A SERIES PROTECTION RESISTOR: Keep the 100 Ω resistor strictly in series with the Zener diode at all times so reverse breakdown current remains controlled.',
    'CHECK POLARITY BEFORE SWITCHING POWER ON: Confirm cathode (N) faces positive (+) in reverse breakdown mode and anode (P) faces positive (+) in forward bias mode, with matching meter polarities.',
    'START RHEOSTAT WIPER AT ZERO: Always return the rheostat potential divider to 0.00 V before closing the key or switching between reverse and forward bias.',
    'CONNECT VOLTMETER DIRECTLY ACROSS THE DIODE: Place voltmeter leads directly across the Zener diode terminals alone (never across R_s) so V_Z readings are accurate.',
    'INCREASE VOLTAGE IN FINE STEPS NEAR BREAKDOWN: Once voltage approaches the breakdown cliff, advance the rheostat very gently because current rises steeply for tiny increases in tap voltage.',
  ],
};
