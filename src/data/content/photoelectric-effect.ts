import { LabReportContent, VivaItem } from '../sharedTexts';

export const PE_TEXTS = {
  objective:
    "To study the photoelectric effect using a vacuum photocell and monochromatic optical filters, measure the stopping potential V₀ as a function of incident light frequency f, and determine Planck's constant h and the work function φ of the cathode material.",
  formulaBanner:
    'eV₀ = hf − φ  |  V₀ = (h/e) f − (φ/e)  |  h = e × slope  |  φ = −e × intercept',
};

export const PE_PRECAUTIONS: string[] = [
  'Keep the mercury lamp and retarding DC supply OFF while aligning the photocell, optical bench, and filter holder.',
  'Shield the vacuum photocell housing from stray room light so only monochromatic light passing through the selected filter strikes the cathode.',
  'Always dial the retarding voltage up slowly in fine 0.01 V steps to locate the exact threshold where the microammeter just drops to 0.00 µA; avoid recording an over-retarded voltage.',
  'Use at least four well-spaced monochromatic wavelengths (from UV-violet 365 nm to green/yellow 546–577 nm) for an accurate linear slope h/e.',
  'Keep the same photocell tube installed throughout a complete frequency series so the work function φ stays constant.',
  'Verify that varying the lamp intensity changes the saturation photocurrent but leaves the stopping potential V₀ unchanged.',
];

export const PE_REPORT: LabReportContent = {
  objective: PE_TEXTS.objective,
  theory: [
    'When electromagnetic radiation of frequency f strikes a clean metal cathode in an evacuated photocell, electrons are emitted instantaneously provided f exceeds the threshold frequency f₀. According to Einstein’s quantum photoelectric equation, each incident photon carries energy E = hf; part of this energy overcomes the surface binding energy (work function φ), and the remainder becomes the maximum kinetic energy of the ejected photoelectron: K_max = hf − φ.',
    'Applying a reverse (retarding) DC potential V between the collector anode and emitter cathode decelerates emitted photoelectrons. The exact reverse voltage V₀ at which even the fastest photoelectrons fail to reach the anode — reducing the photocurrent on the microammeter to zero — is the stopping potential, satisfying eV₀ = K_max.',
    'Combining these relations yields the linear equation V₀ = (h/e) f − (φ/e). Plotting stopping potential V₀ (in volts) against incident frequency f (in Hz) gives a straight line whose slope equals h/e and whose vertical intercept equals −φ/e.',
    'Multiplying the measured slope by the elementary charge e = 1.6022 × 10⁻¹⁹ C directly yields Planck’s constant h, while the negative y-intercept gives the cathode work function φ in electron-volts (eV) and the x-intercept yields the threshold frequency f₀ = φ/h.',
  ],
  formula: 'V₀ = (h / e) f − (φ / e)   |   h = e × (ΔV₀ / Δf)   |   f₀ = φ / h',
  apparatus: [
    'Evacuated quartz-window photoelectric tube (alkali/coated metal cathode and wire ring anode)',
    'Mercury-vapor light source with collimating lens and intensity iris',
    'Set of calibrated narrow-band monochromatic optical filters (365, 405, 436, 492, 546, 577 nm)',
    'Fine variable DC retarding voltage supply (0–2.00 V) with digital voltmeter',
    'Sensitive digital microammeter (0–30 µA resolution 0.01 µA)',
  ],
  procedure: [
    'Align the mercury lamp, optical filter slot, and vacuum photocell inside a light-tight housing with power initially OFF.',
    'Switch on the mercury lamp and retarding DC supply, insert the shortest-wavelength filter (365 nm), and verify a nonzero photocurrent at V = 0.00 V.',
    'Gradually increase the retarding voltage V until the microammeter current just drops to exactly 0.00 µA; record this stopping potential V₀.',
    'Repeat the exact zero-current cutoff measurement for at least 4–6 distinct monochromatic filters (405, 436, 492, 546, and 577 nm), computing frequency f = c / λ for each filter.',
    'Plot stopping potential V₀ against frequency f (×10¹⁴ Hz) and fit the best straight line.',
    'Calculate Planck’s constant h = e × slope, cathode work function φ = −intercept (eV), and threshold frequency f₀ = φ / (h/e).',
  ],
  discussion: [
    'The linear increase of stopping potential V₀ with incident frequency f confirms Einstein’s photon energy relation E = hf and rules out classical wave predictions.',
    'Adjusting lamp intensity changes the magnitude of the saturation photocurrent (proportional to photon flux) while leaving stopping potential V₀ strictly invariant, confirming that maximum photoelectron energy depends solely on photon frequency.',
  ],
  precautions: PE_PRECAUTIONS,
};

export const PE_VIVA: VivaItem[] = [
  {
    id: 1,
    question: 'What is stopping potential V₀ in the photoelectric effect?',
    answer:
      'Stopping potential V₀ is the minimum reverse (negative) anode potential required to stop the most energetic emitted photoelectrons from reaching the collector, reducing the photocurrent to zero. It satisfies eV₀ = K_max.',
  },
  {
    id: 2,
    question: 'Why does classical electromagnetic wave theory fail to explain the photoelectric effect?',
    answer:
      'Classical wave theory predicts that higher light intensity should increase electron kinetic energy and that any frequency should eject electrons after a time delay. Experiments instead show instantaneous emission, a sharp threshold frequency f₀, and V₀ independent of intensity.',
  },
  {
    id: 3,
    question: "How is Planck's constant h determined from the V₀ versus f graph?",
    answer:
      'From V₀ = (h/e) f − φ/e, the slope of the straight line equals h/e. Multiplying the measured slope by the elementary charge e = 1.6022 × 10⁻¹⁹ C yields Planck’s constant h.',
  },
  {
    id: 4,
    question: 'How does changing the light intensity affect the stopping potential and photocurrent?',
    answer:
      'Increasing light intensity increases the rate of incident photons, so the saturation photocurrent rises proportionally, but each photon still has energy hf, leaving stopping potential V₀ unchanged.',
  },
  {
    id: 5,
    question: 'What is the work function φ of a metal cathode?',
    answer:
      'The work function φ is the minimum energy required to liberate an electron from the Fermi level of the metal surface into vacuum. On the V₀ vs f graph, −φ/e is the y-intercept.',
  },
  {
    id: 6,
    question: 'Why are alkali metals such as cesium or potassium used as photocell cathodes?',
    answer:
      'Alkali metals have low work functions (≈ 1.9–2.2 eV), allowing visible-spectrum photons (400–580 nm) to eject photoelectrons without requiring deep ultraviolet lamps.',
  },
  {
    id: 7,
    question: 'Why must the photocell tube have a quartz window rather than ordinary soda-lime glass?',
    answer:
      'Ordinary glass strongly absorbs ultraviolet wavelengths like the 365 nm mercury line, whereas quartz transmits UV radiation cleanly to the cathode.',
  },
  {
    id: 8,
    question: 'What happens if the incident light frequency is lower than the threshold frequency f₀?',
    answer:
      'Each photon carries energy hf < φ, which is insufficient to liberate an electron regardless of how intense the light is, so zero photoelectrons are emitted.',
  },
];
