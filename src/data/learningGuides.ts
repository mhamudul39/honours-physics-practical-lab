export const GUIDE_TEXTS = {
  instrumentHeading: 'Instrument Guide',
  whatItDoes: 'What it does',
  howToUse: 'How to use it',
  commonMistakes: 'Common mistakes',
  beforeStarting: 'Before starting',
  stepGuideHeading: 'Step-by-Step Guide',
  startStepGuide: 'Start Step-by-Step Guide',
  nextStep: 'Next Step',
  prevStep: 'Previous Step',
  closeGuide: 'Close Guide',
  simulationPracticeLabel: 'Try in simulation',
} as const;

/** Kept for compatibility with callers; returns plain ASCII digits. */
export function toBanglaDigits(value: number | string): string {
  return String(value);
}

export interface InstrumentGuideItem {
  id: string;
  /** Matches HighlightGroup partKey inside that experiment's SVG apparatus */
  partKey: string;
  banglaName: string;
  englishName: string;
  whatItDoes: string;
  howToUse: string;
  commonMistakes: string;
  beforeStarting: string;
}

export interface GuideStepItem {
  stepNumber: number;
  title: string;
  /** Real physics laboratory procedure addressed directly to the student */
  instruction: string;
  /** Optional short separated note explaining how to practise this step in the simulation */
  simulationNote?: string;
  /** Optional HighlightGroup partKey to highlight on the apparatus SVG for this step */
  highlightPartKey?: string;
}

export interface ExperimentLearningGuide {
  instruments: InstrumentGuideItem[];
  steps: GuideStepItem[];
}

export const EXPERIMENT_LEARNING_GUIDES: Record<string, ExperimentLearningGuide> = {
  'katers-pendulum': {
    instruments: [
      {
        id: 'kp-rod',
        partKey: 'rod',
        banglaName: 'Metal Rod',
        englishName: 'Metal Rod',
        whatItDoes:
          'Main heavy metal bar of Kater’s pendulum that carries both knife-edges and the fixed and movable masses.',
        howToUse:
          'Hold the rod firmly with both hands when inverting it so it does not strike the wall or bend.',
        commonMistakes:
          'Pulling the rod to a large angle or pushing it sideways instead of releasing gently.',
        beforeStarting:
          'Check that the rod is straight and no screw or collar is loose.',
      },
      {
        id: 'kp-knife',
        partKey: 'knifeEdge',
        banglaName: 'Knife Edge',
        englishName: 'Knife Edge',
        whatItDoes:
          'Sharp triangular edge on which the pendulum swings on the wall bracket. The distance between the two knife-edges is L (100 cm).',
        howToUse:
          'Rest the knife-edge carefully on the flat support plane and release gently to verify smooth swinging.',
        commonMistakes:
          'Placing the knife-edge tilted or scraping it dull, which increases pivot friction.',
        beforeStarting:
          'Inspect both knife-edges to ensure they are sharp, clean, rust-free, and resting on a level bracket.',
      },
      {
        id: 'kp-mass',
        partKey: 'movableMass',
        banglaName: 'Movable Mass',
        englishName: 'Movable Mass',
        whatItDoes:
          'Sliding weight adjusted along the rod to bring the two periods T₁ and T₂ equal.',
        howToUse:
          'Loosen its side clamping screw, slide it to the desired mark x, and tighten the screw firmly.',
        commonMistakes:
          'Swinging the pendulum with a loose screw so the mass slips during oscillation.',
        beforeStarting:
          'Verify that the mass slides smoothly and its clamping screw tightens securely.',
      },
      {
        id: 'kp-fixed-mass',
        partKey: 'fixedMass',
        banglaName: 'Fixed Heavy Mass',
        englishName: 'Fixed Heavy Mass',
        whatItDoes:
          'Heavy disc fixed near one end so the centre of gravity is offset, giving distinct periods when inverted.',
        howToUse:
          'Do not loosen or move this mass. Keep its weight in mind and support it safely while flipping the rod.',
        commonMistakes:
          'Accidentally loosening the fixed mass and shifting its position.',
        beforeStarting:
          'Check that the fixed heavy mass is tightly locked on the rod.',
      },
      {
        id: 'kp-stopwatch',
        partKey: 'stopwatch',
        banglaName: 'Stopwatch',
        englishName: 'Stopwatch',
        whatItDoes:
          'Measures the total time for a fixed number of oscillations (such as 20 or 50) accurately.',
        howToUse:
          'Start the stopwatch as the pendulum passes the centre equilibrium mark and stop after completing the full count.',
        commonMistakes:
          'Timing only a single oscillation or starting before the pendulum settles.',
        beforeStarting:
          'Reset the stopwatch to 0.00 s and confirm the start/stop button responds cleanly.',
      },
    ],
    steps: [
      {
        stepNumber: 1,
        title: 'Level the wall bracket and inspect knife-edges',
        instruction:
          'Use a spirit level to make the wall support plane strictly horizontal. Clean the rod and verify both knife-edges are sharp, rust-free, and parallel.',
        highlightPartKey: 'rod',
      },
      {
        stepNumber: 2,
        title: 'Verify distance L and fixed mass',
        instruction:
          'Measure the distance L (100 cm) between the two sharp knife-edges with a metre scale and note it down. Confirm the fixed heavy mass is firmly tightened.',
        highlightPartKey: 'fixedMass',
      },
      {
        stepNumber: 3,
        title: 'Position the movable mass',
        instruction:
          'Loosen the clamping screw on the movable mass, place it at a known mark near one end (e.g., 10–15 cm), tighten firmly, and record x.',
        simulationNote: 'Use the x slider below to change the movable mass position.',
        highlightPartKey: 'movableMass',
      },
      {
        stepNumber: 4,
        title: 'Measure T₁ on Knife-Edge 1',
        instruction:
          'Hang the pendulum on Knife-Edge 1. Release it gently at a small angle (< 5°). Once steady, time 20 or 50 complete oscillations (t₁) as it crosses the centre mark and compute T₁ = t₁ / N.',
        simulationNote: 'Select Knife-Edge 1 in the simulation and time the oscillations for T₁.',
        highlightPartKey: 'knifeEdge',
      },
      {
        stepNumber: 5,
        title: 'Invert and measure T₂ on Knife-Edge 2',
        instruction:
          'Carefully invert the pendulum with both hands and hang it on Knife-Edge 2. Swing at a small angle, time the same number of oscillations (t₂) without parallax, and compute T₂.',
        simulationNote: 'Flip to Knife-Edge 2 in the simulation to measure T₂.',
        highlightPartKey: 'knifeEdge',
      },
      {
        stepNumber: 6,
        title: 'Take readings at multiple positions',
        instruction:
          'Shift the movable mass in steps of 5–10 cm and record at least 6–8 sets of (x, T₁, T₂). Repeat each timing twice and take the mean.',
        simulationNote: 'Add a reading to the table below at each different value of x.',
        highlightPartKey: 'movableMass',
      },
      {
        stepNumber: 7,
        title: 'Plot T₁ and T₂ versus x',
        instruction:
          'Plot movable mass position x on the x-axis and periods T₁ and T₂ on the y-axis. Draw two smooth curves and read the common period T = T₁ = T₂ at their intersection.',
        simulationNote: 'Inspect the intersection point of the two curves on the graph below.',
        highlightPartKey: 'rod',
      },
      {
        stepNumber: 8,
        title: 'Calculate g from the formula',
        instruction:
          'Substitute the intersection period T and distance L (in metres) into g = 4π²L / T². Check that all quantities are in SI units.',
        simulationNote: 'Review the step-by-step calculation below using your recorded readings.',
        highlightPartKey: 'stopwatch',
      },
      {
        stepNumber: 9,
        title: 'Evaluate error and follow precautions',
        instruction:
          'Compare your g with the standard value 9.81 m/s² to find percentage error. Keep fans off, avoid large swing angles, and protect the knife-edges from shock.',
        simulationNote: 'Check the Result and Precautions sections below.',
        highlightPartKey: 'rod',
      },
    ],
  },

  'searles-apparatus': {
    instruments: [
      {
        id: 'sl-ref-wire',
        partKey: 'referenceWire',
        banglaName: 'Reference Wire',
        englishName: 'Reference Wire',
        whatItDoes:
          'Carries a constant dead load to cancel out thermal expansion and any slight yielding of the ceiling support.',
        howToUse:
          'Do not add extra slotted weights to this wire; keep it taut and undisturbed as a reference.',
        commonMistakes:
          'Accidentally placing experimental weights on the reference wire hanger.',
        beforeStarting:
          'Check that both wires hang from the same rigid support and have no kinks.',
      },
      {
        id: 'sl-test-wire',
        partKey: 'testWire',
        banglaName: 'Test Wire',
        englishName: 'Test Wire',
        whatItDoes:
          'The wire whose Young’s modulus (Y) is determined. It stretches slightly as load M is added.',
        howToUse:
          'Wait for the wire to stop oscillating after adding a weight, then measure its extension e with the micrometer screw.',
        commonMistakes:
          'Loading beyond the elastic limit and causing permanent stretching.',
        beforeStarting:
          'Record the wire length (L) and mean radius (r) accurately before loading.',
      },
      {
        id: 'sl-frame',
        partKey: 'frame',
        banglaName: 'Frames & Spirit Level',
        englishName: 'Frames & Spirit Level',
        whatItDoes:
          'Connects the two hanging frames via a sensitive spirit level so even tiny extensions tilt the bubble.',
        howToUse:
          'After adding a load, turn the micrometer screw until the spirit level bubble returns exactly to centre.',
        commonMistakes:
          'Recording the screw reading before the bubble is truly centred.',
        beforeStarting:
          'Ensure the two frames do not touch or rub each other and the bubble is clearly visible.',
      },
      {
        id: 'sl-weight',
        partKey: 'weight',
        banglaName: 'Slotted Weights',
        englishName: 'Slotted Weights',
        whatItDoes:
          'Applies known stretching force (M·g) to the test wire in 0.5 kg steps.',
        howToUse:
          'Place each weight gently on the hanger without jerking and wait for steady equilibrium.',
        commonMistakes:
          'Dropping weights abruptly or bumping the hanger during readings.',
        beforeStarting:
          'Verify each slotted weight mass (0.5 kg) and ensure the hanger hangs freely.',
      },
      {
        id: 'sl-screw',
        partKey: 'screwGauge',
        banglaName: 'Micrometer Screw Gauge',
        englishName: 'Micrometer Screw Gauge',
        whatItDoes:
          'Measures the tiny wire extension (e) down to fractions of a millimetre.',
        howToUse:
          'Always turn the screw in the same direction to avoid backlash error and read both pitch and circular scales.',
        commonMistakes:
          'Reversing the screw back and forth or forcing it tightly.',
        beforeStarting:
          'Note the initial zero reading of the micrometer with only the dead load attached.',
      },
    ],
    steps: [
      {
        stepNumber: 1,
        title: 'Suspend both wires and inspect',
        instruction:
          'Hang the reference wire and test wire side by side from the same rigid ceiling beam. Confirm both are of the same material, kink-free, and clear of each other.',
        highlightPartKey: 'referenceWire',
      },
      {
        stepNumber: 2,
        title: 'Measure wire length L and radius r',
        instruction:
          'Measure the effective length L of the test wire with a metre scale. Use a screw gauge at three spots in two perpendicular directions to find mean diameter d and radius r = d/2.',
        highlightPartKey: 'testWire',
      },
      {
        stepNumber: 3,
        title: 'Hang the 1.0 kg dead load',
        instruction:
          'Attach a 1.0 kg dead load to both hangers to keep the wires straight and taut. Remember that M in the formula is the additional load added above this dead load.',
        highlightPartKey: 'frame',
      },
      {
        stepNumber: 4,
        title: 'Centre the spirit level for initial reading',
        instruction:
          'With only the dead load hanging, adjust the micrometer screw until the spirit level bubble is centred. Record this initial reading (l₀).',
        highlightPartKey: 'screwGauge',
      },
      {
        stepNumber: 5,
        title: 'Add load M in steps (Loading)',
        instruction:
          'Gently add 0.5 kg steps to the test wire hanger. Wait briefly for creep to settle, re-centre the bubble by turning the screw in one direction, and record extension e.',
        simulationNote: 'In Loading mode below, increase load M and record each reading.',
        highlightPartKey: 'weight',
      },
      {
        stepNumber: 6,
        title: 'Remove load (Unloading) and find mean e',
        instruction:
          'Load up to 4.0–4.5 kg (staying below the elastic limit ≈ 5.0 kg). Then remove weights step by step, taking Unloading readings at the same loads, and compute the mean extension e.',
        simulationNote: 'Switch to Unloading mode and take matching readings, then check η and σ.',
        highlightPartKey: 'weight',
      },
      {
        stepNumber: 7,
        title: 'Plot the M versus e graph',
        instruction:
          'Plot load M (kg) on the x-axis and extension e (mm or m) on the y-axis. Draw the best-fit straight line through the origin and find its slope (e/M).',
        simulationNote: 'Inspect the straight-line fit on the graph below.',
        highlightPartKey: 'screwGauge',
      },
      {
        stepNumber: 8,
        title: 'Calculate Young’s Modulus Y',
        instruction:
          'Use Y = (M·g·L) / (π·r²·e) with all values converted to SI units (M in kg; L, r, e in metres) to obtain Y in N/m² (Pa).',
        simulationNote: 'Check the automatic step-by-step calculation below.',
        highlightPartKey: 'testWire',
      },
      {
        stepNumber: 9,
        title: 'Check error and precautions',
        instruction:
          'Compare mean Y with the standard value (2.0 × 10¹¹ Pa for steel) to find percentage error. Stay within the elastic limit, turn the screw one way only, and avoid swinging hangers.',
        simulationNote: 'Review the Result and Precautions sections below.',
        highlightPartKey: 'frame',
      },
    ],
  },

  flywheel: {
    instruments: [
      {
        id: 'fw-wheel',
        partKey: 'wheel',
        banglaName: 'Flywheel Disc',
        englishName: 'Flywheel Disc',
        whatItDoes:
          'Heavy metal wheel whose moment of inertia (I) is measured. Its mass is concentrated near the rim to store rotational energy.',
        howToUse:
          'Give it a gentle test spin before starting to ensure smooth bearings. Never stop the spinning wheel with your hand.',
        commonMistakes:
          'Pushing the wheel at release or touching the rim while it is rotating.',
        beforeStarting:
          'Ensure the wall bracket is firm and the wheel rotates cleanly without wobbling.',
      },
      {
        id: 'fw-axle',
        partKey: 'axle',
        banglaName: 'Horizontal Axle & Peg',
        englishName: 'Horizontal Axle & Peg',
        whatItDoes:
          'Horizontal shaft (radius r = 1.5 cm) carrying the wheel, with a small peg to hold the string loop.',
        howToUse:
          'Slip the string loop loosely onto the peg so it detaches cleanly the moment the weight reaches the floor.',
        commonMistakes:
          'Tying the string tightly to the peg so it does not release at the bottom.',
        beforeStarting:
          'Confirm axle radius r and check that the bearings have low, steady friction.',
      },
      {
        id: 'fw-thread',
        partKey: 'thread',
        banglaName: 'Thread',
        englishName: 'Thread',
        whatItDoes:
          'Wound around the axle to suspend the falling weight and apply torque to the flywheel.',
        howToUse:
          'Wind the string evenly in a single layer side by side without overlapping coils.',
        commonMistakes:
          'Piling turns on top of one another, which alters the effective axle radius r.',
        beforeStarting:
          'Check that the string is strong, unfrayed, and free of knots.',
      },
      {
        id: 'fw-weight',
        partKey: 'weight',
        banglaName: 'Hanging Weight',
        englishName: 'Hanging Weight',
        whatItDoes:
          'Falling mass (m) whose gravitational potential energy converts into kinetic energy of the flywheel and axle friction.',
        howToUse:
          'Choose a known mass m and release it from rest at height h = 100 cm without pushing.',
        commonMistakes:
          'Giving the weight an initial downward push or recording the wrong mass.',
        beforeStarting:
          'Clear the floor beneath the weight and confirm the fall height h = 100 cm.',
      },
      {
        id: 'fw-chalk',
        partKey: 'chalkMark',
        banglaName: 'Chalk Mark on Rim',
        englishName: 'Chalk Mark on Rim',
        whatItDoes:
          'Visible white mark on the wheel rim used to count complete revolutions (n₁ and n₂) accurately.',
        howToUse:
          'Count one complete revolution each time the chalk mark passes a fixed reference point.',
        commonMistakes:
          'Guessing revolution counts without watching the reference line.',
        beforeStarting:
          'Make sure the chalk mark is clearly visible from your standing position.',
      },
      {
        id: 'fw-stopwatch',
        partKey: 'stopwatch',
        banglaName: 'Stopwatch',
        englishName: 'Stopwatch',
        whatItDoes:
          'Measures the fall time (t) from release until the hanging weight hits the floor.',
        howToUse:
          'In this lab, clicking Start begins the timer and automatically locks the fall time t the instant the weight hits the floor.',
        commonMistakes:
          'Keeping the stopwatch running until the flywheel stops (t is only the fall time).',
        beforeStarting:
          'Check that the stopwatch is reset to 0.00 s and READY before releasing.',
      },
    ],
    steps: [
      {
        stepNumber: 1,
        title: 'Inspect the flywheel and wall bracket',
        instruction:
          'Check that the flywheel is mounted rigidly on the wall bracket. Spin it gently by hand to verify smooth motion without unusual bearing friction.',
        highlightPartKey: 'wheel',
      },
      {
        stepNumber: 2,
        title: 'Measure axle radius r and fall height h',
        instruction:
          'Use Vernier calipers at three points along the horizontal axle to find mean radius r (in metres). Measure the fall height h (e.g., 1.00 m) from the bottom of the weight to the floor.',
        highlightPartKey: 'axle',
      },
      {
        stepNumber: 3,
        title: 'Mark the flywheel rim',
        instruction:
          'Put a clear white chalk mark on the outer rim and note a fixed reference mark opposite it so you can count full turns accurately.',
        highlightPartKey: 'chalkMark',
      },
      {
        stepNumber: 4,
        title: 'Set string length and attach loop to peg',
        instruction:
          'Use a strong thin string slightly longer than h. Make a small loose loop at one end and slip it onto the axle peg so it slips off freely at the bottom.',
        highlightPartKey: 'thread',
      },
      {
        stepNumber: 5,
        title: 'Wind string in a single layer and hang mass',
        instruction:
          'Wind the string evenly in one layer on the axle without overlapping. Hang a known mass m (e.g., 0.5 kg or 1.0 kg) at height h and note the exact number of wound turns n₁.',
        simulationNote: 'Choose a preset or custom mass m below.',
        highlightPartKey: 'weight',
      },
      {
        stepNumber: 6,
        title: 'Release weight and measure fall time t',
        instruction:
          'Hold the wheel still, release the mass smoothly without pushing, and start the stopwatch at the exact instant. Stop the timer as soon as the weight hits the floor and record t and n₁.',
        simulationNote: 'Run the simulation and observe fall time t and n₁.',
        highlightPartKey: 'stopwatch',
      },
      {
        stepNumber: 7,
        title: 'Count free revolutions n₂',
        instruction:
          'After the string detaches, the wheel coasts freely. Count the exact number of revolutions n₂ (including fractions) from detachment until the flywheel comes to a full stop.',
        highlightPartKey: 'chalkMark',
      },
      {
        stepNumber: 8,
        title: 'Repeat for multiple masses',
        instruction:
          'Repeat at least twice per mass and take 5–6 sets of (m, t, n₁, n₂) across different masses (such as 0.5, 1.0, 1.5, 2.0, 2.5 kg).',
        simulationNote: 'Add each completed run to the data table below.',
        highlightPartKey: 'weight',
      },
      {
        stepNumber: 9,
        title: 'Calculate Moment of Inertia I',
        instruction:
          'For each run, compute I = m·r² · [g·t²/(2h) − 1] · [n₂/(n₁ + n₂)] in kg·m², then take the mean of all trials.',
        simulationNote: 'Inspect the step-by-step calculation below.',
        highlightPartKey: 'axle',
      },
      {
        stepNumber: 10,
        title: 'Check error and safety precautions',
        instruction:
          'Compare your mean I with the standard value (0.045 kg·m²) to find percentage error. Never touch the spinning wheel, keep feet clear of the weight, and never tie the string tightly to the peg.',
        simulationNote: 'Review the Graph, Result, and Precautions below.',
        highlightPartKey: 'wheel',
      },
    ],
  },

  'meter-bridge': {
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
  },

  sonometer: {
    instruments: [
      {
        id: 'sn-box',
        partKey: 'soundBox',
        banglaName: 'Hollow Wooden Sound Box',
        englishName: 'Hollow Wooden Sound Box',
        whatItDoes:
          'Hollow wooden resonator that amplifies the tiny transverse vibrations of the wire into a clear audible sound.',
        howToUse:
          'Set the box firmly on a flat table and press the stem of the vibrating tuning fork gently on its top.',
        commonMistakes:
          'Blocking the sound holes with a notebook or hand, which muffles resonance.',
        beforeStarting:
          'Check that the box sits level and the mounted metre scale is clearly readable.',
      },
      {
        id: 'sn-wire',
        partKey: 'wire',
        banglaName: 'Sonometer Wire',
        englishName: 'Sonometer Wire',
        whatItDoes:
          'Stretched metal wire between two bridges that forms a transverse standing wave at resonance.',
        howToUse:
          'Keep the wire taut with hanging weights and avoid kinking or twisting it by hand.',
        commonMistakes:
          'Using a kinked or rusted wire whose linear mass density (μ) is uneven.',
        beforeStarting:
          'Check that the wire is smooth, straight, and uniform in diameter.',
      },
      {
        id: 'sn-bridge',
        partKey: 'bridge',
        banglaName: 'Movable Bridges',
        englishName: 'Movable Bridges',
        whatItDoes:
          'Two sharp triangular wooden wedges that define the vibrating length (ℓ) of the wire.',
        howToUse:
          'Slide the movable bridge slowly left or right to tune the wire until resonance occurs.',
        commonMistakes:
          'Tilting a bridge sideways or misreading the distance between the two knife edges.',
        beforeStarting:
          'Verify both bridges slide smoothly and make crisp contact underneath the wire.',
      },
      {
        id: 'sn-pulley',
        partKey: 'pulley',
        banglaName: 'Pulley',
        englishName: 'Pulley',
        whatItDoes:
          'Converts the vertical weight (M·g) smoothly into horizontal tension (T) along the wire.',
        howToUse:
          'Make sure the wire sits cleanly inside the central groove of the pulley.',
        commonMistakes:
          'Using a stiff or jammed pulley, which makes actual wire tension lower than M·g.',
        beforeStarting:
          'Spin the pulley lightly to verify it turns freely.',
      },
      {
        id: 'sn-weight',
        partKey: 'weight',
        banglaName: 'Hanging Weights (M)',
        englishName: 'Hanging Weights (M)',
        whatItDoes:
          'Applies known tension T = M·g (with 1–5 kg masses) to the sonometer wire.',
        howToUse:
          'Add or remove slotted masses carefully and wait for the wire to steady before tuning.',
        commonMistakes:
          'Letting the hanger rub against the table edge.',
        beforeStarting:
          'Ensure the total hanging load stays safely within the wire’s elastic limit.',
      },
      {
        id: 'sn-fork',
        partKey: 'tuningFork',
        banglaName: 'Tuning Fork (n)',
        englishName: 'Tuning Fork (n)',
        whatItDoes:
          'Produces a pure reference frequency (such as 256, 320, 384, or 512 Hz) to excite resonance in the wire.',
        howToUse:
          'Strike one prong gently on a rubber pad and press the fork stem against the wooden sound box.',
        commonMistakes:
          'Hitting the fork against a hard table or metal edge, which can alter its frequency.',
        beforeStarting:
          'Read the stamped frequency (Hz) on the tuning fork carefully.',
      },
      {
        id: 'sn-rider',
        partKey: 'paperRider',
        banglaName: 'Paper Rider',
        englishName: 'Paper Rider',
        whatItDoes:
          'Tiny folded V-shaped paper rider placed midway between the bridges. It gets thrown off cleanly at exact resonance.',
        howToUse:
          'Fold a lightweight slip of paper and rest it gently at the exact midpoint (ℓ/2) of the vibrating segment.',
        commonMistakes:
          'Making the rider too heavy or placing it off-centre away from the antinode.',
        beforeStarting:
          'Switch off room fans so air drafts do not blow the rider off early.',
      },
    ],
    steps: [
      {
        stepNumber: 1,
        title: 'Set up the sonometer and wire',
        instruction:
          'Place the hollow wooden sound box on a flat table. Pass the wire over both bridges and cleanly through the pulley groove, verifying the pulley spins smoothly.',
        highlightPartKey: 'soundBox',
      },
      {
        stepNumber: 2,
        title: 'Apply tension (T) to the wire',
        instruction:
          'Place a known mass M (e.g., 2.0 kg) gently on the hanging pan. Calculate and note the tension T = M·g in newtons.',
        simulationNote: 'Set hanging mass M below and note tension T.',
        highlightPartKey: 'weight',
      },
      {
        stepNumber: 3,
        title: 'Place the paper rider at the midpoint',
        instruction:
          'Turn off ceiling fans so drafts do not disturb the wire. Rest a tiny V-shaped paper rider gently at the exact midpoint (ℓ/2) between the two bridges.',
        highlightPartKey: 'paperRider',
      },
      {
        stepNumber: 4,
        title: 'Strike the tuning fork',
        instruction:
          'Select a tuning fork (e.g., 256 Hz), strike it gently on a rubber pad (never on a hard bench), and press its stem onto the sound box.',
        simulationNote: 'Choose the tuning fork frequency below.',
        highlightPartKey: 'tuningFork',
      },
      {
        stepNumber: 5,
        title: 'Slide the second bridge to locate resonance (ℓ)',
        instruction:
          'Keep the left bridge fixed (e.g., at 10 cm) and slowly move the right bridge while repeatedly sounding the fork. At exact resonance, wire amplitude peaks and the paper rider flips off.',
        simulationNote: 'Adjust the length slider or drag the bridge until the paper rider jumps off.',
        highlightPartKey: 'bridge',
      },
      {
        stepNumber: 6,
        title: 'Read resonating length ℓ on the scale',
        instruction:
          'Look perpendicularly at the metre scale and subtract the two bridge positions to get ℓ (cm). Take two trials (increasing and decreasing length) and record the mean ℓ.',
        highlightPartKey: 'wire',
      },
      {
        stepNumber: 7,
        title: 'Repeat for multiple tuning forks',
        instruction:
          'Keeping tension T constant, repeat with 3–4 other forks (e.g., 320, 384, 512 Hz) and tabulate (n, ℓ, 1/ℓ, n×ℓ).',
        simulationNote: 'Add a reading to the table for each tuning fork frequency.',
        highlightPartKey: 'tuningFork',
      },
      {
        stepNumber: 8,
        title: 'Verify n·ℓ = constant and plot n vs 1/ℓ',
        instruction:
          'Compute n × ℓ and 1/ℓ for every row. Plot 1/ℓ on the x-axis and frequency n on the y-axis to verify a straight line through the origin (n ∝ 1/ℓ).',
        simulationNote: 'Inspect the Graph and Calculation sections below.',
        highlightPartKey: 'pulley',
      },
      {
        stepNumber: 9,
        title: 'Compute μ, error, and follow precautions',
        instruction:
          'Calculate linear mass density μ = T / (4n²ℓ²) from mean n·ℓ or the graph slope and find percentage error. Always use a rubber pad, keep the pulley friction-free, and centre the rider.',
        simulationNote: 'Review the Result and Precautions sections below.',
        highlightPartKey: 'paperRider',
      },
    ],
  },

  'lees-disc': {
    instruments: [
      {
        id: 'ld-chamber',
        partKey: 'steamChamber',
        banglaName: 'Steam Chamber',
        englishName: 'Steam Chamber',
        whatItDoes:
          'Receives continuous steam to maintain a steady upper temperature (T₁) above the specimen.',
        howToUse:
          'Wait for steady state to record T₁. During the cooling phase, remove the chamber and specimen so the brass disc cools freely.',
        commonMistakes:
          'Touching the hot steam chamber with bare hands or leaving an air gap above the specimen.',
        beforeStarting:
          'Check that the steam inlet and outlet tubes are unobstructed.',
      },
      {
        id: 'ld-sample',
        partKey: 'specimenDisc',
        banglaName: 'Bad Conductor Specimen (d)',
        englishName: 'Bad Conductor Specimen (d)',
        whatItDoes:
          'Thin ebonite or cardboard disc whose thermal conductivity (K) is determined. It sits sandwiched between the steam chamber and brass disc.',
        howToUse:
          'Measure its thickness d and diameter accurately, then seat it flat with no air pockets.',
        commonMistakes:
          'Using a warped or uneven disc, which traps insulating air layers.',
        beforeStarting:
          'Ensure the specimen is clean, dry, and uniform in thickness (d = 3.0 mm).',
      },
      {
        id: 'ld-disc',
        partKey: 'disc',
        banglaName: "Lee's Brass Disc",
        englishName: "Lee's Brass Disc",
        whatItDoes:
          'Heavy lower brass disc that absorbs heat conducted through the specimen. Its cooling rate (dT/dt) gives the heat loss rate at T₂.',
        howToUse:
          'During the cooling stage, let this brass disc cool in still air and log temperature T versus time t.',
        commonMistakes:
          'Running a fan during cooling, which artificially inflates dT/dt.',
        beforeStarting:
          'Confirm the disc mass (m) and area (A) and ensure it hangs horizontally.',
      },
      {
        id: 'ld-thermometer',
        partKey: 'thermometer',
        banglaName: 'Thermometers (T₁ & T₂)',
        englishName: 'Thermometers (T₁ & T₂)',
        whatItDoes:
          'Thermometer 1 reads the steam chamber temperature (T₁) and Thermometer 2 reads the lower brass disc temperature (T₂).',
        howToUse:
          'Wait for the mercury column to steady and read at eye level.',
        commonMistakes:
          'Recording T₁ and T₂ before steady state is reached or leaving the bulb loose in its hole.',
        beforeStarting:
          'Check both thermometers are intact and easy to read.',
      },
      {
        id: 'ld-stopwatch',
        partKey: 'stopwatch',
        banglaName: 'Stopwatch',
        englishName: 'Stopwatch',
        whatItDoes:
          'Times the cooling phase so temperature can be logged at regular time intervals.',
        howToUse:
          'Start the stopwatch as cooling begins and add (t, T) readings around T₂ to the table.',
        commonMistakes:
          'Stopping the timer before the disc cools past T₂.',
        beforeStarting:
          'Ensure the stopwatch is reset to 0 s.',
      },
    ],
    steps: [
      {
        stepNumber: 1,
        title: 'Measure specimen and brass disc dimensions',
        instruction:
          'Use a screw gauge at 5 spots to find mean specimen thickness d. Use Vernier calipers to find brass disc diameter D (area A = π(D/2)²) and weigh the brass disc mass m.',
        highlightPartKey: 'specimenDisc',
      },
      {
        stepNumber: 2,
        title: 'Assemble and suspend the apparatus',
        instruction:
          'Hang the brass disc horizontally on the stand. Place the specimen disc on top and seat the steam chamber squarely over it with no air gaps.',
        highlightPartKey: 'disc',
      },
      {
        stepNumber: 3,
        title: 'Insert thermometers and steam tubes',
        instruction:
          'Insert Thermometer 1 (T₁) into the steam chamber and Thermometer 2 (T₂) into the brass disc. Connect the steam generator to the inlet and route the outlet safely.',
        highlightPartKey: 'thermometer',
      },
      {
        stepNumber: 4,
        title: 'Pass steam and wait for steady state',
        instruction:
          'Pass continuous steam through the chamber and check T₁ and T₂ every 2–3 minutes. When both remain constant for 5–10 minutes, record steady temperatures T₁ and T₂.',
        simulationNote: 'Start heating below and wait until T₁ and T₂ reach steady state.',
        highlightPartKey: 'steamChamber',
      },
      {
        stepNumber: 5,
        title: 'Prepare for the cooling experiment',
        instruction:
          'Remove the specimen and heat the brass disc directly with the steam chamber to about T₂ + 10°C, then remove the chamber carefully using heat-safe tongs or cloth.',
        simulationNote: 'Switch to the Cooling stage to observe the brass disc cooling down.',
        highlightPartKey: 'disc',
      },
      {
        stepNumber: 6,
        title: 'Record temperature vs time during cooling',
        instruction:
          'Keep room fans OFF so the disc cools in still air. Start the stopwatch near T₂ + 5°C and record (t, T) every 30 s or 60 s down to T₂ − 5°C.',
        simulationNote: 'Add readings at regular intervals to the table below.',
        highlightPartKey: 'stopwatch',
      },
      {
        stepNumber: 7,
        title: 'Plot the cooling curve',
        instruction:
          'Plot time t (s) on the x-axis and temperature T (°C) on the y-axis and draw a smooth cooling curve through your recorded points.',
        simulationNote: 'Inspect the T vs t cooling curve built from your readings below.',
        highlightPartKey: 'disc',
      },
      {
        stepNumber: 8,
        title: 'Find the tangent slope (dT/dt) at T₂',
        instruction:
          'Draw a clear tangent to the cooling curve at temperature T = T₂ and pick two well-separated points on the tangent to compute dT/dt = ΔT / Δt.',
        highlightPartKey: 'thermometer',
      },
      {
        stepNumber: 9,
        title: 'Calculate thermal conductivity K',
        instruction:
          'Substitute all values in SI units (m in kg, d in m, A in m², specific heat s in J/(kg·K)) into K = [m·s·(dT/dt)·d] / [A·(T₁ − T₂)].',
        simulationNote: 'Check the step-by-step calculation below.',
        highlightPartKey: 'specimenDisc',
      },
      {
        stepNumber: 10,
        title: 'Verify error and safety precautions',
        instruction:
          'Compare K with the standard value (≈ 0.16 W/(m·K) for ebonite) to find percentage error. Handle hot metal with cloth/tongs, keep fans OFF, and read thermometers at eye level.',
        simulationNote: 'Review the Result and Precautions sections below.',
        highlightPartKey: 'steamChamber',
      },
    ],
  },
  'compound-pendulum': {
    instruments: [
      {
        id: 'cp-bar',
        partKey: 'bar',
        banglaName: 'Bar with Holes',
        englishName: 'Bar with Holes',
        whatItDoes:
          'Uniform 100 cm metal bar drilled with evenly spaced holes along its length so period T can be measured at different distances from the CG.',
        howToUse:
          'Support the bar with both hands when shifting holes and make sure the knife-edge seats squarely in the hole.',
        commonMistakes:
          'Taking readings on only one side of the CG or pushing the bar sideways when releasing.',
        beforeStarting:
          'Check that the bar is straight and mark its centre of gravity (CG) clearly with chalk or pencil.',
      },
      {
        id: 'cp-knife-edge',
        partKey: 'knifeEdge',
        banglaName: 'Knife Edge',
        englishName: 'Knife Edge',
        whatItDoes:
          'Sharp triangular pivot pin inserted through a hole and rested on the wall bracket for low-friction oscillation.',
        howToUse:
          'Insert the knife-edge straight through the selected hole and seat it gently on the flat support plane.',
        commonMistakes:
          'Inserting the knife-edge crooked or loose, causing friction and sideways wobble.',
        beforeStarting:
          'Confirm the knife-edge is sharp, clean, and free of rust.',
      },
      {
        id: 'cp-bracket',
        partKey: 'wallBracket',
        banglaName: 'Wall Bracket',
        englishName: 'Wall Bracket',
        whatItDoes:
          'Rigid support fixed to the wall that holds the knife-edge so the bar can swing freely.',
        howToUse:
          'Seat the knife-edge at the centre of the support groove and verify the bar clears the wall while swinging.',
        commonMistakes:
          'Starting without checking whether the bracket is level or tightly fixed.',
        beforeStarting:
          'Use a spirit level to verify the top face is horizontal and all mounting screws are tight.',
      },
      {
        id: 'cp-stopwatch',
        partKey: 'stopwatch',
        banglaName: 'Stopwatch',
        englishName: 'Stopwatch',
        whatItDoes:
          'Accurately times a set of complete oscillations (such as 20) to determine the period T.',
        howToUse:
          'Start the stopwatch as the bar crosses the centre mark in one direction and stop after 20 full swings.',
        commonMistakes:
          'Counting 1 at release instead of 0, or timing only 1–2 oscillations.',
        beforeStarting:
          'Reset the stopwatch to 0.00 s and note its least count (0.01 s or 0.1 s).',
      },
      {
        id: 'cp-scale',
        partKey: 'meterScale',
        banglaName: 'Metre Scale',
        englishName: 'Metre Scale',
        whatItDoes:
          'Measures the distance l (in cm) from the centre of gravity (CG) to each suspension hole.',
        howToUse:
          'Lay the bar flat, align 0 cm with the CG mark, and read each hole edge directly from above.',
        commonMistakes:
          'Measuring l from the end of the bar instead of the CG, or reading at an angle (parallax).',
        beforeStarting:
          'Check that scale markings are clear (if the zero end is worn, start at 1 cm and subtract 1 cm).',
      },
    ],
    steps: [
      {
        stepNumber: 1,
        title: 'Locate the Centre of Gravity (CG)',
        instruction:
          'Balance the metal bar horizontally on a sharp edge or pencil. The balance point is the CG (at 50 cm for a uniform 100 cm bar). Mark it clearly.',
        highlightPartKey: 'bar',
      },
      {
        stepNumber: 2,
        title: 'Level the bracket and mount the knife-edge',
        instruction:
          'Verify the wall bracket is horizontal with a spirit level. Insert the knife-edge into the first hole on one side of the CG and hang the bar carefully.',
        simulationNote: 'Choose Above CG or Below CG and position the knife-edge.',
        highlightPartKey: 'wallBracket',
      },
      {
        stepNumber: 3,
        title: 'Measure distance l from the CG',
        instruction:
          'Measure the distance l (cm) from the CG mark to the inner edge of the selected hole where the knife-edge rests, avoiding parallax error.',
        simulationNote: 'Adjust l between 10 cm and 45 cm to inspect different suspension holes.',
        highlightPartKey: 'meterScale',
      },
      {
        stepNumber: 4,
        title: 'Release at a small angle (< 5°)',
        instruction:
          'Turn off room fans. Displace the lower end slightly (< 5°) and release gently without any sideways push so it swings in a single vertical plane. Let 2–3 swings settle.',
        highlightPartKey: 'knifeEdge',
      },
      {
        stepNumber: 5,
        title: 'Time 20 complete oscillations',
        instruction:
          'Watch a fixed vertical reference line behind the bar. Count "zero" and start the stopwatch as it passes the centre; stop at 20 complete oscillations to get t₂₀ and T = t₂₀ / 20.',
        simulationNote: 'Run the stopwatch for 20 oscillations and add the reading to the table.',
        highlightPartKey: 'stopwatch',
      },
      {
        stepNumber: 6,
        title: 'Repeat on both sides of the CG',
        instruction:
          'Measure T for holes above the CG (e.g., ℓ = 15, 20, 25, 30, 35, 40 cm). Then invert the bar and repeat for holes below the CG.',
        simulationNote: 'Record readings from both Above CG and Below CG across ℓ = 15 to 40 cm.',
        highlightPartKey: 'bar',
      },
      {
        stepNumber: 7,
        title: 'Plot the T versus ℓ graph',
        instruction:
          'Plot distance ℓ from CG on the x-axis (+ℓ on one side, −ℓ on the other) and period T (s) on the y-axis. Draw two symmetric U-shaped curves and identify the minimum T_min.',
        simulationNote: 'Inspect your plotted points and minimum period on the T vs ℓ graph below.',
        highlightPartKey: 'meterScale',
      },
      {
        stepNumber: 8,
        title: 'Find L and k from conjugate points',
        instruction:
          'Draw a horizontal line slightly above T_min cutting each U-curve at two points (ℓ₁ and ℓ₂). For that same period T, compute equivalent length L = ℓ₁ + ℓ₂ and radius of gyration k = √(ℓ₁ × ℓ₂).',
        simulationNote: 'Use the conjugate line slider on the graph to read ℓ₁, ℓ₂, L, and k.',
        highlightPartKey: 'bar',
      },
      {
        stepNumber: 9,
        title: 'Calculate g, percentage error, and result',
        instruction:
          'Convert L to metres (L/100) and compute g = 4π²L / T². Compare g with 9.81 m/s² and k with L_bar/√12 ≈ 28.9 cm to calculate percentage error.',
        simulationNote: 'Verify your calculations in the Calculation and Result sections below.',
        highlightPartKey: 'stopwatch',
      },
    ],
  },
  'youngs-modulus-bending': {
    instruments: [
      {
        id: 'ymb-beam',
        partKey: 'beam',
        banglaName: 'Rectangular Beam',
        englishName: 'Rectangular Beam',
        whatItDoes:
          'Uniform rectangular bar (steel, brass, or wood) whose Young’s modulus Y is determined from its downward bending under a central load.',
        howToUse:
          'Rest the beam flat and symmetrically across both knife edges so equal overhang extends beyond each support.',
        commonMistakes:
          'Using a warped bar or confusing breadth b (horizontal width) with thickness d (vertical depth).',
        beforeStarting:
          'Check that the beam is straight, clean, and uniform in cross-section along its length.',
      },
      {
        id: 'ymb-knife-edges',
        partKey: 'knifeEdges',
        banglaName: 'Knife-Edge Supports (L)',
        englishName: 'Knife-Edge Supports (L)',
        whatItDoes:
          'Two sharp, rigid triangular supports placed distance L apart that define the simply supported bending span of the beam.',
        howToUse:
          'Set both supports parallel on a solid bench and measure the exact distance L between their top edges with a metre scale.',
        commonMistakes:
          'Placing the knife edges unevenly or letting them shift slightly while loading weights.',
        beforeStarting:
          'Ensure both supports are at the exact same height and rest solidly without wobbling.',
      },
      {
        id: 'ymb-hanger',
        partKey: 'hanger',
        banglaName: 'Central Hanger Stirrup',
        englishName: 'Central Hanger Stirrup',
        whatItDoes:
          'Narrow knife-edge loop hooked around the exact midpoint (L/2) of the beam to apply a concentrated vertical load.',
        howToUse:
          'Mark the midpoint of the span with a pencil and seat the hanger loop squarely on that mark.',
        commonMistakes:
          'Hanging the stirrup off-centre, which reduces the measured depression and makes the formula inaccurate.',
        beforeStarting:
          'Confirm the empty hanger hangs vertically and freely without rubbing the bench.',
      },
      {
        id: 'ymb-weights',
        partKey: 'weights',
        banglaName: 'Slotted Weights (M)',
        englishName: 'Slotted Weights (M)',
        whatItDoes:
          'Calibrated brass/iron masses placed on the hanger to apply known central forces W = M·g in equal steps.',
        howToUse:
          'Add masses gently one step at a time during loading, then remove them in reverse order during unloading.',
        commonMistakes:
          'Dropping weights onto the pan or loading past the elastic limit, which permanently bends the beam.',
        beforeStarting:
          'Verify the stamped mass of every slotted weight before placing it on the hanger.',
      },
      {
        id: 'ymb-instrument',
        partKey: 'measuringInstrument',
        banglaName: 'Travelling Microscope / Spherometer',
        englishName: 'Travelling Microscope / Spherometer',
        whatItDoes:
          'Precision vertical measuring instrument (least count 0.01 mm) that measures the tiny central depression δ of the beam.',
        howToUse:
          'Align the microscope horizontal cross-wire on the midpoint pin (or bring the spherometer screw just into contact) and read main + vernier/circular scale.',
        commonMistakes:
          'Reversing the micrometer screw back and forth (backlash error) or misreading the vernier division.',
        beforeStarting:
          'Check the least count, focus the eyepiece clearly, and note the zero-load reference reading.',
      },
      {
        id: 'ymb-calipers',
        partKey: 'calipersScale',
        banglaName: 'Screw Gauge, Calipers & Scale',
        englishName: 'Screw Gauge, Calipers & Scale',
        whatItDoes:
          'Measures the beam span L (metre scale), breadth b (slide calipers), and vertical thickness d (screw gauge) needed for I = b·d³/12.',
        howToUse:
          'Take at least 5 measurements of b and d along the beam, apply zero-error correction, and average them.',
        commonMistakes:
          'Skipping zero-error correction on the screw gauge; because d is cubed, small errors in d cause large errors in Y.',
        beforeStarting:
          'Check zero errors on both the slide calipers and screw gauge before measuring the beam.',
      },
    ],
    steps: [
      {
        stepNumber: 1,
        title: 'Measure beam breadth b and thickness d',
        instruction:
          'Use slide calipers at five spots along the bar to find mean breadth b, and a screw gauge at five spots to find mean vertical thickness d. Apply zero-error correction and compute I = b·d³ / 12.',
        highlightPartKey: 'calipersScale',
      },
      {
        stepNumber: 2,
        title: 'Set the two knife edges at span L',
        instruction:
          'Place the two heavy knife-edge supports parallel on a rigid horizontal table at a known span L (such as 80 cm) measured carefully with a metre scale.',
        highlightPartKey: 'knifeEdges',
      },
      {
        stepNumber: 3,
        title: 'Rest the beam symmetrically and mark the midpoint',
        instruction:
          'Lay the rectangular beam squarely on the knife edges with equal overhang on both ends. Locate and mark the exact midpoint (L/2) between the two supports.',
        highlightPartKey: 'beam',
      },
      {
        stepNumber: 4,
        title: 'Attach the central hanger and reference pin',
        instruction:
          'Hook the narrow hanger stirrup at the exact midpoint mark and fix a fine vertical pin directly above it so the vertical displacement can be tracked cleanly.',
        highlightPartKey: 'hanger',
      },
      {
        stepNumber: 5,
        title: 'Record the zero-load reference reading',
        instruction:
          'Focus the travelling microscope horizontal cross-wire on the pin tip (or bring the spherometer central leg into light contact) with only the empty hanger on the beam. Record this zero-load reading.',
        highlightPartKey: 'measuringInstrument',
      },
      {
        stepNumber: 6,
        title: 'Load the beam in equal steps and measure depression δ',
        instruction:
          'Place slotted masses gently in equal steps (for example, 0.5 kg steps for steel or 0.25 kg for wood). After vibrations stop, refocus the instrument and subtract the zero-load reading to get depression δ.',
        simulationNote: 'Increase the hanging load in steps and record each loading reading in the table.',
        highlightPartKey: 'weights',
      },
      {
        stepNumber: 7,
        title: 'Stay within the elastic limit and take unloading readings',
        instruction:
          'Stop loading well before the beam approaches its elastic limit. Then remove the masses step by step, recording unloading depressions at the same loads to average out hysteresis and backlash.',
        simulationNote: 'Switch to Unloading and record matching depressions as you remove weights.',
        highlightPartKey: 'weights',
      },
      {
        stepNumber: 8,
        title: 'Plot depression δ versus load W and find the slope',
        instruction:
          'Plot central load W = M·g (N) on the horizontal axis and mean depression δ (mm) on the vertical axis. Draw the best-fit straight line through your points and calculate its slope m = dδ/dW.',
        simulationNote: 'Inspect your auto-scaled δ vs W graph and best-fit slope below.',
        highlightPartKey: 'measuringInstrument',
      },
      {
        stepNumber: 9,
        title: "Compute Young's modulus Y and percentage error",
        instruction:
          'Convert the slope m to m/N and compute Y = L³ / (48·I·m). Compare your result against the standard value for the beam material to find the percentage error and review precautions.',
        simulationNote: 'Check the Calculation, Result, and Precautions sections below.',
        highlightPartKey: 'beam',
      },
    ],
  },
};

export function getLearningGuide(experimentId: string): ExperimentLearningGuide | undefined {
  return EXPERIMENT_LEARNING_GUIDES[experimentId];
}
