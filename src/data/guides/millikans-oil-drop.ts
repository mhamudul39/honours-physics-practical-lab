import type { ExperimentLearningGuide } from '../guideShared';

const guide: ExperimentLearningGuide = {
  instruments: [
    {
      id: 'mod-atomizer',
      partKey: 'atomizer',
      banglaName: 'Oil Atomizer & Spray Nozzle',
      englishName: 'Oil Atomizer & Spray Nozzle',
      whatItDoes:
        'Sprays non-volatile mineral or clock oil into a fine mist of microscopic spherical droplets (about 0.6–1.2 μm radius) into the upper chamber, charging many droplets by friction as they pass the nozzle.',
      howToUse:
        'Squeeze the rubber bulb gently once or twice so a sparse, clear mist drifts through the tiny pinhole into the gap between the parallel plates.',
      commonMistakes:
        'Spraying too much oil at once, which floods the field of view with a dense fog and clogs the pinhole.',
      beforeStarting:
        'Confirm the atomizer contains clean, low-vapour-pressure mineral oil and the nozzle is unobstructed.',
    },
    {
      id: 'mod-plates',
      partKey: 'parallelPlates',
      banglaName: 'Parallel Brass Condenser Plates (d = 5.0 mm)',
      englishName: 'Parallel Brass Condenser Plates (d = 5.0 mm)',
      whatItDoes:
        'Two optically flat horizontal brass plates separated by an insulating ebonite spacer of exact thickness d = 5.0 mm, creating a uniform vertical electric field E = V / d.',
      howToUse:
        'Level the chamber carefully with a spirit level so the electric field acts strictly vertically opposite to gravity.',
      commonMistakes:
        'Leaving the plates tilted, which makes droplets drift sideways out of focus during timing.',
      beforeStarting:
        'Check that the plate surfaces are clean and dry and confirm the exact plate separation d = 5.0 mm.',
    },
    {
      id: 'mod-hv-supply',
      partKey: 'hvSupply',
      banglaName: 'Variable High-Voltage DC Supply & Reversing Switch',
      englishName: 'Variable High-Voltage DC Supply & Reversing Switch',
      whatItDoes:
        'Provides a smooth, regulated DC potential difference V (0–650 V) across the parallel plates with a field ON/OFF switch so drops can be timed in free fall and then balanced motionless.',
      howToUse:
        'Keep the field switch OFF while timing terminal fall under gravity, then turn the field ON and vary voltage V smoothly until the chosen drop hangs stationary.',
      commonMistakes:
        'Touching the high-voltage plate terminals while energized or leaving the voltage slightly too high so the drop slowly creeps upward.',
      beforeStarting:
        'Start with the voltage knob at zero and verify the digital voltmeter reads 0.0 V with the field OFF.',
    },
    {
      id: 'mod-microscope',
      partKey: 'microscope',
      banglaName: 'Viewing Microscope with Calibrated Eyepiece Reticule & Stopwatch',
      englishName: 'Viewing Microscope with Calibrated Eyepiece Reticule & Stopwatch',
      whatItDoes:
        'Magnifies the bright star-like oil droplets against a dark backdrop and projects calibrated horizontal crosshairs (span s = 0.50 mm) used with a 0.01 s stopwatch to measure fall time t_f.',
      howToUse:
        'Focus sharply on a single crisp droplet near the centre of the gap, start the stopwatch as it crosses the upper reticle line, and stop it precisely at the lower line.',
      commonMistakes:
        'Timing a blurry out-of-focus droplet or measuring a very rapid heavy drop where reaction time causes large percentage error.',
      beforeStarting:
        'Focus the eyepiece on the calibration pin so the 0.50 mm reticle lines are razor sharp.',
    },
    {
      id: 'mod-light',
      partKey: 'lightSource',
      banglaName: 'Side Illuminator & Heat-Absorbing Filter',
      englishName: 'Side Illuminator & Heat-Absorbing Filter',
      whatItDoes:
        'Shines a cool, focused side beam through a glass window so microscopic oil droplets scatter light like tiny glowing stars without creating convection air currents.',
      howToUse:
        'Align the light beam through the centre of the plate gap and keep the heat-absorbing water/infrared filter in place at all times.',
      commonMistakes:
        'Removing the heat filter, which warms the trapped air and causes swirling convection currents that ruin Stokes-law fall measurements.',
      beforeStarting:
        'Verify the lamp beam illuminates the centre of the gap evenly while the chamber stays at steady room temperature.',
    },
    {
      id: 'mod-ionizer',
      partKey: 'ionizer',
      banglaName: 'Weak Ionizing Source & Draft Shield',
      englishName: 'Weak Ionizing Source & Draft Shield',
      whatItDoes:
        'Encloses the plates against room air drafts and optionally ionizes air molecules gently so oil drops can capture or lose discrete elementary charges (n·e).',
      howToUse:
        'Keep the chamber shield closed tightly throughout every measurement so room drafts never disturb the micro-droplets.',
      commonMistakes:
        'Leaving the chamber window unsealed or bumping the bench during fall-time measurements.',
      beforeStarting:
        'Ensure the draft cover sits flush and the optical viewing window is clean.',
    },
  ],
  steps: [
    {
      stepNumber: 1,
      title: 'Level the parallel plates and verify chamber constants',
      instruction:
        'Place the Millikan chamber on a vibration-free bench, level the horizontal parallel plates with a spirit level, and confirm plate separation d = 5.0 mm, reticule fall distance s = 0.50 mm, oil density ρ_oil = 886 kg/m³, and air viscosity η = 1.81 × 10⁻⁵ Pa·s.',
      highlightPartKey: 'parallelPlates',
    },
    {
      stepNumber: 2,
      title: 'Focus the microscope and turn on the cool side illuminator',
      instruction:
        'Switch on the side lamp through the heat-absorbing filter and focus the viewing microscope cleanly on the centre of the gap so the 0.50 mm eyepiece reticule lines appear sharp.',
      highlightPartKey: 'lightSource',
    },
    {
      stepNumber: 3,
      title: 'Spray a fine mist of oil droplets with the atomizer',
      instruction:
        'With the electric field switched OFF, gently squeeze the atomizer bulb once or twice so microscopic oil droplets drift through the top pinhole into the viewing region.',
      highlightPartKey: 'atomizer',
    },
    {
      stepNumber: 4,
      title: 'Select a clear drop and measure terminal fall time t_f (Field OFF)',
      instruction:
        'Pick a single sharp, slowly falling droplet near the centre of the field of view. Keeping the electric field OFF, time its steady fall across the s = 0.50 mm reticule span using the stopwatch to record t_f and terminal velocity v_f = s / t_f.',
      highlightPartKey: 'microscope',
    },
    {
      stepNumber: 5,
      title: 'Compute drop radius r and effective mass m from Stokes’ law',
      instruction:
        'Apply Stokes’ law r = √[9 η v_f / (2 (ρ_oil − ρ_air) g)] to determine the drop radius r, and calculate its buoyancy-corrected mass m = (4/3) π r³ (ρ_oil − ρ_air).',
      highlightPartKey: 'parallelPlates',
    },
    {
      stepNumber: 6,
      title: 'Switch Electric Field ON and adjust plate voltage V to balance the drop',
      instruction:
        'Turn the electric field ON and carefully vary the high-voltage DC supply V until the upward electric force qV/d exactly cancels downward weight mg, holding the oil drop completely stationary (v = 0) on a crosshair.',
      highlightPartKey: 'hvSupply',
    },
    {
      stepNumber: 7,
      title: 'Calculate drop charge q = m g d / V and repeat for at least 5 distinct drops',
      instruction:
        'Record the balancing voltage V and compute the charge q = m g d / V for the balanced drop. Switch the field OFF, select a fresh oil drop, and repeat steps 4–6 for at least five distinct drops.',
      highlightPartKey: 'ionizer',
    },
    {
      stepNumber: 8,
      title: 'Plot charge q vs drop number, identify quantization steps, and find e',
      instruction:
        'Plot measured charge q (×10⁻¹⁹ C) against drop number to observe discrete horizontal quantization steps. Find the elementary charge e from the smallest step Δq_min between adjacent charge levels and compare with the standard accepted value of e.',
      highlightPartKey: 'microscope',
    },
  ],
};

export default guide;
