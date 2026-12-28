import { ExperimentLearningGuide } from '../guideShared';

export const THOMSON_EM_LEARNING_GUIDE: ExperimentLearningGuide = {
  instruments: [
    {
      id: 'em-crt',
      partKey: 'crtBulb',
      banglaName: '',
      englishName: 'Fine-Beam Cathode-Ray Tube & Mirrored Scale',
      whatItDoes:
        'Accelerates electrons from a heated cathode into a low-pressure gas bulb where the beam glows visibly so its circular orbit radius r can be read directly on an internal cm scale.',
      howToUse:
        'Align your eye with the mirrored scale to eliminate parallax and read the circular beam radius r (half the measured diameter) in centimeters.',
      commonMistakes:
        'Recording the full beam diameter instead of the radius r, or reading the scale from an oblique angle.',
      beforeStarting: 'Ensure the anode voltage and coil power supplies are OFF.',
    },
    {
      id: 'em-helmholtz',
      partKey: 'helmholtzCoils',
      banglaName: '',
      englishName: 'Helmholtz Coil Pair (N = 130, R = 15.0 cm)',
      whatItDoes:
        'Generates a highly uniform transverse magnetic field B = μ₀ (4/5)^(3/2) N I / R across the glass bulb, bending the horizontal electron beam into a closed circle.',
      howToUse:
        'Vary the DC coil current I across several distinct values between 1.00 A and 3.00 A and note how stronger B produces a tighter orbit.',
      commonMistakes:
        'Using too little current so the beam strikes the glass wall instead of forming a measurable circle.',
      beforeStarting: 'Confirm both coils are connected in series-aiding so their fields reinforce.',
    },
    {
      id: 'em-anode',
      partKey: 'anodeSupply',
      banglaName: '',
      englishName: 'High-Voltage Anode DC Supply (V)',
      whatItDoes:
        'Sets the accelerating potential V (150–300 V) that determines the electron kinetic energy ½ m v² = e V entering the magnetic field.',
      howToUse:
        'Choose one accelerating voltage V (for example 200 V) and keep it strictly fixed throughout the entire set of coil-current observations.',
      commonMistakes:
        'Changing the anode voltage mid-table, which alters the slope (e/m)/(2V) of the 1/r² vs B² graph.',
      beforeStarting: 'Start with the high-voltage supply switched OFF.',
    },
    {
      id: 'em-ammeter',
      partKey: 'coilSupply',
      banglaName: '',
      englishName: 'Helmholtz Coil Supply & Digital Ammeter (I)',
      whatItDoes:
        'Supplies regulated DC current I (A) to the Helmholtz coils so the exact magnetic field B (mT) can be calculated.',
      howToUse:
        'Step I across at least 3–6 well-separated values (e.g., 1.20 A to 2.70 A) and record each (I, B, r) observation.',
      commonMistakes:
        'Recording closely clustered currents that give poor leverage for the linear 1/r² vs B² slope.',
      beforeStarting: 'Verify the ammeter reads 0.00 A with power OFF.',
    },
    {
      id: 'em-scale',
      partKey: 'crtBulb',
      banglaName: '',
      englishName: 'Internal Mirrored Centimeter Scale',
      whatItDoes:
        'Provides a parallax-free metric ruler positioned behind the glowing electron ring so the circular orbit diameter 2r and radius r can be read accurately.',
      howToUse:
        'Align your line of sight until the glowing blue beam coincides with its reflection in the mirrored strip before reading r.',
      commonMistakes:
        'Reading the scale from an oblique viewing angle, which introduces systematic parallax error in r².',
      beforeStarting: 'Observe the centered scale graduations through the viewing hood before switching power ON.',
    },
  ],
  steps: [
    {
      stepNumber: 1,
      title: 'Inspect CRT, Helmholtz Coils & Wiring with Power OFF',
      instruction:
        'Confirm the fine-beam CRT sits centered between the Helmholtz coils (N = 130 turns, R = 15.0 cm) and verify that both power supplies are OFF.',
      highlightPartKey: 'crtBulb',
    },
    {
      stepNumber: 2,
      title: 'Switch Power ON & Set Constant Anode Voltage V',
      instruction:
        'Turn ON the apparatus power and select a fixed accelerating anode voltage V (e.g., 200 V) to keep constant for the entire run.',
      highlightPartKey: 'anodeSupply',
    },
    {
      stepNumber: 3,
      title: 'Adjust Coil Current to Form a Closed Circular Beam',
      instruction:
        'Set an initial Helmholtz coil current I (e.g., 1.20 A) and observe the glowing blue-violet electron beam curve into a complete circular ring inside the bulb.',
      highlightPartKey: 'helmholtzCoils',
    },
    {
      stepNumber: 4,
      title: 'Read Beam Radius r Parallax-Free & Record Reading',
      instruction:
        'Measure the circular beam radius r (half the diameter on the internal mirrored cm scale) along with coil current I and magnetic field B, then record the row.',
      highlightPartKey: 'crtBulb',
    },
    {
      stepNumber: 5,
      title: 'Repeat Across 5–6 Distinct Coil Currents',
      instruction:
        'Increase coil current I in well-spaced steps (e.g., 1.50, 1.80, 2.10, 2.40, 2.70 A), noting the beam circle shrink cleanly at each step, and record each reading.',
      highlightPartKey: 'coilSupply',
    },
    {
      stepNumber: 6,
      title: 'Plot 1/r² (m⁻²) vs B² (mT²) & Inspect Linearity',
      instruction:
        'Examine the live 1/r² versus B² plot and verify that all recorded points lie closely along a straight line through the origin.',
      highlightPartKey: 'helmholtzCoils',
    },
    {
      stepNumber: 7,
      title: 'Compute e/m from Graph Slope & Verify Error',
      instruction:
        'Determine the linear slope S = Δ(1/r²)/Δ(B²), calculate e/m = 2 V × S × 10⁶ C/kg, and compare with the accepted electron specific charge.',
      highlightPartKey: 'anodeSupply',
    },
    {
      stepNumber: 8,
      title: 'Reduce Current & Switch Power Supplies OFF',
      instruction:
        'Return coil current to minimum and switch OFF both the high-voltage anode supply and Helmholtz coil supply.',
      highlightPartKey: 'coilSupply',
    },
  ],
};

export default THOMSON_EM_LEARNING_GUIDE;
