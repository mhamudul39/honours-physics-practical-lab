import type { LabReportContent, VivaItem } from '../sharedTexts';

export const THERMOCOUPLE_NEUTRAL_TEXTS = {
  title: 'Thermocouple Calibration and Neutral Temperature',
  subtitle: 'Copper–Iron (Cu–Fe) · Cold Ice (0°C) · E = a·t − b·t² · Peak tₙ & Inversion tᵢ',
  objective:
    'Calibrate a Copper–Iron (Cu–Fe) thermocouple by measuring its thermo-emf (E) from 0°C up to 400°C with the cold junction kept in melting ice (0°C), plot the parabolic E vs t curve, and find the neutral temperature (tₙ) and inversion temperature (tᵢ).',
  apparatusHeading: 'Apparatus Setup (Copper–Iron Calibration Furnace & Ice Reference)',
  tableHeading: 'Observation Table (Thermocouple Calibration Readings up to 400°C)',
  vivaHeading: 'Viva Questions & Answers (Thermocouple Calibration & Neutral Temperature)',
  addReadingButton: 'Add Reading',
  printReportButton: 'Download PDF Report',
};

export const THERMOCOUPLE_NEUTRAL_VIVA: VivaItem[] = [
  {
    id: 1,
    question: 'What is the neutral temperature (tₙ) of a thermocouple?',
    answer:
      'The neutral temperature tₙ is the hot-junction temperature at which the thermo-emf E reaches its maximum value and the rate of change dE/dt becomes zero. For a Copper–Iron (Cu–Fe) thermocouple following E = a·t − b·t², differentiating gives tₙ = a / (2b) ≈ 270°C.',
  },
  {
    id: 2,
    question: 'What is the inversion temperature (tᵢ), and how is it related to neutral temperature?',
    answer:
      'The inversion temperature tᵢ is the higher hot-junction temperature at which the thermo-emf drops back to zero and reverses sign. Because the E vs t curve is a symmetric parabola, the neutral temperature sits exactly midway between the cold junction temperature t_c and inversion temperature: tₙ = (t_c + tᵢ) / 2, so when t_c = 0°C, tᵢ = 2tₙ (about 540°C for Cu–Fe).',
  },
  {
    id: 3,
    question: 'Does the neutral temperature depend on the cold junction temperature?',
    answer:
      'No. The neutral temperature tₙ is a fixed property of the pair of metals alone (about 270°C for Copper–Iron) and does NOT change when the cold junction temperature t_c changes. However, the inversion temperature tᵢ = 2tₙ − t_c DOES depend on t_c.',
  },
  {
    id: 4,
    question: 'Why is Copper–Iron (Cu–Fe) used here instead of Copper–Constantan to demonstrate neutral temperature?',
    answer:
      'A Copper–Iron thermocouple has a clear, well-known neutral temperature near 270°C that is easily reached in a laboratory furnace (0–400°C). By contrast, Copper–Constantan (Type T) rises monotonically across 0–400°C and does not exhibit a neutral peak in this temperature range.',
  },
  {
    id: 5,
    question: 'Why must you record readings beyond the maximum thermo-emf before finding tₙ?',
    answer:
      'Near the peak the parabola flattens out (dE/dt ≈ 0). Taking measurements only on the rising branch gives poor curvature accuracy, whereas recording points on both sides of the peak (rising and falling up to 400°C) locks in the exact vertex tₙ = a / (2b).',
  },
  {
    id: 6,
    question: 'What happens to the thermoelectric power (Seebeck coefficient S = dE/dt) as t crosses tₙ?',
    answer:
      'From E = a·t − b·t², thermoelectric power is S = dE/dt = a − 2bt. Below tₙ, S is positive (E rises); at t = tₙ, S equals zero (horizontal tangent at the maximum); above tₙ, S becomes negative (E decreases toward zero at tᵢ).',
  },
  {
    id: 7,
    question: 'How is a calibration curve used to measure an unknown temperature, and what is its practical limit?',
    answer:
      'To calibrate an unknown temperature, measure the thermocouple emf E and read the matching temperature from the E vs t curve. Because a parabola gives the same E at two temperatures—one below tₙ and one above tₙ—a thermocouple thermometer is normally used only on the rising branch well below tₙ.',
  },
  {
    id: 8,
    question: 'Why must the cold junction be kept in melting crushed ice at 0°C throughout the experiment?',
    answer:
      'Keeping the cold junction strictly at 0°C fixes the zero point of the calibration curve so E = a·t − b·t² passes cleanly through (0, 0), prevents room-temperature drift in E, and ensures the simple inversion relation tᵢ = 2tₙ holds accurately.',
  },
];

export const THERMOCOUPLE_NEUTRAL_REPORT: LabReportContent = {
  objective:
    'To calibrate a Copper–Iron (Cu–Fe) thermocouple over 0°C–400°C with the cold junction kept in melting ice (0°C), plot the parabolic thermo-emf E versus temperature t curve, and determine the neutral temperature (tₙ) and inversion temperature (tᵢ).',
  theory: [
    'When Copper and Iron (Cu–Fe) form a closed thermocouple loop with the cold junction fixed at 0°C in melting ice and the hot junction heated to temperature t (°C), the thermo-emf follows a downward-opening parabola: E(t) = a·t − b·t².',
    'As the hot junction temperature increases from 0°C, E rises steadily to a peak value E_max (≈ 1.90 mV) at the neutral temperature tₙ where the slope dE/dt = a − 2bt = 0, giving tₙ = a / (2b). For a standard Copper–Iron thermocouple, tₙ ≈ 270°C.',
    'Heating beyond tₙ causes E to decrease symmetrically until it falls back to zero and reverses polarity at the inversion temperature tᵢ = a / b = 2tₙ (about 540°C when t_c = 0°C). Recording at least 5 observations spanning both the rising branch and the falling branch beyond the maximum allows an accurate parabolic fit of a, b, tₙ, and tᵢ.',
  ],
  formula: 'E = a·t − b·t²  |  tₙ = a / (2b)  |  tᵢ = 2tₙ  |  E_max = a² / (4b)',
  apparatus: [
    'Copper–Iron (Cu–Fe) thermocouple with insulated high-temperature hot junction and glass-sleeved cold junction',
    'Vacuum flask or beaker filled with clean melting crushed ice and distilled water to hold the cold junction at 0°C',
    'High-temperature sand bath / electric heating furnace (0–400°C) with 0–450°C high-range thermometer',
    'Precision millivoltmeter (0–2.5 mV) OR calibrated 100 cm low-range slide-wire potentiometer (k = 0.025 mV/cm) with centre-zero galvanometer and sliding jockey',
  ],
  procedure: [
    'Connect the Copper–Iron (Cu–Fe) thermocouple to the millivoltmeter (or to the calibrated potentiometer circuit via a sensitive centre-zero galvanometer) and verify all binding posts are tight.',
    'Pack finely crushed pure ice with a small amount of distilled water into the cold-junction flask and immerse the cold junction deeply so its temperature stays fixed at 0°C throughout the experiment.',
    'Place the hot junction and the bulb of the 0–450°C high-range thermometer side by side at the centre of the sand bath / electric furnace.',
    'Check that at 0°C (both junctions in ice), the meter reads 0.000 mV.',
    'Heat the hot junction gradually in clean steps (for example 50°C, 100°C, 150°C, 200°C, 250°C, 300°C, 350°C, and 400°C), pausing at each step until the temperature stabilizes.',
    'At each steady temperature t, record thermo-emf E (mV) from the millivoltmeter—or balance the potentiometer jockey to zero galvanometer deflection and compute E = k·l.',
    'Continue heating well past the peak so that at least two readings clearly fall on the downward branch (such as 300°C, 350°C, and 400°C), while verifying that melting ice remains around the cold junction.',
    'Plot E (mV) against t (°C) to obtain the calibration parabola, fit E = a·t − b·t², determine the neutral temperature tₙ = a / (2b) at the maximum, compute the inversion temperature tᵢ = 2tₙ, and calculate the percentage error against standard Copper–Iron tₙ ≈ 270°C.',
  ],
  discussion: [
    'The measured Copper–Iron (Cu–Fe) observations form a smooth downward-opening parabola E = a·t − b·t²: thermo-emf rises from 0 mV at 0°C to a maximum E_max (≈ 1.90 mV) near the neutral temperature (~270°C) and then clearly falls across 300°C–400°C.',
    'Recording readings beyond the maximum is essential for accurate calibration because points on both sides of the vertex tightly constrain the quadratic curvature b and neutral temperature tₙ = a / (2b).',
    'Keeping the cold junction packed in melting ice at 0°C throughout the run avoids room-temperature baseline drift, keeping the measured neutral temperature close to the standard 270°C value.',
  ],
  precautions: [
    'COLD JUNCTION IN ICE THROUGHOUT: Keep the cold junction immersed continuously in clean, finely crushed melting ice at 0°C from start to finish; replenish ice as it melts so the reference temperature never drifts toward room air.',
    'Take at least 5 steady readings spanning both below and well beyond the maximum thermo-emf (up to 350°C–400°C) so the parabolic vertex tₙ is determined accurately.',
    'Use a high-temperature sand bath or electric furnace and a 0–450°C thermometer—never use a 0–110°C mercury thermometer when heating toward 400°C.',
    'Place the hot junction and thermometer bulb close together at the same depth in the heating bath and avoid touching the hot furnace wall or bottom.',
    'Heat gradually and pause briefly before recording each E value so thermal lag between the thermocouple bead and thermometer is minimized.',
    'In potentiometer mode, balance the centre-zero galvanometer strictly to 0.00 div without scraping the jockey along the calibrated wire, and keep all room terminals at uniform temperature.',
  ],
};
