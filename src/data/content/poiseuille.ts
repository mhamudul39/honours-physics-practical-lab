import type { LabReportContent, VivaItem } from '../sharedTexts';

export const POISEUILLE_TEXTS = {
  title: "Viscosity of Water by Capillary Tube (Poiseuille's Method)",
  subtitle: 'Constant-Head Apparatus, Capillary Tube, Stopwatch & Measuring Cylinder',
  objective:
    'Determine the coefficient of viscosity (η) of water at a chosen temperature by measuring the steady laminar volume flow rate (V/t) through a uniform horizontal capillary tube under different constant pressure heads (h).',
  apparatusHeading: 'Apparatus Setup (Constant-Head Tank, Horizontal Capillary Tube & Measuring Cylinder)',
  addReadingButton: 'Add Reading',
  tableHeading: "Observation Table (Poiseuille's Capillary Flow Readings)",
  vivaHeading: "Viva Questions & Answers (Poiseuille's Viscosity Method)",
  printReportButton: 'Download PDF Report',
};

export const POISEUILLE_VIVA: VivaItem[] = [
  {
    id: 1,
    question: "State Poiseuille's formula for the steady flow of a liquid through a narrow capillary tube.",
    answer:
      'For steady, streamlined (laminar) flow of an incompressible liquid through a horizontal cylindrical tube of uniform inner radius r and length ℓ under pressure difference P = ρgh, the volume V collected in time t is V/t = (π·r⁴·ρ·g·h) / (8·η·ℓ). Solving for viscosity gives η = (π·r⁴·ρ·g·h·t) / (8·V·ℓ).',
  },
  {
    id: 2,
    question: 'What is the laminar flow condition, and why must it hold in this experiment?',
    answer:
      "Poiseuille's law applies only when water moves in smooth parallel layers without eddies (laminar flow), which requires the Reynolds number Re = 2·ρ·Q / (π·r·η) to stay well below 2000. If the pressure head h is too large or the tube is too wide, flow becomes turbulent and the pressure drop is no longer proportional to flow rate.",
  },
  {
    id: 3,
    question: 'Why must the inner radius r of the capillary tube be measured with extreme care?',
    answer:
      'The inner radius appears to the fourth power (r⁴) in Poiseuille’s formula. A tiny 1% error in measuring r causes a 4% error in the calculated viscosity η, so r is usually measured accurately with a travelling microscope or mercury-thread weighing.',
  },
  {
    id: 4,
    question: 'What is the role of the constant-head water tank?',
    answer:
      'The constant-head apparatus has a continuous water inlet and an overflow side tube that keeps the free water surface at a fixed height h above the capillary axis. This ensures the driving pressure P = ρgh stays strictly constant while water is collected in the measuring cylinder.',
  },
  {
    id: 5,
    question: 'How does the viscosity of water change with temperature?',
    answer:
      'The viscosity of water decreases noticeably as temperature rises because higher thermal energy weakens intermolecular cohesion between water molecules. For example, pure water has η ≈ 0.00100 Pa·s at 20°C, dropping to about 0.00080 Pa·s at 30°C and 0.00065 Pa·s at 40°C.',
  },
  {
    id: 6,
    question: 'Why must the capillary tube be clamped strictly horizontal?',
    answer:
      'If the capillary tube slopes downward or upward, gravity adds or opposes the pressure gradient along the bore, changing the effective pressure head h. Keeping the tube strictly horizontal ensures the driving pressure difference equals exactly ρgh.',
  },
  {
    id: 7,
    question: 'Why is it better to find η from the slope of a V/t versus h graph than from a single reading?',
    answer:
      'Plotting flow rate Q = V/t against pressure head h gives a straight line through the origin with slope m = d(V/t)/dh = πr⁴ρg / (8ηℓ). Using the best-fit slope averages random timing and cylinder errors across multiple heads and immediately shows whether any high-head point departs from laminar flow.',
  },
  {
    id: 8,
    question: 'Why should air bubbles be removed from the capillary tube before taking readings?',
    answer:
      'An air bubble trapped inside the fine bore partially blocks the water stream and adds extra surface-tension back pressure, reducing the flow rate V/t and producing an artificially high viscosity value.',
  },
];

export const POISEUILLE_REPORT: LabReportContent = {
  objective:
    "To determine the coefficient of viscosity (η) of water at a chosen temperature by measuring the steady laminar volume flow rate (V/t) through a uniform horizontal capillary tube under different constant pressure heads (h) using Poiseuille's method.",
  theory: [
    'When an incompressible viscous liquid flows steadily in smooth parallel layers (laminar flow, Reynolds number Re < 2000) through a narrow, uniform horizontal capillary tube of inner radius r and length ℓ under a constant hydrostatic pressure difference P = ρgh, the volumetric flow rate Q = V/t is governed by Poiseuille’s equation: Q = V/t = (π·r⁴·ρ·g·h) / (8·η·ℓ).',
    'Rearranging gives η = (π·r⁴·ρ·g·h·t) / (8·V·ℓ). Since Q = [π·r⁴·ρ·g / (8·η·ℓ)] · h, plotting flow rate V/t against pressure head h produces a straight line through the origin whose slope m = d(V/t)/dh yields η = (π·r⁴·ρ·g) / (8·ℓ·m). Standard viscosity of pure water at 20°C is η₀ ≈ 0.001002 Pa·s (1.002 mPa·s).',
  ],
  formula: 'η = (π · r⁴ · ρ · g · h · t) / (8 · V · ℓ)  |  Q = V/t = [πr⁴ρg / (8ηℓ)] · h',
  apparatus: [
    'Constant-head water tank with inlet supply and side overflow spout',
    'Uniform-bore glass capillary tube of known inner radius r (0.40–0.85 mm) and length ℓ (15–35 cm)',
    'Graduated measuring cylinder (50 mL or 100 mL) to collect and measure water volume V',
    'Laboratory stopwatch (least count 0.1 s) to time the collection interval t',
    'Laboratory thermometer (0°C–50°C) to record steady water temperature',
    'Vertical metre scale, clamp stand, spirit level, and rubber connecting tubing',
  ],
  procedure: [
    'Clean the capillary tube thoroughly with distilled water so no grease or air bubbles obstruct the bore, and verify its inner radius r and length ℓ.',
    'Connect the capillary tube horizontally to the lower outlet of the constant-head tank and check with a spirit level that the tube is strictly horizontal.',
    'Open the water supply gently until a steady trickle leaves the tank overflow spout, keeping the free water surface level constant.',
    'Measure the water temperature with the thermometer and note the corresponding water density ρ.',
    'Adjust the tank height to set a moderate pressure head h (measured vertically from the capillary axis to the tank overflow level) so water drips/flows smoothly in the laminar regime (Re < 2000).',
    'Place a dry graduated measuring cylinder under the capillary outlet while simultaneously starting the stopwatch. Collect water for at least 15–30 s, then remove the cylinder as you stop the stopwatch and record time t and collected volume V.',
    'Repeat the collection for at least three to four different constant pressure heads h (keeping r, ℓ, and temperature fixed), ensuring flow stays steady and laminar at every head.',
    'Plot V/t (mL/s) against pressure head h (cm), find the best-fit straight-line slope m = d(V/t)/dh, convert to SI units (m²/s), and calculate η = (π·r⁴·ρ·g) / (8·ℓ·m) and percentage error.',
  ],
  discussion: [
    'The straight-line plot of flow rate V/t versus pressure head h confirms Poiseuille’s law that volumetric flow rate is directly proportional to driving pressure head within the steady laminar regime.',
    'Because water viscosity varies strongly with temperature (dropping from ≈ 0.00100 Pa·s at 20°C to ≈ 0.00065 Pa·s at 40°C), keeping the supply water at a steady temperature throughout all trials is essential.',
    'Since the inner radius appears as r⁴, even small uncertainties in tube radius or bore uniformity dominate the error budget, while minor cylinder meniscus reading noise (±0.15 mL) accounts for small trial-to-trial scatter.',
    'Keeping the pressure head moderate ensures the Reynolds number remains safely below 2000 so kinetic-energy end effects and turbulence do not distort the measured slope.',
  ],
  precautions: [
    'LAMINAR FLOW CONDITION: Keep the pressure head h small enough that water flows smoothly in the laminar regime (Reynolds number Re < 2000); turbulent flow invalidates Poiseuille’s equation.',
    'Keep the capillary tube strictly horizontal using a spirit level so gravity does not alter the effective pressure head along the tube.',
    'Maintain a gentle, continuous trickle from the constant-head overflow spout throughout each trial so head height h never drops.',
    'Flush all air bubbles out of the capillary bore and connecting tube before starting the stopwatch.',
    'Collect water for a sufficient interval (at least 15–30 seconds) and read the lower water meniscus in the measuring cylinder at eye level to avoid parallax error.',
    'Keep the water temperature constant during a complete set of trials and record the temperature clearly because viscosity changes rapidly with temperature.',
  ],
};

// =========================================================================
// Thermal Conductivity of Copper by Searle's Method (English Only)
// =========================================================================
