import type { ExperimentLearningGuide } from '../guideShared';

const guide: ExperimentLearningGuide = {
  instruments: [
    {
      id: 'bfoil-tube',
      partKey: 'gmTube',
      banglaName: 'End-Window G-M Tube',
      englishName: 'End-Window G-M Tube',
      whatItDoes:
        'Detects beta particles transmitted through the aluminium foil stack via its thin mica end-window.',
      howToUse:
        'Keep the tube fixed coaxially at the top of the shelf stand throughout the entire absorption run.',
      commonMistakes:
        'Touching the thin mica window while inserting or removing upper absorber foils.',
      beforeStarting:
        'Check coaxial cable integrity and confirm the tube is centered directly above the absorber slot.',
    },
    {
      id: 'bfoil-foils',
      partKey: 'foils',
      banglaName: 'Calibrated Aluminium Absorber Foils',
      englishName: 'Calibrated Aluminium Absorber Foils',
      whatItDoes:
        'Thin pure aluminium sheets of known areal density (mg/cm²) stacked between the beta source and G-M window to progressively attenuate beta particles.',
      howToUse:
        'Combine calibrated foils to reach desired total areal densities (e.g., 0, 150, 300, 450, 600, 900 mg/cm²) and lay them flat on the absorber tray.',
      commonMistakes:
        'Mis-summing stacked foil densities, leaving air gaps between curled foils, or using lead plates instead of low-Z aluminium.',
      beforeStarting:
        'Inspect each aluminium foil label (mg/cm²) and keep foils clean, flat, and uncreased.',
    },
    {
      id: 'bfoil-scaler',
      partKey: 'scaler',
      banglaName: 'EHT Supply & Scaler-Timer',
      englishName: 'EHT Supply & Scaler-Timer',
      whatItDoes:
        'Applies stabilized plateau voltage (480 V) to the G-M tube and counts transmitted pulses over a fixed gate time t.',
      howToUse:
        'Keep EHT OFF during setup, switch ON at 480 V, and use the same gate time (e.g., 60 s) for background and every foil thickness.',
      commonMistakes:
        'Changing the counting gate time midway through the series or recording with EHT OFF.',
      beforeStarting:
        'Verify the EHT dial is at 480 V and reset the scaler count register to zero.',
    },
    {
      id: 'bfoil-source',
      partKey: 'source',
      banglaName: 'Sealed Beta Radioactive Source',
      englishName: 'Sealed Beta Radioactive Source',
      whatItDoes:
        'Emits a continuous spectrum of beta electrons up to endpoint energy E_max directed upward toward the absorber foils and G-M window.',
      howToUse:
        'Keep Source OUT in its lead container for background measurement, then place it on a fixed lower shelf and do not change its distance.',
      commonMistakes:
        'Moving the source to a different shelf midway through the foil sweep, which changes solid angle.',
      beforeStarting:
        'Handle only with forceps and keep the source shielded until background counting is finished.',
    },
  ],
  steps: [
    {
      stepNumber: 1,
      title: 'Check fixed G-M stand and absorber foil set',
      instruction:
        'Verify the G-M tube is mounted coaxially above the absorber tray, confirm EHT starts OFF, and organize the calibrated aluminium foils by areal density (mg/cm²).',
      highlightPartKey: 'gmTube',
    },
    {
      stepNumber: 2,
      title: 'Switch EHT ON and record Background (Source OUT)',
      instruction:
        'With the beta source removed far away in its lead shield, set a fixed gate time (e.g., 60 s), switch EHT ON at 480 V, and record the ambient background rate R_bg (cpm).',
      simulationNote: 'Switch EHT ON with Source OUT and click Record Background.',
      highlightPartKey: 'scaler',
    },
    {
      stepNumber: 3,
      title: 'Place beta source and measure unattenuated rate (x = 0)',
      instruction:
        'Using forceps, place the beta disc face-up on a fixed lower shelf with no aluminium foil (x = 0 mg/cm²). Count for time t and record R_total.',
      simulationNote: 'Switch Source IN, set x = 0 mg/cm², and record the first foil reading.',
      highlightPartKey: 'source',
    },
    {
      stepNumber: 4,
      title: 'Insert aluminium foils of increasing areal density x',
      instruction:
        'Place calibrated aluminium foils flat on the absorber tray between source and detector, stepping total areal thickness x upward (e.g., 150, 300, 450, 600 mg/cm²) and recording counts at each step.',
      simulationNote: 'Enter or select at least 3–5 distinct Al foil thicknesses in mg/cm² and record each reading.',
      highlightPartKey: 'foils',
    },
    {
      stepNumber: 5,
      title: 'Verify background floor past maximum beta range',
      instruction:
        'Optionally add a thick aluminium foil stack (e.g., 900–1200 mg/cm²) to observe the count rate flatten onto the ambient background level once all beta particles are stopped.',
      simulationNote: 'Try adding a thick foil beyond the absorption drop to see the background floor on the graph.',
      highlightPartKey: 'foils',
    },
    {
      stepNumber: 6,
      title: 'Plot log₁₀(Count Rate) vs foil thickness x',
      instruction:
        'Subtract R_bg from R_total to find R_net and plot log₁₀(R_net) against areal density x (mg/cm²). Fit a straight line to the descending beta absorption region.',
      simulationNote: 'Inspect the live semi-log absorption graph and fit slope below.',
      highlightPartKey: 'scaler',
    },
    {
      stepNumber: 7,
      title: 'Extrapolate range R and compute E_max via Feather’s law',
      instruction:
        'Extrapolate the linear absorption fit to the background level log₁₀(R_bg) to find range R = [log₁₀(R_bg) − c] / m (mg/cm²), then calculate E_max = (R + 133) / 542 MeV and percentage error.',
      simulationNote: 'Review the Step-by-Step Calculation and Result cards below, then switch EHT OFF.',
      highlightPartKey: 'gmTube',
    },
  ],
};

export default guide;
