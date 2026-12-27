import { LabReportContent, VivaItem } from '../sharedTexts';

export const GABS_TEXTS = {
  objective:
    'To determine the linear absorption (attenuation) coefficient μ and half-value thickness x₁/₂ of gamma rays in metallic absorbers (lead, copper, or aluminum) using a Geiger–Müller counter by measuring transmitted count rates as a function of absorber thickness x.',
  formulaBanner:
    'I(x) = I₀ e^(−μx)  |  ln(R_net) = ln(I₀) − μx  |  μ = −slope  |  x₁/₂ = ln(2) / μ',
};

export const GABS_PRECAUTIONS: string[] = [
  'Keep the G-M counter EHT voltage strictly fixed at its plateau operating voltage (480 V) throughout all readings.',
  'Maintain a fixed source-to-detector distance throughout the run so that count rate changes arise solely from absorber attenuation and not geometry.',
  'Always measure the ambient background rate (Source OUT) first and subtract R_bg from every transmitted rate before taking natural logarithms.',
  'Insert absorber sheets squarely perpendicular to the gamma beam inside the slotted holder between source and G-M tube.',
  'Use the same counting gate time (30 s or 60 s) for background and every absorber thickness to ensure consistent statistical precision.',
  'Do not mix plates of different metals in the same attenuation series, and handle sealed radioactive sources with tongs or their holder.',
];

export const GABS_REPORT: LabReportContent = {
  objective: GABS_TEXTS.objective,
  theory: [
    'When a narrow beam of monoenergetic gamma photons of initial intensity I₀ passes through an absorbing slab of thickness x, photons are removed from the beam primarily via photoelectric absorption, Compton scattering, and (at energies above 1.022 MeV) pair production.',
    'Because the fractional decrease in beam intensity −dI/I across a thin layer dx is proportional to dx (−dI/I = μ dx), integrating from 0 to x yields the exponential Beer–Lambert attenuation law: I(x) = I₀ e^(−μx), where μ (cm⁻¹) is the linear absorption (attenuation) coefficient.',
    'Taking natural logarithms linearizes the relation to ln(R_net) = ln(I₀) − μx. Plotting ln(R_net) against absorber thickness x produces a straight line whose negative slope gives μ directly and whose y-intercept gives ln(I₀).',
    'The half-value thickness (HVL), x₁/₂, is the absorber thickness required to reduce the net gamma intensity to half its initial value: setting I(x₁/₂) = I₀/2 yields x₁/₂ = ln(2)/μ ≈ 0.693/μ. Dense, high-Z metals such as lead exhibit a large μ and a small x₁/₂.',
  ],
  formula: 'R_net = R_total − R_bg   |   ln(R_net) = ln(I₀) − μx   |   x₁/₂ = 0.6931 / μ',
  apparatus: [
    'Geiger–Müller (G-M) tube mounted in a vertical shielded collimator stand',
    'Sealed Cs-137 gamma-ray source placed at fixed source-to-detector distance',
    'Calibrated metallic absorber plate sets (Lead, Copper, or Aluminum sheets) with thickness gauge',
    'Regulated EHT high-voltage supply set to plateau voltage (480 V)',
    'Digital scaler-counter with preset timer / stopwatch',
  ],
  procedure: [
    'Mount the G-M tube and source holder at fixed separation on the shielded stand and verify the EHT power supply is OFF.',
    'With the radioactive source completely removed (Source OUT), switch EHT ON at 480 V and record the background count rate R_bg over fixed time t.',
    'Place the gamma source into the fixed lower shelf (Source IN) with zero absorber thickness (x = 0 cm) and record the unattenuated count rate.',
    'Insert metallic absorber plates of increasing total thickness x into the mid-slot between the source and G-M window, recording counts over the same time t for at least 5–6 thicknesses.',
    'Subtract R_bg to compute net count rate R_net and calculate ln(R_net) for each thickness x.',
    'Plot ln(R_net) against thickness x, obtain the best-fit straight line slope (−μ), and calculate μ and half-value thickness x₁/₂ = ln(2)/μ.',
  ],
  discussion: [
    'The linear decrease of ln(R_net) with absorber thickness x verifies the exponential attenuation law for narrow-beam gamma rays.',
    'Lead exhibits a much higher linear attenuation coefficient μ (and smaller half-value thickness x₁/₂) than copper or aluminum because photoelectric cross-section scales strongly with atomic number Z and Compton scattering scales with electron density.',
  ],
  precautions: GABS_PRECAUTIONS,
};

export const GABS_VIVA: VivaItem[] = [
  {
    id: 1,
    question: 'What is the linear absorption (attenuation) coefficient μ and what are its units?',
    answer:
      'The linear attenuation coefficient μ is the fractional probability per unit path length that a gamma photon is absorbed or scattered out of a narrow beam. Its unit is cm⁻¹ (or m⁻¹).',
  },
  {
    id: 2,
    question: 'Define half-value thickness (HVL) and state its relation to μ.',
    answer:
      'Half-value thickness x₁/₂ is the thickness of absorber needed to reduce the net gamma intensity to exactly half its incident value. It satisfies x₁/₂ = ln(2)/μ ≈ 0.693/μ.',
  },
  {
    id: 3,
    question: 'Why does lead absorb gamma rays far more effectively than aluminum of the same thickness?',
    answer:
      'Lead has both much higher density (11.34 vs 2.70 g/cm³) and much higher atomic number Z (82 vs 13). Photoelectric absorption scales roughly as Z⁴–Z⁵ and Compton scattering scales with electron density, giving lead a much larger μ.',
  },
  {
    id: 4,
    question: 'Why do we plot ln(R_net) versus thickness x instead of R_net versus x directly?',
    answer:
      'Because R_net = I₀ e^(−μx) is an exponential curve, whereas taking natural logarithms converts it into a straight line ln(R_net) = ln(I₀) − μx whose slope directly gives −μ with uniform graphical accuracy.',
  },
  {
    id: 5,
    question: 'What are the three main physical mechanisms by which gamma rays interact with matter?',
    answer:
      'Photoelectric effect (dominant at lower energies and high Z), Compton scattering (dominant at intermediate energies like 662 keV Cs-137), and electron–positron pair production (possible only when photon energy exceeds 1.022 MeV).',
  },
  {
    id: 6,
    question: 'Why must the source-to-detector distance stay strictly fixed while adding absorber plates?',
    answer:
      'Changing the separation alters the solid angle (inverse square law 1/r²), which would mix geometric falloff into the measured attenuation and yield an erroneous μ.',
  },
  {
    id: 7,
    question: 'How does mass attenuation coefficient (μ/ρ) differ from linear attenuation coefficient μ?',
    answer:
      'Dividing μ by the absorber mass density ρ gives the mass attenuation coefficient μ_m = μ/ρ (in cm²/g), which is independent of the physical density/state of the material.',
  },
  {
    id: 8,
    question: 'Why does a broad uncollimated beam appear to have a smaller measured μ than a narrow collimated beam?',
    answer:
      'In a broad beam, Compton-scattered photons from the absorber can still reach the detector (build-up factor), raising the transmitted count rate at larger x and flattening the slope of ln(R_net) vs x.',
  },
];
