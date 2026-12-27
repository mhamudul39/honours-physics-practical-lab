import { LabReportContent, VivaItem } from '../sharedTexts';

export const INV_SQ_TEXTS = {
  objective:
    'To verify the inverse square law (R_net ∝ 1 / r²) for gamma radiation using a Geiger–Müller counter by measuring counts across several source-to-detector distances r, subtracting background radiation, and verifying linearity of R_net vs 1/r² and the log–log slope of −2.',
  formulaBanner:
    'R_net = R_total − R_bg  |  R_net = K / r²  |  log₁₀(R_net) = log₁₀(K) − 2 log₁₀(r)',
};

export const INV_SQ_PRECAUTIONS: string[] = [
  'Operate the G-M tube at its fixed plateau operating voltage (480 V) throughout the entire experiment.',
  'Always measure the background count rate with the radioactive source completely removed from the bench and subtract it from every total count rate.',
  'Keep the radioactive source centered directly along the axis of the G-M tube window at every distance r.',
  'Avoid placing the source too close to the detector window (r < 4 cm), where finite detector geometry and dead-time losses cause deviations from the point-source inverse square law.',
  'Use the same counting gate time (30 s or 60 s) for background and all distance readings, and avoid placing dense scattering objects beside the bench.',
  'Handle sealed gamma sources carefully by their holder and return them to their lead storage container after measurement.',
];

export const INV_SQ_REPORT: LabReportContent = {
  objective: INV_SQ_TEXTS.objective,
  theory: [
    'A point radioactive source emits gamma photons isotropically in all directions. At a distance r from the source, the total emitted flux spreads uniformly over the surface area 4πr² of a sphere of radius r.',
    'Because a Geiger–Müller tube presents a fixed entrance aperture area A perpendicular to the radiation beam, the solid angle subtended by the detector is Ω = A / r². Neglecting air attenuation for gamma rays over laboratory distances, the net detected count rate obeys the inverse square law: R_net = K / r², where K is a constant depending on source activity and detector efficiency.',
    'Ambient cosmic rays and natural terrestrial radioactivity contribute a constant background count rate R_bg that does not depend on source distance. Subtracting R_bg from the total count rate yields the true corrected rate R_net = R_total − R_bg.',
    'Plotting R_net against 1/r² yields a straight line through the origin with slope K, while taking logarithms gives log₁₀(R_net) = log₁₀(K) − 2 log₁₀(r), a straight line with theoretical slope −2.00.',
  ],
  formula: 'R_net = R_total − R_bg   |   R_net ∝ 1 / r²   |   log₁₀(R_net) = −2 log₁₀(r) + log₁₀(K)',
  apparatus: [
    'Geiger–Müller (G-M) tube mounted on an optical/linear bench holder',
    'Sealed point gamma-ray source (Cs-137 or Co-60) on a sliding stand',
    'Graduated centimetre ruler scale (0–40 cm)',
    'Regulated EHT power supply set to plateau operating voltage (480 V)',
    'Digital scaler-counter with preset timer / stopwatch',
  ],
  procedure: [
    'Align the G-M tube horizontally along the graduated ruler bench and confirm the EHT power supply is initially OFF.',
    'Keep the radioactive source completely away from the bench (Source OUT), switch EHT ON at the operating voltage (480 V), and record the background counts over fixed time t to find R_bg.',
    'Mount the gamma source on the sliding stand facing the G-M window (Source IN) and position it at an initial distance such as r = 5 cm.',
    'Measure and record the scaler counts N over the same fixed time t, then slide the source to progressively larger distances (such as 8, 10, 12, 15, 20, and 25 cm).',
    'Subtract R_bg from each total rate to find R_net, compute 1/r², log₁₀(r), and log₁₀(R_net), and plot both R_net vs 1/r² and log₁₀(R_net) vs log₁₀(r).',
    'Determine the log–log slope and percentage deviation from −2.00 to verify the inverse square law.',
  ],
  discussion: [
    'The straight-line plot of R_net versus 1/r² and the log–log slope close to −2.00 confirm that gamma intensity falls inversely with the square of distance from a point source.',
    'Small deviations can occur due to finite sensitive length of the G-M tube (effective detection center lies slightly behind the mica window), statistical counting fluctuations, and stray wall scattering.',
  ],
  precautions: INV_SQ_PRECAUTIONS,
};

export const INV_SQ_VIVA: VivaItem[] = [
  {
    id: 1,
    question: 'Why does gamma radiation intensity obey the inverse square law?',
    answer:
      'Because a point source radiates isotropically over a spherical surface of area 4πr². As distance r increases, the same number of photons spreads over an area proportional to r², so flux per unit area drops as 1/r².',
  },
  {
    id: 2,
    question: 'Why must background count rate be subtracted before testing the inverse square law?',
    answer:
      'Background radiation comes from cosmic rays and the room environment and does not decrease as 1/r². Leaving R_bg in the data bends the log–log plot upward at large distances where source counts become small.',
  },
  {
    id: 3,
    question: 'Why is the inverse square law verified with gamma rays rather than alpha particles in air?',
    answer:
      'Alpha particles have a range of only a few centimetres in air and lose energy rapidly through ionization, violating 1/r². Gamma rays are weakly attenuated by air over laboratory bench distances.',
  },
  {
    id: 4,
    question: 'What is the physical meaning of the slope of log₁₀(R_net) versus log₁₀(r)?',
    answer:
      'If R_net = K r^n, taking logarithms gives log₁₀(R_net) = n log₁₀(r) + log₁₀(K). Thus the slope directly measures the exponent n, which equals −2.00 for an exact inverse square law.',
  },
  {
    id: 5,
    question: 'Why does the inverse square law break down when the source is placed very close to the G-M tube?',
    answer:
      'At very small distances, the source and detector can no longer be treated as points (the effective detection center inside the tube is offset from the window), and high count rates suffer dead-time losses.',
  },
  {
    id: 6,
    question: 'Why must the G-M counter remain at its plateau operating voltage during all distance readings?',
    answer:
      'On the Geiger plateau, detector efficiency stays nearly constant against minor supply fluctuations, ensuring count rate changes reflect only distance r and not voltage drift.',
  },
  {
    id: 7,
    question: 'What is the effect of scattering from nearby lead bricks or table surfaces?',
    answer:
      'Compton-scattered gamma rays from nearby dense objects can bounce back into the detector at large r, artificially increasing R_net and making the log–log slope slightly less steep than −2.',
  },
  {
    id: 8,
    question: 'How does doubling the distance r change the net count rate R_net?',
    answer:
      'Doubling r increases r² by a factor of 4, so the net count rate drops to one-quarter (25%) of its previous value.',
  },
];
