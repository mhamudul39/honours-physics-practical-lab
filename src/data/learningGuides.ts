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
  'surface-tension-water-capillary': {
    instruments: [
      {
        id: 'st-capillary-tube',
        partKey: 'capillaryTube',
        banglaName: 'Glass Capillary Tube (r)',
        englishName: 'Glass Capillary Tube (r)',
        whatItDoes:
          'Fine, uniform-bore glass tube (inner radius 0.20–0.65 mm) in which adhesive forces draw pure water upward to equilibrium height h.',
        howToUse:
          'Clamp the tube strictly vertically so its open bottom dips cleanly below the water surface without touching the beaker floor.',
        commonMistakes:
          'Using a greasy or dirty bore, which raises the contact angle θ above 0° and lowers the capillary rise height.',
        beforeStarting:
          'Rinse the inner bore with clean distilled water and check that no air bubbles are trapped inside.',
      },
      {
        id: 'st-beaker-water',
        partKey: 'beakerWater',
        banglaName: 'Beaker with Pure Water',
        englishName: 'Beaker with Pure Water',
        whatItDoes:
          'Holds clean distilled water at a known temperature so the capillary tube can draw liquid from a wide, flat free surface.',
        howToUse:
          'Fill the beaker nearly to the brim on a sturdy stand so the water surface is clearly visible to the travelling microscope.',
        commonMistakes:
          'Using tap water with soap, dust, or dissolved impurities that lower surface tension.',
        beforeStarting:
          'Wash the beaker well and fill it with clean distilled water at a steady room temperature.',
      },
      {
        id: 'st-pointer-pin',
        partKey: 'pointerPin',
        banglaName: 'Bent Pointer Needle (R₀)',
        englishName: 'Bent Pointer Needle (R₀)',
        whatItDoes:
          'Sharp bent brass pin attached beside the capillary tube whose tip marks the exact free water surface level for reference reading R₀.',
        howToUse:
          'Adjust the stand height until the pointed tip just kisses its own reflection on the water surface without plunging under.',
        commonMistakes:
          'Dipping the pointer tip deep below the surface or shifting the pointer before recording R₀.',
        beforeStarting:
          'Ensure the pointer tip is clean, straight, and positioned cleanly beside the capillary tube.',
      },
      {
        id: 'st-microscope',
        partKey: 'travellingMicroscope',
        banglaName: 'Travelling Microscope',
        englishName: 'Travelling Microscope',
        whatItDoes:
          'Precision optical microscope mounted on a vertical vernier scale (least count 0.001 cm = 0.01 mm) that measures meniscus reading R₁ and pointer reading R₀.',
        howToUse:
          'Bring the horizontal cross-wire tangent to the lowest point of the concave meniscus to read R₁, then focus on the pointer tip to read R₀.',
        commonMistakes:
          'Focusing on the upper rim of the meniscus instead of its lowest curved vertex, or introducing screw backlash.',
        beforeStarting:
          'Level the microscope base, check the vernier least count (0.01 mm), and focus the eyepiece cross-wires sharply.',
      },
      {
        id: 'st-clamp-stand',
        partKey: 'clampStand',
        banglaName: 'Vertical Clamp Stand',
        englishName: 'Vertical Clamp Stand',
        whatItDoes:
          'Holds both the capillary tube and bent pointer needle rigidly vertical above the water beaker with zero wobble.',
        howToUse:
          'Tighten the rubber-lined jaw gently around the glass tube so it hangs plumb without cracking the glass.',
        commonMistakes:
          'Clamping the tube at a slant or letting the clamp slip while swapping tubes.',
        beforeStarting:
          'Verify the stand sits firmly on a vibration-free table and the clamp screws move smoothly.',
      },
      {
        id: 'st-thermometer',
        partKey: 'thermometer',
        banglaName: 'Thermometer (Temp °C)',
        englishName: 'Thermometer (Temp °C)',
        whatItDoes:
          'Measures the water temperature in °C because both water surface tension T and density ρ change noticeably with temperature.',
        howToUse:
          'Dip the bulb gently into the beaker water for half a minute and read the mercury column at eye level before taking readings.',
        commonMistakes:
          'Ignoring room temperature changes or mixing readings taken at different water temperatures in the same graph.',
        beforeStarting:
          'Check the thermometer scale (0°C–50°C) and keep water temperature constant throughout one set of observations.',
      },
    ],
    steps: [
      {
        stepNumber: 1,
        title: 'Clean the glass capillary tubes and beaker',
        instruction:
          'Wash the glass capillary tubes and beaker with dilute soap solution and rinse thoroughly with distilled water so no grease remains inside the bore.',
        highlightPartKey: 'capillaryTube',
      },
      {
        stepNumber: 2,
        title: 'Fill the beaker and record water temperature',
        instruction:
          'Pour clean distilled water into the beaker, place it on the bench stand, and measure the water temperature with a thermometer to note density ρ.',
        simulationNote: 'Set the water temperature below before beginning your run.',
        highlightPartKey: 'thermometer',
      },
      {
        stepNumber: 3,
        title: 'Clamp the capillary tube vertically in water',
        instruction:
          'Fix the first capillary tube of known inner radius r strictly vertically in the clamp stand so its lower end dips cleanly below the water surface without touching the bottom.',
        simulationNote: 'Select a capillary tube radius r below to mount it vertically.',
        highlightPartKey: 'clampStand',
      },
      {
        stepNumber: 4,
        title: 'Adjust the bent pointer needle to the water surface',
        instruction:
          'Move the bent brass pointer needle beside the tube until its sharp tip just touches its own reflection on the free water surface in the beaker.',
        highlightPartKey: 'pointerPin',
      },
      {
        stepNumber: 5,
        title: 'Focus the travelling microscope on the concave meniscus (R₁)',
        instruction:
          'Level the travelling microscope, focus horizontally onto the water column inside the tube, and align the horizontal cross-wire tangent to the lowest point of the concave meniscus. Record vertical scale reading R₁.',
        simulationNote: 'Adjust the microscope vertical height to focus the cross-wire on the meniscus vertex.',
        highlightPartKey: 'travellingMicroscope',
      },
      {
        stepNumber: 6,
        title: 'Record the pointer tip reading (R₀) and find height h',
        instruction:
          'Lower the beaker carefully without shifting the pointer, focus the microscope on the pointer tip to note reading R₀, and subtract to obtain capillary rise h = R₁ − R₀.',
        simulationNote: 'Record the observation in the data table once the cross-wire is aligned.',
        highlightPartKey: 'pointerPin',
      },
      {
        stepNumber: 7,
        title: 'Repeat with at least three different tube radii',
        instruction:
          'Keeping the water temperature unchanged, replace the capillary tube with other bores of different known radii r (for example 0.20, 0.30, 0.45, and 0.60 mm) and measure h for each tube.',
        simulationNote: 'Take at least 3 readings using different tube radii at the same temperature.',
        highlightPartKey: 'capillaryTube',
      },
      {
        stepNumber: 8,
        title: 'Plot h versus 1/r and determine the graph slope',
        instruction:
          'Compute reciprocal radius 1/r (mm⁻¹) for each row, plot h (cm) on the vertical axis against 1/r on the horizontal axis, and measure the slope m = dh / d(1/r) of the best-fit straight line.',
        simulationNote: 'Inspect your auto-scaled h vs 1/r graph and best-fit slope below.',
        highlightPartKey: 'beakerWater',
      },
      {
        stepNumber: 9,
        title: 'Calculate surface tension T and percentage error',
        instruction:
          'Convert slope m to SI units (m²) and compute T = (m · ρ · g) / (2 · cos θ) with cos θ ≈ 1. Compare your measured T with the standard value of water at that temperature (≈ 0.0728 N/m at 20°C).',
        simulationNote: 'Review the Calculation, Result, and Precautions sections below.',
        highlightPartKey: 'travellingMicroscope',
      },
    ],
  },
  'surface-tension-mercury-quincke': {
    instruments: [
      {
        id: 'qm-mercury-drop',
        partKey: 'mercuryDrop',
        banglaName: 'Large Mercury Drop (D, h)',
        englishName: 'Large Mercury Drop (D, h)',
        whatItDoes:
          'Large sessile drop of pure mercury (density 13,595 kg/m³) resting on clean glass. Its flat-top height h balances gravity against surface tension at contact angle θ ≈ 140°.',
        howToUse:
          'Dispense enough clean mercury with a glass pipette to form a wide drop (diameter ≥ 2 cm) with a clearly flat top.',
        commonMistakes:
          'Using a tiny spherical drop whose top is still curved, or touching mercury with bare hands.',
        beforeStarting:
          'Safety first: mercury vapour is toxic — wear nitrile gloves, never use bare hands, and work inside a spill tray.',
      },
      {
        id: 'qm-glass-plate',
        partKey: 'glassPlate',
        banglaName: 'Clean Horizontal Glass Plate',
        englishName: 'Clean Horizontal Glass Plate',
        whatItDoes:
          'Smooth, optically flat glass plate supporting the sessile mercury drop cleanly without wetting.',
        howToUse:
          'Clean thoroughly with alcohol or soap, rinse and dry completely, then set flat on the levelling table.',
        commonMistakes:
          'Leaving oil, moisture, or fingerprints on the glass, which alters the contact angle θ and lowers surface tension.',
        beforeStarting:
          'Inspect the surface under light to make sure it is spotless, dry, and free of scratches.',
      },
      {
        id: 'qm-levelling-table',
        partKey: 'levellingTable',
        banglaName: 'Levelling Table & Spirit Level',
        englishName: 'Levelling Table & Spirit Level',
        whatItDoes:
          'Adjustable three-screw platform paired with a spirit level to keep the glass plate strictly horizontal.',
        howToUse:
          'Place the spirit level along two perpendicular directions on the glass plate and adjust the levelling screws until the bubble centres.',
        commonMistakes:
          'Skipping levelling, causing the heavy mercury drop to roll off or become wedge-shaped.',
        beforeStarting:
          'Verify the bench is vibration-free and the table sits inside a rimmed mercury containment tray.',
      },
      {
        id: 'qm-microscope',
        partKey: 'travellingMicroscope',
        banglaName: 'Travelling Microscope',
        englishName: 'Travelling Microscope',
        whatItDoes:
          'Precision vertical measuring microscope (least count 0.01 mm) used to read the glass plate level R₀ and the flat mercury drop top R₁.',
        howToUse:
          'Focus horizontally on the reference speck on the glass plate for R₀, then raise vertically until the horizontal cross-wire touches the flat top of the drop for R₁.',
        commonMistakes:
          'Focusing on the reflection below the top edge or reversing the fine screw (backlash error).',
        beforeStarting:
          'Confirm the vernier least count (0.01 mm), level the microscope stand, and sharpen the eyepiece cross-wires.',
      },
      {
        id: 'qm-lamp-scale',
        partKey: 'lampScale',
        banglaName: 'Side Lamp & Diameter Scale',
        englishName: 'Side Lamp & Diameter Scale',
        whatItDoes:
          'Illuminates the shiny metallic mercury profile cleanly against a dark backdrop and measures the drop diameter D (cm).',
        howToUse:
          'Angle the lamp softly from behind/beside the drop so the flat upper boundary appears crisp in the eyepiece without glare.',
        commonMistakes:
          'Pointing harsh light directly at the lens, washing out the top boundary of the drop.',
        beforeStarting:
          'Verify the drop diameter D is at least 1.5–2.0 cm so the upper surface is genuinely flat.',
      },
      {
        id: 'qm-safety-tray',
        partKey: 'safetyTray',
        banglaName: 'Mercury Spill Tray & Gloves',
        englishName: 'Mercury Spill Tray & Gloves',
        whatItDoes:
          'Contains any stray mercury droplets safely and prevents skin contact and toxic mercury vapour exposure.',
        howToUse:
          'Keep the glass plate and levelling table inside the rimmed tray at all times and handle mercury only with nitrile gloves and a clean pipette.',
        commonMistakes:
          'Working on an open bench without a containment tray or touching mercury with bare hands.',
        beforeStarting:
          'Ensure good lab ventilation, put on protective gloves, and keep the stoppered mercury bottle within reach.',
      },
    ],
    steps: [
      {
        stepNumber: 1,
        title: 'Follow mercury safety rules and prepare the spill tray',
        instruction:
          'Mercury vapour is toxic. Work in a well-ventilated lab, put on nitrile gloves (never handle mercury with bare hands), and place a rimmed containment tray on a sturdy bench.',
        highlightPartKey: 'safetyTray',
      },
      {
        stepNumber: 2,
        title: 'Clean, dry, and level the glass plate',
        instruction:
          'Wash and dry the optically flat glass plate thoroughly so zero grease remains. Place it on the levelling table inside the tray and use a spirit level to make it strictly horizontal.',
        highlightPartKey: 'levellingTable',
      },
      {
        stepNumber: 3,
        title: 'Form a large flat-topped mercury drop',
        instruction:
          'Using a clean glass pipette, gently place pure mercury onto the centre of the glass plate until the drop diameter D is at least 2.0 cm and its top is clearly flat.',
        simulationNote: 'Select a large drop diameter D (at least 1.5–2.0 cm) below.',
        highlightPartKey: 'mercuryDrop',
      },
      {
        stepNumber: 4,
        title: 'Measure drop diameter D and adjust lighting',
        instruction:
          'Measure the horizontal drop diameter D with a millimetre scale and position the side lamp so the flat top edge of the mercury drop stands out sharply.',
        highlightPartKey: 'lampScale',
      },
      {
        stepNumber: 5,
        title: 'Record the glass plate base reading (R₀)',
        instruction:
          'Focus the travelling microscope horizontally onto a tiny chalk speck on the clean glass surface beside the drop and record the lower vertical scale reading R₀.',
        highlightPartKey: 'glassPlate',
      },
      {
        stepNumber: 6,
        title: 'Focus on the flat drop top (R₁) and find height h',
        instruction:
          'Raise the travelling microscope vertically in one smooth direction until the horizontal cross-wire sits tangent to the flat upper surface of the drop. Record R₁ and compute h = R₁ − R₀.',
        simulationNote: 'Align the travelling microscope cross-wire onto the flat drop top and record the reading.',
        highlightPartKey: 'travellingMicroscope',
      },
      {
        stepNumber: 7,
        title: 'Repeat for at least three different large drop sizes',
        instruction:
          'Add small portions of pure mercury to increase the drop diameter (for example 2.0, 3.5, 4.5, and 6.0 cm) and record h and h² for each flat-topped drop.',
        simulationNote: 'Record at least 3 readings at different large drop diameters below.',
        highlightPartKey: 'mercuryDrop',
      },
      {
        stepNumber: 8,
        title: 'Plot h² versus drop size D to verify the flat-top plateau',
        instruction:
          'Plot drop diameter D (cm) on the horizontal axis and h² (mm²) on the vertical axis. Confirm that h² levels off to a constant plateau for large flat drops.',
        simulationNote: 'Inspect your auto-scaled h² vs drop diameter graph below.',
        highlightPartKey: 'lampScale',
      },
      {
        stepNumber: 9,
        title: 'Calculate surface tension T with Quincke angle correction',
        instruction:
          'Compute T = (ρ · g · h²) / [2 · (1 − cos θ)] = (ρ · g · h²) / [4 · sin²(θ/2)] using ρ = 13,595 kg/m³ and θ = 140°, compare against 0.465 N/m, and safely seal all mercury afterward.',
        simulationNote: 'Review the Calculation, Result, and Safety Precautions sections below.',
        highlightPartKey: 'safetyTray',
      },
    ],
  },
  'coefficient-of-viscosity-capillary': {
    instruments: [
      {
        id: 'pv-constant-head-tank',
        partKey: 'constantHeadTank',
        banglaName: 'Constant-Head Water Tank',
        englishName: 'Constant-Head Water Tank',
        whatItDoes:
          'Supplies water at a strictly steady pressure head P = ρgh using a continuous inlet and side overflow spout that locks the free surface height.',
        howToUse:
          'Keep a gentle stream entering the tank so excess water trickles continuously out of the overflow tube throughout every timing run.',
        commonMistakes:
          'Turning off the inlet tap during collection, which lets the water level drop and reduces pressure head h.',
        beforeStarting:
          'Check that the overflow tube drains freely into a sink and the tank stands securely on the vertical clamp.',
      },
      {
        id: 'pv-capillary-tube',
        partKey: 'capillaryTube',
        banglaName: 'Horizontal Glass Capillary Tube (r, ℓ)',
        englishName: 'Horizontal Glass Capillary Tube (r, ℓ)',
        whatItDoes:
          'Narrow, uniform-bore glass tube of inner radius r and length ℓ that restricts water to slow, steady laminar flow governed by Poiseuille’s law.',
        howToUse:
          'Connect horizontally to the tank outlet with clean rubber tubing and flush out any trapped air bubbles before timing.',
        commonMistakes:
          'Leaving the tube tilted or using an unverified radius r (since r appears to the fourth power, tiny errors in r cause large errors in η).',
        beforeStarting:
          'Rinse the bore with distilled water, verify its radius r and length ℓ, and level it horizontally.',
      },
      {
        id: 'pv-measuring-cylinder',
        partKey: 'measuringCylinder',
        banglaName: 'Graduated Measuring Cylinder (V)',
        englishName: 'Graduated Measuring Cylinder (V)',
        whatItDoes:
          'Collects the water leaving the capillary tip during a timed interval and measures its exact volume V in millilitres (mL = cm³).',
        howToUse:
          'Hold the cylinder cleanly under the dripping tip for the full timing interval, then read the bottom of the concave water meniscus at eye level.',
        commonMistakes:
          'Reading the top edge of the meniscus or viewing the scale from above/below (parallax error).',
        beforeStarting:
          'Empty and drain the cylinder cleanly so every run starts from 0.0 mL.',
      },
      {
        id: 'pv-stopwatch',
        partKey: 'stopwatch',
        banglaName: 'Laboratory Stopwatch (t)',
        englishName: 'Laboratory Stopwatch (t)',
        whatItDoes:
          'Measures the exact collection duration t (in seconds) needed to calculate volumetric flow rate Q = V/t.',
        howToUse:
          'Start the stopwatch the instant the cylinder moves beneath the capillary stream and stop it the instant you withdraw the cylinder.',
        commonMistakes:
          'Collecting for only 2–3 seconds, where human reaction time creates a large percentage error in t.',
        beforeStarting:
          'Reset the stopwatch to 0.0 s and plan to collect water for at least 15–30 seconds per head height.',
      },
      {
        id: 'pv-thermometer',
        partKey: 'thermometer',
        banglaName: 'Laboratory Thermometer (°C)',
        englishName: 'Laboratory Thermometer (°C)',
        whatItDoes:
          'Measures the water temperature in the constant-head tank so you know the exact water density ρ and temperature reference for η.',
        howToUse:
          'Suspend the thermometer bulb inside the tank water away from the glass walls and read the steady temperature before and after the run.',
        commonMistakes:
          'Forgetting to record temperature; water viscosity drops sharply as water warms up.',
        beforeStarting:
          'Let the water temperature settle for a minute and record it before starting measurements.',
      },
      {
        id: 'pv-clamp-scale',
        partKey: 'clampScale',
        banglaName: 'Vertical Scale & Stand (Head h)',
        englishName: 'Vertical Scale & Stand (Head h)',
        whatItDoes:
          'Holds the constant-head tank at selectable heights and measures the exact vertical pressure head h from the capillary axis to the tank water surface.',
        howToUse:
          'Raise or lower the tank clamp to vary h in clean steps and read the vertical distance h directly at eye level.',
        commonMistakes:
          'Measuring h from the table surface instead of from the centreline of the horizontal capillary tube.',
        beforeStarting:
          'Verify that the vertical scale is plumb and aligned with the capillary axis.',
      },
    ],
    steps: [
      {
        stepNumber: 1,
        title: 'Clean and verify the capillary tube dimensions (r and ℓ)',
        instruction:
          'Rinse the glass capillary tube with clean distilled water to remove dust or grease. Measure its length ℓ with a metre scale and confirm its uniform inner radius r.',
        highlightPartKey: 'capillaryTube',
      },
      {
        stepNumber: 2,
        title: 'Mount the capillary tube strictly horizontal',
        instruction:
          'Connect the capillary tube to the lower outlet of the constant-head tank and use a spirit level to ensure the tube is perfectly horizontal.',
        highlightPartKey: 'capillaryTube',
      },
      {
        stepNumber: 3,
        title: 'Establish steady constant-head overflow',
        instruction:
          'Open the water supply tap gently until a small steady trickle flows out of the overflow spout, locking the free water level in the tank.',
        highlightPartKey: 'constantHeadTank',
      },
      {
        stepNumber: 4,
        title: 'Flush air bubbles and measure water temperature',
        instruction:
          'Let water run through the capillary tube until all trapped air bubbles escape. Dip the thermometer into the tank and note the steady water temperature and density ρ.',
        highlightPartKey: 'thermometer',
      },
      {
        stepNumber: 5,
        title: 'Set a laminar pressure head h and measure it vertically',
        instruction:
          'Adjust the tank height to a moderate head h so water flows smoothly in the laminar regime (Reynolds number Re < 2000). Measure h vertically from the capillary axis to the overflow surface.',
        simulationNote: 'Choose capillary radius r, length ℓ, water temperature, and a laminar head height h below.',
        highlightPartKey: 'clampScale',
      },
      {
        stepNumber: 6,
        title: 'Collect water and time the flow carefully',
        instruction:
          'Place the empty measuring cylinder beneath the capillary tip while simultaneously starting the stopwatch. Collect water steadily for at least 15–30 seconds before stopping the watch.',
        simulationNote: 'Run the stopwatch to collect water in the cylinder, then stop flow before recording.',
        highlightPartKey: 'stopwatch',
      },
      {
        stepNumber: 7,
        title: 'Read volume V at eye level and record V/t',
        instruction:
          'Read the lower meniscus of the collected water volume V (mL) at eye level and compute the volumetric flow rate Q = V/t (mL/s).',
        simulationNote: 'Add the reading to the observation table once flow is stopped.',
        highlightPartKey: 'measuringCylinder',
      },
      {
        stepNumber: 8,
        title: 'Repeat for at least three different pressure heads h',
        instruction:
          'Change the tank elevation to at least three different laminar head heights h (such as 10, 20, 30, and 40 cm) while keeping r, ℓ, and temperature unchanged, and record V and t for each.',
        simulationNote: 'Record at least 3 readings at different head heights h below.',
        highlightPartKey: 'clampScale',
      },
      {
        stepNumber: 9,
        title: 'Plot V/t versus h and calculate viscosity η',
        instruction:
          'Plot flow rate V/t (mL/s) against pressure head h (cm), find the best-fit straight-line slope m = d(V/t)/dh, convert to SI units, and compute η = (π·r⁴·ρ·g) / (8·ℓ·m) with percentage error.',
        simulationNote: 'Inspect your V/t vs h graph, step-by-step calculation, and final result below.',
        highlightPartKey: 'constantHeadTank',
      },
    ],
  },
  'thermal-conductivity-copper-searle': {
    instruments: [
      {
        id: 'sc-steam-chamber',
        partKey: 'steamChamber',
        banglaName: 'Steam Boiler & Chamber (100°C)',
        englishName: 'Steam Boiler & Chamber (100°C)',
        whatItDoes:
          'Supplies continuous steam at 100°C to one end of the copper bar so a steady high-temperature heat source drives axial conduction.',
        howToUse:
          'Boil water steadily and circulate steam gently through the jacket around the hot end of the bar until steady state is achieved.',
        commonMistakes:
          'Letting the boiler run low or allowing condensed water to flood the steam jacket, dropping the hot-end temperature.',
        beforeStarting:
          'Check that steam inlet and exhaust drain tubes are clear and securely connected.',
      },
      {
        id: 'sc-copper-bar',
        partKey: 'copperBar',
        banglaName: 'Uniform Copper Bar (d, L)',
        englishName: 'Uniform Copper Bar (d, L)',
        whatItDoes:
          'Cylindrical copper specimen of diameter d (area A = πd²/4) with two drilled wells distance L = 10 cm apart through which axial heat conducts.',
        howToUse:
          'Measure diameter d at multiple positions with slide calipers and confirm well spacing L before enclosing the bar.',
        commonMistakes:
          'Using radius instead of diameter or forgetting to convert cm² to m² when computing cross-sectional area A.',
        beforeStarting:
          'Inspect the drilled thermometer wells to make sure they are clean and free of debris.',
      },
      {
        id: 'sc-lagging-box',
        partKey: 'laggingBox',
        banglaName: 'Insulating Lagging & Wooden Box',
        englishName: 'Insulating Lagging & Wooden Box',
        whatItDoes:
          'Thick felt or wool thermal insulation packed inside a wooden box around the copper bar to minimize radial heat loss to the room air.',
        howToUse:
          'Pack the wool or felt lagging snugly around the full length of the bar between the steam chamber and cooling coil before heating.',
        commonMistakes:
          'Leaving air gaps or unlagged sections of copper exposed, which causes side heat loss and lowers the measured K.',
        beforeStarting:
          'Confirm the wooden enclosure lid fits tightly around the thermometer stems with dry insulating packing inside.',
      },
      {
        id: 'sc-bar-thermometers',
        partKey: 'barThermometers',
        banglaName: 'Bar Thermometers (T₁ & T₂)',
        englishName: 'Bar Thermometers (T₁ & T₂)',
        whatItDoes:
          'Two precision thermometers placed in wells distance L apart to measure the steady axial temperature difference (T₁ − T₂) along the copper bar.',
        howToUse:
          'Add a drop of glycerin or mercury into each well for thermal contact, insert T₁ (hot side) and T₂ (cold side), and wait until readings stop rising.',
        commonMistakes:
          'Reading T₁ and T₂ before thermal steady state or leaving dry air gaps around the thermometer bulbs.',
        beforeStarting:
          'Check that both thermometers agree at room temperature and note their least count (0.1°C).',
      },
      {
        id: 'sc-cooling-coil',
        partKey: 'coolingCoil',
        banglaName: 'Cooling Water Coil & Thermometers (θ₁, θ₂)',
        englishName: 'Cooling Water Coil & Thermometers (θ₁, θ₂)',
        whatItDoes:
          'Helical copper tube wound around the cold end carrying steady water from a constant-head supply, with thermometers reading inlet θ₁ and outlet θ₂.',
        howToUse:
          'Adjust the pinch cock for a smooth steady water stream so the rise (θ₂ − θ₁) is clear (~5–20°C) and steady.',
        commonMistakes:
          'Setting the flow too fast (making θ₂ − θ₁ tiny and error-prone) or letting tap pressure fluctuate during collection.',
        beforeStarting:
          'Flush air bubbles from the spiral coil and confirm inlet temperature θ₁ is steady.',
      },
      {
        id: 'sc-collection-beaker',
        partKey: 'collectionBeaker',
        banglaName: 'Collection Beaker, Balance & Stopwatch',
        englishName: 'Collection Beaker, Balance & Stopwatch',
        whatItDoes:
          'Collects outlet cooling water over an accurately timed interval t (s) so the water mass m (g) and flow rate m/t can be measured.',
        howToUse:
          'Place the pre-weighed empty beaker under the outlet spout as you start the stopwatch, collect for 30–60 s, stop the watch, and weigh the water.',
        commonMistakes:
          'Forgetting to subtract the empty beaker mass or collecting for too few seconds.',
        beforeStarting:
          'Weigh and dry the beaker, tare the balance to 0.0 g, and reset the stopwatch to 0.0 s.',
      },
    ],
    steps: [
      {
        stepNumber: 1,
        title: 'Measure bar diameter d and thermometer spacing L',
        instruction:
          'Use slide calipers at several points along the copper bar to measure its mean diameter d and compute cross-sectional area A = πd²/4. Confirm distance L between wells T₁ and T₂.',
        highlightPartKey: 'copperBar',
      },
      {
        stepNumber: 2,
        title: 'Pack insulating lagging around the copper bar',
        instruction:
          'Surround the copper bar snugly with dry felt or wool lagging inside its wooden enclosure to prevent radial heat loss from the bar sides.',
        highlightPartKey: 'laggingBox',
      },
      {
        stepNumber: 3,
        title: 'Mount all four precision thermometers',
        instruction:
          'Place a small drop of glycerin or mercury into wells T₁ and T₂ for good thermal contact, insert the bar thermometers, and place matched thermometers at the cooling water inlet (θ₁) and outlet (θ₂).',
        highlightPartKey: 'barThermometers',
      },
      {
        stepNumber: 4,
        title: 'Start steady cooling water through the coil',
        instruction:
          'Open the constant-head cold water supply through the spiral cooling coil and set a steady flow rate so water runs smoothly without air bubbles.',
        simulationNote: 'Choose the copper bar diameter d and an initial cooling water flow rate below.',
        highlightPartKey: 'coolingCoil',
      },
      {
        stepNumber: 5,
        title: 'Heat with steam until thermal steady state',
        instruction:
          'Pass continuous steam at 100°C into the steam chamber and watch T₁, T₂, θ₁, and θ₂ rise. Wait patiently until all four thermometer readings stay strictly constant.',
        simulationNote: 'Run steam heating until steady state is reached before collecting water.',
        highlightPartKey: 'steamChamber',
      },
      {
        stepNumber: 6,
        title: 'Record steady temperatures T₁, T₂, θ₁, and θ₂',
        instruction:
          'Once steady state is confirmed, carefully note T₁ and T₂ along the copper bar together with inlet water temperature θ₁ and outlet temperature θ₂.',
        highlightPartKey: 'barThermometers',
      },
      {
        stepNumber: 7,
        title: 'Collect cooling water and measure mass m in time t',
        instruction:
          'Place the tared beaker beneath the cooling water outlet while starting the stopwatch. Collect water steadily for at least 30–60 seconds, stop the watch, and weigh the collected mass m.',
        simulationNote: 'Collect water for at least 20 s at steady state, stop collection, and add the reading.',
        highlightPartKey: 'collectionBeaker',
      },
      {
        stepNumber: 8,
        title: 'Repeat for at least three different water flow rates',
        instruction:
          'Change the cooling water flow rate, wait for the temperatures to stabilize at the new steady state, and record T₁, T₂, θ₁, θ₂, m, and t for at least three distinct flow rates.',
        simulationNote: 'Record at least 3 steady-state readings at different flow rates below.',
        highlightPartKey: 'coolingCoil',
      },
      {
        stepNumber: 9,
        title: 'Plot Δθ vs flow rate and calculate K of copper',
        instruction:
          'Plot water temperature rise (θ₂ − θ₁) against flow rate (m/t), compute K = [m·s·(θ₂ − θ₁)·L] / [A·(T₁ − T₂)·t] for each reading, average K, and compare against ~400 W/(m·K).',
        simulationNote: 'Review your Δθ vs flow rate graph, step-by-step calculation, and final result below.',
        highlightPartKey: 'copperBar',
      },
    ],
  },
  'platinum-resistance-thermometer': {
    instruments: [
      {
        id: 'prt-platinum-coil',
        partKey: 'platinumTube',
        banglaName: 'Platinum Resistance Thermometer Tube',
        englishName: 'Platinum Resistance Thermometer Tube',
        whatItDoes:
          'Contains a fine pure platinum wire wound non-inductively on a mica cross inside a protective glass or porcelain tube. Its resistance rises linearly with temperature.',
        howToUse:
          'Immerse the lower end deep enough into the bath so the entire platinum coil is surrounded evenly, and wait until the resistance stops drifting.',
        commonMistakes:
          'Taking a balance reading before the coil reaches thermal equilibrium with the bath, or bumping the fragile stem.',
        beforeStarting:
          'Verify all four terminals (two platinum leads P, P and two compensating leads C, C) are clean and clearly labelled.',
      },
      {
        id: 'prt-bath',
        partKey: 'tempBath',
        banglaName: 'Constant-Temperature Bath (Ice / Steam / Unknown)',
        englishName: 'Constant-Temperature Bath (Ice / Steam / Unknown)',
        whatItDoes:
          'Holds the thermometer at fixed reference temperatures — crushed ice (0°C), steady steam (100°C), intermediate calibration baths, or an unknown bath.',
        howToUse:
          'Stir water baths gently for uniform temperature, pack moist pure crushed ice snugly around the stem for 0°C, and keep steady steam flow for 100°C.',
        commonMistakes:
          'Using dirty ice or letting the thermometer bulb touch the hot bottom wall of a heated vessel.',
        beforeStarting:
          'Prepare clean crushed ice, check the steam hypsometer vent, and ensure the thermometer sits vertically at the centre of the bath.',
      },
      {
        id: 'prt-ratio-supply',
        partKey: 'ratioArms',
        banglaName: 'Equal Ratio Arms (P = Q) & Low-Current Supply',
        englishName: 'Equal Ratio Arms (P = Q) & Low-Current Supply',
        whatItDoes:
          'Two matched standard coils (P = Q = 10 Ω) and a low-current DC cell (~5 mA) with tapping key that power the bridge without self-heating the platinum wire.',
        howToUse:
          'Close the tapping key only briefly while checking galvanometer deflection so current stays minimal and coil self-heating is avoided.',
        commonMistakes:
          'Using a high voltage supply or keeping the key closed continuously, which warms the platinum coil by Joule heating (I²R).',
        beforeStarting:
          'Verify the series current-limiting resistor is connected so bridge current remains small (~5 mA).',
      },
      {
        id: 'prt-resistance-box',
        partKey: 'resistanceBox',
        banglaName: 'Resistance Box (R_box) & Dummy Leads',
        englishName: 'Resistance Box (R_box) & Dummy Leads',
        whatItDoes:
          'Provides known standard resistance R_box in series with the thermometer’s compensating dummy leads, cancelling copper lead resistance automatically.',
        howToUse:
          'Select an integer resistance value R_box close to the platinum coil resistance so the null balance point falls near the middle of the slide wire.',
        commonMistakes:
          'Forgetting to include the compensating dummy leads in series with R_box, or leaving plugs loose in the resistance box.',
        beforeStarting:
          'Firmly twist all unused brass plugs tight and check that the compensating terminals (C, C) are wired in series with R_box.',
      },
      {
        id: 'prt-slide-wire',
        partKey: 'slideWire',
        banglaName: 'Callendar–Griffiths Slide Wire & Jockey (l)',
        englishName: 'Callendar–Griffiths Slide Wire & Jockey (l)',
        whatItDoes:
          'Uniform 100 cm calibrated resistance wire (ρ = 0.02 Ω/cm) with a sliding jockey J that balances fractional resistance changes via Rₜ = R_box + 2ρ(l − 50).',
        howToUse:
          'Tap the jockey lightly along the wire near the centre until the galvanometer shows zero deflection, then read position l cleanly at eye level.',
        commonMistakes:
          'Scraping the jockey hard across the wire, which wears flat spots and ruins wire uniformity.',
        beforeStarting:
          'Confirm the 50 cm midpoint mark is clearly visible and the wire is clean and taut.',
      },
      {
        id: 'prt-galvanometer',
        partKey: 'galvanometer',
        banglaName: 'Centre-Zero Galvanometer (G)',
        englishName: 'Centre-Zero Galvanometer (G)',
        whatItDoes:
          'Detects tiny bridge imbalance currents between the P–Q junction and the sliding jockey, showing deflection left or right until exact null (0.0 div) is reached.',
        howToUse:
          'Watch the needle swing left or right as you test jockey positions; the true balance point lies exactly where the needle stays motionless at zero.',
        commonMistakes:
          'Recording a reading while the needle still deflects slightly off zero instead of fine-tuning to exact null.',
        beforeStarting:
          'Check that the mechanical zero of the galvanometer rests cleanly at 0 when no key is pressed.',
      },
    ],
    steps: [
      {
        stepNumber: 1,
        title: 'Wire the Callendar–Griffiths bridge with dummy leads',
        instruction:
          'Connect the platinum coil leads (P, P) in the right bridge arm and the compensating dummy leads (C, C) in series with the resistance box R_box in the left arm, with equal ratio coils P = Q.',
        highlightPartKey: 'resistanceBox',
      },
      {
        stepNumber: 2,
        title: 'Set a very small bridge current to avoid self-heating',
        instruction:
          'Connect the low-voltage DC cell through a current-limiting resistor (~5 mA) and tapping key. Never pass large currents through the platinum wire, as Joule heating (I²R) raises its temperature.',
        highlightPartKey: 'ratioArms',
      },
      {
        stepNumber: 3,
        title: 'Immerse the thermometer in the Ice Point bath (0°C)',
        instruction:
          'Pack clean, moist crushed ice around the lower end of the platinum thermometer tube and wait until the coil reaches thermal equilibrium at 0°C.',
        simulationNote: 'Choose Ice Point (0°C) below to measure R₀.',
        highlightPartKey: 'tempBath',
      },
      {
        stepNumber: 4,
        title: 'Balance the bridge at 0°C to measure R₀',
        instruction:
          'Set R_box close to the coil resistance (e.g., 10 Ω) and tap the jockey along the 100 cm wire until the centre-zero galvanometer shows exact zero deflection. Record l and R₀ = R_box + 2ρ(l − 50).',
        simulationNote: 'Adjust Resistance Box R and slide the jockey until the galvanometer reads zero, then record the reading.',
        highlightPartKey: 'galvanometer',
      },
      {
        stepNumber: 5,
        title: 'Measure resistance at intermediate known baths',
        instruction:
          'Transfer the thermometer to constant-temperature water baths (such as 25°C, 50°C, or 75°C), allow thermal equilibrium, re-balance the bridge to null, and record each resistance.',
        simulationNote: 'Measure additional known bath temperatures to strengthen your R vs t straight line.',
        highlightPartKey: 'platinumTube',
      },
      {
        stepNumber: 6,
        title: 'Measure steam-point resistance R₁₀₀ at 100°C',
        instruction:
          'Suspend the platinum tube inside a steady steam hypsometer at 100°C (above boiling water). Increase R_box so null stays near the wire centre, balance the galvanometer to zero, and record R₁₀₀.',
        simulationNote: 'Select Steam Point (100°C), balance the bridge, and add R₁₀₀ to the table.',
        highlightPartKey: 'slideWire',
      },
      {
        stepNumber: 7,
        title: 'Measure resistance Rₜ in the Unknown Bath',
        instruction:
          'Place the thermometer into the unknown-temperature bath, wait for steady equilibrium, balance the Callendar–Griffiths bridge carefully to null, and record the measured resistance Rₜ.',
        simulationNote: 'Select Unknown Bath (?°C), find the exact null point, and add Rₜ to the table.',
        highlightPartKey: 'tempBath',
      },
      {
        stepNumber: 8,
        title: 'Plot R versus t and determine the slope and α',
        instruction:
          'Plot measured resistance R (Ω) on the vertical axis against known temperature t (°C) on the horizontal axis. Draw the best-fit straight line, measure its slope m = dR/dt, and compute α = slope / R₀.',
        simulationNote: 'Inspect your auto-scaled R vs t straight-line graph and slope below.',
        highlightPartKey: 'slideWire',
      },
      {
        stepNumber: 9,
        title: 'Compute unknown temperature t and percentage error',
        instruction:
          'Calculate the unknown bath temperature using t = 100 · (Rₜ − R₀) / (R₁₀₀ − R₀). Compare your measured α against the standard value of pure platinum (0.00385 °C⁻¹) to find percentage error.',
        simulationNote: 'Review the Calculation, Result, and Precautions sections below.',
        highlightPartKey: 'galvanometer',
      },
    ],
  },
  'thermo-emf-thermocouple': {
    instruments: [
      {
        id: 'te-copper-constantan',
        partKey: 'copperConstantan',
        banglaName: 'Copper–Constantan Thermocouple Wires',
        englishName: 'Copper–Constantan Thermocouple Wires',
        whatItDoes:
          'Two dissimilar metal wires (pure Copper and Constantan alloy) joined at a hot junction and a cold junction to generate a temperature-dependent Seebeck emf E = a·t + b·t².',
        howToUse:
          'Keep the two insulated wires cleanly separated except at the twisted/soldered hot and cold junctions, and connect the free Copper ends to the measuring terminals.',
        commonMistakes:
          'Letting bare Copper and Constantan strands touch partway along their length, which creates a false extra junction.',
        beforeStarting:
          'Inspect both junctions for clean, tight electrical contact and verify the glass insulating sleeves are intact.',
      },
      {
        id: 'te-cold-ice-bath',
        partKey: 'coldIceBath',
        banglaName: 'Cold Junction Ice Bath (0°C)',
        englishName: 'Cold Junction Ice Bath (0°C)',
        whatItDoes:
          'Holds the reference cold junction firmly at 0.0°C using pure melting crushed ice and distilled water so thermo-emf is measured against a fixed zero point.',
        howToUse:
          'Pack finely crushed ice snugly around the glass test tube holding the cold junction and replenish ice as it melts.',
        commonMistakes:
          'Leaving the cold junction exposed to room air (~25°C) or letting the ice melt away, which lowers every E reading by ~1 mV.',
        beforeStarting:
          'Prepare fresh crushed ice from clean water and check that the cold junction rests deep inside the slush at 0°C.',
      },
      {
        id: 'te-hot-bath',
        partKey: 'hotBath',
        banglaName: 'Heated Oil / Sand Bath (0–300°C)',
        englishName: 'Heated Oil / Sand Bath (0–300°C)',
        whatItDoes:
          'Provides uniform, controllable heating for the hot junction from room temperature up to 300°C without open-flame fluctuations.',
        howToUse:
          'Heat gradually with the electric mantle or burner and stir gently so the hot junction and thermometer reach uniform temperature at each step.',
        commonMistakes:
          'Heating too fast so the thermometer lags behind the metal junction, or resting the junction directly on the hot vessel floor.',
        beforeStarting:
          'Ensure the bath sits safely on a heatproof stand and never exceed the safe temperature rating of the oil or sand bath.',
      },
      {
        id: 'te-hot-thermometer',
        partKey: 'hotThermometer',
        banglaName: 'High-Range Thermometer (0–360°C)',
        englishName: 'High-Range Thermometer (0–360°C)',
        whatItDoes:
          'Measures the hot junction temperature t (°C) accurately across the full 0–300°C experimental range.',
        howToUse:
          'Suspend the thermometer bulb right beside the hot junction at the same immersion depth and read the mercury column at eye level.',
        commonMistakes:
          'Using a standard 0–110°C thermometer above 100°C, which can burst the glass stem, or reading from an angle (parallax error).',
        beforeStarting:
          'Confirm the thermometer range covers at least 300°C and that the mercury thread is unbroken.',
      },
      {
        id: 'te-measuring-meter',
        partKey: 'measuringMeter',
        banglaName: 'Millivoltmeter / Galvanometer',
        englishName: 'Millivoltmeter / Galvanometer',
        whatItDoes:
          'Either reads thermo-emf E directly in millivolts (high-impedance millivoltmeter) or detects exact zero current (centre-zero galvanometer) when balancing a potentiometer.',
        howToUse:
          'Check the zero reading with both junctions at 0°C, observe the live deflection cleanly, and match polarity (+ Copper lead to + terminal).',
        commonMistakes:
          'Reversing the Copper leads (giving negative deflection) or recording a potentiometer reading while the galvanometer is still off zero.',
        beforeStarting:
          'Verify mechanical zero on the meter dial and tighten the binding screws cleanly.',
      },
      {
        id: 'te-potentiometer-wire',
        partKey: 'potentiometerWire',
        banglaName: 'Slide-Wire Potentiometer (k = 0.16 mV/cm)',
        englishName: 'Slide-Wire Potentiometer (k = 0.16 mV/cm)',
        whatItDoes:
          'Calibrated 100 cm low-range resistance wire with uniform potential gradient k = 0.16 mV/cm (0–16 mV full scale) for zero-current null measurement of E = k·l.',
        howToUse:
          'Tap the sliding jockey lightly along the calibrated wire until the galvanometer shows zero deflection, then read balance length l (cm).',
        commonMistakes:
          'Dragging the jockey hard along the wire or forgetting to confirm the wire gradient k before taking readings.',
        beforeStarting:
          'Confirm the auxiliary driver cell and series resistance keep the potential gradient steady at 0.16 mV/cm.',
      },
    ],
    steps: [
      {
        stepNumber: 1,
        title: 'Inspect and connect the Copper–Constantan thermocouple',
        instruction:
          'Check that the Copper and Constantan wires are cleanly joined at both ends and insulated along their lengths. Connect the two free Copper leads to the millivoltmeter or potentiometer terminals.',
        highlightPartKey: 'copperConstantan',
      },
      {
        stepNumber: 2,
        title: 'Place the cold junction in melting crushed ice (0°C)',
        instruction:
          'Pack a beaker or Dewar flask with finely crushed clean ice and a little distilled water, and immerse the cold junction deeply so its temperature stays locked at 0°C.',
        highlightPartKey: 'coldIceBath',
      },
      {
        stepNumber: 3,
        title: 'Mount the hot junction and 0–360°C thermometer together',
        instruction:
          'Lower the hot junction and the bulb of the high-range thermometer side by side into the centre of the oil or sand bath without touching the vessel bottom.',
        highlightPartKey: 'hotThermometer',
      },
      {
        stepNumber: 4,
        title: 'Check the zero reference reading at 0°C',
        instruction:
          'Confirm that when both junctions are at 0°C, there is no temperature difference and the thermo-emf reads 0.00 mV with zero offset error.',
        highlightPartKey: 'measuringMeter',
      },
      {
        stepNumber: 5,
        title: 'Choose direct millivoltmeter or null potentiometer mode',
        instruction:
          'Use a high-impedance digital millivoltmeter for direct E (mV) readings, or switch to a calibrated low-range slide-wire potentiometer (k = 0.16 mV/cm) for zero-current null measurements.',
        simulationNote: 'Select Millivoltmeter or Potentiometer mode below before taking readings.',
        highlightPartKey: 'potentiometerWire',
      },
      {
        stepNumber: 6,
        title: 'Heat the hot junction in steady steps from 50°C to 300°C',
        instruction:
          'Warm the oil or sand bath gently to a target temperature (such as 50°C, 100°C, 150°C, 200°C, 250°C, and 300°C), stir smoothly, and let the thermometer stabilize before reading.',
        simulationNote: 'Set the hot junction temperature between 50°C and 300°C while keeping the cold junction in ice.',
        highlightPartKey: 'hotBath',
      },
      {
        stepNumber: 7,
        title: 'Measure thermo-emf E (and balance null if using potentiometer)',
        instruction:
          'Read E directly in millivolts on the millivoltmeter—or slide the potentiometer jockey until the centre-zero galvanometer reads zero deflection and compute E = k·l.',
        simulationNote: 'In Potentiometer mode, balance the galvanometer to null, then add the reading to the table.',
        highlightPartKey: 'measuringMeter',
      },
      {
        stepNumber: 8,
        title: 'Verify the cold junction ice bath and collect at least 4–6 points',
        instruction:
          'Check between readings that melting ice still surrounds the cold junction at 0°C, and gather readings across the 50°C–300°C range so the slight quadratic bend is clearly visible.',
        simulationNote: 'Record at least 3 readings at distinct hot junction temperatures (up to 300°C).',
        highlightPartKey: 'coldIceBath',
      },
      {
        stepNumber: 9,
        title: 'Plot E vs t, fit E = a·t + b·t², and find Seebeck slope S',
        instruction:
          'Plot thermo-emf E (mV) against hot junction temperature t (°C), fit the parabolic curve E = a·t + b·t², calculate the Seebeck coefficient S = dE/dt = a + 2bt at 100°C, and find the percentage error.',
        simulationNote: 'Inspect your auto-scaled E vs t curve, fitted coefficients, and final result below.',
        highlightPartKey: 'copperConstantan',
      },
    ],
  },
  'calibration-thermocouple-neutral-temp': {
    instruments: [
      {
        id: 'cnt-thermocouple-pair',
        partKey: 'thermocouplePair',
        banglaName: 'Copper–Iron (Cu–Fe) Thermocouple Wires',
        englishName: 'Copper–Iron (Cu–Fe) Thermocouple Wires',
        whatItDoes:
          'Dissimilar Copper and Iron wires joined at hot and cold junctions whose thermo-emf rises to a peak at neutral temperature tₙ (≈ 270°C) and then falls according to E = a·t − b·t².',
        howToUse:
          'Insulate the hot-end wires inside ceramic or glass beads for high-temperature safety and connect the clean free Copper leads to the meter or potentiometer.',
        commonMistakes:
          'Allowing bare wires to touch outside the welded junctions, which short-circuits the emf.',
        beforeStarting:
          'Check both junctions for solid contact and make sure the high-temperature insulation near the hot end is undamaged.',
      },
      {
        id: 'cnt-ice-bath',
        partKey: 'iceBath',
        banglaName: 'Cold Junction Ice Bath (0°C)',
        englishName: 'Cold Junction Ice Bath (0°C)',
        whatItDoes:
          'Locks the cold reference junction at exactly 0.0°C using melting crushed ice and water so E = a·t − b·t² and tᵢ = 2tₙ hold cleanly.',
        howToUse:
          'Pack finely crushed ice firmly around the closed glass tube holding the cold junction and top up ice whenever water accumulates.',
        commonMistakes:
          'Letting the ice melt away or leaving the cold junction in room air (~25°C), which shifts every E reading downward.',
        beforeStarting:
          'Fill the beaker or thermos with fresh crushed pure ice and confirm the cold junction sits deep inside the slush.',
      },
      {
        id: 'cnt-sand-furnace',
        partKey: 'sandFurnace',
        banglaName: 'High-Temp Sand Bath / Furnace (0–400°C)',
        englishName: 'High-Temp Sand Bath / Furnace (0–400°C)',
        whatItDoes:
          'Heats the hot junction evenly up to 400°C—well past the neutral temperature peak—so both rising and falling branches of the calibration parabola can be measured.',
        howToUse:
          'Raise the heater power slowly in clean steps (e.g., every 50°C) and wait for steady temperature before reading.',
        commonMistakes:
          'Stopping heating near 200°C before reaching the maximum, or heating too rapidly so the thermometer lags behind.',
        beforeStarting:
          'Place the furnace on a heat-resistant mat and handle hot ceramic sleeves with tongs.',
      },
      {
        id: 'cnt-high-thermometer',
        partKey: 'highRangeThermometer',
        banglaName: 'High-Range Thermometer (0–450°C)',
        englishName: 'High-Range Thermometer (0–450°C)',
        whatItDoes:
          'Measures the hot junction temperature t accurately across the full 0°C–400°C calibration range.',
        howToUse:
          'Mount its bulb right next to the hot junction bead at the same depth in the sand bath and read at eye level.',
        commonMistakes:
          'Using a low-range 110°C lab thermometer or reading the scale at an angle.',
        beforeStarting:
          'Verify the scale extends cleanly above 400°C and that the liquid column has no air breaks.',
      },
      {
        id: 'cnt-emf-meter',
        partKey: 'emfMeter',
        banglaName: 'Millivoltmeter / Centre-Zero Galvanometer',
        englishName: 'Millivoltmeter / Centre-Zero Galvanometer',
        whatItDoes:
          'Reads thermo-emf E directly in millivolts (0–2.5 mV scale) or indicates exact null balance (0.00 div) when paired with the slide-wire potentiometer.',
        howToUse:
          'Verify 0.000 mV when both junctions are at 0°C, watch E climb to a maximum and then fall as heating continues beyond tₙ.',
        commonMistakes:
          'Recording a potentiometer value before the galvanometer needle settles strictly at zero.',
        beforeStarting:
          'Check mechanical zero and confirm matching lead polarity at the meter terminals.',
      },
      {
        id: 'cnt-pot-wire',
        partKey: 'potWire',
        banglaName: 'Low-Range Potentiometer (k = 0.025 mV/cm)',
        englishName: 'Low-Range Potentiometer (k = 0.025 mV/cm)',
        whatItDoes:
          'Calibrated 100 cm resistance wire (0–2.5 mV full scale) enabling zero-current null measurements of E = k·l with zero lead-resistance drop.',
        howToUse:
          'Tap the sliding jockey gently along the calibrated wire until the galvanometer reads zero, then note balance length l (cm).',
        commonMistakes:
          'Scraping the jockey across the wire or ignoring the wire potential gradient k.',
        beforeStarting:
          'Confirm the auxiliary driver battery is steady so gradient k remains fixed at 0.025 mV/cm.',
      },
    ],
    steps: [
      {
        stepNumber: 1,
        title: 'Inspect and connect the Copper–Iron (Cu–Fe) thermocouple',
        instruction:
          'Check that the Copper and Iron wires are cleanly joined at both ends with heat-resistant insulation near the hot junction. Connect the free Copper leads to the millivoltmeter or potentiometer.',
        highlightPartKey: 'thermocouplePair',
      },
      {
        stepNumber: 2,
        title: 'Immerse the cold junction in melting crushed ice (0°C)',
        instruction:
          'Pack clean crushed ice and a little distilled water into the reference flask and place the cold junction deeply inside so its temperature remains strictly 0°C throughout the entire experiment.',
        highlightPartKey: 'iceBath',
      },
      {
        stepNumber: 3,
        title: 'Mount the hot junction and 0–450°C thermometer in the furnace',
        instruction:
          'Position the hot junction bead and the high-range thermometer bulb side by side at the centre of the sand bath or electric furnace without touching the heated walls.',
        highlightPartKey: 'highRangeThermometer',
      },
      {
        stepNumber: 4,
        title: 'Verify the zero-emf check at 0°C',
        instruction:
          'Confirm that with both junctions at 0°C there is zero temperature difference and the meter reads 0.000 mV.',
        highlightPartKey: 'emfMeter',
      },
      {
        stepNumber: 5,
        title: 'Choose direct millivoltmeter or zero-current potentiometer mode',
        instruction:
          'Measure E directly using the high-impedance millivoltmeter, or use the calibrated low-range slide-wire potentiometer (k = 0.025 mV/cm) for zero-current null measurements.',
        simulationNote: 'Select Millivoltmeter or Potentiometer mode below before taking readings.',
        highlightPartKey: 'potWire',
      },
      {
        stepNumber: 6,
        title: 'Record rising-branch readings from 50°C up toward the peak',
        instruction:
          'Heat the sand bath gradually in clean steps (such as 50°C, 100°C, 150°C, 200°C, and 250°C). At each steady temperature, read E (or balance the potentiometer to null) and notice E rising more slowly as it nears the maximum.',
        simulationNote: 'Record readings across the rising branch while keeping the cold junction in melting ice.',
        highlightPartKey: 'sandFurnace',
      },
      {
        stepNumber: 7,
        title: 'Continue heating beyond the maximum up to 400°C',
        instruction:
          'Keep heating past the peak into 300°C, 350°C, and 400°C and observe thermo-emf E clearly starting to fall. Record at least 5 total readings including points on the falling side beyond the maximum.',
        simulationNote: 'Include readings past the maximum (e.g., 300°C, 350°C, 400°C) before unlocking the result.',
        highlightPartKey: 'sandFurnace',
      },
      {
        stepNumber: 8,
        title: 'Check the cold junction ice bath throughout the run',
        instruction:
          'Periodically verify that melting crushed ice still surrounds the cold junction at 0°C so the zero reference does not drift upward during high-temperature heating.',
        highlightPartKey: 'iceBath',
      },
      {
        stepNumber: 9,
        title: 'Plot the E vs t parabola and find tₙ and tᵢ',
        instruction:
          'Plot thermo-emf E (mV) against hot junction temperature t (°C), fit the parabola E = a·t − b·t², locate the maximum to find neutral temperature tₙ = a / (2b), compute inversion temperature tᵢ = 2tₙ, and calculate percentage error.',
        simulationNote: 'Inspect your parabolic E vs t graph, maximum marker, and final result below.',
        highlightPartKey: 'thermocouplePair',
      },
    ],
  },
  'coefficient-of-linear-expansion': {
    instruments: [
      {
        id: 'le-metal-rod',
        partKey: 'metalRod',
        banglaName: 'Metal Test Rod (L₀)',
        englishName: 'Metal Test Rod (L₀)',
        whatItDoes:
          'Uniform cylindrical rod (Copper, Brass, Iron, or Aluminium) of known initial length L₀ whose tiny thermal elongation ΔL is measured to find α.',
        howToUse:
          'Measure L₀ carefully at room temperature with a metre scale, then seat one end firmly against the fixed stop inside the steam jacket.',
        commonMistakes:
          'Touching the hot rod with bare fingers after heating or failing to keep one end anchored solidly against the fixed stop.',
        beforeStarting:
          'Verify the rod ends are clean, flat, and dry, and measure its initial length L₀ at room temperature.',
      },
      {
        id: 'le-steam-jacket',
        partKey: 'steamJacket',
        banglaName: 'Insulated Steam Jacket',
        englishName: 'Insulated Steam Jacket',
        whatItDoes:
          'Cylindrical metallic sleeve surrounding the test rod that circulates hot water or steam evenly along the full length L₀.',
        howToUse:
          'Keep the steam inlet open and the lower condensate drain free so hot vapour bathes the rod uniformly from end to end.',
        commonMistakes:
          'Recording expansion before the jacket reaches steady temperature, or letting condensed water pool inside the jacket.',
        beforeStarting:
          'Inspect rubber bungs and tubing connections so steam cannot leak toward your hands or face.',
      },
      {
        id: 'le-steam-boiler',
        partKey: 'steamBoiler',
        banglaName: 'Steam Generator / Heater',
        englishName: 'Steam Generator / Heater',
        whatItDoes:
          'Supplies steady heated vapour or hot water into the jacket to raise the rod from room temperature T₁ up to steady temperatures T₂ (up to 100°C).',
        howToUse:
          'Maintain a gentle, continuous steam flow and route the exhaust hose safely into a sink or condensate beaker.',
        commonMistakes:
          'Letting the boiler boil dry or pointing the steam exhaust toward the bench.',
        beforeStarting:
          'Fill the boiler safely with water and verify all rubber inlet and outlet hoses are secure.',
      },
      {
        id: 'le-thermometer',
        partKey: 'thermometer',
        banglaName: 'Jacket Thermometer (0–110°C)',
        englishName: 'Jacket Thermometer (0–110°C)',
        whatItDoes:
          'Reads the initial room temperature T₁ and the steady elevated temperature T₂ inside the steam jacket so you can compute ΔT = T₂ − T₁.',
        howToUse:
          'Insert the thermometer bulb through the rubber stopper near the centre of the jacket and read the mercury level at eye level once it stops rising.',
        commonMistakes:
          'Reading the thermometer while the column is still moving upward or viewing it at an oblique angle (parallax).',
        beforeStarting:
          'Check the 0–110°C scale divisions and record the initial steady room temperature T₁.',
      },
      {
        id: 'le-micrometer-head',
        partKey: 'micrometerHead',
        banglaName: 'Micrometer Screw / Spherometer (LC = 0.01 mm)',
        englishName: 'Micrometer Screw / Spherometer (LC = 0.01 mm)',
        whatItDoes:
          'Precision fine-thread screw head (least count 0.01 mm) mounted at the free end of the rod to measure expansion ΔL (typically 0.1–1.8 mm) accurately.',
        howToUse:
          'Back off the screw before heating, wait for steady temperature, then advance smoothly in one direction until gentle contact is made.',
        commonMistakes:
          'Leaving the screw pressed against the rod during heating (which jams or bends the rod) or twisting back and forth (backlash error).',
        beforeStarting:
          'Confirm the pitch (0.5 mm or 1.0 mm) and least count (0.01 mm), and verify smooth thread movement.',
      },
      {
        id: 'le-contact-circuit',
        partKey: 'contactCircuit',
        banglaName: 'Electrical Contact Lamp / Buzzer',
        englishName: 'Electrical Contact Lamp / Buzzer',
        whatItDoes:
          'Low-voltage indicator circuit wired across the metal rod and screw tip that lights up at the exact instant of gentle metallic touch.',
        howToUse:
          'Stop advancing the micrometer or spherometer screw the moment the green contact lamp illuminates so zero mechanical force compresses the rod.',
        commonMistakes:
          'Continuing to tighten the screw after the lamp lights, which compresses the frame and gives a false smaller ΔL.',
        beforeStarting:
          'Test the indicator lamp by touching the screw gently to the cold rod at room temperature T₁.',
      },
    ],
    steps: [
      {
        stepNumber: 1,
        title: 'Measure initial rod length L₀ at room temperature',
        instruction:
          'Lay the dry metal rod (Copper, Brass, Iron, or Aluminium) along a metre scale at room temperature and measure its initial length L₀ three times to get an accurate mean.',
        highlightPartKey: 'metalRod',
      },
      {
        stepNumber: 2,
        title: 'Mount the rod inside the steam jacket',
        instruction:
          'Slide the metal rod through the rubber stoppers of the steam jacket so one end rests squarely against the fixed anchor stop and the free end faces the micrometer or spherometer screw.',
        highlightPartKey: 'steamJacket',
      },
      {
        stepNumber: 3,
        title: 'Record initial temperature T₁ and cold reference contact',
        instruction:
          'Insert the 0–110°C thermometer into the jacket port and record steady room temperature T₁. Bring the micrometer or spherometer tip gently into electrical contact with the cold rod to establish the zero reference.',
        highlightPartKey: 'thermometer',
      },
      {
        stepNumber: 4,
        title: 'Back off the screw before heating',
        instruction:
          'Turn the micrometer or spherometer screw outward by at least 2 mm so the metal rod has clear space to expand freely without jamming against the screw tip.',
        highlightPartKey: 'micrometerHead',
      },
      {
        stepNumber: 5,
        title: 'Heat the jacket and wait for a steady temperature T₂',
        instruction:
          'Pass hot water or steam steadily through the jacket. Do not rush—wait until the jacket thermometer stops rising and stays completely steady at T₂ for at least 2–3 minutes. Never touch the hot rod or steam jacket.',
        simulationNote: 'Set your temperature rise ΔT below and confirm the jacket is at Steady Temperature.',
        highlightPartKey: 'steamBoiler',
      },
      {
        stepNumber: 6,
        title: 'Bring the screw into light contact and read expansion ΔL',
        instruction:
          'Turn the micrometer or spherometer screw smoothly in one direction (to avoid backlash) until the contact lamp just lights up. Stop immediately without over-tightening and read expansion ΔL (mm).',
        simulationNote: 'Adjust the micrometer/spherometer screw to exact contact and record the reading.',
        highlightPartKey: 'contactCircuit',
      },
      {
        stepNumber: 7,
        title: 'Repeat for at least three steady temperature rises',
        instruction:
          'Keep the same metal rod and initial length L₀ unchanged, back off the screw, raise the jacket to at least 3–5 steady temperatures (such as ΔT = 15, 30, 45, 60, and 75°C), and measure ΔL at each step.',
        simulationNote: 'Record at least 3 different steady ΔT readings to unlock the graph slope and α.',
        highlightPartKey: 'metalRod',
      },
      {
        stepNumber: 8,
        title: 'Plot ΔL versus ΔT and measure the best-fit slope',
        instruction:
          'Plot temperature rise ΔT (°C) on the horizontal axis and linear expansion ΔL (mm) on the vertical axis. Draw the best-fit straight line and calculate its slope m = d(ΔL)/d(ΔT) in mm/°C.',
        simulationNote: 'Inspect your auto-scaled ΔL vs ΔT graph and best-fit slope below.',
        highlightPartKey: 'micrometerHead',
      },
      {
        stepNumber: 9,
        title: 'Calculate α from slope and check percentage error',
        instruction:
          'Divide the slope m (mm/°C) by the original length L₀ (mm) to obtain α = m / L₀ in °C⁻¹, compare against the standard value for your chosen metal, and compute the percentage error.',
        simulationNote: 'Review your Calculation, Result, and Safety Precautions sections below.',
        highlightPartKey: 'steamJacket',
      },
    ],
  },
  'specific-heat-calorimeter': {
    instruments: [
      {
        id: 'sh-calorimeter',
        partKey: 'calorimeterVessel',
        banglaName: 'Copper Calorimeter & Water Equivalent (W)',
        englishName: 'Copper Calorimeter & Water Equivalent (W)',
        whatItDoes:
          'Thin, polished cylindrical copper vessel holding mass m_w of cool water. Its own heat capacity is expressed as water equivalent W = m_c·s_c / s_w.',
        howToUse:
          'Weigh empty with its stirrer to find W, fill two-thirds with cool distilled water, and re-weigh to find exact water mass m_w.',
        commonMistakes:
          'Forgetting to add the water equivalent W to m_w, or overfilling the vessel so water splashes out when the metal drops in.',
        beforeStarting:
          'Polish the outside of the copper vessel dry so radiative heat loss stays as small as possible.',
      },
      {
        id: 'sh-enclosure',
        partKey: 'woodenEnclosure',
        banglaName: 'Insulated Wooden Jacket & Lid',
        englishName: 'Insulated Wooden Jacket & Lid',
        whatItDoes:
          'Cotton-lined wooden outer box and slotted cover that shield the copper calorimeter from room drafts, conduction, and radiation.',
        howToUse:
          'Place the calorimeter cleanly on the cork pads inside the wooden box and close the lid immediately after dropping the hot solid.',
        commonMistakes:
          'Leaving the calorimeter exposed on a cold bench or leaving the lid open while the mixture warms up.',
        beforeStarting:
          'Check that the cotton wool or felt lining inside the jacket is completely dry.',
      },
      {
        id: 'sh-steam-heater',
        partKey: 'steamHeater',
        banglaName: 'Regnault Steam Heater (θ₂)',
        englishName: 'Regnault Steam Heater (θ₂)',
        whatItDoes:
          'Double-walled vertical heater where steam circulates through the outer jacket to warm the metal pieces inside a dry central tube to steady temperature θ₂.',
        howToUse:
          'Heat the metal pieces until the upper thermometer remains completely steady at θ₂, then slide the bottom trap open over the calorimeter for a quick drop.',
        commonMistakes:
          'Removing the metal before its temperature steadies or allowing steam water droplets to wet the solid.',
        beforeStarting:
          'Confirm the inner specimen tube is dry and the steam boiler has enough water for steady heating.',
      },
      {
        id: 'sh-metal-pieces',
        partKey: 'metalPieces',
        banglaName: 'Dry Metal Pieces (m_m)',
        englishName: 'Dry Metal Pieces (m_m)',
        whatItDoes:
          'Weighed solid pieces of Copper, Brass, Iron, or Aluminium heated to θ₂ and dropped into cool water so heat lost equals heat gained.',
        howToUse:
          'Weigh cleanly on a balance, heat uniformly inside the dry steam chamber, and transfer swiftly into the calorimeter without splashing.',
        commonMistakes:
          'Transferring slowly through room air (losing heat before entering water) or touching hot metal pieces with bare fingers.',
        beforeStarting:
          'Dry the pieces thoroughly with clean cloth before weighing mass m_m.',
      },
      {
        id: 'sh-thermometer',
        partKey: 'calorimeterThermometer',
        banglaName: 'Precision Thermometer (0.1°C)',
        englishName: 'Precision Thermometer (0.1°C)',
        whatItDoes:
          'Reads the initial water temperature θ₁ and the steady final equilibrium temperature θ of the water-metal mixture accurately.',
        howToUse:
          'Suspend the bulb in the middle of the water away from the hot metal pieces and walls, and read the mercury column at eye level.',
        commonMistakes:
          'Letting the bulb rest directly on the hot metal at the bottom or using the thermometer itself to stir the water.',
        beforeStarting:
          'Check the 0.1°C scale markings and verify θ₁ is completely steady before dropping the solid.',
      },
      {
        id: 'sh-stirrer',
        partKey: 'stirrerBalance',
        banglaName: 'Copper Stirrer & Digital Balance',
        englishName: 'Copper Stirrer & Digital Balance',
        whatItDoes:
          'The balance measures masses m_m and m_w cleanly, while the loop stirrer mixes the water gently after the hot solid drops in.',
        howToUse:
          'Move the stirrer up and down gently and steadily after transfer until the thermometer stops rising at equilibrium temperature θ.',
        commonMistakes:
          'Stirring violently (splashing water out) or forgetting to stir (leaving warm water layered near the top).',
        beforeStarting:
          'Weigh the stirrer together with the empty calorimeter so its heat capacity is included in W.',
      },
    ],
    steps: [
      {
        stepNumber: 1,
        title: 'Weigh the dry calorimeter and find water equivalent W',
        instruction:
          'Weigh the clean, dry copper calorimeter along with its copper stirrer on a balance to get m_c and compute its water equivalent W = m_c · s_c / s_w.',
        highlightPartKey: 'calorimeterVessel',
      },
      {
        stepNumber: 2,
        title: 'Add cool distilled water and weigh water mass m_w',
        instruction:
          'Pour cool distilled water until the calorimeter is roughly two-thirds full, weigh again to find water mass m_w, and seat the vessel inside its wooden insulating jacket.',
        highlightPartKey: 'woodenEnclosure',
      },
      {
        stepNumber: 3,
        title: 'Weigh the dry metal pieces (m_m) and load the steam heater',
        instruction:
          'Weigh a known mass m_m of dry Copper, Brass, Iron, or Aluminium pieces and place them inside the dry central tube of the steam heater.',
        simulationNote: 'Choose the metal material, rod/piece mass m_m, and water mass m_w below.',
        highlightPartKey: 'metalPieces',
      },
      {
        stepNumber: 4,
        title: 'Heat the solid to a steady hot temperature θ₂',
        instruction:
          'Pass steam steadily through the heater jacket and wait until the heater thermometer holds a steady temperature θ₂ (up to 100°C) for 3–5 minutes.',
        highlightPartKey: 'steamHeater',
      },
      {
        stepNumber: 5,
        title: 'Record steady initial water temperature θ₁',
        instruction:
          'Stir the cool calorimeter water gently, let the 0.1°C thermometer settle, and read the initial temperature θ₁ at eye level.',
        highlightPartKey: 'calorimeterThermometer',
      },
      {
        stepNumber: 6,
        title: 'Transfer the hot metal quickly into the calorimeter',
        instruction:
          'Slide the calorimeter cleanly beneath the heater chute and drop the hot metal pieces swiftly into the water without splashing, then close the lid immediately.',
        simulationNote: 'Click Drop Hot Metal & Stir below to transfer the heated pieces into the water.',
        highlightPartKey: 'metalPieces',
      },
      {
        stepNumber: 7,
        title: 'Stir gently and read final equilibrium temperature θ',
        instruction:
          'Move the copper stirrer up and down gently and continuously while watching the thermometer. Record the highest steady temperature θ once the column stops rising.',
        simulationNote: 'Confirm the mixture is gently stirred and add the reading to the table.',
        highlightPartKey: 'stirrerBalance',
      },
      {
        stepNumber: 8,
        title: 'Repeat with at least three different metal masses m_m',
        instruction:
          'Using fresh cool water at θ₁ for the same metal, repeat the transfer and mixing procedure for at least 3–5 different masses m_m (such as 40 g, 80 g, 120 g, and 160 g).',
        simulationNote: 'Record at least 3 different metal masses m_m to unlock the mean specific heat s.',
        highlightPartKey: 'calorimeterVessel',
      },
      {
        stepNumber: 9,
        title: 'Plot θ versus m_m and calculate specific heat s',
        instruction:
          'Plot final equilibrium temperature θ (°C) against metal mass m_m (g), compute s = (m_w + W)·s_w·(θ − θ₁) / [m_m·(θ₂ − θ)] for each trial, average s, and find percentage error.',
        simulationNote: 'Inspect your θ vs m_m graph, step-by-step calculation, and final result below.',
        highlightPartKey: 'calorimeterThermometer',
      },
    ],
  },
};

export function getLearningGuide(experimentId: string): ExperimentLearningGuide | undefined {
  return EXPERIMENT_LEARNING_GUIDES[experimentId];
}
