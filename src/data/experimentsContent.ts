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
    'Repeat measurements at the fixed drilled holes 5 cm apart: ℓ = 15, 20, 25, 30, 35, and 40 cm on both sides of the CG (above and below CG).',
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

export const OHMS_LAW_TEXTS = {
  title: "Verification of Ohm's Law",
  subtitle: '',
  objective:
    "To verify Ohm's Law (V = I · R) by measuring the potential difference V across a selectable resistor for several current values I adjusted with a rheostat, and to determine the resistance R from both R = V / I and the slope of the V versus I straight-line graph through the origin.",
  apparatusHeading:
    'Labelled Apparatus & Circuit Setup (DC Supply, Plug Key, Rheostat, Series Ammeter, Test Resistor & Parallel Voltmeter)',
  tableHeading: "Observation Table (Ohm's Law Voltage and Current Readings)",
  vivaHeading: "Viva Questions & Answers (Verification of Ohm's Law)",
  addReadingButton: 'Add Reading',
  printReportButton: 'Download PDF',
};

export const OHMS_LAW_VIVA: VivaItem[] = [
  {
    id: 1,
    question: "State Ohm's Law and mention the physical condition required for it to hold.",
    answer:
      "Ohm's Law states that the electric current I flowing through a metallic conductor is directly proportional to the potential difference V applied across its ends (V = I · R), provided the temperature and other physical conditions of the conductor remain constant.",
  },
  {
    id: 2,
    question: 'Why must the ammeter be connected in series and the voltmeter in parallel across the resistor?',
    answer:
      'An ammeter has very low internal resistance so placing it in series lets the full circuit current pass through it with almost no voltage drop. A voltmeter has very high internal resistance so placing it in parallel across the resistor measures the potential difference V while drawing negligible bypass current.',
  },
  {
    id: 3,
    question: 'What is the role of the sliding rheostat in this experiment?',
    answer:
      'The rheostat introduces an adjustable series resistance R_h into the circuit. Moving its sliding wiper smoothly varies the total circuit resistance, letting us obtain several distinct pairs of current I and voltage V across the same test resistor.',
  },
  {
    id: 4,
    question: 'What does the shape and slope of the V versus I graph represent?',
    answer:
      "For an ohmic conductor at steady temperature, the V (y-axis) versus I (x-axis) graph is a straight line passing through the origin (0, 0), directly confirming V ∝ I. Its slope ΔV / ΔI equals the electrical resistance R of the conductor in ohms (Ω).",
  },
  {
    id: 5,
    question: 'Why must excessive current and long continuous current flow be avoided?',
    answer:
      'Passing a high current produces Joule heat (P = I²R) that raises the temperature of the resistor wire. Because metallic resistance increases with temperature, heating bends the V vs I graph upward away from a straight line and causes error in R.',
  },
  {
    id: 6,
    question: 'Why are standard laboratory resistance coils made of alloys like manganin or constantan instead of pure copper?',
    answer:
      'Manganin and constantan have high electrical resistivity (making compact coils easy to wind) and a very small temperature coefficient of resistance, so their resistance R stays nearly constant even if slight warming occurs.',
  },
  {
    id: 7,
    question: 'What happens if the battery polarity is reversed when using analog moving-coil meters?',
    answer:
      'Analog moving-coil ammeters and voltmeters are polarity-sensitive. Reversing the positive (+) and negative (−) leads pushes the pointer backward against the zero stop pin, which prevents reading and can bend the delicate needle.',
  },
  {
    id: 8,
    question: 'Give two examples of non-ohmic devices that do not obey Ohm’s Law.',
    answer:
      'Semiconductor p–n junction diodes and filament lamps (or thermistors) are non-ohmic: their V vs I curves are nonlinear because their effective resistance changes strongly with applied voltage or temperature.',
  },
];

export const OHMS_LAW_REPORT: LabReportContent = {
  objective:
    "To verify Ohm's Law (V = I · R) for a metallic test resistor by varying circuit current with a rheostat, verifying that V / I stays constant, and finding the resistance R from the slope of the V versus I graph.",
  theory: [
    "According to Ohm's Law, at constant temperature and physical state, the potential difference V across the ends of a metallic conductor is directly proportional to the steady current I flowing through it: V ∝ I, or V = I · R.",
    'The proportionality constant R = V / I is the electrical resistance of the conductor, measured in ohms (1 Ω = 1 V / 1 A).',
    'When measured potential difference V (in volts) is plotted on the y-axis against current I (in amperes) on the x-axis, an ohmic resistor produces a straight line passing through the origin (0, 0). The slope ΔV / ΔI of this line gives the resistance R directly.',
  ],
  formula: 'V = I · R  |  R = V / I = Slope (ΔV / ΔI)',
  apparatus: [
    '6 V DC battery eliminator or steady DC power supply',
    'One-way brass plug key (switch K) and clean insulated connecting wires',
    'Sliding wire rheostat (0–60 Ω) for varying circuit current smoothly',
    'Low-resistance DC ammeter (connected in series) and high-resistance DC voltmeter (connected in parallel)',
    'Selectable ohmic test resistor coils (Coil A, Coil B, Coil C, or Coil D)',
  ],
  procedure: [
    'Inspect both the DC ammeter and DC voltmeter with power disconnected, note their least counts, and check that both needles rest cleanly at zero.',
    'With the plug key open, wire the DC battery, plug key, sliding rheostat (using one lower terminal and the upper sliding terminal), DC ammeter, and chosen test resistor coil in one neat series loop.',
    'Connect the DC voltmeter in parallel across the two terminals of the test resistor, ensuring positive (+) meter terminals face the positive battery side.',
    'Set the rheostat wiper near the high-resistance end before closing the plug key so the initial current starts small and safe.',
    'Insert the plug key firmly and confirm both meters deflect smoothly forward.',
    'Read the ammeter current I (A) and voltmeter potential difference V (V) squarely at eye level to avoid parallax error, and record the pair in the observation table.',
    'Shift the rheostat slider in steps to record at least 3 to 6 distinct (I, V) pairs across a clear range; open the plug key briefly between high-current readings so the resistor coil does not overheat.',
    'Calculate R = V / I for each reading, plot V (y-axis) against I (x-axis), fit the straight line through the origin (0, 0), and compare the graph slope R = ΔV / ΔI and mean resistance R against the standard coil value.',
  ],
  discussion: [
    'Across distinct rheostat settings, the ratio V / I remains nearly constant and the measured (I, V) points lie tightly along a straight line through the origin (0, 0), verifying Ohm’s Law.',
    'Determining resistance from the zero-intercept slope ΔV / ΔI averages out small voltmeter and ammeter reading fluctuations across the full measurement range.',
    'Keeping currents moderate and opening the plug key between readings minimizes Joule heating (P = I²R) so the metallic coil maintains a steady temperature and constant resistance.',
  ],
  precautions: [
    'AVOID HEATING AT HIGH CURRENT: Do not pass excessive current through the resistor coil for long intervals. Joule heating (P = I²R) raises the wire temperature and increases its resistance, making the V vs I graph curve away from a straight line. Open the plug key between readings whenever current is high.',
    'Check meter polarity before closing the key: always wire positive (+) terminals of both the ammeter and voltmeter toward the positive (+) side of the DC battery.',
    'Connect the ammeter strictly in series with the test resistor and the voltmeter strictly in parallel across the resistor terminals.',
    'Start each trial with the rheostat set to a higher resistance and decrease it gradually so the ammeter is never overloaded.',
    'Tighten all binding-post screws and wire terminals cleanly so loose contacts do not introduce extra contact resistance.',
    'Read both analog meter pointers straight on at eye level to eliminate parallax error, and verify zero error before starting.',
  ],
};

export const KIRCHHOFFS_LAWS_TEXTS = {
  title: "Verification of Kirchhoff's Laws",
  subtitle: '',
  objective:
    "To verify Kirchhoff's Current Law (Junction Rule: I₁ = I₂ + I₃) and Kirchhoff's Voltage Law (Loop Rule: ΣV = 0 in each closed loop) in a two-loop DC circuit containing two batteries and three selectable resistors across at least three distinct settings.",
  apparatusHeading:
    'Labelled Two-Loop Circuit Setup (Batteries E₁ & E₂, Resistors R₁, R₂, R₃, Branch Ammeters A₁, A₂, A₃ & Voltmeter Drops)',
  tableHeading: "Observation Table (Branch Currents I₁, I₂, I₃ and Loop Voltages)",
  vivaHeading: "Viva Questions & Answers (Verification of Kirchhoff's Laws)",
  addReadingButton: 'Add Reading',
  printReportButton: 'Download PDF',
};

export const KIRCHHOFFS_LAWS_VIVA: VivaItem[] = [
  {
    id: 1,
    question: "State Kirchhoff's Current Law (Junction Rule) and name the conservation law it expresses.",
    answer:
      "Kirchhoff's Current Law (KCL) states that the algebraic sum of currents meeting at any electrical junction is zero (sum of currents entering equals sum of currents leaving, I₁ = I₂ + I₃). It is a direct consequence of the conservation of electric charge, since charge cannot pile up at a steady node.",
  },
  {
    id: 2,
    question: "State Kirchhoff's Voltage Law (Loop Rule) and name the conservation law it expresses.",
    answer:
      "Kirchhoff's Voltage Law (KVL) states that the algebraic sum of all electromotive forces and potential drops around any closed circuit loop is zero (ΣV = 0). It expresses the conservation of energy: a charge returning to its starting point has zero net change in electric potential energy.",
  },
  {
    id: 3,
    question: 'Why must the three ammeters A₁, A₂, and A₃ have very low internal resistance?',
    answer:
      'Each ammeter sits in series with a branch resistor. If an ammeter had noticeable internal resistance, it would alter the branch current itself and introduce an unmeasured voltage drop that makes the measured loop sum deviate from zero.',
  },
  {
    id: 4,
    question: 'Why must the voltmeter used to measure V₁, V₂, and V₃ have very high internal resistance?',
    answer:
      'A voltmeter is connected in parallel across each resistor. High internal resistance ensures it draws negligible bypass current, leaving branch currents I₁, I₂, and I₃ undisturbed while reading the true potential difference across the resistor.',
  },
  {
    id: 5,
    question: 'How do you assign signs (+ or −) when summing voltages around a closed loop?',
    answer:
      'Choose a travel direction (such as clockwise) around the loop. Moving across a resistor in the direction of current gives a potential drop (−IR); moving against current gives a rise (+IR). Crossing a battery from negative (−) to positive (+) gives a rise (+E), while from positive (+) to negative (−) gives a drop (−E).',
  },
  {
    id: 6,
    question: 'What does it mean if a plotted point on the I₁ versus (I₂ + I₃) graph lies squarely on the y = x line?',
    answer:
      'Every point lying on the 45-degree line y = x satisfies I₁ = I₂ + I₃ directly, confirming visually across all tested circuit settings that the current entering Junction B equals the sum of currents leaving Junction B.',
  },
  {
    id: 7,
    question: 'Why is the measured algebraic sum of voltages in a loop sometimes ±0.02 V instead of exactly 0.00 V?',
    answer:
      'Small finite meter least counts, slight wire and contact resistances at binding posts, minor battery internal resistance, and parallax reading errors create tiny ±0.01–0.03 V residuals, typically well below 1–2% percentage difference.',
  },
  {
    id: 8,
    question: 'If battery E₂ were made larger than the junction potential V_B, what would happen to branch current I₃?',
    answer:
      'Current I₃ would reverse direction and flow from Battery E₂ toward Junction B instead of away from it. KCL would still hold with exact algebraic signs: both I₁ and |I₃| would enter Junction B and sum to I₂ leaving through R₂.',
  },
];

export const KIRCHHOFFS_LAWS_REPORT: LabReportContent = {
  objective:
    "To verify Kirchhoff's Current Law (I₁ = I₂ + I₃ at a junction) and Kirchhoff's Voltage Law (ΣV = 0 around each closed loop) in a two-loop DC circuit with two batteries and three selectable resistors.",
  theory: [
    "Kirchhoff's Current Law (KCL) follows from conservation of electric charge: at Junction B where three branches meet, the current entering equals the sum of currents leaving, giving I₁ = I₂ + I₃.",
    "Kirchhoff's Voltage Law (KVL) follows from conservation of energy: tracing any closed loop back to its starting point yields zero net potential change (ΣV = 0). In Loop 1 (left loop with E₁, R₁, R₂): +E₁ − V₁ − V₂ = 0. In Loop 2 (right loop with shared R₂, R₃, E₂): +V₂ − V₃ − E₂ = 0.",
    'Plotting measured entering current I₁ (y-axis) against leaving current sum I₂ + I₃ (x-axis) across at least three distinct circuit configurations places all points tightly on the y = x reference line, while computing percentage differences quantifies agreement with both laws.',
  ],
  formula: 'KCL: I₁ = I₂ + I₃   |   Loop 1: E₁ − V₁ − V₂ = 0   |   Loop 2: V₂ − V₃ − E₂ = 0',
  apparatus: [
    'Two steady DC battery supplies / eliminators: E₁ (8–12 V) and E₂ (1.5–3.0 V)',
    'Three selectable known wire-wound resistors: R₁ (10–20 Ω), R₂ (20–40 Ω), and R₃ (15–35 Ω)',
    'Three low-resistance DC ammeters (A₁, A₂, A₃) connected in series in the three branches',
    'One high-resistance DC voltmeter to measure potential drops V₁, V₂, and V₃ across R₁, R₂, and R₃',
    'One-way brass plug key (main switch), clean insulated connecting wires, and tight junction terminals',
  ],
  procedure: [
    'With power off, inspect the three DC ammeters (A₁, A₂, A₃) and DC voltmeter to note their least counts and verify zero readings.',
    'Wire Loop 1 with Battery E₁ (+ upward), Ammeter A₁, and Resistor R₁ from bottom Node E to Junction B, and wire Ammeter A₂ and shared Resistor R₂ from Junction B down to Node E.',
    'Complete Loop 2 by wiring Ammeter A₃, Resistor R₃, and Battery E₂ (+ upward toward R₃) from Junction B down to Node E, with the main plug key kept open.',
    'Select clean values for E₁, E₂, R₁, R₂, and R₃, tighten all binding posts, and close the plug key.',
    'Read branch currents I₁, I₂, and I₃ straight on from ammeters A₁, A₂, and A₃ and record them in the observation table.',
    'Measure potential drops V₁ across R₁, V₂ across R₂, and V₃ across R₃ with the parallel voltmeter and record them.',
    'Open the plug key briefly, change resistor values or battery voltages to create at least 3 distinct circuit settings, and repeat all current and voltage readings.',
    'Verify I₁ ≈ I₂ + I₃, check Loop 1 (E₁ − V₁ − V₂ ≈ 0) and Loop 2 (V₂ − V₃ − E₂ ≈ 0), plot I₁ versus I₂ + I₃ on the y = x line, and calculate percentage differences.',
  ],
  discussion: [
    'Across all tested battery and resistor settings, the plotted (I₂ + I₃, I₁) points lie directly along the y = x line with very small junction percentage difference, verifying conservation of charge (KCL).',
    'The algebraic sums of voltages around Loop 1 (+E₁ − V₁ − V₂) and Loop 2 (+V₂ − V₃ − E₂) stay close to zero within small meter reading scatter, verifying conservation of energy (KVL).',
    'Tight connections, accurate meter polarity, and opening the switch while changing resistors keep stray resistance and thermal drift minimal.',
  ],
  precautions: [
    'Open the main plug key before changing any resistor value or battery connection to avoid sparks and protect the meters.',
    'Observe strict polarity (+ and −) on batteries E₁, E₂, all three series ammeters (A₁, A₂, A₃), and the parallel voltmeter leads.',
    'Connect ammeters strictly in series within each branch and connect the voltmeter strictly in parallel across one resistor at a time.',
    'Keep currents moderate and do not leave the circuit powered unnecessarily, as Joule heating (I²R) can warm the resistors and shift branch currents.',
    'Clean wire ends and tighten every junction screw at Nodes B and E firmly so contact resistance does not distort loop voltage sums.',
    'Read every analog ammeter and voltmeter scale perpendicularly at eye level to eliminate parallax error.',
  ],
};

export const SPECIFIC_RESISTANCE_TEXTS = {
  title: 'Specific Resistance of a Wire by Meter Bridge',
  subtitle: '',
  objective:
    'To determine the specific resistance (resistivity ρ) of a selectable metal wire (Copper, Constantan, or Nichrome) by measuring its diameter d with a micrometer screw gauge, finding its resistance R at three or more distinct lengths L using a meter bridge, and computing ρ = (slope ΔR/ΔL) · A from the R versus L straight-line graph.',
  apparatusHeading:
    'Labelled Apparatus Setup (Meter Bridge, Test Wire L, Resistance Box S, Galvanometer G, Plug Key & Micrometer Screw Gauge)',
  tableHeading: 'Observation Table (Wire Length L, Diameter d & Meter Bridge Balance Readings)',
  vivaHeading: 'Viva Questions & Answers (Specific Resistance of a Wire by Meter Bridge)',
  addReadingButton: 'Add Reading',
  printReportButton: 'Download PDF',
};

export const SPECIFIC_RESISTANCE_VIVA: VivaItem[] = [
  {
    id: 1,
    question: 'What is specific resistance (electrical resistivity ρ), and what is its SI unit?',
    answer:
      'Specific resistance (resistivity ρ) is an intrinsic material property defined as the electrical resistance of a conductor of unit length (1 m) and unit cross-sectional area (1 m²): ρ = R · A / L. Its SI unit is the ohm-metre (Ω·m).',
  },
  {
    id: 2,
    question: 'Does the specific resistance ρ of a wire change if we double its length or halve its diameter?',
    answer:
      'No. Resistance R changes with geometry (R = ρL/A), but specific resistance ρ depends only on the material of the wire and its temperature, not on its length or thickness.',
  },
  {
    id: 3,
    question: 'Why must the wire diameter d be measured very carefully with a micrometer screw gauge at several perpendicular positions?',
    answer:
      'Because cross-sectional area A = πd²/4 depends on the square of diameter d, any small percentage error in d produces twice that percentage error in A and in ρ. Taking perpendicular readings at multiple spots averages out slight ovality or uneven thickness.',
  },
  {
    id: 4,
    question: 'What is the working principle of the Meter Bridge?',
    answer:
      'A Meter Bridge works on the balanced Wheatstone bridge principle. When the galvanometer shows zero deflection at balance length ℓ (cm), the ratio of resistances in the two gaps equals the ratio of wire lengths: R / S = ℓ / (100 − ℓ), giving R = S · ℓ / (100 − ℓ).',
  },
  {
    id: 5,
    question: 'Why should the null balance point ℓ be kept near the middle of the bridge wire (around 30–70 cm)?',
    answer:
      'The fractional error in R = S · ℓ / (100 − ℓ) due to a small length error Δℓ is minimized at ℓ = 50 cm and grows sharply near 0 cm or 100 cm. Keeping ℓ in the central region also minimizes end-resistance errors at the copper end strips.',
  },
  {
    id: 6,
    question: 'How is specific resistance ρ obtained from the R versus L graph, and why is the slope method better?',
    answer:
      'Since R = (ρ / A) · L, plotting R (y-axis) against L (x-axis) gives a straight line through the origin with slope m = ΔR / ΔL = ρ / A, so ρ = m · A. Using the slope across multiple lengths averages out random null-point scatter and removes fixed contact resistance offsets.',
  },
  {
    id: 7,
    question: 'Why should we never slide or scrape the jockey while pressing it firmly on the meter bridge wire?',
    answer:
      'Dragging a pressed jockey wears flat grooves along the uniform constantan/manganin bridge wire, changing its local cross-sectional area so resistance is no longer strictly proportional to length ℓ.',
  },
  {
    id: 8,
    question: 'Why is the resistivity of Nichrome (~1.10 × 10⁻⁶ Ω·m) much higher than that of pure Copper (~1.68 × 10⁻⁸ Ω·m)?',
    answer:
      'Pure Copper has a very regular crystal lattice with long electron mean free path and low scattering, giving very low resistivity. Alloys like Nichrome and Constantan contain disordered foreign atoms that scatter conduction electrons strongly, producing much higher resistivity.',
  },
];

export const SPECIFIC_RESISTANCE_REPORT: LabReportContent = {
  objective:
    'To measure the diameter d of a given wire (Copper, Constantan, or Nichrome) with a micrometer screw gauge, measure its electrical resistance R across at least three distinct lengths L using a Meter Bridge, and determine its specific resistance ρ from the slope of the R versus L graph.',
  theory: [
    'The electrical resistance R of a uniform metallic wire at constant temperature is directly proportional to its length L and inversely proportional to its cross-sectional area A: R = ρ · (L / A), where ρ is the specific resistance (resistivity) of the wire material in Ω·m.',
    'Measuring the mean wire diameter d with a 0.01 mm micrometer screw gauge yields the circular cross-sectional area A = π · d² / 4.',
    'In a balanced Meter Bridge (Wheatstone bridge) with test wire resistance R in the left gap and known resistance box S in the right gap, zero galvanometer deflection at balance length ℓ (cm) gives R = S · ℓ / (100 − ℓ). Plotting R (Ω) on the vertical axis against L (m) on the horizontal axis yields a straight line through the origin with slope m = ΔR / ΔL = ρ / A, so ρ = m · A.',
  ],
  formula: 'A = π·d² / 4   |   R = S·ℓ / (100 − ℓ)   |   ρ = (Slope ΔR / ΔL) · A',
  apparatus: [
    '100 cm Meter Bridge with thick copper strips, metre scale, and sliding brass jockey',
    'Micrometer Screw Gauge (pitch 0.5 mm, 50 divisions, least count 0.01 mm) for wire diameter d',
    'Selectable uniform test wire specimens: Copper, Constantan, and Nichrome',
    'Calibrated Known Resistance Box (S: 0.2 Ω to 10 Ω)',
    'Centre-zero galvanometer (G), low-voltage DC cell, one-way plug key (K), and metre scale',
  ],
  procedure: [
    'Check the zero error and least count (0.01 mm) of the micrometer screw gauge. Measure the diameter of the chosen wire gently with the ratchet at three perpendicular spots, compute mean diameter d, and calculate cross-sectional area A = πd²/4.',
    'Clean the ends of the test wire, measure an effective clamped length L (such as 40 cm) with a metre scale, and tighten it across the left gap of the meter bridge.',
    'Connect the calibrated known resistance box S across the right gap, the DC cell and open plug key across the bridge ends (0 cm and 100 cm), and the centre-zero galvanometer between the middle terminal and the jockey.',
    'Select a suitable resistance S so the null balance point falls comfortably in the central region (20–80 cm), close the plug key, and verify opposite deflections near both ends of the wire.',
    'Touch the jockey lightly along the bridge wire until the galvanometer settles strictly at 0.0 div; record the balance length ℓ (cm) and calculate R = S · ℓ / (100 − ℓ).',
    'Open the plug key between readings to prevent Joule heating of the wire.',
    'Repeat for at least 3 to 5 distinct clamped lengths L of the same wire (such as 40, 60, 80, 100, and 120 cm) without changing the wire material.',
    'Plot resistance R (Ω) against wire length L (m), measure the straight-line slope m = ΔR / ΔL through the origin, compute specific resistance ρ = m · A, and find the percentage error against the standard value.',
  ],
  discussion: [
    'Measured resistance R rises linearly with clamped wire length L through the origin, directly verifying R = (ρ / A) · L.',
    'Determining specific resistance from the R versus L slope (ρ = m · A) averages out random balance-point reading fluctuations and cancels fixed lead or binding-post contact resistance.',
    'Because A depends on d², accurate ratchet-controlled screw gauge measurement of diameter d is essential for low percentage error against standard Copper (1.68 × 10⁻⁸ Ω·m), Constantan (4.90 × 10⁻⁷ Ω·m), or Nichrome (1.10 × 10⁻⁶ Ω·m).',
  ],
  precautions: [
    'Measure wire diameter d at least three times in mutually perpendicular directions using only the screw gauge ratchet knob so soft wire is not compressed.',
    'Keep the null balance point ℓ comfortably near the center of the bridge wire (20–80 cm) by choosing an appropriate known resistance S to minimize end-error sensitivity.',
    'Tap the jockey lightly and vertically on the bridge wire—never drag or scrape it across the wire surface.',
    'Open the battery plug key whenever not actively taking a null reading so current does not heat the test wire and alter its resistance.',
    'Clean all wire ends and tighten every brass binding screw and unused resistance-box plug firmly to eliminate stray contact resistance.',
    'Measure only the exact active length L clamped between the left-gap binding posts, keeping the wire straight without kinks or touching coils.',
  ],
};

export const POST_OFFICE_BOX_TEXTS = {
  title: 'Resistance by Post Office Box',
  subtitle: '',
  objective:
    'To determine the unknown electrical resistance X of a given coil using a Post Office Box (Wheatstone bridge in a box) by selecting at least three distinct ratio arm settings (P and Q from 10, 100, 1000 Ω), balancing the galvanometer with rheostat arm R, calculating X = R · Q / P, and plotting measured X per setting with the mean line.',
  apparatusHeading:
    'Labelled Apparatus Setup (Post Office Box Ratio Arms P & Q, Rheostat Arm R, Tapping Keys K₁ & K₂, Unknown Coil X, Galvanometer G & DC Cell)',
  tableHeading: 'Observation Table (Post Office Box Ratio Settings P, Q, Rheostat R & Unknown X)',
  vivaHeading: 'Viva Questions & Answers (Resistance by Post Office Box)',
  addReadingButton: 'Add Reading',
  printReportButton: 'Download PDF',
};

export const POST_OFFICE_BOX_VIVA: VivaItem[] = [
  {
    id: 1,
    question: 'What is a Post Office Box, and on what electrical principle does it work?',
    answer:
      'A Post Office Box is a compact Wheatstone bridge built inside a wooden resistance box, originally used by telegraph engineers to locate faults in telegraph lines. At galvanometer null balance, P / Q = R / X, giving the unknown resistance X = R · (Q / P).',
  },
  {
    id: 2,
    question: 'Why must the battery key K₁ always be pressed before the galvanometer key K₂?',
    answer:
      'Because resistance coils have slight residual inductance (and the unknown coil may be inductive), closing K₁ first lets the steady DC current build up completely before K₂ connects the galvanometer. Pressing K₂ first would send a sudden self-induction kick through the galvanometer even at exact balance.',
  },
  {
    id: 3,
    question: 'Why must removed brass plugs be pulled out completely and unused plugs twisted firmly tight?',
    answer:
      'A half-removed plug can make erratic partial contact with the brass blocks, while a loose unused plug introduces hidden contact resistance into the circuit. Removing chosen plugs completely and seating all other plugs firmly ensures the exact stamped resistance values of P, Q, and R.',
  },
  {
    id: 4,
    question: 'How does changing the ratio P : Q from 10:10 to 100:10 and 1000:10 improve measurement precision?',
    answer:
      'Since X = R · (Q / P) and the rheostat arm R changes in 1 Ω steps, a 10:10 ratio resolves X to 1 Ω, a 100:10 ratio resolves X to 0.1 Ω, and a 1000:10 ratio resolves X to 0.01 Ω—giving two decimal places of accuracy.',
  },
  {
    id: 5,
    question: 'How are the resistance coils inside a Post Office Box wound to prevent self-induction?',
    answer:
      'Each insulated manganin or constantan wire is doubled back on itself at its midpoint and then wound non-inductively onto a bobbin. Currents in the adjacent halves flow in opposite directions, cancelling their magnetic fields and eliminating self-inductance.',
  },
  {
    id: 6,
    question: 'Why are Post Office Box coils made of manganin or constantan instead of pure copper?',
    answer:
      'Manganin and constantan have high resistivity (allowing compact coils of up to 5000 Ω) and a very small temperature coefficient of resistance, so their calibrated resistance values remain accurate despite room temperature changes or slight warming.',
  },
  {
    id: 7,
    question: 'What is the maximum and minimum resistance that can be measured with a standard Post Office Box?',
    answer:
      'With ratio arms P, Q ∈ {10, 100, 1000 Ω} and rheostat R from 1 Ω to 11,110 Ω, the theoretical range spans from X_min = 1 × (10/1000) = 0.01 Ω up to X_max = 11,110 × (1000/10) = 1,111,000 Ω (1.11 MΩ), though best practical accuracy is between ~1 Ω and 100 kΩ.',
  },
  {
    id: 8,
    question: 'Why is the infinity (∞) plug provided in the Post Office Box?',
    answer:
      'The infinity plug gap contains no resistance coil underneath—pulling it completely open breaks the third arm (R = ∞), letting you verify that the galvanometer deflects strongly in the opposite direction compared to R = 0 before starting balance measurements.',
  },
];

export const POST_OFFICE_BOX_REPORT: LabReportContent = {
  objective:
    'To determine the unknown electrical resistance X of a given coil using a Post Office Box across at least three distinct ratio settings of arms P and Q (10, 100, 1000 Ω), verify consistency across ratios, and find the mean resistance X and percentage error.',
  theory: [
    'A Post Office Box is a compact laboratory form of the Wheatstone bridge enclosed in a single wooden box with three calibrated resistance arms: ratio arm P (10, 100, 1000 Ω), ratio arm Q (10, 100, 1000 Ω), and variable rheostat arm R (1 Ω to 11,110 Ω in 1 Ω plug steps).',
    'When the unknown resistance X is connected across the fourth arm (terminals C and D), a DC cell across A and C through battery key K₁, and a centre-zero galvanometer across B and D through key K₂, the bridge reaches null balance (G = 0) when P / Q = R / X.',
    'Solving for the unknown resistance yields X = R · (Q / P). Starting with equal ratio 10:10 gives X to the nearest 1 Ω; increasing P/Q to 100:10 and 1000:10 refines the measurement to 0.1 Ω and 0.01 Ω precision respectively. Averaging X across at least three distinct ratio settings yields an accurate value with low percentage error.',
  ],
  formula: 'P / Q = R / X   |   X = R · (Q / P)',
  apparatus: [
    'Post Office Box containing ratio arms P and Q (10, 100, 1000 Ω each), rheostat arm R (1–11,110 Ω), infinity plug, and built-in tapping keys K₁ and K₂',
    'Unknown metallic resistance coil X (Coil A, Coil B, or Coil C)',
    'Centre-zero moving-coil galvanometer (G)',
    '2 V DC cell or steady low-voltage DC supply and short thick copper connecting wires',
  ],
  procedure: [
    'Seat and twist every brass plug in arms P, Q, and R firmly clockwise into its socket so no loose plug adds stray contact resistance.',
    'Connect the unknown resistance coil X tightly across terminals C and D, the centre-zero galvanometer across B and K₂, and the 2 V DC cell across A and K₁.',
    'Select the first equal ratio P = 10 Ω, Q = 10 Ω by removing those two plugs completely from the box.',
    'Check circuit continuity by pressing K₁ first then K₂ briefly at R = 0 Ω and at high R (or infinity plug open) to confirm opposite galvanometer deflections.',
    'Pull out brass plugs completely in the rheostat arm R step by step—always pressing K₁ first and K₂ second—until the galvanometer rests at exact null (0.0 div). Record P, Q, R and calculate X = R · Q / P.',
    'Change the ratio arm to P = 100 Ω, Q = 10 Ω (re-inserting the 10 Ω plug in P tightly and removing the 100 Ω plug completely), re-balance R to exact null, and record the second reading.',
    'Change the ratio arm to P = 1000 Ω, Q = 10 Ω (or another distinct P:Q pair), re-balance R to exact null, and record at least three distinct ratio settings.',
    'Plot the measured X values for each ratio setting together with the mean X line, compute the mean resistance X, and determine the percentage error against the standard value.',
  ],
  discussion: [
    'Across distinct P:Q ratio settings, the Post Office Box balances cleanly at integer rheostat values R that satisfy X = R · (Q / P) consistently.',
    'Increasing the ratio P / Q from 1 (10:10) to 10 (100:10) and 100 (1000:10) systematically narrows the 1 Ω quantization step of the rheostat arm from 1 Ω down to 0.1 Ω and 0.01 Ω, causing the plotted X values to converge tightly onto the mean resistance line.',
    'Proper plug handling—removing selected plugs completely and tightening all remaining plugs firmly—along with pressing K₁ before K₂ eliminates stray contact resistance and inductive transients.',
  ],
  precautions: [
    'PLUG KEY HANDLING — REMOVE PLUGS COMPLETELY: Pull out every selected resistance plug fully from its conical socket and place it safely aside; never leave a plug half-inserted where partial brass contact causes large errors.',
    'TIGHTEN ALL UNUSED PLUGS FIRMLY: Twist every remaining brass plug firmly clockwise into its seat before taking a reading, because even one loose plug adds unwanted contact resistance into P, Q, or R.',
    'PRESS BATTERY KEY (K₁) FIRST, THEN GALVANOMETER KEY (K₂): Always depress K₁ before K₂ when testing balance, and release K₂ before K₁, to protect the galvanometer from self-induction kicks.',
    'Keep the battery key K₁ open between readings so prolonged current does not heat the precision resistance coils inside the box.',
    'Use short, thick, clean copper connecting leads for the unknown coil X and tighten all binding posts cleanly to minimize lead resistance.',
    'Handle brass plug tops by their insulated ebonite handles only, and never scrape plug shanks aggressively with coarse sandpaper that would ruin their tapered fit.',
  ],
};

// ============================================================================
// 22. Millikan Oil Drop Experiment
// ============================================================================

export const MILLIKAN_TEXTS = {
  title: 'Millikan Oil Drop Experiment',
  subtitle: '',
  objective:
    'To verify the quantization of electric charge and determine the elementary charge e by measuring the terminal fall time of microscopic oil drops under Stokes’ law (field OFF) and balancing each drop motionless between parallel plates with a DC electric field (field ON).',
  apparatusHeading:
    'Labelled Apparatus Setup (Millikan Parallel-Plate Chamber, Oil Atomizer, High-Voltage DC Supply, Side Illuminator & Reticule Microscope)',
  tableHeading:
    'Observation Table (Oil Drop Fall Time t_f, Stokes Radius r, Mass m, Balancing Voltage V & Charge q)',
  vivaHeading: 'Viva Questions & Answers (Millikan Oil Drop Experiment)',
  addReadingButton: 'Add Reading',
  printReportButton: 'Download PDF',
};

export const MILLIKAN_VIVA: VivaItem[] = [
  {
    id: 1,
    question: 'What is the fundamental aim and physical discovery of Millikan’s oil drop experiment?',
    answer:
      'Millikan’s experiment proves that electric charge is quantized—it always exists in discrete integer multiples (q = n·e) of a single fundamental unit—and directly measures the magnitude of the elementary charge e ≈ 1.602 × 10⁻¹⁹ C.',
  },
  {
    id: 2,
    question: 'Why must we first measure the fall time of each oil drop with the electric field switched OFF?',
    answer:
      'An individual oil drop is too tiny (~1 μm) to weigh directly on a balance. Timing its steady terminal fall velocity v_f with the field OFF lets us apply Stokes’ law to compute its exact radius r and effective mass m = (4/3)πr³(ρ_oil − ρ_air).',
  },
  {
    id: 3,
    question: 'How does Stokes’ law determine the radius r of a falling oil droplet?',
    answer:
      'At terminal velocity v_f, upward viscous drag (6πηrv_f) plus air buoyancy balances downward gravity: 6πηrv_f = (4/3)πr³(ρ_oil − ρ_air)g. Solving for r gives r = √[9ηv_f / (2(ρ_oil − ρ_air)g)].',
  },
  {
    id: 4,
    question: 'What condition holds when an oil drop hangs completely stationary with the electric field ON?',
    answer:
      'When the droplet is motionless (v = 0), viscous drag vanishes and the upward electric force qE = q(V/d) exactly equals the effective downward gravitational weight mg, giving q = mgd / V.',
  },
  {
    id: 5,
    question: 'Why is mineral or clock oil used instead of water in Millikan’s experiment?',
    answer:
      'Water evaporates rapidly inside the illuminated chamber, causing the droplet’s radius and mass to shrink continuously during measurement. Low-vapour-pressure mineral or clock oil stays at constant mass for many minutes.',
  },
  {
    id: 6,
    question: 'Why is a heat-absorbing filter placed in front of the side light source?',
    answer:
      'Infrared heat from the lamp would warm the air between the parallel plates and create rising convection currents, which would distort the terminal fall velocity v_f and ruin both radius and charge calculations.',
  },
  {
    id: 7,
    question: 'How is the elementary charge e extracted from measurements on five or more different drops?',
    answer:
      'When the measured droplet charges q are plotted and sorted, they fall onto discrete horizontal quantization levels separated by integer multiples of a common step. The smallest non-zero step Δq_min between adjacent charge levels gives the elementary charge e.',
  },
  {
    id: 8,
    question: 'How do the oil drops acquire electric charge in the chamber?',
    answer:
      'As liquid oil is forced through the narrow atomizer nozzle, frictional contact (triboelectric charging) transfers electrons to or from many droplets. A weak ionizing source can also create air ions that attach to droplets, changing their charge by discrete jumps of ±e.',
  },
];

export const MILLIKAN_REPORT: LabReportContent = {
  objective:
    'To measure the electric charge q on at least five microscopic oil droplets using Stokes’ law (field OFF) and electrostatic voltage balance (field ON), demonstrate charge quantization, and determine the elementary charge e from the smallest quantization step.',
  theory: [
    'When a microscopic oil droplet of radius r falls freely in air (electric field OFF), it rapidly reaches a constant terminal velocity v_f = s / t_f where downward weight is balanced by air buoyancy and Stokes’ viscous drag: 6πηrv_f = (4/3)πr³(ρ_oil − ρ_air)g.',
    'Inverting Stokes’ law yields the droplet radius r = √[9ηv_f / (2(ρ_oil − ρ_air)g)] and buoyancy-corrected effective mass m = (4/3)πr³(ρ_oil − ρ_air).',
    'Switching ON a vertical uniform electric field E = V / d across parallel plates separated by d = 5.0 mm exerts an upward force qV/d on a charged droplet. Adjusting V until the droplet hangs motionless (v = 0) gives q = m g d / V. Across multiple droplets, measured charges cluster at discrete integer multiples q = n·e, where the smallest step between adjacent charge levels gives the elementary charge e (standard value 1.602 × 10⁻¹⁹ C).',
  ],
  formula: 'r = √[9ηv_f / (2(ρ_oil − ρ_air)g)]   |   q = m g d / V = n·e',
  apparatus: [
    'Millikan oil-drop chamber with horizontal parallel brass plates (separation d = 5.0 mm) and draft shield',
    'Fine oil atomizer loaded with low-vapour-pressure mineral oil (ρ_oil = 886 kg/m³)',
    'Variable regulated high-voltage DC power supply (0–650 V) with digital voltmeter and field ON/OFF switch',
    'Viewing microscope with calibrated eyepiece reticule (fall distance s = 0.50 mm) and 0.01 s stopwatch',
    'Cool side illuminator with heat-absorbing filter and spirit level',
  ],
  procedure: [
    'Level the Millikan parallel-plate chamber horizontally on a steady bench and verify plate separation d = 5.0 mm and reticule span s = 0.50 mm.',
    'Turn on the side illuminator through its heat-absorbing filter and focus the viewing microscope sharply onto the reticule crosshairs.',
    'With the electric field OFF, spray a light mist of oil droplets using the atomizer and select one crisp, slowly falling droplet near the centre.',
    'Measure the terminal fall time t_f of the selected droplet across the 0.50 mm reticule span with the electric field OFF, and compute terminal velocity v_f = s / t_f, Stokes radius r, and effective mass m.',
    'Switch the electric field ON and carefully adjust the DC plate voltage V until the droplet stops completely (v = 0). Record the balancing voltage V and compute q = m g d / V.',
    'Switch the field OFF, select a fresh oil droplet, and repeat the fall-time and voltage-balance measurements for at least five distinct oil drops.',
    'Plot measured charge q (×10⁻¹⁹ C) against drop number to display the discrete quantization steps, determine the elementary charge e from the smallest quantization step Δq_min, and compute the percentage error against standard e = 1.602 × 10⁻¹⁹ C.',
  ],
  discussion: [
    'Across five or more distinct oil droplets of varying radii and balancing voltages, the calculated charges q = m g d / V fall cleanly onto discrete horizontal plateaus separated by equal steps.',
    'Extracting the elementary charge e from the smallest quantization step Δq_min between adjacent charge levels yields a value in close agreement with the accepted standard value e = 1.602 × 10⁻¹⁹ C, directly confirming that electric charge is quantized in integer multiples q = n·e.',
  ],
  precautions: [
    'Always switch the electric field OFF while timing terminal fall velocity v_f so gravity and viscous drag act without any residual electrostatic force.',
    'Keep the heat-absorbing filter in front of the side illuminator at all times to prevent air heating and convection currents inside the plate gap.',
    'Level the parallel brass plates strictly horizontally using a spirit level so the electric field acts purely vertically opposite to gravity.',
    'Use low-vapour-pressure mineral oil rather than volatile liquids so droplet radius and mass do not shrink by evaporation during observation.',
    'Keep the chamber draft shield tightly closed and avoid bumping the table while timing a droplet across the 0.50 mm eyepiece reticule.',
    'Never touch the high-voltage DC terminals while the field supply is switched ON; turn voltage back down cleanly when changing connections.',
  ],
};

export const ELECTRONICS_INSTRUMENTATION_TEXTS = {
  title: 'Basic Electronics Instrumentation',
  subtitle: 'Multimeter · DC Power Supply · Function Generator · Oscilloscope (f = 1 / T)',
  objective:
    'Learn to operate a digital multimeter, regulated DC power supply, function generator, and oscilloscope safely from zero; read period T and peak voltage V_p from oscilloscope screen divisions to verify f = 1/T across at least three distinct frequency settings.',
  apparatusHeading:
    'Labelled Apparatus Setup (DC Power Supply, Digital Multimeter, Function Generator & 10×8 Oscilloscope)',
  tableHeading: 'Observation Table (Oscilloscope Division Readings — Period T, Frequency f & Peak Voltage)',
  vivaHeading: 'Viva Questions & Answers (Basic Electronics Instrumentation)',
  addReadingButton: 'Add Reading',
  printReportButton: 'Download PDF',
};

export const ELECTRONICS_INSTRUMENTATION_VIVA: VivaItem[] = [
  {
    id: 1,
    question: 'Why must you NEVER connect an ammeter (or multimeter in current mode) in parallel across a voltage source?',
    answer:
      'An ammeter has very low internal resistance (a fraction of an ohm) so it does not disturb current in series. Connecting it in parallel across a power supply or battery creates a dead short circuit, drawing a huge surge current that immediately blows the multimeter fuse and can damage the supply.',
  },
  {
    id: 2,
    question: 'Why should you always select the highest measurement range first on a multimeter before stepping down?',
    answer:
      'Starting on the highest range prevents meter overload ("OL") and protects internal shunts or analog needle movements if the unknown voltage or current is larger than expected. Once a safe reading appears, you can step down to a tighter range for more decimal precision.',
  },
  {
    id: 3,
    question: 'How do you measure the time period T and frequency f of a waveform on an oscilloscope screen?',
    answer:
      'Count the number of horizontal graticule divisions N_h spanned by one complete cycle (from one crest to the next crest, or between consecutive rising zero-crossings). Multiply by the horizontal scale: T = N_h × (Time/div), and then compute frequency f = 1 / T (remembering 1 ms = 10⁻³ s, so f in Hz = 1000 / T_ms).',
  },
  {
    id: 4,
    question: 'How do you find peak voltage V_p, peak-to-peak voltage V_pp, and RMS voltage V_rms from the oscilloscope?',
    answer:
      'Measure vertical divisions N_v from the center zero-volt line to the positive peak: V_p = N_v × (Volts/div), and V_pp = 2 × V_p. For a pure sine wave, a digital multimeter in AC voltage mode reads the root-mean-square value V_rms = V_p / √2 ≈ 0.707 V_p.',
  },
  {
    id: 5,
    question: 'Why should power always be switched OFF before measuring resistance with a multimeter?',
    answer:
      'An ohmmeter passes a small internal test current through the component to calculate R = V / I. If external circuit power is still ON, external voltage fights the meter’s test current, causing completely wrong resistance readings and risking damage to the ohmmeter circuit.',
  },
  {
    id: 6,
    question: 'What happens if Volts/div is set too small or Time/div is poorly chosen on the oscilloscope?',
    answer:
      'If Volts/div is too small, the top and bottom peaks clip off the ±4-division screen so peak voltage cannot be read. If Time/div is too small, less than one full cycle fits horizontally; if Time/div is too large, cycles crowd tightly together, increasing division-reading error in T and f.',
  },
  {
    id: 7,
    question: 'What is the purpose of the Trigger control on an oscilloscope?',
    answer:
      'The Trigger circuit synchronizes the start of every horizontal sweep to the same voltage level and slope (rising or falling) of the input waveform. Without proper triggering, successive sweeps drift across the screen and the waveform appears blurry or rolling.',
  },
  {
    id: 8,
    question: 'Why must you check whether an oscilloscope probe is switched to 1× or 10×?',
    answer:
      'A 10× probe attenuates the incoming voltage by a factor of 10 (while raising input impedance to 10 MΩ to reduce circuit loading). If the probe is on 10× while the oscilloscope scale assumes 1×, every voltage reading from Volts/div will appear ten times smaller than the true signal.',
  },
];

export const ELECTRONICS_INSTRUMENTATION_REPORT: LabReportContent = {
  objective:
    'To learn safe operation of the digital multimeter, regulated DC power supply, function generator, and oscilloscope from zero, and to verify f = 1/T by measuring period T and peak voltage V_p from oscilloscope screen divisions across at least three distinct frequency settings.',
  theory: [
    'Modern electronics laboratories rely on four essential bench instruments: a Regulated DC Power Supply (providing steady adjustable DC voltage with current limiting), a Digital Multimeter (measuring DC/AC voltage in parallel, unpowered resistance, and current strictly in series), a Function Generator (producing Sine, Square, or Triangle AC signals of selectable frequency f_set and peak amplitude V_p), and an Oscilloscope (plotting instantaneous voltage vertically against time horizontally).',
    'On a standard 10 × 8 division oscilloscope graticule, one full cycle spanning N_h horizontal divisions gives time period T = N_h × (Time/div), and measured frequency f_meas = 1 / T. Vertical deflection N_v from the center zero-volt axis to the positive peak gives peak voltage V_p = N_v × (Volts/div) and peak-to-peak voltage V_pp = 2 × V_p.',
    'For a pure sine wave, an AC multimeter measures root-mean-square voltage V_rms = V_p / √2. Plotting measured oscilloscope frequency f_meas against generator set frequency f_set yields a straight line passing through the origin with calibration slope ≈ 1.00.',
  ],
  formula: 'T = N_h × (Time/div)  |  f = 1 / T  |  V_p = N_v × (Volts/div)  |  V_pp = 2 V_p',
  apparatus: [
    'Digital Multimeter (DMM) with red (+) and black (COM) test leads and fused current protection',
    'Regulated Variable DC Power Supply (0–15 V DC) with output ON/OFF switch and current limit',
    'Function Generator (100 Hz – 2000 Hz, Sine / Square / Triangle waveforms, adjustable peak voltage 1–10 V)',
    'Cathode-Ray / Digital Storage Oscilloscope (CRO/DSO) with 10 × 8 graticule, Time/div and Volts/div knobs',
    'Shielded BNC coaxial connecting cable (1× coupling) and 1.00 kΩ bench test resistor',
  ],
  procedure: [
    'Inspect all four instruments with power OFF, turn DC supply voltage down to 0 V, and confirm multimeter probes are plugged into COM and V/Ω.',
    'Set the Digital Multimeter to DC Voltage (highest range first, 20 V DC), turn the DC supply ON at a low test voltage, and connect the DMM probes in parallel across (+) and (−) to verify the output.',
    'Practice safe resistance and current rules: switch power OFF before reading resistance (Ω), and always connect an ammeter strictly in series with a load resistor — never in parallel across a power supply.',
    'Power on the oscilloscope, confirm the zero-volt baseline sits along the horizontal center line of the 10 × 8 screen, and connect the Function Generator output to Channel 1 with a BNC cable.',
    'Select a waveform (Sine, Square, or Triangle), set a known frequency f_set and peak amplitude V_p on the Function Generator, and switch Generator Output ON.',
    'Adjust Time/div so 1 to 3 full cycles span the horizontal screen clearly, and adjust Volts/div so the peaks fit comfortably inside ±4 vertical divisions without clipping.',
    'Read horizontal divisions N_h for one full cycle and vertical divisions N_v from center to peak. Compute T = N_h × (Time/div), f_meas = 1 / T, V_p = N_v × (Volts/div), and V_pp = 2 V_p.',
    'Repeat for at least 3 distinct frequency settings, plot measured frequency f_meas against set frequency f_set, and evaluate the calibration slope and mean percentage errors.',
  ],
  discussion: [
    'Across multiple distinct frequency settings on the Function Generator, the measured oscilloscope frequencies f_meas = 1 / T lie tightly along the f_meas = f_set calibration line with slope near 1.00 and low percentage error.',
    'Selecting an appropriate Time/div (keeping 1–3 cycles visible) and Volts/div (preventing vertical clipping past ±4 divisions) minimizes visual graticule reading uncertainty (~±0.03 div).',
    'Practicing range-first selection and strict series-only current connection on the Digital Multimeter prevents blown fuses and instrument damage in real electronics work.',
  ],
  precautions: [
    'SELECT CORRECT MODE AND HIGHEST RANGE FIRST: Always set the multimeter dial to the right quantity (V DC, V AC, Ω, or mA) on the highest available range before touching probes to a circuit, then step down only if needed.',
    'NEVER MEASURE CURRENT IN PARALLEL: An ammeter has almost zero internal resistance. Always break the circuit and insert the meter strictly in SERIES with a load — connecting it in parallel across a supply shorts the circuit and blows the fuse immediately.',
    'SWITCH POWER OFF BEFORE MEASURING RESISTANCE: Never touch ohmmeter probes to a live powered circuit; disconnect the supply first.',
    'AVOID OSCILLOSCOPE CLIPPING: Adjust Volts/div so positive and negative peaks stay comfortably inside the ±4 vertical graticule divisions, and choose Time/div so 1 to 3 complete cycles fit clearly.',
    'CHECK PROBE ATTENUATION AND COMMON GROUND: Confirm whether the BNC probe is set to 1× or 10× before computing V_p = N_v × (Volts/div), and always connect black ground clips together.',
    'TURN VOLTAGE TO ZERO BEFORE POWERING OFF: Lower the DC power supply knob back to 0 V and switch generator output OFF before disconnecting leads.',
  ],
};

export const SILICON_DIODE_TEXTS = {
  title: 'V-I Characteristics of a Silicon Diode',
  subtitle: 'Forward & Reverse Bias · Rheostat Potential Divider · Knee Voltage & Dynamic Resistance',
  objective:
    'Study the forward and reverse current-voltage (V-I) characteristics of a silicon p-n junction diode using a rheostat potential divider and protection resistor, determine the knee voltage V_knee and dynamic resistance r_d = ΔV/ΔI from at least five distinct forward readings, and observe small reverse saturation current.',
  apparatusHeading:
    'Labelled Apparatus Setup (DC Supply, Rheostat Potential Divider, 100 Ω Protection Resistor, Silicon Diode, Voltmeter & mA/μA Meter)',
  tableHeading: 'Observation Table (Forward Bias V_f, I_f in mA & Reverse Bias V_r, I_r in μA)',
  vivaHeading: 'Viva Questions & Answers (V-I Characteristics of a Silicon Diode)',
  addReadingButton: 'Add Reading',
  printReportButton: 'Download PDF',
};

export const SILICON_DIODE_VIVA: VivaItem[] = [
  {
    id: 1,
    question: 'What is the knee (cut-in or threshold) voltage of a silicon diode, and why does it occur?',
    answer:
      'The knee voltage of a silicon p-n junction diode is about 0.7 V at room temperature. Below this voltage, the built-in potential barrier across the depletion layer opposes majority carrier diffusion so current stays negligible; once forward voltage exceeds the barrier, current rises exponentially.',
  },
  {
    id: 2,
    question: 'Why must a series protection resistor always be connected with the diode in forward bias?',
    answer:
      'Above the knee voltage, the forward resistance of a silicon diode drops very low (around 10 Ω). Without a series current-limiting resistor (such as 100 Ω), even a small increase in supply voltage drives a large surge current that can overheat and permanently destroy the p-n junction and milliammeter.',
  },
  {
    id: 3,
    question: 'How is dynamic (AC) resistance r_d different from static (DC) resistance R_dc of a diode?',
    answer:
      'Static resistance R_dc = V / I is the ratio of total voltage to total current at a single operating point. Dynamic resistance r_d = ΔV / ΔI is the inverse slope of the steep linear conducting region of the I–V curve, representing how strongly the diode opposes small changes in current above the knee.',
  },
  {
    id: 4,
    question: 'Why is the rheostat wired as a three-terminal potential divider instead of a two-terminal series resistor?',
    answer:
      'Wiring the rheostat as a potential divider allows the voltage applied to the diode branch to start smoothly at 0.00 V and increase in fine steps across the sensitive 0.5 V–0.9 V knee region. A simple two-terminal series rheostat cannot reduce the diode voltage cleanly down to zero.',
  },
  {
    id: 5,
    question: 'Why is the voltmeter connected directly across the diode rather than across the power supply?',
    answer:
      'Because significant voltage I · R_s drops across the series protection resistor once the diode conducts. Connecting the voltmeter directly in parallel across the anode and cathode measures only the true diode junction voltage V_f, preventing a false rightward shift of the V–I curve.',
  },
  {
    id: 6,
    question: 'Why is reverse saturation current very small, and what carriers produce it?',
    answer:
      'In reverse bias, the depletion layer widens and blocks majority carriers completely. Only thermally generated minority carriers (electrons in P-type and holes in N-type) cross the junction, creating a very small reverse saturation current of a few microamperes (plus minor surface leakage).',
  },
  {
    id: 7,
    question: 'Why do we use a milliammeter (mA) in forward bias and switch to a microammeter (μA) in reverse bias?',
    answer:
      'Forward conduction carries tens of milliamperes, which would instantly damage a microammeter. Reverse saturation current is thousands of times smaller (a few microamperes), which would read 0.00 on a milliammeter — so switching to a microammeter is essential to measure reverse current accurately.',
  },
  {
    id: 8,
    question: 'How does the knee voltage of a germanium diode compare with a silicon diode, and how does temperature affect it?',
    answer:
      'A germanium diode has a smaller energy band gap (0.67 eV vs 1.1 eV for silicon), so its knee voltage is only about 0.3 V compared to ~0.7 V for silicon. Raising temperature increases thermal carrier generation, causing knee voltage to decrease by roughly 2 mV per °C while reverse saturation current increases sharply.',
  },
];

export const SILICON_DIODE_REPORT: LabReportContent = {
  objective:
    'To plot the forward and reverse V-I characteristics of a silicon p-n junction diode using a rheostat potential divider and series protection resistor, determine the knee voltage V_knee and dynamic resistance r_d = ΔV/ΔI from at least five distinct forward readings, and observe small reverse saturation current.',
  theory: [
    'A silicon p-n junction diode is a nonlinear semiconductor device governed by the Shockley equation I = I_s [exp(qV / ηkT) − 1]. When forward biased (Anode P positive relative to Cathode N), the applied voltage opposes the internal depletion barrier.',
    'Below the cut-in (knee) voltage (~0.7 V for silicon at 300 K), forward current remains nearly zero. Above the knee, the barrier collapses and current rises steeply in an approximately linear conducting region limited by bulk resistance and the external series protection resistor R_s.',
    'From the linear conducting portion of the forward I–V graph, extrapolating the tangent line back to I = 0 gives the experimental knee voltage V_knee, and its inverse slope gives the dynamic resistance r_d = ΔV / ΔI. Under reverse bias (Cathode positive), the depletion layer widens and blocks majority carriers, leaving only a tiny microampere reverse saturation current I_r.',
  ],
  formula: 'r_d = ΔV / ΔI  |  V_knee = V-intercept of linear tangent  |  R_dc = V / I',
  apparatus: [
    'Silicon p-n junction diode (e.g., 1N4007) with clearly marked Cathode (N) band',
    'Regulated DC Power Supply (0–6.5 V forward / 0–15 V reverse) with Power Key (K)',
    'Rheostat wired as a 3-terminal potential divider (potentiometer) for fine voltage control',
    'Series current-limiting protection resistor R_s = 100 Ω',
    'DC Voltmeter connected strictly in parallel across the diode terminals',
    'DC Milliammeter (0–50 mA for forward bias) and Microammeter (0–20 μA for reverse bias) in series',
  ],
  procedure: [
    'Identify the anode (P) and silver-banded cathode (N) of the silicon diode. With the power key OFF, wire the DC supply across the two fixed terminals of the rheostat potential divider.',
    'Connect the rheostat wiper through the 100 Ω series protection resistor and milliammeter (mA) to the diode anode, returning the cathode to the negative terminal.',
    'Connect the DC voltmeter strictly in parallel directly across the diode terminals (anode to +, cathode to −).',
    'Set the rheostat slider to 0.00 V, verify all polarities carefully, and switch the DC power key ON.',
    'Increase the rheostat voltage smoothly from 0 V upward, taking at least 5 distinct forward readings spanning both below the knee (< 0.55 V) and inside the linear conducting region (> 5 mA), while strictly keeping I_f below the 50 mA maximum limit.',
    'Return the rheostat to 0 V, switch the power key OFF, reverse the bias polarity (cathode positive), and switch the series current meter to the microammeter (μA) scale.',
    'Close the power key and record reverse saturation current I_r (μA) across several reverse voltages V_r (2–14 V), confirming that reverse current stays very small.',
    'Plot I_f (mA) versus V_f (V) and I_r (μA) versus V_r (V). Find the knee voltage V_knee from the x-intercept of the linear conducting tangent and calculate dynamic resistance r_d = ΔV / ΔI.',
  ],
  discussion: [
    'The forward I–V curve confirms strongly nonlinear semiconductor behavior: current remains nearly zero below ~0.55 V and then rises steeply past the silicon knee voltage near 0.70 V.',
    'The dynamic resistance r_d = ΔV / ΔI extracted from the linear conducting slope is much smaller than the static DC resistance R_dc = V / I because the curve rises steeply after turn-on.',
    'In reverse bias, the diode blocks majority carrier conduction cleanly, allowing only a tiny saturation and surface leakage current of a few microamperes across 0–15 V.',
  ],
  precautions: [
    'NEVER EXCEED MAXIMUM FORWARD CURRENT: Always keep the 100 Ω series protection resistor in circuit and never allow forward current to exceed the safe 50 mA rating, or the silicon junction and milliammeter may burn out.',
    'CHECK POLARITY BEFORE SWITCHING POWER ON: Verify anode (P) and silver-banded cathode (N) orientation as well as voltmeter and milliammeter (+) / (−) terminals before closing the power key.',
    'START RHEOSTAT AT ZERO: Always slide the rheostat potential divider to 0.00 V before closing the key or reversing bias polarity.',
    'CONNECT VOLTMETER DIRECTLY ACROSS THE DIODE: Place the voltmeter strictly in parallel across the diode alone — never across the series protection resistor — so V_f readings are accurate.',
    'USE THE CORRECT CURRENT METER RANGE: Use the milliammeter (mA) in forward bias and switch to the microammeter (μA) only in reverse bias after opening the power key.',
    'DO NOT EXCEED SAFE REVERSE VOLTAGE: Keep reverse bias well below the diode breakdown rating during standard saturation-current measurements.',
  ],
};

export const ZENER_DIODE_TEXTS = {
  title: 'V-I Characteristics of a Zener Diode',
  subtitle: 'Reverse Zener Breakdown · Voltage Regulation · Forward Bias & Dynamic Resistance',
  objective:
    'Study the forward and reverse current-voltage (V-I) characteristics of a silicon Zener diode using a rheostat potential divider and series protection resistor, determine the Zener breakdown voltage V_Z and dynamic breakdown resistance r_z = ΔV/ΔI from at least five distinct reverse readings, and verify safe operation within the power rating.',
  apparatusHeading:
    'Labelled Apparatus Setup (DC Supply, Rheostat Potential Divider, 100 Ω Protection Resistor, Zener Diode, Voltmeter & Milliammeter)',
  tableHeading: 'Observation Table (Reverse Breakdown V_r, I_r & Forward Bias V_f, I_f in mA)',
  vivaHeading: 'Viva Questions & Answers (V-I Characteristics of a Zener Diode)',
  addReadingButton: 'Add Reading',
  printReportButton: 'Download PDF',
};

export const ZENER_DIODE_VIVA: VivaItem[] = [
  {
    id: 1,
    question: 'What is a Zener diode, and how does it differ from an ordinary silicon p-n junction diode?',
    answer:
      'A Zener diode is a heavily doped silicon p-n junction engineered with a very narrow depletion layer so that it undergoes sharp, reversible, non-destructive reverse breakdown at a precise Zener voltage V_Z (such as 5.1 V). Ordinary diodes are lightly doped and are usually damaged if driven into reverse breakdown.',
  },
  {
    id: 2,
    question: 'How does a Zener diode behave in forward bias versus reverse bias?',
    answer:
      'In forward bias, a Zener diode behaves just like an ordinary silicon diode with a forward knee voltage of about 0.7 V. In reverse bias, it blocks current cleanly until the applied voltage reaches V_Z, after which reverse current rises sharply while the voltage across the diode stays nearly constant.',
  },
  {
    id: 3,
    question: 'What is the physical mechanism behind Zener breakdown near 5.1 V?',
    answer:
      'Because the p and n regions are heavily doped, the depletion layer is extremely thin. Around 5 V reverse bias, the electric field across this thin barrier becomes intense enough (~10⁶ V/cm) to pull valence electrons directly across the band gap by quantum tunneling (Zener effect), producing a steep rise in reverse current.',
  },
  {
    id: 4,
    question: 'Why must a series current-limiting resistor always be used with a Zener diode in reverse breakdown?',
    answer:
      'Once breakdown starts, the Zener diode clamps the voltage near V_Z and its dynamic resistance drops to only a few ohms. The series resistor R_s absorbs the remaining voltage (V_tap − V_Z) and limits current I_r = (V_tap − V_Z) / R_s so power dissipation P = V_Z × I_r never exceeds the diode power rating.',
  },
  {
    id: 5,
    question: 'What is the maximum power rating precaution for a Zener diode, and how do you calculate maximum safe current?',
    answer:
      'Every Zener diode has a maximum allowable power dissipation P_max (for example 400–500 mW). Since P = V_Z × I_Z, the maximum safe current is I_Z(max) = P_max / V_Z (about 78 mA for a 400 mW, 5.1 V Zener). Exceeding P_max overheats and permanently destroys the junction.',
  },
  {
    id: 6,
    question: 'What is dynamic Zener resistance r_z, and why should a good voltage regulator have a very small r_z?',
    answer:
      'Dynamic Zener resistance r_z = ΔV_r / ΔI_r is the inverse slope of the steep linear breakdown line on the I–V graph. A smaller r_z means the diode voltage changes by a tiny amount even when reverse current varies widely, giving tighter voltage regulation.',
  },
  {
    id: 7,
    question: 'Why is a Zener diode widely used as a DC voltage regulator?',
    answer:
      'In the reverse breakdown region, the voltage across the Zener diode remains nearly constant at V_Z over a wide range of currents. Placing a load in parallel with a reverse-biased Zener diode (fed through a series resistor) keeps the load voltage steady even if input voltage or load current fluctuates.',
  },
  {
    id: 8,
    question: 'What is the difference between Zener breakdown and avalanche breakdown?',
    answer:
      'Zener breakdown occurs in heavily doped junctions at lower reverse voltages (below ~5–6 V) via direct quantum tunneling across a thin depletion layer, and has a negative temperature coefficient. Avalanche breakdown dominates above ~6 V in more lightly doped junctions through impact ionization (carrier multiplication), and has a positive temperature coefficient.',
  },
];

export const ZENER_DIODE_REPORT: LabReportContent = {
  objective:
    'To plot the forward and reverse V-I characteristics of a silicon Zener diode using a rheostat potential divider and series protection resistor, determine the Zener breakdown voltage V_Z and dynamic resistance r_z = ΔV/ΔI from at least five distinct reverse readings, and verify safe power dissipation.',
  theory: [
    'A Zener diode is a heavily doped silicon p-n junction designed specifically to operate reliably in the reverse breakdown region. In forward bias, it conducts just like a conventional silicon diode with a forward cut-in (knee) voltage near 0.7 V.',
    'In reverse bias, current stays practically zero until the applied voltage reaches the Zener breakdown voltage V_Z (nominally 5.1 V for a 1N4733A diode). Beyond V_Z, strong electric fields across the narrow depletion layer trigger sharp breakdown conduction while clamping the terminal voltage nearly constant.',
    'From the steep linear portion of the reverse breakdown I–V curve, extrapolating the tangent line back to I = 0 gives the experimental Zener breakdown voltage V_Z, and its inverse slope gives the dynamic breakdown resistance r_z = ΔV / ΔI. Throughout breakdown, diode power dissipation P = V_r × I_r must stay strictly below the maximum power rating P_max.',
  ],
  formula: 'r_z = ΔV / ΔI  |  V_Z = breakdown V-intercept  |  P = V × I ≤ P_max',
  apparatus: [
    'Silicon Zener diode (1N4733A, nominal 5.1 V, 400 mW safe lab rating) with marked cathode band',
    'Regulated DC Power Supply (0–14.5 V reverse / 0–6.5 V forward) with Power Key (K)',
    'Rheostat wired as a 3-terminal potential divider (potentiometer) for fine voltage control',
    'Series current-limiting protection resistor R_s = 100 Ω',
    'DC Voltmeter connected strictly in parallel across the Zener diode terminals',
    'DC Milliammeter (0–100 mA) wired strictly in series with the diode branch',
  ],
  procedure: [
    'Identify the cathode band (N-side) and anode (P-side) of the Zener diode. With the power key OFF, wire the DC supply across the two fixed terminals of the rheostat potential divider.',
    'Connect the rheostat wiper through the 100 Ω series protection resistor and milliammeter (mA) to the Zener cathode (N), returning the anode (P) to the negative terminal (reverse bias).',
    'Connect the DC voltmeter strictly in parallel directly across the Zener diode terminals.',
    'Move the rheostat wiper to 0.00 V, verify polarity carefully, and close the DC power key.',
    'Increase the reverse voltage smoothly from 0 V upward, taking at least 5 distinct reverse readings spanning both the flat pre-breakdown region and the steep breakdown region (I_r ≥ 5 mA), while strictly keeping power P = V_r × I_r ≤ 400 mW.',
    'Return the rheostat wiper to 0.00 V, switch the power key OFF, and reverse the Zener diode polarity for forward bias (Anode P to +, Cathode N to −).',
    'Close the power key and record forward-bias readings (V_f, I_f) across the forward knee region to verify normal silicon diode conduction.',
    'Plot I versus V on both sides (Quadrant I forward and Quadrant III reverse). Find Zener breakdown voltage V_Z from the breakdown tangent intercept and compute dynamic resistance r_z = ΔV / ΔI.',
  ],
  discussion: [
    'The bipolar I–V graph clearly displays two distinct regimes: normal silicon forward conduction above ~0.7 V in Quadrant I, and sharp, stable Zener breakdown near 5.1 V in Quadrant III.',
    'Because the dynamic breakdown resistance r_z = ΔV / ΔI is very small (~10 Ω), the voltage across the Zener diode changes very little across a large change in reverse current — confirming its suitability as a voltage regulator.',
    'Maintaining the 100 Ω series resistor and keeping P = V × I strictly below 400 mW protects the diode from thermal runaway.',
  ],
  precautions: [
    'NEVER EXCEED THE MAXIMUM POWER RATING: Monitor P = V × I continuously and never let Zener power dissipation exceed the safe 400 mW limit, or the diode will overheat and burn out.',
    'ALWAYS USE A SERIES PROTECTION RESISTOR: Keep the 100 Ω resistor strictly in series with the Zener diode at all times so reverse breakdown current remains controlled.',
    'CHECK POLARITY BEFORE SWITCHING POWER ON: Confirm cathode (N) faces positive (+) in reverse breakdown mode and anode (P) faces positive (+) in forward bias mode, with matching meter polarities.',
    'START RHEOSTAT WIPER AT ZERO: Always return the rheostat potential divider to 0.00 V before closing the key or switching between reverse and forward bias.',
    'CONNECT VOLTMETER DIRECTLY ACROSS THE DIODE: Place voltmeter leads directly across the Zener diode terminals alone (never across R_s) so V_Z readings are accurate.',
    'INCREASE VOLTAGE IN FINE STEPS NEAR BREAKDOWN: Once voltage approaches the breakdown cliff, advance the rheostat very gently because current rises steeply for tiny increases in tap voltage.',
  ],
};

export const HALF_WAVE_TEXTS = {
  title: 'Half-Wave Rectifier',
  subtitle: 'Single Silicon Diode · Dual-Trace Oscilloscope · Capacitor Filter · Ripple Factor & Efficiency',
  objective:
    'Observe AC-to-pulsating-DC conversion in a single-diode half-wave rectifier with and without a shunt capacitor filter, measure DC output voltage V_dc, ripple factor γ, and rectification efficiency η across at least three distinct AC input voltages, and plot V_dc versus AC input voltage.',
  apparatusHeading:
    'Labelled Apparatus Setup (AC Transformer, Power Switch S1, Silicon Diode D1, 100 μF Filter Capacitor, 1.0 kΩ Load & CRO/DMM)',
  tableHeading: 'Observation Table (Half-Wave Rectifier — V_in, V_dc, AC Ripple, γ & Efficiency η)',
  vivaHeading: 'Viva Questions & Answers (Half-Wave Rectifier)',
  addReadingButton: 'Add Reading',
  printReportButton: 'Download PDF',
};

export const HALF_WAVE_VIVA: VivaItem[] = [
  {
    id: 1,
    question: 'What is a half-wave rectifier, and why does only half of the AC cycle appear across the load?',
    answer:
      'A half-wave rectifier uses a single p-n junction diode in series with a load resistor to convert sinusoidal AC into pulsating DC. The diode is forward-biased and conducts during the positive half-cycle, while during the negative half-cycle it is reverse-biased and blocks current completely.',
  },
  {
    id: 2,
    question: 'What is the ripple factor γ, and what is its ideal value for an unfiltered half-wave rectifier?',
    answer:
      'The ripple factor γ = V_r(rms) / V_dc = √((V_rms(out) / V_dc)² − 1) measures how much unwanted AC fluctuation remains relative to the useful DC output. For an ideal unfiltered half-wave rectifier, V_rms = V_p/2 and V_dc = V_p/π, giving γ = √((π/2)² − 1) ≈ 1.21.',
  },
  {
    id: 3,
    question: 'What is the maximum theoretical rectification efficiency η of a half-wave rectifier, and why is it low?',
    answer:
      'The maximum theoretical efficiency is η = (P_dc / P_ac) × 100% = (4 / π²) × 100% ≈ 40.6%. It is low because the diode blocks the entire negative half-cycle of input power and much of the remaining output power is still AC ripple rather than steady DC.',
  },
  {
    id: 4,
    question: 'How does connecting a shunt capacitor filter across the load reduce ripple and increase V_dc?',
    answer:
      'During the positive peak, the diode charges the capacitor nearly up to V_p. Once the AC input drops below the capacitor voltage, the diode turns off and the capacitor slowly discharges through the load resistor R_L with time constant τ = R_L C, filling the zero-volt gaps, raising V_dc close to V_p, and sharply lowering γ.',
  },
  {
    id: 5,
    question: 'What is the fundamental ripple frequency of a half-wave rectifier powered by a 50 Hz AC mains supply?',
    answer:
      'Because only one positive pulse reaches the load during each complete input cycle, the output ripple frequency equals the input AC frequency: f_ripple = f_in = 50 Hz.',
  },
  {
    id: 6,
    question: 'What is Peak Inverse Voltage (PIV) for a half-wave rectifier diode, and why does it matter?',
    answer:
      'Peak Inverse Voltage is the maximum reverse voltage the diode must safely withstand during the non-conducting negative half-cycle. For an unfiltered half-wave rectifier, PIV = V_m (and with a capacitor filter charged to V_m, PIV rises up to 2 V_m); choosing a diode with a lower rating causes reverse breakdown.',
  },
  {
    id: 7,
    question: 'Why is the measured output peak slightly smaller than the transformer secondary peak V_m = √2 V_in?',
    answer:
      'A silicon diode requires roughly 0.7 V to overcome its internal potential barrier before conducting, plus a small voltage drop across its forward dynamic resistance r_f. Therefore the load peak is approximately V_p ≈ V_m − 0.7 V.',
  },
  {
    id: 8,
    question: 'Why must you observe polarity carefully when connecting an electrolytic filter capacitor?',
    answer:
      'Electrolytic capacitors use a thin oxide dielectric layer formed only for one voltage polarity. Connecting the positive terminal to negative voltage destroys the dielectric, causing heavy reverse leakage current, heating, and possible rupture.',
  },
];

export const HALF_WAVE_REPORT: LabReportContent = {
  objective:
    'To construct a single-diode half-wave rectifier, observe input and output waveforms on a dual-trace oscilloscope with and without a 100 μF shunt capacitor filter, measure V_dc, ripple factor γ, and efficiency η across at least three distinct AC input voltages, and plot V_dc versus AC input voltage.',
  theory: [
    'A half-wave rectifier converts alternating current (AC) into unidirectional pulsating direct current (DC) using one silicon p-n junction diode D1 in series with load resistor R_L. During each positive half-cycle where v_in(t) exceeds the silicon knee (~0.7 V), D1 conducts and delivers current through R_L; during each negative half-cycle, D1 blocks current so v_out(t) = 0.',
    'For an unfiltered half-wave pulse of peak amplitude V_p = V_m − V_γ, the average DC voltage is V_dc = V_p / π and the total RMS output voltage is V_rms(out) = V_p / 2. The AC ripple component is V_r(rms) = √(V_rms(out)² − V_dc²), giving an ideal ripple factor γ = V_r(rms) / V_dc ≈ 1.21 and ideal rectification efficiency η = (P_dc / P_ac) × 100% ≈ 40.6%.',
    'Adding a shunt electrolytic capacitor C across R_L stores energy near each positive peak and discharges exponentially (τ = R_L C) through R_L during the non-conducting interval. This raises V_dc toward V_p and reduces ripple factor roughly to γ ≈ 1 / (2√3 f R_L C).',
  ],
  formula: 'V_dc = V_p / π  |  V_r(rms) = √(V_rms² − V_dc²)  |  γ = V_r(rms) / V_dc  |  η = (P_dc / P_ac) × 100%',
  apparatus: [
    'Step-down AC transformer supply (3–15 V RMS, 50 Hz) with AC mains power switch S1',
    'Silicon rectifier diode (1N4007, V_γ ≈ 0.7 V)',
    'Load resistor R_L = 1.0 kΩ',
    'Switchable electrolytic filter capacitor C = 100 μF (polarized)',
    'Dual-trace Cathode-Ray / Digital Storage Oscilloscope (CRO/DSO)',
    'Digital Multimeter (DC V and AC V ranges) and connecting leads',
  ],
  procedure: [
    'Keep the AC power switch OFF. Connect the step-down transformer secondary, silicon diode D1 (cathode band toward output), and load resistor R_L = 1.0 kΩ in series.',
    'Ensure the 100 μF capacitor filter switch is OPEN (OFF). Connect oscilloscope Channel 1 across the transformer secondary and Channel 2 across R_L with a shared common ground clip.',
    'Select an initial AC input voltage (e.g. 4.0 V RMS), verify polarity, and close the AC power switch S1.',
    'Observe the dual-trace oscilloscope showing full sine input on CH1 and positive half-wave pulses (50 Hz) on CH2.',
    'Measure DC output voltage V_dc and AC ripple voltage V_r(rms) across R_L, then compute ripple factor γ = V_r(rms) / V_dc and rectification efficiency η.',
    'Repeat measurements for at least three distinct AC input voltages (e.g. 4.0 V, 8.0 V, 12.0 V RMS) without duplicating settings.',
    'Close the 100 μF capacitor filter switch across R_L, observe how the waveform smooths out and V_dc rises while ripple plunges, and record filtered readings for comparison.',
    'Plot V_dc versus AC input voltage V_in (RMS), evaluate mean ripple factor, efficiency, and percentage errors, then switch AC power OFF.',
  ],
  discussion: [
    'In unfiltered half-wave operation, DC output voltage V_dc rises linearly with AC input voltage V_in (offset slightly by the ~0.7 V silicon diode threshold), while ripple factor stays close to the theoretical 1.21 and efficiency remains just under 40.6% due to diode forward resistance.',
    'Connecting the 100 μF shunt capacitor filter dramatically smooths the 50 Hz pulsating output, cutting ripple factor by more than 90% and lifting V_dc close to the peak input voltage.',
  ],
  precautions: [
    'ALWAYS START WITH AC POWER OFF: Keep mains power switch S1 OFF while building the circuit, checking diode orientation, or connecting the capacitor.',
    'CHECK DIODE AND CAPACITOR POLARITY: Ensure the diode cathode band faces the positive output rail and the electrolytic capacitor (+) lead connects strictly to the positive node.',
    'USE COMMON OSCILLOSCOPE GROUND: Connect both Channel 1 and Channel 2 ground clips to the exact same bottom return node to avoid shorting out the diode.',
    'DO NOT EXCEED DIODE PIV OR CAPACITOR VOLTAGE RATING: Keep secondary peak voltage well below the voltage ratings of both the 1N4007 diode and the electrolytic capacitor.',
    'DISCHARGE THE FILTER CAPACITOR BEFORE DISMANTLING: Switch AC power OFF and let the 100 μF capacitor discharge through R_L before disconnecting leads.',
  ],
};

export const FULL_WAVE_TEXTS = {
  title: 'Full-Wave Rectifier',
  subtitle: 'Centre-Tapped & 4-Diode Bridge · Dual-Trace Oscilloscope · Capacitor Filter · Comparison with Half-Wave',
  objective:
    'Study AC-to-DC conversion in both Centre-Tapped (2-diode) and Bridge (4-diode) full-wave rectifiers with selectable shunt capacitor filter, measure V_dc, ripple factor γ, and rectification efficiency η across at least three distinct AC input voltages, plot V_dc versus AC input voltage, and compare performance with a half-wave rectifier.',
  apparatusHeading:
    'Labelled Apparatus Setup (AC Transformer, Power Switch S1, Centre-Tap / Bridge Diodes, 100 μF Filter Capacitor, 1.0 kΩ Load & CRO/DMM)',
  tableHeading: 'Observation Table (Full-Wave Rectifier — Topology, Filter C, V_in, V_dc, Ripple γ & Efficiency η)',
  vivaHeading: 'Viva Questions & Answers (Full-Wave Rectifier)',
  addReadingButton: 'Add Reading',
  printReportButton: 'Download PDF',
};

export const FULL_WAVE_VIVA: VivaItem[] = [
  {
    id: 1,
    question: 'How does a full-wave rectifier differ from a half-wave rectifier in utilizing the AC input cycle?',
    answer:
      'A half-wave rectifier discards the entire negative half-cycle, delivering only one pulse per AC period (50 Hz). A full-wave rectifier steers current through the load in the same direction during BOTH positive and negative half-cycles, producing two pulses per AC period (100 Hz) and roughly doubling DC output voltage and efficiency.',
  },
  {
    id: 2,
    question: 'What are the ideal unfiltered ripple factor γ and maximum efficiency η of a full-wave rectifier compared with half-wave?',
    answer:
      'For an ideal unfiltered full-wave rectifier, V_dc = 2 V_p / π and V_rms = V_p / √2, giving ripple factor γ = √((π / 2√2)² − 1) ≈ 0.482 (less than half of half-wave’s 1.21) and maximum efficiency η = (8 / π²) × 100% ≈ 81.2% (double half-wave’s 40.6%).',
  },
  {
    id: 3,
    question: 'Compare the Centre-Tapped (2-diode) rectifier and the Bridge (4-diode) rectifier.',
    answer:
      'A centre-tapped rectifier uses only 2 diodes (so only 1 diode forward drop of ~0.7 V occurs per half-cycle), but it requires a bulkier, costlier centre-tapped transformer and each diode must withstand PIV = 2 V_m. A bridge rectifier uses 4 diodes (2 in series per half-cycle, ~1.4 V total drop), needs no centre-tap transformer, uses the full secondary winding, and requires only half the Peak Inverse Voltage (PIV = V_m).',
  },
  {
    id: 4,
    question: 'Why is the output ripple frequency of a 50 Hz full-wave rectifier equal to 100 Hz?',
    answer:
      'Because both the positive and negative half-cycles of the 50 Hz AC waveform produce identical positive pulses across the load resistor, repeating twice every 20 ms input period — so T_ripple = 10 ms and f_ripple = 2f = 100 Hz.',
  },
  {
    id: 5,
    question: 'Why is a full-wave rectifier much easier to filter with a capacitor than a half-wave rectifier?',
    answer:
      'Because the capacitor is recharged twice as often (every 10 ms at 100 Hz instead of every 20 ms at 50 Hz). Having half the discharge interval between charging peaks cuts peak-to-peak ripple and ripple factor roughly in half for the exact same capacitor C and load resistor R_L.',
  },
  {
    id: 6,
    question: 'Why is V_dc slightly lower in a 4-diode Bridge rectifier than in a 2-diode Centre-Tapped rectifier for the same RMS voltage?',
    answer:
      'In a bridge rectifier, current must pass through TWO silicon diodes in series during every half-cycle (D1 + D4 on the positive half, D2 + D3 on the negative half), losing ~1.4 V instead of ~0.7 V in a centre-tapped circuit.',
  },
  {
    id: 7,
    question: 'What is the Peak Inverse Voltage (PIV) rating needed for diodes in Centre-Tapped vs Bridge rectifiers?',
    answer:
      'In a centre-tapped full-wave rectifier, the non-conducting diode sees the full end-to-end secondary voltage, so PIV = 2 V_m. In a bridge rectifier, each reverse-biased diode sees only the secondary peak voltage, so PIV = V_m — making bridge circuits safer at higher voltages.',
  },
  {
    id: 8,
    question: 'What happens if one diode in a 4-diode bridge rectifier opens (burns out) or is installed backwards?',
    answer:
      'If one diode fails open, one half-cycle path breaks and the circuit degrades into a half-wave rectifier (50 Hz pulses, half V_dc, higher ripple). If one diode is installed backwards, it forms a direct short circuit across the transformer secondary during one half-cycle, blowing the diode or fuse.',
  },
];

export const FULL_WAVE_REPORT: LabReportContent = {
  objective:
    'To assemble and compare Centre-Tapped (2-diode) and Bridge (4-diode) full-wave rectifiers on a dual-trace oscilloscope with and without a 100 μF shunt capacitor filter, measure V_dc, ripple factor γ, and efficiency η across at least three distinct AC input voltages, plot V_dc versus input voltage, and compare performance against a half-wave rectifier.',
  theory: [
    'A full-wave rectifier converts both positive and negative half-cycles of an AC sine wave into unidirectional pulses across load resistor R_L, doubling the output ripple frequency to f_ripple = 2f = 100 Hz. It can be built either as a 2-diode Centre-Tapped circuit (1 diode drop ~0.7 V, PIV = 2 V_m) or a 4-diode Bridge circuit (2 series diode drops ~1.4 V, standard transformer, PIV = V_m).',
    'For an unfiltered full-wave output of peak V_p, the average DC voltage is V_dc = 2 V_p / π (double half-wave) and the RMS output voltage is V_rms(out) = V_p / √2. This yields an ideal ripple factor γ = √((V_rms / V_dc)² − 1) ≈ 0.482 and ideal rectification efficiency η = (P_dc / P_ac) × 100% ≈ 81.2% (double half-wave).',
    'Adding a shunt electrolytic capacitor C = 100 μF across R_L charges every 10 ms (100 Hz), halving the discharge duration compared with half-wave filtering and reducing ripple roughly to γ ≈ 1 / (4√3 f R_L C) ≈ 0.029.',
  ],
  formula: 'V_dc = 2 V_p / π  |  V_r(rms) = √(V_rms² − V_dc²)  |  γ = V_r(rms) / V_dc  |  η = (P_dc / P_ac) × 100%',
  apparatus: [
    'Step-down AC transformer supply (3–15 V RMS, 50 Hz, Centre-Tapped or Standard) with AC mains power switch S1',
    'Four matched silicon rectifier diodes (1N4007, V_γ ≈ 0.7 V)',
    'Load resistor R_L = 1.0 kΩ',
    'Switchable electrolytic filter capacitor C = 100 μF (polarized)',
    'Dual-trace Cathode-Ray / Digital Storage Oscilloscope (CRO/DSO)',
    'Digital Multimeter (DC V and AC V ranges) and connecting leads',
  ],
  procedure: [
    'Keep AC power switch S1 OFF. Wire either the 2-diode Centre-Tapped rectifier or the 4-diode Bridge rectifier, verifying every diode cathode band orientation carefully.',
    'Connect load resistor R_L = 1.0 kΩ across the DC (+) and (−) output rails with the 100 μF filter capacitor switch OPEN (OFF).',
    'Select an initial AC input voltage (e.g. 4.0 V RMS), verify polarity, and close AC power switch S1.',
    'Observe the dual-trace oscilloscope showing the 50 Hz sinusoidal input and continuous 100 Hz full-wave rectified pulses across R_L.',
    'Measure DC output voltage V_dc and AC ripple voltage V_r(rms), then compute ripple factor γ = V_r(rms) / V_dc and rectification efficiency η.',
    'Repeat across at least three distinct AC input voltages (e.g. 4.0 V, 8.0 V, 12.0 V RMS) in the same topology without duplicating settings.',
    'Switch the 100 μF shunt capacitor filter ON to observe very smooth DC output and halved ripple, and test both Centre-Tapped and Bridge configurations to observe the 1× vs 2× diode drop.',
    'Plot V_dc versus AC input voltage V_in (RMS), verify mean ripple factor and efficiency against ideal full-wave values, compare with half-wave results, and switch AC power OFF.',
  ],
  discussion: [
    'Full-wave rectification approximately doubles both DC output voltage V_dc and rectification efficiency η (~80% vs ~40%) while cutting unfiltered ripple factor by more than half (~0.48 vs ~1.21) compared with a half-wave rectifier.',
    'Bridge rectification eliminates the need for a centre-tapped transformer at the small cost of an extra ~0.7 V series diode drop, while the 100 Hz pulse rate makes shunt capacitor filtering twice as effective.',
  ],
  precautions: [
    'ALWAYS START WITH AC POWER OFF: Keep mains power switch S1 OFF whenever wiring diodes, switching between Centre-Tapped and Bridge topologies, or connecting the capacitor.',
    'VERIFY ALL BRIDGE DIODE ORIENTATIONS: Even a single reversed diode in a 4-diode bridge shorts the transformer secondary during one half-cycle.',
    'OBSERVE ELECTROLYTIC CAPACITOR POLARITY: Always connect the (+) terminal of the 100 μF capacitor to the positive DC output rail and (−) to the DC return rail.',
    'AVOID OSCILLOSCOPE GROUND SHORT IN BRIDGE MODE: Never clip both grounded oscilloscope probe leads to different bridge nodes; reference the load cleanly.',
    'DISCHARGE THE FILTER CAPACITOR BEFORE DISMANTLING: Switch AC power OFF and allow the 100 μF capacitor to discharge through R_L before removing leads.',
  ],
};

export const TRANSISTOR_CE_TEXTS = {
  title: 'Transistor Characteristics (CE Configuration)',
  subtitle: 'NPN Bipolar Junction Transistor · Input (I_B vs V_BE) · Output Family (I_C vs V_CE) · Current Gain β',
  objective:
    'Study the input characteristics (I_B vs V_BE) and output characteristic family curves (I_C vs V_CE) of a silicon NPN transistor in Common-Emitter (CE) configuration across at least three distinct base currents I_B, and determine its DC current gain β_dc = I_C / I_B and AC current gain β_ac = ΔI_C / ΔI_B safely within maximum device ratings.',
  apparatusHeading:
    'Labelled Apparatus Setup (DC Switch S1, Base Supply V_BB, μA Meter, Silicon NPN Transistor, mA Meter & Collector Supply V_CC)',
  tableHeading: 'Observation Table (CE Input & Output Characteristics: V_BE, I_B, V_CE, I_C & β)',
  vivaHeading: 'Viva Questions & Answers (Transistor Characteristics — CE Configuration)',
  addReadingButton: 'Add Reading',
  printReportButton: 'Download PDF',
};

export const TRANSISTOR_CE_VIVA: VivaItem[] = [
  {
    id: 1,
    question: 'Why is the Common-Emitter (CE) configuration the most widely used transistor configuration?',
    answer:
      'In the Common-Emitter configuration, the transistor provides both high current gain (β ≈ 50–300) and high voltage gain simultaneously, resulting in the highest power gain among CE, CB, and CC configurations along with convenient moderate input and output resistances.',
  },
  {
    id: 2,
    question: 'How are the two p-n junctions of an NPN transistor biased in the active region?',
    answer:
      'For active-region amplification, the Base-Emitter (B-E) junction is forward biased (V_BE ≈ 0.65–0.75 V for silicon) and the Collector-Base (C-B) junction is reverse biased (V_CE > V_BE). Electrons injected from the emitter diffuse across the thin base and are swept into the collector.',
  },
  {
    id: 3,
    question: 'What are the three distinct operating regions visible on the CE output characteristic curves?',
    answer:
      'The three regions are: (1) Cutoff region (I_B = 0, I_C ≈ I_CEO ≈ 0, both junctions reverse biased), (2) Saturation region (V_CE < 0.3–0.5 V, both junctions forward biased, I_C rises steeply with V_CE), and (3) Active region (V_CE ≥ 1 V, I_C is nearly flat and proportional to I_B as I_C ≈ β·I_B).',
  },
  {
    id: 4,
    question: 'Define DC current gain β_dc and AC current gain β_ac, and state how unit conversion affects the formula.',
    answer:
      'DC current gain is β_dc = I_C / I_B at a steady active operating point, while AC current gain is β_ac = ΔI_C / ΔI_B at constant V_CE. Because I_C is measured in milliamperes (mA) and I_B in microamperes (μA), you must convert I_B to mA (divide μA by 1000) before dividing, otherwise β will be off by a factor of 1000.',
  },
  {
    id: 5,
    question: 'Why do the CE output characteristic curves slope slightly upward as V_CE increases in the active region?',
    answer:
      'This gentle upward tilt is caused by the Early effect (base-width modulation). Increasing V_CE widens the reverse-biased collector-base depletion layer, narrowing the effective base width. Less recombination occurs in the narrower base, so I_C rises slightly with V_CE as I_C = β_0 I_B (1 + V_CE / V_A).',
  },
  {
    id: 6,
    question: 'Why does the CE input characteristic curve (I_B vs V_BE) look like a forward-biased silicon diode curve?',
    answer:
      'Because the input circuit of a Common-Emitter transistor is literally the forward-biased Base-Emitter p-n junction. Below the silicon knee voltage (~0.6 V), I_B is negligible; above ~0.65 V, I_B rises exponentially with V_BE.',
  },
  {
    id: 7,
    question: 'Why must you never exceed the maximum collector current I_C(max) and collector-emitter voltage V_CE(max) ratings?',
    answer:
      'Exceeding V_CE(max) can trigger destructive collector-emitter avalanche breakdown, while exceeding I_C(max) or maximum collector power dissipation P_C(max) = V_CE × I_C overheats the semiconductor junction (thermal runaway) and permanently destroys the transistor.',
  },
  {
    id: 8,
    question: 'How is the CE current gain β related to the Common-Base current gain α?',
    answer:
      'Since emitter current I_E = I_B + I_C, the two current gains satisfy β = α / (1 − α) and α = β / (β + 1). For example, when β = 100, α = 100 / 101 ≈ 0.990.',
  },
];

export const TRANSISTOR_CE_REPORT: LabReportContent = {
  objective:
    'To plot the input characteristics (I_B vs V_BE) and output characteristic family curves (I_C vs V_CE) of a silicon NPN bipolar junction transistor in Common-Emitter (CE) configuration across at least three distinct base currents I_B, and determine its DC and AC current gain β safely within maximum device ratings.',
  theory: [
    'In the Common-Emitter (CE) configuration of a silicon NPN transistor, the emitter terminal is connected to the common reference (ground) shared by both the input (base-emitter) loop and the output (collector-emitter) loop.',
    'The input characteristics plot base current I_B (μA) against forward base-emitter voltage V_BE (V) at constant V_CE. Because the B-E junction is a forward-biased silicon p-n junction, current stays negligible below ~0.6 V and increases steeply past the knee voltage (~0.65–0.70 V), yielding dynamic input resistance r_i = ΔV_BE / ΔI_B.',
    'The output characteristics plot collector current I_C (mA) against collector-emitter voltage V_CE (V) for a family of constant base currents I_B (e.g., 20, 40, 60, 80 μA). Beyond the saturation knee (V_CE ≈ 0.2–0.5 V), the transistor enters the active region where I_C ≈ β_0 · I_B · (1 + V_CE / V_A). The DC current gain is β_dc = I_C / I_B, the AC current gain is β_ac = ΔI_C / ΔI_B, and the output dynamic resistance is r_o = ΔV_CE / ΔI_C.',
  ],
  formula: 'β_dc = I_C / I_B  |  β_ac = ΔI_C / ΔI_B  |  r_i = ΔV_BE / ΔI_B  |  r_o = ΔV_CE / ΔI_C  |  P_C = V_CE × I_C',
  apparatus: [
    'Silicon NPN bipolar junction transistor (BC547 / 2N2222 class, β_0 ≈ 100)',
    'Dual regulated DC power supplies: Base supply V_BB (with fine rheostat) and Collector supply V_CC (0–12 V)',
    'Dual DC power switch (Key S1)',
    'DC Microammeter (0–150 μA) in series with Base and DC Voltmeter (0–1 V) across B-E',
    'DC Milliammeter (0–15 mA) in series with Collector and DC Voltmeter (0–12 V) across C-E',
    'Connecting wires and breadboard / experimental kit',
  ],
  procedure: [
    'Keep DC power switch S1 OFF. Identify the Emitter (E), Base (B), and Collector (C) pins of the NPN transistor and wire the Common-Emitter circuit with Emitter grounded.',
    'Connect the microammeter (μA) in series with the Base, the milliammeter (mA) in series with the Collector, and voltmeters strictly in parallel across B-E and C-E.',
    'Confirm both DC supplies V_BB and V_CC are at zero and switch Key S1 ON.',
    'For Input Characteristics: hold V_CE constant (e.g., 5.0 V), vary V_BE smoothly from 0.00 V to 0.76 V, and record base current I_B (μA) at each step.',
    'For Output Characteristics: set base current I_B to a first steady value (e.g., 20 μA), sweep V_CE from 0.2 V through 10.0 V, and record collector current I_C (mA) at each V_CE.',
    'Repeat the V_CE sweep for at least two more distinct base currents (such as 40 μA and 60 μA) while strictly keeping V_CE ≤ 12 V and I_C ≤ 15 mA.',
    'Plot the family of output curves (I_C vs V_CE for each constant I_B) and the input curve (I_B vs V_BE).',
    'Compute DC current gain β_dc = I_C / I_B and AC current gain β_ac = ΔI_C / ΔI_B in the active region, compare with the nominal transistor specification, and switch Key S1 OFF.',
  ],
  discussion: [
    'The output family curves clearly separate into saturation (V_CE < 0.5 V) and active (V_CE ≥ 1.0 V) regions, with collector current spaced nearly proportionally to base current I_B (confirming β ≈ 100).',
    'The mild upward slope of each constant-I_B curve in the active region demonstrates the Early effect (base-width modulation), giving a finite high output resistance r_o of tens of kilohms.',
    'The input characteristic curve closely matches a forward-biased silicon diode with cut-in knee around 0.65 V.',
  ],
  precautions: [
    'NEVER EXCEED MAXIMUM I_C AND V_CE RATINGS: Always keep collector current I_C ≤ 15 mA, collector-emitter voltage V_CE ≤ 12 V, and collector power dissipation P_C = V_CE × I_C ≤ 150 mW to prevent overheating, breakdown, and permanent transistor damage.',
    'ALWAYS START WITH DC POWER OFF: Keep Key S1 OFF while wiring the transistor or verifying pinout (E, B, C) and return both supply knobs to 0 V before closing S1.',
    'CHECK POLARITY FOR NPN TRANSISTOR: Ensure both V_BB and V_CC positive terminals bias Base and Collector positively relative to the grounded Emitter.',
    'USE CORRECT CURRENT METER RANGES: Always use a microammeter (μA) in the Base lead and a milliammeter (mA) in the Collector lead, wired strictly in series.',
    'KEEP BASE CURRENT CONSTANT DURING OUTPUT SWEEPS: Minor base-width modulation can shift I_B slightly as V_CE rises; maintain steady I_B for each family curve.',
    'CONVERT μA TO mA BEFORE COMPUTING β: Divide I_B in microamperes by 1000 to express both I_C and I_B in milliamperes before calculating β = I_C / I_B.',
  ],
};

export const TRANSISTOR_AMP_TEXTS = {
  title: 'Transistor Amplifier',
  subtitle: 'Common-Emitter RC-Coupled Voltage Amplifier · Frequency Response · −3 dB Bandwidth',
  objective:
    'Measure the voltage gain A_v = V_out / V_in of a Common-Emitter RC-coupled silicon NPN transistor amplifier across at least five distinct frequencies from low audio to high frequency, observe the 180° phase inversion between input and output, and determine the mid-band gain A_mid and −3 dB bandwidth BW = f_H − f_L.',
  apparatusHeading:
    'Labelled Apparatus Setup (Signal Generator, Coupling Capacitors, +12 V DC Supply, Bias Network, BC547 Transistor & Dual-Trace Oscilloscope)',
  tableHeading: 'Observation Table (Frequency Response: f, V_in, V_out, A_v & Gain in dB)',
  vivaHeading: 'Viva Questions & Answers (Transistor Amplifier)',
  addReadingButton: 'Add Reading',
  printReportButton: 'Download PDF',
};

export const TRANSISTOR_AMP_VIVA: VivaItem[] = [
  {
    id: 1,
    question: 'Why does a Common-Emitter (CE) transistor amplifier produce a 180° phase shift between input and output voltages?',
    answer:
      'During the positive half-cycle of the input signal, base-emitter voltage and base current increase, which increases collector current I_C. Because V_out = V_CC − I_C R_C, a larger voltage drop across R_C pulls the collector voltage down, producing a negative output half-cycle (180° phase inversion).',
  },
  {
    id: 2,
    question: 'What is the role of the input and output coupling capacitors (C_in and C_out) in an RC-coupled amplifier?',
    answer:
      'Coupling capacitors block DC bias voltages from leaking into the signal generator or load while offering low reactance to AC signals so the audio signal passes cleanly into the base and out of the collector.',
  },
  {
    id: 3,
    question: 'Why is an emitter bypass capacitor C_E connected in parallel with the emitter resistor R_E?',
    answer:
      'Resistor R_E stabilizes the DC Q-point against temperature drift, but if left unbypassed it introduces negative AC feedback that sharply reduces voltage gain. Placing C_E in parallel shorts AC signals to ground around R_E so the amplifier achieves high mid-band voltage gain.',
  },
  {
    id: 4,
    question: 'Why does the voltage gain of an RC-coupled amplifier drop at very low frequencies?',
    answer:
      'Capacitive reactance X_C = 1 / (2πfC) increases as frequency f decreases. At low frequencies, C_in, C_out, and C_E drop a significant share of the AC signal voltage, causing overall gain to fall below the mid-band plateau.',
  },
  {
    id: 5,
    question: 'Why does the voltage gain fall off at very high frequencies?',
    answer:
      'At high frequencies, internal transistor junction capacitances (base-emitter and collector-base Miller capacitance) and stray wiring capacitances act like low-reactance paths to ground, shunting part of the AC signal away and reducing gain.',
  },
  {
    id: 6,
    question: 'How are the lower cutoff frequency f_L, upper cutoff frequency f_H, and bandwidth BW defined?',
    answer:
      'The cutoff (half-power) frequencies f_L and f_H are the frequencies where voltage gain drops to 1 / √2 ≈ 0.707 of the mid-band gain A_mid (a drop of −3 dB, where output power is halved). The amplifier bandwidth is BW = f_H − f_L.',
  },
  {
    id: 7,
    question: 'Why must the AC input signal amplitude V_in be kept small (for example 10–30 mV)?',
    answer:
      'Because the amplifier multiplies V_in by roughly 80×, an input signal that is too large drives the collector voltage toward +12 V (cutoff) or near 0 V (saturation), causing flat-topped waveform clipping and invalid gain readings.',
  },
  {
    id: 8,
    question: 'Why is voltage-divider biasing (R1, R2, R_E) preferred for a CE amplifier stage?',
    answer:
      'Voltage-divider biasing makes the DC operating point (Q-point) nearly independent of variations in transistor current gain β and temperature, keeping the quiescent collector voltage centred near V_CC / 2 for maximum undistorted output swing.',
  },
];

export const TRANSISTOR_AMP_REPORT: LabReportContent = {
  objective:
    'To study the frequency response of a Common-Emitter RC-coupled silicon NPN transistor amplifier, measure its voltage gain A_v = V_out / V_in across at least five distinct frequencies, observe 180° phase inversion, and determine its mid-band gain A_mid and −3 dB bandwidth BW = f_H − f_L.',
  theory: [
    'In a single-stage Common-Emitter (CE) RC-coupled amplifier, voltage-divider resistors R1 and R2 together with emitter resistor R_E establish a stable DC quiescent Q-point in the middle of the active region of the NPN transistor (BC547) powered by +12 V DC.',
    'A small AC input signal V_in is coupled to the base through capacitor C_in, while emitter bypass capacitor C_E shorts AC signals around R_E for maximum mid-band voltage gain A_v = V_out / V_in (approximately 80 in the mid-band), with a 180° phase inversion between V_in and V_out.',
    'Across frequency, gain follows a band-pass response: coupling and bypass capacitors cause roll-off below the lower −3 dB cutoff f_L, mid-band gain stays flat near A_mid, and internal junction capacitances cause roll-off above the upper −3 dB cutoff f_H. At both half-power frequencies, A_v = 0.707 × A_mid (−3 dB), and bandwidth is BW = f_H − f_L.',
  ],
  formula: 'A_v = V_out / V_in  |  Gain (dB) = 20 log₁₀(A_v)  |  A_(-3 dB) = 0.707 × A_mid  |  BW = f_H − f_L',
  apparatus: [
    'Silicon NPN transistor (BC547) in Common-Emitter RC-coupled amplifier circuit',
    'Voltage-divider bias and load resistors (R1, R2, R_C, R_E) and coupling/bypass capacitors (C_in, C_out, C_E)',
    'Regulated +12 V DC power supply with power switch S1',
    'Audio signal generator (20 Hz to 500 kHz, Sine/Triangle wave, 10–40 mV amplitude)',
    'Dual-trace Cathode Ray Oscilloscope (CRO) for simultaneous V_in and V_out observation',
  ],
  procedure: [
    'Keep DC power switch S1 OFF while inspecting the Common-Emitter RC-coupled amplifier circuit and verifying electrolytic capacitor polarity and transistor pinout.',
    'Connect the signal generator to the input capacitor C_in and attach oscilloscope Channel 1 to V_in and Channel 2 to V_out with a shared ground clip.',
    'Set a small undistorted input signal (such as 20 mV peak sine wave at 1 kHz) and switch +12 V DC power ON.',
    'Confirm clean amplification and 180° phase inversion on the dual-trace oscilloscope without waveform clipping.',
    'Keep V_in constant and sweep frequency across low-frequency (20–300 Hz), mid-band (1–20 kHz), and high-frequency (60–500 kHz) bands, recording V_in, V_out, and A_v = V_out / V_in at five or more distinct frequencies.',
    'Plot voltage gain A_v versus frequency on a logarithmic frequency axis, mark the 0.707 × A_mid (−3 dB) line to find f_L, f_H, and bandwidth BW = f_H − f_L, then switch DC power OFF.',
  ],
  discussion: [
    'The measured frequency response confirms three distinct regions: low-frequency roll-off dominated by coupling/bypass capacitors, a flat mid-band plateau near A_mid ≈ 80, and high-frequency roll-off governed by transistor junction capacitances.',
    'Dual-trace oscilloscope waveforms clearly show the characteristic 180° phase inversion of the Common-Emitter topology whenever the input amplitude stays within linear limits.',
  ],
  precautions: [
    'START WITH DC POWER OFF: Keep switch S1 OFF while checking resistor values, transistor pins, and electrolytic capacitor polarity.',
    'KEEP INPUT AMPLITUDE SMALL: Use 10–30 mV peak input so the amplified output waveform stays unclipped in the linear active region.',
    'MAINTAIN CONSTANT V_in ACROSS FREQUENCIES: Re-check the input amplitude on Channel 1 whenever changing generator frequency.',
    'MATCH UNITS BEFORE DIVIDING: Convert mV and V to the same unit before calculating A_v = V_out / V_in.',
    'SPAN ALL THREE FREQUENCY BANDS: Take readings across low, mid-band, and high frequencies so both −3 dB cutoff points f_L and f_H are clearly captured.',
  ],
};

export const SPECTROMETER_SETUP_TEXTS = {
  title: 'Spectrometer Setup and Adjustment',
  subtitle: 'Optical Focusing · Prism Table Levelling · Circular Vernier Reading (VC = 1′)',
  objective:
    'Perform the three essential mechanical and optical adjustments of a prism spectrometer—focusing the telescope for parallel rays, focusing the collimator slit, and levelling the prism table—then determine the Vernier Constant (VC = 1′) and practise reading at least three distinct circular vernier angles accurately.',
  apparatusHeading:
    'Labelled Apparatus Setup (Collimator & Slit, Levelled Prism Table, Astronomical Telescope & Circular Vernier Scale)',
  tableHeading: 'Observation Table (Circular Vernier Angle Reading Practice: MSR, VSR, Observed vs True Angle)',
  vivaHeading: 'Viva Questions & Answers (Spectrometer Setup and Adjustment)',
  addReadingButton: 'Add Reading',
  printReportButton: 'Download PDF',
};

export const SPECTROMETER_SETUP_VIVA: VivaItem[] = [
  {
    id: 1,
    question: 'What are the three main parts of an optical prism spectrometer?',
    answer:
      'The three main parts are: (1) the Collimator, which produces a parallel beam of light from a narrow illuminated slit; (2) the rotatable circular Prism Table, which holds the prism or grating horizontally at the centre; and (3) the rotatable Astronomical Telescope with a circular vernier scale for measuring beam angles.',
  },
  {
    id: 2,
    question: 'Why must the eyepiece be focused on the cross-wires before focusing the telescope on a distant object?',
    answer:
      'Focusing the eyepiece first places the cross-wires at your relaxed viewing distance so they appear razor-sharp. Only then can you move the objective lens to bring the distant image onto the exact same plane as the cross-wires with zero parallax.',
  },
  {
    id: 3,
    question: 'How do you verify that the collimator is producing parallel rays of light?',
    answer:
      'First focus the telescope for parallel rays using a distant object. Then point the telescope straight into the illuminated collimator and adjust only the collimator draw-tube (never the telescope focus) until the vertical slit image is sharpest on the cross-wires with no parallax.',
  },
  {
    id: 4,
    question: 'What is the Schuster method of optical adjustment?',
    answer:
      'When no distant object is available, Schuster’s method uses a prism placed slightly away from minimum deviation. You alternate focusing the telescope for the narrower slit image and the collimator for the wider slit image across two prism positions until both images stay simultaneously sharp.',
  },
  {
    id: 5,
    question: 'Why must the prism table be levelled carefully with a spirit level?',
    answer:
      'If the prism table is tilted, the refracting edge of the prism will not be perpendicular to the horizontal plane of the collimator and telescope, causing refracted spectral lines to tilt or drift vertically out of the telescope field of view.',
  },
  {
    id: 6,
    question: 'How do you calculate the Vernier Constant (least count) of a standard spectrometer?',
    answer:
      'Each main-scale division equals 0.5° = 30 arcminutes (30′), and 30 vernier divisions span 29 main-scale divisions. Therefore Vernier Constant VC = 1 MSD − 1 VSD = 30′ − (29/30)×30′ = 30′ / 30 = 1′ (one arcminute, or 0.0167°).',
  },
  {
    id: 7,
    question: 'How do you read an angle from the circular main scale and vernier scale?',
    answer:
      'Read the last main-scale mark (whole degree or half-degree 30′ mark) immediately before the vernier 0 mark as the Main Scale Reading (MSR). Find which vernier division (0–29) aligns best with any main-scale line (VSR), multiply by VC = 1′, and add: Total Angle = MSR + VSR × 1′.',
  },
  {
    id: 8,
    question: 'Why does a real spectrometer provide two vernier windows (V₁ and V₂) placed 180° apart?',
    answer:
      'Taking readings on two diametrically opposite verniers V₁ and V₂ and averaging their angular differences cancels any error caused by slight eccentricity (off-centre mounting) between the rotation axis and the graduated circular scale.',
  },
];

export const SPECTROMETER_SETUP_REPORT: LabReportContent = {
  objective:
    'To perform the preliminary optical and mechanical adjustments of a prism spectrometer (eyepiece focus, parallel-ray telescope and collimator alignment, and prism table levelling), verify its Vernier Constant (VC = 1′), and take accurate circular vernier readings at three or more distinct angles.',
  theory: [
    'A spectrometer requires strictly parallel rays of light passing horizontally over a level prism table so angular measurements of reflection, refraction, or diffraction are free from parallax and vertical tilt errors.',
    'The telescope is focused for infinity by first sharpening the cross-wires through the Ramsden eyepiece and then focusing the objective on a distant object. Next, the illuminated collimator slit is focused into the already-focused telescope so the collimator emits parallel light.',
    'The circular main scale is graduated in 0.5° (30′) steps, and 30 vernier divisions equal 29 main-scale divisions, yielding Vernier Constant VC = 30′ / 30 = 1′ (0.0167°). Every angular reading equals MSR + VSR × VC.',
  ],
  formula: 'VC = (1 MSD) / N = 30′ / 30 = 1′ (0.0167°)  |  Total Angle = MSR + (VSR × VC)',
  apparatus: [
    'Optical prism spectrometer with collimator, rotatable prism table, and rotatable astronomical telescope',
    'Graduated 360° circular brass main scale (1 MSD = 30′) with vernier window (30 VSD = 29 MSD, VC = 1′)',
    'Monochromatic light lamp and narrow adjustable entrance slit',
    'Bubble spirit level for two-axis prism table levelling',
    'Magnifying reading glass for vernier coincidence inspection',
  ],
  procedure: [
    'With the lamp OFF, inspect the collimator, prism table, telescope, and circular brass scale, and verify 1 MSD = 30′ and 30 VSD = 29 MSD (VC = 1′).',
    'Focus the Ramsden eyepiece until the cross-wires look sharp against a soft bright background.',
    'Aim the telescope at a distant object and adjust the objective focus until the distant image is sharp on the cross-wires with zero parallax.',
    'Switch the lamp ON, point the telescope straight into the collimator, and slide only the collimator draw-tube until the vertical slit image is razor-sharp.',
    'Place the spirit level across two prism-table levelling screws to centre the bubble, then turn it 90° toward the third screw to level the table along both perpendicular axes.',
    'Rotate the telescope to at least three distinct angular positions, determine MSR and best coinciding VSR at each position, compute Observed Angle = MSR + VSR × 1′, compare against the true setting, and switch the lamp OFF.',
  ],
  discussion: [
    'Completing eyepiece focus, telescope parallel-ray focus, collimator alignment, and two-axis spirit-level levelling before taking angular measurements eliminates parallax and tilted spectral lines.',
    'Plotting observed vernier readings against true angular positions along the y = x line confirms mastery of reading half-degree (30′) main-scale marks and 1′ vernier coincidences.',
  ],
  precautions: [
    'START WITH LAMP OFF: Keep the light source OFF while inspecting optical tubes and setting up the spirit level.',
    'FOCUS EYEPIECE FIRST: Always sharpen the cross-wires before adjusting the telescope objective or collimator.',
    'NEVER DISTURB TELESCOPE FOCUS DURING COLLIMATOR ADJUSTMENT: Slide only the collimator tube once the telescope is set for infinity.',
    'CHECK HALF-DEGREE MARKS CAREFULLY: Always inspect whether the vernier zero has passed the 30′ half-degree mark before adding VSR × 1′.',
    'LEVEL ALONG TWO PERPENDICULAR AXES: Check the spirit level in two orientations 90° apart so the entire prism table plane is horizontal.',
  ],
};

export const PRISM_REFRACTIVE_TEXTS = {
  title: 'Refractive Index of a Prism',
  subtitle: 'Dense Flint Glass Prism · Reflection Method for Angle A · Minimum Deviation D_m · μ',
  objective:
    'Determine the refracting angle A of a Dense Flint Glass triangular prism by the reflection method (2A = |T₂ − T₁|), measure its angle of minimum deviation D_m for monochromatic light across at least three distinct angles of incidence, and compute the refractive index μ = sin((A + D_m) / 2) / sin(A / 2).',
  apparatusHeading:
    'Labelled Apparatus Setup (Monochromatic Lamp, Collimator, Levelled Prism Table, Glass Prism, Telescope & Vernier Scale)',
  tableHeading: 'Observation Table (Step 1: Prism Angle A & Step 2: Incidence i vs Deviation δ)',
  vivaHeading: 'Viva Questions & Answers (Refractive Index of a Prism)',
  addReadingButton: 'Add Reading',
  printReportButton: 'Download PDF',
};

export const PRISM_REFRACTIVE_VIVA: VivaItem[] = [
  {
    id: 1,
    question: 'Why does the angle between the two reflected beams in Step 1 equal twice the prism angle (2A)?',
    answer:
      'When parallel light strikes both polished faces meeting at apex A, geometry of reflection shows that each reflected beam turns away from the incident direction by twice the grazing angle of that face. Summing both sides gives a total angular separation between the two reflected beams of exactly 2A, so A = |T₂ − T₁| / 2.',
  },
  {
    id: 2,
    question: 'What is the angle of minimum deviation D_m of a glass prism?',
    answer:
      'As you vary the angle of incidence i, the angle of deviation δ between incident and emergent rays first decreases, reaches a unique lowest value called minimum deviation D_m, and then increases again. At D_m, the ray travels symmetrically through the prism (i₁ = i₂ and r₁ = r₂ = A / 2).',
  },
  {
    id: 3,
    question: 'Write the prism refractive index formula and state the condition under which it holds.',
    answer:
      'The formula is μ = sin((A + D_m) / 2) / sin(A / 2), where A is the refracting angle of the prism and D_m is the angle of minimum deviation. It holds strictly at the symmetric minimum-deviation position where i₁ = i₂ = (A + D_m) / 2 and r₁ = r₂ = A / 2.',
  },
  {
    id: 4,
    question: 'How do you recognize the exact minimum deviation position while looking through the spectrometer telescope?',
    answer:
      'Follow the refracted slit image with the telescope while steadily rotating the prism table in one direction. The image moves toward smaller deviation, momentarily stops, and then turns back in the opposite direction even though you keep turning the prism the same way. That exact turn-around point is minimum deviation D_m.',
  },
  {
    id: 5,
    question: 'Why must the prism table remain clamped fixed while taking T₁ and T₂ in Step 1?',
    answer:
      'The relation |T₂ − T₁| = 2A assumes both reflections occur from the same stationary prism orientation. If the prism table shifts between reading T₁ and reading T₂, the difference no longer equals 2A.',
  },
  {
    id: 6,
    question: 'Why do we use a monochromatic light source (such as Sodium Yellow 589.3 nm) instead of white light here?',
    answer:
      'White light splits into a wide rainbow band because glass has a slightly different refractive index for every wavelength. A monochromatic lamp produces a single sharp vertical slit line, letting you measure D_m and μ for one well-defined wavelength.',
  },
  {
    id: 7,
    question: 'How does the deviation curve δ versus incidence angle i behave around minimum deviation?',
    answer:
      'The δ vs i graph forms an asymmetric U-shaped curve: it falls steeply on the smaller-incidence side, reaches a smooth rounded bottom at (i_m, D_m), and rises more gradually on the larger-incidence side.',
  },
  {
    id: 8,
    question: 'Why should you handle the glass prism only by its top and bottom triangular faces?',
    answer:
      'Fingerprints or grease on the optically polished rectangular refracting faces scatter light, dim the slit image, and degrade the sharpness needed for accurate cross-wire alignment.',
  },
];

export const PRISM_REFRACTIVE_REPORT: LabReportContent = {
  objective:
    'To determine the refracting angle A of a Dense Flint Glass triangular prism by the reflection method, measure its minimum deviation D_m for monochromatic light across at least three distinct angles of incidence, and calculate the refractive index μ of the prism material.',
  theory: [
    'In Step 1 (Reflection Method), parallel light from the collimator strikes the refracting edge A of the prism and reflects from both polished faces at telescope angles T₁ and T₂. By the law of reflection, the angular separation between the two reflected beams equals twice the prism angle: 2A = |T₂ − T₁|, so A = |T₂ − T₁| / 2.',
    'In Step 2 (Minimum Deviation Method), monochromatic light enters one polished face at incidence angle i and emerges from the second face bent through deviation angle δ = i + e − A. Plotting δ against i yields a U-shaped curve with a unique minimum D_m where the ray passes symmetrically inside the prism (i = e and r₁ = r₂ = A / 2).',
    'Applying Snell’s law at minimum deviation yields i_m = (A + D_m) / 2 and r_m = A / 2, giving the refractive index formula μ = sin((A + D_m) / 2) / sin(A / 2).',
  ],
  formula: 'A = |T₂ − T₁| / 2  |  δ = i + e − A  |  μ = sin((A + D_m) / 2) / sin(A / 2)',
  apparatus: [
    'Adjusted optical prism spectrometer with 1′ circular vernier scale',
    'Dense Flint Glass triangular prism with two polished faces and one frosted base',
    'Monochromatic light source (Sodium Yellow 589.3 nm or selectable spectral line)',
    'Spirit level and magnifying glass for vernier readings',
  ],
  procedure: [
    'Start with the monochromatic lamp OFF, verify that the spectrometer is focused for parallel rays and the prism table is level, then switch the lamp ON and record the direct-ray reading T₀.',
    'Step 1 (Angle of Prism A): Place the prism centrally with apex A facing the collimator and clamp the prism table fixed. Align the telescope on the left reflected slit image (T₁) and right reflected slit image (T₂), and calculate A = |T₂ − T₁| / 2.',
    'Step 2 (Minimum Deviation D_m): Turn one polished face toward the collimator so light refracts through the prism.',
    'Rotate the prism table slowly while tracking the refracted slit image with the telescope until the image pauses and reverses direction at minimum deviation D_m.',
    'Record deviation δ at three or more distinct angles of incidence i spanning below, near, and above minimum deviation.',
    'Plot δ versus i with D_m clearly marked, calculate refractive index μ = sin((A + D_m) / 2) / sin(A / 2), compare with the standard flint glass value, and switch the lamp OFF.',
  ],
  discussion: [
    'Separating the experiment cleanly into Step 1 (prism angle A) and Step 2 (minimum deviation D_m) ensures both geometric and optical parameters are measured directly on the same prism.',
    'The plotted δ vs i curve displays the classic U-shaped minimum at D_m, yielding a Dense Flint Glass refractive index near 1.652 for Sodium Yellow light (589.3 nm).',
  ],
  precautions: [
    'START WITH LAMP OFF: Keep the monochromatic lamp switched OFF while placing or repositioning the glass prism.',
    'CLAMP THE PRISM TABLE IN STEP 1: Never move the prism between measuring T₁ and T₂.',
    'HANDLE PRISM BY TOP AND BOTTOM ONLY: Avoid touching the polished refracting faces with bare fingers.',
    'KEEP THE SLIT NARROW AND VERTICAL: A fine slit lets you centre the cross-wire accurately on both reflected and refracted images.',
    'VERIFY THE TURN-AROUND POINT FOR D_m: Sweep slightly past minimum deviation on both sides to confirm the exact lowest deviation reading.',
  ],
};

export const DISPERSIVE_POWER_TEXTS = {
  title: 'Dispersive Power of a Prism',
  subtitle: 'Same 60° Dense Flint Glass Prism · Spectral Lines (Red, Yellow, Green, Blue, Violet) · ω',
  objective:
    'Measure the angle of minimum deviation D_m and refractive index μ for Red (656.3 nm), Yellow (589.3 nm), and Violet (435.8 nm) spectral lines (plus optional Green and Blue lines) using the same 60° Dense Flint Glass prism, plot μ against wavelength λ, and determine the dispersive power ω = (μ_v − μ_r) / (μ_y − 1).',
  apparatusHeading:
    'Labelled Apparatus Setup (Spectral Discharge Lamp, Collimator, 60° Flint Glass Prism, Spectrum Fan, Telescope & Vernier Scale)',
  tableHeading: 'Observation Table (Spectral Dispersion: Colour, Wavelength λ, D_m & Refractive Index μ)',
  vivaHeading: 'Viva Questions & Answers (Dispersive Power of a Prism)',
  addReadingButton: 'Add Reading',
  printReportButton: 'Download PDF',
};

export const DISPERSIVE_POWER_VIVA: VivaItem[] = [
  {
    id: 1,
    question: 'What is dispersion of light, and why does a glass prism disperse white or polychromatic light into colours?',
    answer:
      'Dispersion is the splitting of polychromatic light into its component wavelengths. In optical glass, light of shorter wavelength (Violet) travels slightly slower and experiences a higher refractive index than light of longer wavelength (Red), so Violet bends through a larger deviation angle than Red.',
  },
  {
    id: 2,
    question: 'Define the dispersive power ω of a prism material and write its exact formula.',
    answer:
      'Dispersive power ω is the ratio of angular dispersion between two extreme colours (Violet and Red) to the mean deviation (Yellow). In terms of refractive indices, ω = (μ_v − μ_r) / (μ_y − 1), which is a dimensionless property of the glass itself.',
  },
  {
    id: 3,
    question: 'Does the dispersive power ω depend on the refracting angle A of the prism?',
    answer:
      'No. While angular dispersion (D_v − D_r) increases with prism angle A, the mean deviation (D_y) increases in proportion, so dispersive power ω = (μ_v − μ_r) / (μ_y − 1) depends only on the optical material (such as flint glass vs crown glass) and the chosen extreme wavelengths.',
  },
  {
    id: 4,
    question: 'Why does Dense Flint Glass have a higher dispersive power than Crown Glass?',
    answer:
      'Dense Flint Glass contains heavy metal oxides (such as lead or titanium compounds) whose absorption resonances lie closer to the visible violet region. This makes its refractive index change much more rapidly with wavelength (larger Cauchy B constant), producing a wider spectrum and higher ω (≈ 0.058 vs ≈ 0.017–0.032 for crown glass).',
  },
  {
    id: 5,
    question: 'Why must you re-tune the prism table to minimum deviation separately for each spectral colour?',
    answer:
      'Because each wavelength has a different refractive index μ(λ), its symmetric minimum deviation occurs at a slightly different angle of incidence i_m = (A + D_m(λ)) / 2. Re-tuning minimum deviation for each line ensures the exact prism formula applies to every colour.',
  },
  {
    id: 6,
    question: 'What is Cauchy’s dispersion relation, and what shape does the μ versus λ graph have?',
    answer:
      'Cauchy’s equation is μ(λ) = A_c + B_c / λ² (where A_c and B_c are glass constants). Plotting refractive index μ against wavelength λ gives a smooth downward-sloping curve that is steepest at short wavelengths (Violet) and flattens toward long wavelengths (Red).',
  },
  {
    id: 7,
    question: 'Why is it essential to keep at least four decimal places when calculating μ_r, μ_y, and μ_v?',
    answer:
      'The numerator (μ_v − μ_r) is a very small difference (around 0.038 for flint glass). Rounding refractive indices to only two decimal places introduces huge percentage errors in the computed dispersive power ω.',
  },
  {
    id: 8,
    question: 'How is dispersive power used practically when designing an achromatic lens doublet?',
    answer:
      'To cancel colour fringing (chromatic aberration), lens designers pair a converging Crown Glass lens (low ω₁) with a diverging Flint Glass lens (high ω₂) whose focal lengths satisfy ω₁ / f₁ + ω₂ / f₂ = 0, bringing Red and Violet light to the same focus.',
  },
];

export const DISPERSIVE_POWER_REPORT: LabReportContent = {
  objective:
    'To measure the angle of minimum deviation D_m and refractive index μ for Red (656.3 nm), Yellow (589.3 nm), and Violet (435.8 nm) spectral lines using the same 60° Dense Flint Glass prism, plot μ against wavelength λ, and determine the dispersive power ω = (μ_v − μ_r) / (μ_y − 1).',
  theory: [
    'When polychromatic light passes through a glass prism, different wavelengths travel at different phase speeds inside the glass according to Cauchy’s dispersion relation μ(λ) = A_c + B_c / λ². Shorter wavelengths (Violet, 435.8 nm) have a higher refractive index and undergo greater minimum deviation than longer wavelengths (Red, 656.3 nm).',
    'For each spectral colour at its own minimum deviation angle D_m(λ), the refractive index is μ(λ) = sin((A + D_m(λ)) / 2) / sin(A / 2), using the same 60° Dense Flint Glass prism (A = 60.0°).',
    'The dispersive power ω of the prism material is defined as the ratio of the difference in refractive index between Violet and Red to the mean refractivity for Yellow light: ω = (μ_v − μ_r) / (μ_y − 1).',
  ],
  formula: 'μ(λ) = sin((A + D_m(λ)) / 2) / sin(A / 2)  |  ω = (μ_v − μ_r) / (μ_y − 1)',
  apparatus: [
    'Adjusted optical prism spectrometer with 1′ circular vernier scale',
    'Same 60° Dense Flint Glass equilateral prism (A = 60.0°)',
    'Polychromatic spectral discharge lamp (emitting Red 656.3 nm, Yellow 589.3 nm, Green 546.1 nm, Blue 486.1 nm, Violet 435.8 nm)',
    'Spirit level and magnifying glass for vernier readings',
  ],
  procedure: [
    'Keep the spectral lamp OFF while checking that the spectrometer is aligned for parallel rays and the 60° Dense Flint Glass prism sits centrally on the levelled prism table.',
    'Switch the spectral discharge lamp ON and rotate the telescope to observe the dispersed visible spectrum fan from Red to Violet.',
    'Select the Red spectral line (656.3 nm), fine-tune the prism table to its exact minimum deviation turning point, record D_m(Red), and compute μ_r.',
    'Repeat minimum-deviation tuning for the Yellow mean line (589.3 nm) to obtain μ_y and for the Violet line (435.8 nm) to obtain μ_v.',
    'Optionally record Green (546.1 nm) and Blue (486.1 nm) lines at minimum deviation to fill out the dispersion curve.',
    'Plot refractive index μ against wavelength λ (nm), calculate dispersive power ω = (μ_v − μ_r) / (μ_y − 1), compare with the theoretical dense flint glass value, and switch the lamp OFF.',
  ],
  discussion: [
    'The measured refractive index drops smoothly with increasing wavelength from Violet (μ_v ≈ 1.6829) through Yellow (μ_y ≈ 1.6522) to Red (μ_r ≈ 1.6450), closely matching Cauchy’s inverse-square dispersion curve.',
    'The resulting dispersive power ω ≈ 0.0582 confirms the high optical dispersion characteristic of Dense Flint Glass.',
  ],
  precautions: [
    'START WITH SPECTRAL LAMP OFF: Keep the discharge lamp OFF while handling the prism or inspecting spectrometer alignment.',
    'RE-TUNE MINIMUM DEVIATION FOR EVERY COLOUR: Adjust the prism table slightly for each spectral line instead of keeping one fixed angle.',
    'KEEP FOUR DECIMAL PLACES FOR μ: Small rounding errors in μ_v or μ_r significantly distort the difference (μ_v − μ_r).',
    'USE A NARROW VERTICAL SLIT: A crisp narrow slit prevents neighbouring spectral lines from blurring together.',
    'INCLUDE RED, YELLOW, AND VIOLET: All three reference colours are required to calculate ω = (μ_v − μ_r) / (μ_y − 1).',
  ],
};





















