import type { ExperimentLearningGuide } from '../guideShared';

const guide: ExperimentLearningGuide = {
  instruments: [
    {
      id: 'rf-generator',
      partKey: 'generator',
      banglaName: 'High-Frequency RF Generator',
      englishName: 'High-Frequency RF Ultrasonic Generator',
      whatItDoes:
        'Drives the quartz crystal transducer at a stable megahertz frequency f (typically 1–4 MHz) and supplies the detector circuit that senses standing-wave resonance.',
      howToUse:
        'Verify the crystal frequency f in MHz, ensure the measuring cell is filled with liquid, and switch the RF generator ON before adjusting the micrometer.',
      commonMistakes:
        'Switching on the generator with an empty dry cell or reading the frequency in kHz instead of MHz.',
      beforeStarting:
        'Confirm the power toggle is OFF while loading the liquid sample and check the coaxial lead to the measuring cell.',
    },
    {
      id: 'liquid-cell',
      partKey: 'cell',
      banglaName: 'Ultrasonic Liquid Cell & Quartz Crystal',
      englishName: 'Measuring Cell & Quartz Piezoelectric Transducer',
      whatItDoes:
        'Holds the liquid column between a bottom quartz crystal emitter and an upper parallel reflector so plane ultrasonic standing waves can form.',
      howToUse:
        'Fill the cylindrical jacket with the chosen liquid above the reflector face while avoiding trapped air bubbles on the crystal surface.',
      commonMistakes:
        'Leaving tiny air bubbles trapped on the reflector underside, which severely weakens resonance peaks.',
      beforeStarting:
        'Rinse the cell with a small portion of the test liquid and confirm the temperature is steady near 25 °C.',
    },
    {
      id: 'micrometer',
      partKey: 'micrometer',
      banglaName: 'Micrometer Screw & Movable Reflector',
      englishName: 'Micrometer Screw Gauge & Movable Reflector Plate',
      whatItDoes:
        'Raises or lowers the parallel metallic reflector smoothly with 0.001 mm resolution to scan through acoustic nodes and antinodes.',
      howToUse:
        'Turn the thimble slowly in one direction only while watching the microammeter, stopping precisely at each sharp current maximum xₙ.',
      commonMistakes:
        'Reversing the screw mid-series (backlash error) or stopping halfway up a peak instead of at the crest.',
      beforeStarting:
        'Note the micrometer least count (0.001 mm) and ensure the reflector moves freely without touching the crystal.',
    },
    {
      id: 'microammeter',
      partKey: 'ammeter',
      banglaName: 'Microammeter Detector',
      englishName: 'Microammeter Resonance Detector (µA)',
      whatItDoes:
        'Displays the oscillator anode/detector current I (µA), which rises sharply to a local maximum every half-wavelength (λ/2) of reflector travel.',
      howToUse:
        'Watch for the peak deflection as you advance the micrometer; record the micrometer position xₙ right where the current reaches its crest.',
      commonMistakes:
        'Recording current minima (troughs) and mixing them with maxima in the same table.',
      beforeStarting:
        'Check that the microammeter reads 0 µA while the RF generator is OFF.',
    },
  ],
  steps: [
    {
      stepNumber: 1,
      title: 'Prepare the Liquid Cell & Verify Frequency',
      instruction:
        'Select the liquid sample in the measuring cell and verify the quartz crystal operating frequency f (in MHz) on the RF generator. Ensure the reflector plate is submerged and bubble-free.',
      highlightPartKey: 'cell',
    },
    {
      stepNumber: 2,
      title: 'Energize the RF Ultrasonic Generator',
      instruction:
        'Switch the high-frequency RF generator ON to excite the quartz transducer. Confirm that the microammeter detector responds with a non-zero standing-wave current.',
      highlightPartKey: 'generator',
    },
    {
      stepNumber: 3,
      title: 'Locate the First Current Maximum (x₁)',
      instruction:
        'Advance the micrometer screw slowly in one direction while watching the microammeter rise to its first sharp maximum. Record the exact micrometer reading x₁ (mm) and peak current I₁ (µA).',
      highlightPartKey: 'micrometer',
    },
    {
      stepNumber: 4,
      title: 'Record Successive Maxima (x₂, x₃, x₄, …)',
      instruction:
        'Continue turning the micrometer in the same direction without reversing to avoid backlash. Record at least 3 to 6 distinct current maxima so successive spacings Δx = xₙ₊₁ − xₙ can be averaged accurately.',
      highlightPartKey: 'ammeter',
    },
    {
      stepNumber: 5,
      title: 'Compute λ and Ultrasonic Velocity v',
      instruction:
        'Determine the half-wavelength spacing Δx = λ/2 from consecutive maxima (and linear slope dx/dn), multiply by 2 to obtain λ, and compute v = f × λ in m/s. Compare your velocity with the reference liquid value.',
      highlightPartKey: 'ammeter',
    },
  ],
};

export default guide;
