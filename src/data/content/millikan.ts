import type { LabReportContent, VivaItem } from '../sharedTexts';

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
  printReportButton: 'Download PDF Report',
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
