import type { LabReportContent, VivaItem } from '../sharedTexts';

export const DLF_TEXTS = {
  title: 'Digital Logic Families',
  subtitle: 'Comparison of TTL, CMOS, and ECL Voltage Transfer Curves, Noise Margins, Power & Speed',
  objective:
    'To measure the voltage transfer characteristic (V_out vs V_in) of TTL (74LS04), CMOS (74HC04), and ECL (MC10102) logic gates across their operating supply rails, determine V_IL, V_IH, V_OL, V_OH, high and low noise margins (NM_H = V_OH,min − V_IH,min and NM_L = V_IL,max − V_OL,max), static power dissipation P_D, and propagation delay t_pd, and compare all three digital logic families.',
  formulaSummary:
    'NM_H = V_OH,min − V_IH,min  |  NM_L = V_IL,max − V_OL,max  |  SPP = P_D × t_pd',
};

export const DLF_PRECAUTIONS: string[] = [
  'Keep the DC power supply switched OFF before mounting or changing TTL (74LS04), CMOS (74HC04), or ECL (MC10102) integrated circuits on the breadboard.',
  'Never exceed the strict +5.0 V ± 0.25 V rail limit for standard 74LS TTL devices, and confirm negative V_EE = −5.2 V polarity carefully before powering ECL chips.',
  'Handle CMOS ICs using anti-static precautions and tie all unused CMOS inputs directly to V_DD or GND—floating CMOS gates pick up stray noise and draw excessive shoot-through current.',
  'For ECL measurements, keep the input voltage sweep strictly within the negative ECL swing (−2.00 V to −0.40 V) and include proper pull-down termination resistors on the open-emitter outputs.',
  'Sweep the DC input source V_in smoothly in smaller increments near the switching threshold region (around 1.4 V for TTL, V_DD/2 for CMOS, and −1.29 V for ECL) to capture the steep VTC slope accurately.',
  'Verify common ground references between the power supply, variable DC input source, IC ground/V_CC pin, and both digital voltmeters before recording readings.',
  'Use a calibrated oscilloscope with short ground leads when measuring nanosecond propagation delays (especially 2 ns ECL transitions) to avoid probe ringing.',
];

export const DLF_REPORT: LabReportContent = {
  objective: DLF_TEXTS.objective,
  formula: DLF_TEXTS.formulaSummary,
  theory: [
    'Digital logic families are groups of compatible integrated circuits built with a common transistor technology and standardized voltage levels. The three classical families studied in honours digital electronics are Transistor-Transistor Logic (TTL, e.g., 74LS04), Complementary Metal-Oxide-Semiconductor (CMOS, e.g., 74HC04), and Emitter-Coupled Logic (ECL, e.g., MC10102).',
    'A gate’s static electrical robustness is described by its Voltage Transfer Characteristic (VTC), a plot of output voltage V_out against input voltage V_in. Four critical boundary parameters define valid logic states: V_OH,min (minimum output HIGH), V_OL,max (maximum output LOW), V_IH,min (minimum input recognized as HIGH), and V_IL,max (maximum input recognized as LOW).',
    'Noise immunity quantifies how much spurious voltage noise a circuit tolerates without false switching: High-State Noise Margin NM_H = V_OH,min − V_IH,min and Low-State Noise Margin NM_L = V_IL,max − V_OL,max. CMOS gates achieve symmetric rail-to-rail swings and wide noise margins (≈ 0.20 V_DD or higher) with microwatt static power, whereas TTL uses a saturating bipolar multi-emitter input and totem-pole output giving moderate speed (~9.5 ns) and 0.40–0.70 V noise margins at +5 V.',
    'ECL steers constant current through a differential NPN transistor pair operated strictly in the active (non-saturating) region around an internal reference V_BB ≈ −1.29 V (with V_EE = −5.2 V). Avoiding transistor saturation yields sub-3 ns propagation delays at the expense of higher continuous power dissipation (~25 mW/gate) and smaller noise margins (0.14–0.17 V). Overall efficiency is compared via the Speed-Power Product SPP = P_D × t_pd (in picojoules).',
  ],
  apparatus: [
    'Digital Logic Family Test Trainer with IC 74LS04 (TTL), IC 74HC04 (CMOS), and MC10102 (ECL)',
    'Regulated Dual-Polarity DC Power Supply (+3.3 V to +12.0 V and −5.2 V / −4.5 V)',
    'Variable Precision DC Input Voltage Source (0 to +12 V and −2.0 V to 0 V)',
    'Two 3½-digit Digital Multimeters (for V_in and V_out) and Milliammeter for supply current',
    'High-bandwidth Dual-Trace Oscilloscope for propagation delay t_pd measurement',
    'Breadboard, 0.1 µF decoupling capacitors, ECL pull-down resistors, and jumper leads',
  ],
  procedure: [
    'Confirm the DC power supply is switched OFF. Mount the selected logic gate IC (TTL 74LS04, CMOS 74HC04, or ECL MC10102) on the breadboard and tie any unused gate inputs to valid logic levels.',
    'Select the appropriate supply rail (+5.0 V for TTL, +5.0 V or +3.3–12 V for CMOS, or V_EE = −5.2 V with V_CC = 0 V for ECL) and verify wiring polarity before switching Power ON.',
    'Connect the variable DC input source across the gate input and ground, with Voltmeter 1 monitoring V_in and Voltmeter 2 monitoring the gate output V_out.',
    'Switch DC Power ON and set V_in to the lowest valid input value (e.g., 0.20 V for TTL/CMOS or −1.80 V for ECL). Record the steady-state HIGH output voltage V_out.',
    'Increase V_in stepwise across the LOW region, through the steep transition knee (around 1.4 V for TTL, V_DD/2 for CMOS, −1.29 V for ECL), and into the HIGH input region, logging at least three (ideally 5–7) distinct (V_in, V_out) points.',
    'Plot the Voltage Transfer Curve (V_out vs V_in), identify V_IL,max, V_IH,min, V_OL,max, and V_OH,min, and compute NM_H = V_OH,min − V_IH,min and NM_L = V_IL,max − V_OL,max.',
    'Record static supply power P_D and propagation delay t_pd to calculate Speed-Power Product SPP = P_D × t_pd, then compare TTL, CMOS, and ECL across speed, power, and noise margin.',
  ],
  discussion: [
    'Measured voltage transfer curves clearly reveal the sharp inverting transition of each family: asymmetric around ~1.38 V for TTL 74LS04, symmetric rail-to-rail at V_DD/2 for CMOS 74HC04, and narrow negative-voltage differential switching around −1.29 V for ECL MC10102.',
    'CMOS exhibits the widest noise margins (1.00 V symmetric at +5.0 V, scaling linearly up to 2.40 V at +12.0 V) and lowest static power dissipation (~0.01 mW), making it dominant for battery-powered and VLSI systems.',
    'ECL achieves the shortest propagation delay (~2.0 ns) because its differential NPN transistors never enter deep saturation, though its constant tail current draws ~25 mW per gate and narrows noise margins to 0.14–0.17 V.',
    'Low-Power Schottky TTL (74LS04) balances ~9.5 ns delay, 2.0 mW static power, and 0.40–0.70 V noise margins at a fixed +5.0 V supply, demonstrating the classic engineering trade-off between speed, power, and noise immunity.',
  ],
  precautions: DLF_PRECAUTIONS,
};

export const DLF_VIVA: VivaItem[] = [
  {
    id: 1,
    question: 'Define High-State Noise Margin (NM_H) and Low-State Noise Margin (NM_L) for a digital logic gate.',
    answer:
      'Noise margin is the maximum unwanted noise voltage superimposed on a signal line that a receiving gate can tolerate without misinterpreting the logic level. High-state noise margin is NM_H = V_OH,min − V_IH,min, and low-state noise margin is NM_L = V_IL,max − V_OL,max.',
  },
  {
    id: 2,
    question: 'Why does CMOS have nearly zero static power dissipation compared to TTL and ECL?',
    answer:
      'In a CMOS inverter, the PMOS pull-up and NMOS pull-down transistors are connected in series between V_DD and GND. In either steady logic state (LOW or HIGH), one MOSFET is ON and the complementary MOSFET is completely OFF, blocking DC current except tiny nanoampere leakage.',
  },
  {
    id: 3,
    question: 'Why is Emitter-Coupled Logic (ECL) significantly faster than standard TTL and CMOS?',
    answer:
      'ECL steers a constant current through a differential NPN transistor pair operated strictly in the active (non-saturating) region with a small ~0.85 V voltage swing. Because transistors never accumulate excess minority-carrier storage charge in saturation, switching delays drop to ~2 ns.',
  },
  {
    id: 4,
    question: 'Why does ECL operate with a negative supply rail (V_EE = −5.2 V, V_CC = 0 V) rather than a positive supply?',
    answer:
      'Tying the collector rail V_CC directly to quiet ground (0 V) eliminates power-supply noise from coupling directly into the emitter-follower output levels, which are referenced immediately below V_CC. That protects ECL’s small 0.14–0.17 V noise margins.',
  },
  {
    id: 5,
    question: 'What is the role of the totem-pole output stage in a TTL (74LS04) gate?',
    answer:
      'The totem-pole stage uses an active pull-up NPN transistor stacked above a pull-down NPN transistor. It provides low output impedance in both HIGH and LOW states, enabling fast charging of load capacitance without excessive static power dissipation.',
  },
  {
    id: 6,
    question: 'What is the Speed-Power Product (SPP) and what are its physical units?',
    answer:
      'The Speed-Power Product (figure of merit) is SPP = P_D × t_pd, multiplying average gate power dissipation (in mW) by propagation delay (in ns). Since 1 mW × 1 ns = 10⁻³ W × 10⁻⁹ s = 10⁻¹² J = 1 pJ, SPP represents the energy consumed per logic switching event in picojoules (lower is better).',
  },
  {
    id: 7,
    question: 'Why must unused inputs of a CMOS gate never be left floating, whereas floating TTL inputs behave as logic HIGH?',
    answer:
      'A CMOS MOSFET gate has an ultra-high insulated input impedance (> 10¹² Ω); a floating pin drifts into the mid-rail transition region, turning both PMOS and NMOS partially ON simultaneously and causing overheating. In TTL, an open input emitter behaves like a reverse-biased junction, internally sourcing HIGH.',
  },
  {
    id: 8,
    question: 'How does increasing the CMOS supply voltage V_DD from 3.3 V to 12 V affect noise margin and propagation delay?',
    answer:
      'Because CMOS thresholds scale ratiometrically (V_IL ≈ 0.3 V_DD, V_IH ≈ 0.7 V_DD), raising V_DD increases both NM_H and NM_L proportionally and increases MOSFET gate overdrive, which lowers propagation delay t_pd—at the cost of higher dynamic switching power (P_dyn ∝ C V_DD² f).',
  },
];
