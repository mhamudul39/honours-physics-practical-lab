import type { LabReportContent, VivaItem } from '../sharedTexts';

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
  printReportButton: 'Download PDF Report',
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
