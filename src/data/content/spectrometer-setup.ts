import type { LabReportContent, VivaItem } from '../sharedTexts';

export const SPECTROMETER_SETUP_TEXTS = {
  title: 'Spectrometer Setup and Adjustment',
  subtitle: 'Optical Focusing · Prism Table Levelling · Circular Vernier Reading (VC = 1′)',
  objective:
    'Perform the three essential mechanical and optical adjustments of a prism spectrometer—focusing the telescope for parallel rays, focusing the collimator slit, and levelling the prism table—then determine the Vernier Constant (VC = 1′) and practise reading at least three distinct circular vernier angles accurately.',
  apparatusHeading:
    'Labelled Apparatus Setup (Collimator & Slit, Levelled Prism Table, Astronomical Telescope & Circular Vernier Scale)',
  tableHeading: 'Observation Table (Circular Vernier Angle Reading Practice: MSR, VSR, Observed vs True Angle)',
  vivaHeading: 'Viva Questions & Answers (Spectrometer Setup and Adjustment)',
  addReadingButton: 'Add Reading',
  printReportButton: 'Download PDF Report',
};

export const SPECTROMETER_SETUP_VIVA: VivaItem[] = [
  {
    id: 1,
    question: 'What are the three main parts of an optical prism spectrometer?',
    answer:
      'The three main parts are: (1) the Collimator, which produces a parallel beam of light from a narrow illuminated slit; (2) the rotatable circular Prism Table, which holds the prism or grating horizontally at the centre; and (3) the rotatable Astronomical Telescope with a circular vernier scale for measuring beam angles.',
  },
  {
    id: 2,
    question: 'Why must the eyepiece be focused on the cross-wires before focusing the telescope on a distant object?',
    answer:
      'Focusing the eyepiece first places the cross-wires at your relaxed viewing distance so they appear razor-sharp. Only then can you move the objective lens to bring the distant image onto the exact same plane as the cross-wires with zero parallax.',
  },
  {
    id: 3,
    question: 'How do you verify that the collimator is producing parallel rays of light?',
    answer:
      'First focus the telescope for parallel rays using a distant object. Then point the telescope straight into the illuminated collimator and adjust only the collimator draw-tube (never the telescope focus) until the vertical slit image is sharpest on the cross-wires with no parallax.',
  },
  {
    id: 4,
    question: 'What is the Schuster method of optical adjustment?',
    answer:
      'When no distant object is available, Schuster’s method uses a prism placed slightly away from minimum deviation. You alternate focusing the telescope for the narrower slit image and the collimator for the wider slit image across two prism positions until both images stay simultaneously sharp.',
  },
  {
    id: 5,
    question: 'Why must the prism table be levelled carefully with a spirit level?',
    answer:
      'If the prism table is tilted, the refracting edge of the prism will not be perpendicular to the horizontal plane of the collimator and telescope, causing refracted spectral lines to tilt or drift vertically out of the telescope field of view.',
  },
  {
    id: 6,
    question: 'How do you calculate the Vernier Constant (least count) of a standard spectrometer?',
    answer:
      'Each main-scale division equals 0.5° = 30 arcminutes (30′), and 30 vernier divisions span 29 main-scale divisions. Therefore Vernier Constant VC = 1 MSD − 1 VSD = 30′ − (29/30)×30′ = 30′ / 30 = 1′ (one arcminute, or 0.0167°).',
  },
  {
    id: 7,
    question: 'How do you read an angle from the circular main scale and vernier scale?',
    answer:
      'Read the last main-scale mark (whole degree or half-degree 30′ mark) immediately before the vernier 0 mark as the Main Scale Reading (MSR). Find which vernier division (0–29) aligns best with any main-scale line (VSR), multiply by VC = 1′, and add: Total Angle = MSR + VSR × 1′.',
  },
  {
    id: 8,
    question: 'Why does a real spectrometer provide two vernier windows (V₁ and V₂) placed 180° apart?',
    answer:
      'Taking readings on two diametrically opposite verniers V₁ and V₂ and averaging their angular differences cancels any error caused by slight eccentricity (off-centre mounting) between the rotation axis and the graduated circular scale.',
  },
];

export const SPECTROMETER_SETUP_REPORT: LabReportContent = {
  objective:
    'To perform the preliminary optical and mechanical adjustments of a prism spectrometer (eyepiece focus, parallel-ray telescope and collimator alignment, and prism table levelling), verify its Vernier Constant (VC = 1′), and take accurate circular vernier readings at three or more distinct angles.',
  theory: [
    'A spectrometer requires strictly parallel rays of light passing horizontally over a level prism table so angular measurements of reflection, refraction, or diffraction are free from parallax and vertical tilt errors.',
    'The telescope is focused for infinity by first sharpening the cross-wires through the Ramsden eyepiece and then focusing the objective on a distant object. Next, the illuminated collimator slit is focused into the already-focused telescope so the collimator emits parallel light.',
    'The circular main scale is graduated in 0.5° (30′) steps, and 30 vernier divisions equal 29 main-scale divisions, yielding Vernier Constant VC = 30′ / 30 = 1′ (0.0167°). Every angular reading equals MSR + VSR × VC.',
  ],
  formula: 'VC = (1 MSD) / N = 30′ / 30 = 1′ (0.0167°)  |  Total Angle = MSR + (VSR × VC)',
  apparatus: [
    'Optical prism spectrometer with collimator, rotatable prism table, and rotatable astronomical telescope',
    'Graduated 360° circular brass main scale (1 MSD = 30′) with vernier window (30 VSD = 29 MSD, VC = 1′)',
    'Monochromatic light lamp and narrow adjustable entrance slit',
    'Bubble spirit level for two-axis prism table levelling',
    'Magnifying reading glass for vernier coincidence inspection',
  ],
  procedure: [
    'With the lamp OFF, inspect the collimator, prism table, telescope, and circular brass scale, and verify 1 MSD = 30′ and 30 VSD = 29 MSD (VC = 1′).',
    'Focus the Ramsden eyepiece until the cross-wires look sharp against a soft bright background.',
    'Aim the telescope at a distant object and adjust the objective focus until the distant image is sharp on the cross-wires with zero parallax.',
    'Switch the lamp ON, point the telescope straight into the collimator, and slide only the collimator draw-tube until the vertical slit image is razor-sharp.',
    'Place the spirit level across two prism-table levelling screws to centre the bubble, then turn it 90° toward the third screw to level the table along both perpendicular axes.',
    'Rotate the telescope to at least three distinct angular positions, determine MSR and best coinciding VSR at each position, compute Observed Angle = MSR + VSR × 1′, compare against the true setting, and switch the lamp OFF.',
  ],
  discussion: [
    'Completing eyepiece focus, telescope parallel-ray focus, collimator alignment, and two-axis spirit-level levelling before taking angular measurements eliminates parallax and tilted spectral lines.',
    'Plotting observed vernier readings against true angular positions along the y = x line confirms mastery of reading half-degree (30′) main-scale marks and 1′ vernier coincidences.',
  ],
  precautions: [
    'START WITH LAMP OFF: Keep the light source OFF while inspecting optical tubes and setting up the spirit level.',
    'FOCUS EYEPIECE FIRST: Always sharpen the cross-wires before adjusting the telescope objective or collimator.',
    'NEVER DISTURB TELESCOPE FOCUS DURING COLLIMATOR ADJUSTMENT: Slide only the collimator tube once the telescope is set for infinity.',
    'CHECK HALF-DEGREE MARKS CAREFULLY: Always inspect whether the vernier zero has passed the 30′ half-degree mark before adding VSR × 1′.',
    'LEVEL ALONG TWO PERPENDICULAR AXES: Check the spirit level in two orientations 90° apart so the entire prism table plane is horizontal.',
  ],
};
