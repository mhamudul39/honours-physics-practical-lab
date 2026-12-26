import type { ExperimentLearningGuide } from '../guideShared';

const guide: ExperimentLearningGuide = {
  instruments: [
    {
      id: 'zd-dc-supply',
      partKey: 'dcSupply',
      banglaName: 'Regulated DC Power Supply & Power Key (K)',
      englishName: 'Regulated DC Power Supply & Power Key (K)',
      whatItDoes:
        'Supplies steady DC voltage (up to ~14 V in reverse bias and ~6 V in forward bias) across the rheostat potential divider so the Zener diode can be swept smoothly through breakdown.',
      howToUse:
        'Keep the power key OFF whenever wiring or changing bias polarity. Confirm positive (+) and negative (−) terminals before energizing the circuit.',
      commonMistakes:
        'Applying a high reverse supply voltage directly across the Zener diode without the series protection resistor, which exceeds the diode power rating almost instantly.',
      beforeStarting:
        'Confirm the power key is OFF and the rheostat wiper rests at the zero-volt end.',
    },
    {
      id: 'zd-rheostat',
      partKey: 'rheostat',
      banglaName: 'Rheostat Wired as a Potential Divider (Potentiometer)',
      englishName: 'Rheostat Wired as a Potential Divider (Potentiometer)',
      whatItDoes:
        'Adjusts the tapped voltage V_tap smoothly from 0 V upward so you can observe flat blocking before breakdown and fine current steps inside the steep Zener breakdown region.',
      howToUse:
        'Connect the DC supply across both fixed ends of the rheostat and take the variable output between the movable wiper and the zero-volt end.',
      commonMistakes:
        'Advancing the rheostat wiper too quickly past the breakdown voltage, causing Zener current and power dissipation P = V·I to jump above the maximum power rating.',
      beforeStarting:
        'Move the rheostat wiper completely back to 0.00 V before closing the power key.',
    },
    {
      id: 'zd-resistor',
      partKey: 'protectionResistor',
      banglaName: 'Series Current-Limiting Resistor (R_s = 100 Ω)',
      englishName: 'Series Current-Limiting Resistor (R_s = 100 Ω)',
      whatItDoes:
        'Absorbs the excess supply voltage (V_tap − V_Z) once the Zener diode enters breakdown, limiting reverse current I_r so diode power stays safely within its wattage rating.',
      howToUse:
        'Always wire R_s strictly in series between the rheostat wiper and the milliammeter/Zener branch in both reverse and forward bias.',
      commonMistakes:
        'Bypassing the series resistor: in Zener breakdown, dynamic resistance drops to only ~10 Ω, so an unprotected Zener diode overheats and burns out immediately.',
      beforeStarting:
        'Verify the 100 Ω protection resistor is tightly connected in series with the diode branch.',
    },
    {
      id: 'zd-diode',
      partKey: 'zenerDiode',
      banglaName: 'Silicon Zener Diode (Bent Cathode Bar)',
      englishName: 'Silicon Zener Diode (Bent Cathode Bar)',
      whatItDoes:
        'Heavily doped silicon p-n junction designed to operate safely in reverse breakdown at a steady Zener voltage V_Z (providing voltage regulation), while behaving like a normal silicon diode in forward bias.',
      howToUse:
        'For reverse breakdown (normal Zener operation), connect the banded Cathode (N) to positive (+) and Anode (P) to negative (−). For forward bias, connect Anode (P) to (+) and Cathode (N) to (−).',
      commonMistakes:
        'Confusing Zener reverse operation with ordinary diode forward wiring, or allowing P = V_r × I_r to exceed the safe maximum power rating (400 mW).',
      beforeStarting:
        'Check the cathode stripe orientation and note the maximum safe power dissipation rating (400 mW).',
    },
    {
      id: 'zd-milliammeter',
      partKey: 'milliammeter',
      banglaName: 'DC Milliammeter (mA) in Series',
      englishName: 'DC Milliammeter (mA) in Series',
      whatItDoes:
        'Measures the Zener breakdown current I_r in reverse bias and forward current I_f in forward bias (both in milliamperes) so you can plot I vs V and monitor power P = V · I.',
      howToUse:
        'Wire strictly in series with R_s and the Zener diode, matching (+) terminal polarity to the direction of current flow.',
      commonMistakes:
        'Connecting the milliammeter in parallel across the Zener diode (shorting the branch) or ignoring high current readings that push power above the diode rating.',
      beforeStarting:
        'Verify zero pointer reading and correct series polarity on the 0–100 mA range.',
    },
    {
      id: 'zd-voltmeter',
      partKey: 'voltmeter',
      banglaName: 'DC Voltmeter (V) Connected Across the Zener Diode',
      englishName: 'DC Voltmeter (V) Connected Across the Zener Diode',
      whatItDoes:
        'Measures the exact potential difference V_r (or V_f) directly across the Zener diode terminals, demonstrating how voltage stays nearly constant once breakdown begins.',
      howToUse:
        'Connect strictly in parallel across the Zener diode terminals alone — never across the series resistor R_s — matching voltmeter (+) to the positive diode lead.',
      commonMistakes:
        'Placing the voltmeter across the rheostat tap instead of across the diode, which includes the I·R_s voltage drop and hides the flat voltage-regulation cliff.',
      beforeStarting:
        'Confirm parallel leads clip directly onto the Zener cathode and anode on a suitable DC voltage range.',
    },
  ],
  steps: [
    {
      stepNumber: 1,
      title: 'Inspect the Zener diode polarity and wire the reverse-bias circuit',
      instruction:
        'Identify the cathode band (N-side) and anode (P-side) of the Zener diode. With the DC power key OFF, connect the DC supply across the two fixed terminals of the rheostat potential divider, then wire the wiper through the 100 Ω series protection resistor and milliammeter (mA) to the Zener cathode (N), returning the anode (P) to negative.',
      highlightPartKey: 'zenerDiode',
    },
    {
      stepNumber: 2,
      title: 'Connect the DC voltmeter strictly in parallel across the Zener diode',
      instruction:
        'Attach the voltmeter (+) lead to the cathode and (−) lead to the anode directly across the Zener diode so you measure pure diode voltage V_r without the drop across the 100 Ω resistor.',
      highlightPartKey: 'voltmeter',
    },
    {
      stepNumber: 3,
      title: 'Set the rheostat wiper to zero and verify polarity before closing the key',
      instruction:
        'Move the rheostat wiper completely to 0.00 V, verify battery, meter, and diode polarities carefully, and close the DC power key.',
      highlightPartKey: 'rheostat',
    },
    {
      stepNumber: 4,
      title: 'Record reverse readings below the breakdown region',
      instruction:
        'Advance the rheostat wiper smoothly across low reverse voltages (such as 2.0 V and 4.0 V). Observe that reverse current stays practically zero on the milliammeter while the diode blocks current, and record each (V_r, I_r) observation.',
      highlightPartKey: 'milliammeter',
    },
    {
      stepNumber: 5,
      title: 'Step carefully into Zener breakdown while monitoring power rating',
      instruction:
        'Continue raising the rheostat tap voltage gently until reverse current surges sharply while diode voltage V_r stays tightly regulated. Record at least 5 distinct reverse readings overall (including multiple breakdown points above 5 mA), checking P = V_r × I_r so you never exceed the 400 mW safe power rating.',
      highlightPartKey: 'protectionResistor',
    },
    {
      stepNumber: 6,
      title: 'Return rheostat wiper to zero, switch OFF, and rewire for forward bias',
      instruction:
        'Move the rheostat wiper back to 0.00 V and open the power key. Reverse the Zener diode (or supply and meter polarities) so the anode (P) connects to positive (+) and the cathode (N) connects to negative (−).',
      highlightPartKey: 'dcSupply',
    },
    {
      stepNumber: 7,
      title: 'Record forward-bias readings across the forward knee region',
      instruction:
        'Close the power key and advance the rheostat slowly in forward bias from 0 V upward to record forward voltages V_f and currents I_f (confirming normal silicon diode forward conduction while staying within safe current and power limits).',
      highlightPartKey: 'zenerDiode',
    },
    {
      stepNumber: 8,
      title: 'Plot bipolar I vs V to find Zener voltage V_Z and dynamic resistance r_z',
      instruction:
        'Plot forward points (+V_f, +I_f) in Quadrant I and reverse points (−V_r, −I_r) in Quadrant III. Draw the straight tangent along the steep reverse breakdown portion: its voltage intercept gives Zener breakdown voltage V_Z, and its inverse slope r_z = ΔV / ΔI gives the dynamic breakdown resistance.',
      highlightPartKey: 'zenerDiode',
    },
  ],
};

export default guide;
