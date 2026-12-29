import type { ExperimentLearningGuide } from '../guideShared';

const cubicLatticeGuide: ExperimentLearningGuide = {
  instruments: [
    {
      id: 'cl-cell',
      partKey: 'cell',
      banglaName: '3D Cubic Unit-Cell Lattice Model (SC / BCC / FCC)',
      englishName: '3D Cubic Unit-Cell Lattice Model (SC / BCC / FCC)',
      whatItDoes:
        'Shows corner, body-centered, and face-centered atomic sites inside a single cubic unit cell so effective atoms Z (1, 2, or 4) can be verified visually.',
      howToUse:
        'Count fractional site occupancy: 8 corners × 1/8 = 1 (SC), + 1 body center = 2 (BCC), or + 6 face centers × 1/2 = 4 (FCC).',
      commonMistakes:
        'Counting all 8 corner atoms as whole atoms instead of applying the 1/8 sharing weight across adjacent cells.',
      beforeStarting:
        'Identify which Bravais lattice (SC, BCC, or FCC) corresponds to the chosen metal specimen.',
    },
    {
      id: 'cl-diagonal',
      partKey: 'diagonal',
      banglaName: 'Close-Packed Contact Diagonal & Edge Gauge',
      englishName: 'Close-Packed Contact Diagonal & Edge Gauge',
      whatItDoes:
        'Highlights the exact crystallographic direction where hard-sphere atoms touch to link atomic radius r with lattice edge a.',
      howToUse:
        'Apply a = 2r along the edge for SC, a = 4r/√3 along the body diagonal for BCC, and a = 4r/√2 along the face diagonal for FCC.',
      commonMistakes:
        'Using the face-diagonal formula (FCC) for a BCC lattice or forgetting the √3 / √2 geometric factor.',
      beforeStarting:
        'Verify the highlighted dashed contact vector inside the 3D unit cell diagram.',
    },
    {
      id: 'cl-caliper',
      partKey: 'caliper',
      banglaName: 'Atomic Radius (r) & Molar Mass (M) Selector',
      englishName: 'Atomic Radius (r) & Molar Mass (M) Selector',
      whatItDoes:
        'Configures atomic radius r (in Å) and elemental molar mass M (in g/mol) for real cubic elements such as Cu, Al, α-Fe, W, and α-Po.',
      howToUse:
        'Select a reference metal preset to lock structure Z and molar mass M, then step atomic radius r across multiple values.',
      commonMistakes:
        'Mixing Ångströms (10⁻⁸ cm) and nanometers (10⁻⁷ cm) without converting volume a³ consistently to cm³.',
      beforeStarting:
        'Note the reference element’s atomic radius r and molar mass M before energizing the analyzer.',
    },
    {
      id: 'cl-analyzer',
      partKey: 'analyzer',
      banglaName: 'Digital Crystallographic Density & APF Analyzer',
      englishName: 'Digital Crystallographic Density & APF Analyzer',
      whatItDoes:
        'Computes lattice parameter a (Å), cell volume a³ (Å³), reciprocal volume 1/a³ (nm⁻³), density ρ = Z·M/(N_A·a³), and Atomic Packing Factor (APF).',
      howToUse:
        'Switch the analyzer ON to read all derived crystallographic quantities and record each radius point into the table.',
      commonMistakes:
        'Expecting APF to change with atomic radius r—APF depends solely on lattice geometry (52.4% SC, 68.0% BCC, 74.0% FCC).',
      beforeStarting:
        'Keep the analyzer Power OFF until the crystal structure and reference element are selected.',
    },
  ],
  steps: [
    {
      stepNumber: 1,
      title: 'Inspect the 3D cubic unit cell and count effective atoms Z',
      instruction:
        'Examine the 3D crystal model with Analyzer Power OFF and verify how corner (1/8), face (1/2), and center (1) atoms give Z = 1 (SC), Z = 2 (BCC), or Z = 4 (FCC).',
      highlightPartKey: 'cell',
    },
    {
      stepNumber: 2,
      title: 'Select cubic structure & reference metal preset',
      instruction:
        'Choose SC, BCC, or FCC along with a reference element preset (e.g., Copper FCC, α-Iron BCC, or α-Polonium SC) to set molar mass M and starting atomic radius r.',
      simulationNote: 'Pick a crystal preset below and verify its close-packed contact formula.',
      highlightPartKey: 'diagonal',
    },
    {
      stepNumber: 3,
      title: 'Switch Lattice Analyzer ON and record reference radius r',
      instruction:
        'Switch ON the crystallographic analyzer and record a (Å), a³ (Å³), 1/a³ (nm⁻³), theoretical density ρ (g/cm³), and APF at the reference radius.',
      simulationNote: 'Toggle Lattice Analyzer ON and click Record Reading.',
      highlightPartKey: 'analyzer',
    },
    {
      stepNumber: 4,
      title: 'Sweep atomic radius r across 3 to 5 distinct values',
      instruction:
        'Vary atomic radius r while keeping crystal structure Z and molar mass M constant, recording each row to map how ρ scales with 1/a³.',
      simulationNote: 'Adjust r using the slider or +0.10 Å button and record ≥ 3 distinct radii.',
      highlightPartKey: 'caliper',
    },
    {
      stepNumber: 5,
      title: 'Analyze ρ vs 1/a³ graph and verify Z, APF & density',
      instruction:
        'Check the straight-line slope of ρ vs 1/a³, recover Z_exp = Slope × 602.214 / M, verify APF against exact sphere-packing theory, and compare ρ with handbook density.',
      highlightPartKey: 'analyzer',
    },
  ],
};

export default cubicLatticeGuide;
