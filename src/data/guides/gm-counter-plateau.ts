import { ExperimentLearningGuide } from '../guideShared';

export const GM_COUNTER_LEARNING_GUIDE: ExperimentLearningGuide = {
  instruments: [
    {
      id: 'gm-tube',
      partKey: 'gmTube',
      banglaName: '',
      englishName: 'Geiger–Müller (G-M) Tube',
      whatItDoes:
        'A gas-filled cylindrical radiation detector with a central anode wire and thin entrance window that converts each ionizing particle into an electrical avalanche pulse.',
      howToUse:
        'Keep the tube mounted vertically in its shielded stand above the source shelf and never touch or puncture the delicate mica end window.',
      commonMistakes:
        'Pushing voltage deep into continuous discharge above the plateau accelerates tube aging and yields erratic counts.',
      beforeStarting: 'Ensure the EHT coaxial cable is firmly seated with the HV supply OFF.',
    },
    {
      id: 'eht-supply',
      partKey: 'hvSupply',
      banglaName: '',
      englishName: 'Extra High Tension (EHT) Power Supply',
      whatItDoes:
        'Supplies a finely adjustable, regulated DC high voltage (250–700 V) between the central anode wire and cylindrical cathode of the G-M tube.',
      howToUse:
        'Switch EHT ON only after checking connections, then step voltage smoothly in 20–40 V increments across the threshold and plateau.',
      commonMistakes:
        'Starting at too high a voltage misses the starting voltage and risks immediately entering continuous discharge.',
      beforeStarting: 'Confirm the EHT power switch is OFF before setting up the source.',
    },
    {
      id: 'scaler-counter',
      partKey: 'scalerCounter',
      banglaName: '',
      englishName: 'Digital Scaler Counter & Stopwatch',
      whatItDoes:
        'Counts individual avalanche pulses arriving from the G-M tube over a fixed preset gate time t (e.g., 30 s or 60 s) to calculate count rate in counts per minute (cpm).',
      howToUse:
        'Keep the counting gate time constant for both background and source runs, and divide counts N by t (in minutes) to obtain cpm.',
      commonMistakes:
        'Changing the gate time mid-experiment without converting to counts per minute produces an inconsistent plateau curve.',
      beforeStarting: 'Select a fixed counting interval (30 s or 60 s) before recording your first count.',
    },
    {
      id: 'radioactive-source',
      partKey: 'sourceHolder',
      banglaName: '',
      englishName: 'Radioactive Check Source (Cs-137 / Sr-90)',
      whatItDoes:
        'Provides a steady flux of beta/gamma ionizing radiation at a fixed distance beneath the G-M tube window so the count rate depends only on applied voltage.',
      howToUse:
        'Remove the source completely while measuring background counts, then place it on a fixed shelf slot for the entire voltage sweep.',
      commonMistakes:
        'Moving the source shelf distance between voltage steps alters the solid angle and distorts the plateau flatness.',
      beforeStarting: 'Begin with Source OUT so you can measure background radiation cleanly first.',
    },
    {
      id: 'hv-cable-shield',
      partKey: 'shieldStand',
      banglaName: '',
      englishName: 'Lead-Lined Stand & Fixed Geometry Shelf',
      whatItDoes:
        'Holds the G-M tube and source tray in rigid alignment while reducing stray ambient radiation from the laboratory surroundings.',
      howToUse:
        'Keep the tray locked in the same slot throughout all source readings and keep other check sources stored in shielded containers far away.',
      commonMistakes:
        'Leaving another radioactive source near the bench elevates the background count rate unpredictably.',
      beforeStarting: 'Check that the source tray is empty during the background measurement.',
    },
  ],
  steps: [
    {
      stepNumber: 1,
      title: 'Check Connections with EHT Supply OFF',
      instruction:
        'Inspect the coaxial cable between the G-M tube and the scaler/EHT unit and confirm the High Voltage supply is switched OFF.',
      highlightPartKey: 'hvSupply',
    },
    {
      stepNumber: 2,
      title: 'Select Fixed Counting Gate Time',
      instruction:
        'Set the scaler timer / stopwatch to a fixed counting interval (such as 60 s) and keep it unchanged for the entire experiment.',
      highlightPartKey: 'scalerCounter',
    },
    {
      stepNumber: 3,
      title: 'Measure Background Count with Source OUT',
      instruction:
        'Ensure the radioactive source is removed (Source OUT), switch the EHT supply ON, set voltage into the active counting region (around 460–500 V), and record the background count rate R_bg.',
      highlightPartKey: 'sourceHolder',
    },
    {
      stepNumber: 4,
      title: 'Place Source IN and Start Below Threshold',
      instruction:
        'Place the radioactive check source in its fixed shelf position (Source IN) and lower the EHT voltage to around 300–320 V where zero counts register.',
      highlightPartKey: 'gmTube',
    },
    {
      stepNumber: 5,
      title: 'Locate the Starting Voltage & Threshold Knee',
      instruction:
        'Increase applied EHT voltage in 20 V steps (e.g., 320, 340, 360, 380 V), recording counts at each step to identify the starting voltage V_s and steep threshold rise.',
      highlightPartKey: 'hvSupply',
    },
    {
      stepNumber: 6,
      title: 'Sweep Across the Flat Geiger Plateau',
      instruction:
        'Continue stepping EHT voltage across the plateau region (e.g., every 40 V from 380 V to 580 V) and observe the count rate remaining nearly flat.',
      highlightPartKey: 'scalerCounter',
    },
    {
      stepNumber: 7,
      title: 'Identify the Upper Knee Without Over-Driving the Tube',
      instruction:
        'Take one reading just above the upper plateau knee where the count rate begins climbing rapidly toward continuous discharge, then promptly lower the voltage back to safe levels.',
      highlightPartKey: 'gmTube',
    },
    {
      stepNumber: 8,
      title: 'Plot Net Count Rate and Compute Plateau Parameters',
      instruction:
        'Subtract R_bg from each total rate, inspect the plateau curve marking V_start, plateau [V₁, V₂], and midpoint V_op, and calculate plateau length and slope (% per 100 V).',
      highlightPartKey: 'scalerCounter',
    },
  ],
};

export default GM_COUNTER_LEARNING_GUIDE;
