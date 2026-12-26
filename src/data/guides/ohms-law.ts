import type { ExperimentLearningGuide } from '../guideShared';

const guide: ExperimentLearningGuide = {
  instruments: [
    {
      id: 'ohm-battery',
      partKey: 'dcBattery',
      banglaName: 'DC Battery Eliminator (6 V Supply)',
      englishName: 'DC Battery Eliminator (6 V Supply)',
      whatItDoes:
        'Supplies a steady direct current (DC) electromotive force (6.0 V) that drives current I around the series circuit.',
      howToUse:
        'Connect the positive (+) red terminal toward the ammeter positive terminal and the negative (−) black terminal through the plug key and rheostat.',
      commonMistakes:
        'Reversing the battery polarity, which drives analog ammeter and voltmeter pointers backward below zero.',
      beforeStarting:
        'Check that the battery voltage is steady and keep the plug key open while wiring the circuit.',
    },
    {
      id: 'ohm-key',
      partKey: 'plugKey',
      banglaName: 'One-Way Plug Key (Switch K)',
      englishName: 'One-Way Plug Key (Switch K)',
      whatItDoes:
        'Safely opens and closes the DC circuit so current flows only while taking measurements.',
      howToUse:
        'Insert the brass plug firmly to close the circuit during a reading, and remove it immediately afterward to keep the resistor coil cool.',
      commonMistakes:
        'Leaving the key closed for long intervals at high current, which heats the resistor wire and causes resistance R to drift upward.',
      beforeStarting:
        'Keep the plug key removed while connecting wires or changing the resistor coil.',
    },
    {
      id: 'ohm-rheostat',
      partKey: 'rheostat',
      banglaName: 'Sliding Wire Rheostat (R_h)',
      englishName: 'Sliding Wire Rheostat (R_h)',
      whatItDoes:
        'Acts as a variable series resistor so sliding the top contact smoothly changes the total circuit resistance, current I, and voltage V across the test resistor.',
      howToUse:
        'Connect one lower fixed terminal and the upper sliding rod terminal into the main loop, then slide the wiper smoothly to obtain several well-spaced (I, V) pairs.',
      commonMistakes:
        'Connecting both lower terminals of the rheostat (which gives a fixed resistance instead of a variable one) or starting at zero rheostat resistance where current surges.',
      beforeStarting:
        'Place the sliding wiper near the high-resistance end before closing the plug key for the first time.',
    },
    {
      id: 'ohm-ammeter',
      partKey: 'ammeter',
      banglaName: 'DC Ammeter (Connected in Series)',
      englishName: 'DC Ammeter (Connected in Series)',
      whatItDoes:
        'A low-resistance meter placed directly in series with the test resistor to measure the electric current I (in amperes, A) flowing through it.',
      howToUse:
        'Wire the ammeter in series with its positive (+) terminal facing the battery positive side, and read the pointer squarely at eye level to avoid parallax error.',
      commonMistakes:
        'Connecting the ammeter in parallel across the resistor or battery, which short-circuits the branch and can burn out the meter coil.',
      beforeStarting:
        'Confirm the pointer rests cleanly at 0.00 A when the plug key is open, and note the least count.',
    },
    {
      id: 'ohm-resistor',
      partKey: 'testResistor',
      banglaName: 'Test Resistor Coil (R)',
      englishName: 'Test Resistor Coil (R)',
      whatItDoes:
        'An ohmic resistance wire coil (manganin, constantan, or nichrome) whose unknown resistance R is verified using V = I · R.',
      howToUse:
        'Clamp the resistor terminals tightly into the circuit binding posts and keep current moderate so its temperature stays nearly constant.',
      commonMistakes:
        'Leaving loose binding-post contacts (which adds unwanted contact resistance) or letting excessive current overheat the wire.',
      beforeStarting:
        'Clean the wire ends and tighten the binding screws firmly before closing the key.',
    },
    {
      id: 'ohm-voltmeter',
      partKey: 'voltmeter',
      banglaName: 'DC Voltmeter (Connected in Parallel)',
      englishName: 'DC Voltmeter (Connected in Parallel)',
      whatItDoes:
        'A high-resistance meter connected directly in parallel across the two ends of the test resistor to measure the potential difference V (in volts, V).',
      howToUse:
        'Connect the voltmeter positive (+) lead to the higher-potential end of the resistor (the side where current enters) and the negative (−) lead to the other end.',
      commonMistakes:
        'Connecting the voltmeter in series with the circuit, which blocks almost all current because of its very high internal resistance.',
      beforeStarting:
        'Check for zero error when the plug key is open and read the scale perpendicular to the dial.',
    },
  ],
  steps: [
    {
      stepNumber: 1,
      title: 'Inspect the meters and check zero error',
      instruction:
        'Before connecting power, inspect both the DC ammeter and DC voltmeter dials. Note their ranges and least counts, and check that both needles rest exactly on zero.',
      highlightPartKey: 'ammeter',
    },
    {
      stepNumber: 2,
      title: 'Build the series loop with the key open',
      instruction:
        'With the plug key removed, connect the DC battery, plug key, sliding rheostat, DC ammeter, and test resistor coil in one clean series loop, keeping positive (+) meter terminals facing the positive battery side.',
      highlightPartKey: 'dcBattery',
    },
    {
      stepNumber: 3,
      title: 'Connect the voltmeter in parallel across the resistor',
      instruction:
        'Attach the high-resistance DC voltmeter directly across the two terminals of the test resistor coil so it measures only the potential difference V across R.',
      highlightPartKey: 'voltmeter',
    },
    {
      stepNumber: 4,
      title: 'Start with the rheostat at high resistance',
      instruction:
        'Slide the rheostat wiper near the maximum-resistance end so the starting current is small and safe, protecting the ammeter and preventing resistor heating.',
      highlightPartKey: 'rheostat',
    },
    {
      stepNumber: 5,
      title: 'Close the plug key and check deflections',
      instruction:
        'Insert the plug into the one-way key firmly. Verify that both the ammeter and voltmeter pointers deflect smoothly forward without exceeding full scale.',
      highlightPartKey: 'plugKey',
    },
    {
      stepNumber: 6,
      title: 'Read current I and voltage V steadily',
      instruction:
        'Once the pointers settle, read the ammeter current I (in A) and the voltmeter potential difference V (in V) straight on at eye level, and record both in the observation table.',
      highlightPartKey: 'testResistor',
    },
    {
      stepNumber: 7,
      title: 'Vary the rheostat and collect at least 3–6 distinct pairs',
      instruction:
        'Move the rheostat wiper contact in steps to change the voltage across the resistor and record at least 3 to 6 well-spaced (I, V) readings. Open the plug key briefly between readings if the current is high so the wire stays cool.',
      highlightPartKey: 'rheostat',
    },
    {
      stepNumber: 8,
      title: 'Compute R = V / I and plot the V versus I graph',
      instruction:
        'Calculate R = V / I for each reading to confirm it remains constant, plot potential difference V (y-axis) against current I (x-axis), draw the straight line through the origin (0, 0), and verify that its slope ΔV / ΔI equals the mean resistance R.',
      highlightPartKey: 'voltmeter',
    },
  ],
};

export default guide;
