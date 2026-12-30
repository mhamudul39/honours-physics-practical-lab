import type { LabReportContent, VivaItem } from '../sharedTexts';

export const LINEAR_EXPANSION_TEXTS = {
  title: 'Coefficient of Linear Expansion',
  subtitle: 'Steam Jacket · Micrometer / Spherometer · α = ΔL / (L₀·ΔT)',
  objective:
    'Measure the linear thermal expansion (ΔL) of a metal rod (Copper, Brass, Iron, or Aluminium) heated inside a steam jacket using a micrometer screw or spherometer, plot ΔL against temperature rise ΔT, and determine the coefficient of linear expansion (α) from the graph slope.',
  apparatusHeading: 'Apparatus Setup (Steam Jacket, Metal Rod & Micrometer / Spherometer)',
  tableHeading: 'Observation Table (Thermal Expansion Readings)',
  vivaHeading: 'Viva Questions & Answers (Coefficient of Linear Expansion)',
  addReadingButton: 'Add Reading',
  printReportButton: 'Download PDF Report',
};

export const LINEAR_EXPANSION_VIVA: VivaItem[] = [
  {
    id: 1,
    question: 'What is the coefficient of linear expansion (α) of a solid?',
    answer:
      'The coefficient of linear expansion α is the fractional increase in length of a solid rod per degree Celsius (or kelvin) rise in temperature: α = ΔL / (L₀ · ΔT). Its SI unit is K⁻¹ or °C⁻¹.',
  },
  {
    id: 2,
    question: 'Why must we wait for a steady temperature before measuring the expansion ΔL?',
    answer:
      'While steam or hot water is still warming the jacket, the rod has not yet reached thermal equilibrium with the thermometer. Recording ΔL early underestimates the true expansion and bends the ΔL vs ΔT line downward.',
  },
  {
    id: 3,
    question: 'Why is a micrometer screw or spherometer used instead of an ordinary metre scale to measure ΔL?',
    answer:
      'For a 1 metre metal rod heated by 75°C, the total expansion is only about 0.9 to 1.7 mm. An ordinary scale (least count 1 mm) cannot measure this accurately, whereas a micrometer screw or spherometer (least count 0.01 mm) resolves tiny length changes cleanly.',
  },
  {
    id: 4,
    question: 'Why should we back off the micrometer screw before heating the metal rod?',
    answer:
      'If the screw tip remains pressed tightly against the rod while it heats up, the expanding metal will push against the rigid frame, bend the rod, or damage the fine micrometer threads. Always back off the screw first, then bring it gently into light contact after steady temperature is reached.',
  },
  {
    id: 5,
    question: 'How does an electrical contact indicator (lamp or bell) improve accuracy in Pullinger’s apparatus?',
    answer:
      'By wiring a low-voltage cell and indicator lamp across the rod and micrometer tip, the lamp lights at the exact instant of gentle metallic touch without compressing the rod or introducing hand-pressure errors.',
  },
  {
    id: 6,
    question: 'How is α obtained from the ΔL versus ΔT graph, and why is the slope method better than a single reading?',
    answer:
      'Since ΔL = (α · L₀) · ΔT, plotting ΔL on the vertical axis against ΔT on the horizontal axis yields a straight line of slope m = d(ΔL)/d(ΔT) = α · L₀, so α = m / L₀. Using the best-fit slope across multiple temperatures averages out random errors and cancels any fixed zero-offset error in the screw.',
  },
  {
    id: 7,
    question: 'How are linear (α), superficial (β), and cubical (γ) expansion coefficients related for an isotropic solid?',
    answer:
      'For a uniform isotropic metal, area expands at twice the linear rate and volume expands at three times the linear rate: β ≈ 2α and γ ≈ 3α, or α : β : γ = 1 : 2 : 3.',
  },
  {
    id: 8,
    question: 'What is backlash error in a micrometer screw or spherometer, and how do you avoid it?',
    answer:
      'Backlash error is the slight play between worn screw threads when rotation direction is reversed. To avoid it, always approach the rod contact point by turning the screw smoothly in the same direction (inward) without oscillating back and forth.',
  },
];

export const LINEAR_EXPANSION_REPORT: LabReportContent = {
  objective:
    'To determine the coefficient of linear expansion (α) of a metal rod (Copper, Brass, Iron, or Aluminium) by measuring its expansion ΔL at steady temperature rises ΔT inside a steam jacket using a micrometer screw or spherometer.',
  theory: [
    'When a solid metal rod of initial length L₀ at room temperature T₁ is heated uniformly to a higher steady temperature T₂ (temperature rise ΔT = T₂ − T₁), the increased thermal vibration of atoms increases the mean interatomic spacing, causing the rod to lengthen by ΔL.',
    'Over ordinary laboratory temperature ranges, the linear expansion ΔL is directly proportional to both the original length L₀ and the temperature rise ΔT: ΔL = α · L₀ · ΔT, where α is the coefficient of linear expansion of the metal (in °C⁻¹ or K⁻¹).',
    'Rearranging gives α = ΔL / (L₀ · ΔT). Plotting measured expansion ΔL against temperature rise ΔT gives a straight line through the origin with slope m = d(ΔL)/d(ΔT) = α · L₀. Dividing the graph slope by the original rod length L₀ yields α cleanly and eliminates constant zero-offset errors.',
  ],
  formula: 'α = ΔL / (L₀ · ΔT)  |  Slope m = d(ΔL)/d(ΔT)  |  α = m / L₀',
  apparatus: [
    'Pullinger’s steam jacket apparatus enclosing a uniform metal test rod (Copper, Brass, Iron, or Aluminium) with one fixed end and one free expanding end',
    'Precision micrometer screw head or spherometer (least count 0.01 mm) mounted rigidly on the frame at the free end of the rod',
    'Low-voltage electrical contact indicator circuit (lamp/buzzer) to detect gentle metallic touch cleanly',
    'Steam generator / controlled hot-water circulator with rubber inlet and condensate outlet tubes',
    'Two calibrated 0–110°C laboratory thermometers inserted into the steam jacket ports and a metre scale for measuring initial rod length L₀',
  ],
  procedure: [
    'Measure the initial length L₀ of the clean, dry metal rod at room temperature using a metre scale (repeat 3 times and take the mean).',
    'Mount the rod inside the cylindrical steam jacket with one end seated firmly against the fixed stop and the other end free to expand.',
    'Record the initial steady room temperature T₁ from the jacket thermometer and note the least count (0.01 mm) of the micrometer screw or spherometer.',
    'Turn the micrometer or spherometer screw gently until the contact indicator just lights up at room temperature T₁, record the zero reference reading, and then back the screw out safely so the rod can expand freely.',
    'Pass controlled hot water or continuous steam through the jacket and watch the thermometer rise. Wait until the thermometer holds a completely steady temperature T₂ for at least 2–3 minutes.',
    'Advance the micrometer or spherometer screw smoothly in one direction until the contact indicator lights up cleanly without forcing the screw; record the expansion ΔL (mm) and temperature rise ΔT = T₂ − T₁.',
    'Repeat for at least 3 to 5 different steady temperatures up to the steam point (100°C), backing off the screw before each heating step.',
    'Plot expansion ΔL (mm) against temperature rise ΔT (°C), find the best-fit straight-line slope m = d(ΔL)/d(ΔT), calculate α = m / L₀, and determine the percentage error against the standard coefficient for the chosen metal.',
  ],
  discussion: [
    'The measured observations lie tightly along a straight line passing through the origin on the ΔL versus ΔT graph, directly confirming Hooke-like linear thermal expansion ΔL = α·L₀·ΔT.',
    'Computing α from the best-fit slope m = d(ΔL)/d(ΔT) averages out small reading scatter (±0.01 mm micrometer least count and thermometer parallax) and removes any constant zero-offset error at room temperature.',
    'Waiting for thermal equilibrium before advancing the screw—and using gentle electrical contact detection—prevents both thermal lag under-readings and mechanical compression of the rod end.',
  ],
  precautions: [
    'WAIT FOR STEADY TEMPERATURE: Never measure ΔL while the jacket temperature is still climbing; wait until the thermometer stays completely steady so the entire metal rod reaches uniform temperature.',
    'DO NOT TOUCH THE HOT ROD OR STEAM JACKET: Steam at 100°C and the heated metal rod can cause severe burns. Always handle hot fittings with heat-proof cloth or tongs and keep hands away from the steam exhaust.',
    'Back off the micrometer or spherometer screw well before increasing the temperature so the expanding rod is never jammed against the screw tip.',
    'Turn the micrometer or spherometer screw gently in a single direction up to light electrical contact only—avoid reversing back and forth (backlash error) and never over-tighten.',
    'Ensure the fixed end of the rod rests squarely against the solid stop and does not slip during heating.',
    'Keep the steam jacket condensate drain clear so water does not pool unevenly around the rod, and read all thermometers and circular scales at eye level.',
  ],
};
