export interface VivaItem {
  id: number;
  question: string;
  answer: string;
}

export interface LabReportContent {
  objective?: string;
  theory: string[];
  formula: string;
  apparatus: string[];
  procedure: string[];
  discussion: string[];
  precautions: string[];
}

export const STANDING_TEXTS = {
  apparatusHeading: 'Apparatus Setup',
  tableHeading: 'Data Table',
  calculationHeading: 'Calculation',
  calculationEmpty: 'Add readings to see step-by-step calculations here.',
  resultHeading: 'Result',
  precautionsHeading: 'Precautions',
  vivaHeading: 'Viva Questions',
  printReportButton: 'Download PDF',
  reportSections: {
    objective: '1. Objective',
    theory: '2. Theory',
    apparatus: '3. Apparatus',
    procedure: '4. Procedure',
    dataTable: '5. Data Table',
    graph: '6. Graph',
    calculation: '7. Calculation',
    result: '8. Result',
    discussion: '9. Discussion',
    precautions: '10. Precautions',
  },
} as const;

export const HOME_TEXTS = {
  title: 'Honours Physics Practical Lab',
  startButton: 'Start',
  comingSoon: 'Coming Soon',
  searchPlaceholder: 'Search experiments...',
} as const;

export const SHARE_TEXTS = {
  home: 'Home',
  copyLink: 'Copy Link',
  linkCopied: 'Link Copied',
} as const;

export const KATERS_TEXTS = {
  title: "Kater's Pendulum",
  subtitle: 'Determine the acceleration due to gravity g using a reversible pendulum',
  apparatusHeading: 'Apparatus Setup',
  addReadingButton: 'Add Reading',
  tableHeading: 'Data Table',
  printReportButton: 'Download PDF',
  vivaHeading: 'Viva Questions',
  labels: {
    knifeEdge: 'Knife Edge',
    movableMass: 'Adjustable Mass',
    rod: 'Pendulum Bar',
    stopwatch: 'Stopwatch',
  },
} as const;

export const SONOMETER_TEXTS = {
  title: 'Sonometer',
  subtitle: 'Verify the laws of transverse vibration of a stretched wire',
  apparatusHeading: 'Apparatus Setup',
  addReadingButton: 'Add Reading',
  tableHeading: 'Data Table',
  printReportButton: 'Download PDF',
  vivaHeading: 'Viva Questions',
  labels: {
    soundBox: 'Sound Box',
    wire: 'Wire',
    bridge: 'Bridge',
    pulley: 'Pulley',
    weight: 'Weight',
    tuningFork: 'Tuning Fork',
    paperRider: 'Paper Rider',
  },
} as const;

export const SEARLES_TEXTS = {
  title: "Elastic Constants by Searle's Apparatus",
  subtitle: "Determine Young's modulus (Y), rigidity modulus (η), and Poisson's ratio (σ)",
  apparatusHeading: 'Apparatus Setup',
  addReadingButton: 'Add Reading',
  tableHeading: 'Data Table',
  printReportButton: 'Download PDF',
  vivaHeading: 'Viva Questions',
  labels: {
    testWire: 'Test Wire',
    referenceWire: 'Reference Wire',
    screwGauge: 'Screw Gauge',
    weight: 'Weight',
    frame: 'Frame',
  },
} as const;

export const LEES_TEXTS = {
  title: "Thermal Conductivity of Bad Conductor by Lee's Method",
  subtitle: "Determine the thermal conductivity K of a poor conductor using Lee's disc",
  apparatusHeading: 'Apparatus Setup',
  addReadingButton: 'Add Reading',
  tableHeading: 'Data Table',
  printReportButton: 'Download PDF',
  vivaHeading: 'Viva Questions',
  labels: {
    steamChamber: 'Steam Chamber',
    disc: 'Brass Disc',
    thermometer: 'Thermometer',
    stopwatch: 'Stopwatch',
    coolingCurve: 'Cooling Curve',
    startButton: 'Start',
  },
} as const;

export const FLYWHEEL_TEXTS = {
  title: 'Flywheel',
  subtitle: 'Determine the moment of inertia I of a flywheel about its axis',
  apparatusHeading: 'Apparatus Setup',
  addReadingButton: 'Add Reading',
  tableHeading: 'Data Table',
  printReportButton: 'Download PDF',
  vivaHeading: 'Viva Questions',
  labels: {
    wheel: 'Flywheel',
    axle: 'Axle',
    thread: 'Thread',
    weight: 'Weight',
    stopwatch: 'Stopwatch',
    chalkMark: 'Chalk Mark',
    revolutions: 'Revolutions',
    time: 'Time',
    startButton: 'Start',
    stopButton: 'Stop',
  },
} as const;

// === VIVA QUESTIONS (8 per experiment, clear honours practical English) ===

export const KATERS_VIVA: VivaItem[] = [
  {
    id: 1,
    question: "What type of pendulum is Kater's Pendulum?",
    answer:
      "Kater's pendulum is a reversible compound (physical) pendulum fitted with two fixed knife edges.",
  },
  {
    id: 2,
    question: "What physical quantity is measured with Kater's Pendulum?",
    answer:
      'It measures the local acceleration due to gravity (g) with high precision.',
  },
  {
    id: 3,
    question: 'What is the equivalent simple pendulum length L?',
    answer:
      'When the periods about both knife edges are equal (T1 = T2) with unequal distances from the center of gravity, the distance L between the two knife edges equals the equivalent simple pendulum length.',
  },
  {
    id: 4,
    question: 'Why must T1 and T2 be made equal in this experiment?',
    answer:
      'When T1 = T2, we do not need to locate the exact center of gravity and can directly apply g = 4π²L / T².',
  },
  {
    id: 5,
    question: 'Why is the angular amplitude kept small?',
    answer:
      'For small angles (< 5°), sin θ ≈ θ, so the oscillation closely obeys simple harmonic motion (SHM).',
  },
  {
    id: 6,
    question: 'Why do we time 20 or 50 oscillations instead of a single oscillation?',
    answer:
      'Timing many oscillations reduces human stopwatch reaction-time error proportionally on the single period T.',
  },
  {
    id: 7,
    question: 'What is the purpose of the adjustable sliding mass?',
    answer:
      'Moving the adjustable mass changes the center of mass and moments of inertia so we can tune T1 and T2 to be equal.',
  },
  {
    id: 8,
    question: 'If the knife edges are L = 100 cm apart, what should the matched period T be?',
    answer:
      'From T = 2π√(L/g) with L = 1.00 m and g = 9.81 m/s², the period is approximately T ≈ 2.01 s.',
  },
];

export const KATERS_REPORT: LabReportContent = {
  objective:
    "To determine the acceleration due to gravity g using Kater's reversible pendulum.",
  theory: [
    "Kater's Pendulum is a reversible compound pendulum consisting of a rigid metal bar fitted with two sharp knife edges facing each other and adjustable masses. Because it behaves as a reversible pendulum, when the time period T1 about knife edge 1 equals the time period T2 about knife edge 2 (with unequal distances from the center of mass), the separation L between the two knife edges equals the length of the equivalent simple pendulum.",
    'Using the equivalence relation T1 = T2 = T, the acceleration due to gravity g is determined without having to locate the exact center of gravity of the bar.',
  ],
  formula: 'T₁ = T₂ = T   ⇒   g = 4π²L / T²',
  apparatus: [
    "Kater's reversible compound pendulum bar with two knife edges (L = 100 cm)",
    'Fixed heavy mass and adjustable sliding mass',
    'Rigid wall support / bracket',
    'Digital stopwatch',
    'Meter scale',
  ],
  procedure: [
    'Suspend the pendulum rigidly from Knife Edge 1 and note the initial position of the adjustable mass.',
    'Oscillate the pendulum through a small angle and measure the time period T1 using the stopwatch.',
    'Flip the pendulum onto Knife Edge 2 and measure the corresponding time period T2.',
    'Shift the adjustable mass step by step and repeat measurements of T1 and T2.',
    'Plot T1 and T2 against the adjustable mass position to locate the intersection point where T1 = T2.',
    'Compute g = 4π²L / T² for each recorded reading near balance and find the mean value and percentage error.',
  ],
  discussion: [
    'Keep the angular amplitude below 5° so the motion closely approximates simple harmonic motion.',
    'Timing multiple oscillations significantly reduces human reaction-time error (±0.01–0.02 s).',
    'Knife edges must be sharp, horizontal, and clean to minimize frictional damping and slip.',
    'Both T1 and T2 curves intersect cleanly at the true equivalent period T ≈ 2.01 s for L = 100 cm.',
  ],
  precautions: [
    'Keep the oscillation amplitude small (below 5°) so the motion remains simple harmonic.',
    'Ensure both knife edges are sharp, clean, and seated horizontally on the support.',
    'Switch off ceiling fans and avoid air drafts during timing.',
    'Time at least 20 to 50 complete oscillations to minimize stopwatch reaction error.',
    'Measure the separation L between the two knife edges carefully with a meter scale.',
    'Tighten the adjustable mass firmly after each move so it does not slip while swinging.',
  ],
};

export const SONOMETER_VIVA: VivaItem[] = [
  {
    id: 1,
    question: 'What laws are verified using a sonometer?',
    answer:
      'A sonometer verifies the laws of transverse vibration of a stretched string (length, tension, diameter, and density laws).',
  },
  {
    id: 2,
    question: 'Why does a sonometer have a hollow wooden sound box?',
    answer:
      'Air inside the hollow box resonates with the vibrating wire, making the sound louder and easier to detect.',
  },
  {
    id: 3,
    question: 'What is the formula for the fundamental frequency of a stretched wire?',
    answer:
      'n = (1 / 2ℓ)√(T / μ), where ℓ is vibrating length, T is tension, and μ is mass per unit length.',
  },
  {
    id: 4,
    question: 'When does the paper rider fall off the wire?',
    answer:
      'It jumps off at resonance, when the natural frequency of the wire equals the frequency of the tuning fork.',
  },
  {
    id: 5,
    question: 'What is the role of the two wooden bridges?',
    answer:
      'Sliding the bridges changes the vibrating length ℓ of the wire between them.',
  },
  {
    id: 6,
    question: 'How are frequency n and length ℓ related when tension T is constant?',
    answer:
      'Frequency is inversely proportional to length: n ∝ 1/ℓ, so n × ℓ = constant.',
  },
  {
    id: 7,
    question: 'How does the resonance length change if a higher-frequency tuning fork is used?',
    answer:
      'At constant tension, increasing the fork frequency n decreases the resonance length ℓ.',
  },
  {
    id: 8,
    question: 'What shape is the graph of n against 1/ℓ?',
    answer:
      'At constant tension T and wire properties, n vs 1/ℓ is a straight line passing through the origin.',
  },
];

export const SONOMETER_REPORT: LabReportContent = {
  objective:
    'To verify the laws of transverse vibration of a stretched string and determine tuning fork frequency using a sonometer.',
  theory: [
    'A sonometer consists of a hollow wooden sound box over which a uniform metallic wire is stretched across two movable bridges using a pulley and hanging weights. When excited by a vibrating tuning fork, standing transverse waves form along the wire segment of length ℓ between the bridges.',
    'At resonance, the natural fundamental frequency of the wire equals the frequency of the tuning fork, producing maximum vibration amplitude and throwing off the light paper rider placed at the midpoint (antinode).',
  ],
  formula: 'n = (1 / 2ℓ) √(T / μ),   T = M·g,   μ = (π d² / 4)·ρ,   % Error = |n_calc − n_fork| / n_fork × 100%',
  apparatus: [
    'Sonometer wooden sound box with stretched metallic wire (selectable diameter d and material ρ)',
    'Two movable wooden bridges (keep left bridge fixed, slide right bridge to adjust ℓ)',
    'Frictionless pulley with hanger and slotted weights (1–5 kg)',
    'Set of tuning forks (256, 320, 384, 512 Hz)',
    'Small folded paper rider',
  ],
  procedure: [
    'Select wire diameter d and material (density ρ), and compute linear mass density μ = (πd²/4)·ρ.',
    'Place a known mass M on the hanger so that tension T = M·g keeps the wire taut.',
    'Select a tuning fork of frequency f (256, 320, 384, or 512 Hz).',
    'Place a tiny folded paper rider at the center of the wire between the two bridges.',
    'Keep the first (left) bridge fixed and slide the second (right) bridge until tight resonance (|n − n_fork| ≤ 1.5%, amplitude ≥ 90%) throws off the paper rider.',
    'Record M, T, d, ρ, μ, ℓ, and calculated frequency n = (1/2ℓ)√(T/μ) in the data table, grouping averages strictly by identical condition.',
    'Repeat across different forks, tensions, diameters, or materials to verify n ∝ 1/ℓ, √T, 1/d, and 1/√ρ.',
  ],
  discussion: [
    'The graph of frequency n against 1/ℓ is a straight line passing through the origin for constant T, d, and ρ.',
    'Percentage error for each reading is defined explicitly as |n_calc − n_fork| / n_fork × 100%, and frequencies are never averaged across different fork, load, or wire conditions.',
    'Small ±0.1–0.2 cm errors in reading bridge separation ℓ account for slight percentage deviation in n.',
    'The pulley must be well oiled and frictionless so the hanging weight equals the actual tension in the wire.',
    'Placing the paper rider at the exact midpoint ensures sensitivity to the fundamental antinode.',
  ],
  precautions: [
    'Use a smooth, uniform wire free from kinks or bends.',
    'Keep the pulley oiled and frictionless so the hanging weight equals the wire tension.',
    'Use a light paper rider and place it exactly midway between the two bridges.',
    'Strike the tuning fork gently on a rubber pad and press its stem onto the sound box.',
    'Read the bridge separation ℓ carefully without parallax error.',
    'Keep the hanging load within the elastic limit of the wire.',
  ],
};

export const SEARLES_VIVA: VivaItem[] = [
  {
    id: 1,
    question: "What is Young's modulus (Y)?",
    answer:
      "Within the elastic limit, Young's modulus is the ratio of longitudinal stress to longitudinal strain.",
  },
  {
    id: 2,
    question: "Why are two wires used in Searle's apparatus?",
    answer:
      'The reference wire compensates for room temperature changes and any yielding of the ceiling support.',
  },
  {
    id: 3,
    question: "What is the SI unit of Young's modulus?",
    answer: 'The SI unit is Pascal (Pa) or N/m².',
  },
  {
    id: 4,
    question: 'Why is a micrometer screw gauge used in this experiment?',
    answer:
      'It measures both the very small wire extension (e) and the wire diameter with 0.01 mm precision.',
  },
  {
    id: 5,
    question: "What is the formula for Young's modulus Y?",
    answer:
      'Y = (M · g · L) / (π · r² · e), where L is wire length, r is radius, and e is extension.',
  },
  {
    id: 6,
    question: 'What is the shape of the Load (M) vs Extension (e) graph?',
    answer:
      "Within the elastic limit, M vs e is a straight line through the origin, verifying Hooke's law.",
  },
  {
    id: 7,
    question: 'Why is the wire radius r measured at several places in perpendicular directions?',
    answer:
      'Because r appears as r² in Y (and r⁴ in η), any small error in r causes a much larger percentage error in the result.',
  },
  {
    id: 8,
    question: 'Why is a dead load hung on both wires before taking the zero reading?',
    answer:
      'The dead load removes kinks and straightens both wires so extensions start from a taut baseline.',
  },
];

export const SEARLES_REPORT: LabReportContent = {
  objective:
    "To determine the elastic constants Y, η, and σ of a metallic wire using Searle's apparatus.",
  theory: [
    "Searle's apparatus measures the elastic constants of a metallic wire: Young's modulus Y (by tensile extension), Rigidity modulus η (by torsional oscillation), and Poisson's ratio σ = Y/(2η) − 1.",
    'Two identical wires—the experimental (test) wire and the reference wire—are suspended side by side from the same rigid support, each carrying a constant 1.0 kg dead load to remove kinks before zeroing the micrometer. When added weights M (0.5–5.0 kg above the 1.0 kg dead load) are placed on and removed from the test wire hanger, the mean extension e determines Y = (M·g·L)/(πr²e). Measuring the torsional period T of a brass inertia cylinder (I) suspended from the same wire gives η = 8πIL_t/(r⁴T²), and hence σ = Y/(2η) − 1.',
  ],
  formula: 'Y = (M · g · L) / (π · r² · e)  |  η = (8π · I · Lₜ) / (r⁴ · T²)  |  σ = Y / (2η) − 1',
  apparatus: [
    "Searle's twin-frame hanging setup with spirit level and micrometer screw gauge",
    'Experimental (test) wire and reference wire (L = 200 cm, r = 0.025 cm)',
    'Constant 1.0 kg dead load on each wire + slotted added weights M (0.5–5.0 kg in 0.5 kg steps)',
    'Torsion inertia cylinder (I = 5.0 × 10⁻⁵ kg·m²) and stopwatch for η',
  ],
  procedure: [
    'Hang a constant 1.0 kg dead load on both the reference wire and the test wire so both stay straight and kink-free.',
    'Center the spirit level bubble and note the initial zero reading (l₀) of the micrometer screw gauge.',
    'Add slotted weights M (above the 1.0 kg dead load) in 0.5 kg steps up to 4.5–5.0 kg (staying within the elastic limit) and record loading extensions.',
    'Unload the weights step by step in reverse order and record unloading extensions to compute mean extension e at each added load M.',
    'Plot Added Load M against Extension e to verify Hooke’s law and compute average Young’s modulus Y.',
    'Perform torsional oscillation trials on the same wire to determine rigidity modulus η = 8πIL_t/(r⁴T²), then compute Poisson’s ratio σ = Y/(2η) − 1.',
  ],
  discussion: [
    'Because r appears as r² in Y and r⁴ in η, wire radius must be measured accurately at multiple positions.',
    'Averaging loading and unloading readings eliminates backlash and confirms elastic recovery with no permanent set.',
    'Added load M excludes the constant 1.0 kg straightening dead load; exceeding ~5.0 kg approaches the elastic limit.',
    'For steel, Y ≈ 2.00 × 10¹¹ Pa, η ≈ 0.78 × 10¹¹ Pa, and σ = Y/(2η) − 1 ≈ 0.28.',
  ],
  precautions: [
    'Hang a 1.0 kg dead load on both wires to remove kinks before taking the zero reading, and use only added load M in the formula.',
    'Add and remove weights gently without jerking the hanger.',
    'Rotate the micrometer screw in one direction only to avoid backlash error.',
    'Measure the wire radius r at several places in perpendicular directions and take the mean.',
    'Never load the wire beyond its elastic limit (around 5.0 kg added load).',
    'Wait briefly after each load change before centering the spirit level and reading the micrometer.',
  ],
};

export const LEES_VIVA: VivaItem[] = [
  {
    id: 1,
    question: "What is determined using Lee's Disc apparatus?",
    answer:
      'It determines the thermal conductivity K of a poor conductor such as ebonite, cardboard, or glass.',
  },
  {
    id: 2,
    question: 'What is the SI unit of thermal conductivity K?',
    answer: 'The SI unit of K is W/(m·K) or J/(s·m·°C).',
  },
  {
    id: 3,
    question: 'Why is the poor-conductor sample made thin with a large cross-sectional area?',
    answer:
      'Small thickness d and large area A allow measurable heat flow through a low-conductivity material.',
  },
  {
    id: 4,
    question: 'What is meant by steady state in this experiment?',
    answer:
      'Steady state is reached when both thermometers T1 and T2 stop rising and remain constant.',
  },
  {
    id: 5,
    question: 'What quantity is found from the cooling curve?',
    answer:
      'Drawing a tangent at temperature T2 gives the cooling rate (slope dT/dt) of the lower brass disc.',
  },
  {
    id: 6,
    question: 'What is the formula for thermal conductivity K?',
    answer:
      'K = [m · s · (dT/dt) · d] / [A · (T1 − T2)], where m is disc mass and s is its specific heat.',
  },
  {
    id: 7,
    question: 'Why are two thermometers required?',
    answer:
      'One measures the steam chamber temperature T1 and the other measures the lower brass disc temperature T2.',
  },
  {
    id: 8,
    question: 'How does K for a bad conductor compare with metals?',
    answer:
      'Poor conductors have much lower K than metals—for example, ebonite has K ≈ 0.16 W/(m·K).',
  },
];

export const LEES_REPORT: LabReportContent = {
  objective:
    "To determine the thermal conductivity K of a poor conductor by Lee's disc method.",
  theory: [
    "Lee's Disc method determines the thermal conductivity K of a poor conductor (such as ebonite or cardboard). A thin disc of the specimen (thickness d, area A) is sandwiched between a steam chamber and a heavy brass disc of mass m and specific heat s.",
    "At steady state, the rate of heat conducted through the poor conductor equals the rate of heat lost by the lower metal disc through radiation and convection, which is determined from the slope (dT/dt) of the cooling curve at temperature T2.",
  ],
  formula: 'K = [ m · s · (dT/dt) · d ] / [ A · (T₁ − T₂) ]',
  apparatus: [
    "Lee's disc apparatus (steam chamber and heavy brass disc)",
    'Thin insulating specimen disc (ebonite, d = 3.0 mm, D = 10 cm)',
    'Two thermometers (T₁ and T₂)',
    'Bunsen burner',
    'Digital stopwatch',
  ],
  procedure: [
    'Place the poor-conductor sample disc cleanly between the steam chamber and the lower metal disc.',
    'Light the Bunsen burner and heat the steam chamber until steady-state temperatures T₁ and T₂ are reached.',
    'Remove the steam chamber and allow the metal disc to cool from above T₂ through T₂.',
    'Record temperature versus time automatically or manually using the stopwatch.',
    'Plot the cooling curve (Temperature vs Time) and determine the tangent slope (dT/dt) at T₂.',
    'Substitute m, s, d, A, T₁, T₂, and dT/dt to calculate K and its percentage error.',
  ],
  discussion: [
    'Using a thin specimen with wide surface area ensures measurable steady heat flow despite low K.',
    'Thermal contact between the discs and specimen should be uniform with no air gaps.',
    'Cooling data must span several degrees above and below T₂ so the tangent slope at T₂ is well defined.',
    'Radiation losses are modeled accurately via Newton’s law of cooling.',
  ],
  precautions: [
    'Use a thin, uniform sample disc with clean flat faces.',
    'Make sure there are no air gaps between the steam chamber, specimen, and brass disc.',
    'Wait until true steady state is reached before recording final T₁ and T₂ values.',
    'Use a little glycerine or safe thermal paste in the thermometer wells for good thermal contact.',
    'Record cooling readings regularly from several degrees above T₂ to several degrees below T₂.',
    'Draw the tangent at T₂ carefully to obtain an accurate slope dT/dt.',
  ],
};

export const FLYWHEEL_VIVA: VivaItem[] = [
  {
    id: 1,
    question: 'What quantity is determined in the Flywheel experiment?',
    answer:
      'It determines the moment of inertia (I) of a heavy flywheel about its horizontal axis of rotation.',
  },
  {
    id: 2,
    question: 'What is the SI unit of moment of inertia I?',
    answer: 'The SI unit of moment of inertia is kg·m².',
  },
  {
    id: 3,
    question: 'Why is most of the mass of a flywheel concentrated at the rim?',
    answer:
      'Placing mass far from the rotation axis increases the radius of gyration k, giving a large moment of inertia I = Mk².',
  },
  {
    id: 4,
    question: 'Why is a chalk mark placed on the rim of the flywheel?',
    answer:
      'The chalk mark helps count exact full revolutions (n1 and n2) while the wheel is spinning.',
  },
  {
    id: 5,
    question: 'Why is there a small peg on the axle?',
    answer:
      'The thread loop hooks loosely onto the peg so the weight detaches automatically as soon as the thread unwinds.',
  },
  {
    id: 6,
    question: 'Why does the flywheel keep rotating after the weight detaches?',
    answer:
      'Because of rotational inertia, the wheel continues to spin until bearing friction brings it to rest.',
  },
  {
    id: 7,
    question: 'What do n1 and n2 represent in the flywheel formula?',
    answer:
      'n1 is the number of revolutions while the mass falls, and n2 is the number of revolutions after detachment until the wheel stops.',
  },
  {
    id: 8,
    question: 'How does increasing the hanging mass m affect the fall time t?',
    answer:
      'A larger mass produces greater torque and angular acceleration, so the fall time t for the same height h decreases.',
  },
];

export const FLYWHEEL_REPORT: LabReportContent = {
  objective:
    'To determine the moment of inertia I of a flywheel about its horizontal axis of rotation.',
  theory: [
    'A flywheel is a heavy uniform metal wheel mounted on a horizontal axle supported by low-friction bearings. A thread wound around the axle carries a hanging mass m at height h above the floor.',
    'When released from rest, the falling mass loses potential energy m·g·h which converts into translational kinetic energy (½mv²), rotational kinetic energy of the flywheel (½Iω²), and work done against bearing friction during n₁ revolutions. After the thread detaches, the wheel coasts for n₂ more revolutions until friction brings it to rest.',
  ],
  formula: 'I = m · r² · (g·t² / (2h) − 1) · [ n₂ / (n₁ + n₂) ]',
  apparatus: [
    'Flywheel mounted on a rigid wall bracket with horizontal axle (r = 1.5 cm) and peg',
    'Strong thin thread wound neatly on the axle',
    'Slotted hanging weights (0.5, 1.0, 1.5, 2.0, 2.5 kg)',
    'Chalk mark on the flywheel rim for counting revolutions',
    'Digital stopwatch',
    'Meter scale (h = 100 cm)',
  ],
  procedure: [
    'Wind the thread smoothly around the axle from the peg and measure the initial height h = 100 cm of the weight.',
    'Select a hanging mass m and note the chalk mark on the rim of the flywheel.',
    'Release the weight while starting the stopwatch simultaneously.',
    'Count the number of revolutions n₁ while the weight descends and note the fall time t when it detaches.',
    'Continue counting the remaining revolutions n₂ until the wheel comes completely to rest due to friction.',
    'Calculate I using the formula, repeat for different masses, plot I per reading, and determine average I and percentage error.',
  ],
  discussion: [
    'Small ±0.1–0.2 s stopwatch reaction error slightly shifts the calculated value of I on individual trials.',
    'Ensure the thread winds in a single layer without overlapping so the effective axle radius r stays constant.',
    'Bearing friction torque is assumed constant throughout both the accelerating fall and the decelerating coast phase.',
    'The calculated moment of inertia stays consistent around the true value I ≈ 0.045 kg·m² across all loads.',
  ],
  precautions: [
    'Wind the thread in a single even layer without overlapping so the effective axle radius r remains constant.',
    'Keep the thread loop loose on the peg so it detaches immediately when the mass reaches the bottom.',
    'Release the weight and start the stopwatch at the exact same instant.',
    'Stop the stopwatch as soon as the weight reaches the floor to measure fall time t accurately.',
    'Watch the chalk mark carefully to count both n₁ and n₂ accurately.',
    'Measure the axle diameter (2r) with slide calipers and the drop height h with a meter scale.',
  ],
};

export const COMPOUND_TEXTS = {
  title: 'Compound Pendulum: g and Radius of Gyration',
  subtitle: 'Determine acceleration due to gravity g and radius of gyration k of a bar',
  apparatusHeading: 'Apparatus Setup',
  addReadingButton: 'Add Reading',
  tableHeading: 'Data Table',
  printReportButton: 'Download PDF',
  vivaHeading: 'Viva Questions',
  labels: {
    bar: 'Drilled Metal Bar (100 cm)',
    knifeEdge: 'Knife Edge',
    wallBracket: 'Wall Bracket',
    stopwatch: 'Stopwatch',
    meterScale: 'Meter Scale',
  },
} as const;

export const COMPOUND_VIVA: VivaItem[] = [
  {
    id: 1,
    question: 'What is the difference between a compound pendulum and a simple pendulum?',
    answer:
      'A simple pendulum is an ideal point mass on a massless string, whereas a compound pendulum is a real rigid body oscillating under gravity about a horizontal axis away from its center of gravity.',
  },
  {
    id: 2,
    question: 'What is the radius of gyration (k)?',
    answer:
      'It is the distance k from the center-of-gravity axis where the entire mass M could be concentrated to give the same moment of inertia I = M·k². For a uniform 100 cm bar, k = L/√12 ≈ 28.9 cm.',
  },
  {
    id: 3,
    question: 'Why is the time period T minimum when ℓ = k?',
    answer:
      'From T = 2π√[(k²/ℓ + ℓ)/g], setting d(k²/ℓ + ℓ)/dℓ = 0 gives ℓ = k. At ℓ = k, equivalent length L_min = 2k is minimum, giving minimum period T_min ≈ 1.52 s.',
  },
  {
    id: 4,
    question: 'What are conjugate points?',
    answer:
      'Two distances ℓ₁ and ℓ₂ (ℓ₁ < k < ℓ₂) on the same side of the CG that give the exact same time period T are conjugate points. They satisfy ℓ₁ + ℓ₂ = L and ℓ₁ · ℓ₂ = k².',
  },
  {
    id: 5,
    question: 'What is the center of oscillation?',
    answer:
      'It is the point on the opposite side of the CG at distance L = ℓ + k²/ℓ from the point of suspension. Suspension and oscillation centers are interchangeable with equal periods.',
  },
  {
    id: 6,
    question: 'How does a large amplitude affect the time period?',
    answer:
      'The formula T = 2π√[(k² + ℓ²)/(g·ℓ)] assumes small angles (θ < 5°, sin θ ≈ θ). At larger angles, sin θ < θ and the actual period becomes slightly longer.',
  },
  {
    id: 7,
    question: 'Why do we time 20 oscillations instead of just 1?',
    answer:
      'Dividing the total time of 20 oscillations by 20 reduces stopwatch reaction-time error (±0.1 s) by a factor of 20.',
  },
  {
    id: 8,
    question: 'What are the SI units of g and radius of gyration k?',
    answer:
      'In SI units, g is in m/s² and k is in meters (m), although k is often plotted in cm on lab graphs.',
  },
];

export const COMPOUND_REPORT: LabReportContent = {
  objective:
    'To determine the acceleration due to gravity g and radius of gyration k of a bar using a compound pendulum.',
  theory: [
    'A compound (physical) pendulum is a rigid uniform metal bar of length 100 cm free to oscillate in a vertical plane about a horizontal knife-edge axis passing through any hole at distance ℓ from its centre of gravity (CG).',
    'For small angular amplitude (< 5°), its time period is T = 2π√((k² + ℓ²) / (g·ℓ)), where k = L_bar / √12 ≈ 28.9 cm is the radius of gyration about the CG. Comparing with a simple pendulum of equivalent length L = (k² + ℓ²)/ℓ, a horizontal line at period T on the T vs ℓ curve cuts the curve at conjugate distances ℓ₁ and ℓ₂ satisfying L = ℓ₁ + ℓ₂ and k = √(ℓ₁·ℓ₂). Hence g = 4π²L / T².',
  ],
  formula: 'T = 2π√((k² + ℓ²) / (g·ℓ))  |  L = ℓ₁ + ℓ₂  |  g = 4π²L / T²  |  k = √(ℓ₁ · ℓ₂)',
  apparatus: [
    'Uniform metal bar (length 100 cm) with symmetrically drilled holes',
    'Sharp steel knife-edge pivot',
    'Rigid wall bracket with levelled horizontal support surface',
    'Digital stopwatch (0.01 s resolution)',
    'Metre scale and spirit level',
  ],
  procedure: [
    'Balance the uniform 100 cm metal bar on a sharp edge to locate and mark its centre of gravity (CG at 50 cm).',
    'Ensure the wall bracket is horizontal and suspend the bar from a hole at distance ℓ from the CG using the knife edge.',
    'Displace the bar gently through a small angle (< 5°) in a single vertical plane without twisting.',
    'Using the stopwatch, measure the time t₂₀ for 20 complete oscillations as the bar crosses the mean position, and compute T = t₂₀ / 20.',
    'Repeat measurements for holes from ℓ = 10 cm to 45 cm on both sides of the CG (above and below CG).',
    'Plot T versus signed pivot distance ℓ, mark the minimum period point (ℓ = k), draw a horizontal conjugate line to find ℓ₁ and ℓ₂, and compute L = ℓ₁ + ℓ₂, g = 4π²L / T², and k = √(ℓ₁·ℓ₂).',
  ],
  discussion: [
    'The T vs ℓ curve forms two symmetric U-shaped branches on opposite sides of the CG with minimum period T_min ≈ 1.52 s at ℓ = k ≈ 28.9 cm.',
    'Measuring 20 oscillations reduces human reaction timing noise (±0.1 s) by a factor of 20 on the period T.',
    'Conjugate points (ℓ₁ and ℓ₂) give an accurate graphical determination of both g and k without assuming the theoretical bar geometry.',
    'Small deviations from g = 9.81 m/s² and k = 28.9 cm arise mainly from stopwatch timing error and slight air damping.',
  ],
  precautions: [
    'Keep the oscillation amplitude small (< 5°) so the small-angle approximation remains valid.',
    'Ensure the knife edge is sharp and clean, and the wall bracket is perfectly horizontal.',
    'Let the bar swing strictly in one vertical plane without twisting or wobbling.',
    'Count 20 oscillations carefully from 0 as the bar crosses the vertical mean position.',
    'Close windows and switch off fans to prevent air currents from disturbing the swing.',
    'Measure each hole distance ℓ from the CG carefully without parallax error.',
  ],
};

export const BENDING_TEXTS = {
  title: "Young's Modulus by Bending of a Beam",
  subtitle: '',
  objective:
    "To determine Young's modulus (Y) of a rectangular beam by measuring its central depression (δ) under different central loads (W) when supported on two knife edges.",
  apparatusHeading: 'Apparatus Setup',
  addReadingButton: 'Add Reading',
  tableHeading: 'Data Table',
  printReportButton: 'Download PDF',
  vivaHeading: 'Viva Questions',
  labels: {
    beam: 'Rectangular Beam',
    knifeEdges: 'Knife Edges (Span L)',
    hanger: 'Central Hanger',
    weights: 'Slotted Weights (M)',
    microscope: 'Travelling Microscope',
    spherometer: 'Spherometer',
  },
} as const;

export const BENDING_VIVA: VivaItem[] = [
  {
    id: 1,
    question: "What is Young's modulus (Y) and what is its SI unit?",
    answer:
      "Young's modulus is the ratio of longitudinal stress to longitudinal strain within the elastic limit. Its SI unit is N/m² or Pascal (Pa).",
  },
  {
    id: 2,
    question: 'What is the neutral axis (or neutral surface) of a bent beam?',
    answer:
      'When a beam bends under a central load, the upper layers are compressed and the lower layers are stretched. The layer in between that undergoes no change in length is called the neutral surface, and its line of intersection with the plane of bending is the neutral axis.',
  },
  {
    id: 3,
    question: 'What is the geometric moment of inertia I of a rectangular beam?',
    answer:
      'For a rectangular cross-section of breadth b and vertical thickness (depth) d, the geometric moment of inertia about the neutral axis is I = b·d³ / 12.',
  },
  {
    id: 4,
    question: 'Why must thickness d be measured very accurately with a screw gauge?',
    answer:
      'Because d enters the formula Y = W·L³ / (4·b·d³·δ) as the cube (d³). Even a 1% error in d produces a 3% error in the calculated value of Y.',
  },
  {
    id: 5,
    question: 'Why do we take readings during both loading and unloading?',
    answer:
      'Averaging the depression at each load while loading and unloading cancels out small elastic after-effects (hysteresis) and backlash error in the micrometer screw.',
  },
  {
    id: 6,
    question: 'Why is a beam made deeper (larger d) rather than wider (larger b) in bridges and buildings?',
    answer:
      'Depression δ is inversely proportional to b·d³. Doubling the depth d reduces bending depression by a factor of 8, whereas doubling the breadth b only reduces it by a factor of 2.',
  },
  {
    id: 7,
    question: 'How is Young’s modulus found from the δ versus W graph?',
    answer:
      'Since δ = [L³ / (48·Y·I)]·W, plotting δ (m) on the y-axis against load W (N) on the x-axis gives a straight line of slope m = dδ/dW. Then Y = L³ / (48·I·m).',
  },
  {
    id: 8,
    question: 'Why must the applied load never exceed the elastic limit of the beam?',
    answer:
      'Beyond the elastic limit, Hooke’s law fails and the beam acquires a permanent bend (permanent set), making the linear bending formula δ = W·L³ / (48·Y·I) invalid.',
  },
];

export const BENDING_REPORT: LabReportContent = {
  objective:
    "To determine Young's modulus (Y) of a rectangular beam by measuring its central depression (δ) under central loads (W) on two knife-edge supports.",
  theory: [
    'When a uniform rectangular beam of span L, breadth b, and depth (thickness) d rests horizontally on two rigid knife edges and carries a central load W = M·g at its midpoint, the beam bends slightly downward. Within the elastic limit, the internal restoring bending moment balances the external bending moment.',
    'The central depression δ is given by δ = W·L³ / (48·Y·I), where I = b·d³ / 12 is the geometric moment of inertia of the rectangular cross-section about its neutral axis. Plotting depression δ against load W yields a straight line through the origin with slope m = dδ/dW = L³ / (48·Y·I), from which Y = L³ / (48·I·m) = L³ / (4·b·d³·m).',
  ],
  formula: 'δ = W·L³ / (48·Y·I)  |  I = b·d³ / 12  |  Y = L³ / (48·I·slope)',
  apparatus: [
    'Uniform rectangular beam (steel, brass, or seasoned wood)',
    'Two heavy iron/steel knife-edge supports on a rigid table',
    'Central hanger stirrup and slotted weights (0.25–0.5 kg steps)',
    'Travelling microscope (or spherometer with electric contact) of least count 0.01 mm',
    'Metre scale, slide calipers (for breadth b), and screw gauge (for thickness d)',
    'Fine vertical reference pin fixed at the midpoint of the beam',
  ],
  procedure: [
    'Measure the breadth b of the beam at five places using slide calipers and the thickness d at five places using a screw gauge, then calculate their mean values.',
    'Place the two knife edges parallel on a sturdy bench separated by a known span L (measured with a metre scale) and rest the beam symmetrically across them.',
    'Suspend the empty hanger stirrup from the exact midpoint of the beam and focus the travelling microscope (or adjust the spherometer screw) onto the central reference pin to record the zero-load reading.',
    'Add slotted masses gently in equal steps (loading), waiting briefly for vibrations to settle, and record the new scale reading and central depression δ at each load.',
    'Keep the maximum load safely below the elastic limit, then remove the masses in the same steps (unloading) and record each depression to average out hysteresis.',
    'Plot a graph of depression δ against load W = M·g, determine the slope m = dδ/dW of the best-fit straight line, and calculate I = b·d³/12, Y = L³/(48·I·m), and percentage error.',
  ],
  discussion: [
    'Because δ depends on L³ and 1/d³, careful measurement of span L and thickness d is critical for high accuracy.',
    'Within the elastic limit, the δ vs W graph is a clean straight line confirming Hooke’s law for beam flexure.',
    'Averaging loading and unloading readings minimizes micrometer backlash and small elastic hysteresis in the beam.',
    'Comparing the slope-derived Young’s modulus Y against standard handbook values (≈ 2.0 × 10¹¹ Pa for steel, ≈ 1.0 × 10¹⁰ Pa for wood) verifies the reliability of the setup.',
  ],
  precautions: [
    'Place the two knife edges firmly on a rigid, level table so they cannot slip or sink under load.',
    'Hang the weight stirrup at the exact midpoint (L/2) between the two knife edges.',
    'Measure thickness d with a screw gauge at several points along the beam because Y varies as 1/d³.',
    'Add and remove weights gently without dropping or jerking the hanger, and wait for vibrations to die out.',
    'Never exceed the elastic limit of the beam; stop loading if bending becomes excessive.',
    'Turn the microscope or spherometer screw in one direction only while taking readings to avoid backlash error.',
  ],
};

