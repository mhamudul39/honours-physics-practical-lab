import type { LabReportContent, VivaItem } from '../sharedTexts';

export const CUBIC_LATTICE_TEXTS = {
  title: 'Crystal Structure and Cubic Lattice',
  objective:
    'To study Simple Cubic (SC), Body-Centered Cubic (BCC), and Face-Centered Cubic (FCC) crystal unit cells, verify the hard-sphere lattice parameter relations a(r), compute unit cell volume a³, atomic packing factor (APF), and theoretical density ρ = Z·M / (N_A·a³), and verify the linear relation between density ρ and 1/a³.',
  formulaBanner: 'SC: a = 2r (Z=1)  |  BCC: a = 4r/√3 (Z=2)  |  FCC: a = 4r/√2 (Z=4)  |  ρ = Z·M / (N_A·a³)',
};

export const CUBIC_LATTICE_PRECAUTIONS: string[] = [
  'Count corner, face-centered, and body-centered atoms carefully with their exact fractional unit-cell sharing weights (1/8 for corners, 1/2 for faces, 1 for body center) to obtain Z = 1 (SC), 2 (BCC), or 4 (FCC).',
  'Convert lattice parameter a consistently from Ångströms (1 Å = 10⁻⁸ cm = 0.1 nm) before computing volume a³ in cm³ or nm³ so density ρ comes out accurately in g/cm³.',
  'Keep the crystal structure (Z) and molar mass (M) fixed across a measurement series while varying atomic radius r so the ρ vs 1/a³ graph isolates the exact slope Z·M / N_A.',
  'Distinguish the close-packed atomic contact direction for each Bravais lattice: cube edge for SC (a = 2r), body diagonal for BCC (√3 a = 4r), and face diagonal for FCC (√2 a = 4r).',
  'Record at least three distinct atomic radii—including the reference metal’s standard atomic radius—to verify both the linear slope and the handbook crystal density.',
];

export const CUBIC_LATTICE_REPORT: LabReportContent = {
  objective: CUBIC_LATTICE_TEXTS.objective,
  apparatus: [
    '3D crystallographic unit-cell models for Simple Cubic (SC), Body-Centered Cubic (BCC), and Face-Centered Cubic (FCC) lattices',
    'Digital crystallographic parameter & density analyzer (atomic radius r in Å, molar mass M in g/mol)',
    'Reference elemental metal crystal datasheet (Cu, Al, α-Fe, W, α-Po)',
    'Scientific calculator and plotting worksheet',
  ],
  theory: [
    'Crystalline metals and solids are built by periodic repetition of a cubic unit cell of edge length (lattice parameter) a. Treating atoms as rigid contacting spheres of radius r determines a directly from the close-packed direction of each Bravais lattice.',
    'In Simple Cubic (SC), atoms touch along the cube edge so a = 2r, with Z = 8 × (1/8) = 1 atom per cell and Atomic Packing Factor APF = (1 · 4πr³/3) / (2r)³ = π/6 ≈ 52.36%.',
    'In Body-Centered Cubic (BCC), atoms touch along the body diagonal of length √3·a = 4r, giving a = 4r/√3, Z = 8×(1/8) + 1 = 2 atoms per cell, and APF = √3·π/8 ≈ 68.02%.',
    'In Face-Centered Cubic (FCC), atoms touch along the face diagonal of length √2·a = 4r, giving a = 4r/√2, Z = 8×(1/8) + 6×(1/2) = 4 atoms per cell, and APF = √2·π/6 ≈ 74.05% (the densest sphere packing in 3D).',
    'The theoretical crystal density is the mass of Z atoms divided by the unit-cell volume: ρ = (Z · M) / (N_A · a³), where M is the molar mass (g/mol) and N_A = 6.02214 × 10²³ mol⁻¹. Plotting ρ (g/cm³) against 1/a³ (nm⁻³) yields a straight line of slope Z·M / 602.214.',
  ],
  formula: 'a_SC = 2r,   a_BCC = 4r/√3,   a_FCC = 4r/√2,   ρ = Z·M / (N_A·a³),   APF = Z·(4/3)πr³ / a³',
  procedure: [
    'Inspect the 3D cubic lattice model and verify the atomic positions and sharing fractions for SC (Z = 1), BCC (Z = 2), or FCC (Z = 4).',
    'Select a cubic crystal structure and element preset (such as Copper FCC, α-Iron BCC, or α-Polonium SC) and switch ON the Lattice Parameter Analyzer.',
    'Start at the reference element’s atomic radius r (e.g., 1.278 Å for Cu) and record lattice parameter a (Å), unit-cell volume a³ (Å³), 1/a³ (nm⁻³), density ρ (g/cm³), and APF.',
    'Vary the atomic radius r across at least three to five distinct values while keeping the lattice type Z and molar mass M fixed, recording each complete crystallographic row.',
    'Examine the live graph of Density ρ (g/cm³) versus reciprocal cell volume 1/a³ (nm⁻³) and confirm a straight line through the origin.',
    'Recover the effective atoms per unit cell Z_exp = Slope × 602.214 / M, verify the Atomic Packing Factor APF, and compare the reference-radius density against the handbook metal density.',
  ],
  precautions: CUBIC_LATTICE_PRECAUTIONS,
  discussion: [
    'The hard-sphere cubic unit-cell models confirm the exact geometric packing hierarchy SC (52.36%) < BCC (68.02%) < FCC (74.05%). Plotting crystal density ρ against reciprocal unit-cell volume 1/a³ produces a strict linear relationship through the origin whose slope accurately recovers the effective atoms per cell Z and reproduces handbook metal densities.',
  ],
};

export const CUBIC_LATTICE_VIVA: VivaItem[] = [
  {
    id: 1,
    question: 'How many effective atoms (Z) belong to one SC, BCC, and FCC unit cell?',
    answer:
      'SC has Z = 8 × (1/8) = 1 atom; BCC has Z = 8 × (1/8) + 1 = 2 atoms; FCC has Z = 8 × (1/8) + 6 × (1/2) = 4 atoms per unit cell.',
  },
  {
    id: 2,
    question: 'Along which crystallographic direction do hard-sphere atoms touch in SC, BCC, and FCC crystals?',
    answer:
      'In SC atoms touch along the cube edge ⟨100⟩ (a = 2r); in BCC along the body diagonal ⟨111⟩ (√3 a = 4r); in FCC along the face diagonal ⟨110⟩ (√2 a = 4r).',
  },
  {
    id: 3,
    question: 'Define Atomic Packing Factor (APF) and state its exact values for SC, BCC, and FCC.',
    answer:
      'APF is the fraction of unit-cell volume occupied by atoms: APF = Z·(4/3)πr³ / a³. Its exact geometric values are independent of atomic radius r: SC = 52.36%, BCC = 68.02%, and FCC = 74.05%.',
  },
  {
    id: 4,
    question: 'Why does α-Polonium have a much lower packing factor than Copper or Iron?',
    answer:
      'Polonium crystallizes in the Simple Cubic (SC) lattice with coordination number 6 and large empty central voids (APF = 52.4%), whereas Iron (BCC, CN = 8) and Copper (FCC, CN = 12) pack atoms much more tightly.',
  },
  {
    id: 5,
    question: 'Why is density ρ strictly proportional to 1/a³ for a given crystal structure and molar mass?',
    answer:
      'From ρ = Z·M / (N_A·a³), the mass inside every unit cell (Z·M / N_A) is fixed when Z and M are constant, so density varies linearly with reciprocal cell volume 1/a³.',
  },
  {
    id: 6,
    question: 'What is the coordination number (number of nearest neighbors) for SC, BCC, and FCC?',
    answer:
      'The coordination numbers are 6 for Simple Cubic (SC), 8 for Body-Centered Cubic (BCC), and 12 for Face-Centered Cubic (FCC).',
  },
  {
    id: 7,
    question: 'Why can experimental bulk metal density differ slightly from the ideal X-ray lattice density ρ = ZM/(N_A a³)?',
    answer:
      'Real crystals contain point defects (vacancies), grain boundaries, impurities, and thermal expansion, which typically make the macroscopic bulk density slightly lower (by 0.1%–0.5%) than the ideal defect-free lattice density.',
  },
  {
    id: 8,
    question: 'How does iron’s unit-cell volume change if it transforms from BCC (α-Fe) to FCC (γ-Fe) at constant atomic radius?',
    answer:
      'FCC has a higher packing fraction (74.05% vs 68.02%), so the volume per atom decreases by roughly 8.1% and the density increases when iron transforms from BCC to the closer-packed FCC structure.',
  },
];
