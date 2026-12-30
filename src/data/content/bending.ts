import type { LabReportContent, VivaItem } from '../sharedTexts';

export const BENDING_TEXTS = {
  title: "Young's Modulus by Bending of a Beam",
  subtitle: '',
  objective:
    "To determine Young's modulus (Y) of a rectangular beam by measuring its central depression (δ) under different central loads (W) when supported on two knife edges.",
  apparatusHeading: 'Apparatus Setup',
  addReadingButton: 'Add Reading',
  tableHeading: 'Data Table',
  printReportButton: 'Download PDF Report',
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
