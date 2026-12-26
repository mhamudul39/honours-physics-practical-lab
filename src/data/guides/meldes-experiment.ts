import type { ExperimentLearningGuide } from '../guideShared';

const guide: ExperimentLearningGuide = {
  instruments: [
    {
      id: 'melde-fork',
      partKey: 'tuningFork',
      banglaName: 'Electrically Maintained Tuning Fork',
      englishName: 'Electrically Maintained Tuning Fork',
      whatItDoes:
        'Vibrates continuously at its fixed natural frequency to drive transverse standing waves on the attached thread.',
      howToUse:
        'Mount it perpendicular to the thread for transverse mode, or rotate it 90° parallel to the thread for longitudinal mode.',
      commonMistakes:
        'Confusing transverse and longitudinal orientations and applying the wrong factor of 2 in the frequency formula.',
      beforeStarting:
        'Check that the thread is tied securely to the small hook at the tip of the vibrating prong.',
    },
    {
      id: 'melde-em',
      partKey: 'electromagnet',
      banglaName: 'Electromagnet & Interrupter Supply',
      englishName: 'Electromagnet & Interrupter Supply',
      whatItDoes:
        'Provides timed magnetic pulses synchronized with the prong vibration so the fork maintains steady oscillation amplitude.',
      howToUse:
        'Switch ON the DC supply only when ready to take readings and adjust the contact screw for smooth, spark-free vibration.',
      commonMistakes:
        'Leaving the electromagnet powered ON after measurements, which overheats the coil.',
      beforeStarting:
        'Ensure the DC power switch starts OFF and the electromagnet sits centered between the two fork prongs.',
    },
    {
      id: 'melde-thread',
      partKey: 'thread',
      banglaName: 'Uniform Cotton/Silk Thread',
      englishName: 'Uniform Cotton/Silk Thread',
      whatItDoes:
        'Carries the transverse standing waves, forming visible loops separated by stationary nodes between the prong and pulley.',
      howToUse:
        'Keep the thread strictly horizontal and note its linear mass density μ (kg/m) accurately before computing frequency.',
      commonMistakes:
        'Using knotted or twisted thread, or forgetting to convert μ from g/m to kg/m.',
      beforeStarting:
        'Weigh a long sample of the thread to find μ = M / L in kg/m and inspect for kinks.',
    },
    {
      id: 'melde-pulley',
      partKey: 'pulley',
      banglaName: 'Frictionless Table Pulley',
      englishName: 'Frictionless Table Pulley',
      whatItDoes:
        'Redirects the downward weight of the scale pan into uniform horizontal tension T = mg along the vibrating thread.',
      howToUse:
        'Seat the thread cleanly inside the central groove and keep the pulley axle oiled so it turns effortlessly.',
      commonMistakes:
        'Allowing the thread to slip beside the groove or using a sticky pulley that reduces horizontal tension.',
      beforeStarting:
        'Spin the pulley gently by hand to confirm smooth, low-friction rotation.',
    },
    {
      id: 'melde-pan',
      partKey: 'scalePan',
      banglaName: 'Scale Pan & Slotted Masses',
      englishName: 'Scale Pan & Slotted Masses',
      whatItDoes:
        'Applies known tension T = (m_pan + m_slotted) g to control the wave speed v = √(T / μ) and loop length on the thread.',
      howToUse:
        'Add or remove gram masses carefully without jerking the thread, and always include the pan mass in total m.',
      commonMistakes:
        'Forgetting to add the empty pan mass to the slotted weights when tabulating m.',
      beforeStarting:
        'Weigh the empty scale pan first and confirm the pan hangs freely clear of the table edge.',
    },
    {
      id: 'melde-scale',
      partKey: 'metreScale',
      banglaName: 'Horizontal Metre Scale',
      englishName: 'Horizontal Metre Scale',
      whatItDoes:
        'Measures the exact vibrating length l of the thread from the fork prong to the point of contact on the pulley.',
      howToUse:
        'Place the scale parallel directly beneath the thread and read l vertically from above to avoid parallax error.',
      commonMistakes:
        'Counting half a loop as a full loop or misreading the distance to the pulley tangent.',
      beforeStarting:
        'Align the zero mark of the scale directly beneath the prong attachment point.',
    },
  ],
  steps: [
    {
      stepNumber: 1,
      title: 'Measure thread linear mass density μ and pan mass',
      instruction:
        'Weigh a known long length (5–10 m) of the uniform thread on a sensitive balance to obtain μ = M / L in kg/m. Also weigh the empty scale pan (m_pan) and note both constants.',
      simulationNote: 'Confirm or enter the thread linear mass density μ (kg/m) in the setup controls.',
      highlightPartKey: 'thread',
    },
    {
      stepNumber: 2,
      title: 'Set up the transverse arrangement',
      instruction:
        'Place the electrically maintained tuning fork so its prongs vibrate perpendicular to the thread. Pass the thread horizontally over the frictionless pulley and attach the scale pan.',
      simulationNote: 'Select Transverse Mode so the fork prongs face perpendicular to the thread.',
      highlightPartKey: 'tuningFork',
    },
    {
      stepNumber: 3,
      title: 'Switch ON the electromagnet supply',
      instruction:
        'Connect the DC supply and switch ON the electromagnet interrupter. Fine-tune the contact screw until the tuning fork hums steadily without heavy sparking.',
      simulationNote: 'Click Electromagnet Power: ON to start the tuning fork vibrating.',
      highlightPartKey: 'electromagnet',
    },
    {
      stepNumber: 4,
      title: 'Load the scale pan and tune for sharp loops',
      instruction:
        'Place known gram weights in the scale pan to set total mass m = m_pan + m_added. Slowly shift the tuning fork stand along the bench to vary vibrating length l until clean, high-amplitude standing-wave loops form.',
      simulationNote: 'Choose total mass m and adjust thread length l until resonance locks with sharp loops.',
      highlightPartKey: 'scalePan',
    },
    {
      stepNumber: 5,
      title: 'Count loops p and measure thread length l',
      instruction:
        'Count the exact number of well-defined loops p between the prong and the pulley. Read the vibrating length l on the horizontal metre scale without parallax and tabulate (m, p, l).',
      simulationNote: 'Click Record Reading once the loops are sharp and stationary.',
      highlightPartKey: 'metreScale',
    },
    {
      stepNumber: 6,
      title: 'Repeat across several masses and longitudinal mode',
      instruction:
        'Repeat for at least 3–5 distinct masses in transverse mode (keeping p constant for an l² vs m plot, or varying p for p vs 1/√m). Then rotate the fork 90° into the longitudinal arrangement (prongs parallel to the thread) and record additional observations.',
      simulationNote: 'Record at least 3 distinct readings, trying both Transverse and Longitudinal modes.',
      highlightPartKey: 'pulley',
    },
    {
      stepNumber: 7,
      title: 'Plot the graph and calculate fork frequency f',
      instruction:
        'Compute f = (p / 2l)√(mg / μ) for transverse readings and f = (p / l)√(mg / μ) for longitudinal readings. Plot l² vs m (for fixed p) or p vs 1/√m to check linearity, find the mean frequency f, and compare with the fork’s marked frequency.',
      simulationNote: 'Inspect the live graph, step-by-step calculation, and result sections below.',
      highlightPartKey: 'metreScale',
    },
    {
      stepNumber: 8,
      title: 'Evaluate percentage error and switch OFF the electromagnet',
      instruction:
        'Compare your mean fork frequency f against the tuning fork’s marked frequency to calculate percentage error. Switch OFF the electromagnet DC supply right away to prevent overheating the interrupter coil.',
      simulationNote: 'Review the Result and Precautions sections and switch the electromagnet power OFF.',
      highlightPartKey: 'electromagnet',
    },
  ],
};

export default guide;
