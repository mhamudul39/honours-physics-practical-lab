import type { ExperimentLearningGuide } from '../guideShared';

const guide: ExperimentLearningGuide = {
  instruments: [
    {
      id: 'cnt-thermocouple-pair',
      partKey: 'thermocouplePair',
      banglaName: 'Copper–Iron (Cu–Fe) Thermocouple Wires',
      englishName: 'Copper–Iron (Cu–Fe) Thermocouple Wires',
      whatItDoes:
        'Dissimilar Copper and Iron wires joined at hot and cold junctions whose thermo-emf rises to a peak at neutral temperature tₙ (≈ 270°C) and then falls according to E = a·t − b·t².',
      howToUse:
        'Insulate the hot-end wires inside ceramic or glass beads for high-temperature safety and connect the clean free Copper leads to the meter or potentiometer.',
      commonMistakes:
        'Allowing bare wires to touch outside the welded junctions, which short-circuits the emf.',
      beforeStarting:
        'Check both junctions for solid contact and make sure the high-temperature insulation near the hot end is undamaged.',
    },
    {
      id: 'cnt-ice-bath',
      partKey: 'iceBath',
      banglaName: 'Cold Junction Ice Bath (0°C)',
      englishName: 'Cold Junction Ice Bath (0°C)',
      whatItDoes:
        'Locks the cold reference junction at exactly 0.0°C using melting crushed ice and water so E = a·t − b·t² and tᵢ = 2tₙ hold cleanly.',
      howToUse:
        'Pack finely crushed ice firmly around the closed glass tube holding the cold junction and top up ice whenever water accumulates.',
      commonMistakes:
        'Letting the ice melt away or leaving the cold junction in room air (~25°C), which shifts every E reading downward.',
      beforeStarting:
        'Fill the beaker or thermos with fresh crushed pure ice and confirm the cold junction sits deep inside the slush.',
    },
    {
      id: 'cnt-sand-furnace',
      partKey: 'sandFurnace',
      banglaName: 'High-Temp Sand Bath / Furnace (0–400°C)',
      englishName: 'High-Temp Sand Bath / Furnace (0–400°C)',
      whatItDoes:
        'Heats the hot junction evenly up to 400°C—well past the neutral temperature peak—so both rising and falling branches of the calibration parabola can be measured.',
      howToUse:
        'Raise the heater power slowly in clean steps (e.g., every 50°C) and wait for steady temperature before reading.',
      commonMistakes:
        'Stopping heating near 200°C before reaching the maximum, or heating too rapidly so the thermometer lags behind.',
      beforeStarting:
        'Place the furnace on a heat-resistant mat and handle hot ceramic sleeves with tongs.',
    },
    {
      id: 'cnt-high-thermometer',
      partKey: 'highRangeThermometer',
      banglaName: 'High-Range Thermometer (0–450°C)',
      englishName: 'High-Range Thermometer (0–450°C)',
      whatItDoes:
        'Measures the hot junction temperature t accurately across the full 0°C–400°C calibration range.',
      howToUse:
        'Mount its bulb right next to the hot junction bead at the same depth in the sand bath and read at eye level.',
      commonMistakes:
        'Using a low-range 110°C lab thermometer or reading the scale at an angle.',
      beforeStarting:
        'Verify the scale extends cleanly above 400°C and that the liquid column has no air breaks.',
    },
    {
      id: 'cnt-emf-meter',
      partKey: 'emfMeter',
      banglaName: 'Millivoltmeter / Centre-Zero Galvanometer',
      englishName: 'Millivoltmeter / Centre-Zero Galvanometer',
      whatItDoes:
        'Reads thermo-emf E directly in millivolts (0–2.5 mV scale) or indicates exact null balance (0.00 div) when paired with the slide-wire potentiometer.',
      howToUse:
        'Verify 0.000 mV when both junctions are at 0°C, watch E climb to a maximum and then fall as heating continues beyond tₙ.',
      commonMistakes:
        'Recording a potentiometer value before the galvanometer needle settles strictly at zero.',
      beforeStarting:
        'Check mechanical zero and confirm matching lead polarity at the meter terminals.',
    },
    {
      id: 'cnt-pot-wire',
      partKey: 'potWire',
      banglaName: 'Low-Range Potentiometer (k = 0.025 mV/cm)',
      englishName: 'Low-Range Potentiometer (k = 0.025 mV/cm)',
      whatItDoes:
        'Calibrated 100 cm resistance wire (0–2.5 mV full scale) enabling zero-current null measurements of E = k·l with zero lead-resistance drop.',
      howToUse:
        'Tap the sliding jockey gently along the calibrated wire until the galvanometer reads zero, then note balance length l (cm).',
      commonMistakes:
        'Scraping the jockey across the wire or ignoring the wire potential gradient k.',
      beforeStarting:
        'Confirm the auxiliary driver battery is steady so gradient k remains fixed at 0.025 mV/cm.',
    },
  ],
  steps: [
    {
      stepNumber: 1,
      title: 'Inspect and connect the Copper–Iron (Cu–Fe) thermocouple',
      instruction:
        'Check that the Copper and Iron wires are cleanly joined at both ends with heat-resistant insulation near the hot junction. Connect the free Copper leads to the millivoltmeter or potentiometer.',
      highlightPartKey: 'thermocouplePair',
    },
    {
      stepNumber: 2,
      title: 'Immerse the cold junction in melting crushed ice (0°C)',
      instruction:
        'Pack clean crushed ice and a little distilled water into the reference flask and place the cold junction deeply inside so its temperature remains strictly 0°C throughout the entire experiment.',
      highlightPartKey: 'iceBath',
    },
    {
      stepNumber: 3,
      title: 'Mount the hot junction and 0–450°C thermometer in the furnace',
      instruction:
        'Position the hot junction bead and the high-range thermometer bulb side by side at the centre of the sand bath or electric furnace without touching the heated walls.',
      highlightPartKey: 'highRangeThermometer',
    },
    {
      stepNumber: 4,
      title: 'Verify the zero-emf check at 0°C',
      instruction:
        'Confirm that with both junctions at 0°C there is zero temperature difference and the meter reads 0.000 mV.',
      highlightPartKey: 'emfMeter',
    },
    {
      stepNumber: 5,
      title: 'Choose direct millivoltmeter or zero-current potentiometer mode',
      instruction:
        'Measure E directly using the high-impedance millivoltmeter, or use the calibrated low-range slide-wire potentiometer (k = 0.025 mV/cm) for zero-current null measurements.',
      simulationNote: 'Select Millivoltmeter or Potentiometer mode below before taking readings.',
      highlightPartKey: 'potWire',
    },
    {
      stepNumber: 6,
      title: 'Record rising-branch readings from 50°C up toward the peak',
      instruction:
        'Heat the sand bath gradually in clean steps (such as 50°C, 100°C, 150°C, 200°C, and 250°C). At each steady temperature, read E (or balance the potentiometer to null) and notice E rising more slowly as it nears the maximum.',
      simulationNote: 'Record readings across the rising branch while keeping the cold junction in melting ice.',
      highlightPartKey: 'sandFurnace',
    },
    {
      stepNumber: 7,
      title: 'Continue heating beyond the maximum up to 400°C',
      instruction:
        'Keep heating past the peak into 300°C, 350°C, and 400°C and observe thermo-emf E clearly starting to fall. Record at least 5 total readings including points on the falling side beyond the maximum.',
      simulationNote: 'Include readings past the maximum (e.g., 300°C, 350°C, 400°C) before unlocking the result.',
      highlightPartKey: 'sandFurnace',
    },
    {
      stepNumber: 8,
      title: 'Check the cold junction ice bath throughout the run',
      instruction:
        'Periodically verify that melting crushed ice still surrounds the cold junction at 0°C so the zero reference does not drift upward during high-temperature heating.',
      highlightPartKey: 'iceBath',
    },
    {
      stepNumber: 9,
      title: 'Plot the E vs t parabola and find tₙ and tᵢ',
      instruction:
        'Plot thermo-emf E (mV) against hot junction temperature t (°C), fit the parabola E = a·t − b·t², locate the maximum to find neutral temperature tₙ = a / (2b), compute inversion temperature tᵢ = 2tₙ, and calculate percentage error.',
      simulationNote: 'Inspect your parabolic E vs t graph, maximum marker, and final result below.',
      highlightPartKey: 'thermocouplePair',
    },
  ],
};

export default guide;
