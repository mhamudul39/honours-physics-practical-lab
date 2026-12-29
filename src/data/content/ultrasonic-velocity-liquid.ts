import type { LabReportContent, VivaItem } from '../sharedTexts';

export const ULTRASONIC_TEXTS = {
  title: 'Ultrasonic Velocity in Liquid',
  objective:
    'To determine the wavelength and velocity of ultrasonic waves in a liquid medium using an ultrasonic interferometer by locating successive standing-wave maxima of detector current as a function of reflector position.',
  formulaBanner: 'Δx = λ / 2   |   λ = 2 × (spacing between maxima)   |   v = f · λ',
};

export const ULTRASONIC_PRECAUTIONS: string[] = [
  'Fill the measuring cell cleanly with the test liquid without trapping air bubbles against the quartz crystal or the reflector face.',
  'Always turn the micrometer screw steadily in one direction (advancing or retracting) to eliminate backlash error between successive maxima.',
  'Switch on the high-frequency RF generator only after liquid is present in the cell; running the quartz transducer dry can damage the crystal.',
  'Maintain the liquid at a steady room temperature (25 °C) because ultrasonic velocity in liquids varies noticeably with temperature.',
  'Record at least 3 to 6 distinct current maxima and use the mean half-wavelength or linear slope of position vs peak index to reduce random micrometer error.',
  'Clean and dry the stainless-steel measuring cell thoroughly before replacing one liquid sample with another.',
];

export const ULTRASONIC_REPORT: LabReportContent = {
  objective:
    'To measure the wavelength (λ) and velocity (v) of ultrasonic waves in a liquid using an ultrasonic interferometer and compare the result with the reference value.',
  apparatus: [
    'Ultrasonic interferometer measuring cell with bottom-mounted quartz piezoelectric crystal',
    'High-frequency RF ultrasonic generator (0.5–10.0 MHz)',
    'Movable metallic reflector plate coupled to a precision micrometer screw (least count 0.001 mm)',
    'Microammeter detector (0–100 µA)',
    'Test liquid samples (distilled water, ethanol, glycerol, carbon tetrachloride)',
  ],
  theory: [
    'An ultrasonic interferometer generates plane progressive ultrasonic waves of known frequency f using a vibrating quartz crystal at the base of a cylindrical liquid cell. A parallel metallic reflector above the crystal reflects the waves back toward the transducer.',
    'When the acoustic path length between the crystal and reflector equals an integral multiple of half-wavelengths (λ/2), stationary (standing) waves form in the liquid column. Acoustic resonance alters the impedance of the quartz crystal and produces sharp maxima in the anode/detector microammeter current.',
    'The distance between two consecutive maxima equals Δx = λ/2, so λ = 2Δx and the ultrasonic velocity in the liquid is v = fλ.',
  ],
  formula: 'Δx = λ / 2,   λ = 2 Δx,   v = f × λ',
  procedure: [
    'Clean the measuring cell and fill it with the chosen test liquid, ensuring no air bubbles cling to the quartz crystal or reflector.',
    'Connect the measuring cell to the RF ultrasonic generator and enter or verify the crystal operating frequency f (in MHz).',
    'Switch on the RF generator and adjust the microammeter sensitivity so standing-wave maxima stay clearly within scale.',
    'Rotate the micrometer screw slowly in one direction while watching the microammeter needle rise to a sharp current maximum; record the micrometer position x₁.',
    'Continue turning the micrometer in the same direction and record the positions x₂, x₃, x₄, … of successive current maxima.',
    'Determine the half-wavelength spacing Δx = λ/2 from consecutive maxima and from the linear slope of xₙ versus peak index n.',
    'Compute the ultrasonic wavelength λ = 2Δx and velocity v = fλ, then calculate the percentage error against the reference velocity for the liquid.',
  ],
  precautions: ULTRASONIC_PRECAUTIONS,
  discussion: [
    'Standing waves arise from the superposition of the forward ultrasonic wave emitted by the quartz crystal and the wave reflected normally from the parallel metallic plate.',
    'Because nodes and antinodes repeat every half-wavelength (λ/2), the spacing between adjacent microammeter peaks equals λ/2 rather than a full wavelength λ.',
    'Slight gradual decay in peak current height with increasing reflector distance reflects viscous and thermal acoustic attenuation in the liquid.',
    'Measuring across multiple consecutive maxima and computing the slope dx/dn minimizes single-reading micrometer error and yields high velocity accuracy.',
  ],
};

export const ULTRASONIC_VIVA: VivaItem[] = [
  {
    id: 1,
    question: 'What are ultrasonic waves and what is their frequency range?',
    answer:
      'Ultrasonic waves are longitudinal mechanical sound waves with frequencies above the upper limit of human hearing, i.e., greater than 20 kHz. Liquid interferometers typically operate in the 1–5 MHz range.',
  },
  {
    id: 2,
    question: 'How does the quartz crystal generate ultrasonic waves in this apparatus?',
    answer:
      'It uses the inverse piezoelectric effect: when an alternating high-frequency voltage from the RF generator is applied across opposite faces of a suitably cut quartz crystal, the crystal vibrates mechanically at the applied frequency and launches ultrasonic waves into the liquid.',
  },
  {
    id: 3,
    question: 'Why does the detector microammeter show periodic maxima as the reflector moves?',
    answer:
      'Whenever the distance between the crystal and reflector satisfies the standing-wave resonance condition, the reflected wave returns in phase and changes the acoustic load on the crystal, producing a sharp maximum in the generator anode/detector current.',
  },
  {
    id: 4,
    question: 'Why is the distance between two successive maxima equal to λ/2 and not λ?',
    answer:
      'Moving the reflector by Δx changes the round-trip acoustic path by 2Δx. For consecutive resonances the round-trip path changes by one full wavelength (2Δx = λ), so Δx = λ/2.',
  },
  {
    id: 5,
    question: 'Why must the micrometer screw always be turned in the same direction during readings?',
    answer:
      'Reversing the rotation direction introduces screw-thread backlash error, which shifts the apparent reflector position and corrupts the measured half-wavelength spacing Δx.',
  },
  {
    id: 6,
    question: 'Why does ultrasonic velocity differ among water, ethanol, and glycerol?',
    answer:
      'Acoustic speed in a liquid is governed by v = √(1 / (ρ β_s)), where ρ is density and β_s is adiabatic compressibility. Liquids with lower compressibility (such as glycerol or water) support faster ultrasonic propagation than more compressible liquids like ethanol or CCl₄.',
  },
  {
    id: 7,
    question: 'Why should air bubbles be removed from the liquid cell before taking readings?',
    answer:
      'Air has a vastly lower acoustic impedance than liquids, so air bubbles strongly scatter and reflect ultrasonic waves, distorting the standing-wave pattern and weakening the current maxima.',
  },
  {
    id: 8,
    question: 'How does temperature affect the ultrasonic velocity in distilled water?',
    answer:
      'Unlike most organic liquids where sound speed decreases with temperature, the ultrasonic velocity in pure water increases with temperature up to about 74 °C (from ~1482 m/s at 20 °C to ~1497 m/s at 25 °C) due to structural changes in hydrogen bonding.',
  },
];
