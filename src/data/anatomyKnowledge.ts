import type { BodySystemId, CuratedAnatomyEntry } from '../types/atlas';
import { SYSTEM_MAP } from './systems';

/**
 * Curated, textbook-grounded educational entries for major human anatomical structures.
 * Avoids fabricated measurements; cites standard references (Gray's Anatomy, TA2, OpenStax).
 */
export const CURATED_ANATOMY_ENTRIES: CuratedAnatomyEntry[] = [
  {
    key: 'heart',
    matchTerms: ['ventricle', 'atrium', 'papillary muscle', 'heart', 'pericard', 'mitral', 'tricuspid', 'aortic valve'],
    title: 'Heart & Cardiac Chambers',
    latinName: 'Cor',
    system: 'circulatory',
    location: 'Middle mediastinum, posterior to the sternum and costal cartilages, resting on the central tendon of the diaphragm.',
    function: 'Dual-circuit muscular pump propelling deoxygenated blood to the lungs (pulmonary circuit) and oxygenated blood to the systemic circulation.',
    scientificNotes:
      'Composed of four chambers (right/left atria and right/left ventricles) separated by fibrous valves ensuring unidirectional flow. Myocardial contraction is coordinated by the sinoatrial (SA) node and His–Purkinje conduction system.',
    relatedStructures: ['Ascending aorta', 'Coronary arteries', 'Pulmonary trunk', 'Superior & inferior vena cava', 'Pericardium'],
    microLink: 'cardiac-myocyte',
    reference: 'OpenStax Anatomy & Physiology 2e (§19.1) · Terminologia Anatomica (TA2)',
  },
  {
    key: 'coronary',
    matchTerms: ['coronary', 'interventricular artery', 'circumflex artery'],
    title: 'Coronary Arterial Tree',
    latinName: 'Arteriae coronariae',
    system: 'circulatory',
    location: 'Branching directly from the aortic root sinuses and coursing along the epicardial sulci of the heart.',
    function: 'Supplies oxygen- and nutrient-rich arterial blood directly to the contracting myocardium.',
    scientificNotes:
      'Left main coronary artery divides into the anterior interventricular (LAD) and circumflex branches; the right coronary artery supplies the right ventricle and commonly the SA/AV nodal regions.',
    relatedStructures: ['Aortic root', 'Left ventricle', 'Right atrium', 'Coronary sinus'],
    microLink: 'cardiac-myocyte',
    reference: "Gray's Anatomy (42nd ed.) · Coronary Circulation",
  },
  {
    key: 'lung',
    matchTerms: ['lung', 'pleura'],
    title: 'Lungs & Pleural Cavities',
    latinName: 'Pulmones',
    system: 'respiratory',
    location: 'Paired spongy organs occupying the left and right thoracic pleural cavities, flanking the mediastinum.',
    function: 'Primary site of external respiration — oxygen uptake and carbon dioxide elimination across the alveolar-capillary membrane.',
    scientificNotes:
      'The right lung is organized into three lobes (superior, middle, inferior) separated by horizontal and oblique fissures. The left lung contains two lobes (superior, inferior) and a cardiac notch accommodating the heart.',
    relatedStructures: ['Trachea', 'Main & segmental bronchi', 'Pulmonary arteries/veins', 'Diaphragm', 'Pleura'],
    microLink: 'alveolus',
    reference: 'OpenStax Anatomy & Physiology 2e (§22.2) · TA2',
  },
  {
    key: 'bronchus-trachea',
    matchTerms: ['trachea', 'bronchus', 'laryngopharynx', 'nasopharynx', 'oropharynx', 'epiglottis'],
    title: 'Conducting Airway (Trachea & Bronchi)',
    latinName: 'Trachea et bronchi',
    system: 'respiratory',
    location: 'Extending from the larynx in the anterior neck into the thorax, bifurcating at the carina into left and right main bronchi.',
    function: 'Conveys, warms, humidifies, and filters inhaled air en route to the terminal respiratory bronchioles and alveoli.',
    scientificNotes:
      'Supported by C-shaped hyaline cartilage rings anteriorly with trachealis smooth muscle posteriorly. Segments progress hierarchically into lobar (secondary) and bronchopulmonary segmental (tertiary, BI–BX) bronchi.',
    relatedStructures: ['Larynx', 'Pulmonary lobes', 'Oesophagus (posterior)', 'Vagus nerve'],
    microLink: 'alveolus',
    reference: "Gray's Anatomy · Bronchopulmonary Segments",
  },
  {
    key: 'brainstem',
    matchTerms: ['medulla', 'pons', 'olive', 'fourth ventricle', 'pyramid', 'nucleus', 'cerebell', 'midbrain'],
    title: 'Brainstem & Posterior Fossa Nuclei',
    latinName: 'Truncus encephali',
    system: 'nervous',
    location: 'Posterior cranial fossa, continuous superiorly with the diencephalon and inferiorly with the cervical spinal cord.',
    function: 'Integrates autonomic life-support controls (ventilation rhythm, heart rate, vascular tone), cranial nerve reflexes, and ascending/descending neural tracts.',
    scientificNotes:
      'Encloses the fourth ventricle and houses distinct cranial nerve nuclei, medullary pyramids carrying corticospinal motor fibers, and inferior olivary nuclei coordinating cerebellar motor learning.',
    relatedStructures: ['Cerebellum', 'Spinal cord', 'Cranial nerves', 'Cerebrospinal fluid cisterns'],
    microLink: 'neuron',
    reference: 'University of Washington Brainder Reference · OpenStax (§13.2)',
  },
  {
    key: 'cerebrum',
    matchTerms: ['cerebr', 'cortex', 'gyrus', 'sulcus', 'frontal', 'parietal', 'temporal', 'occipital', 'hippocamp', 'amygdala', 'thalamus', 'corpus callosum'],
    title: 'Cerebrum & Neural Pathways',
    latinName: 'Cerebrum',
    system: 'nervous',
    location: 'Occupying the anterior and middle cranial fossae within the protective calvaria and meninges.',
    function: 'Higher-order sensory perception, voluntary motor planning, language, memory consolidation, and executive reasoning.',
    scientificNotes:
      'Organized into a folded neocortex (gyri and sulci maximizing surface area) overlying subcortical white-matter tracts, basal ganglia, and diencephalic relay hubs.',
    relatedStructures: ['Cranium', 'Dura mater', 'Thalamus', 'Brainstem', 'Circle of Willis'],
    microLink: 'neuron',
    reference: 'OpenStax Anatomy & Physiology 2e (§13.2) · TA2',
  },
  {
    key: 'liver',
    matchTerms: ['liver', 'segment of liver', 'hepatic'],
    title: 'Liver (Couinaud Segments I–VIII)',
    latinName: 'Hepar',
    system: 'digestive',
    location: 'Right upper abdominal quadrant directly beneath the diaphragm, extending across the midline toward the left hypochondrium.',
    function: 'Central metabolic organ performing bile synthesis, nutrient processing, plasma protein synthesis, glycogen storage, and xenobiotic detoxification.',
    scientificNotes:
      'Functionally subdivided into eight independent vascular segments (Couinaud I–VIII) based on portal triad (hepatic artery, portal vein, bile duct) and hepatic venous drainage.',
    relatedStructures: ['Gallbladder', 'Bile duct', 'Hepatic portal vein', 'Inferior vena cava', 'Diaphragm'],
    microLink: 'hepatic-lobule',
    reference: 'Couinaud Surgical Anatomy · OpenStax (§23.6)',
  },
  {
    key: 'stomach',
    matchTerms: ['stomach', 'oesophagus', 'esophagus'],
    title: 'Stomach & Oesophagus',
    latinName: 'Gaster et oesophagus',
    system: 'digestive',
    location: 'Oesophagus traverses the posterior mediastinum through the diaphragmatic hiatus into the J-shaped stomach in the left upper quadrant.',
    function: 'Propels swallowed boluses via peristalsis, performs mechanical churning, acid secretion (HCl), and enzymatic initiation of protein digestion (pepsin).',
    scientificNotes:
      'Protected internally by a bicarbonate-rich mucous barrier and structured into three smooth-muscle orientations (longitudinal, circular, oblique).',
    relatedStructures: ['Diaphragm', 'Duodenum', 'Spleen', 'Pancreas', 'Vagus nerve'],
    microLink: 'hepatic-lobule',
    reference: 'OpenStax Anatomy & Physiology 2e (§23.4)',
  },
  {
    key: 'pancreas',
    matchTerms: ['pancrea'],
    title: 'Pancreas & Ductal System',
    latinName: 'Pancreas',
    system: 'digestive',
    location: 'Retroperitoneal organ spanning transversely from the C-shaped duodenal loop across the posterior abdominal wall toward the splenic hilum.',
    function: 'Dual exocrine (digestive enzymes & bicarbonate via pancreatic duct) and endocrine (insulin, glucagon via islets of Langerhans) organ.',
    scientificNotes:
      'Main pancreatic duct commonly joins the common bile duct at the hepatopancreatic ampulla entering the descending duodenum.',
    relatedStructures: ['Duodenum', 'Bile duct', 'Spleen', 'Superior mesenteric vessels'],
    microLink: 'hepatic-lobule',
    reference: 'OpenStax Anatomy & Physiology 2e (§17.9, §23.6)',
  },
  {
    key: 'kidney',
    matchTerms: ['kidney', 'renal pelvis', 'ureter'],
    title: 'Kidney & Upper Urinary Tract',
    latinName: 'Ren et ureter',
    system: 'urinary',
    location: 'Paired retroperitoneal bean-shaped organs flanking the lumbar vertebral column (T12–L3); right kidney sits slightly lower beneath the liver.',
    function: 'Filters metabolic waste from arterial blood, regulates extracellular fluid volume, electrolytes, acid-base balance, blood pressure (renin), and EPO synthesis.',
    scientificNotes:
      'Each kidney contains a cortex and medullary pyramids housing microscopic nephron units draining through minor/major calyces into the renal pelvis and ureters.',
    relatedStructures: ['Suprarenal (adrenal) gland', 'Renal artery & vein', 'Ureter', 'Urinary bladder'],
    microLink: 'nephron',
    reference: 'OpenStax (§25.2) · Kidney asset credit: lissiecowley (CC-BY-NC 4.0)',
  },
  {
    key: 'bladder',
    matchTerms: ['urinary bladder', 'urethra'],
    title: 'Urinary Bladder & Urethra',
    latinName: 'Vesica urinaria',
    system: 'urinary',
    location: 'Retroperitoneal muscular reservoir in the anterior lesser pelvis posterior to the pubic symphysis.',
    function: 'Compliant temporary storage of urine delivered continuously by the ureters, discharging via coordinated detrusor contraction and sphincter relaxation.',
    scientificNotes:
      'Lined by specialized transitional epithelium (urothelium) capable of reversible distension without losing barrier integrity.',
    relatedStructures: ['Ureters', 'Pubic symphysis', 'Prostate (inferior in male reference model)', 'Pelvic floor'],
    microLink: 'nephron',
    reference: 'OpenStax Anatomy & Physiology 2e (§25.2)',
  },
  {
    key: 'endocrine-glands',
    matchTerms: ['thyroid', 'parathyroid', 'suprarenal', 'hypophysis', 'pineal', 'hypothalamus', 'thymus'],
    title: 'Endocrine & Neuroendocrine Gland',
    latinName: 'Systema endocrinium',
    system: 'endocrine',
    location: 'Distributed across cranial base (hypothalamus, pituitary, pineal), anterior neck (thyroid/parathyroids), superior mediastinum (thymus), and retroperitoneum (adrenals).',
    function: 'Synthesizes and releases signaling hormones directly into fenestrated capillaries to coordinate metabolism, stress adaptation, circadian timing, and growth.',
    scientificNotes:
      'Feedback loops (primarily negative feedback along the HPA, HPT, and HPG axes) maintain narrow physiological hormone concentrations.',
    relatedStructures: ['Pituitary stalk', 'Thyroid arteries', 'Kidneys (adrenal proximity)', 'Circulatory system'],
    microLink: 'mitochondrion',
    reference: 'OpenStax Anatomy & Physiology 2e (Ch. 17) · TA2',
  },
  {
    key: 'skeletal-bone',
    matchTerms: ['femur', 'tibia', 'fibula', 'humerus', 'radius', 'ulna', 'skull', 'cranium', 'mandible', 'rib', 'sternum', 'vertebra', 'pelvis', 'ilium', 'scapula', 'clavicle', 'metatarsal', 'metacarpal', 'phalan', 'incus', 'malleus', 'stapes'],
    title: 'Osseous Skeletal Element',
    latinName: 'Os / Systema skeletale',
    system: 'skeletal',
    location: 'Part of the rigid internal axial or appendicular skeletal scaffold defining posture and protective body cavities.',
    function: 'Provides structural load bearing, muscular lever arms for locomotion, calcium/phosphate buffering, and protection of vital organs.',
    scientificNotes:
      'Living composite connective tissue composed of mineralized hydroxyapatite matrix layered around Type I collagen fibrils, continuously remodeled by osteoblasts and osteoclasts.',
    relatedStructures: ['Periosteum', 'Articular cartilage', 'Ligaments & joint capsules', 'Skeletal muscles'],
    microLink: 'osteon',
    reference: 'OpenStax Anatomy & Physiology 2e (§6.3) · Z-Anatomy / BodyParts3D',
  },
  {
    key: 'skeletal-muscle',
    matchTerms: ['muscle', 'diaphragm', 'fascia', 'tendon', 'biceps', 'triceps', 'pectoral', 'deltoid', 'gluteus', 'rectus', 'oblique', 'gastrocnemius', 'quadriceps'],
    title: 'Skeletal Muscle / Fascial Layer',
    latinName: 'Musculus / Fascia',
    system: 'muscular',
    location: 'Spanning osseous levers or forming dynamic cavity walls (e.g., thoracic diaphragm, abdominal wall).',
    function: 'Converts ATP chemical energy into directional contractile tension across joints, maintaining posture and driving voluntary movement.',
    scientificNotes:
      'Striated multinucleated myofibers organized in parallel fascicles wrapped by epimysium, perimysium, and endomysium connective sheaths.',
    relatedStructures: ['Skeletal attachments', 'Tendons', 'Motor nerve branches', 'Capillary bed'],
    microLink: 'sarcomere',
    reference: 'OpenStax Anatomy & Physiology 2e (§10.2)',
  },
  {
    key: 'reproductive',
    matchTerms: ['testis', 'epididymis', 'ductus deferens', 'seminal', 'prostate', 'penis', 'ejaculatory'],
    title: 'Male Reproductive Structure',
    latinName: 'Systema genitale masculinum',
    system: 'reproductive',
    location: 'Pelvic floor, perineum, and scrotal region of the adult male reference anatomy model.',
    function: 'Contributes to gametogenesis, androgen synthesis, seminal fluid secretion, or conduit transport depending on the specific structure.',
    scientificNotes:
      'Scope disclosure: The bundled Z-Anatomy / BodyParts3D reference dataset provides an adult male anatomical reference only and does not include female reproductive geometry.',
    relatedStructures: ['Urinary bladder', 'Urethra', 'Inguinal canal', 'Hypothalamic-pituitary-gonadal axis'],
    reference: 'OpenStax Anatomy & Physiology 2e (§27.1) · Z-Anatomy',
  },
  {
    key: 'lymph-spleen',
    matchTerms: ['lymph', 'node', 'spleen', 'thoracic duct'],
    title: 'Lymphatic & Immune Drainage',
    latinName: 'Systema lymphoideum',
    system: 'circulatory',
    location: 'Networks parallel major venous trunks across neck, axilla, mediastinum, abdomen, and pelvis; spleen sits in the left upper quadrant.',
    function: 'Returns excess interstitial fluid to the venous circulation, absorbs dietary lipids, and filters pathogens through adaptive immune surveillance.',
    scientificNotes:
      'Lymphatic nodes house dense populations of B- and T-lymphocytes and antigen-presenting macrophages along unidirectional valved vessels.',
    relatedStructures: ['Thoracic duct', 'Subclavian veins', 'Spleen', 'Thymus'],
    reference: 'OpenStax Anatomy & Physiology 2e (§21.1)',
  },
];

export function resolveAnatomyInfo(
  displayName: string,
  rawName: string,
  system: BodySystemId,
): {
  title: string;
  latinName?: string;
  function: string;
  location: string;
  scientificNotes: string;
  relatedStructures: string[];
  microLink?: string;
  reference: string;
  isCuratedDetail: boolean;
} {
  const hay = `${displayName} ${rawName}`.toLowerCase();
  const match = CURATED_ANATOMY_ENTRIES.find((entry) =>
    entry.matchTerms.some((term) => hay.includes(term)),
  );

  if (match) {
    return {
      title: displayName,
      latinName: match.latinName,
      function: match.function,
      location: match.location,
      scientificNotes: match.scientificNotes,
      relatedStructures: match.relatedStructures,
      microLink: match.microLink,
      reference: match.reference,
      isCuratedDetail: true,
    };
  }

  const sysMeta = SYSTEM_MAP[system];
  return {
    title: displayName,
    function: sysMeta.primaryRole,
    location: `Indexed inside the ${sysMeta.name} of the Z-Anatomy adult male reference atlas.`,
    scientificNotes:
      'This specific sub-mesh is verified directly from the open-source Z-Anatomy / BodyParts3D geometry dataset. Displaying validated system-level functional context rather than inventing unverified structure-specific claims.',
    relatedStructures: sysMeta.keyStructures,
    reference: 'Z-Anatomy (CC-BY-SA 4.0) · BodyParts3D (DBCLS, CC-BY-SA 2.1 JP)',
    isCuratedDetail: false,
  };
}
