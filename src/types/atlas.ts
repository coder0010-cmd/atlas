export type SystemId =
  | 'overview'
  | 'skeletal'
  | 'muscular'
  | 'nervous'
  | 'circulatory'
  | 'respiratory'
  | 'digestive'
  | 'urinary'
  | 'endocrine'
  | 'reproductive';

export type BodySystemId = Exclude<SystemId, 'overview'>;

export type GlbFileName =
  | 'skeletal.glb'
  | 'muscular.glb'
  | 'nervous.glb'
  | 'cardiovascular.glb'
  | 'visceral.glb'
  | 'joints.glb'
  | 'lymphatic.glb';

export type SectionPlaneMode = 'none' | 'sagittal' | 'coronal' | 'axial';

export type AppViewMode = 'macro' | 'micro' | 'connections';

export type ToolMode = 'rotate' | 'pan';

export interface SystemMetadata {
  id: SystemId;
  code: string;
  name: string;
  shortName: string;
  accentHex: string;
  modelColorHex: string;
  summary: string;
  primaryRole: string;
  keyStructures: string[];
  connectedSystems: BodySystemId[];
  sourceFiles: GlbFileName[];
  defaultVisible: boolean;
  defaultOpacity: number;
  cameraHint: {
    position: [number, number, number];
    target: [number, number, number];
  };
  educationalNote: string;
}

export interface StructureReference {
  meshId: string;
  name: string;
  displayName: string;
  system: BodySystemId;
  sourceFile: GlbFileName;
  center: [number, number, number];
  size: [number, number, number];
}

export interface CuratedAnatomyEntry {
  key: string;
  matchTerms: string[];
  title: string;
  latinName?: string;
  system: BodySystemId;
  location: string;
  function: string;
  scientificNotes: string;
  relatedStructures: string[];
  microLink?: string;
  reference: string;
}

export interface SystemConnectionEdge {
  from: BodySystemId;
  to: BodySystemId;
  relationship: string;
  pathway: string;
}

export interface MicroSpecimen {
  id: string;
  code: string;
  name: string;
  scaleLabel: string;
  system: BodySystemId;
  category: 'Tissue' | 'Cell' | 'Organelle';
  accentHex: string;
  summary: string;
  structureNotes: string;
  keyComponents: Array<{ name: string; role: string }>;
  representationNote: string;
  reference: string;
}
