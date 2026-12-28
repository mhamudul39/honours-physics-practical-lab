import type { ExperimentLearningGuide } from '../guideShared';

const dielectricCapacitorGuide: ExperimentLearningGuide = {
  instruments: [
    {
      id: 'dc-plates',
      partKey: 'parallelPlates',
      banglaName: 'Parallel-Plate Capacitor Assembly',
      englishName: 'Parallel-Plate Capacitor Assembly',
      whatItDoes:
        'Holds two precision-machined circular metal plates (diameter D, area A = πD²/4) parallel to each other on an insulated mounting rail to form a variable-gap capacitor.',
      howToUse:
        'Measure the plate diameter D with Vernier calipers, ensure both plates face each other strictly parallel, and keep hands clear of the plates during capacitance readings.',
      commonMistakes:
        'Allowing one plate to tilt slightly or leaving dust/moisture on the brass faces, which distorts the effective plate spacing.',
      beforeStarting:
        'Wipe both plate faces gently with a dry lint-free cloth and verify the insulating supports are firm and clean.',
    },
    {
      id: 'dc-slab',
      partKey: 'dielectricSlab',
      banglaName: 'Dielectric Material Slab',
      englishName: 'Dielectric Material Slab',
      whatItDoes:
        'Solid insulating sheet (such as Bakelite, Acrylic/PMMA, Crown Glass, or Teflon) inserted between the plates to polarize under the electric field and multiply capacitance by K.',
      howToUse:
        'Slide the uniform slab gently between the plates at the exact separation d matching its thickness so no air gap remains between the slab and metal surfaces.',
      commonMistakes:
        'Leaving an air pocket alongside the slab or mixing slabs of different materials within the same series of readings.',
      beforeStarting:
        'Check that the slab is clean, dry, flat, and slightly wider than the plate diameter so it covers the entire active plate area A.',
    },
    {
      id: 'dc-micrometer',
      partKey: 'micrometer',
      banglaName: 'Micrometer Screw Gauge',
      englishName: 'Micrometer Screw Gauge',
      whatItDoes:
        'Measures and controls the plate separation d (and matching dielectric slab thickness) accurately to 0.01 mm so 1/d can be computed precisely.',
      howToUse:
        'Turn the thimble smoothly to set the desired separation d (1.00 to 6.00 mm), reading main-scale millimetres plus circular-scale hundredths.',
      commonMistakes:
        'Forgetting to correct for micrometer zero error or clamping a brittle glass slab too tightly between the plates.',
      beforeStarting:
        'Verify zero alignment when the plates gently touch and confirm the micrometer spindle moves smoothly without backlash.',
    },
    {
      id: 'dc-lcr',
      partKey: 'lcrMeter',
      banglaName: 'Digital LCR / Capacitance Meter',
      englishName: 'Digital LCR / Capacitance Meter',
      whatItDoes:
        'Measures small capacitances in picofarads (pF) for both the air-filled capacitor (C₀) and dielectric-filled capacitor (C) using a low-voltage AC test signal.',
      howToUse:
        'Switch meter Power ON, select the picofarad (pF) capacitance range, zero out stray lead capacitance with open leads, and read C₀ and C once the display settles.',
      commonMistakes:
        'Reading capacitance while touching the bare leads (body capacitance adds several pF) or failing to subtract stray lead capacitance.',
      beforeStarting:
        'Keep the meter Power OFF while wiring short coaxial leads to the two capacitor terminals, then switch ON to begin.',
    },
  ],
  steps: [
    {
      stepNumber: 1,
      title: 'Measure plate diameter D and area A',
      instruction:
        'Use Vernier calipers across two perpendicular diameters of the circular capacitor plates to find mean diameter D (in metres) and calculate plate area A = π(D/2)².',
      highlightPartKey: 'parallelPlates',
    },
    {
      stepNumber: 2,
      title: 'Check micrometer zero and plate parallelism',
      instruction:
        'Clean both metal plates, bring them gently into contact to verify micrometer zero alignment, and confirm that the plates stay strictly parallel across the entire surface.',
      highlightPartKey: 'micrometer',
    },
    {
      stepNumber: 3,
      title: 'Connect short leads and switch LCR meter ON',
      instruction:
        'Connect the capacitor terminals to the digital LCR/capacitance meter using short shielded leads, switch the meter Power ON, select the pF range, and zero stray lead capacitance.',
      simulationNote: 'Switch LCR Meter Power ON below to energize the display.',
      highlightPartKey: 'lcrMeter',
    },
    {
      stepNumber: 4,
      title: 'Measure air-gap capacitance C₀ at separation d',
      instruction:
        'With the dielectric slab completely removed (air gap), set the micrometer to a chosen separation d (e.g., 1.50 mm or 2.00 mm), keep your hands away from the plates, and record C₀ (pF).',
      simulationNote: 'Keep the slab removed (Air Gap), set d, and capture Air C₀.',
      highlightPartKey: 'parallelPlates',
    },
    {
      stepNumber: 5,
      title: 'Insert dielectric slab and measure C at the same d',
      instruction:
        'Without changing the plate separation d or plate area A, slide the uniform dielectric slab snugly between the plates so it fills the gap completely, and record the new capacitance C (pF).',
      simulationNote: 'Insert the dielectric slab at the same d, capture Dielectric C, and add the paired row.',
      highlightPartKey: 'dielectricSlab',
    },
    {
      stepNumber: 6,
      title: 'Repeat across 4–5 distinct plate separations d',
      instruction:
        'Adjust the micrometer to at least 4–5 distinct separations (for example 1.50, 2.00, 3.00, 4.00, and 5.00 mm) using matched-thickness slabs of the same material, recording paired (C₀, C) readings at each separation.',
      simulationNote: 'Record paired (C₀, C) readings at 3 or more distinct separations d.',
      highlightPartKey: 'micrometer',
    },
    {
      stepNumber: 7,
      title: 'Plot C and C₀ versus 1/d and determine K',
      instruction:
        'Compute 1/d (m⁻¹) and K = C / C₀ for every row. Plot both C₀ (air) and C (dielectric) against 1/d on the same axes, determine their slopes m₀ = ε₀ A and m = K ε₀ A, and verify K = m / m₀.',
      simulationNote: 'Inspect the dual straight lines on the C vs 1/d graph and step-by-step calculation below.',
      highlightPartKey: 'lcrMeter',
    },
    {
      stepNumber: 8,
      title: 'Compare K against the dielectric table and power OFF',
      instruction:
        'Compare your mean dimensionless dielectric constant K with standard handbook values (Teflon ≈ 2.1, Acrylic ≈ 3.2, Bakelite ≈ 4.8, Crown Glass ≈ 6.5), evaluate percentage error, and switch the LCR meter OFF.',
      highlightPartKey: 'dielectricSlab',
    },
  ],
};

export default dielectricCapacitorGuide;
