import type { ExperimentLearningGuide } from '../guideShared';

const FOUR_PROBE_LEARNING_GUIDE: ExperimentLearningGuide = {
  instruments: [
    {
      id: 'fp-probe-head',
      partKey: 'probeHead',
      banglaName: 'Four Collinear Spring-Loaded Probes',
      englishName: 'Four Collinear Spring-Loaded Probes',
      whatItDoes:
        'Four sharp, equally spaced metal needles (spacing s = 0.20 cm typical) arranged in a straight line: outer probes 1 & 4 inject current while inner probes 2 & 3 sense floating voltage.',
      howToUse:
        'Lower the probe assembly vertically and gently until all four spring-loaded tips touch the center of the wafer with uniform light pressure.',
      commonMistakes:
        'Dropping the probe head sharply onto a brittle silicon or germanium wafer, or placing probes too close to the wafer edge where lateral boundary errors appear.',
      beforeStarting:
        'Check that all four needle tips are clean, straight, collinear, and verify the exact spacing s with a travelling microscope.',
    },
    {
      id: 'fp-wafer',
      partKey: 'waferSample',
      banglaName: 'Semiconductor Wafer & Insulating Base',
      englishName: 'Semiconductor Wafer & Insulating Base',
      whatItDoes:
        'The semiconductor specimen (thickness W) whose bulk resistivity ρ and conductivity σ are measured, supported on a non-conducting mica or ceramic plate.',
      howToUse:
        'Measure wafer thickness W at three positions with a micrometer screw gauge, then place the wafer flat and centered on the insulating base.',
      commonMistakes:
        'Using a conducting metal stage beneath the wafer (which violates the insulating-base G₇ correction) or forgetting to convert W from mm to cm when finding W/s.',
      beforeStarting:
        'Ensure the wafer surface is dry and free of grease or dust so the four probes make reliable electrical contact.',
    },
    {
      id: 'fp-current-source',
      partKey: 'currentSource',
      banglaName: 'Constant Current Source (Outer Probes 1 & 4)',
      englishName: 'Constant Current Source (Outer Probes 1 & 4)',
      whatItDoes:
        'Drives a regulated, steady DC current I (in mA) through outer probes 1 and 4 independent of probe-to-wafer contact resistance.',
      howToUse:
        'Start with the power switch OFF, turn it ON after seating the probes, and adjust current I smoothly across distinct low-mA steps.',
      commonMistakes:
        'Turning current too high (causing Joule self-heating of the wafer) or wiring the current source to the inner probes by mistake.',
      beforeStarting:
        'Confirm the power switch is OFF and the current dial is set to a low starting current (e.g., 2–5 mA).',
    },
    {
      id: 'fp-voltmeter',
      partKey: 'voltmeter',
      banglaName: 'High-Impedance Millivoltmeter (Inner Probes 2 & 3)',
      englishName: 'High-Impedance Millivoltmeter (Inner Probes 2 & 3)',
      whatItDoes:
        'Measures the floating potential difference V (in mV) between inner probes 2 and 3 while drawing virtually zero current, eliminating contact-resistance error.',
      howToUse:
        'Read the steady millivolt display after each current step I stabilizes; verify zero voltage when current is OFF.',
      commonMistakes:
        'Recording fluctuating digits before current settles, or confusing millivolts (mV) with volts (V) during unit conversion.',
      beforeStarting:
        'Check zero offset on the millivoltmeter before switching the constant current supply ON.',
    },
    {
      id: 'fp-micrometer',
      partKey: 'thicknessCorrection',
      banglaName: 'Micrometer & Thickness Correction Factor F(W/s)',
      englishName: 'Micrometer & Thickness Correction Factor F(W/s)',
      whatItDoes:
        'Wafer thickness W and probe spacing s determine the ratio W/s and the Valdes correction factor F(W/s) = 1/G₇(W/s) needed for finite-thickness wafers.',
      howToUse:
        'Measure W gently with a ratchet-stop micrometer, compute W/s (both in cm), and look up or compute F(W/s) = 1/G₇(W/s).',
      commonMistakes:
        'Using the semi-infinite bulk formula ρ = 2πs(V/I) without multiplying by F(W/s) on thin wafers (which overestimates ρ by over 5× when W/s = 0.25).',
      beforeStarting:
        'Check the micrometer zero error before measuring the wafer thickness W.',
    },
  ],
  steps: [
    {
      stepNumber: 1,
      title: 'Measure wafer thickness W and probe spacing s',
      instruction:
        'Use a micrometer screw gauge (with ratchet stop) at three locations to obtain mean wafer thickness W (mm), and verify the equal spacing s (cm) between adjacent collinear probes.',
      simulationNote: 'Select your wafer sample and verify or enter W (mm) and s (cm) in the setup controls.',
      highlightPartKey: 'thicknessCorrection',
    },
    {
      stepNumber: 2,
      title: 'Mount the wafer on the insulating base and seat the four probes',
      instruction:
        'Place the clean semiconductor wafer flat on the non-conducting base plate, centered beneath the probe head. Gently lower the four spring-loaded probes onto the wafer surface.',
      highlightPartKey: 'probeHead',
    },
    {
      stepNumber: 3,
      title: 'Verify outer-current and inner-voltage wiring with Power OFF',
      instruction:
        'Confirm the constant current supply is switched OFF and connected to outer probes 1 and 4, while the high-impedance digital millivoltmeter is connected across inner probes 2 and 3.',
      highlightPartKey: 'currentSource',
    },
    {
      stepNumber: 4,
      title: 'Switch the constant current supply ON and set initial current I',
      instruction:
        'Turn the constant current supply ON and set a low steady current such as I = 2.0 mA. Confirm the millivoltmeter gives a steady positive reading V.',
      simulationNote: 'Click Power ON, set current I with the slider or input, and read V on the millivoltmeter.',
      highlightPartKey: 'voltmeter',
    },
    {
      stepNumber: 5,
      title: 'Record at least 3–5 distinct (I, V) pairs',
      instruction:
        'Increase current I in distinct steps (for example 2, 5, 8, 12, 16 mA), keeping I moderate to avoid Joule heating, and tabulate each steady inner-probe voltage V (mV).',
      simulationNote: 'Use Record Reading after setting each distinct current I.',
      highlightPartKey: 'voltmeter',
    },
    {
      stepNumber: 6,
      title: 'Plot V (mV) versus I (mA) and find straight-line slope',
      instruction:
        'Plot outer-probe current I on the horizontal axis and inner-probe voltage V on the vertical axis. Fit the best straight line and determine slope m = ΔV / ΔI (in Ω, since mV/mA = V/A).',
      simulationNote: 'Inspect the live V vs I linear graph and slope below the observation table.',
      highlightPartKey: 'waferSample',
    },
    {
      stepNumber: 7,
      title: 'Apply thickness correction F(W/s) and compute ρ and σ',
      instruction:
        'Evaluate the Valdes thickness correction factor F(W/s) = 1/G₇(W/s) for your measured W/s ratio. Calculate resistivity ρ = 2πs · (slope) · F(W/s) in Ω·cm and conductivity σ = 1/ρ in S/cm.',
      simulationNote: 'Check the Step-by-Step Calculation and Result cards below.',
      highlightPartKey: 'thicknessCorrection',
    },
    {
      stepNumber: 8,
      title: 'Switch Power OFF and check percentage error',
      instruction:
        'Switch the constant current supply OFF, lift the four-probe head safely off the wafer, and compare your measured resistivity ρ against the standard wafer value to compute percentage error.',
      highlightPartKey: 'currentSource',
    },
  ],
};

export default FOUR_PROBE_LEARNING_GUIDE;
