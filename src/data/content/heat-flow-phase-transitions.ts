import type { LabReportContent, VivaItem } from '../sharedTexts';

export const HEAT_FLOW_TEXTS = {
  title: 'Heat Flow and Phase Transitions',
  subtitle: 'Composite-Bar Fourier Conduction & Thermal Analysis Heating Curve',
  objective:
    'Study steady-state heat conduction through a composite metal bar in series (copper and aluminium) to determine the unknown thermal conductivity k via Fourier law, and record a heating curve through melting to determine the phase transition temperature Tm.',
  footerFormula:
    'H = k A |dT/dx|   |   k₁ A₁ |dT/dx|₁ = k₂ A₂ |dT/dx|₂   |   Plateau T = Tm (Latent Heat)',
} as const;

export const HEAT_FLOW_PRECAUTIONS: string[] = [
  'Burn Safety: The electric heater block, heated end of the composite bar, and molten wax or alloy crucible exceed 70–120 °C. Never touch heated metal surfaces or glass tubes with bare hands—use thermal gloves and crucible tongs.',
  'Ensure cooling water flows steadily through the water jacket at the cold end of the composite bar before energizing the heater so the bar reaches a stable steady state without overheating.',
  'Wait until every thermocouple reading along the composite bar stops drifting (steady state) before recording Part A temperatures.',
  'Apply thermal contact paste at the interface between the two metal rods and pack radial mineral-wool insulation around the composite bar to minimize radial heat loss.',
  'Stir the melting sample gently during Part B thermal analysis (without hitting the thermometer bulb against the tube wall) to maintain uniform temperature across the solid–liquid mixture.',
  'Record Part B temperatures strictly every 30 seconds from well below melting through the entire isothermal plateau and well into the liquid phase, then switch OFF both heaters before disassembling.',
];

export const HEAT_FLOW_REPORT: LabReportContent = {
  objective:
    'To determine the unknown thermal conductivity k of a metal rod in a composite series bar using Fourier law of heat conduction, and to determine the melting transition temperature Tm of a sample from its temperature-versus-time heating curve.',
  theory: [
    'According to Fourier law of heat conduction, the steady-state rate of heat flow (heat current H in watts) through a uniform rod of thermal conductivity k and cross-sectional area A is H = k A |dT/dx|, where |dT/dx| is the magnitude of the temperature gradient along the bar.',
    'When two cylindrical metal rods of equal cross-sectional area (A₁ = A₂ = A) are joined end-to-end in series and well-insulated radially, the same steady-state heat current H passes through both rods: k₁ A |dT/dx|₁ = k₂ A |dT/dx|₂. Measuring the two straight-line temperature gradients yields the unknown conductivity directly: k₂ = k₁ (|dT/dx|₁ / |dT/dx|₂). A poorer conductor exhibits a steeper temperature drop per unit length.',
    'When a pure crystalline solid or eutectic alloy is heated steadily at constant power, its temperature initially rises linearly as sensible heat increases kinetic energy. At the melting transition temperature Tm, the heating curve flattens into an isothermal plateau because all supplied thermal energy is absorbed as latent heat of fusion to break intermolecular or metallic bonds without raising temperature. Once melting completes, the liquid temperature rises again.',
  ],
  formula:
    'H = k A |dT/dx|   |   k₂ = k₁ × (|dT/dx|₁ / |dT/dx|₂)   |   Melting Plateau T = Tm',
  apparatus: [
    'Insulated composite cylindrical bar (Copper & Aluminium rods in series, diameter 2.50 cm, length 10.0 cm each)',
    'Cartridge electric heater with digital wattmeter (45–65 W) at hot end and constant-head cooling water jacket at cold end',
    'Six calibrated K-type thermocouples mounted along Rod 1 (2, 5, 8 cm) and Rod 2 (12, 15, 18 cm)',
    'Thermal analysis sample tube (paraffin wax or low-melting eutectic alloy) in controlled heater block with digital thermometer and stopwatch',
  ],
  procedure: [
    'Inspect burn-safety precautions, verify both heater switches start OFF, and establish steady cooling-water flow through the cold-end jacket.',
    'Power ON the apparatus and wait for the composite bar to reach thermal steady state at the chosen wattmeter setting.',
    'Part A: Record the steady-state temperature at all 6 thermocouple positions along Rod 1 (known k₁) and Rod 2 (unknown k₂).',
    'Part B: Heat the thermal analysis sample tube steadily and record temperature every 30 seconds for at least 12 points covering solid warming, the flat melting plateau, and liquid warming.',
    'Plot Temperature vs Position along the composite bar, obtain the two linear gradients |dT/dx|₁ and |dT/dx|₂, and calculate unknown k₂ = k₁ (|dT/dx|₁ / |dT/dx|₂) and percentage error.',
    'Plot Temperature vs Time for the heating curve, locate the flat melting plateau to read the phase transition temperature Tm, and compute the percentage error.',
  ],
  discussion: [
    'The temperature-versus-position graph shows a clear change in slope right at the 10 cm junction between copper and aluminium: aluminium (lower k ≈ 237 W/m·K) develops a steeper temperature gradient than copper (higher k ≈ 401 W/m·K) for the same steady-state heat current H.',
    'In the thermal analysis heating curve, the clear horizontal plateau demonstrates latent heat absorption at constant temperature Tm during the solid-to-liquid first-order phase transition.',
    'Small discrepancies between electrical heater power and conducted heat current H arise from minor radial heat losses through the thermal insulation.',
  ],
  precautions: HEAT_FLOW_PRECAUTIONS,
};

export const HEAT_FLOW_VIVA: VivaItem[] = [
  {
    id: 1,
    question: 'Why must the composite bar reach thermal steady state before recording thermocouple temperatures?',
    answer:
      'Before steady state, part of the heat entering Rod 1 goes into warming up the metal itself (storing internal energy), so the heat current H varies with position. Only in steady state (∂T/∂t = 0) does the exact same heat current H flow through both rods, validating k₁ A₁ |dT/dx|₁ = k₂ A₂ |dT/dx|₂.',
  },
  {
    id: 2,
    question: 'In the composite bar graph of temperature vs position, why does aluminium have a steeper slope than copper?',
    answer:
      'Since H = k A |dT/dx| is the same in both rods and they have the same cross-sectional area A, the temperature gradient |dT/dx| is inversely proportional to thermal conductivity k. Aluminium has a lower thermal conductivity (≈ 237 W/m·K) than copper (≈ 401 W/m·K), so it requires a steeper temperature gradient to carry the same heat flow.',
  },
  {
    id: 3,
    question: 'Why does the temperature stay constant during the melting plateau even though the heater continuously supplies energy?',
    answer:
      'At the melting transition temperature Tm, supplied thermal energy goes into latent heat of fusion—breaking crystal lattice bonds and increasing potential energy to convert solid into liquid—rather than increasing average molecular kinetic energy, so the temperature remains constant until all solid has melted.',
  },
  {
    id: 4,
    question: 'What is the role of the radial insulation jacket around the composite metal bar?',
    answer:
      'Radial insulation minimizes heat loss by convection and radiation from the sides of the bar so heat flows strictly in one dimension along the axis (from x = 0 to x = 20 cm). Significant radial loss would bend the T vs x lines and make the heat current in Rod 2 smaller than in Rod 1.',
  },
  {
    id: 5,
    question: 'How does thermal contact resistance at the junction between the two metal rods affect the temperature profile?',
    answer:
      'Microscopic air gaps at an ungreased metal–metal interface create an extra thermal resistance, producing a sharp vertical step drop in temperature right at x = 10 cm. Applying thermal contact paste minimizes this jump, and measuring separate slopes inside Rod 1 and Rod 2 avoids errors from the interface drop.',
  },
  {
    id: 6,
    question: 'Why is the steady-state heat current H slightly lower than the electrical heater power read on the wattmeter?',
    answer:
      'Even with mineral wool insulation, a small fraction (typically 5–10%) of electrical heater power escapes from the heater housing and bar sides into the surrounding air. Because both rods still share the conducted heat flow H, taking the ratio of slopes k₂ = k₁ (|dT/dx|₁ / |dT/dx|₂) cancels much of this systematic heater loss.',
  },
  {
    id: 7,
    question: 'How would an impure sample affect the shape of the melting plateau on a heating curve?',
    answer:
      'A pure substance or sharp eutectic alloy melts at a single well-defined temperature, giving a flat horizontal plateau. Impurities depress the melting point and cause melting to occur over a broader temperature range, turning the flat plateau into a gently sloping, rounded shoulder.',
  },
  {
    id: 8,
    question: 'What burn-safety precautions are essential when performing heat conduction and phase transition experiments?',
    answer:
      'Both the composite-bar cartridge heater and the melting-sample heating block reach temperatures well above 70–120 °C. Always keep hands away from hot metal and molten wax/alloy, wear heat-resistant gloves or use tongs when handling hot components, keep cooling water flowing during bar operation, and switch heaters OFF before cleanup.',
  },
];
