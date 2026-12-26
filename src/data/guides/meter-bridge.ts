import type { ExperimentLearningGuide } from '../guideShared';

const guide: ExperimentLearningGuide = {
  instruments: [
    {
      id: 'mb-wire',
      partKey: 'wire',
      banglaName: '100 cm Resistance Wire & Scale',
      englishName: '100 cm Resistance Wire & Scale',
      whatItDoes:
        'Taut 100 cm uniform resistance wire (manganin or constantan) mounted above a 0–100 cm scale to locate the null point (ℓ).',
      howToUse:
        'Tap the jockey lightly along the wire to locate zero deflection and read ℓ directly on the scale.',
      commonMistakes:
        'Dragging the jockey firmly across the wire, which scratches it and destroys uniform cross-section.',
      beforeStarting:
        'Check that the wire is taut and aligned with the 0 cm and 100 cm scale ends.',
    },
    {
      id: 'mb-unknown',
      partKey: 'unknownX',
      banglaName: 'Unknown Resistance Coil',
      englishName: 'Unknown Resistance Coil',
      whatItDoes:
        'Connected in the left gap; its unknown resistance X is what this experiment determines.',
      howToUse:
        'Tighten both leads of the coil firmly under the brass binding screws in the left gap.',
      commonMistakes:
        'Leaving loose terminal screws, which adds extra contact resistance.',
      beforeStarting:
        'Confirm the unknown coil is in the left gap (putting it in the right gap inverts the ratio).',
    },
    {
      id: 'mb-resbox',
      partKey: 'resistanceBox',
      banglaName: 'Resistance Box (S)',
      englishName: 'Resistance Box (S)',
      whatItDoes:
        'Connected in the right gap to apply a known resistance S (1–50 Ω).',
      howToUse:
        'Pull out the required resistance plug and press all other plugs firmly into place. In the simulation, use the S slider or input.',
      commonMistakes:
        'Leaving unused plugs loose, which silently increases the actual resistance S.',
      beforeStarting:
        'Start with a moderate value (such as S = 10 Ω) so the null point falls near the middle.',
    },
    {
      id: 'mb-galvo',
      partKey: 'galvanometer',
      banglaName: 'Center-Zero Galvanometer',
      englishName: 'Center-Zero Galvanometer',
      whatItDoes:
        'Indicates when the bridge is balanced. When the needle rests at 0, no current flows through the bridge branch.',
      howToUse:
        'Tap the jockey near both ends first to verify opposite deflections, then narrow in to find exact 0.',
      commonMistakes:
        'Reading the needle from an angle (parallax) or recording ℓ before the needle reaches 0.',
      beforeStarting:
        'Verify that the needle rests at 0 when the plug key is open.',
    },
    {
      id: 'mb-battery',
      partKey: 'battery',
      banglaName: 'DC Battery Source',
      englishName: 'DC Battery Source',
      whatItDoes:
        'Supplies steady DC current to the Meter Bridge circuit.',
      howToUse:
        'Connect the positive (+) red lead to left terminal A and the negative (−) black lead through the key to right terminal B.',
      commonMistakes:
        'Leaving the battery connected continuously, which heats the wire and changes its resistance.',
      beforeStarting:
        'Check that battery terminals and leads are clean and tightened.',
    },
    {
      id: 'mb-key',
      partKey: 'plugKey',
      banglaName: 'One-Way Plug Key',
      englishName: 'One-Way Plug Key',
      whatItDoes:
        'Switches circuit current ON or OFF safely.',
      howToUse:
        'Close (ON) the key only while locating the null point; open (OFF) it immediately afterwards.',
      commonMistakes:
        'Searching for zero while the key is OFF — the galvanometer will read zero everywhere!',
      beforeStarting:
        'Turn the key ON briefly and confirm the galvanometer deflects.',
    },
    {
      id: 'mb-jockey',
      partKey: 'jockey',
      banglaName: 'Sliding Jockey',
      englishName: 'Sliding Jockey',
      whatItDoes:
        'Pointed contact probe connected to the galvanometer to tap along the 100 cm wire and locate ℓ.',
      howToUse:
        'Hold the insulated handle (drag in the simulation) and tap lightly until the galvanometer reads 0.',
      commonMistakes:
        'Touching the bare metal tip with fingers or scraping the jockey along the wire.',
      beforeStarting:
        'Check that the jockey lead is tightly connected to the galvanometer terminal.',
    },
  ],
  steps: [
    {
      stepNumber: 1,
      title: 'Wire up the Meter Bridge circuit',
      instruction:
        'Connect battery (+) to left end A and battery (−) through the plug key to right end B. Connect the middle brass strip to galvanometer (+), and the jockey to galvanometer (−).',
      highlightPartKey: 'battery',
    },
    {
      stepNumber: 2,
      title: 'Mount unknown X and resistance box S',
      instruction:
        'Connect the unknown coil X firmly in the left gap and the known resistance box S in the right gap using thick, clean connecting leads.',
      highlightPartKey: 'unknownX',
    },
    {
      stepNumber: 3,
      title: 'Test for opposite deflections',
      instruction:
        'Close the plug key (ON) and tap the jockey near 0 cm and near 100 cm. The galvanometer needle must deflect in opposite directions to confirm proper connections.',
      simulationNote: 'Turn the key ON and move the jockey near both ends to verify opposite deflections.',
      highlightPartKey: 'galvanometer',
    },
    {
      stepNumber: 4,
      title: 'Select known resistance S',
      instruction:
        'Choose a moderate value of S (such as 10 or 12 Ω) so the null point falls near the middle (40–60 cm) where end error is minimized. Keep all other box plugs pressed tight.',
      simulationNote: 'Set known resistance S using the control below.',
      highlightPartKey: 'resistanceBox',
    },
    {
      stepNumber: 5,
      title: 'Locate the null point (ℓ)',
      instruction:
        'Hold the insulated jockey handle and lift-and-tap lightly along the wire without sliding. The position where the galvanometer shows exact zero is the null point ℓ.',
      simulationNote: 'Slide the jockey left and right until the galvanometer reads 0.',
      highlightPartKey: 'jockey',
    },
    {
      stepNumber: 6,
      title: 'Read ℓ without parallax and switch OFF',
      instruction:
        'Look straight down at the metre scale and record ℓ (from end A) and (100 − ℓ) (from end B). Open the plug key (OFF) right away so the wire does not heat up.',
      highlightPartKey: 'wire',
    },
    {
      stepNumber: 7,
      title: 'Take multiple readings with different S',
      instruction:
        'Repeat for at least 5–6 values of S (such as 9, 10, 12, 15, 18 Ω so ℓ stays within 40–60 cm) and record each (S, ℓ, 100 − ℓ) row. Interchanging X and S further cancels end error.',
      simulationNote: 'Add a reading to the table below for each distinct S.',
      highlightPartKey: 'resistanceBox',
    },
    {
      stepNumber: 8,
      title: 'Calculate unknown resistance X',
      instruction:
        'For each reading, apply the Wheatstone bridge formula X = S · [ℓ / (100 − ℓ)] in ohms (Ω). Average all values and verify against the S vs ℓ graph.',
      simulationNote: 'Check the Graph and Calculation sections below.',
      highlightPartKey: 'unknownX',
    },
    {
      stepNumber: 9,
      title: 'Review result, error, and precautions',
      instruction:
        'Compare mean X with the standard value to compute percentage error. Never scrape the jockey on the wire, tighten all terminals, and keep the key OFF between readings.',
      simulationNote: 'Check the Result and Precautions sections below.',
      highlightPartKey: 'plugKey',
    },
  ],
};

export default guide;
