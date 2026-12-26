import type { ExperimentLearningGuide } from '../guideShared';

const guide: ExperimentLearningGuide = {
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
};

export default guide;
