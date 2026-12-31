import type { LabReportContent, VivaItem } from '../sharedTexts';

export const FTIR_TEXTS = {
  title: 'FTIR Functional Group Analysis and Force Constant',
  subtitle: 'Mid-Infrared Spectroscopy (4000–400 cm⁻¹) · Functional Groups & Bond Force Constant',
  objective:
    'Record the mid-infrared FTIR transmittance spectrum (4000–400 cm⁻¹) of a sample (liquid film between NaCl salt plates or solid pressed in a KBr pellet), identify its functional groups from characteristic absorption dips, and calculate the chemical bond force constant k of the C=O stretch.',
  footerFormula:
    'ν = c · ν̃ (c = 3.00 × 10¹⁰ cm/s)   |   μ = m₁m₂/(m₁ + m₂)   |   k = 4π² μ ν²',
} as const;

export const FTIR_PRECAUTIONS: string[] = [
  'Always acquire a background scan of the empty sample compartment or pure blank KBr pellet first so atmospheric CO₂ (~2350 cm⁻¹) and H₂O vapor bands are automatically ratioed out.',
  'Keep KBr powder and NaCl/KBr salt plates strictly dry inside a desiccator—moisture absorbs strongly around 3400 cm⁻¹ (O–H) and clouds hygroscopic alkali-halide optics.',
  'Handle salt plates and pressed KBr pellets only by their edges using clean dry gloves or forceps so skin oils and fingerprints do not introduce spurious C–H absorption bands.',
  'Use only 1–2 mg of solid sample thoroughly ground with ~100 mg of dry KBr when pressing a pellet; excessive sample concentration causes flat-bottomed, saturated transmittance dips (T ≈ 0%).',
  'Always convert atomic reduced mass μ from atomic mass units u to kilograms (1 u = 1.66 × 10⁻²⁷ kg) and use c = 3.00 × 10¹⁰ cm/s when converting wavenumber ν̃ (cm⁻¹) to vibrational frequency ν (Hz).',
  'Never assume a single peak in the fingerprint region (< 1500 cm⁻¹) identifies a molecule alone—always combine characteristic functional group bands (> 1500 cm⁻¹) with fingerprint bands.',
];

export const FTIR_REPORT: LabReportContent = {
  objective:
    'To record the FTIR transmittance spectrum (4000–400 cm⁻¹) of an organic sample, identify its functional groups from absorption dips, and calculate the C=O stretching bond force constant k in N/m.',
  theory: [
    'In Fourier Transform Infrared (FTIR) spectroscopy, polychromatic infrared radiation from a heated Globar source passes through a Michelson interferometer and then through a sample prepared either as a thin liquid film between NaCl salt plates or as a solid dispersed in a pressed KBr pellet. KBr and NaCl are ionic halide crystals with no covalent infrared-active vibrations between 4000 and 400 cm⁻¹, making them transparent windows in the mid-IR.',
    'The mid-IR spectrum is conventionally plotted as Transmittance (%T) versus decreasing Wavenumber ν̃ from 4000 cm⁻¹ on the left to 400 cm⁻¹ on the right. The region above 1500 cm⁻¹ is the functional group region, where individual bond stretches such as O–H (~3400 cm⁻¹), C–H (~2900–3100 cm⁻¹), and C=O (~1680–1750 cm⁻¹) appear distinctly. The region below 1500 cm⁻¹ is the fingerprint region, dominated by complex C–O stretches and skeletal bending modes unique to each molecule.',
    'Modeling a stretching vibration as a harmonic oscillator gives ν = (1 / 2π) √(k / μ), where vibrational frequency ν = c · ν̃ (with c = 3.00 × 10¹⁰ cm/s and ν̃ in cm⁻¹) and reduced mass μ = m₁m₂ / (m₁ + m₂) (converted to kg via 1 u = 1.66 × 10⁻²⁷ kg). Stronger bonds (larger k) and lighter atoms (smaller μ) vibrate at higher wavenumbers, which is why light-hydrogen O–H appears near 3400 cm⁻¹ while heavier C=O appears near 1715 cm⁻¹. Rearranging yields the bond force constant k = 4π² μ ν² in N/m.',
  ],
  formula:
    'ν = c · ν̃   |   μ = m₁m₂ / (m₁ + m₂)   |   k = 4π² μ ν²   (c = 3.00 × 10¹⁰ cm/s, 1 u = 1.66 × 10⁻²⁷ kg)',
  apparatus: [
    'Fourier Transform Infrared (FTIR) spectrometer (4000–400 cm⁻¹) with SiC Globar IR source, Michelson interferometer, and DTGS detector',
    'Hydraulic pellet press with dry spectroscopic-grade KBr powder (for solid samples) and polished NaCl salt plates (for liquid thin films)',
    'Organic acid liquid specimen or benzoic acid solid specimen and desiccator storage box',
  ],
  procedure: [
    'Confirm the FTIR spectrometer starts powered OFF, inspect the sample chamber, and power ON the IR Globar source and He–Ne reference laser.',
    'Run a background spectrum scan with an empty beam (or pure blank KBr pellet) across 4000–400 cm⁻¹ to subtract atmospheric H₂O and CO₂.',
    'Mount the prepared sample (liquid thin film between NaCl plates or pressed KBr pellet) in the sample beam.',
    'Scan across 4000–400 cm⁻¹ and record at least 4 distinct transmittance dips (wavenumber in cm⁻¹, transmittance %T, and functional group assignment), including the strong C=O stretch near 1715 or 1685 cm⁻¹.',
    'Plot %T versus decreasing wavenumber (4000 → 400 cm⁻¹) with functional group labels and mark the C=O peak used for force constant calculation.',
    'Convert ν̃ (cm⁻¹) to vibrational frequency ν = c · ν̃ (Hz), calculate reduced mass μ for C (12 u) and O (16 u) in u and kg, compute k = 4π² μ ν² (N/m), and evaluate the percentage error.',
  ],
  discussion: [
    'The FTIR spectrum clearly resolves the functional group region (> 1500 cm⁻¹) containing O–H, C–H, and strong C=O stretches, alongside fingerprint C–O bands below 1500 cm⁻¹.',
    'Even though C=O is a stiffer double bond (k ≈ 1190 N/m) than single-bonded O–H (k ≈ 700 N/m), O–H absorbs at a much higher wavenumber (~3400 cm⁻¹ vs ~1715 cm⁻¹) because hydrogen has mass 1 u, giving a much smaller reduced mass μ.',
    'Conjugation in benzoic acid slightly delocalizes π-electrons in the carbonyl group, lowering the C=O wavenumber from ~1715 cm⁻¹ to ~1685 cm⁻¹ and correspondingly reducing its force constant k.',
  ],
  precautions: FTIR_PRECAUTIONS,
};

export const FTIR_VIVA: VivaItem[] = [
  {
    id: 1,
    question: 'Why is potassium bromide (KBr) used to make solid pellets for mid-infrared FTIR spectroscopy?',
    answer:
      'KBr is an ionic alkali-halide salt whose lattice vibrations lie in the far infrared (below 400 cm⁻¹). Across the entire mid-IR range (4000–400 cm⁻¹), pure dry KBr is completely transparent and adds no interfering absorption peaks, while flowing under pressure into a clear glassy disc.',
  },
  {
    id: 2,
    question: 'What is the difference between the functional group region and the fingerprint region of an FTIR spectrum?',
    answer:
      'The functional group region (4000–1500 cm⁻¹) contains relatively isolated stretching vibrations such as O–H, N–H, C–H, and C=O that directly reveal which functional groups are present. The fingerprint region (1500–400 cm⁻¹) contains coupled C–O, C–C stretches and bending vibrations that form a complex pattern unique to each specific molecule.',
  },
  {
    id: 3,
    question: 'Why must a background scan be recorded before scanning the sample?',
    answer:
      'The IR source intensity varies with wavenumber, and ambient air inside the optical path contains water vapor and CO₂ that absorb infrared light strongly. Recording a background scan (empty beam or pure KBr) allows the spectrometer to take the ratio I / I₀, yielding true sample transmittance %T free of instrumental and atmospheric artifacts.',
  },
  {
    id: 4,
    question: 'Why does the O–H stretch appear near 3400 cm⁻¹ while the stronger C=O double bond appears lower near 1715 cm⁻¹?',
    answer:
      'From ν̃ = (1 / 2πc) √(k / μ), wavenumber increases with higher bond force constant k and decreases with larger reduced mass μ. Because hydrogen has an atomic mass of only 1 u, μ(O–H) ≈ 0.94 u is over seven times smaller than μ(C=O) ≈ 6.86 u, which outweighs C=O having a larger force constant.',
  },
  {
    id: 5,
    question: 'Why is the O–H stretching absorption band near 3400 cm⁻¹ much broader than the sharp C=O peak near 1715 cm⁻¹?',
    answer:
      'Intermolecular hydrogen bonding creates a wide distribution of O–H···O bond strengths and lengths across neighboring molecules in the liquid or solid state. Each slightly different hydrogen-bonded environment absorbs at a slightly different wavenumber, merging into one very broad absorption dip.',
  },
  {
    id: 6,
    question: 'Why must a chemical bond produce a change in dipole moment during vibration to be infrared active?',
    answer:
      'Infrared absorption occurs when the oscillating electric field of the IR wave couples resonantly to an oscillating molecular electric dipole. Homonuclear bonds like N₂ or O₂ have zero dipole moment at all bond lengths and are therefore IR-inactive, whereas polar bonds like C=O show very strong IR absorption.',
  },
  {
    id: 7,
    question: 'Why are FTIR spectra plotted with wavenumber decreasing from 4000 cm⁻¹ on the left to 400 cm⁻¹ on the right?',
    answer:
      'Historically, dispersive IR spectrometers plotted increasing wavelength λ from 2.5 μm on the left to 25 μm on the right. Because wavenumber ν̃ = 1 / λ is inversely proportional to wavelength, keeping the same visual layout places high wavenumber (4000 cm⁻¹, high energy) on the left and low wavenumber (400 cm⁻¹, low energy) on the right.',
  },
  {
    id: 8,
    question: 'How does the reduced mass μ of C=O (12 u and 16 u) convert into kilograms for computing k in N/m?',
    answer:
      'Using μ = m₁m₂ / (m₁ + m₂) = (12 × 16) / (12 + 16) = 192 / 28 = 6.8571 u, multiplying by 1 u = 1.66 × 10⁻²⁷ kg gives μ = 1.1383 × 10⁻²⁶ kg. Combined with ν = c · ν̃ in Hz (s⁻¹), k = 4π² μ ν² automatically comes out in SI units of kg·s⁻² = N/m.',
  },
];
