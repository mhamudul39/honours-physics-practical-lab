import type { ExperimentLearningGuide } from '../guideShared';

const ferromagneticCurieGuide: ExperimentLearningGuide = {
  instruments: [
    {
      id: 'curie-furnace',
      partKey: 'tubeFurnace',
      banglaName: 'Electric Tube Furnace & Coaxial Transformer Coils',
      englishName: 'Electric Tube Furnace & Coaxial Transformer Coils',
      whatItDoes:
        'Heats the ferromagnetic specimen rod uniformly inside a coaxial primary excitation coil and secondary pickup coil wound on a ceramic tube.',
      howToUse:
        'Place the chosen ferromagnetic rod cleanly at the centre of the coaxial coils, ramp furnace temperature gradually during heating, and then allow controlled cooling back through T_c.',
      commonMistakes:
        'Ramping furnace power too fast so the core temperature lags behind the thermocouple readout, or stopping heating before reaching the flat paramagnetic baseline.',
      beforeStarting:
        'Verify the furnace heater and AC supply start OFF and confirm the specimen material (Nickel, Mn–Zn Ferrite, or Cu–Ni Alloy).',
    },
    {
      id: 'curie-ac-source',
      partKey: 'primaryOscillator',
      banglaName: '1 kHz AC Primary Supply & Secondary AC Millivoltmeter',
      englishName: '1 kHz AC Primary Supply & Secondary AC Millivoltmeter',
      whatItDoes:
        'Drives a constant 100 mA RMS, 1.0 kHz sinusoidal current through the primary coil while the secondary millivoltmeter measures induced emf E (mV) proportional to μ_r(T).',
      howToUse:
        'Switch Power ON, confirm I_p stays constant at 100 mA, and record steady secondary emf E (mV) at each furnace temperature.',
      commonMistakes:
        'Allowing primary current to drift during heating, or reading the small baseline air-core voltage as zero.',
      beforeStarting:
        'Check that the primary oscillator is OFF and the millivoltmeter leads are securely connected to the secondary pickup coil.',
    },
    {
      id: 'curie-thermocouple',
      partKey: 'thermocoupleMeter',
      banglaName: 'K-Type Thermocouple & Digital Temperature Meter',
      englishName: 'K-Type Thermocouple & Digital Temperature Meter',
      whatItDoes:
        'Senses the temperature T (°C) directly at the ferromagnetic specimen inside the furnace across 30–460 °C.',
      howToUse:
        'Wait for the temperature readout to settle at each step, especially taking closer intervals across the steep drop near T_c.',
      commonMistakes:
        'Pulling the thermocouple away from the core or confusing heating-sweep and cooling-sweep temperatures in the data table.',
      beforeStarting:
        'Confirm the thermocouple tip touches the specimen rod cleanly and reads near room temperature before turning the furnace ON.',
    },
  ],
  steps: [
    {
      stepNumber: 1,
      title: 'Mount specimen core and confirm Power OFF',
      instruction:
        'Insert the ferromagnetic core (e.g., Pure Nickel, Mn–Zn Ferrite, or Cu–Ni Alloy) inside the coaxial primary–secondary coil inside the tube furnace, check thermocouple contact, and confirm Power starts OFF.',
      highlightPartKey: 'tubeFurnace',
    },
    {
      stepNumber: 2,
      title: 'Switch Power ON and verify constant primary excitation',
      instruction:
        'Switch the AC supply and furnace controller ON, verify constant primary excitation (I_p = 100 mA at 1.0 kHz), and note the high initial secondary induced emf E at low temperature.',
      highlightPartKey: 'primaryOscillator',
    },
    {
      stepNumber: 3,
      title: 'Record heating points below and across the sharp drop',
      instruction:
        'In Heating mode, raise temperature in regular steps—taking at least 8 points overall and using closer spacing near the rapid fall in E—recording T (°C) and E (mV) after stabilization.',
      highlightPartKey: 'thermocoupleMeter',
    },
    {
      stepNumber: 4,
      title: 'Continue heating onto the paramagnetic baseline above T_c',
      instruction:
        'Continue heating 40–60 °C past the sharp collapse until E settles onto a small, nearly constant air-core/paramagnetic baseline.',
      highlightPartKey: 'tubeFurnace',
    },
    {
      stepNumber: 5,
      title: 'Record cooling points to verify transition reversibility',
      instruction:
        'Switch to Cooling mode and record several (T, E) readings as the core cools back through T_c, observing that the large ferromagnetic induced emf recovers with minor thermal lag.',
      highlightPartKey: 'thermocoupleMeter',
    },
    {
      stepNumber: 6,
      title: 'Locate T_c from E vs T graph and compute percentage error',
      instruction:
        'Plot induced emf E (mV) against T (°C) for heating and cooling, determine T_c from the steepest falling slope (inflection point), compare against the accepted material T_c, and switch Power OFF.',
      highlightPartKey: 'primaryOscillator',
    },
  ],
};

export default ferromagneticCurieGuide;
