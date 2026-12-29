import { Layers, Microscope, Search, X } from 'lucide-react';
import { useEffect, useMemo, useRef, useState } from 'react';
import { MICRO_SPECIMENS } from '../data/microSpecimens';
import { SYSTEM_LIST, SYSTEM_MAP } from '../data/systems';
import type {
  BodySystemId,
  MicroSpecimen,
  StructureReference,
  SystemId,
} from '../types/atlas';

interface SearchModalProps {
  open: boolean;
  onClose: () => void;
  catalog: StructureReference[];
  onSelectStructure: (structure: StructureReference) => void;
  onSelectSystem: (systemId: SystemId) => void;
  onSelectMicro: (specimen: MicroSpecimen) => void;
}

type SearchResultItem =
  | { kind: 'system'; id: string; systemId: SystemId; title: string; subtitle: string; accent: string }
  | { kind: 'micro'; id: string; specimen: MicroSpecimen; title: string; subtitle: string; accent: string }
  | { kind: 'structure'; id: string; structure: StructureReference; title: string; subtitle: string; accent: string };

export function SearchModal({
  open,
  onClose,
  catalog,
  onSelectStructure,
  onSelectSystem,
  onSelectMicro,
}: SearchModalProps) {
  const [query, setQuery] = useState('');
  const [activeIndex, setActiveIndex] = useState(0);
  const inputRef = useRef<HTMLInputElement | null>(null);

  useEffect(() => {
    if (open) {
      setQuery('');
      setActiveIndex(0);
      requestAnimationFrame(() => inputRef.current?.focus());
    }
  }, [open]);

  const results = useMemo<SearchResultItem[]>(() => {
    const q = query.trim().toLowerCase();

    const sysMatches: SearchResultItem[] = SYSTEM_LIST.filter(
      (s) => !q || s.name.toLowerCase().includes(q) || s.keyStructures.some((k) => k.toLowerCase().includes(q)),
    )
      .slice(0, q ? 4 : 5)
      .map((s) => ({
        kind: 'system',
        id: `sys-${s.id}`,
        systemId: s.id,
        title: s.name,
        subtitle: `${s.code} · System View`,
        accent: s.accentHex,
      }));

    const microMatches: SearchResultItem[] = MICRO_SPECIMENS.filter(
      (m) =>
        !q ||
        m.name.toLowerCase().includes(q) ||
        m.category.toLowerCase().includes(q) ||
        m.system.toLowerCase().includes(q),
    )
      .slice(0, q ? 4 : 3)
      .map((m) => ({
        kind: 'micro',
        id: `micro-${m.id}`,
        specimen: m,
        title: m.name,
        subtitle: `${m.code} · Micro Schematic (${m.scaleLabel})`,
        accent: m.accentHex,
      }));

    const structureMatches: SearchResultItem[] = [];
    if (catalog.length > 0) {
      const seen = new Set<string>();
      for (const item of catalog) {
        const lower = item.displayName.toLowerCase();
        if (q && !lower.includes(q) && !item.name.toLowerCase().includes(q) && !item.system.includes(q)) {
          continue;
        }
        const dedupeKey = `${item.system}:${lower}`;
        if (seen.has(dedupeKey)) continue;
        seen.add(dedupeKey);

        const sys = SYSTEM_MAP[item.system as BodySystemId];
        structureMatches.push({
          kind: 'structure',
          id: item.meshId,
          structure: item,
          title: item.displayName,
          subtitle: `${sys.name} · ${item.sourceFile}`,
          accent: sys.accentHex,
        });
        if (structureMatches.length >= (q ? 28 : 12)) break;
      }
    }

    return [...sysMatches, ...microMatches, ...structureMatches];
  }, [query, catalog]);

  useEffect(() => {
    setActiveIndex(0);
  }, [query]);

  const commitItem = (item: SearchResultItem | undefined) => {
    if (!item) return;
    if (item.kind === 'system') onSelectSystem(item.systemId);
    else if (item.kind === 'micro') onSelectMicro(item.specimen);
    else onSelectStructure(item.structure);
    onClose();
  };

  if (!open) return null;

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-label="Search Anatomical Structures"
      className="fixed inset-0 z-50 flex items-start justify-center bg-[#020506]/78 px-4 pt-[12vh] backdrop-blur-md"
      onClick={onClose}
    >
      <div
        className="atlas-glass w-full max-w-xl overflow-hidden rounded-2xl"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-center gap-3 border-b border-[#5eead4]/14 px-4 py-3.5">
          <Search className="h-4 w-4 shrink-0 text-[#2dd4bf]" />
          <input
            ref={inputRef}
            type="text"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            onKeyDown={(e) => {
              if (e.key === 'Escape') onClose();
              else if (e.key === 'ArrowDown') {
                e.preventDefault();
                setActiveIndex((i) => Math.min(results.length - 1, i + 1));
              } else if (e.key === 'ArrowUp') {
                e.preventDefault();
                setActiveIndex((i) => Math.max(0, i - 1));
              } else if (e.key === 'Enter') {
                e.preventDefault();
                commitItem(results[activeIndex]);
              }
            }}
            placeholder={`Search ${catalog.length > 0 ? `${catalog.length.toLocaleString()} structures` : 'systems & specimens'} (e.g. heart, lung, femur, thyroid)…`}
            className="w-full bg-transparent text-sm text-[#eef5f4] placeholder-[#5e7779] outline-none"
          />
          <button
            type="button"
            onClick={onClose}
            aria-label="Close search"
            className="rounded-lg border border-[#5eead4]/16 p-1 text-[#8ca3a5] hover:text-[#eef5f4]"
          >
            <X className="h-3.5 w-3.5" />
          </button>
        </div>

        <div className="atlas-scroll max-h-[54vh] overflow-y-auto p-2">
          {results.length === 0 ? (
            <div className="px-4 py-8 text-center text-xs text-[#8ca3a5]">
              No matching structures found for <span className="text-[#eef5f4]">&ldquo;{query}&rdquo;</span>.
              {catalog.length === 0 && (
                <p className="mt-1.5 text-[11px] text-[#5e7779]">
                  3D mesh catalog is still loading. Try enabling Muscular/Joints/Lymphatic systems to expand results.
                </p>
              )}
            </div>
          ) : (
            <ul className="space-y-0.5">
              {results.map((item, idx) => {
                const active = idx === activeIndex;
                return (
                  <li key={item.id}>
                    <button
                      type="button"
                      onMouseEnter={() => setActiveIndex(idx)}
                      onClick={() => commitItem(item)}
                      className={`flex w-full items-center gap-3 rounded-xl px-3 py-2.5 text-left transition ${
                        active
                          ? 'bg-[#0d282c]/90 text-[#eef5f4] ring-1 ring-[#2dd4bf]/35'
                          : 'text-[#b2c5c5] hover:bg-[#091c20]/70'
                      }`}
                    >
                      <span
                        className="flex h-7 w-7 shrink-0 items-center justify-center rounded-lg border border-[#5eead4]/16 bg-[#061114]"
                        style={{ color: item.accent }}
                      >
                        {item.kind === 'system' ? (
                          <Layers className="h-3.5 w-3.5" />
                        ) : item.kind === 'micro' ? (
                          <Microscope className="h-3.5 w-3.5" />
                        ) : (
                          <span
                            className="h-2 w-2 rounded-full"
                            style={{ backgroundColor: item.accent }}
                          />
                        )}
                      </span>
                      <div className="min-w-0 flex-1">
                        <div className="truncate text-xs font-medium text-[#eef5f4]">
                          {item.title}
                        </div>
                        <div className="truncate font-mono-sci text-[9.5px] text-[#7a9496]">
                          {item.subtitle}
                        </div>
                      </div>
                      <span className="hidden rounded border border-[#5eead4]/14 px-1.5 py-0.5 font-mono-sci text-[8.5px] text-[#67e8f9]/85 uppercase sm:inline-block">
                        {item.kind === 'structure' ? '3D Mesh' : item.kind}
                      </span>
                    </button>
                  </li>
                );
              })}
            </ul>
          )}
        </div>

        <div className="flex items-center justify-between border-t border-[#5eead4]/12 px-4 py-2 font-mono-sci text-[9px] text-[#6c8587]">
          <span>
            {catalog.length > 0
              ? `${catalog.length.toLocaleString()} indexed 3D meshes`
              : 'Loading Z-Anatomy index…'}
          </span>
          <div className="hidden items-center gap-3 sm:flex">
            <span>↑↓ Navigate</span>
            <span>↵ Jump</span>
            <span>Esc Close</span>
          </div>
        </div>
      </div>
    </div>
  );
}
