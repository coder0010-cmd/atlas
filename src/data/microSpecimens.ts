import type { MicroSpecimen } from '../types/atlas';

/**
 * Educational Microscopic Explorer specimens (Tissue -> Cell -> Organelle).
 * Clearly marked as simplified educational schematics, not raw electron micrographs.
 */
export const MICRO_SPECIMENS: MicroSpecimen[] = [
  {
    id: 'neuron',
    code: 'MIC-01',
    name: 'Multipolar Neuron',
    scaleLabel: '10–100 µm soma',
    system: 'nervous',
    category: 'Cell',
    accentHex: '#eab308',
    summary:
      'Electrically excitable neural cell integrating dendritic inputs and propagating action potentials along a myelinated axon.',
    structureNotes:
      'Depolarization initiated at the axon hillock propagates via saltatory conduction across nodes of Ranvier between insulating myelin segments.',
    keyComponents: [
      { name: 'Soma (Cell Body)', role: 'Houses nucleus, Nissl bodies (RER), and metabolic synthesis' },
      { name: 'Dendrites', role: 'Branched synaptic input arbor receiving graded potentials' },
      { name: 'Axon & Myelin Sheath', role: 'Rapid directional propagation of action potentials' },
      { name: 'Synaptic Terminals', role: 'Calcium-gated neurotransmitter vesicle release' },
    ],
    representationNote: 'Simplified 3D educational schematic illustrating canonical multipolar neuron topology.',
    reference: 'OpenStax Anatomy & Physiology 2e (§12.2)',
  },
  {
    id: 'cardiac-myocyte',
    code: 'MIC-02',
    name: 'Cardiac Myocyte & Intercalated Disc',
    scaleLabel: '10–20 µm diameter',
    system: 'circulatory',
    category: 'Cell',
    accentHex: '#f87171',
    summary:
      'Branched striated heart muscle cell electrically coupled to neighbors through gap junctions within intercalated discs.',
    structureNotes:
      'Abundant mitochondria supply continuous ATP for aerobic contraction; desmosomes withstand cyclic mechanical stress.',
    keyComponents: [
      { name: 'Myofibrils (Sarcomeres)', role: 'Actin–myosin contractile filament arrays' },
      { name: 'Intercalated Disc', role: 'Gap junctions & desmosomes synchronizing heartbeats' },
      { name: 'Dense Mitochondria', role: 'Continuous oxidative phosphorylation ATP supply' },
      { name: 'Central Nucleus', role: 'Typically single centrally positioned nucleus' },
    ],
    representationNote: 'Simplified educational schematic highlighting excitation-contraction coupling structures.',
    reference: 'OpenStax Anatomy & Physiology 2e (§19.2)',
  },
  {
    id: 'alveolus',
    code: 'MIC-03',
    name: 'Pulmonary Alveolar Sac',
    scaleLabel: '~200 µm diameter',
    system: 'respiratory',
    category: 'Tissue',
    accentHex: '#38bdf8',
    summary:
      'Thin-walled gas exchange chamber wrapped in a dense capillary plexus minimizing the diffusion barrier for O₂ and CO₂.',
    structureNotes:
      'Type I pneumocytes form the ultra-thin squamous exchange surface; Type II pneumocytes secrete pulmonary surfactant to reduce surface tension.',
    keyComponents: [
      { name: 'Type I Pneumocytes', role: 'Primary squamous epithelial diffusion barrier' },
      { name: 'Type II Pneumocytes', role: 'Surfactant synthesis preventing alveolar collapse' },
      { name: 'Capillary Plexus', role: 'Continuous perfusion linking air directly to hemoglobin' },
      { name: 'Alveolar Macrophages', role: 'Innate phagocytic clearance of inhaled particulates' },
    ],
    representationNote: 'Simplified educational schematic illustrating gas-exchange microarchitecture.',
    reference: 'OpenStax Anatomy & Physiology 2e (§22.1)',
  },
  {
    id: 'osteon',
    code: 'MIC-04',
    name: 'Compact Bone Osteon',
    scaleLabel: '100–400 µm diameter',
    system: 'skeletal',
    category: 'Tissue',
    accentHex: '#d6e2df',
    summary:
      'Cylindrical structural unit of cortical bone composed of concentric mineralized lamellae surrounding a neurovascular central canal.',
    structureNotes:
      'Alternating collagen fiber orientations across concentric lamellae resist both compressive and torsional loading.',
    keyComponents: [
      { name: 'Central (Haversian) Canal', role: 'Carries arterioles, venules, and nerve fibers' },
      { name: 'Concentric Lamellae', role: 'Mineralized collagen rings providing load strength' },
      { name: 'Osteocytes in Lacunae', role: 'Mechanosensory cells directing bone remodeling' },
      { name: 'Canaliculi', role: 'Micro-channels connecting osteocyte nutrient diffusion' },
    ],
    representationNote: 'Simplified cutaway schematic of a cortical Haversian osteon unit.',
    reference: 'OpenStax Anatomy & Physiology 2e (§6.3)',
  },
  {
    id: 'hepatic-lobule',
    code: 'MIC-05',
    name: 'Hepatic Lobule',
    scaleLabel: '~1–2 mm hexagonal unit',
    system: 'digestive',
    category: 'Tissue',
    accentHex: '#34d399',
    summary:
      'Hexagonal functional unit of the liver routing mixed portal-venous and hepatic-arterial blood through sinusoids toward a central vein.',
    structureNotes:
      'Portal triads at each hexagonal corner supply nutrient-rich portal blood, oxygenated arterial blood, and collect bile via counter-flowing canaliculi.',
    keyComponents: [
      { name: 'Central Vein', role: 'Drains processed sinusoidal blood toward hepatic veins' },
      { name: 'Hepatocyte Cords', role: 'Metabolic processing, detoxification, and bile secretion' },
      { name: 'Portal Triad', role: 'Branch of hepatic artery, portal vein, and bile duct' },
      { name: 'Sinusoids', role: 'Fenestrated low-pressure capillary exchange channels' },
    ],
    representationNote: 'Classic hexagonal lobule educational schematic.',
    reference: 'OpenStax Anatomy & Physiology 2e (§23.6)',
  },
  {
    id: 'nephron',
    code: 'MIC-06',
    name: 'Renal Glomerulus & Capsule',
    scaleLabel: '~150–250 µm corpuscle',
    system: 'urinary',
    category: 'Tissue',
    accentHex: '#2dd4bf',
    summary:
      'Filtration corpuscle of the nephron pairing a high-pressure fenestrated capillary tuft with Bowman’s capsule and podocyte foot processes.',
    structureNotes:
      'Selectively filters water and small solutes while retaining plasma proteins and blood cells prior to tubular reabsorption.',
    keyComponents: [
      { name: 'Glomerular Capillaries', role: 'High-hydrostatic-pressure filtration tuft' },
      { name: 'Bowman’s Capsule', role: 'Collects primary glomerular filtrate' },
      { name: 'Podocytes', role: 'Interdigitating pedicels forming filtration slits' },
      { name: 'Proximal Tubule', role: 'Begins selective reabsorption of glucose & electrolytes' },
    ],
    representationNote: 'Simplified educational schematic of a renal corpuscle.',
    reference: 'OpenStax Anatomy & Physiology 2e (§25.3)',
  },
  {
    id: 'sarcomere',
    code: 'MIC-07',
    name: 'Skeletal Sarcomere',
    scaleLabel: '~2.0–2.2 µm resting',
    system: 'muscular',
    category: 'Organelle',
    accentHex: '#c97b74',
    summary:
      'Repeating contractile unit between Z-discs where thick myosin and thin actin filaments slide past one another during muscle shortening.',
    structureNotes:
      'Described by the sliding filament model: calcium binding troponin exposes actin sites for ATP-driven myosin cross-bridge cycling.',
    keyComponents: [
      { name: 'Z-Discs', role: 'Structural anchors defining sarcomere boundaries' },
      { name: 'Thick Myosin Filaments', role: 'Motor protein heads executing power strokes' },
      { name: 'Thin Actin Filaments', role: 'Tropomyosin/troponin-regulated binding tracks' },
      { name: 'M-Line', role: 'Central lattice stabilizing myosin alignment' },
    ],
    representationNote: 'Simplified educational schematic of the sliding-filament contractile unit.',
    reference: 'OpenStax Anatomy & Physiology 2e (§10.3)',
  },
  {
    id: 'mitochondrion',
    code: 'MIC-08',
    name: 'Mitochondrion',
    scaleLabel: '~0.5–3 µm organelle',
    system: 'endocrine',
    category: 'Organelle',
    accentHex: '#c084fc',
    summary:
      'Double-membraned eukaryotic organelle generating cellular ATP via oxidative phosphorylation across folded inner cristae.',
    structureNotes:
      'Contains its own circular DNA (mtDNA) and participates in metabolic signaling, calcium buffering, and steroid hormone precursor synthesis.',
    keyComponents: [
      { name: 'Outer Membrane', role: 'Porin-containing boundary facing cytosol' },
      { name: 'Inner Membrane Cristae', role: 'Folds hosting electron transport chain complexes' },
      { name: 'Intermembrane Space', role: 'Proton gradient reservoir driving ATP synthase' },
      { name: 'Mitochondrial Matrix', role: 'Citric acid cycle enzymes and mtDNA' },
    ],
    representationNote: 'Simplified cutaway organelle schematic.',
    reference: 'OpenStax Biology 2e (§4.4)',
  },
];
