import type { LabReportContent, VivaItem } from '../sharedTexts';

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
  printReportButton: 'Download PDF Report',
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
