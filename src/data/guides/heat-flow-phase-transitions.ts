import type { ExperimentLearningGuide } from '../guideShared';

const heatFlowPhaseTransitionsGuide: ExperimentLearningGuide = {
  instruments: [
    {
      id: 'heater-wattmeter',
      partKey: 'heaterUnit',
      banglaName: 'Electric Heater & Wattmeter',
      englishName: 'Cartridge Heater Block & Digital Wattmeter (45–65 W)',
      whatItDoes:
        'Supplies a steady, metered thermal power P to the hot end (x = 0 cm) of the insulated composite metal bar so heat conducts axially toward the cooling jacket.',
      howToUse:
        'Check cooling water flow first, then switch the heater ON at the desired wattage (45, 55, or 65 W) and allow the bar to stabilize at steady state.',
      commonMistakes:
        'Turning ON the heater without cooling water flow or touching the hot heater housing with bare hands (burn hazard!).',
      beforeStarting:
        'Confirm heater power starts OFF and wear thermal gloves when adjusting anything near the heated block.',
    },
    {
      id: 'composite-bar',
      partKey: 'compositeBar',
      banglaName: 'Composite Metal Bar & Thermocouples',
      englishName: 'Copper–Aluminium Series Bar with 6 Thermocouples & Cooling Jacket',
      whatItDoes:
        'Joins a known-conductivity rod (Rod 1, 0–10 cm) in series with an unknown-conductivity rod (Rod 2, 10–20 cm) of identical cross-section A, with 6 thermocouples measuring steady-state T(x) and a water jacket fixing the cold end at ≈ 22 °C.',
      howToUse:
        'Wait for steady state, then read and record the temperature at all 6 thermocouple positions (2, 5, 8 cm on Rod 1 and 12, 15, 18 cm on Rod 2).',
      commonMistakes:
        'Recording temperatures before steady state or mixing up which thermocouples lie on Rod 1 vs Rod 2.',
      beforeStarting:
        'Verify the thermal insulation sleeve covers the bar and the cooling water exit tube flows freely into the drain.',
    },
    {
      id: 'phase-calorimeter',
      partKey: 'phaseCell',
      banglaName: 'Phase Transition Sample Holder',
      englishName: 'Thermal Analysis Heating Tube, Thermometer & Stopwatch',
      whatItDoes:
        'Heats a solid sample (paraffin wax or low-melting eutectic alloy) at steady input power while a thermometer tracks sample temperature every 30 s through melting.',
      howToUse:
        'Start the stopwatch at t = 0 s and log the sample temperature every 30 seconds across solid heating, the flat melting plateau (latent heat absorption), and liquid warming.',
      commonMistakes:
        'Stopping data collection before melting finishes, or touching the hot glass sample tube without tongs (burn hazard!).',
      beforeStarting:
        'Confirm the thermometer bulb is centered inside the solid sample without touching the hot glass wall.',
    },
  ],
  steps: [
    {
      stepNumber: 1,
      title: 'Verify Burn Safety & Power ON the Thermal Apparatus',
      instruction:
        'Confirm both heaters start OFF and cooling water circulates steadily through the cold-end water jacket. Observe burn safety at all times: the heater block, bar hot end, and molten sample exceed 70–120 °C—never touch hot surfaces with bare hands.',
      simulationNote:
        'Click the Apparatus Power button to energize the heaters and cooling water jacket.',
      highlightPartKey: 'heaterUnit',
    },
    {
      stepNumber: 2,
      title: 'Part A — Record All 6 Steady-State Thermocouple Temperatures',
      instruction:
        'Select your composite bar pair (Copper + Aluminium or Aluminium + Copper) and wattmeter power. Once steady state is reached, record temperature T (°C) at all 6 positions along the bar: 2, 5, 8 cm on Rod 1 (known k₁) and 12, 15, 18 cm on Rod 2 (unknown k₂).',
      simulationNote:
        'Select each of the 6 thermocouple positions in Part A and click "Record Bar Temp" to log all 6 steady-state readings.',
      highlightPartKey: 'compositeBar',
    },
    {
      stepNumber: 3,
      title: 'Part A — Apply Fourier Law Across the Composite Series Bar',
      instruction:
        'Plot T vs position x. In steady state the same heat current H = k A |dT/dx| flows through both rods, so k₁ A |dT/dx|₁ = k₂ A |dT/dx|₂, giving the unknown thermal conductivity k₂ = k₁ (|dT/dx|₁ / |dT/dx|₂).',
      simulationNote:
        'Watch the two straight-line temperature slopes appear on the Composite Bar graph as you record Rod 1 and Rod 2.',
      highlightPartKey: 'compositeBar',
    },
    {
      stepNumber: 4,
      title: 'Part B — Record the Phase Transition Heating Curve Every 30 Seconds',
      instruction:
        'Heat the paraffin wax or low-melting alloy sample steadily and record its temperature every 30 seconds for at least 12 points covering before melting (solid), during the isothermal melting plateau, and after melting (liquid).',
      simulationNote:
        'Step through timestamps every 30 s (0 s up to 450–480 s) in Part B and record at least 12 points spanning before, during, and after the plateau.',
      highlightPartKey: 'phaseCell',
    },
    {
      stepNumber: 5,
      title: 'Read the Melting Plateau Tm & Compare Both Results',
      instruction:
        'During melting, absorbed latent heat of fusion holds the temperature flat at Tm. Read Tm from the plateau on the heating curve, compare both k₂ (unknown metal) and Tm against accepted values, compute percentage errors, and switch heaters OFF.',
      simulationNote:
        'Review the unlocked Calculation and Result sections once both Part A (6 thermocouples) and Part B (≥ 12 heating points) are complete.',
      highlightPartKey: 'phaseCell',
    },
  ],
};

export default heatFlowPhaseTransitionsGuide;
