import type { ExperimentLearningGuide } from '../guideShared';

const guide: ExperimentLearningGuide = {
  instruments: [
    {
      id: 'qm-mercury-drop',
      partKey: 'mercuryDrop',
      banglaName: 'Large Mercury Drop (D, h)',
      englishName: 'Large Mercury Drop (D, h)',
      whatItDoes:
        'Large sessile drop of pure mercury (density 13,595 kg/m³) resting on clean glass. Its flat-top height h balances gravity against surface tension at contact angle θ ≈ 140°.',
      howToUse:
        'Dispense enough clean mercury with a glass pipette to form a wide drop (diameter ≥ 2 cm) with a clearly flat top.',
      commonMistakes:
        'Using a tiny spherical drop whose top is still curved, or touching mercury with bare hands.',
      beforeStarting:
        'Safety first: mercury vapour is toxic — wear nitrile gloves, never use bare hands, and work inside a spill tray.',
    },
    {
      id: 'qm-glass-plate',
      partKey: 'glassPlate',
      banglaName: 'Clean Horizontal Glass Plate',
      englishName: 'Clean Horizontal Glass Plate',
      whatItDoes:
        'Smooth, optically flat glass plate supporting the sessile mercury drop cleanly without wetting.',
      howToUse:
        'Clean thoroughly with alcohol or soap, rinse and dry completely, then set flat on the levelling table.',
      commonMistakes:
        'Leaving oil, moisture, or fingerprints on the glass, which alters the contact angle θ and lowers surface tension.',
      beforeStarting:
        'Inspect the surface under light to make sure it is spotless, dry, and free of scratches.',
    },
    {
      id: 'qm-levelling-table',
      partKey: 'levellingTable',
      banglaName: 'Levelling Table & Spirit Level',
      englishName: 'Levelling Table & Spirit Level',
      whatItDoes:
        'Adjustable three-screw platform paired with a spirit level to keep the glass plate strictly horizontal.',
      howToUse:
        'Place the spirit level along two perpendicular directions on the glass plate and adjust the levelling screws until the bubble centres.',
      commonMistakes:
        'Skipping levelling, causing the heavy mercury drop to roll off or become wedge-shaped.',
      beforeStarting:
        'Verify the bench is vibration-free and the table sits inside a rimmed mercury containment tray.',
    },
    {
      id: 'qm-microscope',
      partKey: 'travellingMicroscope',
      banglaName: 'Travelling Microscope',
      englishName: 'Travelling Microscope',
      whatItDoes:
        'Precision vertical measuring microscope (least count 0.01 mm) used to read the glass plate level R₀ and the flat mercury drop top R₁.',
      howToUse:
        'Focus horizontally on the reference speck on the glass plate for R₀, then raise vertically until the horizontal cross-wire touches the flat top of the drop for R₁.',
      commonMistakes:
        'Focusing on the reflection below the top edge or reversing the fine screw (backlash error).',
      beforeStarting:
        'Confirm the vernier least count (0.01 mm), level the microscope stand, and sharpen the eyepiece cross-wires.',
    },
    {
      id: 'qm-lamp-scale',
      partKey: 'lampScale',
      banglaName: 'Side Lamp & Diameter Scale',
      englishName: 'Side Lamp & Diameter Scale',
      whatItDoes:
        'Illuminates the shiny metallic mercury profile cleanly against a dark backdrop and measures the drop diameter D (cm).',
      howToUse:
        'Angle the lamp softly from behind/beside the drop so the flat upper boundary appears crisp in the eyepiece without glare.',
      commonMistakes:
        'Pointing harsh light directly at the lens, washing out the top boundary of the drop.',
      beforeStarting:
        'Verify the drop diameter D is at least 1.5–2.0 cm so the upper surface is genuinely flat.',
    },
    {
      id: 'qm-safety-tray',
      partKey: 'safetyTray',
      banglaName: 'Mercury Spill Tray & Gloves',
      englishName: 'Mercury Spill Tray & Gloves',
      whatItDoes:
        'Contains any stray mercury droplets safely and prevents skin contact and toxic mercury vapour exposure.',
      howToUse:
        'Keep the glass plate and levelling table inside the rimmed tray at all times and handle mercury only with nitrile gloves and a clean pipette.',
      commonMistakes:
        'Working on an open bench without a containment tray or touching mercury with bare hands.',
      beforeStarting:
        'Ensure good lab ventilation, put on protective gloves, and keep the stoppered mercury bottle within reach.',
    },
  ],
  steps: [
    {
      stepNumber: 1,
      title: 'Follow mercury safety rules and prepare the spill tray',
      instruction:
        'Mercury vapour is toxic. Work in a well-ventilated lab, put on nitrile gloves (never handle mercury with bare hands), and place a rimmed containment tray on a sturdy bench.',
      highlightPartKey: 'safetyTray',
    },
    {
      stepNumber: 2,
      title: 'Clean, dry, and level the glass plate',
      instruction:
        'Wash and dry the optically flat glass plate thoroughly so zero grease remains. Place it on the levelling table inside the tray and use a spirit level to make it strictly horizontal.',
      highlightPartKey: 'levellingTable',
    },
    {
      stepNumber: 3,
      title: 'Form a large flat-topped mercury drop',
      instruction:
        'Using a clean glass pipette, gently place pure mercury onto the centre of the glass plate until the drop diameter D is at least 2.0 cm and its top is clearly flat.',
      simulationNote: 'Select a large drop diameter D (at least 1.5–2.0 cm) below.',
      highlightPartKey: 'mercuryDrop',
    },
    {
      stepNumber: 4,
      title: 'Measure drop diameter D and adjust lighting',
      instruction:
        'Measure the horizontal drop diameter D with a millimetre scale and position the side lamp so the flat top edge of the mercury drop stands out sharply.',
      highlightPartKey: 'lampScale',
    },
    {
      stepNumber: 5,
      title: 'Record the glass plate base reading (R₀)',
      instruction:
        'Focus the travelling microscope horizontally onto a tiny chalk speck on the clean glass surface beside the drop and record the lower vertical scale reading R₀.',
      highlightPartKey: 'glassPlate',
    },
    {
      stepNumber: 6,
      title: 'Focus on the flat drop top (R₁) and find height h',
      instruction:
        'Raise the travelling microscope vertically in one smooth direction until the horizontal cross-wire sits tangent to the flat upper surface of the drop. Record R₁ and compute h = R₁ − R₀.',
      simulationNote: 'Align the travelling microscope cross-wire onto the flat drop top and record the reading.',
      highlightPartKey: 'travellingMicroscope',
    },
    {
      stepNumber: 7,
      title: 'Repeat for at least three different large drop sizes',
      instruction:
        'Add small portions of pure mercury to increase the drop diameter (for example 2.0, 3.5, 4.5, and 6.0 cm) and record h and h² for each flat-topped drop.',
      simulationNote: 'Record at least 3 readings at different large drop diameters below.',
      highlightPartKey: 'mercuryDrop',
    },
    {
      stepNumber: 8,
      title: 'Plot h² versus drop size D to verify the flat-top plateau',
      instruction:
        'Plot drop diameter D (cm) on the horizontal axis and h² (mm²) on the vertical axis. Confirm that h² levels off to a constant plateau for large flat drops.',
      simulationNote: 'Inspect your auto-scaled h² vs drop diameter graph below.',
      highlightPartKey: 'lampScale',
    },
    {
      stepNumber: 9,
      title: 'Calculate surface tension T with Quincke angle correction',
      instruction:
        'Compute T = (ρ · g · h²) / [2 · (1 − cos θ)] = (ρ · g · h²) / [4 · sin²(θ/2)] using ρ = 13,595 kg/m³ and θ = 140°, compare against 0.465 N/m, and safely seal all mercury afterward.',
      simulationNote: 'Review the Calculation, Result, and Safety Precautions sections below.',
      highlightPartKey: 'safetyTray',
    },
  ],
};

export default guide;
