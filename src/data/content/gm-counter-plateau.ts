import { LabReportContent, VivaItem } from '../sharedTexts';

export const GM_COUNTER_TEXTS = {
  objective:
    'To study the count rate versus applied high voltage characteristic (plateau curve) of a Geiger–Müller (G-M) counter, subtract background radiation, and determine the starting voltage, plateau length, plateau slope (% per 100 V), and recommended operating voltage.',
  formulaBanner:
    'R_net = R_total − R_bg  |  Slope = [(R₂ − R₁) / R_avg] × (100 / (V₂ − V₁)) × 100% per 100 V  |  V_op = (V₁ + V₂) / 2',
};

export const GM_COUNTER_PRECAUTIONS: string[] = [
  'Always start with the Extra High Tension (EHT) power supply switched OFF and set to a low voltage before connecting the G-M tube.',
  'Never operate the G-M tube for extended periods in the continuous discharge breakdown region above the upper plateau knee, as excessive avalanche current rapidly degrades the quenching gas.',
  'Measure the background count rate with the radioactive source moved well away from the detector and keep the counting time identical for every measurement.',
  'Keep the radioactive source position fixed relative to the G-M tube window throughout the entire plateau voltage sweep.',
  'Use a sufficiently long counting time (30–60 s) so statistical Poisson fluctuations (√N) remain small compared with the true count rate.',
  'Handle radioactive check sources carefully by their holder, minimize exposure time, and return the source to its shielded container after the experiment.',
];

export const GM_COUNTER_REPORT: LabReportContent = {
  objective: GM_COUNTER_TEXTS.objective,
  theory: [
    'A Geiger–Müller (G-M) tube is a gas-filled cylindrical ionization detector containing an inert gas (such as argon) mixed with a small fraction of halogen quenching vapor (such as bromine) around a thin central anode wire held at positive high voltage.',
    'When ionizing radiation enters the tube, it creates primary electron–ion pairs. Below the starting voltage V_s, the electric field is too weak for pulses to exceed the scaler discrimination threshold, so no counts are recorded. Above V_s, gas multiplication rises steeply across the threshold knee until every ionizing particle triggers a full-length Townsend avalanche along the anode wire.',
    'Over a broad voltage interval known as the Geiger plateau (from V₁ to V₂), the output pulse amplitude becomes saturated and nearly independent of applied voltage, so the count rate stays almost constant with only a gentle upward slope (typically 1–5% per 100 V for a healthy halogen-quenched tube).',
    'Above V₂, quenching fails and spontaneous secondary avalanches push the tube into continuous discharge. The recommended operating voltage V_op is chosen near the midpoint of the plateau, V_op = (V₁ + V₂) / 2, where small supply voltage drifts produce minimal count-rate error.',
  ],
  formula:
    'R_net = R_total − R_bg   |   L = V₂ − V₁   |   Slope = [(R₂ − R₁) / R_avg] × [100 / (V₂ − V₁)] × 100% per 100 V   |   V_op = (V₁ + V₂) / 2',
  apparatus: [
    'Geiger–Müller (G-M) tube mounted in a shielded stand',
    'Regulated Extra High Tension (EHT) DC power supply (0–800 V)',
    'Digital scaler-counter unit with preset timer / stopwatch',
    'Low-activity radioactive check source (Cs-137 or Sr-90) with shielded holder',
  ],
  procedure: [
    'Verify the G-M tube coaxial connection to the EHT supply and scaler with the high voltage supply switched OFF.',
    'Remove the radioactive source from the tube stand (Source OUT), switch the EHT supply ON, set a voltage in the active region (e.g., 460–500 V), and measure the background count over fixed time t to obtain background rate R_bg.',
    'Place the radioactive source in its fixed shelf position under the G-M tube window (Source IN) and set the EHT voltage below the starting voltage (e.g., 300–320 V).',
    'Increase the applied voltage in regular steps (20–40 V) and record the scaler counts N over the same fixed time t at each step.',
    'Observe the threshold knee where counts begin rising rapidly, sweep across the flat Geiger plateau, and stop promptly as soon as the count rate starts rising sharply into continuous discharge.',
    'Subtract R_bg from each total count rate to obtain R_net, plot R_net versus V, identify V_start, V₁, and V₂, and calculate plateau length, plateau slope (% per 100 V), and recommended operating voltage V_op.',
  ],
  discussion: [
    'Subtracting the background count rate removes cosmic-ray and ambient terrestrial radiation contributions so the plotted characteristic represents the net response of the G-M tube to the test source.',
    'A long plateau (typically 150–250 V) with a small slope (< 5–10% per 100 V) indicates good quenching action and stable counting efficiency.',
    'Operating the tube at the midpoint V_op = (V₁ + V₂) / 2 provides the largest safety margin against both threshold drop-off and continuous discharge damage.',
  ],
  precautions: GM_COUNTER_PRECAUTIONS,
};

export const GM_COUNTER_VIVA: VivaItem[] = [
  {
    id: 1,
    question: 'What is the Geiger plateau and why is it nearly flat?',
    answer:
      'It is the high-voltage interval over which every ionizing particle entering the sensitive volume triggers a saturated Townsend avalanche of uniform pulse height, so the detected count rate remains nearly independent of further voltage increases.',
  },
  {
    id: 2,
    question: 'Why must background count rate be measured and subtracted?',
    answer:
      'Cosmic rays and natural environmental radioactivity continuously trigger pulses in the G-M tube even without the laboratory source. Subtracting background rate yields the true net count rate due solely to the test source.',
  },
  {
    id: 3,
    question: 'How is the recommended operating voltage V_op chosen?',
    answer:
      'V_op is chosen near the middle of the plateau, V_op = (V₁ + V₂) / 2 (or slightly below midpoint for extended tube life), where slight fluctuations in the EHT supply cause minimal change in count rate.',
  },
  {
    id: 4,
    question: 'What is the role of the quenching gas inside a G-M tube?',
    answer:
      'Halogen (or organic) quenching molecules neutralize positive argon ions before they strike the cathode wall and absorb ultraviolet photons, preventing spurious secondary electrons from re-triggering continuous discharge.',
  },
  {
    id: 5,
    question: 'What causes the plateau to have a small positive slope instead of being perfectly horizontal?',
    answer:
      'As applied voltage increases, the effective sensitive volume near the ends of the anode wire expands slightly and occasional imperfect quenching produces a few spurious after-pulses, causing a small upward slope.',
  },
  {
    id: 6,
    question: 'What happens if the applied voltage exceeds the upper end of the plateau V₂?',
    answer:
      'The electric field becomes strong enough to overcome quenching, initiating self-sustaining continuous discharge. Count rates shoot up rapidly and prolonged operation can permanently damage the tube.',
  },
  {
    id: 7,
    question: 'What is the dead time of a G-M counter?',
    answer:
      'Dead time (typically 100–300 µs) is the brief interval after each avalanche during which the slow-moving positive ion sheath weakens the electric field near the anode so the tube cannot register a second incoming particle.',
  },
  {
    id: 8,
    question: 'Can a G-M counter distinguish between alpha, beta, and gamma energies directly from pulse height?',
    answer:
      'No. In the Geiger region every ionizing event produces the same saturated output pulse regardless of the particle energy, so a G-M tube counts events rather than measuring radiation energy spectra.',
  },
];
