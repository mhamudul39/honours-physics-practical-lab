import type { LabReportContent, VivaItem } from '../sharedTexts';

export const TAUC_TEXTS = {
  title: 'Optical Band Gap by Tauc Plot',
  subtitle: 'UV-Visible Absorption Spectroscopy · Direct Allowed Transition Analysis',
  objective:
    'Determine the optical band gap (Eg) of a semiconductor thin film (ZnO or TiO₂ anatase) deposited on a glass substrate from its UV-Visible absorption spectrum using a Tauc plot.',
  footerFormula:
    'E = 1240 / λ (eV)   |   α = 2.303 A / t (cm⁻¹)   |   (α hν)² = C (hν − Eg)',
} as const;

export const TAUC_PRECAUTIONS: string[] = [
  'Allow the deuterium (UV) and tungsten-halogen (Visible) lamps to warm up for 15–20 minutes so the lamp intensity does not drift during the scan.',
  'Always run a baseline auto-zero scan (A = 0.000) across 300–800 nm using a clean, uncoated blank glass substrate identical to the film substrate so glass absorption and surface reflections are subtracted.',
  'Handle both the blank glass slide and the semiconductor thin film only by their edges using clean forceps; fingerprints or dust strongly scatter UV light and distort the absorption edge.',
  'Mount the thin-film slide strictly perpendicular to the monochromatic beam so the optical path length equals the measured film thickness t.',
  'Record closely spaced wavelengths (every 10 nm) across the steep absorption edge where absorbance rises sharply, while keeping wider spacing across the flat transparent visible region.',
  'Fit the straight line strictly to the linear high-absorption region of the Tauc plot above the edge—never include the curved sub-bandgap Urbach tail or flat baseline points in the linear extrapolation.',
];

export const TAUC_REPORT: LabReportContent = {
  objective:
    'To determine the optical band gap (Eg) of a semiconductor thin film (ZnO or TiO₂ anatase) from its UV-Visible absorption spectrum (300–800 nm) using a Tauc plot.',
  theory: [
    'When monochromatic light of wavelength λ passes through a semiconductor thin film of thickness t, photons with energy hν below the optical band gap Eg pass largely unabsorbed, while photons with energy hν ≥ Eg excite electrons from the valence band to the conduction band, producing a sharp fundamental absorption edge.',
    'The photon energy is E = hν = hc / λ, which conveniently converts wavelength in nanometers to electron-volts via E (eV) = 1240 / λ (nm). From the Beer-Lambert relation I = I₀ exp(−α t) and base-10 absorbance A = log₁₀(I₀ / I), the linear absorption coefficient is α = 2.303 A / t, where film thickness t is expressed in cm so that α has units of cm⁻¹.',
    'Near the fundamental absorption edge, Tauc, Grigorovici, and Vancu showed that the absorption coefficient obeys (α hν)¹⁄ⁿ = C (hν − Eg), where n = 1/2 (exponent 2) for a direct allowed electronic transition and n = 2 (exponent 1/2) for an indirect allowed transition. For direct-gap semiconductors such as ZnO, plotting (α hν)² against photon energy hν yields a linear segment above the absorption edge whose straight-line extrapolation to (α hν)² = 0 gives the optical band gap Eg directly on the energy axis.',
  ],
  formula:
    'hν = 1240 / λ (eV)   |   α = 2.303 A / t (cm⁻¹)   |   (α hν)² = C (hν − Eg)',
  apparatus: [
    'Double-beam UV-Visible spectrophotometer (wavelength range 300–800 nm, deuterium UV & tungsten-halogen visible lamps)',
    'Semiconductor thin film deposited on a clean glass substrate (ZnO or TiO₂ anatase) of known thickness t',
    'Uncoated blank glass substrate (identical material and thickness) for baseline correction',
    'Solid-film sample holder and clean optical lens tissue / forceps',
  ],
  procedure: [
    'Turn ON the UV-Visible spectrophotometer and allow the deuterium UV and tungsten-halogen visible sources to stabilize.',
    'Insert an uncoated blank glass substrate into the sample holder and perform baseline auto-zero calibration across 300–800 nm so that the blank reads A = 0.000.',
    'Record the known thickness t of the semiconductor thin film (ZnO or TiO₂) and mount the coated glass slide perpendicular to the beam.',
    'Measure and record the baseline-corrected absorbance A at least at 10 distinct wavelengths from 800 nm down to 300 nm, taking closer steps (about 10 nm) across the steep UV absorption edge.',
    'For every wavelength, convert λ to photon energy hν = 1240 / λ (eV), convert film thickness t to cm, compute α = 2.303 A / t (cm⁻¹), and compute (α hν)².',
    'Plot Absorbance vs Wavelength to locate the absorption edge, then construct the Tauc plot of (α hν)² versus hν. Fit a straight line strictly to the linear region above the edge, extrapolate it to (α hν)² = 0 to read Eg, and compute the percentage error.',
  ],
  discussion: [
    'The UV-Visible absorption spectrum exhibits high transparency across the visible region (450–800 nm) and a sharp fundamental absorption edge in the near-UV, confirming wide-bandgap semiconductor behavior.',
    'Subtracting the uncoated glass substrate baseline eliminates reflection and UV glass absorption artifacts that would otherwise distort the low-absorbance tail.',
    'Fitting only the linear high-absorption region of (α hν)² versus hν—while excluding the curved Urbach tail—yields an optical band gap Eg in close agreement with the accepted value.',
  ],
  precautions: TAUC_PRECAUTIONS,
};

export const TAUC_VIVA: VivaItem[] = [
  {
    id: 1,
    question:
      'Why must a blank glass substrate be used to zero the baseline before measuring the thin film?',
    answer:
      'The glass slide itself reflects light at its air–glass interfaces and absorbs UV light below about 340 nm. Running a baseline auto-zero with an identical uncoated glass substrate subtracts both reflection losses and substrate absorption so that the recorded absorbance comes strictly from the semiconductor thin film.',
  },
  {
    id: 2,
    question: 'Where does the factor 2.303 come from in the formula α = 2.303 A / t?',
    answer:
      'Spectrophotometers report base-10 absorbance A = log₁₀(I₀ / I), whereas the optical absorption coefficient α is defined by the natural exponential Beer-Lambert law I = I₀ exp(−α t). Converting natural logarithm to base-10 logarithm introduces ln(10) ≈ 2.303, giving α = ln(10) A / t = 2.303 A / t.',
  },
  {
    id: 3,
    question: 'How is the conversion E (eV) = 1240 / λ (nm) obtained from E = hc / λ?',
    answer:
      'Multiplying Planck constant h = 6.626 × 10⁻³⁴ J·s by the speed of light c = 2.998 × 10⁸ m/s gives hc = 1.9864 × 10⁻²⁵ J·m. Dividing by the elementary charge e = 1.602 × 10⁻¹⁹ J/eV and converting meters to nanometers (1 m = 10⁹ nm) yields hc ≈ 1239.84 eV·nm ≈ 1240 eV·nm.',
  },
  {
    id: 4,
    question:
      'Why is the Tauc exponent 2 for a direct allowed band gap and 1/2 for an indirect allowed band gap?',
    answer:
      'In a direct allowed transition, the electron moves vertically in k-space without phonon assistance, so the joint density of states varies as (hν − Eg)¹⁄², making (α hν)² linear in (hν − Eg). In an indirect allowed transition, a phonon must supply crystal momentum, introducing a second energy integration that makes α hν proportional to (hν − Eg ± Ep)², so (α hν)¹⁄² is plotted instead.',
  },
  {
    id: 5,
    question:
      'Why should only the linear high-energy region above the absorption edge be fitted in a Tauc plot, and not the curved tail?',
    answer:
      'Just below the fundamental band gap, structural disorder, defects, and thermal lattice vibrations create localized states that produce an exponential Urbach absorption tail. Fitting that curved tail or the flat transparent baseline pulls the extrapolated intercept toward lower energies and underestimates the true optical band gap Eg.',
  },
  {
    id: 6,
    question:
      'Why do we take closely spaced wavelength readings near the absorption edge instead of uniform spacing across 300–800 nm?',
    answer:
      'Across 450–800 nm the film is nearly transparent and absorbance barely changes, contributing no information to the linear Tauc slope. Near the UV absorption edge (310–400 nm), absorbance rises steeply over a narrow wavelength span, so closely spaced points are essential to define the straight-line Tauc segment accurately.',
  },
  {
    id: 7,
    question: 'Does an error in the film thickness t change the extrapolated band gap Eg?',
    answer:
      'For an ideal straight line (α hν)² = C (hν − Eg), scaling t by a constant multiplies all α values by 1/t and all (α hν)² values by 1/t², which changes the slope C but leaves the x-intercept Eg unchanged. However, knowing t accurately is still required to report physical absorption coefficients α (in cm⁻¹) and verify whether α exceeds 10⁴ cm⁻¹ in the fundamental absorption regime.',
  },
  {
    id: 8,
    question:
      'What are the typical optical band gaps of ZnO and TiO₂ anatase, and why are they transparent to visible light?',
    answer:
      'Wurtzite ZnO has a direct optical band gap near 3.30 eV (absorption edge ≈ 376 nm), and anatase TiO₂ has an optical band gap near 3.20 eV (edge ≈ 388 nm). Because visible photons have energies from about 1.77 eV (700 nm) to 3.10 eV (400 nm)—all below Eg—neither material absorbs visible light strongly, making them transparent wide-bandgap semiconductors.',
  },
];
