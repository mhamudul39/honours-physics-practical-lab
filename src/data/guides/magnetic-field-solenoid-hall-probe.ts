import type { ExperimentLearningGuide } from '../guideShared';

const guide: ExperimentLearningGuide = {
  instruments: [
    {
      id: 'solenoid-coil',
      partKey: 'solenoid',
      banglaName: 'Air-Core Finite Solenoid',
      englishName: 'Air-Core Solenoid Coil (N turns, Length L, Radius R)',
      whatItDoes:
        'Generates a controllable axial magnetic field along its central bore when carrying steady DC current I, with turn density n = N/L.',
      howToUse:
        'Verify the coil turns N, length L, and radius R, and keep all magnetic objects clear of the bore during measurements.',
      commonMistakes:
        'Using length L in centimetres instead of metres when computing turn density n = N/L.',
      beforeStarting:
        'Confirm the solenoid is mounted coaxially with the graduated Hall probe track so x = 0 aligns with the geometric midpoint.',
    },
    {
      id: 'hall-probe',
      partKey: 'probe',
      banglaName: 'Axial Hall Probe & Sliding Scale',
      englishName: 'Axial Hall Effect Probe on Linear Rail',
      whatItDoes:
        'Uses a tiny semiconductor Hall element perpendicular to the axis to measure local magnetic flux density B(x) at any position x from the centre.',
      howToUse:
        'Slide the probe carriage smoothly along the axial rail from negative x through x = 0 to positive x without bending the stem.',
      commonMistakes:
        'Tilting the probe tip off-axis or forgetting to return the probe to x = 0.0 cm before running the B vs I sweep.',
      beforeStarting:
        'Align the probe tip reference mark with x = 0.0 cm at the solenoid midpoint.',
    },
    {
      id: 'gaussmeter',
      partKey: 'gaussmeter',
      banglaName: 'Digital Gaussmeter / Teslameter',
      englishName: 'Digital Gaussmeter / Teslameter (mT & G)',
      whatItDoes:
        'Excites the Hall sensor with a constant bias current, amplifies the Hall voltage, and displays the axial magnetic field directly in mT (and Gauss).',
      howToUse:
        'Check zero with power OFF, then wait for a steady reading after each position or current change before recording B.',
      commonMistakes:
        'Confusing Gauss (G) with milliTesla (mT); remember 1 mT = 10 G.',
      beforeStarting:
        'Verify that the Gaussmeter displays 0.000 mT when the solenoid DC power supply is OFF.',
    },
    {
      id: 'dc-supply',
      partKey: 'supply',
      banglaName: 'Regulated DC Power Supply & Ammeter',
      englishName: 'Regulated DC Power Supply with Digital Ammeter',
      whatItDoes:
        'Provides a smooth, steady direct current I (0.25–5.00 A) through the solenoid windings.',
      howToUse:
        'Switch the DC supply ON, keep I constant during the axial B vs x scan, and step I systematically for the centre B vs I sweep.',
      commonMistakes:
        'Changing current mid-way through an axial B vs x profile scan, which distorts the bell-shaped curve.',
      beforeStarting:
        'Ensure the power switch starts OFF before inspecting connections or coil geometry.',
    },
  ],
  steps: [
    {
      stepNumber: 1,
      title: 'Verify Solenoid Geometry & Zero Gaussmeter',
      instruction:
        'Record the solenoid turns N, length L (cm), and radius R (cm). With the DC power supply OFF, verify that the Gaussmeter reads 0.000 mT.',
      highlightPartKey: 'solenoid',
    },
    {
      stepNumber: 2,
      title: 'Energize the Solenoid DC Power Supply',
      instruction:
        'Switch the DC power supply ON and set a steady test current I (for example, 2.00 A) for the axial magnetic field profile.',
      highlightPartKey: 'supply',
    },
    {
      stepNumber: 3,
      title: 'Map the Axial Profile (B vs x)',
      instruction:
        'Slide the Hall probe along the axis from outside one end (x < −L/2), across the left end (−L/2), through the centre (x = 0), to the far end (+L/2 and beyond), recording B (mT) at each position.',
      highlightPartKey: 'probe',
    },
    {
      stepNumber: 4,
      title: 'Perform the Centre Current Sweep (B vs I)',
      instruction:
        'Return the Hall probe accurately to the solenoid centre (x = 0.0 cm). Vary the DC current I across multiple values (e.g., 1.0 A to 4.0 A) and record the centre field B for each current.',
      highlightPartKey: 'gaussmeter',
    },
    {
      stepNumber: 5,
      title: 'Compare Measured Centre Field with Theory',
      instruction:
        'Analyze the B vs x plateau and end-effect drop-off, check the linear slope of B vs I, and compare your measured centre field against B_centre = μ₀ n I and the exact finite-solenoid formula B(0).',
      highlightPartKey: 'gaussmeter',
    },
  ],
};

export default guide;
