import type { ExperimentLearningGuide } from '../guideShared';

const fourProbeGermaniumGuide: ExperimentLearningGuide = {
  instruments: [
    {
      id: 'gefp-oven',
      partKey: 'ovenChamber',
      banglaName: 'Four-Probe Head & Cylindrical Electric Oven',
      englishName: 'Four-Probe Head & Cylindrical Electric Oven',
      whatItDoes:
        'Houses a Germanium single-crystal wafer (thickness W) on an insulating mica base beneath four collinear, equally spaced spring-loaded probes (spacing s) inside a temperature-controlled heating chamber (25–150 °C).',
      howToUse:
        'Verify the stamped probe spacing s (e.g., 0.20 cm) and wafer thickness W (e.g., 0.05 cm), raise the oven temperature in regular steps, and wait for the thermometer / RTD readout to stabilize before taking each reading.',
      commonMistakes:
        'Tightening the spring probes aggressively onto the brittle Germanium crystal, or reading voltage while oven temperature is still drifting rapidly.',
      beforeStarting:
        'Confirm the oven heater and four-probe power unit start OFF and the Germanium slice sits cleanly on its non-conducting mica sheet.',
    },
    {
      id: 'gefp-current',
      partKey: 'currentSupply',
      banglaName: 'Constant-Current DC Supply (Outer Probes 1 & 4)',
      englishName: 'Constant-Current DC Supply (Outer Probes 1 & 4)',
      whatItDoes:
        'Passes a steady, low-mA DC current I (typically 1–5 mA) through the outer pair of probes across the Germanium crystal.',
      howToUse:
        'Set a small constant current (e.g., 2.0 mA) after switching ON and verify that I stays fixed as the crystal resistance drops with rising temperature.',
      commonMistakes:
        'Setting a large current that causes Joule self-heating of the wafer above the thermometer reading or minority-carrier injection.',
      beforeStarting:
        'Confirm the constant-current unit starts OFF and leads are wired strictly to outer probes 1 and 4.',
    },
    {
      id: 'gefp-voltmeter',
      partKey: 'millivoltmeter',
      banglaName: 'High-Impedance Digital Millivoltmeter (Inner Probes 2 & 3)',
      englishName: 'High-Impedance Digital Millivoltmeter (Inner Probes 2 & 3)',
      whatItDoes:
        'Measures the floating potential difference V (in mV) across inner probes 2 and 3 without drawing current, eliminating probe-contact resistance errors.',
      howToUse:
        'Wait until the temperature stabilizes, then read V in mV (notice V drops dramatically from hundreds of mV at 25 °C down to ~10 mV near 145 °C).',
      commonMistakes:
        'Confusing millivolts with volts or neglecting to divide ρ_0 = 2πs(V/I) by the Valdes thickness correction G_7(W/s).',
      beforeStarting:
        'Verify the millivoltmeter reads zero before turning the constant-current supply ON.',
    },
  ],
  steps: [
    {
      stepNumber: 1,
      title: 'Inspect wafer geometry and verify Power OFF',
      instruction:
        'Record the fixed probe spacing s (cm) and Germanium wafer thickness W (cm), ensure the crystal rests on its insulating mica base, and confirm the four-probe unit and oven start Power OFF.',
      highlightPartKey: 'ovenChamber',
    },
    {
      stepNumber: 2,
      title: 'Connect outer current probes and inner voltage probes',
      instruction:
        'Lower the four collinear spring-loaded probes gently onto the wafer centre, place the probe assembly and thermometer inside the oven, wire the constant-current supply to outer probes 1 & 4, and wire the millivoltmeter to inner probes 2 & 3.',
      highlightPartKey: 'currentSupply',
    },
    {
      stepNumber: 3,
      title: 'Switch Power ON and take the room-temperature reading',
      instruction:
        'Switch ON the four-probe unit, set a small constant outer-probe current I (e.g., 2.0 mA), and record the room-temperature (~25 °C) temperature T and inner-probe voltage V.',
      highlightPartKey: 'millivoltmeter',
    },
    {
      stepNumber: 4,
      title: 'Heat in steady steps and record at least 5 temperatures',
      instruction:
        'Raise the oven temperature in regular steps from 25 °C up to 145 °C (taking at least 5–7 distinct temperatures such as every 20 °C), pausing at each step for thermal equilibrium before recording V.',
      highlightPartKey: 'ovenChamber',
    },
    {
      stepNumber: 5,
      title: 'Apply Valdes correction G_7(W/s) to compute ρ, σ, and ln(σ)',
      instruction:
        'For each reading, compute ρ_0 = 2πs(V/I), divide by G_7(W/s) to obtain corrected resistivity ρ (Ω·cm), invert for conductivity σ = 1/ρ (S/cm), and tabulate 1000/T (K⁻¹) and ln(σ).',
      highlightPartKey: 'millivoltmeter',
    },
    {
      stepNumber: 6,
      title: 'Plot ln(σ) vs 1000/T, calculate E_g, and switch OFF',
      instruction:
        'Plot ln(σ) versus 1000/T, find the best-fit straight-line slope m (in K), evaluate the Germanium band gap E_g = −2000 k_B m in eV, compare with the accepted 0.66 eV, and switch the oven and power supply OFF.',
      highlightPartKey: 'ovenChamber',
    },
  ],
};

export default fourProbeGermaniumGuide;
