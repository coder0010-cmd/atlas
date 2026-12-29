import {
  Activity,
  BookOpen,
  Compass,
  Crosshair,
  Eye,
  EyeOff,
  Focus,
  Info,
  Layers,
  Microscope,
  Move,
  Network,
  RotateCcw,
  Scan,
  Scissors,
  Search,
  SlidersHorizontal,
  Tag,
  X,
  ZoomIn,
  ZoomOut,
} from 'lucide-react';
import { useCallback, useEffect, useMemo, useState } from 'react';
import { AttributionModal } from './components/AttributionModal';
import { AxiomCompanion } from './components/AxiomCompanion';
import { ConnectionsView } from './components/ConnectionsView';
import { MicroExplorerView } from './components/micro/MicroExplorerView';
import { SearchModal } from './components/SearchModal';
import { AtlasViewport3D } from './components/viewport/AtlasViewport3D';
import { resolveAnatomyInfo } from './data/anatomyKnowledge';
import { BODY_SYSTEM_IDS, SYSTEM_LIST, SYSTEM_MAP } from './data/systems';
import type {
  AppViewMode,
  BodySystemId,
  MicroSpecimen,
  SectionPlaneMode,
  StructureReference,
  SystemId,
  ToolMode,
} from './types/atlas';

function buildInitialVisibility(): Record<BodySystemId, boolean> {
  return Object.fromEntries(
    BODY_SYSTEM_IDS.map((id) => [id, SYSTEM_MAP[id].defaultVisible]),
  ) as Record<BodySystemId, boolean>;
}

function buildInitialOpacity(): Record<BodySystemId, number> {
  return Object.fromEntries(
    BODY_SYSTEM_IDS.map((id) => [id, SYSTEM_MAP[id].defaultOpacity]),
  ) as Record<BodySystemId, number>;
}

export function App() {
  const [viewMode, setViewMode] = useState<AppViewMode>('macro');
  const [activeSystem, setActiveSystem] = useState<SystemId>('overview');
  const [visibleSystems, setVisibleSystems] = useState<Record<BodySystemId, boolean>>(
    buildInitialVisibility,
  );
  const [systemOpacity, setSystemOpacity] = useState<Record<BodySystemId, number>>(
    buildInitialOpacity,
  );
  const [selectedStructure, setSelectedStructure] = useState<StructureReference | null>(null);
  const [catalog, setCatalog] = useState<StructureReference[]>([]);
  const [loadState, setLoadState] = useState<{
    loaded: number;
    total: number;
    label: string;
    ready: boolean;
    error?: string;
  }>({
    loaded: 0,
    total: 4,
    label: 'Initializing Z-Anatomy core…',
    ready: false,
  });

  // Optional heavy GLB lazy-load flags
  const [loadMuscular, setLoadMuscular] = useState(false);
  const [loadJoints, setLoadJoints] = useState(false);
  const [loadLymphatic, setLoadLymphatic] = useState(false);

  // Inspection & camera controls
  const [xrayMode, setXrayMode] = useState(false);
  const [isolateMode, setIsolateMode] = useState(false);
  const [showLabels, setShowLabels] = useState(true);
  const [toolMode, setToolMode] = useState<ToolMode>('rotate');
  const [sectionMode, setSectionMode] = useState<SectionPlaneMode>('none');
  const [sectionOffset, setSectionOffset] = useState(0);
  const [resetToken, setResetToken] = useState(0);
  const [zoomSignal, setZoomSignal] = useState({ delta: 1, seq: 0 });
  const [cameraGoal, setCameraGoal] = useState<{
    position: [number, number, number];
    target: [number, number, number];
    seq: number;
  } | null>(null);

  // Panels & modals
  const [searchOpen, setSearchOpen] = useState(false);
  const [attributionOpen, setAttributionOpen] = useState(false);
  const [layersDrawerOpen, setLayersDrawerOpen] = useState(false);
  const [sectionDrawerOpen, setSectionDrawerOpen] = useState(false);
  const [mobileLeftOpen, setMobileLeftOpen] = useState(false);
  const [mobileRightOpen, setMobileRightOpen] = useState(false);
  const [microSpecimenId, setMicroSpecimenId] = useState<string | null>(null);

  // Global keyboard shortcuts (Cmd/Ctrl+K or / for search, R to reset, X for X-Ray, L for labels)
  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      const target = e.target as HTMLElement | null;
      const isInput =
        target?.tagName === 'INPUT' ||
        target?.tagName === 'TEXTAREA' ||
        target?.isContentEditable;

      if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === 'k') {
        e.preventDefault();
        setSearchOpen((prev) => !prev);
        return;
      }
      if (isInput) return;
      if (e.key === '/') {
        e.preventDefault();
        setSearchOpen(true);
      } else if (e.key === 'Escape') {
        setSearchOpen(false);
        setAttributionOpen(false);
        setMobileLeftOpen(false);
        setMobileRightOpen(false);
      } else if (e.key.toLowerCase() === 'x' && viewMode === 'macro') {
        setXrayMode((v) => !v);
      } else if (e.key.toLowerCase() === 'r' && viewMode === 'macro') {
        setResetToken((t) => t + 1);
      } else if (e.key.toLowerCase() === 'l' && viewMode === 'macro') {
        setShowLabels((v) => !v);
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [viewMode]);

  const ensureLazyAssetsForSystem = useCallback((id: SystemId) => {
    if (id === 'muscular') setLoadMuscular(true);
    if (id === 'skeletal') setLoadJoints(true);
    if (id === 'circulatory' || id === 'endocrine') setLoadLymphatic(true);
  }, []);

  const handleSelectSystem = useCallback(
    (id: SystemId) => {
      setViewMode('macro');
      setActiveSystem(id);
      setIsolateMode(false);
      setSelectedStructure(null);
      setMobileLeftOpen(false);

      if (id === 'overview') {
        setVisibleSystems(buildInitialVisibility());
        setCameraGoal((prev) => ({
          position: SYSTEM_MAP.overview.cameraHint.position,
          target: SYSTEM_MAP.overview.cameraHint.target,
          seq: (prev?.seq ?? 0) + 1,
        }));
        return;
      }

      ensureLazyAssetsForSystem(id);
      setVisibleSystems((prev) => ({ ...prev, [id]: true }));
      const hint = SYSTEM_MAP[id].cameraHint;
      setCameraGoal((prev) => ({
        position: hint.position,
        target: hint.target,
        seq: (prev?.seq ?? 0) + 1,
      }));
    },
    [ensureLazyAssetsForSystem],
  );

  const handleToggleVisibility = useCallback(
    (id: BodySystemId) => {
      ensureLazyAssetsForSystem(id);
      setVisibleSystems((prev) => ({ ...prev, [id]: !prev[id] }));
    },
    [ensureLazyAssetsForSystem],
  );

  const handleSelectStructure = useCallback(
    (structure: StructureReference | null) => {
      setSelectedStructure(structure);
      if (!structure) {
        setIsolateMode(false);
        return;
      }
      setActiveSystem(structure.system);
      setVisibleSystems((prev) => ({ ...prev, [structure.system]: true }));
      if (typeof window !== 'undefined' && window.innerWidth < 1024) {
        setMobileRightOpen(true);
      }
    },
    [],
  );

  const handleJumpFromSearch = useCallback(
    (structure: StructureReference) => {
      setViewMode('macro');
      setIsolateMode(false);
      setSelectedStructure(structure);
      setActiveSystem(structure.system);
      ensureLazyAssetsForSystem(structure.system);
      setVisibleSystems((prev) => ({ ...prev, [structure.system]: true }));

      const [cx, cy, cz] = structure.center;
      const radius = Math.max(...structure.size, 0.14);
      const dist = Math.max(0.58, Math.min(2.1, radius * 3.8));
      setCameraGoal((prev) => ({
        position: [cx + dist * 0.28, cy + dist * 0.12, cz + dist],
        target: [cx, cy, cz],
        seq: (prev?.seq ?? 0) + 1,
      }));
      if (typeof window !== 'undefined' && window.innerWidth < 1024) {
        setMobileRightOpen(true);
      }
    },
    [ensureLazyAssetsForSystem],
  );

  const handleOpenMicro = useCallback((specimenId?: string) => {
    setMicroSpecimenId(specimenId ?? null);
    setViewMode('micro');
    setMobileLeftOpen(false);
    setMobileRightOpen(false);
  }, []);

  const handleSelectMicroFromSearch = useCallback((specimen: MicroSpecimen) => {
    setMicroSpecimenId(specimen.id);
    setViewMode('micro');
  }, []);

  const systemMeshCounts = useMemo(() => {
    const counts: Record<BodySystemId, number> = {
      skeletal: 0,
      muscular: 0,
      nervous: 0,
      circulatory: 0,
      respiratory: 0,
      digestive: 0,
      urinary: 0,
      endocrine: 0,
      reproductive: 0,
    };
    for (const item of catalog) {
      counts[item.system] += 1;
    }
    return counts;
  }, [catalog]);

  const activeSystemMeta = SYSTEM_MAP[activeSystem];
  const resolvedInfo = useMemo(() => {
    if (!selectedStructure) return null;
    return resolveAnatomyInfo(
      selectedStructure.displayName,
      selectedStructure.name,
      selectedStructure.system,
    );
  }, [selectedStructure]);

  const leftSidebarContent = (
    <div className="flex h-full flex-col">
      <div className="flex items-center justify-between border-b border-[#5eead4]/12 px-4 py-3">
        <div>
          <div className="font-mono-sci text-[9.5px] font-semibold tracking-[0.18em] text-[#2dd4bf] uppercase">
            Systems Index
          </div>
          <div className="mt-0.5 text-[10.5px] text-[#7a9496]">
            {catalog.length > 0
              ? `${catalog.length.toLocaleString()} structures loaded`
              : 'Loading anatomy layers…'}
          </div>
        </div>
        <button
          type="button"
          onClick={() => setMobileLeftOpen(false)}
          aria-label="Close systems drawer"
          className="rounded-lg border border-[#5eead4]/16 p-1 text-[#8ca3a5] lg:hidden"
        >
          <X className="h-4 w-4" />
        </button>
      </div>

      <nav className="atlas-scroll flex-1 space-y-1 overflow-y-auto p-2.5">
        {SYSTEM_LIST.map((sys) => {
          const isActive = activeSystem === sys.id && viewMode === 'macro';
          const isBodySys = sys.id !== 'overview';
          const isVisible = isBodySys ? visibleSystems[sys.id as BodySystemId] : true;
          const count = isBodySys ? systemMeshCounts[sys.id as BodySystemId] : catalog.length;

          return (
            <div
              key={sys.id}
              className={`group flex items-center gap-1 rounded-xl border transition ${
                isActive
                  ? 'border-[#2dd4bf]/50 bg-[#0d282c]/82 text-[#eef5f4]'
                  : 'border-transparent bg-transparent text-[#9bb1b2] hover:border-[#5eead4]/18 hover:bg-[#081519]/75 hover:text-[#eef5f4]'
              }`}
            >
              <button
                type="button"
                onClick={() => handleSelectSystem(sys.id)}
                className="flex min-w-0 flex-1 items-center gap-2.5 px-3 py-2 text-left"
              >
                <span
                  className="h-2.5 w-2.5 shrink-0 rounded-full ring-2 ring-[#04080a]"
                  style={{
                    backgroundColor: sys.accentHex,
                    opacity: isVisible ? 1 : 0.25,
                  }}
                />
                <div className="min-w-0 flex-1">
                  <div className="truncate text-xs font-medium">{sys.name}</div>
                  <div className="flex items-center gap-1.5 font-mono-sci text-[9px] text-[#6d8789]">
                    <span>{sys.code}</span>
                    {count > 0 && <span>· {count}</span>}
                    {sys.id === 'muscular' && !loadMuscular && (
                      <span className="text-[#2dd4bf]/80">· lazy</span>
                    )}
                  </div>
                </div>
              </button>

              {isBodySys && (
                <button
                  type="button"
                  onClick={() => handleToggleVisibility(sys.id as BodySystemId)}
                  aria-label={`${isVisible ? 'Hide' : 'Show'} ${sys.name}`}
                  title={`${isVisible ? 'Hide' : 'Show'} ${sys.name}`}
                  className="mr-1.5 rounded-lg p-1.5 text-[#789294] transition hover:bg-[#0f2e33] hover:text-[#eef5f4]"
                >
                  {isVisible ? <Eye className="h-3.5 w-3.5" /> : <EyeOff className="h-3.5 w-3.5 opacity-55" />}
                </button>
              )}
            </div>
          );
        })}
      </nav>

      {/* Quick Educational & Mode Footer */}
      <div className="border-t border-[#5eead4]/12 p-3 space-y-1.5">
        <button
          type="button"
          onClick={() => {
            setViewMode('connections');
            setMobileLeftOpen(false);
          }}
          className="flex w-full items-center justify-between rounded-xl border border-[#5eead4]/14 bg-[#071216]/75 px-3 py-2 text-[11px] text-[#b2c5c5] transition hover:border-[#2dd4bf]/45 hover:text-[#eef5f4]"
        >
          <span className="inline-flex items-center gap-2">
            <Network className="h-3.5 w-3.5 text-[#2dd4bf]" />
            System Connections
          </span>
          <span className="font-mono-sci text-[9px] text-[#67e8f9]">12</span>
        </button>
        <button
          type="button"
          onClick={() => handleOpenMicro()}
          className="flex w-full items-center justify-between rounded-xl border border-[#5eead4]/14 bg-[#071216]/75 px-3 py-2 text-[11px] text-[#b2c5c5] transition hover:border-[#2dd4bf]/45 hover:text-[#eef5f4]"
        >
          <span className="inline-flex items-center gap-2">
            <Microscope className="h-3.5 w-3.5 text-[#67e8f9]" />
            Microscopic Explorer
          </span>
          <span className="font-mono-sci text-[9px] text-[#67e8f9]">8</span>
        </button>
        <div className="pt-1 text-center font-mono-sci text-[8.5px] leading-snug tracking-[0.04em] text-[#5e7779]">
          Z-Anatomy (CC-BY-SA 4.0) · BodyParts3D
          <br />
          Educational Reference · Non-Diagnostic
        </div>
      </div>
    </div>
  );

  const rightSidebarContent = (
    <div className="flex h-full flex-col">
      <div className="flex items-center justify-between border-b border-[#5eead4]/12 px-4 py-3">
        <div className="flex items-center gap-2">
          <BookOpen className="h-3.5 w-3.5 text-[#2dd4bf]" />
          <span className="font-mono-sci text-[9.5px] font-semibold tracking-[0.18em] text-[#eef5f4] uppercase">
            {selectedStructure ? 'Structure Inspector' : 'System Dossier'}
          </span>
        </div>
        <button
          type="button"
          onClick={() => setMobileRightOpen(false)}
          aria-label="Close inspector drawer"
          className="rounded-lg border border-[#5eead4]/16 p-1 text-[#8ca3a5] lg:hidden"
        >
          <X className="h-4 w-4" />
        </button>
      </div>

      <div className="atlas-scroll flex-1 overflow-y-auto p-4 space-y-4">
        {selectedStructure && resolvedInfo ? (
          <>
            <div>
              <div className="flex flex-wrap items-center gap-2">
                <span
                  className="inline-flex items-center gap-1.5 rounded-full border border-[#5eead4]/22 bg-[#071317] px-2.5 py-0.5 font-mono-sci text-[9px] tracking-[0.12em] text-[#c7d7d6] uppercase"
                >
                  <span
                    className="h-1.5 w-1.5 rounded-full"
                    style={{ backgroundColor: SYSTEM_MAP[selectedStructure.system].accentHex }}
                  />
                  {SYSTEM_MAP[selectedStructure.system].name}
                </span>
                <span
                  className={`rounded-full border px-2 py-0.5 font-mono-sci text-[8.5px] uppercase ${
                    resolvedInfo.isCuratedDetail
                      ? 'border-[#2dd4bf]/35 bg-[#0a2326] text-[#5eead4]'
                      : 'border-[#5eead4]/16 bg-[#071114] text-[#8ca3a5]'
                  }`}
                >
                  {resolvedInfo.isCuratedDetail ? 'Curated Entry' : 'System Context'}
                </span>
              </div>

              <h2 className="mt-2.5 font-display text-lg font-semibold leading-tight text-[#eef5f4]">
                {resolvedInfo.title}
              </h2>
              {resolvedInfo.latinName && (
                <div className="mt-0.5 font-mono-sci text-[10.5px] italic text-[#67e8f9]/90">
                  {resolvedInfo.latinName}
                </div>
              )}

              <div className="mt-3 flex gap-2">
                <button
                  type="button"
                  onClick={() => setIsolateMode((v) => !v)}
                  className={`flex-1 inline-flex items-center justify-center gap-1.5 rounded-xl border px-3 py-1.5 text-[11px] font-medium transition ${
                    isolateMode
                      ? 'border-[#2dd4bf]/70 bg-[#0e3237] text-[#eef5f4]'
                      : 'border-[#5eead4]/18 bg-[#071216] text-[#b2c5c5] hover:border-[#2dd4bf]/45'
                  }`}
                >
                  <Focus className="h-3.5 w-3.5" />
                  {isolateMode ? 'Unisolate' : 'Isolate'}
                </button>
                <button
                  type="button"
                  onClick={() => {
                    setSelectedStructure(null);
                    setIsolateMode(false);
                  }}
                  className="rounded-xl border border-[#5eead4]/18 bg-[#071216] px-3 py-1.5 text-[11px] text-[#8ca3a5] transition hover:text-[#eef5f4]"
                >
                  Clear
                </button>
              </div>
            </div>

            <div className="rounded-xl border border-[#5eead4]/14 bg-[#071317]/82 p-3.5 space-y-3">
              <div>
                <div className="font-mono-sci text-[9px] tracking-[0.14em] text-[#2dd4bf] uppercase">
                  Primary Function
                </div>
                <p className="mt-1 text-xs leading-relaxed text-[#c6d6d5]">
                  {resolvedInfo.function}
                </p>
              </div>
              <div className="border-t border-[#5eead4]/10 pt-2.5">
                <div className="font-mono-sci text-[9px] tracking-[0.14em] text-[#2dd4bf] uppercase">
                  Anatomical Location
                </div>
                <p className="mt-1 text-xs leading-relaxed text-[#a8bdbe]">
                  {resolvedInfo.location}
                </p>
              </div>
            </div>

            <div className="rounded-xl border border-[#5eead4]/12 bg-[#061014]/75 p-3.5">
              <div className="font-mono-sci text-[9px] tracking-[0.14em] text-[#67e8f9] uppercase">
                Scientific Notes
              </div>
              <p className="mt-1.5 text-[11.5px] leading-relaxed text-[#9bb1b2]">
                {resolvedInfo.scientificNotes}
              </p>
            </div>

            <div>
              <div className="font-mono-sci text-[9px] tracking-[0.14em] text-[#2dd4bf] uppercase">
                Related Structures
              </div>
              <div className="mt-2 flex flex-wrap gap-1.5">
                {resolvedInfo.relatedStructures.map((rel) => (
                  <button
                    key={rel}
                    type="button"
                    onClick={() => setSearchOpen(true)}
                    className="rounded-lg border border-[#5eead4]/16 bg-[#071317] px-2.5 py-1 text-[10.5px] text-[#b2c5c5] transition hover:border-[#2dd4bf]/45 hover:text-[#eef5f4]"
                  >
                    {rel}
                  </button>
                ))}
              </div>
            </div>

            {resolvedInfo.microLink && (
              <button
                type="button"
                onClick={() => handleOpenMicro(resolvedInfo.microLink)}
                className="flex w-full items-center justify-between rounded-xl border border-[#2dd4bf]/35 bg-[#0b252a]/80 px-3.5 py-2.5 text-left transition hover:border-[#67e8f9]/65"
              >
                <div>
                  <div className="font-mono-sci text-[9px] tracking-[0.12em] text-[#67e8f9] uppercase">
                    Cellular Drill-Down
                  </div>
                  <div className="mt-0.5 text-xs font-medium text-[#eef5f4]">
                    Open Microscopic Explorer
                  </div>
                </div>
                <Microscope className="h-4 w-4 text-[#2dd4bf]" />
              </button>
            )}

            <div className="border-t border-[#5eead4]/10 pt-3 font-mono-sci text-[9.5px] leading-relaxed text-[#6f8a8c]">
              <div>Source Mesh: {selectedStructure.sourceFile}</div>
              <div>Ref: {resolvedInfo.reference}</div>
            </div>
          </>
        ) : (
          <>
            <div>
              <div className="flex items-center gap-2">
                <span
                  className="h-2.5 w-2.5 rounded-full"
                  style={{ backgroundColor: activeSystemMeta.accentHex }}
                />
                <span className="font-mono-sci text-[9.5px] tracking-[0.14em] text-[#2dd4bf] uppercase">
                  {activeSystemMeta.code}
                </span>
              </div>
              <h2 className="mt-1.5 font-display text-xl font-semibold text-[#eef5f4]">
                {activeSystemMeta.name}
              </h2>
              <p className="mt-2 text-xs leading-relaxed text-[#b2c5c5]">
                {activeSystemMeta.summary}
              </p>
            </div>

            <div className="rounded-xl border border-[#5eead4]/14 bg-[#071317]/82 p-3.5">
              <div className="font-mono-sci text-[9px] tracking-[0.14em] text-[#2dd4bf] uppercase">
                Primary Role
              </div>
              <p className="mt-1 text-xs leading-relaxed text-[#c6d6d5]">
                {activeSystemMeta.primaryRole}
              </p>
            </div>

            <div>
              <div className="font-mono-sci text-[9px] tracking-[0.14em] text-[#67e8f9] uppercase">
                Key Anatomical Structures
              </div>
              <div className="mt-2 flex flex-wrap gap-1.5">
                {activeSystemMeta.keyStructures.map((item) => (
                  <button
                    key={item}
                    type="button"
                    onClick={() => setSearchOpen(true)}
                    className="rounded-lg border border-[#5eead4]/16 bg-[#071317] px-2.5 py-1 text-[10.5px] text-[#b2c5c5] transition hover:border-[#2dd4bf]/45 hover:text-[#eef5f4]"
                  >
                    {item}
                  </button>
                ))}
              </div>
            </div>

            <div>
              <div className="font-mono-sci text-[9px] tracking-[0.14em] text-[#2dd4bf] uppercase">
                Connected Systems
              </div>
              <div className="mt-2 grid grid-cols-2 gap-1.5">
                {activeSystemMeta.connectedSystems.map((cid) => {
                  const meta = SYSTEM_MAP[cid];
                  return (
                    <button
                      key={cid}
                      type="button"
                      onClick={() => handleSelectSystem(cid)}
                      className="flex items-center gap-2 rounded-lg border border-[#5eead4]/12 bg-[#061014] px-2.5 py-1.5 text-left text-[11px] text-[#b2c5c5] transition hover:border-[#2dd4bf]/40 hover:text-[#eef5f4]"
                    >
                      <span
                        className="h-2 w-2 shrink-0 rounded-full"
                        style={{ backgroundColor: meta.accentHex }}
                      />
                      <span className="truncate">{meta.shortName}</span>
                    </button>
                  );
                })}
              </div>
            </div>

            <div className="rounded-xl border border-[#5eead4]/12 bg-[#061014]/75 p-3 text-[11px] leading-relaxed text-[#8ca3a5]">
              <div className="mb-1 flex items-center gap-1.5 font-mono-sci text-[9px] text-[#67e8f9] uppercase">
                <Activity className="h-3 w-3" />
                Educational Note
              </div>
              {activeSystemMeta.educationalNote}
            </div>

            <div className="rounded-xl border border-amber-400/20 bg-amber-500/6 p-3 text-[10.5px] leading-relaxed text-amber-100/80">
              Click any 3D organ or bone directly in the viewport to inspect its anatomy, or press{' '}
              <kbd className="rounded border border-amber-200/25 px-1 font-mono-sci text-[9px]">
                ⌘K
              </kbd>{' '}
              to search all indexed structures.
            </div>
          </>
        )}
      </div>
    </div>
  );

  return (
    <div className="flex h-full w-full flex-col overflow-hidden bg-[#04080a] text-[#eef5f4]">
      {/* Top Obsidian Medical Header */}
      <header className="atlas-glass z-30 flex h-14 shrink-0 items-center justify-between gap-2 border-b border-[#5eead4]/14 px-3 sm:px-5">
        <div className="flex min-w-0 items-center gap-2.5">
          <button
            type="button"
            onClick={() => setMobileLeftOpen((v) => !v)}
            aria-label="Toggle systems menu"
            className="inline-flex h-8 w-8 items-center justify-center rounded-lg border border-[#5eead4]/18 bg-[#071317] text-[#2dd4bf] lg:hidden"
          >
            <Layers className="h-4 w-4" />
          </button>

          <button
            type="button"
            onClick={() => handleSelectSystem('overview')}
            className="flex min-w-0 items-center gap-2.5 text-left"
          >
            <div className="flex h-8 w-8 shrink-0 items-center justify-center rounded-xl border border-[#2dd4bf]/40 bg-gradient-to-br from-[#0e3237] to-[#051013] shadow-[0_0_20px_-6px_rgba(45,212,191,0.5)]">
              <Compass className="h-4 w-4 text-[#67e8f9]" />
            </div>
            <div className="min-w-0">
              <div className="font-display text-sm font-semibold tracking-[0.22em] text-[#eef5f4]">
                A.T.L.A.S.
              </div>
              <div className="hidden truncate font-mono-sci text-[8.5px] tracking-[0.12em] text-[#6d8789] uppercase xl:block">
                Anatomical Technology &amp; Lifeform Analysis System
              </div>
            </div>
          </button>
        </div>

        {/* Center Mode Switcher */}
        <div className="hidden items-center gap-1 rounded-xl border border-[#5eead4]/14 bg-[#061014]/85 p-1 md:flex">
          {(
            [
              { id: 'macro', label: '3D Atlas', icon: Scan },
              { id: 'connections', label: 'Connections', icon: Network },
              { id: 'micro', label: 'Micro Lab', icon: Microscope },
            ] as const
          ).map((mode) => {
            const Icon = mode.icon;
            const active = viewMode === mode.id;
            return (
              <button
                key={mode.id}
                type="button"
                onClick={() => setViewMode(mode.id)}
                className={`inline-flex items-center gap-1.5 rounded-lg px-3 py-1.5 text-[11px] font-medium transition ${
                  active
                    ? 'bg-[#0f3136] text-[#eef5f4] shadow-[inset_0_0_0_1px_rgba(45,212,191,0.45)]'
                    : 'text-[#8ca3a5] hover:text-[#eef5f4]'
                }`}
              >
                <Icon className={`h-3.5 w-3.5 ${active ? 'text-[#2dd4bf]' : ''}`} />
                {mode.label}
              </button>
            );
          })}
        </div>

        {/* Right Actions */}
        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={() => setSearchOpen(true)}
            className="inline-flex h-8 items-center gap-2 rounded-xl border border-[#5eead4]/18 bg-[#071317]/90 px-2.5 text-xs text-[#9bb1b2] transition hover:border-[#2dd4bf]/50 hover:text-[#eef5f4] sm:px-3"
          >
            <Search className="h-3.5 w-3.5 text-[#2dd4bf]" />
            <span className="hidden sm:inline">Search</span>
            <kbd className="hidden rounded border border-[#5eead4]/18 px-1 font-mono-sci text-[9px] text-[#6d8789] md:inline">
              ⌘K
            </kbd>
          </button>

          <button
            type="button"
            onClick={() => setAttributionOpen(true)}
            aria-label="Open Scientific Scope and Attribution"
            title="Scientific Scope & Attribution"
            className="inline-flex h-8 w-8 items-center justify-center rounded-xl border border-[#5eead4]/18 bg-[#071317]/90 text-[#8ca3a5] transition hover:border-[#2dd4bf]/50 hover:text-[#eef5f4]"
          >
            <Info className="h-3.5 w-3.5" />
          </button>

          {viewMode === 'macro' && (
            <button
              type="button"
              onClick={() => setMobileRightOpen((v) => !v)}
              aria-label="Toggle structure inspector"
              className="inline-flex h-8 w-8 items-center justify-center rounded-lg border border-[#5eead4]/18 bg-[#071317] text-[#67e8f9] lg:hidden"
            >
              <BookOpen className="h-4 w-4" />
            </button>
          )}
        </div>
      </header>

      {/* Mobile View Mode Strip */}
      <div className="flex shrink-0 items-center justify-center gap-1 border-b border-[#5eead4]/12 bg-[#050b0e] px-2 py-1.5 md:hidden">
        {(
          [
            { id: 'macro', label: '3D Atlas', icon: Scan },
            { id: 'connections', label: 'Connections', icon: Network },
            { id: 'micro', label: 'Micro Lab', icon: Microscope },
          ] as const
        ).map((mode) => {
          const Icon = mode.icon;
          const active = viewMode === mode.id;
          return (
            <button
              key={mode.id}
              type="button"
              onClick={() => setViewMode(mode.id)}
              className={`inline-flex flex-1 items-center justify-center gap-1.5 rounded-lg py-1.5 text-[11px] font-medium transition ${
                active
                  ? 'bg-[#0f3136] text-[#eef5f4] ring-1 ring-[#2dd4bf]/40'
                  : 'text-[#8ca3a5]'
              }`}
            >
              <Icon className="h-3.5 w-3.5" />
              {mode.label}
            </button>
          );
        })}
      </div>

      {/* Main Workspace */}
      <main className="relative flex min-h-0 flex-1 overflow-hidden">
        {viewMode === 'connections' ? (
          <div className="h-full w-full">
            <ConnectionsView
              onJumpToSystem={(sys) => handleSelectSystem(sys)}
              onExit={() => setViewMode('macro')}
            />
          </div>
        ) : viewMode === 'micro' ? (
          <div className="h-full w-full">
            <MicroExplorerView
              initialSpecimenId={microSpecimenId}
              onExit={() => setViewMode('macro')}
            />
          </div>
        ) : (
          <>
            {/* Desktop Left Sidebar */}
            <aside className="atlas-glass z-20 hidden h-full w-64 shrink-0 border-r border-[#5eead4]/12 lg:block xl:w-72">
              {leftSidebarContent}
            </aside>

            {/* Mobile Left Slide-over */}
            {mobileLeftOpen && (
              <div
                className="fixed inset-0 z-40 bg-[#020506]/70 backdrop-blur-sm lg:hidden"
                onClick={() => setMobileLeftOpen(false)}
              >
                <aside
                  className="atlas-glass h-full w-72 max-w-[82vw] border-r border-[#5eead4]/20"
                  onClick={(e) => e.stopPropagation()}
                >
                  {leftSidebarContent}
                </aside>
              </div>
            )}

            {/* Center 3D Viewport */}
            <section className="relative flex-1 min-w-0 h-full overflow-hidden">
              <AtlasViewport3D
                visibleSystems={visibleSystems}
                systemOpacity={systemOpacity}
                activeSystem={activeSystem}
                selectedStructure={selectedStructure}
                onSelectStructure={handleSelectStructure}
                onCatalogReady={setCatalog}
                onLoadProgress={setLoadState}
                xrayMode={xrayMode}
                isolateMode={isolateMode}
                showLabels={showLabels}
                toolMode={toolMode}
                sectionMode={sectionMode}
                sectionOffset={sectionOffset}
                resetToken={resetToken}
                zoomSignal={zoomSignal}
                cameraGoal={cameraGoal}
                loadMuscular={loadMuscular}
                loadJoints={loadJoints}
                loadLymphatic={loadLymphatic}
              />

              {/* Top-left subtle status badges */}
              <div className="pointer-events-none absolute top-3 left-3 z-10 flex flex-wrap items-center gap-2 sm:top-4 sm:left-4">
                <div className="atlas-glass-subtle flex items-center gap-2 rounded-full px-3 py-1 font-mono-sci text-[9.5px] tracking-[0.12em] text-[#c7d7d6] uppercase">
                  <span
                    className={`h-1.5 w-1.5 rounded-full ${
                      loadState.ready ? 'bg-[#2dd4bf]' : 'atlas-pulse bg-[#67e8f9]'
                    }`}
                  />
                  <span>
                    {loadState.ready
                      ? `${activeSystemMeta.shortName}`
                      : loadState.label}
                  </span>
                </div>
                {xrayMode && (
                  <span className="rounded-full border border-[#67e8f9]/50 bg-[#082f49]/75 px-2.5 py-1 font-mono-sci text-[9px] tracking-[0.14em] text-[#67e8f9] uppercase backdrop-blur-md">
                    X-Ray Active
                  </span>
                )}
                {isolateMode && selectedStructure && (
                  <span className="rounded-full border border-[#2dd4bf]/50 bg-[#0d3b38]/80 px-2.5 py-1 font-mono-sci text-[9px] tracking-[0.14em] text-[#5eead4] uppercase backdrop-blur-md">
                    Isolated
                  </span>
                )}
                {sectionMode !== 'none' && (
                  <span className="rounded-full border border-emerald-400/45 bg-[#052e23]/80 px-2.5 py-1 font-mono-sci text-[9px] tracking-[0.14em] text-emerald-300 uppercase backdrop-blur-md">
                    {sectionMode} Cut
                  </span>
                )}
              </div>

              {/* Non-blocking subtle loading progress strip */}
              {!loadState.ready && (
                <div className="pointer-events-none absolute top-3 right-3 z-10 w-44 overflow-hidden rounded-full border border-[#5eead4]/22 bg-[#041013]/85 px-3 py-1.5 backdrop-blur-md sm:top-4 sm:right-4">
                  <div className="flex items-center justify-between font-mono-sci text-[9px] text-[#67e8f9]">
                    <span>GLB Stream</span>
                    <span>
                      {loadState.loaded}/{loadState.total}
                    </span>
                  </div>
                  <div className="mt-1 h-1 w-full overflow-hidden rounded-full bg-[#0c262b]">
                    <div
                      className="h-full rounded-full bg-[#2dd4bf] transition-all duration-300"
                      style={{
                        width: `${Math.min(100, (loadState.loaded / Math.max(1, loadState.total)) * 100)}%`,
                      }}
                    />
                  </div>
                </div>
              )}

              {/* Floating Layer Visibility & Opacity Popover */}
              {layersDrawerOpen && (
                <div className="atlas-glass absolute right-3 bottom-20 left-3 z-20 mx-auto max-h-[55vh] w-auto max-w-sm overflow-y-auto rounded-2xl p-4 sm:left-auto sm:right-4 sm:w-80">
                  <div className="flex items-center justify-between border-b border-[#5eead4]/12 pb-2.5">
                    <div className="flex items-center gap-2 font-mono-sci text-[10px] font-semibold tracking-[0.14em] text-[#2dd4bf] uppercase">
                      <SlidersHorizontal className="h-3.5 w-3.5" />
                      Layer Visibility &amp; Opacity
                    </div>
                    <button
                      type="button"
                      onClick={() => setLayersDrawerOpen(false)}
                      aria-label="Close layers panel"
                      className="text-[#8ca3a5] hover:text-[#eef5f4]"
                    >
                      <X className="h-3.5 w-3.5" />
                    </button>
                  </div>
                  <div className="mt-3 space-y-2.5">
                    {BODY_SYSTEM_IDS.map((id) => {
                      const meta = SYSTEM_MAP[id];
                      const vis = visibleSystems[id];
                      const op = systemOpacity[id];
                      return (
                        <div key={id} className="space-y-1">
                          <div className="flex items-center justify-between text-[11px]">
                            <button
                              type="button"
                              onClick={() => handleToggleVisibility(id)}
                              className="inline-flex items-center gap-2 text-left text-[#c7d7d6] hover:text-[#eef5f4]"
                            >
                              <span
                                className="h-2 w-2 rounded-full"
                                style={{
                                  backgroundColor: meta.accentHex,
                                  opacity: vis ? 1 : 0.25,
                                }}
                              />
                              <span className={vis ? '' : 'opacity-45'}>{meta.shortName}</span>
                            </button>
                            <span className="font-mono-sci text-[9.5px] text-[#7a9496]">
                              {vis ? `${Math.round(op * 100)}%` : 'OFF'}
                            </span>
                          </div>
                          <input
                            type="range"
                            min={0.05}
                            max={1}
                            step={0.05}
                            value={op}
                            onChange={(e) => {
                              ensureLazyAssetsForSystem(id);
                              setVisibleSystems((p) => ({ ...p, [id]: true }));
                              setSystemOpacity((p) => ({
                                ...p,
                                [id]: Number(e.target.value),
                              }));
                            }}
                            className="atlas-range w-full"
                            aria-label={`${meta.name} opacity`}
                          />
                        </div>
                      );
                    })}
                  </div>
                  <div className="mt-3 flex flex-wrap gap-1.5 border-t border-[#5eead4]/12 pt-3">
                    <button
                      type="button"
                      onClick={() => {
                        setLoadMuscular(true);
                        setVisibleSystems((p) => ({ ...p, muscular: true }));
                      }}
                      className="rounded-lg border border-[#5eead4]/20 bg-[#071317] px-2.5 py-1 font-mono-sci text-[9px] text-[#c7d7d6] hover:border-[#2dd4bf]/50"
                    >
                      {loadMuscular ? 'Muscles Loaded' : '+ Load Muscles'}
                    </button>
                    <button
                      type="button"
                      onClick={() => {
                        setLoadJoints(true);
                        setVisibleSystems((p) => ({ ...p, skeletal: true }));
                      }}
                      className="rounded-lg border border-[#5eead4]/20 bg-[#071317] px-2.5 py-1 font-mono-sci text-[9px] text-[#c7d7d6] hover:border-[#2dd4bf]/50"
                    >
                      {loadJoints ? 'Joints Loaded' : '+ Load Joints'}
                    </button>
                    <button
                      type="button"
                      onClick={() => {
                        setLoadLymphatic(true);
                        setVisibleSystems((p) => ({ ...p, circulatory: true }));
                      }}
                      className="rounded-lg border border-[#5eead4]/20 bg-[#071317] px-2.5 py-1 font-mono-sci text-[9px] text-[#c7d7d6] hover:border-[#2dd4bf]/50"
                    >
                      {loadLymphatic ? 'Lymphatics Loaded' : '+ Load Lymphatics'}
                    </button>
                  </div>
                </div>
              )}

              {/* Floating Cross-Section Clipping Plane Popover */}
              {sectionDrawerOpen && (
                <div className="atlas-glass absolute right-3 bottom-20 left-3 z-20 mx-auto w-auto max-w-xs rounded-2xl p-4 sm:right-auto sm:left-1/2 sm:-translate-x-1/2 sm:w-80">
                  <div className="flex items-center justify-between border-b border-[#5eead4]/12 pb-2">
                    <div className="flex items-center gap-2 font-mono-sci text-[10px] font-semibold tracking-[0.14em] text-[#2dd4bf] uppercase">
                      <Scissors className="h-3.5 w-3.5" />
                      Cross-Section Plane
                    </div>
                    <button
                      type="button"
                      onClick={() => setSectionDrawerOpen(false)}
                      aria-label="Close cross-section panel"
                      className="text-[#8ca3a5] hover:text-[#eef5f4]"
                    >
                      <X className="h-3.5 w-3.5" />
                    </button>
                  </div>
                  <div className="mt-3 grid grid-cols-4 gap-1.5">
                    {(['none', 'sagittal', 'coronal', 'axial'] as SectionPlaneMode[]).map((m) => (
                      <button
                        key={m}
                        type="button"
                        onClick={() => {
                          setSectionMode(m);
                          setSectionOffset(0);
                        }}
                        className={`rounded-lg border px-2 py-1.5 font-mono-sci text-[9.5px] capitalize transition ${
                          sectionMode === m
                            ? 'border-[#2dd4bf]/65 bg-[#0e3237] text-[#eef5f4]'
                            : 'border-[#5eead4]/14 bg-[#071317] text-[#8ca3a5] hover:text-[#eef5f4]'
                        }`}
                      >
                        {m}
                      </button>
                    ))}
                  </div>
                  {sectionMode !== 'none' && (
                    <div className="mt-3 space-y-1">
                      <div className="flex justify-between font-mono-sci text-[9.5px] text-[#8ca3a5]">
                        <span>Slice Offset</span>
                        <span className="text-[#67e8f9]">{Math.round(sectionOffset * 100)}%</span>
                      </div>
                      <input
                        type="range"
                        min={-1}
                        max={1}
                        step={0.02}
                        value={sectionOffset}
                        onChange={(e) => setSectionOffset(Number(e.target.value))}
                        className="atlas-range w-full"
                        aria-label="Cross-section slice offset"
                      />
                    </div>
                  )}
                </div>
              )}

              {/* Bottom Floating Toolbar */}
              <div className="pointer-events-none absolute right-2 bottom-3 left-2 z-20 flex justify-center sm:bottom-4">
                <div className="atlas-glass atlas-scroll pointer-events-auto flex max-w-full items-center gap-1 overflow-x-auto rounded-2xl px-2 py-1.5">
                  <ToolbarButton
                    active={toolMode === 'rotate'}
                    label="Rotate"
                    onClick={() => setToolMode('rotate')}
                    icon={<Crosshair className="h-3.5 w-3.5" />}
                  />
                  <ToolbarButton
                    active={toolMode === 'pan'}
                    label="Pan"
                    onClick={() => setToolMode('pan')}
                    icon={<Move className="h-3.5 w-3.5" />}
                  />
                  <div className="mx-0.5 h-5 w-px bg-[#5eead4]/15" />
                  <ToolbarButton
                    label="Zoom In"
                    compact
                    onClick={() => setZoomSignal((z) => ({ delta: 0.78, seq: z.seq + 1 }))}
                    icon={<ZoomIn className="h-3.5 w-3.5" />}
                  />
                  <ToolbarButton
                    label="Zoom Out"
                    compact
                    onClick={() => setZoomSignal((z) => ({ delta: 1.28, seq: z.seq + 1 }))}
                    icon={<ZoomOut className="h-3.5 w-3.5" />}
                  />
                  <div className="mx-0.5 h-5 w-px bg-[#5eead4]/15" />
                  <ToolbarButton
                    active={xrayMode}
                    label="X-Ray"
                    onClick={() => setXrayMode((v) => !v)}
                    icon={<Scan className="h-3.5 w-3.5" />}
                  />
                  <ToolbarButton
                    active={isolateMode}
                    disabled={!selectedStructure}
                    label="Isolate"
                    onClick={() => setIsolateMode((v) => !v)}
                    icon={<Focus className="h-3.5 w-3.5" />}
                  />
                  <ToolbarButton
                    active={showLabels}
                    label="Labels"
                    onClick={() => setShowLabels((v) => !v)}
                    icon={<Tag className="h-3.5 w-3.5" />}
                  />
                  <ToolbarButton
                    active={sectionDrawerOpen || sectionMode !== 'none'}
                    label="Section"
                    onClick={() => {
                      setSectionDrawerOpen((v) => !v);
                      setLayersDrawerOpen(false);
                    }}
                    icon={<Scissors className="h-3.5 w-3.5" />}
                  />
                  <ToolbarButton
                    active={layersDrawerOpen}
                    label="Layers"
                    onClick={() => {
                      setLayersDrawerOpen((v) => !v);
                      setSectionDrawerOpen(false);
                    }}
                    icon={<Layers className="h-3.5 w-3.5" />}
                  />
                  <div className="mx-0.5 h-5 w-px bg-[#5eead4]/15" />
                  <ToolbarButton
                    label="Reset"
                    onClick={() => {
                      setIsolateMode(false);
                      setSectionMode('none');
                      setSectionOffset(0);
                      setResetToken((t) => t + 1);
                    }}
                    icon={<RotateCcw className="h-3.5 w-3.5" />}
                  />
                </div>
              </div>
            </section>

            {/* Desktop Right Inspector Sidebar */}
            <aside className="atlas-glass z-20 hidden h-full w-72 shrink-0 border-l border-[#5eead4]/12 lg:block xl:w-80">
              {rightSidebarContent}
            </aside>

            {/* Mobile Right Slide-over */}
            {mobileRightOpen && (
              <div
                className="fixed inset-0 z-40 bg-[#020506]/70 backdrop-blur-sm lg:hidden"
                onClick={() => setMobileRightOpen(false)}
              >
                <aside
                  className="atlas-glass ml-auto h-full w-80 max-w-[86vw] border-l border-[#5eead4]/20"
                  onClick={(e) => e.stopPropagation()}
                >
                  {rightSidebarContent}
                </aside>
              </div>
            )}
          </>
        )}
      </main>

      <SearchModal
        open={searchOpen}
        onClose={() => setSearchOpen(false)}
        catalog={catalog}
        onSelectStructure={handleJumpFromSearch}
        onSelectSystem={handleSelectSystem}
        onSelectMicro={handleSelectMicroFromSearch}
      />

      <AttributionModal open={attributionOpen} onClose={() => setAttributionOpen(false)} />
      <AxiomCompanion
        projectName="PROJECT A.T.L.A.S."
        accentHex="#2dd4bf"
        positionClass="bottom-16 right-4 lg:bottom-20 lg:right-[336px]"
        quickPrompts={['Where am I?', 'Explain X-Ray mode', 'Dataset limits']}
        getLiveContext={() =>
          `View=${viewMode}, System=${activeSystem}, X-Ray=${xrayMode ? 'ON' : 'OFF'}, Section=${sectionMode}${selectedStructure ? `, Selected="${selectedStructure.name}"` : ''}, Meshes=${catalog.length}`
        }
        localAnswer={(q, ctx) => {
          const l = q.toLowerCase();
          if (l.includes('limit') || l.includes('diagnost')) {
            return `A.T.L.A.S. uses adult male reference anatomy from Z-Anatomy (CC-BY-SA 4.0) & BodyParts3D (CC-BY-SA 2.1 JP). It is **educational only**, not a diagnostic tool.`;
          }
          if (l.includes('x-ray') || l.includes('xray')) {
            return `**X-Ray Mode** fades outer skeletal/superficial structures so internal organs and neurovascular pathways stay inspectable in 3D space. Toggle **Section** to slice along coronal, sagittal, or axial planes.`;
          }
          return `Synced to **PROJECT A.T.L.A.S.** (${ctx}). Click any structure in the 3D viewport or press **Ctrl+K** to search ${catalog.length || '2,094+'} real meshes.`;
        }}
      />
    </div>
  );
}

function ToolbarButton({
  icon,
  label,
  active,
  disabled,
  compact,
  onClick,
}: {
  icon: React.ReactNode;
  label: string;
  active?: boolean;
  disabled?: boolean;
  compact?: boolean;
  onClick: () => void;
}) {
  return (
    <button
      type="button"
      onClick={onClick}
      disabled={disabled}
      title={label}
      aria-label={label}
      className={`inline-flex shrink-0 items-center gap-1.5 rounded-xl px-2.5 py-2 text-[11px] font-medium transition disabled:cursor-not-allowed disabled:opacity-35 ${
        active
          ? 'bg-[#0e3237] text-[#67e8f9] shadow-[inset_0_0_0_1px_rgba(45,212,191,0.5)]'
          : 'text-[#9bb1b2] hover:bg-[#091c20] hover:text-[#eef5f4]'
      }`}
    >
      {icon}
      {!compact && <span className="hidden sm:inline">{label}</span>}
    </button>
  );
}

export default App;
