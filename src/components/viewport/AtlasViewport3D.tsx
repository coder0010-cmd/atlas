import { Html, OrbitControls } from '@react-three/drei';
import { Canvas, useFrame, useThree, type ThreeEvent } from '@react-three/fiber';
import { Component, useEffect, useMemo, useRef, useState, type ReactNode } from 'react';
import * as THREE from 'three';
import { DRACOLoader } from 'three/examples/jsm/loaders/DRACOLoader.js';
import { GLTFLoader } from 'three/examples/jsm/loaders/GLTFLoader.js';
import type { OrbitControls as OrbitControlsImpl } from 'three-stdlib';
import { classifyMeshSystem, formatAnatomicalName } from '../../data/anatomyClassifier';
import { SYSTEM_MAP } from '../../data/systems';
import type {
  BodySystemId,
  GlbFileName,
  SectionPlaneMode,
  StructureReference,
  ToolMode,
} from '../../types/atlas';

const BASE_MODEL_FILES: GlbFileName[] = [
  'skeletal.glb',
  'cardiovascular.glb',
  'nervous.glb',
  'visceral.glb',
];

const OPTIONAL_MODEL_FILES: GlbFileName[] = [
  'muscular.glb',
  'joints.glb',
  'lymphatic.glb',
];

interface LoadedMeshRecord {
  id: string;
  mesh: THREE.Mesh;
  name: string;
  displayName: string;
  system: BodySystemId;
  sourceFile: GlbFileName;
  baseColor: THREE.Color;
  baseMat: THREE.MeshStandardMaterial;
  center: THREE.Vector3;
  size: THREE.Vector3;
  opacityScale: number;
}

interface AtlasViewportProps {
  visibleSystems: Record<BodySystemId, boolean>;
  systemOpacity: Record<BodySystemId, number>;
  activeSystem: BodySystemId | 'overview';
  selectedStructure: StructureReference | null;
  onSelectStructure: (ref: StructureReference | null) => void;
  onCatalogReady: (catalog: StructureReference[]) => void;
  onLoadProgress: (state: { loaded: number; total: number; label: string; ready: boolean; error?: string }) => void;
  xrayMode: boolean;
  isolateMode: boolean;
  showLabels: boolean;
  toolMode: ToolMode;
  sectionMode: SectionPlaneMode;
  sectionOffset: number; // -1..1
  resetToken: number;
  zoomSignal: { delta: number; seq: number };
  cameraGoal: { position: [number, number, number]; target: [number, number, number]; seq: number } | null;
  loadMuscular: boolean;
  loadJoints: boolean;
  loadLymphatic: boolean;
}

function hasWebGL(): boolean {
  if (typeof document === 'undefined') return true;
  try {
    const c = document.createElement('canvas');
    return Boolean(c.getContext('webgl2') || c.getContext('webgl'));
  } catch {
    return false;
  }
}

class CanvasErrorBoundary extends Component<{ children: ReactNode }, { hasError: boolean }> {
  state = { hasError: false };
  static getDerivedStateFromError() {
    return { hasError: true };
  }
  render() {
    if (this.state.hasError) {
      return (
        <div className="flex h-full items-center justify-center p-8 text-center">
          <div className="atlas-glass max-w-md rounded-2xl p-6">
            <div className="font-mono-sci text-[10px] tracking-[0.2em] text-[#2dd4bf] uppercase">
              3D Render Fallback
            </div>
            <p className="mt-2 text-sm text-[#c7d7d6]">
              The WebGL viewport encountered a graphics context error. You can still browse all
              anatomical systems, search structures, and use the Microscopic Explorer.
            </p>
          </div>
        </div>
      );
    }
    return this.props.children;
  }
}

/** Subtle calibrated biomedical turntable ring beneath the human reference figure */
function LaboratoryStage() {
  return (
    <group position={[0, -0.92, 0]}>
      <mesh rotation={[-Math.PI / 2, 0, 0]} receiveShadow>
        <ringGeometry args={[0.42, 0.435, 96]} />
        <meshBasicMaterial color="#2dd4bf" transparent opacity={0.32} />
      </mesh>
      <mesh rotation={[-Math.PI / 2, 0, 0]}>
        <ringGeometry args={[0.68, 0.688, 96]} />
        <meshBasicMaterial color="#67e8f9" transparent opacity={0.14} />
      </mesh>
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, -0.002, 0]}>
        <circleGeometry args={[0.92, 64]} />
        <meshBasicMaterial color="#0b2428" transparent opacity={0.28} />
      </mesh>
      <gridHelper args={[3.2, 24, '#134e4a', '#0c2327']} position={[0, -0.005, 0]} />
    </group>
  );
}

function AnatomyScene(props: AtlasViewportProps) {
  const {
    visibleSystems,
    systemOpacity,
    selectedStructure,
    onSelectStructure,
    onCatalogReady,
    onLoadProgress,
    xrayMode,
    isolateMode,
    showLabels,
    toolMode,
    sectionMode,
    sectionOffset,
    resetToken,
    zoomSignal,
    cameraGoal,
    loadMuscular,
    loadJoints,
    loadLymphatic,
  } = props;

  const { camera, gl, invalidate } = useThree();
  const controlsRef = useRef<OrbitControlsImpl | null>(null);
  const rootGroupRef = useRef<THREE.Group | null>(null);
  const recordsRef = useRef<LoadedMeshRecord[]>([]);
  const loadedFilesRef = useRef<Set<GlbFileName>>(new Set());
  const loadingFilesRef = useRef<Set<GlbFileName>>(new Set());
  const normalizationRef = useRef<{ scale: number; offset: THREE.Vector3 } | null>(null);
  const catalogRef = useRef<StructureReference[]>([]);
  const clipPlaneRef = useRef<THREE.Plane>(new THREE.Plane(new THREE.Vector3(-1, 0, 0), 0));

  const hoveredIdRef = useRef<string | null>(null);
  const recordsByIdRef = useRef<Map<string, LoadedMeshRecord>>(new Map());
  const xrayModeRef = useRef(xrayMode);
  const selectedIdRef = useRef<string | null>(selectedStructure?.meshId ?? null);
  xrayModeRef.current = xrayMode;
  selectedIdRef.current = selectedStructure?.meshId ?? null;
  const [modelTick, setModelTick] = useState(0);

  // Smooth camera transition goal ref
  const goalPosRef = useRef<THREE.Vector3 | null>(null);
  const goalTargetRef = useRef<THREE.Vector3 | null>(null);

  const prefersReduced = useMemo(
    () =>
      typeof window !== 'undefined' &&
      window.matchMedia('(prefers-reduced-motion: reduce)').matches,
    [],
  );

  // Enable local clipping planes on renderer
  useEffect(() => {
    gl.localClippingEnabled = true;
    gl.toneMapping = THREE.ACESFilmicToneMapping;
    gl.toneMappingExposure = 1.15;
  }, [gl]);

  // Configure cross-section clipping plane
  useEffect(() => {
    const plane = clipPlaneRef.current;
    if (sectionMode === 'sagittal') {
      plane.set(new THREE.Vector3(-1, 0, 0), sectionOffset * 0.48);
    } else if (sectionMode === 'coronal') {
      plane.set(new THREE.Vector3(0, 0, -1), sectionOffset * 0.36);
    } else if (sectionMode === 'axial') {
      plane.set(new THREE.Vector3(0, -1, 0), sectionOffset * 0.92);
    }
  }, [sectionMode, sectionOffset]);

  // Load real Z-Anatomy GLB files using local Draco decoder
  useEffect(() => {
    let active = true;
    const dracoLoader = new DRACOLoader();
    dracoLoader.setDecoderPath('./draco/');
    const gltfLoader = new GLTFLoader();
    gltfLoader.setDRACOLoader(dracoLoader);

    const filesToEnsure: GlbFileName[] = [...BASE_MODEL_FILES];
    if (loadMuscular) filesToEnsure.push('muscular.glb');
    if (loadJoints) filesToEnsure.push('joints.glb');
    if (loadLymphatic) filesToEnsure.push('lymphatic.glb');

    const pending = filesToEnsure.filter(
      (f) => !loadedFilesRef.current.has(f) && !loadingFilesRef.current.has(f),
    );
    if (pending.length === 0) {
      dracoLoader.dispose();
      return;
    }

    const totalCount = filesToEnsure.length;

    const loadOne = (fileName: GlbFileName) =>
      new Promise<void>((resolve) => {
        loadingFilesRef.current.add(fileName);
        const label = fileName.replace('.glb', '').replace(/^\w/, (c) => c.toUpperCase());
        onLoadProgress({
          loaded: loadedFilesRef.current.size,
          total: totalCount,
          label: `Loading ${label} geometry…`,
          ready: loadedFilesRef.current.size >= BASE_MODEL_FILES.length,
        });

        gltfLoader.load(
          `./models/${fileName}`,
          (gltf) => {
            if (!active || !rootGroupRef.current) {
              loadingFilesRef.current.delete(fileName);
              resolve();
              return;
            }

            const wrapper = new THREE.Group();
            wrapper.name = `source_${fileName}`;
            wrapper.add(gltf.scene);

            // Compute normalization from skeletal.glb (or first loaded mesh) so every system aligns perfectly
            if (!normalizationRef.current) {
              gltf.scene.updateMatrixWorld(true);
              const box = new THREE.Box3().setFromObject(gltf.scene);
              const size = box.getSize(new THREE.Vector3());
              const center = box.getCenter(new THREE.Vector3());
              const height = Math.max(0.01, size.y);
              const scale = 1.8 / height;
              normalizationRef.current = {
                scale,
                offset: center.clone().multiplyScalar(-scale),
              };
              rootGroupRef.current.scale.setScalar(scale);
              rootGroupRef.current.position.copy(normalizationRef.current.offset);
            }

            rootGroupRef.current.add(wrapper);
            rootGroupRef.current.updateMatrixWorld(true);

            const newCatalog: StructureReference[] = [];
            let localIdx = 0;

            gltf.scene.traverse((obj) => {
              if (!(obj instanceof THREE.Mesh)) return;
              // Use closest meaningful node name if mesh name is generic
              let bestName = obj.name || '';
              if (!bestName || bestName.startsWith('Mesh') || bestName.startsWith('Object_')) {
                bestName = obj.parent?.name || bestName || fileName.replace('.glb', '');
              }
              const displayName = formatAnatomicalName(bestName);
              const system = classifyMeshSystem(fileName, bestName);
              const sysColor = new THREE.Color(SYSTEM_MAP[system].modelColorHex);

              const lowerName = bestName.toLowerCase();
              let opacityScale = 1;
              let customColor: THREE.Color | null = null;
              let customRoughness = system === 'skeletal' ? 0.56 : system === 'circulatory' ? 0.34 : 0.44;

              // Serous membranes stay translucent so underlying visceral organs stay legible
              if (lowerName.includes('greater omentum') || lowerName.includes('lesser omentum')) {
                opacityScale = 0.14;
                customColor = new THREE.Color('#8f9b78');
              } else if (lowerName.includes('pleura')) {
                opacityScale = 0.18;
                customColor = new THREE.Color('#7cc5da');
              } else if (lowerName.includes('sclera')) {
                customColor = new THREE.Color('#dbe4e6');
                customRoughness = 0.28;
              } else if (lowerName.includes('iris')) {
                customColor = new THREE.Color('#3b6f7c');
                customRoughness = 0.24;
              } else if (lowerName.includes('cornea') || lowerName.includes('anterior chamber') || lowerName.includes('lens') || lowerName.includes('vitreous')) {
                customColor = new THREE.Color('#cde7ee');
                opacityScale = 0.32;
                customRoughness = 0.12;
              } else if (lowerName.includes('eyeball') || lowerName.includes('retina')) {
                customColor = new THREE.Color('#64748b');
                opacityScale = 0.65;
              }

              // Preserve subtle realism variation while keeping unified Obsidian Medical look
              const srcMat = Array.isArray(obj.material) ? obj.material[0] : obj.material;
              const origColor = customColor
                ? customColor
                : srcMat instanceof THREE.MeshStandardMaterial && srcMat.color
                  ? srcMat.color.clone().lerp(sysColor, 0.52)
                  : sysColor.clone();

              const startsTransparent = opacityScale < 0.99;
              const mat = new THREE.MeshStandardMaterial({
                color: origColor,
                roughness: customRoughness,
                metalness: system === 'skeletal' ? 0.08 : 0.05,
                side: THREE.FrontSide,
                transparent: startsTransparent,
                depthWrite: !startsTransparent,
                opacity: opacityScale,
                clippingPlanes: [],
              });
              obj.material = mat;
              obj.castShadow = false;
              obj.receiveShadow = false;

              const id = `${fileName}:${localIdx++}:${bestName}`;
              obj.userData.atlasId = id;

              const box = new THREE.Box3().setFromObject(obj);
              const center = box.getCenter(new THREE.Vector3());
              const size = box.getSize(new THREE.Vector3());

              const record: LoadedMeshRecord = {
                id,
                mesh: obj,
                name: bestName,
                displayName,
                system,
                sourceFile: fileName,
                baseColor: origColor,
                baseMat: mat,
                center,
                size,
                opacityScale,
              };
              recordsRef.current.push(record);
              recordsByIdRef.current.set(id, record);

              newCatalog.push({
                meshId: id,
                name: bestName,
                displayName,
                system,
                sourceFile: fileName,
                center: [center.x, center.y, center.z],
                size: [size.x, size.y, size.z],
              });
            });

            catalogRef.current = [...catalogRef.current, ...newCatalog];
            loadedFilesRef.current.add(fileName);
            loadingFilesRef.current.delete(fileName);
            onCatalogReady(catalogRef.current);
            setModelTick((t) => t + 1);

            const ready = BASE_MODEL_FILES.every((f) => loadedFilesRef.current.has(f));
            onLoadProgress({
              loaded: loadedFilesRef.current.size,
              total: totalCount,
              label: ready ? 'All core anatomical systems ready' : `Loaded ${label}`,
              ready,
            });
            resolve();
          },
          undefined,
          () => {
            loadingFilesRef.current.delete(fileName);
            onLoadProgress({
              loaded: loadedFilesRef.current.size,
              total: totalCount,
              label: `Warning: failed to load ${fileName}`,
              ready: BASE_MODEL_FILES.every((f) => loadedFilesRef.current.has(f)),
              error: `Could not load ${fileName}`,
            });
            resolve();
          },
        );
      });

    // Load skeletal.glb first so bounding-box normalization is exact for all other systems
    const runQueue = async () => {
      if (pending.includes('skeletal.glb')) {
        await loadOne('skeletal.glb');
      }
      await Promise.all(pending.filter((f) => f !== 'skeletal.glb').map(loadOne));
    };

    void runQueue();

    return () => {
      active = false;
      dracoLoader.dispose();
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [loadMuscular, loadJoints, loadLymphatic]);

  // Synchronize visibility, opacity, X-Ray, isolate, clipping planes, and selection highlight
  useEffect(() => {
    const selectedId = selectedStructure?.meshId ?? null;
    const hoveredId = hoveredIdRef.current;
    const activePlanes = sectionMode === 'none' ? [] : [clipPlaneRef.current];
    const hasClip = activePlanes.length > 0;
    const xrayColor = new THREE.Color('#2dd4bf');
    const selectedXrayColor = new THREE.Color('#67e8f9');
    const selectedTint = new THREE.Color('#5eead4');

    for (const rec of recordsRef.current) {
      const sysVisible = visibleSystems[rec.system];
      const sysOpacity = systemOpacity[rec.system];
      const isSelected = rec.id === selectedId;
      const isHovered = rec.id === hoveredId;

      if (isolateMode && selectedId) {
        rec.mesh.visible = isSelected;
      } else {
        rec.mesh.visible = sysVisible && sysOpacity > 0.02;
      }

      const mat = rec.baseMat;
      const prevTransparent = mat.transparent;
      const prevHasClip = (mat.clippingPlanes?.length ?? 0) > 0;
      const prevSide = mat.side;
      mat.clippingPlanes = activePlanes;
      mat.side = hasClip || isSelected ? THREE.DoubleSide : THREE.FrontSide;
      const effScale = isSelected ? 1 : rec.opacityScale;

      if (xrayMode) {
        mat.transparent = true;
        mat.depthWrite = isSelected;
        mat.opacity = isSelected ? 0.96 : isHovered ? 0.55 : Math.min(0.24, sysOpacity * effScale * 0.28);
        mat.color.copy(isSelected ? selectedXrayColor : rec.baseColor.clone().lerp(xrayColor, 0.58));
        mat.emissive.set(isSelected ? '#14b8a6' : isHovered ? '#0d9488' : '#083344');
        mat.emissiveIntensity = isSelected ? 0.72 : isHovered ? 0.4 : 0.24;
      } else {
        const finalOpacity = isolateMode && isSelected ? 1 : sysOpacity * effScale;
        mat.transparent = finalOpacity < 0.99;
        mat.depthWrite = finalOpacity >= 0.65 || isSelected;
        mat.opacity = finalOpacity;
        mat.color.copy(isSelected ? rec.baseColor.clone().lerp(selectedTint, 0.35) : rec.baseColor);
        mat.emissive.set(isSelected ? '#14b8a6' : isHovered ? '#0f766e' : '#000000');
        mat.emissiveIntensity = isSelected ? 0.5 : isHovered ? 0.24 : 0;
      }

      // Only trigger shader recompilation when compilation-affecting flags actually flip
      if (prevTransparent !== mat.transparent || prevHasClip !== hasClip || prevSide !== mat.side) {
        mat.needsUpdate = true;
      }
    }
    invalidate();
  }, [visibleSystems, systemOpacity, selectedStructure, xrayMode, isolateMode, sectionMode, sectionOffset, modelTick, invalidate]);

  // Camera reset
  useEffect(() => {
    if (resetToken === 0) return;
    goalPosRef.current = new THREE.Vector3(0.26, 0.08, 3.28);
    goalTargetRef.current = new THREE.Vector3(0, -0.06, 0);
    invalidate();
  }, [resetToken, invalidate]);

  // Explicit camera transition goal (system switch / search jump)
  useEffect(() => {
    if (!cameraGoal) return;
    goalPosRef.current = new THREE.Vector3(...cameraGoal.position);
    goalTargetRef.current = new THREE.Vector3(...cameraGoal.target);
    invalidate();
  }, [cameraGoal, invalidate]);

  // Toolbar Zoom +/- buttons
  useEffect(() => {
    if (zoomSignal.seq === 0 || !controlsRef.current) return;
    const target = controlsRef.current.target;
    const dir = camera.position.clone().sub(target);
    const nextLen = Math.max(0.42, Math.min(5.2, dir.length() * zoomSignal.delta));
    goalPosRef.current = target.clone().add(dir.normalize().multiplyScalar(nextLen));
    goalTargetRef.current = target.clone();
    invalidate();
  }, [zoomSignal, camera, invalidate]);

  // Smooth damped camera transition inside useFrame
  useFrame(() => {
    const controls = controlsRef.current;
    if (!controls) return;
    if (goalPosRef.current && goalTargetRef.current) {
      const alpha = prefersReduced ? 1 : 0.14;
      camera.position.lerp(goalPosRef.current, alpha);
      controls.target.lerp(goalTargetRef.current, alpha);
      controls.update();
      if (
        camera.position.distanceTo(goalPosRef.current) < 0.01 &&
        controls.target.distanceTo(goalTargetRef.current) < 0.01
      ) {
        goalPosRef.current = null;
        goalTargetRef.current = null;
      } else {
        invalidate();
      }
    }
  });

  const handleClick = (e: ThreeEvent<MouseEvent>) => {
    e.stopPropagation();
    const id = e.object.userData?.atlasId as string | undefined;
    if (!id) return;
    const found = catalogRef.current.find((c) => c.meshId === id);
    if (!found) return;
    onSelectStructure(found);
    // Gently frame the selected organ
    const tgt = new THREE.Vector3(...found.center);
    const radius = Math.max(...found.size, 0.12);
    const dist = Math.max(0.55, Math.min(2.2, radius * 3.8));
    const viewDir = camera.position.clone().sub(controlsRef.current?.target ?? new THREE.Vector3()).normalize();
    goalTargetRef.current = tgt;
    goalPosRef.current = tgt.clone().add(viewDir.multiplyScalar(dist));
    invalidate();
  };

  const applyHoverVisual = (id: string | null, hovered: boolean) => {
    if (!id || id === selectedIdRef.current) return;
    const rec = recordsByIdRef.current.get(id);
    if (!rec) return;
    if (xrayModeRef.current) {
      rec.baseMat.emissive.set(hovered ? '#0d9488' : '#083344');
      rec.baseMat.emissiveIntensity = hovered ? 0.42 : 0.24;
    } else {
      rec.baseMat.emissive.set(hovered ? '#0f766e' : '#000000');
      rec.baseMat.emissiveIntensity = hovered ? 0.28 : 0;
    }
    invalidate();
  };

  const handlePointerOver = (e: ThreeEvent<PointerEvent>) => {
    e.stopPropagation();
    const id = e.object.userData?.atlasId as string | undefined;
    if (!id || id === hoveredIdRef.current) return;
    applyHoverVisual(hoveredIdRef.current, false);
    hoveredIdRef.current = id;
    applyHoverVisual(id, true);
    document.body.style.cursor = 'pointer';
  };

  const handlePointerOut = () => {
    applyHoverVisual(hoveredIdRef.current, false);
    hoveredIdRef.current = null;
    document.body.style.cursor = 'default';
  };

  return (
    <>
      <color attach="background" args={['#04080a']} />
      <fog attach="fog" args={['#04080a', 4.5, 9.5]} />

      {/* Precision medical studio lighting (cool cyan/teal rim + soft neutral key) */}
      <hemisphereLight args={['#d8f3f0', '#061418', 0.9]} />
      <directionalLight position={[2.8, 3.6, 3.2]} intensity={1.95} color="#f1f7f6" />
      <directionalLight position={[-3.2, 1.8, -2.4]} intensity={1.25} color="#67e8f9" />
      <directionalLight position={[0.4, -1.6, 2.5]} intensity={0.48} color="#2dd4bf" />

      <LaboratoryStage />

      <group
        ref={rootGroupRef}
        onClick={handleClick}
        onPointerOver={handlePointerOver}
        onPointerOut={handlePointerOut}
      />

      {/* Crisp floating 3D callout pin for selected anatomical structure (fixed screen scale) */}
      {showLabels && selectedStructure && (
        <Html
          position={selectedStructure.center}
          style={{ pointerEvents: 'none', transform: 'translate(-50%, -135%)' }}
        >
          <div className="flex flex-col items-center">
            <div className="flex items-center gap-2 whitespace-nowrap rounded-full border border-[#2dd4bf]/70 bg-[#041013]/92 px-3 py-1 shadow-[0_8px_28px_rgba(20,184,166,0.32)] backdrop-blur-md">
              <span className="h-1.5 w-1.5 shrink-0 rounded-full bg-[#67e8f9]" />
              <span className="font-mono-sci text-[10.5px] font-medium tracking-wide text-[#eef5f4]">
                {selectedStructure.displayName}
              </span>
            </div>
            <div className="h-3 w-px bg-[#2dd4bf]/75" />
            <div className="h-1.5 w-1.5 rounded-full bg-[#67e8f9] shadow-[0_0_8px_#67e8f9]" />
          </div>
        </Html>
      )}

      {/* Subtle cross-section indicator plane */}
      {sectionMode !== 'none' && (
        <mesh
          position={[
            sectionMode === 'sagittal' ? sectionOffset * 0.48 : 0,
            sectionMode === 'axial' ? sectionOffset * 0.92 : 0,
            sectionMode === 'coronal' ? sectionOffset * 0.36 : 0,
          ]}
          rotation={[
            sectionMode === 'axial' ? -Math.PI / 2 : 0,
            sectionMode === 'sagittal' ? Math.PI / 2 : 0,
            0,
          ]}
        >
          <planeGeometry args={[1.6, 2.1]} />
          <meshBasicMaterial
            color="#2dd4bf"
            transparent
            opacity={0.07}
            side={THREE.DoubleSide}
            depthWrite={false}
          />
        </mesh>
      )}

      <OrbitControls
        ref={controlsRef}
        target={[0, -0.06, 0]}
        enableDamping
        dampingFactor={0.08}
        minDistance={0.38}
        maxDistance={5.4}
        mouseButtons={{
          LEFT: toolMode === 'pan' ? THREE.MOUSE.PAN : THREE.MOUSE.ROTATE,
          MIDDLE: THREE.MOUSE.DOLLY,
          RIGHT: THREE.MOUSE.PAN,
        }}
        touches={{
          ONE: toolMode === 'pan' ? THREE.TOUCH.PAN : THREE.TOUCH.ROTATE,
          TWO: THREE.TOUCH.DOLLY_PAN,
        }}
        onStart={() => {
          goalPosRef.current = null;
          goalTargetRef.current = null;
        }}
      />
    </>
  );
}

export function AtlasViewport3D(props: AtlasViewportProps) {
  const [webglOk] = useState(() => hasWebGL());

  if (!webglOk) {
    return (
      <div className="flex h-full items-center justify-center p-8 text-center">
        <div className="atlas-glass max-w-md rounded-2xl p-6">
          <div className="font-mono-sci text-[10px] tracking-[0.2em] text-[#2dd4bf] uppercase">
            WebGL Unavailable
          </div>
          <h3 className="mt-2 font-display text-lg font-semibold text-[#eef5f4]">
            Interactive 3D requires WebGL
          </h3>
          <p className="mt-2 text-xs leading-relaxed text-[#8ca3a5]">
            Your browser or device does not currently expose WebGL acceleration. You can still
            explore the 10 anatomical systems, search structures, view system connections, and
            inspect the Microscopic Explorer.
          </p>
        </div>
      </div>
    );
  }

  return (
    <CanvasErrorBoundary>
      <div className="atlas-viewport-bg h-full w-full">
        <Canvas
          frameloop="demand"
          camera={{ position: [0.26, 0.08, 3.28], fov: 38, near: 0.04, far: 30 }}
          dpr={[1, 1.75]}
          gl={{
            antialias: true,
            powerPreference: 'high-performance',
            alpha: false,
          }}
          onPointerMissed={() => props.onSelectStructure(null)}
        >
          <AnatomyScene {...props} />
        </Canvas>
      </div>
    </CanvasErrorBoundary>
  );
}

export { OPTIONAL_MODEL_FILES };
