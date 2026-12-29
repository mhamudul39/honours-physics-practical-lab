import type { LabReportContent, VivaItem } from '../sharedTexts';

export const SOLENOID_HALL_TEXTS = {
  title: 'Magnetic Field of Solenoid by Hall Probe',
  objective:
    'To map the axial magnetic field profile B(x) inside and outside a finite current-carrying solenoid and verify the linear relation B ∝ I at the solenoid centre using a calibrated Hall probe and digital Gaussmeter.',
  formulaBanner: 'n = N / L   |   B_centre = μ₀ n I   |   B(x) = (μ₀ n I / 2) [ (x + L/2)/√((x + L/2)² + R²) − (x − L/2)/√((x − L/2)² + R²) ]',
};

export const SOLENOID_HALL_PRECAUTIONS: string[] = [
  'Zero the digital Gaussmeter with the solenoid DC power supply switched OFF to cancel residual earth and stray laboratory magnetic fields.',
  'Keep the flat sensing face of the axial Hall probe strictly perpendicular to the solenoid axis so it measures the full axial component Bₓ.',
  'Verify the solenoid turns N, coil length L, and mean radius R before beginning the sweep and keep current steady during the axial profile measurement.',
  'Never exceed the solenoid current rating for prolonged periods to avoid resistive coil heating and thermal drift in the Hall sensor.',
  'Keep ferromagnetic objects (iron stands, keys, steel rulers) well away from the solenoid and probe track during measurements.',
  'Record readings symmetrically on both sides of the centre (negative and positive x) to confirm uniform coil winding and proper x = 0 alignment.',
];

export const SOLENOID_HALL_REPORT: LabReportContent = {
  objective:
    'To study the axial magnetic field variation B(x) along the axis of a finite solenoid, verify B ∝ I at the centre, and compare the measured centre field with theoretical predictions.',
  apparatus: [
    'Air-core finite solenoid coil of known turns N, length L, and radius R',
    'Calibrated axial Hall probe mounted on a graduated linear track (−25 cm to +25 cm)',
    'Digital Gaussmeter / Teslameter (mT and Gauss readout)',
    'Regulated DC power supply (0–5 A) with built-in ammeter',
    'Connecting leads and power switch',
  ],
  theory: [
    'When a steady current I flows through a tightly wound cylindrical solenoid of N turns, length L, and radius R (turn density n = N/L), Ampere’s law predicts an ideal infinite-solenoid interior field B_centre = μ₀ n I.',
    'Accounting for finite length via the Biot–Savart law yields B(x) = (μ₀ n I / 2)[(x + L/2)/√((x + L/2)² + R²) − (x − L/2)/√((x − L/2)² + R²)], where x is the axial displacement from the centre. The field stays nearly uniform near the centre, falls to approximately half its central value right at the ends (x = ±L/2), and decays rapidly outside.',
    'A Hall probe placed perpendicular to the field develops a transverse Hall voltage V_H ∝ B, which the digital Gaussmeter converts directly into magnetic flux density B in mT.',
  ],
  formula: 'B_centre = μ₀ n I  (n = N / L),   B(x) = (μ₀ n I / 2) [ (x + L/2)/√((x + L/2)² + R²) − (x − L/2)/√((x − L/2)² + R²) ]',
  procedure: [
    'Record the solenoid parameters: total turns N, winding length L, and mean radius R, and verify the Hall probe track zero aligns with the geometric centre (x = 0) of the solenoid.',
    'With the DC power supply switched OFF, check that the digital Gaussmeter reads 0.000 mT.',
    'Switch ON the DC power supply and set a constant current I (e.g., 2.00 A) for the axial profile sweep.',
    'Slide the axial Hall probe across the solenoid from negative x through the centre (x = 0) to positive x, recording B (mT) at each position.',
    'Next, position the Hall probe accurately at the solenoid centre (x = 0.0 cm) and vary the DC current I in steps from 0.5 A to 5.0 A, recording B (mT) for each current.',
    'Plot B vs x to inspect field uniformity and end-effect drop-off, and plot B vs I to determine the experimental slope B/I.',
    'Compare the measured centre magnetic field with both the exact finite-solenoid formula B(0) and the infinite-solenoid formula μ₀ n I, and calculate the percentage error.',
  ],
  precautions: SOLENOID_HALL_PRECAUTIONS,
  discussion: [
    'The axial B vs x profile exhibits a flat plateau across the middle region of the solenoid and falls symmetrically to roughly 50% of the central value at both ends (x = ±L/2), illustrating finite-length fringing effects.',
    'Because the coil has a finite radius-to-length ratio (R/L), the exact Biot–Savart centre field B(0) = μ₀ n I · (L/2)/√((L/2)² + R²) is slightly smaller than the infinite-solenoid approximation μ₀ n I.',
    'The B vs I plot at x = 0 forms a straight line through the origin with slope proportional to μ₀ n, confirming linear superposition of magnetic fields in an air-core solenoid without magnetic saturation.',
  ],
};

export const SOLENOID_HALL_VIVA: VivaItem[] = [
  {
    id: 1,
    question: 'What is the Hall effect and how does a Hall probe measure magnetic field?',
    answer:
      'When a current-carrying semiconductor strip is placed perpendicular to a magnetic field B, the Lorentz force deflects charge carriers toward one edge, creating a transverse Hall voltage V_H = (I_probe B)/(n_e e t) proportional to B. A calibrated Gaussmeter converts V_H directly into mT or Gauss.',
  },
  {
    id: 2,
    question: 'Why does the magnetic field drop to nearly half its central value at the ends of a long solenoid?',
    answer:
      'At the centre of a long solenoid, field contributions arrive symmetrically from windings on both sides (−L/2 to +L/2). At either open end (x = ±L/2), windings exist only on one side, cutting the solid-angle integral in half so B(±L/2) ≈ (1/2) μ₀ n I.',
  },
  {
    id: 3,
    question: 'Why is the exact finite-solenoid centre field B(0) slightly less than μ₀ n I?',
    answer:
      'The formula B_centre = μ₀ n I assumes an infinitely long solenoid (L ≫ R). For a finite coil, B(0) = μ₀ n I × (L/2)/√((L/2)² + R²), where the geometric factor is strictly less than 1.',
  },
  {
    id: 4,
    question: 'How should the Hall sensor element be oriented relative to the solenoid axis?',
    answer:
      'The flat sensing plane of the Hall element must be perpendicular to the magnetic field lines (normal to the solenoid axis). If tilted by an angle α, the meter reads only B cos α, underestimating the true axial field.',
  },
  {
    id: 5,
    question: 'What does the slope of the B vs I graph at the solenoid centre represent?',
    answer:
      'The slope ΔB / ΔI equals μ₀ n multiplied by the finite-length correction factor (L/2)/√((L/2)² + R²). For a long slender solenoid, this slope directly yields μ₀ n = μ₀ N / L.',
  },
  {
    id: 6,
    question: 'Why is an air-core solenoid linear in B vs I, unlike an iron-core electromagnet?',
    answer:
      'Air has a constant magnetic permeability (≈ μ₀) independent of field strength, so B increases strictly linearly with I. Ferromagnetic cores exhibit hysteresis and magnetic saturation at higher currents.',
  },
  {
    id: 7,
    question: 'What is the conversion between milliTesla (mT) and Gauss (G)?',
    answer:
      '1 Tesla = 10,000 Gauss, therefore 1 mT = 10 Gauss. For example, a central solenoid field of 5.00 mT corresponds to 50.0 Gauss.',
  },
  {
    id: 8,
    question: 'Why must the Gaussmeter be zeroed with the solenoid power OFF before measurements?',
    answer:
      'Zeroing removes any constant offset voltage from the Hall semiconductor element as well as the ambient Earth magnetic field (~0.05 mT), ensuring the readout reflects only the solenoid field.',
  },
];
