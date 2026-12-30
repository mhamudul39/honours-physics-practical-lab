import type { LabReportContent, VivaItem } from '../sharedTexts';

export const SEARLE_COPPER_TEXTS = {
  title: "Thermal Conductivity of Copper by Searle's Method",
  subtitle: 'Steam Chamber, Lagged Copper Bar, Cooling Water Coil & Thermometers',
  objective:
    'Determine the coefficient of thermal conductivity (K) of a good conductor (copper bar) at steady state by measuring axial temperature drop (T₁ − T₂) along a thermally lagged bar and heat carried away by cooling water.',
  apparatusHeading: "Apparatus Setup (Searle's Lagged Copper Bar, Steam Chamber & Cooling Coil)",
  addReadingButton: 'Add Reading',
  tableHeading: "Observation Table (Searle's Copper Thermal Conductivity Readings)",
  vivaHeading: "Viva Questions & Answers (Thermal Conductivity by Searle's Method)",
  printReportButton: 'Download PDF Report',
};

export const SEARLE_COPPER_VIVA: VivaItem[] = [
  {
    id: 1,
    question: "State the working formula for thermal conductivity K in Searle's method and define each symbol.",
    answer:
      'At thermal steady state, heat conducted along the copper bar equals heat absorbed by the cooling water: K·A·(T₁ − T₂)/L = (m/t)·s·(θ₂ − θ₁). Solving for K gives K = [m·s·(θ₂ − θ₁)·L] / [A·(T₁ − T₂)·t], where m is water mass collected in time t, s = 4186 J/(kg·K) is specific heat of water, θ₁ and θ₂ are inlet and outlet water temperatures, T₁ and T₂ are bar temperatures at distance L apart, and A = πd²/4 is bar cross-sectional area.',
  },
  {
    id: 2,
    question: 'Why must steam heating continue until thermal steady state is reached before collecting water?',
    answer:
      'Before steady state, part of the heat entering from the steam chest goes into raising the internal temperature of the copper bar itself rather than reaching the cooling coil. Only when T₁, T₂, θ₁, and θ₂ become strictly constant does the heat flowing past every cross-section equal the heat carried away by the water.',
  },
  {
    id: 3,
    question: 'Why is the copper bar surrounded by thick felt or wool lagging inside a wooden box?',
    answer:
      'Searle’s formula assumes one-dimensional axial heat conduction with zero radial heat loss from the sides of the bar. Thick insulating lagging (felt, glass wool, or cotton inside a wooden enclosure) minimizes radiation and convection losses from the cylindrical surface.',
  },
  {
    id: 4,
    question: "Why is Searle's method suitable for copper but not for poor conductors like glass or ebonite?",
    answer:
      'Copper has a very high thermal conductivity (K ≈ 400 W/(m·K)), so a thick bar conducts a large, easily measurable heat flux (~80–150 W) that raises flowing cooling water by several degrees while maintaining a clear drop T₁ − T₂. A poor conductor conducts too little heat along a bar, so radial side losses would exceed the axial heat flow; poor conductors require Lee’s disc method instead.',
  },
  {
    id: 5,
    question: 'Why are a few drops of mercury or glycerin placed inside the thermometer wells T₁ and T₂?',
    answer:
      'Air is a poor thermal conductor. Putting a few drops of mercury or glycerin into the drilled cavities ensures intimate thermal contact between the copper bar and each thermometer bulb so T₁ and T₂ read accurately without air-gap lag.',
  },
  {
    id: 6,
    question: 'How does increasing the cooling water flow rate affect the water temperature rise (θ₂ − θ₁)?',
    answer:
      'Since the heat rate Q̇ carried by the bar changes only slightly, Q̇ = (m/t)·s·(θ₂ − θ₁) means that increasing the water flow rate (m/t) inversely reduces the temperature rise (θ₂ − θ₁). A plot of Δθ = θ₂ − θ₁ against flow rate m/t therefore forms a smooth inverse hyperbola.',
  },
  {
    id: 7,
    question: 'Why is cooling water supplied from a constant-head tank rather than directly from a lab tap?',
    answer:
      'Mains tap pressure fluctuates, causing the flow rate m/t and outlet temperature θ₂ to drift continuously. A constant-head water supply maintains a strictly steady flow rate so thermal steady state can be achieved cleanly.',
  },
  {
    id: 8,
    question: 'How does choosing a thicker copper bar (larger diameter d) affect heat flow and K?',
    answer:
      'Because cross-sectional area A = πd²/4 grows with d², a thicker copper bar conducts significantly more heat Q̇ per second, increasing the water temperature rise for a given flow rate. However, thermal conductivity K is an intrinsic material property of copper and stays near 400 W/(m·K).',
  },
];

export const SEARLE_COPPER_REPORT: LabReportContent = {
  objective:
    "To determine the coefficient of thermal conductivity (K) of a copper bar at thermal steady state using Searle's apparatus with steam heating, insulating lagging, and a water cooling coil.",
  theory: [
    'By Fourier’s law of heat conduction, when one end of a thermally lagged uniform cylindrical copper bar (cross-sectional area A = πd²/4) is heated continuously by steam at 100°C and the other end is cooled by a steady stream of water, a constant axial temperature gradient (T₁ − T₂)/L develops once steady state is reached.',
    'Because thick insulating lagging minimizes radial heat loss, the rate of heat conducted through the bar equals the rate of heat absorbed by the cooling water: Q̇ = K·A·(T₁ − T₂)/L = (m/t)·s·(θ₂ − θ₁). Solving for K yields K = [m·s·(θ₂ − θ₁)·L] / [A·(T₁ − T₂)·t]. Standard thermal conductivity of pure copper is K₀ ≈ 400 W/(m·K).',
  ],
  formula: 'K = [m · s · (θ₂ − θ₁) · L] / [A · (T₁ − T₂) · t]  |  A = πd² / 4',
  apparatus: [
    "Searle's apparatus: uniform cylindrical copper bar with two drilled thermometer wells distance L = 10 cm apart",
    'Steam generator (boiler) and attached copper steam chamber at the hot end of the bar',
    'Thick felt/wool thermal lagging and wooden insulating enclosure surrounding the copper bar',
    'Spiral copper cooling coil soldered to the cold end with constant-head cold water supply',
    'Four matched precision thermometers (0.1°C least count) for T₁, T₂ (bar) and θ₁, θ₂ (water)',
    'Measuring beaker, digital/chemical balance (for water mass m), stopwatch (for time t), and slide calipers (for diameter d)',
  ],
  procedure: [
    'Measure the diameter d of the copper bar at several places with slide calipers to calculate cross-sectional area A = πd²/4, and verify the separation L between thermometer wells T₁ and T₂.',
    'Pack thick felt or wool lagging snugly around the copper bar inside the wooden box so radial heat loss is minimized, and place a drop of glycerin or mercury into wells T₁ and T₂ before inserting the bar thermometers.',
    'Connect the constant-head cold water supply to the cooling coil and adjust the pinch cock to set a steady water flow rate (e.g., 1.5–2.5 g/s).',
    'Pass steady steam from the boiler through the steam chamber at the hot end of the copper bar and monitor all four thermometers (T₁, T₂, θ₁, θ₂) every few minutes.',
    'Wait patiently until thermal steady state is reached — confirmed when T₁, T₂, θ₁, and θ₂ remain completely constant for at least 5 minutes.',
    'Record the steady temperatures T₁, T₂, θ₁, and θ₂. Place a pre-weighed dry beaker under the water outlet while starting the stopwatch, collect cooling water for a known time t (such as 60 s), stop the watch, and weigh the collected water mass m.',
    'Change the cooling water flow rate, allow the apparatus to settle at the new steady state, and repeat for at least three to four distinct flow rates.',
    'Plot water temperature rise (θ₂ − θ₁) against water flow rate (m/t), compute K for each trial using K = [m·s·(θ₂ − θ₁)·L] / [A·(T₁ − T₂)·t], find mean K, and determine the percentage error against standard copper K₀ ≈ 400 W/(m·K).',
  ],
  discussion: [
    'The smooth inverse curve of water temperature rise (θ₂ − θ₁) versus flow rate (m/t) confirms that heat flow Q̇ = (m/t)·s·(θ₂ − θ₁) remains nearly constant along the bar while faster flow reduces the temperature rise of the cooling stream.',
    'Waiting until all four thermometers become completely steady is essential; early readings underestimate the heat reaching the cold end and give an erroneously low value of K.',
    'Small thermometer reading uncertainties (±0.08°C), balance scatter (±0.2 g), and tiny residual radial heat losses through the lagging explain small percentage deviations from pure copper’s textbook conductivity of ~400 W/(m·K).',
  ],
  precautions: [
    'HEAT LOSS & LAGGING: Pack thick felt or wool insulating lagging tightly around the copper bar inside its wooden box to minimize radial heat loss by radiation and convection.',
    'Wait patiently for true thermal steady state (constant T₁, T₂, θ₁, and θ₂) before collecting cooling water; never record readings while temperatures are still rising.',
    'Maintain a strictly steady cooling water flow rate using a constant-head tank so outlet temperature θ₂ does not fluctuate during collection.',
    'Add a small drop of mercury or glycerin inside the drilled copper bar wells to guarantee good thermal contact with thermometers T₁ and T₂.',
    'Choose a moderate water flow rate so the temperature rise (θ₂ − θ₁) is large enough (at least ~5–20°C) to keep percentage thermometer error small.',
    'Use matched high-resolution thermometers (0.1°C divisions), read all scales at eye level, and collect water for at least 30–60 s for accurate mass and timing.',
  ],
};
