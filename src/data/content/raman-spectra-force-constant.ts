import type { LabReportContent, VivaItem } from '../sharedTexts';

export const RAMAN_TEXTS = {
  title: 'Raman Spectra and Force Constant',
  subtitle: '532 nm Laser Raman Spectrometer · Vibrational Shift & Bond Force Constant',
  objective:
    'Record the Raman spectrum of a sample (liquid carbon tetrachloride CCl₄ in a quartz cuvette or a crystalline silicon wafer) using a 532 nm laser spectrometer, measure the Raman shift of the main vibrational mode relative to the Rayleigh line, and calculate the chemical bond force constant k from its vibrational frequency.',
  footerFormula:
    'Δν̃ = (1/λᵢ − 1/λₛ)  |  ν = c Δν̃  |  μ = m₁m₂/(m₁ + m₂)  |  k = 4π² μ ν²',
};

export const RAMAN_PRECAUTIONS: string[] = [
  'Never look directly into the 532 nm laser beam or its specular reflections; keep the sample compartment enclosure closed and wear 532 nm laser safety glasses (OD 4+) whenever the laser interlock is armed.',
  'Ensure the 532 nm holographic notch filter is properly inserted before opening the spectrometer slit so intense elastic Rayleigh light does not saturate or damage the cooled CCD detector.',
  'Use clean optical-grade quartz cuvettes (not ordinary glass) for liquid CCl₄, handle CCl₄ in a sealed cuvette inside a ventilated area, and wipe fingerprints from the optical faces before mounting.',
  'Verify the Rayleigh reference position at Δν̃ = 0 cm⁻¹ (532.00 nm) before recording Stokes and anti-Stokes peaks so spectrometer zero-offset errors do not bias the calculated Raman shift.',
  'Convert incident and scattered wavelengths from nm to cm (1 nm = 10⁻⁷ cm) before computing Δν̃ = 1/λᵢ − 1/λₛ in cm⁻¹, and convert reduced mass μ from atomic mass units u to kg (1 u = 1.66 × 10⁻²⁷ kg) before computing k in N/m.',
  'Record at least 3 distinct Raman peaks—including the primary stretching or optical phonon Stokes peak—and avoid recording the elastic Rayleigh line as a vibrational Raman peak.',
];

export const RAMAN_REPORT: LabReportContent = {
  objective:
    'To record the Raman spectrum of a liquid CCl₄ sample or crystalline silicon wafer excited by a 532 nm laser, identify Rayleigh, Stokes, and anti-Stokes lines, measure the Raman shift Δν̃ in cm⁻¹, and determine the chemical bond force constant k in N/m.',
  theory: [
    'When monochromatic laser light of wavelength λᵢ (532 nm) illuminates a transparent molecular liquid or crystal, most photons undergo elastic Rayleigh scattering at the unchanged wavelength λᵢ (Δν̃ = 0 cm⁻¹). A tiny fraction (~10⁻⁶) undergo inelastic Raman scattering, exchanging one vibrational quantum with the sample.',
    'In Stokes scattering, the molecule absorbs vibrational energy from the incident photon, so the scattered photon emerges at a longer wavelength (λₛ > λᵢ, positive Raman shift Δν̃ > 0). In anti-Stokes scattering, a thermally excited molecule transfers vibrational energy to the photon, giving a shorter scattered wavelength (λₛ < λᵢ, negative Raman shift Δν̃ < 0) with lower intensity because fewer molecules occupy excited vibrational levels at room temperature.',
    'The Raman shift in wavenumbers is Δν̃ = (1/λᵢ − 1/λₛ) with wavelengths in cm, giving cm⁻¹. The corresponding molecular vibrational frequency is ν = c Δν̃ (with c = 3.00 × 10¹⁰ cm/s). Modelling the bond as a harmonic oscillator of reduced mass μ = m₁m₂/(m₁ + m₂) (converted using 1 u = 1.66 × 10⁻²⁷ kg), the frequency ν = (1/2π) √(k/μ) yields the bond force constant k = 4π² μ ν² in N/m.',
  ],
  formula:
    'Δν̃ = (1/λᵢ − 1/λₛ)   |   ν = c · Δν̃   |   μ = m₁m₂/(m₁ + m₂)   |   k = 4π² μ ν²',
  apparatus: [
    'Frequency-doubled Nd:YAG 532 nm CW diode-pumped laser source with key interlock and laser safety glasses (OD 4+)',
    'Interlocked light-tight sample enclosure with quartz cuvette holder (CCl₄ liquid) and backscattering stage (Si wafer)',
    '532 nm holographic notch filter to reject intense elastic Rayleigh scattering',
    'Czerny–Turner diffraction grating spectrometer with entrance slit and cooled linear CCD array detector',
    'Spectrometer control console and calibrated wavelength / Raman shift readout',
  ],
  procedure: [
    'Confirm the 532 nm laser power switch is OFF, put on 532 nm laser safety glasses, mount the sealed CCl₄ quartz cuvette (or Si wafer) inside the sample compartment, and latch the light-tight enclosure door.',
    'Verify the 532 nm notch filter is positioned in front of the spectrometer entrance slit to suppress the intense Rayleigh line.',
    'Power ON the laser source and verify the attenuated Rayleigh reference line at λᵢ = 532.00 nm (Δν̃ = 0 cm⁻¹) on the CCD detector.',
    'Scan the grating spectrometer across both anti-Stokes (negative shift) and Stokes (positive shift) regions, recording scattered wavelength λₛ, Raman shift Δν̃ (cm⁻¹), and relative intensity for at least 3 distinct Raman peaks including the strong main Stokes peak (near 459 cm⁻¹ for CCl₄ or 520.5 cm⁻¹ for Si).',
    'Plot Relative Intensity (%) versus Raman Shift Δν̃ (cm⁻¹) with the Rayleigh reference at 0 cm⁻¹ and mark the main Stokes peak used for the force constant.',
    'Compute Δν̃ = 1/λᵢ − 1/λₛ (wavelengths in cm), vibrational frequency ν = c Δν̃, reduced mass μ in u and kg, bond force constant k = 4π² μ ν² in N/m, and percentage error against the accepted value.',
  ],
  discussion: [
    'Stokes peaks appear at longer wavelengths (positive Δν̃) and are significantly stronger than their mirror-image anti-Stokes peaks at room temperature, confirming the Boltzmann population difference between ground and first excited vibrational states.',
    'The measured C–Cl symmetric stretching shift near 459 cm⁻¹ (or Si–Si optical phonon near 520.5 cm⁻¹) yields a diatomic-model force constant closely matching the accepted value.',
    'In polyatomic CCl₄, the simple two-body reduced mass μ(C–Cl) treats the symmetric stretch as an effective diatomic vibration; full normal-coordinate analysis gives a higher valence force constant because all four Cl atoms move symmetrically around a stationary central carbon atom.',
  ],
  precautions: RAMAN_PRECAUTIONS,
};

export const RAMAN_VIVA: VivaItem[] = [
  {
    id: 1,
    question: 'What is the physical difference between Rayleigh scattering, Stokes Raman lines, and anti-Stokes Raman lines?',
    answer:
      'Rayleigh scattering is elastic scattering where photons leave at the exact incident wavelength (Δν̃ = 0 cm⁻¹). In Stokes Raman scattering, the molecule gains vibrational energy from the photon, so scattered light has lower energy and longer wavelength (Δν̃ > 0). In anti-Stokes scattering, an already excited molecule gives vibrational energy to the photon, producing shorter-wavelength light (Δν̃ < 0).',
  },
  {
    id: 2,
    question: 'Why are anti-Stokes Raman lines always weaker than the corresponding Stokes lines at room temperature?',
    answer:
      'Stokes scattering originates from molecules in the vibrational ground state, whereas anti-Stokes scattering requires molecules already in an excited vibrational state. By the Boltzmann distribution, the excited-state population is smaller by exp(−h ν / kB T), making anti-Stokes peaks progressively weaker at larger Raman shifts.',
  },
  {
    id: 3,
    question: 'Why is a 532 nm notch filter essential between the sample and the grating spectrometer?',
    answer:
      'Elastic Rayleigh scattering is roughly 10⁶ times stronger than inelastic Raman scattering. Without a narrowband 532 nm notch filter to reject the Rayleigh line by several orders of magnitude, stray laser light would flood the spectrometer and saturate the CCD detector, hiding the weak Raman peaks.',
  },
  {
    id: 4,
    question: 'Why is Raman shift expressed in wavenumbers (cm⁻¹) rather than scattered wavelength (nm)?',
    answer:
      'Scattered wavelength λₛ depends on which excitation laser is used, whereas the wavenumber shift Δν̃ = (1/λᵢ − 1/λₛ) is directly proportional to the molecular vibrational energy ΔE = h c Δν̃ and therefore remains an intrinsic fingerprint of the sample regardless of laser wavelength.',
  },
  {
    id: 5,
    question: 'What selection rule determines whether a molecular vibration is Raman active?',
    answer:
      'A vibrational mode is Raman active if the molecular polarizability α changes during the vibration (∂α/∂q ≠ 0). By contrast, infrared (IR) absorption requires a change in permanent electric dipole moment during the vibration.',
  },
  {
    id: 6,
    question: 'How does the bond force constant k depend on vibrational frequency ν and reduced mass μ?',
    answer:
      'From the harmonic oscillator equation ν = (1/2π) √(k/μ), solving for the force constant gives k = 4π² μ ν². Stiffer chemical bonds have larger k and therefore higher Raman shifts, while heavier atoms increase μ and shift vibrations to lower wavenumbers.',
  },
  {
    id: 7,
    question: 'Why must all units be converted carefully before calculating k = 4π² μ ν²?',
    answer:
      'To obtain force constant k in SI units of N/m (kg/s²), reduced mass μ must be converted from atomic mass units u into kg (multiplying by 1.66 × 10⁻²⁷ kg/u) and vibrational frequency ν must be in Hz (s⁻¹), obtained by multiplying Raman shift in cm⁻¹ by c = 3.00 × 10¹⁰ cm/s.',
  },
  {
    id: 8,
    question: 'What laser safety precautions are mandatory when operating a 532 nm Raman spectrometer?',
    answer:
      'Never look into the direct 532 nm beam or stray reflections from optics or silicon wafers, keep the sample compartment enclosure closed and interlocked whenever the laser is powered ON, wear wavelength-matched 532 nm OD 4+ laser safety glasses, and switch the laser OFF before opening the sample stage.',
  },
];
