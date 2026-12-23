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

// =========================================================================
// Surface Tension of Water by Capillary Rise (English Only)
// =========================================================================

export const CAPILLARY_TEXTS = {
  title: 'Surface Tension of Water by Capillary Rise',
  subtitle: 'Capillary Tube Method with Travelling Microscope',
  objective:
    'Determine the surface tension (T) of pure water by measuring its capillary rise height (h) in clean glass tubes of different inner radii (r) using a travelling microscope.',
  apparatusHeading: 'Apparatus Setup (Capillary Tube, Beaker & Travelling Microscope)',
  addReadingButton: 'Add Reading',
  tableHeading: 'Observation Table (Capillary Rise Readings)',
  vivaHeading: 'Viva Questions & Answers (Surface Tension by Capillary Rise)',
  printReportButton: 'Download PDF',
};

export const CAPILLARY_VIVA: VivaItem[] = [
  {
    id: 1,
    question: 'What is surface tension, and what is its SI unit?',
    answer:
      'Surface tension (T) is the tangential force per unit length acting along the free surface of a liquid, trying to minimize its surface area. Its SI unit is newton per metre (N/m) or joule per square metre (J/m²).',
  },
  {
    id: 2,
    question: 'Why does water rise inside a clean glass capillary tube?',
    answer:
      'Adhesive force between water molecules and clean glass is stronger than cohesive force between water molecules. Water wets glass, forms a concave meniscus, and the lower pressure beneath the curved meniscus pulls the water column upward until balanced by hydrostatic pressure.',
  },
  {
    id: 3,
    question: 'What is the angle of contact θ for pure water and clean glass?',
    answer:
      'For pure water in contact with thoroughly clean glass, the angle of contact θ is nearly 0°, so cos θ ≈ 1 and T = (r·h·ρ·g) / (2·cos θ) simplifies to T = r·h·ρ·g / 2.',
  },
  {
    id: 4,
    question: 'Why does water rise higher in a narrower capillary tube?',
    answer:
      'From Jurin’s law, h = (2·T·cos θ) / (r·ρ·g). Capillary rise height h is inversely proportional to the inner radius r (h ∝ 1/r), so halving the tube radius doubles the height of the water column.',
  },
  {
    id: 5,
    question: 'How does temperature affect the surface tension of water?',
    answer:
      'Surface tension decreases steadily as temperature increases because higher thermal agitation weakens intermolecular cohesive forces. For pure water, T falls from about 0.0742 N/m at 10°C to 0.0728 N/m at 20°C and 0.0696 N/m at 40°C.',
  },
  {
    id: 6,
    question: 'Why is the capillary tube cleaned carefully with chromic acid or soap and rinsed with distilled water?',
    answer:
      'Even a tiny trace of grease, oil, or dust increases the angle of contact θ above 0° and lowers the capillary rise h, leading to a large underestimate of surface tension.',
  },
  {
    id: 7,
    question: 'Why do we use a bent pointer needle touching the water surface in the beaker?',
    answer:
      'Because the beaker rim and water edges create optical distortion, a sharp bent pointer tip set to just touch its own reflection on the water surface gives a crisp, accurate lower reference reading (R₀) for the travelling microscope.',
  },
  {
    id: 8,
    question: 'What is the meniscus correction (r/3) in the capillary rise formula?',
    answer:
      'The formula T = r·h·ρ·g / 2 neglects the small volume of liquid sitting above the bottom of the hemispherical concave meniscus. Including that liquid volume adds r/3 to h, giving the corrected formula T = r·(h + r/3)·ρ·g / 2. For very fine bores (r ≪ h), r/3 is less than 1% of h.',
  },
];

export const CAPILLARY_REPORT: LabReportContent = {
  objective:
    'To determine the surface tension (T) of water at a chosen temperature by measuring the capillary rise height (h) in fine glass tubes of different radii (r) using a travelling microscope.',
  theory: [
    'When a clean glass capillary tube of narrow uniform inner radius r is dipped vertically into pure water, adhesive attraction between water and glass pulls the liquid upward along the inner wall, creating a concave meniscus with contact angle θ ≈ 0° (cos θ ≈ 1).',
    'At equilibrium, the upward vertical component of surface tension force around the inner circumference (2πr · T cos θ) balances the weight of the raised water column of height h (πr²h · ρg). Equating the two yields T = (r · h · ρ · g) / (2 · cos θ). Rewriting as h = [2T cos θ / (ρg)] · (1/r) shows that plotting h against 1/r gives a straight line through the origin whose slope m = dh / d(1/r) yields T = (m · ρ · g) / (2 · cos θ).',
  ],
  formula: 'T = (r · h · ρ · g) / (2 · cos θ)  |  h = [2T cos θ / (ρg)] · (1/r)',
  apparatus: [
    'Set of clean glass capillary tubes of uniform fine bores (radius r = 0.20–0.65 mm)',
    'Glass beaker filled with clean distilled water',
    'Travelling microscope with vertical vernier scale (least count 0.001 cm = 0.01 mm)',
    'Retort stand with rubber-lined clamp and bent brass pointer needle',
    'Laboratory thermometer (0°C–50°C) to measure water temperature',
    'Beaker support stand and cleaning solution (distilled water / dilute soap)',
  ],
  procedure: [
    'Clean each glass capillary tube thoroughly with soap solution and rinse several times with distilled water so no grease remains inside the bore.',
    'Fill a clean beaker with distilled water, measure its temperature with a thermometer, and note the corresponding water density ρ.',
    'Clamp a capillary tube vertically on the stand so its lower end dips cleanly below the water surface without touching the beaker bottom, and adjust the bent pointer needle so its tip just touches the free water surface.',
    'Focus the travelling microscope horizontally onto the lowest point (vertex) of the inverted concave meniscus inside the tube and record the vertical scale reading R₁.',
    'Lower the beaker carefully without disturbing the pointer, focus the travelling microscope onto the pointer tip, and record the lower reference reading R₀. Compute capillary rise height h = R₁ − R₀.',
    'Repeat the measurement for at least three capillary tubes of different known inner radii r at the same water temperature.',
    'Plot h (cm) on the y-axis against 1/r (mm⁻¹) on the x-axis, find the best-fit straight-line slope m = dh / d(1/r), and calculate T = (m · ρ · g) / (2 · cos θ) and percentage error.',
  ],
  discussion: [
    'The linear graph of h versus 1/r confirms Jurin’s law that capillary rise is inversely proportional to inner tube radius at constant temperature.',
    'Because pure water surface tension decreases noticeably as temperature rises (for example, ≈ 0.0728 N/m at 20°C versus ≈ 0.0712 N/m at 30°C), keeping water temperature constant throughout a run is essential.',
    'The travelling microscope eliminates parallax error and resolves meniscus height to 0.01 mm, though small visual focusing uncertainties and bore non-uniformity account for residual percentage error.',
    'For very fine tubes (r ≈ 0.20–0.60 mm), the meniscus volume correction r/3 is small (~0.5%) compared to h, while grease contamination or tilted tubes introduce much larger systematic errors.',
  ],
  precautions: [
    'Clean the capillary tubes and beaker thoroughly with distilled water so the glass is completely grease-free and contact angle θ stays near 0°.',
    'Clamp the capillary tube strictly vertical; a tilted tube alters the vertical height measurement.',
    'Adjust the bent pointer tip so it just kisses the free water surface (meeting its own image) without dipping deep below the surface.',
    'Wait a few moments after dipping the tube so the meniscus settles and air bubbles are absent from the water column.',
    'Focus the travelling microscope cross-wire tangentially on the lowest point of the concave meniscus and turn the fine screw in one direction only to avoid backlash.',
    'Keep the water temperature steady during a complete set of readings and record the temperature for every run.',
  ],
};

// =========================================================================
// Surface Tension of Mercury by Quincke's Method (English Only)
// =========================================================================

export const QUINCKE_TEXTS = {
  title: "Surface Tension of Mercury by Quincke's Method",
  subtitle: 'Large Sessile Mercury Drop with Travelling Microscope',
  objective:
    'Determine the surface tension (T) of pure mercury by measuring the flat-top height (h) of a large sessile mercury drop on a clean horizontal glass plate using a travelling microscope.',
  apparatusHeading: 'Apparatus Setup (Flat Mercury Drop on Glass Plate & Travelling Microscope)',
  addReadingButton: 'Add Reading',
  tableHeading: 'Observation Table (Quincke Mercury Drop Readings)',
  vivaHeading: "Viva Questions & Answers (Quincke's Method for Mercury)",
  printReportButton: 'Download PDF',
};

export const QUINCKE_VIVA: VivaItem[] = [
  {
    id: 1,
    question: "What is the principle of Quincke's method for finding the surface tension of mercury?",
    answer:
      'A large mercury drop on a clean horizontal glass plate flattens at the top under gravity while surface tension holds its curved sides together. Equating the horizontal hydrostatic pressure force across a vertical section of the drop to the surface tension forces at the flat top and glass contact yields T = (ρ·g·h²) / [2·(1 − cos θ)] = (ρ·g·h²) / [4·sin²(θ/2)].',
  },
  {
    id: 2,
    question: 'Why must the mercury drop be large (diameter at least 1.5–2 cm) in this experiment?',
    answer:
      'Quincke’s formula assumes the upper surface of the drop is completely flat so curvature pressure at the top is zero. A small drop stays dome-shaped with a curved top, giving a smaller height h and underestimating surface tension.',
  },
  {
    id: 3,
    question: 'Why does mercury form a flat-topped non-wetting drop on glass with contact angle θ ≈ 140°?',
    answer:
      'Cohesive forces between mercury atoms are much stronger than adhesive forces between mercury and glass. Because mercury does not wet glass, its contact angle is obtuse (θ ≈ 140°), so the drop curls inward underneath.',
  },
  {
    id: 4,
    question: 'How does the exact Quincke angle-corrected formula differ from T = ρ·g·h² / 4?',
    answer:
      'The simplified formula T = ρ·g·h² / 4 assumes θ = 180° (sin² 90° = 1). For mercury on clean glass, θ ≈ 140°, so sin²(70°) ≈ 0.883 and 2(1 − cos 140°) = 4·sin²(70°) ≈ 3.532. Using the exact angle correction T = ρ·g·h² / [4·sin²(θ/2)] avoids an ~11.7% underestimate.',
  },
  {
    id: 5,
    question: 'How do you measure the exact height h of the mercury drop with a travelling microscope?',
    answer:
      'First focus the travelling microscope on a tiny chalk or lycopodium speck on the clean glass plate beside the drop to record base reading R₀. Then raise the microscope until the horizontal cross-wire touches the flat upper surface of the mercury drop (reading R₁). The drop height is h = R₁ − R₀.',
  },
  {
    id: 6,
    question: 'What does a graph of h² versus drop diameter D show?',
    answer:
      'For small drops, h² rises with diameter D because the top is curved. Once the drop is large enough to have a flat top (D ≥ 2 cm), h² levels off to a constant horizontal plateau equal to 4·T·sin²(θ/2) / (ρ·g), confirming that flat-drop height is independent of drop size.',
  },
  {
    id: 7,
    question: 'Why must the glass plate be perfectly clean, dry, and strictly horizontal?',
    answer:
      'Any tilt makes the heavy mercury drop roll or become thicker on one side, ruining the height measurement h. Dust, grease, or moisture changes the contact angle θ and contaminates the mercury surface, lowering its surface tension.',
  },
  {
    id: 8,
    question: 'What safety precautions are essential when handling liquid mercury in the laboratory?',
    answer:
      'Mercury vapour is highly toxic and cumulative. Always handle mercury over a rimmed spill tray in a well-ventilated room, never touch mercury with bare hands (wear nitrile gloves and use a clean glass dropper), keep jewellery away, and store mercury in a tightly sealed bottle immediately after the experiment.',
  },
];

export const QUINCKE_REPORT: LabReportContent = {
  objective:
    'To determine the surface tension (T) of pure mercury by measuring the height (h) of a large flat-topped mercury drop resting on a clean horizontal glass plate using Quincke’s method.',
  theory: [
    'When a large drop of pure mercury (density ρ ≈ 13,595 kg/m³) rests on a clean, dry, horizontal glass plate, strong cohesive forces prevent it from wetting the glass (contact angle θ ≈ 140°), while gravity flattens its upper surface.',
    'Balancing the horizontal hydrostatic thrust across a unit-width vertical slice of height h against the net horizontal surface tension force at the top (T) and glass base (−T cos θ) yields (1/2)ρgh² = T(1 − cos θ) = 2T sin²(θ/2). Solving for surface tension gives the exact angle-corrected Quincke formula: T = (ρ·g·h²) / [2·(1 − cos θ)] = (ρ·g·h²) / [4·sin²(θ/2)]. For θ = 180°, this reduces to the simplified form T = ρgh² / 4.',
  ],
  formula: 'T = (ρ · g · h²) / [2 · (1 − cos θ)] = (ρ · g · h²) / [4 · sin²(θ/2)]  (θ ≈ 140°)',
  apparatus: [
    'Pure, clean liquid mercury in a sealed dropper bottle (handled strictly with gloves over a spill tray)',
    'Optically flat, thoroughly cleaned and dried glass plate resting on a levelling table',
    'Spirit level to verify the glass plate is strictly horizontal',
    'Travelling microscope with vertical vernier scale (least count 0.01 mm)',
    'Fine chalk or lycopodium dust speck (for focusing on the clear glass surface) and bright side lamp',
    'Rimmed mercury containment tray, nitrile gloves, and millimetre scale to check drop diameter D',
  ],
  procedure: [
    'Wear nitrile gloves and place the clean, dry glass plate inside a rimmed spill tray on a rigid bench. Use a spirit level and levelling screws to make the glass plate strictly horizontal.',
    'Place a clean mercury drop of large diameter (D ≥ 2.0 cm) gently onto the centre of the glass plate using a clean glass pipette so its upper surface is visibly flat.',
    'Dust a tiny speck of chalk or focus on a fine reference mark on the glass plate beside the drop. Align the travelling microscope horizontal cross-wire on the glass surface and record the base reading R₀.',
    'Raise the travelling microscope vertically using the fine screw until the horizontal cross-wire is strictly tangent to the flat top of the mercury drop, and record the upper scale reading R₁.',
    'Compute the drop height h = R₁ − R₀ (in mm) and its square h² (in mm²).',
    'Repeat the measurement for at least three large flat-topped drops of different diameters (for example D = 2.0, 3.5, 4.5, and 6.0 cm) to confirm that h² stays constant on the flat-drop plateau.',
    'Plot h² (mm²) against drop diameter D (cm), find the mean h² for the large flat drops, compute T = (ρ·g·h²) / [4·sin²(θ/2)] with θ = 140°, and calculate the percentage error against standard mercury surface tension (≈ 0.465 N/m).',
  ],
  discussion: [
    'Plotting h² versus drop diameter D shows that once a mercury drop exceeds ~2 cm in diameter, its upper surface is flat and h² plateaus cleanly near 12.3 mm².',
    'Applying the exact Quincke angle correction 4·sin²(70°) ≈ 3.532 (for θ = 140°) instead of the simplified divisor 4 is essential; ignoring the contact angle underestimates surface tension by nearly 12%.',
    'Because T varies with h², a small error in measuring h produces twice the percentage error in T, making careful travelling microscope focusing on both the glass plate (R₀) and flat drop top (R₁) vital.',
    'Surface contamination, vibration, or a slightly tilted glass plate can slightly alter the measured drop height and account for small percentage deviations from 0.465 N/m.',
  ],
  precautions: [
    'SAFETY: Mercury vapour is toxic — handle with extreme care in a well-ventilated lab, use a spill tray, and never touch mercury with bare hands (always wear protective gloves).',
    'Clean and dry the glass plate thoroughly before placing the mercury so dust or grease does not alter the contact angle θ.',
    'Level the glass plate accurately with a spirit level so the mercury drop does not roll or become asymmetrical.',
    'Use a sufficiently large mercury drop (diameter at least 1.5–2.0 cm) so the upper surface is genuinely flat.',
    'Place the apparatus on a vibration-free table and turn the microscope vertical screw in one direction only to avoid backlash error.',
    'Collect and return all mercury safely to a tightly stoppered bottle immediately after completing the readings.',
  ],
};

// =========================================================================
// Viscosity of Water by Capillary Tube (Poiseuille's Method) (English Only)
// =========================================================================

export const POISEUILLE_TEXTS = {
  title: "Viscosity of Water by Capillary Tube (Poiseuille's Method)",
  subtitle: 'Constant-Head Apparatus, Capillary Tube, Stopwatch & Measuring Cylinder',
  objective:
    'Determine the coefficient of viscosity (η) of water at a chosen temperature by measuring the steady laminar volume flow rate (V/t) through a uniform horizontal capillary tube under different constant pressure heads (h).',
  apparatusHeading: 'Apparatus Setup (Constant-Head Tank, Horizontal Capillary Tube & Measuring Cylinder)',
  addReadingButton: 'Add Reading',
  tableHeading: "Observation Table (Poiseuille's Capillary Flow Readings)",
  vivaHeading: "Viva Questions & Answers (Poiseuille's Viscosity Method)",
  printReportButton: 'Download PDF',
};

export const POISEUILLE_VIVA: VivaItem[] = [
  {
    id: 1,
    question: "State Poiseuille's formula for the steady flow of a liquid through a narrow capillary tube.",
    answer:
      'For steady, streamlined (laminar) flow of an incompressible liquid through a horizontal cylindrical tube of uniform inner radius r and length ℓ under pressure difference P = ρgh, the volume V collected in time t is V/t = (π·r⁴·ρ·g·h) / (8·η·ℓ). Solving for viscosity gives η = (π·r⁴·ρ·g·h·t) / (8·V·ℓ).',
  },
  {
    id: 2,
    question: 'What is the laminar flow condition, and why must it hold in this experiment?',
    answer:
      "Poiseuille's law applies only when water moves in smooth parallel layers without eddies (laminar flow), which requires the Reynolds number Re = 2·ρ·Q / (π·r·η) to stay well below 2000. If the pressure head h is too large or the tube is too wide, flow becomes turbulent and the pressure drop is no longer proportional to flow rate.",
  },
  {
    id: 3,
    question: 'Why must the inner radius r of the capillary tube be measured with extreme care?',
    answer:
      'The inner radius appears to the fourth power (r⁴) in Poiseuille’s formula. A tiny 1% error in measuring r causes a 4% error in the calculated viscosity η, so r is usually measured accurately with a travelling microscope or mercury-thread weighing.',
  },
  {
    id: 4,
    question: 'What is the role of the constant-head water tank?',
    answer:
      'The constant-head apparatus has a continuous water inlet and an overflow side tube that keeps the free water surface at a fixed height h above the capillary axis. This ensures the driving pressure P = ρgh stays strictly constant while water is collected in the measuring cylinder.',
  },
  {
    id: 5,
    question: 'How does the viscosity of water change with temperature?',
    answer:
      'The viscosity of water decreases noticeably as temperature rises because higher thermal energy weakens intermolecular cohesion between water molecules. For example, pure water has η ≈ 0.00100 Pa·s at 20°C, dropping to about 0.00080 Pa·s at 30°C and 0.00065 Pa·s at 40°C.',
  },
  {
    id: 6,
    question: 'Why must the capillary tube be clamped strictly horizontal?',
    answer:
      'If the capillary tube slopes downward or upward, gravity adds or opposes the pressure gradient along the bore, changing the effective pressure head h. Keeping the tube strictly horizontal ensures the driving pressure difference equals exactly ρgh.',
  },
  {
    id: 7,
    question: 'Why is it better to find η from the slope of a V/t versus h graph than from a single reading?',
    answer:
      'Plotting flow rate Q = V/t against pressure head h gives a straight line through the origin with slope m = d(V/t)/dh = πr⁴ρg / (8ηℓ). Using the best-fit slope averages random timing and cylinder errors across multiple heads and immediately shows whether any high-head point departs from laminar flow.',
  },
  {
    id: 8,
    question: 'Why should air bubbles be removed from the capillary tube before taking readings?',
    answer:
      'An air bubble trapped inside the fine bore partially blocks the water stream and adds extra surface-tension back pressure, reducing the flow rate V/t and producing an artificially high viscosity value.',
  },
];

export const POISEUILLE_REPORT: LabReportContent = {
  objective:
    "To determine the coefficient of viscosity (η) of water at a chosen temperature by measuring the steady laminar volume flow rate (V/t) through a uniform horizontal capillary tube under different constant pressure heads (h) using Poiseuille's method.",
  theory: [
    'When an incompressible viscous liquid flows steadily in smooth parallel layers (laminar flow, Reynolds number Re < 2000) through a narrow, uniform horizontal capillary tube of inner radius r and length ℓ under a constant hydrostatic pressure difference P = ρgh, the volumetric flow rate Q = V/t is governed by Poiseuille’s equation: Q = V/t = (π·r⁴·ρ·g·h) / (8·η·ℓ).',
    'Rearranging gives η = (π·r⁴·ρ·g·h·t) / (8·V·ℓ). Since Q = [π·r⁴·ρ·g / (8·η·ℓ)] · h, plotting flow rate V/t against pressure head h produces a straight line through the origin whose slope m = d(V/t)/dh yields η = (π·r⁴·ρ·g) / (8·ℓ·m). Standard viscosity of pure water at 20°C is η₀ ≈ 0.001002 Pa·s (1.002 mPa·s).',
  ],
  formula: 'η = (π · r⁴ · ρ · g · h · t) / (8 · V · ℓ)  |  Q = V/t = [πr⁴ρg / (8ηℓ)] · h',
  apparatus: [
    'Constant-head water tank with inlet supply and side overflow spout',
    'Uniform-bore glass capillary tube of known inner radius r (0.40–0.85 mm) and length ℓ (15–35 cm)',
    'Graduated measuring cylinder (50 mL or 100 mL) to collect and measure water volume V',
    'Laboratory stopwatch (least count 0.1 s) to time the collection interval t',
    'Laboratory thermometer (0°C–50°C) to record steady water temperature',
    'Vertical metre scale, clamp stand, spirit level, and rubber connecting tubing',
  ],
  procedure: [
    'Clean the capillary tube thoroughly with distilled water so no grease or air bubbles obstruct the bore, and verify its inner radius r and length ℓ.',
    'Connect the capillary tube horizontally to the lower outlet of the constant-head tank and check with a spirit level that the tube is strictly horizontal.',
    'Open the water supply gently until a steady trickle leaves the tank overflow spout, keeping the free water surface level constant.',
    'Measure the water temperature with the thermometer and note the corresponding water density ρ.',
    'Adjust the tank height to set a moderate pressure head h (measured vertically from the capillary axis to the tank overflow level) so water drips/flows smoothly in the laminar regime (Re < 2000).',
    'Place a dry graduated measuring cylinder under the capillary outlet while simultaneously starting the stopwatch. Collect water for at least 15–30 s, then remove the cylinder as you stop the stopwatch and record time t and collected volume V.',
    'Repeat the collection for at least three to four different constant pressure heads h (keeping r, ℓ, and temperature fixed), ensuring flow stays steady and laminar at every head.',
    'Plot V/t (mL/s) against pressure head h (cm), find the best-fit straight-line slope m = d(V/t)/dh, convert to SI units (m²/s), and calculate η = (π·r⁴·ρ·g) / (8·ℓ·m) and percentage error.',
  ],
  discussion: [
    'The straight-line plot of flow rate V/t versus pressure head h confirms Poiseuille’s law that volumetric flow rate is directly proportional to driving pressure head within the steady laminar regime.',
    'Because water viscosity varies strongly with temperature (dropping from ≈ 0.00100 Pa·s at 20°C to ≈ 0.00065 Pa·s at 40°C), keeping the supply water at a steady temperature throughout all trials is essential.',
    'Since the inner radius appears as r⁴, even small uncertainties in tube radius or bore uniformity dominate the error budget, while minor cylinder meniscus reading noise (±0.15 mL) accounts for small trial-to-trial scatter.',
    'Keeping the pressure head moderate ensures the Reynolds number remains safely below 2000 so kinetic-energy end effects and turbulence do not distort the measured slope.',
  ],
  precautions: [
    'LAMINAR FLOW CONDITION: Keep the pressure head h small enough that water flows smoothly in the laminar regime (Reynolds number Re < 2000); turbulent flow invalidates Poiseuille’s equation.',
    'Keep the capillary tube strictly horizontal using a spirit level so gravity does not alter the effective pressure head along the tube.',
    'Maintain a gentle, continuous trickle from the constant-head overflow spout throughout each trial so head height h never drops.',
    'Flush all air bubbles out of the capillary bore and connecting tube before starting the stopwatch.',
    'Collect water for a sufficient interval (at least 15–30 seconds) and read the lower water meniscus in the measuring cylinder at eye level to avoid parallax error.',
    'Keep the water temperature constant during a complete set of trials and record the temperature clearly because viscosity changes rapidly with temperature.',
  ],
};

// =========================================================================
// Thermal Conductivity of Copper by Searle's Method (English Only)
// =========================================================================

export const SEARLE_COPPER_TEXTS = {
  title: "Thermal Conductivity of Copper by Searle's Method",
  subtitle: 'Steam Chamber, Lagged Copper Bar, Cooling Water Coil & Thermometers',
  objective:
    'Determine the coefficient of thermal conductivity (K) of a good conductor (copper bar) at steady state by measuring axial temperature drop (T₁ − T₂) along a thermally lagged bar and heat carried away by cooling water.',
  apparatusHeading: "Apparatus Setup (Searle's Lagged Copper Bar, Steam Chamber & Cooling Coil)",
  addReadingButton: 'Add Reading',
  tableHeading: "Observation Table (Searle's Copper Thermal Conductivity Readings)",
  vivaHeading: "Viva Questions & Answers (Thermal Conductivity by Searle's Method)",
  printReportButton: 'Download PDF',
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

export const PLATINUM_THERMOMETER_TEXTS = {
  title: 'Platinum Resistance Thermometer',
  subtitle: 'Callendar & Griffiths Bridge · Ice Point, Steam Point & α',
  objective:
    'Measure the electrical resistance of a platinum wire coil at the ice point (R₀), steam point (R₁₀₀), known bath temperatures, and an unknown bath (Rₜ) using a Callendar–Griffiths bridge to find the unknown temperature t and temperature coefficient α.',
  apparatusHeading: 'Apparatus Setup (Callendar & Griffiths Bridge & Platinum Tube)',
  tableHeading: 'Observation Table (Callendar–Griffiths Bridge Readings)',
  vivaHeading: 'Viva Questions & Answers (Platinum Resistance Thermometer)',
  addReadingButton: 'Add Reading',
  printReportButton: 'Download PDF',
};

export const PLATINUM_THERMOMETER_VIVA: VivaItem[] = [
  {
    id: 1,
    question: 'What is the working principle of a Platinum Resistance Thermometer?',
    answer:
      'The electrical resistance of pure platinum increases smoothly and reproducibly with temperature: Rₜ = R₀(1 + αt). By measuring R₀ at 0°C, R₁₀₀ at 100°C, and Rₜ at an unknown bath, we determine the temperature t = 100(Rₜ − R₀) / (R₁₀₀ − R₀).',
  },
  {
    id: 2,
    question: 'Why are compensating (dummy) leads used in a Callendar and Griffiths bridge?',
    answer:
      'The long copper leads connecting the platinum coil inside the hot bath change resistance with temperature. Identical dummy leads placed in the opposite arm of the bridge inside the same stem cancel out the lead resistance at every temperature.',
  },
  {
    id: 3,
    question: 'Why must only a very small current be passed through the platinum coil?',
    answer:
      'A large current causes Joule heating (I²R) inside the fine platinum wire, raising its temperature above the surrounding bath. Keeping the bridge current very small (only a few milliamperes) prevents self-heating error.',
  },
  {
    id: 4,
    question: 'Why is platinum preferred over copper or iron for resistance thermometry?',
    answer:
      'Pure platinum has a high melting point (~1768°C), does not oxidize or corrode easily, can be drawn into uniform fine wire, and shows a highly stable, nearly linear resistance–temperature relation over a wide range (−200°C to 1200°C).',
  },
  {
    id: 5,
    question: 'What is the role of the two equal ratio arms P and Q in the Callendar–Griffiths bridge?',
    answer:
      'Because P = Q, at null balance the total resistance on the left side of the jockey equals the total resistance on the right side. This directly cancels the dummy and coil lead resistances and simplifies the bridge equation to Rₜ = R_box + 2ρ(l − 50).',
  },
  {
    id: 6,
    question: 'How is the temperature coefficient of resistance α found from the R vs t graph?',
    answer:
      'Since R(t) = R₀ + (R₀α)t, plotting resistance R against temperature t produces a straight line with slope m = dR/dt = R₀α and y-intercept R₀. Dividing the slope by R₀ gives α = slope / R₀, which is about 0.00385 °C⁻¹ for pure platinum.',
  },
  {
    id: 7,
    question: 'Why is the platinum wire wound doubly (non-inductively) on a mica cross?',
    answer:
      'Winding the wire back on itself (non-inductive bifilar winding) cancels magnetic self-inductance so the galvanometer does not kick when the battery key is pressed. Mica provides rigid heat-resistant electrical insulation without straining the wire.',
  },
  {
    id: 8,
    question: 'Why should the null balance point be kept near the centre of the bridge wire?',
    answer:
      'Choosing the resistance box value R_box so the jockey balances near the middle (around 30–70 cm) minimizes fractional end-correction and scale reading errors, giving the highest bridge sensitivity.',
  },
];

export const PLATINUM_THERMOMETER_REPORT: LabReportContent = {
  objective:
    'To determine the unknown bath temperature (t) and the temperature coefficient of resistance (α) of pure platinum using a Platinum Resistance Thermometer and a Callendar–Griffiths bridge.',
  theory: [
    'The electrical resistance of a pure platinum coil varies almost linearly with temperature t (°C) according to Rₜ = R₀(1 + αt), where R₀ is the resistance at the ice point (0°C) and α is the temperature coefficient of resistance (standard pure platinum α₀ ≈ 0.00385 °C⁻¹).',
    'In a Callendar–Griffiths equal-arm Wheatstone bridge (P = Q), identical compensating dummy leads in the resistance-box arm cancel the resistance of the thermometer leads at all bath depths and temperatures. At null balance (zero galvanometer deflection), Rₜ = R_box + 2ρ(l − 50), where ρ is the bridge wire resistance per cm and l is the jockey position on the 100 cm wire.',
    'From measured ice-point resistance R₀, steam-point resistance R₁₀₀, and unknown-bath resistance Rₜ, the platinum-scale temperature is t = 100 · (Rₜ − R₀) / (R₁₀₀ − R₀). Plotting R versus t for known baths yields a straight line whose slope m = dR/dt gives α = slope / R₀.',
  ],
  formula: 'Rₜ = R_box + 2ρ(l − 50)  |  t = 100·(Rₜ − R₀)/(R₁₀₀ − R₀)  |  α = slope / R₀',
  apparatus: [
    'Platinum Resistance Thermometer (fine pure platinum wire wound non-inductively on a mica frame inside a porcelain/glass stem with platinum and compensating leads)',
    'Callendar and Griffiths bridge with equal ratio arms (P = Q = 10 Ω), calibrated 100 cm slide wire (ρ = 0.02 Ω/cm), and sliding jockey J',
    'Fractional / decade resistance box (R_box), sensitive centre-zero galvanometer (G), low-voltage DC cell with series limiting resistor (~5 mA), and tapping key',
    'Crushed pure ice bath (0°C), steam hypsometer (100°C), constant-temperature water/oil baths, and an unknown-temperature bath',
  ],
  procedure: [
    'Connect the platinum thermometer leads (P, P) to the right arm and the compensating dummy leads (C, C) in series with the resistance box R_box in the left arm of the Callendar–Griffiths bridge.',
    'Include a protective resistor with the DC cell so only a very small current (~5 mA) flows through the platinum coil, avoiding self-heating. Check all bridge connections tightly.',
    'Immerse the platinum thermometer stem into a melting pure ice bath (0°C) and wait until thermal equilibrium is reached.',
    'Select a suitable resistance box value R_box (such as 10 Ω), tap the jockey gently along the 100 cm slide wire until the centre-zero galvanometer reads exact zero deflection, and note l and R₀ = R_box + 2ρ(l − 50).',
    'Transfer the thermometer to known constant-temperature baths (e.g., 25°C, 50°C, 75°C) and the steam hypsometer (100°C). At each bath, wait for steady temperature, adjust R_box so null stays near the centre of the wire, balance the galvanometer to zero, and record Rₜ.',
    'Place the thermometer into the unknown-temperature bath, allow it to reach thermal equilibrium, balance the Callendar–Griffiths bridge carefully, and record R_unknown.',
    'Plot resistance R (Ω) on the y-axis against known temperature t (°C) on the x-axis. Draw the best-fit straight line, calculate its slope m = dR/dt, and compute α = slope / R₀.',
    'Calculate the unknown bath temperature using t = 100 · (Rₜ − R₀) / (R₁₀₀ − R₀) and find the percentage error of your measured α against the standard value of pure platinum (0.00385 °C⁻¹).',
  ],
  discussion: [
    'The straight-line plot of platinum resistance R versus temperature t confirms the linear relation Rₜ = R₀(1 + αt) over the 0–100°C range, allowing accurate extraction of the temperature coefficient α = slope / R₀.',
    'Equal ratio arms and compensating dummy leads automatically eliminate variable lead resistance as the thermometer moves between ice, warm baths, and steam.',
    'Maintaining a small excitation current (~5 mA), waiting for full thermal equilibrium in each bath, and balancing near the centre of the calibrated bridge wire keep errors against standard α₀ ≈ 0.00385 °C⁻¹ very small.',
  ],
  precautions: [
    'SMALL CURRENT (NO SELF-HEATING): Keep the bridge current very small (~5 mA) and close the tapping key only briefly while testing null so Joule heating (I²R) does not warm the platinum wire above the bath temperature.',
    'Allow the platinum thermometer tube enough time in each bath (ice, water, steam, or unknown) so the coil reaches true thermal equilibrium before recording the balance point.',
    'Always connect the compensating (dummy) leads in series with the resistance box arm so copper lead resistance cancels automatically at every bath temperature.',
    'Choose the resistance box value R_box so the null point lies near the middle of the 100 cm bridge wire (roughly 30–70 cm) to reduce end-error and scale uncertainty.',
    'Tap the sliding jockey gently onto the wire instead of scraping it along the surface, which would wear the wire and make its resistance per unit length ρ non-uniform.',
    'Keep all binding screws clean and tight, and use clean crushed ice made from distilled water for the 0°C ice point and steady atmospheric steam for the 100°C steam point.',
  ],
};

export const THERMO_EMF_TEXTS = {
  title: 'Thermo-emf of a Thermocouple',
  subtitle: 'Copper–Constantan · Ice Reference (0°C) · Seebeck Coefficient',
  objective:
    'Measure the thermo-emf (E) generated by a Copper–Constantan thermocouple as the hot junction is heated from 0°C to 300°C while keeping the cold junction at 0°C in melting ice, fit E = a·t + b·t², and find the Seebeck coefficient S = dE/dt.',
  apparatusHeading: 'Apparatus Setup (Copper–Constantan Thermocouple & Meter / Potentiometer)',
  tableHeading: 'Observation Table (Thermo-emf E vs Hot Junction Temperature t)',
  vivaHeading: 'Viva Questions & Answers (Thermo-emf of a Thermocouple)',
  addReadingButton: 'Add Reading',
  printReportButton: 'Download PDF',
};

export const THERMO_EMF_VIVA: VivaItem[] = [
  {
    id: 1,
    question: 'What is the Seebeck effect in a thermocouple?',
    answer:
      'When two dissimilar metals such as Copper and Constantan are joined at two junctions kept at different temperatures, an electromotive force (thermo-emf) develops around the loop. This conversion of a temperature difference into a voltage is called the Seebeck effect.',
  },
  {
    id: 2,
    question: 'Why must the cold junction be kept strictly at 0°C in melting crushed ice?',
    answer:
      'Thermo-emf depends on both junction temperatures: E_net = E(t_hot) − E(t_cold). Fixing the cold junction in pure melting crushed ice locks t_cold = 0°C so the formula E = a·t + b·t² has a stable zero reference and does not drift with room temperature.',
  },
  {
    id: 3,
    question: 'What is the Seebeck coefficient (thermoelectric power) S and how is it found from the E vs t graph?',
    answer:
      'The Seebeck coefficient is the rate of change of thermo-emf with temperature: S = dE/dt = a + 2bt (expressed in μV/°C). On the E versus t graph, S at any temperature t is simply the slope of the tangent drawn to the curve at that temperature.',
  },
  {
    id: 4,
    question: 'What is neutral temperature (t_n) of a thermocouple, and how is it related to inversion temperature?',
    answer:
      'For thermocouples whose E vs t curve bends downward (negative b, such as Copper–Iron), thermo-emf rises to a maximum at the neutral temperature t_n = −a / (2b), where the slope S = dE/dt becomes zero. Heating further reduces E until it drops back to zero and reverses polarity at the inversion temperature t_i = 2t_n (for cold junction at 0°C).',
  },
  {
    id: 5,
    question: 'Does a Copper–Constantan thermocouple show a neutral temperature between 0°C and 300°C?',
    answer:
      'No. For Copper–Constantan (Type T), both a (> 0) and b (> 0) are positive in the 0–300°C working range, so E = a·t + b·t² rises smoothly with upward curvature and never reaches a peak or reversal before the wires oxidize. In contrast, a Copper–Iron thermocouple has a clear neutral temperature near 270°C.',
  },
  {
    id: 6,
    question: 'Why is a potentiometer more accurate than a moving-coil millivoltmeter for measuring thermo-emf?',
    answer:
      'A potentiometer is a null-deflection instrument: at balance, zero current flows through the thermocouple loop, so wire and junction resistance cause zero voltage drop (I·r = 0). A regular millivoltmeter draws a small current, which slightly lowers the terminal voltage read across the circuit.',
  },
  {
    id: 7,
    question: 'Why is Constantan paired with Copper instead of another pure metal?',
    answer:
      'Constantan (a 55% Cu – 45% Ni alloy) produces a strong, steady thermo-emf against pure Copper (~40–55 μV/°C across 0–300°C), resists oxidation well up to 300°C, and gives a smooth reproducible curve suitable for lab and industrial temperature measurement.',
  },
  {
    id: 8,
    question: 'Does the thermo-emf depend on the thickness of the wires or intermediate metals in the circuit?',
    answer:
      'No. By the Law of Homogeneous Metals and Law of Intermediate Metals, thermo-emf depends only on the pair of metals and the temperatures of the two junctions—provided any third metal (like solder or brass binding posts) has both its ends at the same uniform temperature.',
  },
];

export const THERMO_EMF_REPORT: LabReportContent = {
  objective:
    'To study the variation of thermo-emf (E) of a Copper–Constantan thermocouple with hot junction temperature (t) up to 300°C while maintaining the cold junction at 0°C, fit E = a·t + b·t², and determine the Seebeck coefficient S = dE/dt.',
  theory: [
    'When two dissimilar conductors—Copper and Constantan—are joined to form a closed loop with their two junctions at different temperatures, a Seebeck thermo-emf E is generated. With the cold junction held fixed at 0°C in melting ice and the hot junction at temperature t (°C), the thermo-emf follows the parabolic Seebeck relation E(t) = a·t + b·t².',
    'Differentiating with respect to temperature yields the Seebeck coefficient (thermoelectric power) S(t) = dE/dt = a + 2b·t, equal to the tangent slope of the E versus t curve. For a standard Copper–Constantan (Type T) thermocouple, a ≈ 38.8 μV/°C and b ≈ 0.038 μV/°C², giving S(100°C) ≈ 46.4 μV/°C.',
    'Thermo-emf can be read directly on a high-impedance digital millivoltmeter or measured with zero-current accuracy using a calibrated low-range slide-wire potentiometer where E = k·l at galvanometer null balance.',
  ],
  formula: 'E = a·t + b·t²  |  S(t) = dE/dt = a + 2b·t  |  E_pot = k·l',
  apparatus: [
    'Copper–Constantan (Type T) thermocouple with twisted/soldered hot and cold junctions insulated in thin glass sleeves',
    'Cold junction reference beaker packed with clean melting crushed ice and distilled water (0°C)',
    'Heated oil/sand bath with electric heater and stirrer capable of reaching 300°C, plus a 0–360°C high-range laboratory thermometer',
    'High-impedance digital millivoltmeter (0–20 mV, 0.01 mV resolution) OR calibrated 100 cm low-range slide-wire potentiometer (k = 0.16 mV/cm) with centre-zero galvanometer and sliding jockey',
  ],
  procedure: [
    'Clean the free copper leads and connect the Copper–Constantan thermocouple to the millivoltmeter (or to the calibrated potentiometer circuit via a sensitive centre-zero galvanometer).',
    'Fill a vacuum flask or beaker with finely crushed clean ice and a little distilled water, and immerse the cold junction deeply inside a thin closed glass tube so it stays fixed at 0°C.',
    'Place the hot junction and the bulb of a 0–360°C thermometer side by side inside the oil or sand bath without letting either touch the hot vessel floor.',
    'Check that when both junctions are at 0°C, the meter reads 0.00 mV (zero offset check).',
    'Switch on the bath heater and raise the hot junction temperature slowly in clean steps (such as 50°C, 100°C, 150°C, 200°C, 250°C, and 300°C), stirring gently before every observation.',
    'At each steady hot junction temperature t, record the thermo-emf E (mV) from the millivoltmeter—or slide the potentiometer jockey until the galvanometer shows zero deflection and compute E = k·l.',
    'Verify periodically that plenty of melting crushed ice surrounds the cold junction so t_cold remains strictly 0°C throughout the run.',
    'Plot thermo-emf E (mV) on the vertical axis against hot junction temperature t (°C) on the horizontal axis, fit E = a·t + b·t², compute the Seebeck coefficient S = dE/dt = a + 2bt at t = 100°C, and find the percentage error against standard Copper–Constantan (~46.4 μV/°C).',
  ],
  discussion: [
    'The smooth upward-curving E versus t plot confirms that Copper–Constantan thermo-emf follows E = a·t + b·t² with both a and b positive across 0–300°C, meaning the Seebeck slope S = dE/dt increases steadily with temperature.',
    'Maintaining the cold junction firmly in melting crushed ice at 0°C prevents room-temperature drift; removing the ice immediately shifts all E readings downward by E(25°C) ≈ 1.0 mV.',
    'Measuring with a null-deflection potentiometer eliminates lead-resistance voltage drop, while minor reading scatter (±0.04 mV) and bath temperature lag explain small percentage deviations from the standard Copper–Constantan value of 46.4 μV/°C at 100°C.',
  ],
  precautions: [
    'COLD JUNCTION AT 0°C IN MELTING ICE: Keep the cold junction immersed continuously in clean, finely crushed melting ice (with a little water) so the reference temperature stays strictly fixed at 0°C throughout the entire experiment.',
    'Place the hot junction and thermometer bulb close together at the same depth in the oil/sand bath and stir gently so both share the exact same temperature.',
    'Heat the oil or sand bath slowly and pause briefly at each temperature step before reading E so thermal lag between the junction and thermometer is avoided.',
    'Do not let the thermocouple wires or thermometer bulb touch the hot bottom or metal walls of the heating vessel.',
    'When using the potentiometer, verify the potential gradient k and adjust the sliding jockey cleanly to exact zero galvanometer deflection without scraping the wire.',
    'Ensure all connecting terminals and binding posts are clean, tight, and kept at uniform room temperature so unwanted parasitic thermo-emfs are not introduced.',
  ],
};

export const THERMOCOUPLE_NEUTRAL_TEXTS = {
  title: 'Thermocouple Calibration and Neutral Temperature',
  subtitle: 'Copper–Iron (Cu–Fe) · Cold Ice (0°C) · E = a·t − b·t² · Peak tₙ & Inversion tᵢ',
  objective:
    'Calibrate a Copper–Iron (Cu–Fe) thermocouple by measuring its thermo-emf (E) from 0°C up to 400°C with the cold junction kept in melting ice (0°C), plot the parabolic E vs t curve, and find the neutral temperature (tₙ) and inversion temperature (tᵢ).',
  apparatusHeading: 'Apparatus Setup (Copper–Iron Calibration Furnace & Ice Reference)',
  tableHeading: 'Observation Table (Thermocouple Calibration Readings up to 400°C)',
  vivaHeading: 'Viva Questions & Answers (Thermocouple Calibration & Neutral Temperature)',
  addReadingButton: 'Add Reading',
  printReportButton: 'Download PDF',
};

export const THERMOCOUPLE_NEUTRAL_VIVA: VivaItem[] = [
  {
    id: 1,
    question: 'What is the neutral temperature (tₙ) of a thermocouple?',
    answer:
      'The neutral temperature tₙ is the hot-junction temperature at which the thermo-emf E reaches its maximum value and the rate of change dE/dt becomes zero. For a Copper–Iron (Cu–Fe) thermocouple following E = a·t − b·t², differentiating gives tₙ = a / (2b) ≈ 270°C.',
  },
  {
    id: 2,
    question: 'What is the inversion temperature (tᵢ), and how is it related to neutral temperature?',
    answer:
      'The inversion temperature tᵢ is the higher hot-junction temperature at which the thermo-emf drops back to zero and reverses sign. Because the E vs t curve is a symmetric parabola, the neutral temperature sits exactly midway between the cold junction temperature t_c and inversion temperature: tₙ = (t_c + tᵢ) / 2, so when t_c = 0°C, tᵢ = 2tₙ (about 540°C for Cu–Fe).',
  },
  {
    id: 3,
    question: 'Does the neutral temperature depend on the cold junction temperature?',
    answer:
      'No. The neutral temperature tₙ is a fixed property of the pair of metals alone (about 270°C for Copper–Iron) and does NOT change when the cold junction temperature t_c changes. However, the inversion temperature tᵢ = 2tₙ − t_c DOES depend on t_c.',
  },
  {
    id: 4,
    question: 'Why is Copper–Iron (Cu–Fe) used here instead of Copper–Constantan to demonstrate neutral temperature?',
    answer:
      'A Copper–Iron thermocouple has a clear, well-known neutral temperature near 270°C that is easily reached in a laboratory furnace (0–400°C). By contrast, Copper–Constantan (Type T) rises monotonically across 0–400°C and does not exhibit a neutral peak in this temperature range.',
  },
  {
    id: 5,
    question: 'Why must you record readings beyond the maximum thermo-emf before finding tₙ?',
    answer:
      'Near the peak the parabola flattens out (dE/dt ≈ 0). Taking measurements only on the rising branch gives poor curvature accuracy, whereas recording points on both sides of the peak (rising and falling up to 400°C) locks in the exact vertex tₙ = a / (2b).',
  },
  {
    id: 6,
    question: 'What happens to the thermoelectric power (Seebeck coefficient S = dE/dt) as t crosses tₙ?',
    answer:
      'From E = a·t − b·t², thermoelectric power is S = dE/dt = a − 2bt. Below tₙ, S is positive (E rises); at t = tₙ, S equals zero (horizontal tangent at the maximum); above tₙ, S becomes negative (E decreases toward zero at tᵢ).',
  },
  {
    id: 7,
    question: 'How is a calibration curve used to measure an unknown temperature, and what is its practical limit?',
    answer:
      'To calibrate an unknown temperature, measure the thermocouple emf E and read the matching temperature from the E vs t curve. Because a parabola gives the same E at two temperatures—one below tₙ and one above tₙ—a thermocouple thermometer is normally used only on the rising branch well below tₙ.',
  },
  {
    id: 8,
    question: 'Why must the cold junction be kept in melting crushed ice at 0°C throughout the experiment?',
    answer:
      'Keeping the cold junction strictly at 0°C fixes the zero point of the calibration curve so E = a·t − b·t² passes cleanly through (0, 0), prevents room-temperature drift in E, and ensures the simple inversion relation tᵢ = 2tₙ holds accurately.',
  },
];

export const THERMOCOUPLE_NEUTRAL_REPORT: LabReportContent = {
  objective:
    'To calibrate a Copper–Iron (Cu–Fe) thermocouple over 0°C–400°C with the cold junction kept in melting ice (0°C), plot the parabolic thermo-emf E versus temperature t curve, and determine the neutral temperature (tₙ) and inversion temperature (tᵢ).',
  theory: [
    'When Copper and Iron (Cu–Fe) form a closed thermocouple loop with the cold junction fixed at 0°C in melting ice and the hot junction heated to temperature t (°C), the thermo-emf follows a downward-opening parabola: E(t) = a·t − b·t².',
    'As the hot junction temperature increases from 0°C, E rises steadily to a peak value E_max (≈ 1.90 mV) at the neutral temperature tₙ where the slope dE/dt = a − 2bt = 0, giving tₙ = a / (2b). For a standard Copper–Iron thermocouple, tₙ ≈ 270°C.',
    'Heating beyond tₙ causes E to decrease symmetrically until it falls back to zero and reverses polarity at the inversion temperature tᵢ = a / b = 2tₙ (about 540°C when t_c = 0°C). Recording at least 5 observations spanning both the rising branch and the falling branch beyond the maximum allows an accurate parabolic fit of a, b, tₙ, and tᵢ.',
  ],
  formula: 'E = a·t − b·t²  |  tₙ = a / (2b)  |  tᵢ = 2tₙ  |  E_max = a² / (4b)',
  apparatus: [
    'Copper–Iron (Cu–Fe) thermocouple with insulated high-temperature hot junction and glass-sleeved cold junction',
    'Vacuum flask or beaker filled with clean melting crushed ice and distilled water to hold the cold junction at 0°C',
    'High-temperature sand bath / electric heating furnace (0–400°C) with 0–450°C high-range thermometer',
    'Precision millivoltmeter (0–2.5 mV) OR calibrated 100 cm low-range slide-wire potentiometer (k = 0.025 mV/cm) with centre-zero galvanometer and sliding jockey',
  ],
  procedure: [
    'Connect the Copper–Iron (Cu–Fe) thermocouple to the millivoltmeter (or to the calibrated potentiometer circuit via a sensitive centre-zero galvanometer) and verify all binding posts are tight.',
    'Pack finely crushed pure ice with a small amount of distilled water into the cold-junction flask and immerse the cold junction deeply so its temperature stays fixed at 0°C throughout the experiment.',
    'Place the hot junction and the bulb of the 0–450°C high-range thermometer side by side at the centre of the sand bath / electric furnace.',
    'Check that at 0°C (both junctions in ice), the meter reads 0.000 mV.',
    'Heat the hot junction gradually in clean steps (for example 50°C, 100°C, 150°C, 200°C, 250°C, 300°C, 350°C, and 400°C), pausing at each step until the temperature stabilizes.',
    'At each steady temperature t, record thermo-emf E (mV) from the millivoltmeter—or balance the potentiometer jockey to zero galvanometer deflection and compute E = k·l.',
    'Continue heating well past the peak so that at least two readings clearly fall on the downward branch (such as 300°C, 350°C, and 400°C), while verifying that melting ice remains around the cold junction.',
    'Plot E (mV) against t (°C) to obtain the calibration parabola, fit E = a·t − b·t², determine the neutral temperature tₙ = a / (2b) at the maximum, compute the inversion temperature tᵢ = 2tₙ, and calculate the percentage error against standard Copper–Iron tₙ ≈ 270°C.',
  ],
  discussion: [
    'The measured Copper–Iron (Cu–Fe) observations form a smooth downward-opening parabola E = a·t − b·t²: thermo-emf rises from 0 mV at 0°C to a maximum E_max (≈ 1.90 mV) near the neutral temperature (~270°C) and then clearly falls across 300°C–400°C.',
    'Recording readings beyond the maximum is essential for accurate calibration because points on both sides of the vertex tightly constrain the quadratic curvature b and neutral temperature tₙ = a / (2b).',
    'Keeping the cold junction packed in melting ice at 0°C throughout the run avoids room-temperature baseline drift, keeping the measured neutral temperature close to the standard 270°C value.',
  ],
  precautions: [
    'COLD JUNCTION IN ICE THROUGHOUT: Keep the cold junction immersed continuously in clean, finely crushed melting ice at 0°C from start to finish; replenish ice as it melts so the reference temperature never drifts toward room air.',
    'Take at least 5 steady readings spanning both below and well beyond the maximum thermo-emf (up to 350°C–400°C) so the parabolic vertex tₙ is determined accurately.',
    'Use a high-temperature sand bath or electric furnace and a 0–450°C thermometer—never use a 0–110°C mercury thermometer when heating toward 400°C.',
    'Place the hot junction and thermometer bulb close together at the same depth in the heating bath and avoid touching the hot furnace wall or bottom.',
    'Heat gradually and pause briefly before recording each E value so thermal lag between the thermocouple bead and thermometer is minimized.',
    'In potentiometer mode, balance the centre-zero galvanometer strictly to 0.00 div without scraping the jockey along the calibrated wire, and keep all room terminals at uniform temperature.',
  ],
};

export const LINEAR_EXPANSION_TEXTS = {
  title: 'Coefficient of Linear Expansion',
  subtitle: 'Steam Jacket · Micrometer / Spherometer · α = ΔL / (L₀·ΔT)',
  objective:
    'Measure the linear thermal expansion (ΔL) of a metal rod (Copper, Brass, Iron, or Aluminium) heated inside a steam jacket using a micrometer screw or spherometer, plot ΔL against temperature rise ΔT, and determine the coefficient of linear expansion (α) from the graph slope.',
  apparatusHeading: 'Apparatus Setup (Steam Jacket, Metal Rod & Micrometer / Spherometer)',
  tableHeading: 'Observation Table (Thermal Expansion Readings)',
  vivaHeading: 'Viva Questions & Answers (Coefficient of Linear Expansion)',
  addReadingButton: 'Add Reading',
  printReportButton: 'Download PDF',
};

export const LINEAR_EXPANSION_VIVA: VivaItem[] = [
  {
    id: 1,
    question: 'What is the coefficient of linear expansion (α) of a solid?',
    answer:
      'The coefficient of linear expansion α is the fractional increase in length of a solid rod per degree Celsius (or kelvin) rise in temperature: α = ΔL / (L₀ · ΔT). Its SI unit is K⁻¹ or °C⁻¹.',
  },
  {
    id: 2,
    question: 'Why must we wait for a steady temperature before measuring the expansion ΔL?',
    answer:
      'While steam or hot water is still warming the jacket, the rod has not yet reached thermal equilibrium with the thermometer. Recording ΔL early underestimates the true expansion and bends the ΔL vs ΔT line downward.',
  },
  {
    id: 3,
    question: 'Why is a micrometer screw or spherometer used instead of an ordinary metre scale to measure ΔL?',
    answer:
      'For a 1 metre metal rod heated by 75°C, the total expansion is only about 0.9 to 1.7 mm. An ordinary scale (least count 1 mm) cannot measure this accurately, whereas a micrometer screw or spherometer (least count 0.01 mm) resolves tiny length changes cleanly.',
  },
  {
    id: 4,
    question: 'Why should we back off the micrometer screw before heating the metal rod?',
    answer:
      'If the screw tip remains pressed tightly against the rod while it heats up, the expanding metal will push against the rigid frame, bend the rod, or damage the fine micrometer threads. Always back off the screw first, then bring it gently into light contact after steady temperature is reached.',
  },
  {
    id: 5,
    question: 'How does an electrical contact indicator (lamp or bell) improve accuracy in Pullinger’s apparatus?',
    answer:
      'By wiring a low-voltage cell and indicator lamp across the rod and micrometer tip, the lamp lights at the exact instant of gentle metallic touch without compressing the rod or introducing hand-pressure errors.',
  },
  {
    id: 6,
    question: 'How is α obtained from the ΔL versus ΔT graph, and why is the slope method better than a single reading?',
    answer:
      'Since ΔL = (α · L₀) · ΔT, plotting ΔL on the vertical axis against ΔT on the horizontal axis yields a straight line of slope m = d(ΔL)/d(ΔT) = α · L₀, so α = m / L₀. Using the best-fit slope across multiple temperatures averages out random errors and cancels any fixed zero-offset error in the screw.',
  },
  {
    id: 7,
    question: 'How are linear (α), superficial (β), and cubical (γ) expansion coefficients related for an isotropic solid?',
    answer:
      'For a uniform isotropic metal, area expands at twice the linear rate and volume expands at three times the linear rate: β ≈ 2α and γ ≈ 3α, or α : β : γ = 1 : 2 : 3.',
  },
  {
    id: 8,
    question: 'What is backlash error in a micrometer screw or spherometer, and how do you avoid it?',
    answer:
      'Backlash error is the slight play between worn screw threads when rotation direction is reversed. To avoid it, always approach the rod contact point by turning the screw smoothly in the same direction (inward) without oscillating back and forth.',
  },
];

export const LINEAR_EXPANSION_REPORT: LabReportContent = {
  objective:
    'To determine the coefficient of linear expansion (α) of a metal rod (Copper, Brass, Iron, or Aluminium) by measuring its expansion ΔL at steady temperature rises ΔT inside a steam jacket using a micrometer screw or spherometer.',
  theory: [
    'When a solid metal rod of initial length L₀ at room temperature T₁ is heated uniformly to a higher steady temperature T₂ (temperature rise ΔT = T₂ − T₁), the increased thermal vibration of atoms increases the mean interatomic spacing, causing the rod to lengthen by ΔL.',
    'Over ordinary laboratory temperature ranges, the linear expansion ΔL is directly proportional to both the original length L₀ and the temperature rise ΔT: ΔL = α · L₀ · ΔT, where α is the coefficient of linear expansion of the metal (in °C⁻¹ or K⁻¹).',
    'Rearranging gives α = ΔL / (L₀ · ΔT). Plotting measured expansion ΔL against temperature rise ΔT gives a straight line through the origin with slope m = d(ΔL)/d(ΔT) = α · L₀. Dividing the graph slope by the original rod length L₀ yields α cleanly and eliminates constant zero-offset errors.',
  ],
  formula: 'α = ΔL / (L₀ · ΔT)  |  Slope m = d(ΔL)/d(ΔT)  |  α = m / L₀',
  apparatus: [
    'Pullinger’s steam jacket apparatus enclosing a uniform metal test rod (Copper, Brass, Iron, or Aluminium) with one fixed end and one free expanding end',
    'Precision micrometer screw head or spherometer (least count 0.01 mm) mounted rigidly on the frame at the free end of the rod',
    'Low-voltage electrical contact indicator circuit (lamp/buzzer) to detect gentle metallic touch cleanly',
    'Steam generator / controlled hot-water circulator with rubber inlet and condensate outlet tubes',
    'Two calibrated 0–110°C laboratory thermometers inserted into the steam jacket ports and a metre scale for measuring initial rod length L₀',
  ],
  procedure: [
    'Measure the initial length L₀ of the clean, dry metal rod at room temperature using a metre scale (repeat 3 times and take the mean).',
    'Mount the rod inside the cylindrical steam jacket with one end seated firmly against the fixed stop and the other end free to expand.',
    'Record the initial steady room temperature T₁ from the jacket thermometer and note the least count (0.01 mm) of the micrometer screw or spherometer.',
    'Turn the micrometer or spherometer screw gently until the contact indicator just lights up at room temperature T₁, record the zero reference reading, and then back the screw out safely so the rod can expand freely.',
    'Pass controlled hot water or continuous steam through the jacket and watch the thermometer rise. Wait until the thermometer holds a completely steady temperature T₂ for at least 2–3 minutes.',
    'Advance the micrometer or spherometer screw smoothly in one direction until the contact indicator lights up cleanly without forcing the screw; record the expansion ΔL (mm) and temperature rise ΔT = T₂ − T₁.',
    'Repeat for at least 3 to 5 different steady temperatures up to the steam point (100°C), backing off the screw before each heating step.',
    'Plot expansion ΔL (mm) against temperature rise ΔT (°C), find the best-fit straight-line slope m = d(ΔL)/d(ΔT), calculate α = m / L₀, and determine the percentage error against the standard coefficient for the chosen metal.',
  ],
  discussion: [
    'The measured observations lie tightly along a straight line passing through the origin on the ΔL versus ΔT graph, directly confirming Hooke-like linear thermal expansion ΔL = α·L₀·ΔT.',
    'Computing α from the best-fit slope m = d(ΔL)/d(ΔT) averages out small reading scatter (±0.01 mm micrometer least count and thermometer parallax) and removes any constant zero-offset error at room temperature.',
    'Waiting for thermal equilibrium before advancing the screw—and using gentle electrical contact detection—prevents both thermal lag under-readings and mechanical compression of the rod end.',
  ],
  precautions: [
    'WAIT FOR STEADY TEMPERATURE: Never measure ΔL while the jacket temperature is still climbing; wait until the thermometer stays completely steady so the entire metal rod reaches uniform temperature.',
    'DO NOT TOUCH THE HOT ROD OR STEAM JACKET: Steam at 100°C and the heated metal rod can cause severe burns. Always handle hot fittings with heat-proof cloth or tongs and keep hands away from the steam exhaust.',
    'Back off the micrometer or spherometer screw well before increasing the temperature so the expanding rod is never jammed against the screw tip.',
    'Turn the micrometer or spherometer screw gently in a single direction up to light electrical contact only—avoid reversing back and forth (backlash error) and never over-tighten.',
    'Ensure the fixed end of the rod rests squarely against the solid stop and does not slip during heating.',
    'Keep the steam jacket condensate drain clear so water does not pool unevenly around the rod, and read all thermometers and circular scales at eye level.',
  ],
};

export const SPECIFIC_HEAT_TEXTS = {
  title: 'Specific Heat of a Solid by Method of Mixtures',
  subtitle: 'Calorimeter & Steam Heater · s = (m_w + W)·s_w·(θ − θ₁) / [m_m·(θ₂ − θ)]',
  objective:
    'Determine the specific heat capacity (s) of a solid metal (Copper, Brass, Iron, or Aluminium) by dropping heated metal pieces into cold water inside a copper calorimeter, recording the steady equilibrium temperature (θ), plotting θ against metal mass (m_m), and computing s with percentage error.',
  apparatusHeading: 'Apparatus Setup (Steam Heater, Insulated Calorimeter, Stirrer & Thermometer)',
  tableHeading: 'Observation Table (Method of Mixtures Calorimetry Readings)',
  vivaHeading: 'Viva Questions & Answers (Specific Heat by Method of Mixtures)',
  addReadingButton: 'Add Reading',
  printReportButton: 'Download PDF',
};

export const SPECIFIC_HEAT_VIVA: VivaItem[] = [
  {
    id: 1,
    question: 'What is the principle of calorimetry (Method of Mixtures)?',
    answer:
      'When a hot body is mixed with a colder body inside a well-insulated calorimeter with no heat lost to the surroundings, Heat lost by the hot solid equals Heat gained by the cold water plus calorimeter and stirrer: m_m · s · (θ₂ − θ) = (m_w + W) · s_w · (θ − θ₁).',
  },
  {
    id: 2,
    question: 'What is the water equivalent (W) of a calorimeter?',
    answer:
      'The water equivalent W is the mass of pure water that absorbs or releases the same quantity of heat for a 1°C temperature change as the calorimeter vessel and stirrer together: W = (m_c · s_c) / s_w (expressed in grams or kilograms).',
  },
  {
    id: 3,
    question: 'Why must the hot metal pieces be transferred into the calorimeter as quickly as possible?',
    answer:
      'During transfer through room air, the hot solid rapidly loses heat by radiation and convection. A quick, smooth transfer prevents its temperature from dropping below θ₂ before it enters the water, avoiding an underestimated specific heat s.',
  },
  {
    id: 4,
    question: 'Why must we stir the water gently and continuously after dropping the hot metal?',
    answer:
      'Gentle stirring spreads heat uniformly through the water and calorimeter so the thermometer reads the true equilibrium temperature θ quickly without splashing water out or generating extra frictional heat.',
  },
  {
    id: 5,
    question: 'What is radiation correction in calorimetry, and why is it needed?',
    answer:
      'While the calorimeter warms up from θ₁ to θ, it radiates some heat to the cooler room air, making the observed peak temperature θ slightly lower than the ideal insulated value. Radiation correction (using Newton’s law of cooling on the cooling curve after mixing, or by starting with water cooled slightly below room temperature by half the expected rise) adds back this tiny heat loss Δθ_rad.',
  },
  {
    id: 6,
    question: 'Why is the calorimeter vessel made of thin polished copper and placed inside a wooden jacket with cotton?',
    answer:
      'Thin copper has low heat capacity and high thermal conductivity so it reaches water temperature quickly, while the polished outer surface reduces heat loss by radiation and the cotton-lined wooden jacket blocks conduction and air currents.',
  },
  {
    id: 7,
    question: 'Why do we use several small dry metal pieces instead of one large wet solid block?',
    answer:
      'Small metal pieces have a larger surface-area-to-volume ratio so they heat evenly in the steam heater and share their heat quickly with the water. Keeping them dry in a Regnault steam chamber ensures no hot condensed water (which has huge specific heat) drips into the calorimeter.',
  },
  {
    id: 8,
    question: 'Why does the graph of final temperature θ against metal mass m_m rise steeply at first and curve gently afterward?',
    answer:
      'From θ = [(m_w + W)s_w θ₁ + m_m s θ₂] / [(m_w + W)s_w + m_m s], increasing m_m pushes θ upward toward θ₂, but each additional gram of metal has a smaller temperature drop (θ₂ − θ) available, producing a smooth upward curve approaching θ₂ asymptotically.',
  },
];

export const SPECIFIC_HEAT_REPORT: LabReportContent = {
  objective:
    'To determine the specific heat capacity (s) of a given metal solid (Copper, Brass, Iron, or Aluminium) using the Method of Mixtures in a copper calorimeter.',
  theory: [
    'When a known mass m_m of hot metal pieces at steady temperature θ₂ is transferred quickly into a copper calorimeter of water equivalent W containing mass m_w of cold water at initial temperature θ₁, heat flows from the hot solid to the water and calorimeter until the mixture settles at a common steady equilibrium temperature θ.',
    'Assuming negligible heat exchange with the surroundings: Heat lost by the hot solid = Heat gained by water and calorimeter, giving m_m · s · (θ₂ − θ) = (m_w + W) · s_w · (θ − θ₁).',
    'Solving for specific heat gives s = [(m_w + W) · s_w · (θ − θ₁)] / [m_m · (θ₂ − θ)], where s_w = 4186 J/(kg·K) in SI units (or s_w = 1 cal/(g·°C) in CGS units, where s_cal = (m_w + W)(θ − θ₁) / [m_m(θ₂ − θ)]). Plotting equilibrium temperature θ against metal mass m_m verifies smooth thermal mixing across multiple trials.',
  ],
  formula: 's = (m_w + W)·s_w·(θ − θ₁) / [m_m·(θ₂ − θ)]  |  s_w = 4186 J/(kg·K)',
  apparatus: [
    'Polished copper calorimeter with matching copper stirrer, insulated wooden outer jacket, and slotted lid',
    'Regnault steam heater (hypsometer) with boiler to heat dry solid pieces uniformly to steady temperature θ₂',
    'Clean dry metal pieces (Copper, Brass, Iron, or Aluminium) weighed on a digital or physical balance',
    'Two calibrated 0–110°C thermometers (least count 0.1°C for calorimeter water, 0.5°C for steam heater)',
    'Distilled water and heat-proof tongs/thread for rapid, splash-free transfer',
  ],
  procedure: [
    'Weigh the clean, dry copper calorimeter with stirrer (mass m_c) to determine its water equivalent W = m_c · s_c / s_w.',
    'Fill the calorimeter roughly two-thirds full with cool distilled water, weigh again to find water mass m_w, and seat it inside the cotton-lined wooden insulating jacket.',
    'Weigh a chosen mass m_m of dry metal pieces (such as 40 g, 80 g, 120 g, or 160 g) and suspend them inside the dry inner chamber of the steam heater.',
    'Pass steam steadily through the outer heater jacket until the heater thermometer reads a steady hot temperature θ₂ (such as 100°C) for several minutes.',
    'Stir the cold calorimeter water gently and record its steady initial temperature θ₁ to the nearest 0.1°C.',
    'Transfer the hot metal pieces as quickly and smoothly as possible into the calorimeter without splashing water out, then immediately close the slotted lid.',
    'Stir the mixture gently and continuously while watching the calorimeter thermometer; record the highest steady equilibrium temperature θ.',
    'Repeat with at least 3 different masses m_m of the same metal (keeping fresh water at θ₁), calculate s for each trial, plot final temperature θ against metal mass m_m, and compute the mean specific heat s and percentage error.',
  ],
  discussion: [
    'Across increasing metal masses m_m, the measured equilibrium temperature θ rises smoothly along the predicted calorimetry curve, confirming conservation of thermal energy in the mixture.',
    'Averaging specific heat s over at least three distinct metal masses reduces random 0.1°C thermometer reading scatter and yields close agreement with the standard metal value.',
    'In real laboratory runs, transferring the hot metal swiftly, stirring gently with the lid closed, and applying a small radiation correction (or starting slightly below room temperature) keeps heat losses to the room minimal.',
  ],
  precautions: [
    'TRANSFER METAL QUICKLY: Move the hot solid from the steam heater into the calorimeter in one swift, smooth motion without splashing so minimal heat escapes to the air.',
    'STIR GENTLY AND CONTINUOUSLY: Stir the water softly after dropping the solid so heat spreads evenly without splashing droplets or creating frictional heat.',
    'Keep the solid completely dry inside the steam chamber so no hot condensed steam droplets fall into the calorimeter water.',
    'Keep the calorimeter inside its cotton-lined wooden insulating box with the lid closed throughout mixing to minimize radiation and convection losses.',
    'Do not let the thermometer bulb touch the hot metal pieces at the bottom or the copper walls of the calorimeter; read both thermometers at eye level.',
    'Avoid touching the steam heater or hot metal pieces with bare fingers; always use tongs or an insulated handle.',
  ],
};










