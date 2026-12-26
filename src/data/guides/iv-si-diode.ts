import type { ExperimentLearningGuide } from '../guideShared';

const guide: ExperimentLearningGuide = {
  instruments: [
    {
      id: 'sd-dc-supply',
      partKey: 'dcSupply',
      banglaName: 'Variable DC Power Supply & Power Key (K)',
      englishName: 'Variable DC Power Supply & Power Key (K)',
      whatItDoes:
        'Provides steady DC EMF across the rheostat potential divider to bias the silicon p-n junction diode in either forward or reverse polarity.',
      howToUse:
        'Keep the power key OFF while wiring or reversing leads. Double-check positive (+) and negative (−) terminal polarity before closing the key.',
      commonMistakes:
        'Closing the power key with reversed voltmeter or milliammeter leads, or applying a high voltage directly across the diode without a rheostat and protection resistor.',
      beforeStarting:
        'Verify the power key is OFF and confirm the rheostat wiper is positioned at zero output (0.00 V).',
    },
    {
      id: 'sd-rheostat',
      partKey: 'rheostat',
      banglaName: 'Rheostat Wired as a Potential Divider (Potentiometer)',
      englishName: 'Rheostat Wired as a Potential Divider (Potentiometer)',
      whatItDoes:
        'Smoothly varies the applied voltage V_tap from 0 V upward in tiny steps so you can map both the flat cut-in region and the steep conducting region accurately.',
      howToUse:
        'Connect the DC supply across the two fixed end terminals of the rheostat, and tap the variable voltage between the sliding wiper and the lower fixed end.',
      commonMistakes:
        'Wiring the rheostat as a simple two-terminal variable resistor instead of a three-terminal potential divider, which prevents starting smoothly from 0.00 V.',
      beforeStarting:
        'Move the sliding wiper fully to the zero-volt end so initial voltage and diode current are zero when power is switched ON.',
    },
    {
      id: 'sd-resistor',
      partKey: 'protectionResistor',
      banglaName: 'Series Current-Limiting Protection Resistor (R_s = 100 Ω)',
      englishName: 'Series Current-Limiting Protection Resistor (R_s = 100 Ω)',
      whatItDoes:
        'Limits the surge of forward current once the silicon diode crosses its knee voltage, protecting both the p-n junction and the milliammeter from thermal burnout.',
      howToUse:
        'Always keep R_s wired directly in series with the diode and milliammeter branch — never bypass it during forward-bias measurements.',
      commonMistakes:
        'Omitting the series resistor: above the knee voltage, diode resistance drops very low and even a small extra voltage can send destructive current through the junction.',
      beforeStarting:
        'Check that the 100 Ω protection resistor is firmly seated in series between the rheostat wiper and the meter/diode branch.',
    },
    {
      id: 'sd-diode',
      partKey: 'siliconDiode',
      banglaName: 'Silicon p-n Junction Diode (Anode P & Cathode N)',
      englishName: 'Silicon p-n Junction Diode (Anode P & Cathode N)',
      whatItDoes:
        'Conducts current strongly in one direction (forward bias, once voltage exceeds the knee barrier) and blocks current in the opposite direction (reverse bias, leaving only tiny microampere saturation leakage).',
      howToUse:
        'Identify the silver/white band on the diode body marking the Cathode (N-side). For forward bias connect Anode (P) to (+) and Cathode (N) to (−); for reverse bias reverse the diode polarity.',
      commonMistakes:
        'Misreading the cathode band and wiring the diode backwards during forward bias, or letting forward current exceed the safe 50 mA rating.',
      beforeStarting:
        'Inspect the silver cathode stripe carefully to verify whether the diode is oriented for forward bias or reverse bias.',
    },
    {
      id: 'sd-milliammeter',
      partKey: 'milliammeter',
      banglaName: 'Milliammeter (mA) / Microammeter (μA) in Series',
      englishName: 'Milliammeter (mA) / Microammeter (μA) in Series',
      whatItDoes:
        'Measures forward diode current I_f in milliamperes (0–50 mA) and reverse saturation current I_r in microamperes (0–20 μA).',
      howToUse:
        'Wire strictly in series with the diode and protection resistor, matching (+) terminal to the higher-potential side. Switch to the μA range when measuring tiny reverse current.',
      commonMistakes:
        'Leaving the meter on the mA range in reverse bias (so microampere current reads 0.00) or keeping the μA range connected in forward bias (which instantly pegs or damages the meter).',
      beforeStarting:
        'Check zero reading and verify the correct scale (mA for forward bias, μA for reverse bias) and terminal polarity.',
    },
    {
      id: 'sd-voltmeter',
      partKey: 'voltmeter',
      banglaName: 'DC Voltmeter (V) Connected Across the Diode',
      englishName: 'DC Voltmeter (V) Connected Across the Diode',
      whatItDoes:
        'Measures the true potential difference V_f (or V_r) directly across the diode terminals alone, excluding the voltage drop across the series protection resistor R_s.',
      howToUse:
        'Connect strictly in parallel across the anode and cathode leads of the silicon diode, matching red (+) and black (−) polarity to the active bias direction.',
      commonMistakes:
        'Connecting the voltmeter across the power supply or across both the resistor and diode together, which adds the I·R_s drop and skews the knee voltage much too high.',
      beforeStarting:
        'Verify the voltmeter leads clip directly across the diode terminals on a suitable DC range (0–2 V for forward bias, 0–20 V for reverse bias).',
    },
  ],
  steps: [
    {
      stepNumber: 1,
      title: 'Inspect the silicon diode polarity and wire the forward-bias circuit',
      instruction:
        'Identify the silver cathode band (N-side) and anode (P-side) of the silicon diode. With the DC power key OFF, wire the DC supply across the two fixed ends of the rheostat (potential divider), then connect the wiper through the 100 Ω series protection resistor and milliammeter (mA) to the diode anode, returning the cathode to the negative terminal.',
      highlightPartKey: 'siliconDiode',
    },
    {
      stepNumber: 2,
      title: 'Connect the voltmeter strictly in parallel across the diode',
      instruction:
        'Attach the voltmeter (+) lead to the anode and (−) lead to the cathode directly across the diode terminals so you measure pure diode voltage V_f without the voltage drop of the protection resistor.',
      highlightPartKey: 'voltmeter',
    },
    {
      stepNumber: 3,
      title: 'Set the rheostat wiper to zero and verify polarity before powering ON',
      instruction:
        'Move the rheostat wiper all the way to the 0.00 V end. Double-check battery, milliammeter, voltmeter, and diode polarities, then close the DC power key.',
      highlightPartKey: 'rheostat',
    },
    {
      stepNumber: 4,
      title: 'Record low-voltage forward readings below the knee region',
      instruction:
        'Slowly advance the rheostat wiper in small steps across the cut-in region (for example 0.2 V to 0.55 V). Observe on the milliammeter that forward current I_f remains nearly zero while the depletion barrier opposes charge flow, and record each (V_f, I_f) pair.',
      highlightPartKey: 'milliammeter',
    },
    {
      stepNumber: 5,
      title: 'Take closely spaced readings through the knee and linear conducting region',
      instruction:
        'Continue advancing the rheostat wiper smoothly as current begins to climb sharply around the knee bend, taking at least 5 distinct forward readings overall with multiple points in the linear conducting region (above 5 mA). Always keep forward current safely below the 50 mA maximum rating.',
      highlightPartKey: 'protectionResistor',
    },
    {
      stepNumber: 6,
      title: 'Return rheostat wiper to zero, switch OFF, and rewire for reverse bias',
      instruction:
        'Move the rheostat wiper back to 0 V and open the power key. Reverse the diode (or battery and meter polarities) so the cathode (N-side) faces positive potential, and replace the milliammeter with the microammeter (μA) to detect tiny reverse current.',
      highlightPartKey: 'dcSupply',
    },
    {
      stepNumber: 7,
      title: 'Record reverse saturation current I_r across reverse voltages V_r',
      instruction:
        'Close the power key and step the reverse bias voltage V_r upward (for example 2 V to 14 V, well below breakdown). Note how the reverse saturation current I_r stays very small (a few microamperes) and changes very slowly with voltage.',
      highlightPartKey: 'milliammeter',
    },
    {
      stepNumber: 8,
      title: 'Plot I vs V to find knee voltage V_knee and dynamic resistance r_d',
      instruction:
        'Plot forward current I_f (mA) against diode voltage V_f (V) and reverse current I_r (μA) against V_r (V). Draw the straight tangent line along the linear conducting portion of the forward curve: its voltage intercept gives the knee voltage V_knee, and its inverse slope r_d = ΔV / ΔI gives the dynamic forward resistance.',
      highlightPartKey: 'siliconDiode',
    },
  ],
};

export default guide;
