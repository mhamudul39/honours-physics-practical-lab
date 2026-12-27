import { ExperimentLearningGuide } from '../guideShared';

export const INV_SQ_LEARNING_GUIDE: ExperimentLearningGuide = {
  instruments: [
    {
      id: 'invsq-gm',
      partKey: 'gmTube',
      banglaName: '',
      englishName: 'Geiger–Müller (G-M) Tube',
      whatItDoes:
        'Detects incoming gamma photons entering its end window and outputs standardized voltage pulses to the scaler.',
      howToUse:
        'Keep the G-M tube fixed at the 0 cm reference end of the linear bench and operate it strictly at its plateau voltage (480 V).',
      commonMistakes:
        'Moving the G-M tube during the run or bumping its axis out of alignment with the source.',
      beforeStarting: 'Confirm the EHT supply is OFF before aligning the tube and source stand.',
    },
    {
      id: 'invsq-source',
      partKey: 'sourceStand',
      banglaName: '',
      englishName: 'Gamma Source on Sliding Stand',
      whatItDoes:
        'Holds the sealed point gamma source (Cs-137 or Co-60) aligned with the G-M window at an adjustable distance r.',
      howToUse:
        'Remove the source completely while taking the background count, then mount it on the stand and slide it smoothly to each distance r.',
      commonMistakes:
        'Forgetting to remove the source during background counting or placing r < 4 cm where point-source geometry fails.',
      beforeStarting: 'Start with Source OUT so your background measurement is uncontaminated.',
    },
    {
      id: 'invsq-ruler',
      partKey: 'rulerScale',
      banglaName: '',
      englishName: 'Graduated Centimetre Ruler Scale',
      whatItDoes:
        'Measures the exact separation distance r (cm) between the gamma source and the front window of the G-M tube.',
      howToUse:
        'Read the stand index mark vertically from above without parallax error before recording each count.',
      commonMistakes:
        'Reading from an angle or confusing the front face of the holder with the source center.',
      beforeStarting: 'Verify the ruler zero aligns cleanly with the G-M detector reference mark.',
    },
    {
      id: 'invsq-scaler',
      partKey: 'scalerCounter',
      banglaName: '',
      englishName: 'Digital Scaler Counter & Stopwatch',
      whatItDoes:
        'Counts G-M pulses over a fixed gate time t (30 s or 60 s) so total and net count rates (cpm) can be compared accurately.',
      howToUse:
        'Select one fixed gate time before starting and convert counts N to rate (N / t) × 60 cpm.',
      commonMistakes:
        'Switching counting time mid-run or forgetting to subtract background rate before taking logarithms.',
      beforeStarting: 'Check that the timer gate is set to 60 s (or 30 s) consistently.',
    },
    {
      id: 'invsq-hv',
      partKey: 'hvSupply',
      banglaName: '',
      englishName: 'Regulated EHT Power Supply (480 V)',
      whatItDoes:
        'Biases the G-M tube anode at its stable plateau operating voltage so detection efficiency stays uniform across all readings.',
      howToUse:
        'Switch EHT ON once setup is complete and switch it OFF when finished.',
      commonMistakes:
        'Attempting to record counts while EHT is OFF.',
      beforeStarting: 'Confirm the EHT output switch starts in the OFF position.',
    },
  ],
  steps: [
    {
      stepNumber: 1,
      title: 'Inspect the Bench Alignment with EHT OFF',
      instruction:
        'Verify the G-M tube sits rigidly at the 0 cm mark of the graduated bench and confirm the EHT high-voltage supply is switched OFF.',
      highlightPartKey: 'gmTube',
    },
    {
      stepNumber: 2,
      title: 'Choose a Fixed Counting Gate Time',
      instruction:
        'Select a fixed counting interval (such as 60 s) on the scaler stopwatch and keep it constant throughout the entire experiment.',
      highlightPartKey: 'scalerCounter',
    },
    {
      stepNumber: 3,
      title: 'Measure Background Count Rate with Source OUT',
      instruction:
        'Remove the gamma source away from the bench (Source OUT), switch EHT ON at 480 V, and record the background count rate R_bg.',
      highlightPartKey: 'hvSupply',
    },
    {
      stepNumber: 4,
      title: 'Mount Gamma Source at Initial Distance r',
      instruction:
        'Place the gamma source on the sliding stand (Source IN) at a clean near distance such as r = 5 cm or 8 cm aligned with the G-M window.',
      highlightPartKey: 'sourceStand',
    },
    {
      stepNumber: 5,
      title: 'Record Scaler Counts Across Increasing Distances',
      instruction:
        'Measure counts over the fixed gate time at 5–7 distinct distances along the ruler scale (e.g., 5, 8, 10, 12, 15, 20, 25 cm), noting how rapidly the rate drops.',
      highlightPartKey: 'rulerScale',
    },
    {
      stepNumber: 6,
      title: 'Subtract Background to Compute Corrected Net Rate',
      instruction:
        'Compute R_net = R_total − R_bg for every distance along with 1/r², log₁₀(r), and log₁₀(R_net).',
      highlightPartKey: 'scalerCounter',
    },
    {
      stepNumber: 7,
      title: 'Inspect Both Live Graphs (R_net vs 1/r² and Log–Log)',
      instruction:
        'Verify that R_net vs 1/r² forms a straight line through the origin and check that the log₁₀(R_net) vs log₁₀(r) graph yields a slope close to −2.00.',
      highlightPartKey: 'rulerScale',
    },
    {
      stepNumber: 8,
      title: 'Evaluate Deviation and Power Down',
      instruction:
        'Check the percentage deviation of your measured log–log slope from −2.00, switch EHT OFF, and return the source to its shielded container.',
      highlightPartKey: 'hvSupply',
    },
  ],
};

export default INV_SQ_LEARNING_GUIDE;
