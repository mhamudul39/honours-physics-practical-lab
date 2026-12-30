import type { LabReportContent, VivaItem } from '../sharedTexts';

export const SILICON_DIODE_TEXTS = {
  title: 'V-I Characteristics of a Silicon Diode',
  subtitle: 'Forward & Reverse Bias · Rheostat Potential Divider · Knee Voltage & Dynamic Resistance',
  objective:
    'Study the forward and reverse current-voltage (V-I) characteristics of a silicon p-n junction diode using a rheostat potential divider and protection resistor, determine the knee voltage V_knee and dynamic resistance r_d = ΔV/ΔI from at least five distinct forward readings, and observe small reverse saturation current.',
  apparatusHeading:
    'Labelled Apparatus Setup (DC Supply, Rheostat Potential Divider, 100 Ω Protection Resistor, Silicon Diode, Voltmeter & mA/μA Meter)',
  tableHeading: 'Observation Table (Forward Bias V_f, I_f in mA & Reverse Bias V_r, I_r in μA)',
  vivaHeading: 'Viva Questions & Answers (V-I Characteristics of a Silicon Diode)',
  addReadingButton: 'Add Reading',
  printReportButton: 'Download PDF Report',
};

export const SILICON_DIODE_VIVA: VivaItem[] = [
  {
    id: 1,
    question: 'What is the knee (cut-in or threshold) voltage of a silicon diode, and why does it occur?',
    answer:
      'The knee voltage of a silicon p-n junction diode is about 0.7 V at room temperature. Below this voltage, the built-in potential barrier across the depletion layer opposes majority carrier diffusion so current stays negligible; once forward voltage exceeds the barrier, current rises exponentially.',
  },
  {
    id: 2,
    question: 'Why must a series protection resistor always be connected with the diode in forward bias?',
    answer:
      'Above the knee voltage, the forward resistance of a silicon diode drops very low (around 10 Ω). Without a series current-limiting resistor (such as 100 Ω), even a small increase in supply voltage drives a large surge current that can overheat and permanently destroy the p-n junction and milliammeter.',
  },
  {
    id: 3,
    question: 'How is dynamic (AC) resistance r_d different from static (DC) resistance R_dc of a diode?',
    answer:
      'Static resistance R_dc = V / I is the ratio of total voltage to total current at a single operating point. Dynamic resistance r_d = ΔV / ΔI is the inverse slope of the steep linear conducting region of the I–V curve, representing how strongly the diode opposes small changes in current above the knee.',
  },
  {
    id: 4,
    question: 'Why is the rheostat wired as a three-terminal potential divider instead of a two-terminal series resistor?',
    answer:
      'Wiring the rheostat as a potential divider allows the voltage applied to the diode branch to start smoothly at 0.00 V and increase in fine steps across the sensitive 0.5 V–0.9 V knee region. A simple two-terminal series rheostat cannot reduce the diode voltage cleanly down to zero.',
  },
  {
    id: 5,
    question: 'Why is the voltmeter connected directly across the diode rather than across the power supply?',
    answer:
      'Because significant voltage I · R_s drops across the series protection resistor once the diode conducts. Connecting the voltmeter directly in parallel across the anode and cathode measures only the true diode junction voltage V_f, preventing a false rightward shift of the V–I curve.',
  },
  {
    id: 6,
    question: 'Why is reverse saturation current very small, and what carriers produce it?',
    answer:
      'In reverse bias, the depletion layer widens and blocks majority carriers completely. Only thermally generated minority carriers (electrons in P-type and holes in N-type) cross the junction, creating a very small reverse saturation current of a few microamperes (plus minor surface leakage).',
  },
  {
    id: 7,
    question: 'Why do we use a milliammeter (mA) in forward bias and switch to a microammeter (μA) in reverse bias?',
    answer:
      'Forward conduction carries tens of milliamperes, which would instantly damage a microammeter. Reverse saturation current is thousands of times smaller (a few microamperes), which would read 0.00 on a milliammeter — so switching to a microammeter is essential to measure reverse current accurately.',
  },
  {
    id: 8,
    question: 'How does the knee voltage of a germanium diode compare with a silicon diode, and how does temperature affect it?',
    answer:
      'A germanium diode has a smaller energy band gap (0.67 eV vs 1.1 eV for silicon), so its knee voltage is only about 0.3 V compared to ~0.7 V for silicon. Raising temperature increases thermal carrier generation, causing knee voltage to decrease by roughly 2 mV per °C while reverse saturation current increases sharply.',
  },
];

export const SILICON_DIODE_REPORT: LabReportContent = {
  objective:
    'To plot the forward and reverse V-I characteristics of a silicon p-n junction diode using a rheostat potential divider and series protection resistor, determine the knee voltage V_knee and dynamic resistance r_d = ΔV/ΔI from at least five distinct forward readings, and observe small reverse saturation current.',
  theory: [
    'A silicon p-n junction diode is a nonlinear semiconductor device governed by the Shockley equation I = I_s [exp(qV / ηkT) − 1]. When forward biased (Anode P positive relative to Cathode N), the applied voltage opposes the internal depletion barrier.',
    'Below the cut-in (knee) voltage (~0.7 V for silicon at 300 K), forward current remains nearly zero. Above the knee, the barrier collapses and current rises steeply in an approximately linear conducting region limited by bulk resistance and the external series protection resistor R_s.',
    'From the linear conducting portion of the forward I–V graph, extrapolating the tangent line back to I = 0 gives the experimental knee voltage V_knee, and its inverse slope gives the dynamic resistance r_d = ΔV / ΔI. Under reverse bias (Cathode positive), the depletion layer widens and blocks majority carriers, leaving only a tiny microampere reverse saturation current I_r.',
  ],
  formula: 'r_d = ΔV / ΔI  |  V_knee = V-intercept of linear tangent  |  R_dc = V / I',
  apparatus: [
    'Silicon p-n junction diode (e.g., 1N4007) with clearly marked Cathode (N) band',
    'Regulated DC Power Supply (0–6.5 V forward / 0–15 V reverse) with Power Key (K)',
    'Rheostat wired as a 3-terminal potential divider (potentiometer) for fine voltage control',
    'Series current-limiting protection resistor R_s = 100 Ω',
    'DC Voltmeter connected strictly in parallel across the diode terminals',
    'DC Milliammeter (0–50 mA for forward bias) and Microammeter (0–20 μA for reverse bias) in series',
  ],
  procedure: [
    'Identify the anode (P) and silver-banded cathode (N) of the silicon diode. With the power key OFF, wire the DC supply across the two fixed terminals of the rheostat potential divider.',
    'Connect the rheostat wiper through the 100 Ω series protection resistor and milliammeter (mA) to the diode anode, returning the cathode to the negative terminal.',
    'Connect the DC voltmeter strictly in parallel directly across the diode terminals (anode to +, cathode to −).',
    'Set the rheostat slider to 0.00 V, verify all polarities carefully, and switch the DC power key ON.',
    'Increase the rheostat voltage smoothly from 0 V upward, taking at least 5 distinct forward readings spanning both below the knee (< 0.55 V) and inside the linear conducting region (> 5 mA), while strictly keeping I_f below the 50 mA maximum limit.',
    'Return the rheostat to 0 V, switch the power key OFF, reverse the bias polarity (cathode positive), and switch the series current meter to the microammeter (μA) scale.',
    'Close the power key and record reverse saturation current I_r (μA) across several reverse voltages V_r (2–14 V), confirming that reverse current stays very small.',
    'Plot I_f (mA) versus V_f (V) and I_r (μA) versus V_r (V). Find the knee voltage V_knee from the x-intercept of the linear conducting tangent and calculate dynamic resistance r_d = ΔV / ΔI.',
  ],
  discussion: [
    'The forward I–V curve confirms strongly nonlinear semiconductor behavior: current remains nearly zero below ~0.55 V and then rises steeply past the silicon knee voltage near 0.70 V.',
    'The dynamic resistance r_d = ΔV / ΔI extracted from the linear conducting slope is much smaller than the static DC resistance R_dc = V / I because the curve rises steeply after turn-on.',
    'In reverse bias, the diode blocks majority carrier conduction cleanly, allowing only a tiny saturation and surface leakage current of a few microamperes across 0–15 V.',
  ],
  precautions: [
    'NEVER EXCEED MAXIMUM FORWARD CURRENT: Always keep the 100 Ω series protection resistor in circuit and never allow forward current to exceed the safe 50 mA rating, or the silicon junction and milliammeter may burn out.',
    'CHECK POLARITY BEFORE SWITCHING POWER ON: Verify anode (P) and silver-banded cathode (N) orientation as well as voltmeter and milliammeter (+) / (−) terminals before closing the power key.',
    'START RHEOSTAT AT ZERO: Always slide the rheostat potential divider to 0.00 V before closing the key or reversing bias polarity.',
    'CONNECT VOLTMETER DIRECTLY ACROSS THE DIODE: Place the voltmeter strictly in parallel across the diode alone — never across the series protection resistor — so V_f readings are accurate.',
    'USE THE CORRECT CURRENT METER RANGE: Use the milliammeter (mA) in forward bias and switch to the microammeter (μA) only in reverse bias after opening the power key.',
    'DO NOT EXCEED SAFE REVERSE VOLTAGE: Keep reverse bias well below the diode breakdown rating during standard saturation-current measurements.',
  ],
};
