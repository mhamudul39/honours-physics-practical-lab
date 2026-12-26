import type { ExperimentLearningGuide } from '../guideShared';

const guide: ExperimentLearningGuide = {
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
};

export default guide;
