import type { ExperimentLearningGuide } from '../guideShared';

const guide: ExperimentLearningGuide = {
  instruments: [
    {
      id: 'sp-retort-stand',
      partKey: 'retortStand',
      banglaName: 'Rigid Retort Stand & Bosshead Clamp',
      englishName: 'Rigid Retort Stand & Bosshead Clamp',
      whatItDoes:
        'Suspends the upper hook of the helical spring from a firm stationary support so vertical oscillation energy is not lost to frame sway.',
      howToUse:
        'Tighten the bosshead clamp firmly and place the stand base flat on a sturdy bench before hanging slotted masses.',
      commonMistakes:
        'Leaving the clamp loose so the horizontal rod wobbles during vertical oscillations.',
      beforeStarting:
        'Verify that the vertical rod is straight and the clamp holds the spring hook securely.',
    },
    {
      id: 'sp-helical-spring',
      partKey: 'helicalSpring',
      banglaName: 'Vertical Helical Steel Spring',
      englishName: 'Vertical Helical Steel Spring',
      whatItDoes:
        'Provides a linear Hookean restoring force F = −k Δy and adds its own effective moving mass m_eff (theoretically one-third of its mass) to the oscillating load.',
      howToUse:
        'Pull the hanging mass straight down by a small vertical amplitude (1–2 cm) and release cleanly so the spring oscillates strictly along the vertical axis.',
      commonMistakes:
        'Exceeding the elastic limit with overly heavy loads or giving the mass a sideways push that mixes pendulum swinging with vertical SHM.',
      beforeStarting:
        'Inspect the coils to ensure the spring hangs freely without tangles or permanent stretching.',
    },
    {
      id: 'sp-slotted-masses',
      partKey: 'slottedMasses',
      banglaName: 'Weight Hanger, Pointer & Slotted Masses',
      englishName: 'Weight Hanger, Pointer & Slotted Masses',
      whatItDoes:
        'Applies known hanging masses m (in grams, converted to kg) and carries a sharp horizontal pointer to mark passes across the equilibrium level.',
      howToUse:
        'Add slotted masses gently onto the hanger pan and always include the hanger mass when recording total added mass m.',
      commonMistakes:
        'Forgetting to include the hanger mass in m or dropping slotted discs abruptly onto the hanger.',
      beforeStarting:
        'Check the stamped mass of the hanger and each slotted weight before starting the trials.',
    },
    {
      id: 'sp-vertical-scale',
      partKey: 'verticalScale',
      banglaName: 'Vertical Millimeter Scale',
      englishName: 'Vertical Millimeter Scale',
      whatItDoes:
        'Provides a fixed reference mark opposite the static equilibrium pointer position so you can start and stop the stopwatch cleanly at maximum speed.',
      howToUse:
        'Align your eye horizontally with the pointer tip at static equilibrium to avoid parallax when counting complete cycles.',
      commonMistakes:
        'Timing oscillations at the turning points where motion momentarily stops instead of at the equilibrium mark.',
      beforeStarting:
        'Position the vertical scale close behind the pointer without letting the moving pointer rub against it.',
    },
    {
      id: 'sp-stopwatch',
      partKey: 'stopwatch',
      banglaName: 'Digital Stopwatch (LC = 0.01 s)',
      englishName: 'Digital Stopwatch (LC = 0.01 s)',
      whatItDoes:
        'Measures the total elapsed time t₂₀ for 20 complete vertical oscillations so period T = t₂₀ / 20 can be determined accurately.',
      howToUse:
        'Reset to 0.00 s, start on count zero as the pointer passes equilibrium moving downward, and stop on the 20th pass in the same direction.',
      commonMistakes:
        'Starting the count at 1 instead of 0 (timing only 19 cycles) or timing just 1 oscillation where reaction error dominates.',
      beforeStarting:
        'Confirm the stopwatch resets cleanly to 0.00 s and test its start/stop response.',
    },
  ],
  steps: [
    {
      stepNumber: 1,
      title: 'Clamp the helical spring rigidly on the retort stand',
      instruction:
        'Mount the upper end of the helical steel spring firmly on the horizontal clamp of the heavy retort stand so it hangs vertically without sway.',
      highlightPartKey: 'retortStand',
    },
    {
      stepNumber: 2,
      title: 'Position the vertical scale beside the pointer',
      instruction:
        'Place the vertical millimeter scale right behind the hanger pointer without touching it so the static equilibrium height is clearly visible.',
      highlightPartKey: 'verticalScale',
    },
    {
      stepNumber: 3,
      title: 'Attach the first known added mass m',
      instruction:
        'Place slotted masses on the weight hanger to set the first total added mass m (such as 50 g or 100 g) and let the system come to rest at static equilibrium.',
      highlightPartKey: 'slottedMasses',
    },
    {
      stepNumber: 4,
      title: 'Note the static equilibrium mark on the scale',
      instruction:
        'Read the steady pointer level opposite the vertical scale at eye level; this mark serves as the reference line for starting and stopping the stopwatch.',
      highlightPartKey: 'verticalScale',
    },
    {
      stepNumber: 5,
      title: 'Displace gently downward and release vertically',
      instruction:
        'Pull the hanger straight down by about 1–2 cm and release smoothly without any lateral push so the spring performs pure vertical simple harmonic motion.',
      highlightPartKey: 'helicalSpring',
    },
    {
      stepNumber: 6,
      title: 'Time 20 complete vertical oscillations with the stopwatch',
      instruction:
        'Start the stopwatch as the pointer crosses the equilibrium mark moving downward (count zero), count 20 complete oscillations, and stop accurately to record t₂₀.',
      highlightPartKey: 'stopwatch',
    },
    {
      stepNumber: 7,
      title: 'Calculate time period T and squared period T²',
      instruction:
        'Divide the 20-oscillation time by 20 to obtain T = t₂₀ / 20 (s), and compute T² (s²) for the corresponding added mass m (kg).',
      highlightPartKey: 'stopwatch',
    },
    {
      stepNumber: 8,
      title: 'Repeat across at least three distinct added masses',
      instruction:
        'Increase the slotted load across at least three distinct masses (for example 50 g, 150 g, 250 g, and 300 g) and record t₂₀, T, and T² for each load.',
      highlightPartKey: 'slottedMasses',
    },
    {
      stepNumber: 9,
      title: 'Plot T² vs m and compute spring constant k and effective mass m_eff',
      instruction:
        'Plot T² (s²) against added mass m (kg), determine the best-fit straight-line slope (4π²/k) and positive y-intercept b, then calculate k = 4π² / Slope (N/m) and m_eff = (b / Slope) × 1000 (g).',
      highlightPartKey: 'helicalSpring',
    },
  ],
};

export default guide;
