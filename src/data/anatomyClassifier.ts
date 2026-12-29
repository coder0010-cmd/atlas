import type { BodySystemId, GlbFileName } from '../types/atlas';

/**
 * Deterministically assigns every real Z-Anatomy / BodyParts3D mesh name
 * to its physiological system based on the source GLB and Terminologia Anatomica names.
 */
export function classifyMeshSystem(
  sourceFile: GlbFileName,
  meshName: string,
): BodySystemId {
  const n = meshName.toLowerCase();

  if (sourceFile === 'skeletal.glb' || sourceFile === 'joints.glb') {
    return 'skeletal';
  }
  if (sourceFile === 'muscular.glb') {
    return 'muscular';
  }
  if (sourceFile === 'nervous.glb') {
    if (n.includes('hypothalamus')) return 'endocrine';
    return 'nervous';
  }
  if (sourceFile === 'lymphatic.glb') {
    if (n.includes('thymus')) return 'endocrine';
    return 'circulatory';
  }
  if (sourceFile === 'cardiovascular.glb') {
    return 'circulatory';
  }

  // visceral.glb spans Respiratory, Digestive, Urinary, Endocrine, and Reproductive
  if (
    n.includes('hypophysis') ||
    n.includes('pineal') ||
    n.includes('thyroid') ||
    n.includes('suprarenal') ||
    n.includes('adrenal')
  ) {
    return 'endocrine';
  }

  if (
    n.includes('kidney') ||
    n.includes('renal pelvis') ||
    n.includes('ureter') ||
    n.includes('urinary bladder') ||
    n.includes('urethra')
  ) {
    return 'urinary';
  }

  if (
    n.includes('testis') ||
    n.includes('epididymis') ||
    n.includes('ductus deferens') ||
    n.includes('ejaculatory') ||
    n.includes('seminal') ||
    n.includes('prostate') ||
    n.includes('penis')
  ) {
    return 'reproductive';
  }

  if (
    n.includes('lung') ||
    n.includes('bronchus') ||
    n.includes('trachea') ||
    n.includes('pleura') ||
    n.includes('laryngopharynx') ||
    n.includes('nasopharynx') ||
    n.includes('nasal cavity') ||
    n.includes('epiglottis')
  ) {
    return 'respiratory';
  }

  // Remaining visceral nodes are alimentary / digestive organs & salivary glands
  return 'digestive';
}

export function formatAnatomicalName(rawName: string): string {
  let clean = rawName.trim();
  // Remove trailing Blender duplicate suffixes like .001
  clean = clean.replace(/\.\d{3}$/, '');
  // Convert Z-Anatomy laterality suffixes .l / .r cleanly
  if (clean.endsWith('.l')) {
    clean = `${clean.slice(0, -2)} (Left)`;
  } else if (clean.endsWith('.r')) {
    clean = `${clean.slice(0, -2)} (Right)`;
  }
  return clean.replace(/_/g, ' ').replace(/\s+/g, ' ').trim();
}
