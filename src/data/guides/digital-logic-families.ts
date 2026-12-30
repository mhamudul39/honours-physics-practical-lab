import type { ExperimentLearningGuide } from '../guideShared';

const digitalLogicFamiliesGuide: ExperimentLearningGuide = {
  instruments: [
    {
      id: 'dlf-family-ic',
      partKey: 'familyGate',
      banglaName: 'Logic Family Gate Under Test (TTL / CMOS / ECL)',
      englishName: 'Logic Family Gate Under Test (TTL / CMOS / ECL)',
      whatItDoes:
        'Provides the active digital inverter/NOR gate for each technology—74LS04 (TTL multi-emitter + totem-pole), 74HC04 (complementary PMOS/NMOS), or MC10102 (non-saturating ECL differential pair).',
      howToUse:
        'Insert the chosen IC across the breadboard centre channel with power OFF, tie all unused inputs to valid rails, and decouple the supply pins with a 0.1 µF ceramic capacitor.',
      commonMistakes:
        'Leaving unused CMOS inputs floating, applying +9 V to a +5 V TTL chip, or reversing the negative V_EE rail on an ECL IC.',
      beforeStarting:
        'Verify the IC part number and pinout before connecting supply rails.',
    },
    {
      id: 'dlf-supply',
      partKey: 'powerSupply',
      banglaName: 'Regulated Dual-Polarity DC Supply',
      englishName: 'Regulated Dual-Polarity DC Supply',
      whatItDoes:
        'Supplies the rated operating rail for the chosen family: +5.0 V (±5%) for TTL, +3.3 V to +12.0 V for CMOS, or negative V_EE = −5.2 V (V_CC = 0 V) for ECL.',
      howToUse:
        'Select the target rail while the power switch is OFF, verify polarity with a multimeter, then energise the circuit before starting the V_in sweep.',
      commonMistakes:
        'Powering the board before checking voltage limits or attempting VTC readings while power is still OFF.',
      beforeStarting:
        'Confirm the power toggle starts in the OFF standby position.',
    },
    {
      id: 'dlf-vin',
      partKey: 'inputSweep',
      banglaName: 'Variable DC Input Source (V_in Sweep)',
      englishName: 'Variable DC Input Source (V_in Sweep)',
      whatItDoes:
        'Applies a smoothly adjustable DC voltage to the gate input so you can trace the full Voltage Transfer Characteristic (V_out vs V_in) across LOW, transition, and HIGH states.',
      howToUse:
        'Start near the lowest valid logic input (0.2 V for TTL/CMOS or −1.80 V for ECL) and step gradually through the transition knee up to logic HIGH.',
      commonMistakes:
        'Driving V_in beyond the supply rail (which forward-biases ESD protection diodes) or taking too few points around the transition threshold.',
      beforeStarting:
        'Match the input sweep window to the active family’s operating voltage range.',
    },
    {
      id: 'dlf-dmm',
      partKey: 'outputMeter',
      banglaName: 'Output Digital Voltmeter (V_out)',
      englishName: 'Output Digital Voltmeter (V_out)',
      whatItDoes:
        'Measures the steady-state gate output voltage V_out corresponding to each V_in step so V_OH, V_OL, and the inverting transfer knee can be verified.',
      howToUse:
        'Connect the positive lead to the gate output pin and the COM lead to circuit ground (0 V); allow the reading to settle before recording.',
      commonMistakes:
        'Forgetting the pull-down load resistor on an ECL open-emitter output or misreading negative voltage signs on ECL.',
      beforeStarting:
        'Select DC Volts mode and verify common ground continuity.',
    },
    {
      id: 'dlf-timing',
      partKey: 'timingProbe',
      banglaName: 'Propagation Delay & Static Power Probe',
      englishName: 'Propagation Delay & Static Power Probe',
      whatItDoes:
        'Measures nanosecond gate switching delay t_pd (50% input edge to 50% output edge) and quiescent supply power P_D = |V_supply| × I_supply per gate.',
      howToUse:
        'Monitor supply current on the milliammeter to compute static power per gate and observe input-to-output edge lag on a high-bandwidth oscilloscope.',
      commonMistakes:
        'Dividing total quad/hex IC current by 1 instead of the number of gates on the chip when reporting per-gate power P_D.',
      beforeStarting:
        'Record all V_in sweep points for one family before comparing against the next family.',
    },
  ],
  steps: [
    {
      stepNumber: 1,
      title: 'Confirm DC power is OFF and select the logic family IC',
      instruction:
        'Ensure the regulated DC power supply is switched OFF. Mount the gate under test—TTL (74LS04), CMOS (74HC04), or ECL (MC10102)—on the breadboard and tie unused inputs to valid rails.',
      highlightPartKey: 'familyGate',
    },
    {
      stepNumber: 2,
      title: 'Set the family-rated supply voltage rail',
      instruction:
        'Configure the supply voltage to match the selected family (+5.0 V for TTL, +3.3 V to +12.0 V for CMOS, or V_EE = −5.2 V with V_CC = 0 V for ECL) while keeping output power OFF.',
      highlightPartKey: 'powerSupply',
    },
    {
      stepNumber: 3,
      title: 'Connect the variable V_in source and output voltmeter',
      instruction:
        'Wire the variable DC input voltage source to the gate input pin, connect Voltmeter 1 across V_in, and connect Voltmeter 2 from the gate output pin to circuit ground.',
      highlightPartKey: 'inputSweep',
    },
    {
      stepNumber: 4,
      title: 'Switch DC power ON and verify standby HIGH output',
      instruction:
        'Switch the DC supply ON and set V_in near the low end of the family range (0.20 V for TTL/CMOS or −1.80 V for ECL). Confirm V_out settles cleanly at the HIGH output level (V_OH).',
      highlightPartKey: 'outputMeter',
    },
    {
      stepNumber: 5,
      title: 'Sweep V_in across LOW, transition, and HIGH regions',
      instruction:
        'Increase V_in stepwise across the input range, taking extra points around the switching threshold (~1.4 V for TTL, V_DD/2 for CMOS, −1.29 V for ECL) and recording V_out at each distinct V_in.',
      highlightPartKey: 'inputSweep',
    },
    {
      stepNumber: 6,
      title: 'Plot the Voltage Transfer Curve (V_out vs V_in)',
      instruction:
        'Inspect the plotted V_out vs V_in transfer curve from your recorded points to verify the inverting transition slope and confirm V_OL, V_OH, V_IL, and V_IH boundaries.',
      highlightPartKey: 'outputMeter',
    },
    {
      stepNumber: 7,
      title: 'Calculate High and Low Noise Margins (NM_H and NM_L)',
      instruction:
        'Evaluate NM_H = V_OH,min − V_IH,min and NM_L = V_IL,max − V_OL,max from the family’s verified logic levels and check the Speed-Power Product SPP = P_D × t_pd.',
      highlightPartKey: 'timingProbe',
    },
    {
      stepNumber: 8,
      title: 'Compare speed, power, and noise margin across TTL, CMOS, and ECL',
      instruction:
        'Examine the three-family comparison table in the Result section to contrast CMOS microwatt power & wide noise margins, ECL 2 ns speed, and TTL balanced 5 V performance.',
      highlightPartKey: 'familyGate',
    },
  ],
};

export default digitalLogicFamiliesGuide;
