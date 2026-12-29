import type { LabReportContent, VivaItem } from '../sharedTexts';

export const SOLAR_CELL_TEXTS = {
  title: 'Solar Cell Characteristics',
  objective:
    'To plot the current–voltage (I–V) and power–voltage (P–V) characteristics of a silicon photovoltaic solar cell under constant illumination, and determine its open-circuit voltage (V_oc), short-circuit current (I_sc), maximum power output (P_max), fill factor (FF), and energy conversion efficiency (η).',
  formulaBanner: 'P = V·I  |  FF = P_max / (V_oc · I_sc)  |  η = (P_max / P_in) × 100%',
};

export const SOLAR_CELL_PRECAUTIONS: string[] = [
  'Keep the lamp-to-solar-cell distance strictly fixed throughout a single I–V sweep so the incident irradiance E remains constant.',
  'Align the silicon solar cell surface perpendicular to the light beam to avoid cosine-angle irradiance loss.',
  'Switch the illumination lamp ON only while recording readings to prevent excessive heating of the p–n junction, which reduces open-circuit voltage V_oc.',
  'Record both boundary endpoints—short-circuit (R_L = 0 Ω for I_sc) and open-circuit (R_L = ∞ for V_oc)—plus closely spaced load settings around the knee (1 Ω – 3 Ω) to capture the true maximum power point P_max.',
  'Ensure tight low-resistance electrical contacts at the ammeter and rheostat terminals so contact resistance does not distort the low-resistance region.',
];

export const SOLAR_CELL_REPORT: LabReportContent = {
  objective: SOLAR_CELL_TEXTS.objective,
  apparatus: [
    'Silicon photovoltaic solar cell (monocrystalline or polycrystalline, active area A = 12.0 cm²)',
    'Calibrated halogen illumination lamp with optical distance bench (irradiance E = 350 – 1000 W/m²)',
    'Low-resistance decade / variable load rheostat (0 Ω – 100 Ω plus open-circuit switch)',
    'Digital DC milliammeter (0 – 500 mA) and high-impedance digital DC voltmeter (0 – 2 V)',
    'Connecting leads and optical ruler',
  ],
  theory: [
    'A solar cell is a large-area semiconductor p–n junction that converts incident optical photons directly into electrical power via the photovoltaic effect. Photons with energy hν ≥ E_g generate electron–hole pairs that are swept across the depletion region by the built-in electric field, producing a photocurrent I_L proportional to the incident irradiance E.',
    'Under illumination, the net output current delivered to an external load resistor R_L follows the single-diode equation: I(V) = I_sc − I_0 [exp(V / nV_T) − 1], where I_sc is the short-circuit current (V = 0), I_0 is the dark reverse saturation current, n is the ideality factor, and V_T = kT/q ≈ 25.85 mV at 300 K.',
    'At open circuit (I = 0), the terminal voltage reaches its maximum V_oc = nV_T ln(I_sc / I_0 + 1). The delivered electrical power P = V·I vanishes at both V = 0 and V = V_oc and attains a sharp peak P_max = V_mp · I_mp at the knee of the I–V curve.',
    'The Fill Factor FF = P_max / (V_oc · I_sc) measures how closely the actual I–V rectangle fills the ideal V_oc × I_sc rectangle. The overall power conversion efficiency is η = (P_max / P_in) × 100%, where the incident optical power is P_in = E · A_cell.',
  ],
  formula:
    'I(V) = I_sc − I_0(e^{V/nV_T} − 1),   P = V·I,   FF = P_max / (V_oc·I_sc),   η = (P_max / (E·A)) × 100%',
  procedure: [
    'Mount the silicon solar cell normal to the calibrated illumination lamp on the optical rail and set the lamp distance to establish a constant irradiance E.',
    'Connect the variable load rheostat and digital milliammeter in series with the solar cell, and connect the high-impedance digital voltmeter across the solar cell terminals.',
    'Keep the illumination lamp OFF while verifying wiring polarity and zero readings on both meters.',
    'Switch ON the illumination lamp and set the load resistance to R_L = 0 Ω (short circuit) to record the short-circuit current I_sc at V = 0 V.',
    'Gradually increase the load resistance R_L in fine steps across the knee region (0.5 Ω, 1.0 Ω, 1.3 Ω, 1.6 Ω, 2.0 Ω, 3.0 Ω, 5.0 Ω, 12 Ω), recording terminal voltage V, current I, and output power P = V·I at each step.',
    'Open the load circuit (R_L = ∞) to record the open-circuit voltage V_oc at I = 0 mA, then plot I vs V and P vs V to determine P_max, fill factor FF, and efficiency η.',
  ],
  precautions: SOLAR_CELL_PRECAUTIONS,
  discussion: [
    'The measured I–V curve exhibits a nearly flat photocurrent plateau up to the knee voltage V_mp followed by a sharp drop toward V_oc, while the P–V curve rises to a distinct peak P_max = V_mp · I_mp. The experimental fill factor FF and efficiency η agree closely with the reference silicon cell specifications under constant irradiance.',
  ],
};

export const SOLAR_CELL_VIVA: VivaItem[] = [
  {
    id: 1,
    question: 'What physical principle governs the operation of a solar cell?',
    answer:
      'A solar cell operates on the photovoltaic effect: incident photons with energy equal to or greater than the semiconductor bandgap create electron–hole pairs near the p–n junction, and the built-in electric field separates them to establish a forward photovoltage and external load current.',
  },
  {
    id: 2,
    question: 'Define short-circuit current (I_sc) and open-circuit voltage (V_oc).',
    answer:
      'Short-circuit current I_sc is the maximum current flowing through the solar cell when its terminals are shorted (R_L = 0 Ω, V = 0). Open-circuit voltage V_oc is the maximum terminal voltage developed when no external load is connected (R_L = ∞, I = 0).',
  },
  {
    id: 3,
    question: 'Why does the output power P = V·I drop to zero at both V = 0 and V = V_oc?',
    answer:
      'At short circuit, V = 0 so P = 0 × I_sc = 0; at open circuit, I = 0 so P = V_oc × 0 = 0. Maximum power P_max occurs at an intermediate load resistance R_mp = V_mp / I_mp right at the knee of the I–V curve.',
  },
  {
    id: 4,
    question: 'What is the physical significance of the Fill Factor (FF)?',
    answer:
      'Fill Factor FF = P_max / (V_oc · I_sc) quantifies the "squareness" of the I–V curve. High-quality crystalline silicon solar cells achieve FF between 0.72 and 0.82; parasitic series resistance or shunt leakage degrades FF.',
  },
  {
    id: 5,
    question: 'How do I_sc and V_oc change when the light intensity is doubled?',
    answer:
      'Short-circuit current I_sc increases linearly with irradiance E because photon flux doubles, whereas open-circuit voltage V_oc increases only logarithmically with E according to V_oc = nV_T ln(I_sc / I_0 + 1).',
  },
  {
    id: 6,
    question: 'Why does overheating a solar cell reduce its efficiency?',
    answer:
      'Higher junction temperature dramatically increases the dark reverse saturation current I_0 (intrinsic carrier concentration rises exponentially with T), which lowers V_oc by roughly 2 mV/°C and decreases both fill factor and overall efficiency.',
  },
  {
    id: 7,
    question: 'Why is a monocrystalline silicon solar cell more efficient than a polycrystalline cell?',
    answer:
      'Monocrystalline silicon consists of a single continuous crystal lattice with minimal grain-boundary recombination defects, yielding higher photocurrent, higher V_oc, and better fill factor than multicrystalline (poly-Si) wafers.',
  },
  {
    id: 8,
    question: 'In which quadrant of the I–V plane does a solar cell deliver power, and how is it commonly plotted in lab manuals?',
    answer:
      'Physically, a solar cell generates power in the fourth quadrant (positive forward voltage, negative reverse photocurrent), but in laboratory manuals the load current axis is inverted so both I–V and P–V curves appear neatly in the first quadrant.',
  },
];
