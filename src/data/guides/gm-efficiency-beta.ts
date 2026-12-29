import type { ExperimentLearningGuide } from '../guideShared';

const guide: ExperimentLearningGuide = {
  instruments: [
    {
      id: 'gmbeta-tube',
      partKey: 'gmTube',
      banglaName: 'End-Window G-M Tube',
      englishName: 'End-Window G-M Tube',
      whatItDoes:
        'Gas-filled cylindrical detector fitted with a delicate thin mica end-window (radius a = 1.25 cm) that registers incoming beta particles as electrical pulses.',
      howToUse:
        'Mount vertically above the graduated shelf stand so the window axis aligns cleanly with the beta source disc.',
      commonMistakes:
        'Touching or poking the thin mica window, which can puncture it and ruin the tube.',
      beforeStarting:
        'Verify the coaxial cable is firmly plugged into the scaler and the window protective cap is removed carefully.',
    },
    {
      id: 'gmbeta-scaler',
      partKey: 'scaler',
      banglaName: 'EHT Supply & Scaler-Timer',
      englishName: 'EHT Supply & Scaler-Timer',
      whatItDoes:
        'Provides stabilized high voltage (480 V plateau) to the G-M tube and counts pulses over an exact selectable time gate t.',
      howToUse:
        'Keep EHT OFF while setting up; switch ON at the plateau voltage and use a fixed gate time (e.g., 60 s) for both background and source counts.',
      commonMistakes:
        'Forgetting to switch EHT ON, or changing the counting time midway without clearing previous data.',
      beforeStarting:
        'Check that the EHT knob is set to the plateau operating voltage (480 V) and reset the scaler display to zero.',
    },
    {
      id: 'gmbeta-source',
      partKey: 'source',
      banglaName: 'Calibrated Beta Source Disc',
      englishName: 'Calibrated Beta Source Disc',
      whatItDoes:
        'Sealed radioactive beta emitter of known activity A (µCi) emitting S = A × 3.7 × 10⁴ beta particles per second isotropically.',
      howToUse:
        'Handle only by the outer rim using forceps, keep it outside the stand during background measurement, then place it centered on the chosen shelf.',
      commonMistakes:
        'Leaving the source near the bench while measuring background, or placing it upside down so the metal backing blocks the beta particles.',
      beforeStarting:
        'Note the source activity A (µCi) from the calibration certificate and keep the source shielded until needed.',
    },
    {
      id: 'gmbeta-stand',
      partKey: 'stand',
      banglaName: 'Graduated Coaxial Shelf Stand',
      englishName: 'Graduated Coaxial Shelf Stand',
      whatItDoes:
        'Holds the beta source coaxially at reproducible vertical distances d (cm) below the G-M mica end-window.',
      howToUse:
        'Slide the source tray into clean shelf positions (e.g., 5, 8, 10, 12, 15 cm) and measure the exact distance d from source surface to the window plane.',
      commonMistakes:
        'Measuring distance to the bottom of the tray instead of the source surface, or tilting the tray off-axis.',
      beforeStarting:
        'Confirm the zero mark aligns with the G-M end-window plane and shelf rails are clean and level.',
    },
  ],
  steps: [
    {
      stepNumber: 1,
      title: 'Inspect G-M tube, stand, and source certificate',
      instruction:
        'Check that the end-window G-M tube is mounted coaxially on the shelf stand, note the mica window radius (a = 1.25 cm) and calibrated beta source activity A (µCi), and verify EHT power starts OFF.',
      highlightPartKey: 'gmTube',
    },
    {
      stepNumber: 2,
      title: 'Set source activity and fixed counting gate time',
      instruction:
        'Select your beta source, enter its calibrated activity A in µCi, and choose a fixed scaler timer interval (such as t = 60 s) to use consistently for every run.',
      simulationNote: 'Confirm Source, Activity A (µCi), and Timer t (s) in the control bench below.',
      highlightPartKey: 'scaler',
    },
    {
      stepNumber: 3,
      title: 'Power ON EHT and measure ambient background (Source OUT)',
      instruction:
        'Keep the beta source removed far away in its lead shield. Switch the EHT supply ON at 480 V, count for time t, and record the background count N_bg and background rate R_bg = N_bg / t (cps).',
      simulationNote: 'Switch EHT ON with Source OUT and click Record Background.',
      highlightPartKey: 'scaler',
    },
    {
      stepNumber: 4,
      title: 'Insert beta source and count at first shelf distance',
      instruction:
        'Using forceps, place the beta disc face-up and centered on an upper shelf (e.g., d = 5.0 cm). Accumulate pulses for the same gate time t and record gross count N and rate R_total = N / t.',
      simulationNote: 'Switch Source IN, set d = 5.0 cm, and click Record Reading.',
      highlightPartKey: 'source',
    },
    {
      stepNumber: 5,
      title: 'Repeat across at least 3–5 distinct distances d',
      instruction:
        'Move the source tray to successively larger distances (e.g., 8, 10, 12, 15 cm) and record gross counts at each position while keeping source activity and gate time unchanged.',
      simulationNote: 'Step distance d to 8, 10, 12, and 15 cm and record each distinct point.',
      highlightPartKey: 'stand',
    },
    {
      stepNumber: 6,
      title: 'Compute net rate, solid-angle fraction, and intrinsic efficiency',
      instruction:
        'Subtract R_bg from each R_total to obtain R_net. Calculate Ω/(4π) = ½[1 − d/√(d² + a²)], incident rate S·Ω/(4π), and intrinsic efficiency ε_int = [R_net / (S · Ω/4π)] × 100%.',
      simulationNote: 'Review the live R_net vs 1/d² graph, Calculation steps, and Result card below.',
      highlightPartKey: 'gmTube',
    },
    {
      stepNumber: 7,
      title: 'Verify linearity of R_net vs 1/d² and evaluate percentage error',
      instruction:
        'Plot R_net (cps) against 1/d² (cm⁻²) to confirm a straight-line relationship, average ε_int across distances, compute percentage error, and return the source safely to its shielded box with EHT OFF.',
      highlightPartKey: 'source',
    },
  ],
};

export default guide;
