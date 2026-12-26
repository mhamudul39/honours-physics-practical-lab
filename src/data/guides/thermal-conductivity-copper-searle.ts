import type { ExperimentLearningGuide } from '../guideShared';

const guide: ExperimentLearningGuide = {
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
};

export default guide;
