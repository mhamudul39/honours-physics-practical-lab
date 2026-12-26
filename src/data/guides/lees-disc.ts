import type { ExperimentLearningGuide } from '../guideShared';

const guide: ExperimentLearningGuide = {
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
};

export default guide;
