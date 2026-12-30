import type { LabReportContent, VivaItem } from '../sharedTexts';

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
  printReportButton: 'Download PDF Report',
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
