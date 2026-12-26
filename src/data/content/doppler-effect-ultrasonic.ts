import { LabReportContent, VivaItem } from '../sharedTexts';

export const DOPPLER_TEXTS = {
  title: 'Doppler Effect with Ultrasonic Waves',
  subtitle:
    'Verify the acoustic Doppler shift for an approaching and receding ultrasonic transmitter and measure the speed of sound in air.',
  objective:
    'To verify the acoustic Doppler shift using a moving ultrasonic transmitter and stationary receiver, plot f\' versus v_s and 1/f\' versus v_s, and determine the speed of sound in air.',
  formulaBanner: "Approaching: f' = f₀ · v / (v − v_s)  |  Receding: f' = f₀ · v / (v + v_s)",
  tableHeading: 'Observation Table — Ultrasonic Doppler Shift Measurements',
  vivaHeading: 'Viva Voce Questions — Ultrasonic Doppler Effect',
  precautions: [
    'Align the ultrasonic transmitter and receiver coaxially along the full length of the track so the received signal amplitude stays strong and steady.',
    'Verify the stationary rest frequency f₀ with the cart motionless (v_s = 0) before starting moving trials.',
    'Allow the motorized cart to reach uniform speed before entering the 1.00 m timing zone so acceleration does not smear the frequency counter reading.',
    'Keep hands, notebooks, and hard obstacles clear of the ultrasonic beam path to prevent multipath reflections and false frequency jitter.',
    'Record readings for both approaching and receding directions across several distinct cart speeds to obtain clean straight lines on the 1/f\' versus v_s graph.',
    'Keep room fans and strong air drafts off during measurement because wind adds a net drift velocity to sound propagation.',
  ],
};

export const DOPPLER_VIVA: VivaItem[] = [
  {
    id: 1,
    question: 'What is the Doppler effect in sound waves?',
    answer:
      'The Doppler effect is the apparent change in observed frequency when there is relative motion between a wave source and a receiver. When the source approaches a stationary receiver, successive wavefronts are compressed so the observed frequency increases; when it recedes, wavefronts stretch so the observed frequency decreases.',
  },
  {
    id: 2,
    question: 'Why are ultrasonic waves (around 40 kHz) used instead of audible sound in this lab?',
    answer:
      'Because the Doppler shift Δf ≈ ±(v_s / v) · f₀ is directly proportional to the source frequency f₀. At 40 kHz, even a slow lab cart moving at 1 m/s produces a crisp ~117 Hz frequency shift that a digital counter resolves cleanly to 0.1 Hz, whereas an audible 400 Hz tone would shift by only ~1.2 Hz.',
  },
  {
    id: 3,
    question: 'Write the Doppler formulas for a moving source with a stationary receiver.',
    answer:
      "When the source approaches a stationary receiver at speed v_s, f' = f₀ · v / (v − v_s). When the source recedes at speed v_s, f' = f₀ · v / (v + v_s), where f₀ is the rest source frequency and v is the speed of sound in air.",
  },
  {
    id: 4,
    question: 'Why is 1/f\' plotted against cart speed v_s instead of only f\' against v_s?',
    answer:
      "Although f' versus v_s is slightly curved (hyperbolic), its reciprocal 1/f' = 1/f₀ ∓ v_s / (f₀ · v) is strictly linear in v_s. Plotting 1/f' against v_s yields exact straight lines whose slope magnitude |m| = 1 / (f₀ · v) gives the speed of sound directly as v = 1 / (f₀ · |m|).",
  },
  {
    id: 5,
    question: 'Does the physical wavelength of sound in air change when the source moves?',
    answer:
      'Yes. When the source moves toward the receiver, it chases each emitted wavefront before emitting the next, shortening the wavelength in front of it to λ\' = (v − v_s) / f₀. Behind a receding source, the wavelength stretches to λ\' = (v + v_s) / f₀, while the wave speed v in air stays unchanged.',
  },
  {
    id: 6,
    question: 'Is the frequency shift identical if the receiver moves at speed v_o while the source stays at rest?',
    answer:
      "Not exactly identical, though very close for v_o << v. For a moving receiver, f' = f₀ · (v ± v_o) / v, which is strictly linear in v_o; for a moving source, f' = f₀ · v / (v ∓ v_s). The two differ by second-order terms of order (v_s / v)².",
  },
  {
    id: 7,
    question: 'How does room temperature affect the measured speed of sound in air?',
    answer:
      'The speed of sound in dry air increases with temperature according to v ≈ 331.3 + 0.606 · T(°C) m/s. At room temperature (20 °C), v is approximately 343 m/s.',
  },
  {
    id: 8,
    question: 'What happens to the observed frequency if the cart moves perpendicular to the line joining transmitter and receiver?',
    answer:
      'For classical acoustic waves at purely transverse motion (90° to the line of sight), the radial velocity component along the line joining source and receiver is zero, so the first-order acoustic Doppler shift vanishes and f\' equals f₀.',
  },
];

export const DOPPLER_REPORT: LabReportContent = {
  objective: DOPPLER_TEXTS.objective,
  theory: [
    'When an ultrasonic transmitter emitting sound waves of rest frequency f₀ moves at uniform speed v_s along a straight track toward a stationary receiver, each successive wave crest is emitted closer to the previous one. The wavelength in air is compressed to λ\' = (v − v_s) / f₀, raising the observed frequency to f\' = f₀ · v / (v − v_s).',
    'When the transmitter moves away from the stationary receiver at speed v_s, the wavelength stretches to λ\' = (v + v_s) / f₀, lowering the observed frequency to f\' = f₀ · v / (v + v_s).',
    'Taking reciprocals gives the exact linear relation 1/f\' = 1/f₀ − v_s / (f₀ · v) for approach and 1/f\' = 1/f₀ + v_s / (f₀ · v) for recession. Therefore, the slope magnitude |m| of the 1/f\' versus v_s straight line directly yields the speed of sound v = 1 / (f₀ · |m|).',
  ],
  formula: "f' = f₀ · v / (v ∓ v_s)   |   1/f' = 1/f₀ ∓ v_s / (f₀ · v)   ⇒   v = 1 / (f₀ · |slope|)",
  apparatus: [
    '40 kHz piezoelectric ultrasonic transmitter mounted on a motorized low-friction cart',
    'Graduated linear track (120 cm scale with 1.00 m timing zone)',
    'Variable DC motor speed controller with Forward (Approaching) and Reverse (Receding) switch',
    'Stationary 40 kHz ultrasonic receiver coaxially aligned at the track end',
    'High-resolution digital frequency counter (0.1 Hz resolution)',
    'Digital stopwatch / optical photogate timer to verify cart speed v_s = d / t',
  ],
  procedure: [
    'Mount the ultrasonic transmitter squarely on the motorized cart and align the stationary receiver coaxially at the far end of the level track.',
    'Switch ON the transmitter and frequency counter while the cart is stationary (v_s = 0) and confirm the rest frequency f₀.',
    'Select Approaching motion, set a low cart speed v_s, and start the cart drive across the 1.00 m timing zone.',
    'Record the travel time t (verifying v_s = d / t) and the steady shifted frequency f\' displayed on the digital counter.',
    'Repeat approaching measurements for at least 3 distinct cart speeds, avoiding duplicate speed settings.',
    'Reverse the cart direction to Receding and record observed frequencies f\' across several speeds.',
    'Plot f\' versus v_s for approaching and receding runs, and plot the linearized graph 1/f\' (µs) versus v_s (m/s).',
    'Compute the speed of sound v from the 1/f\' versus v_s straight-line slope and compare with the standard room-temperature value for air to determine percentage error.',
  ],
  discussion: [
    'Observed frequency increases linearly (to first order) with approaching cart speed and decreases symmetrically with receding speed.',
    'The reciprocal plot 1/f\' versus v_s produces two crisp straight lines meeting at the rest period 1/f₀ on the y-axis, providing a direct graphical determination of the speed of sound in air.',
    'Small discrepancies from the reference speed at 20 °C arise from ambient temperature variations, counter quantization, and slight cart speed fluctuations.',
  ],
  precautions: DOPPLER_TEXTS.precautions,
};
