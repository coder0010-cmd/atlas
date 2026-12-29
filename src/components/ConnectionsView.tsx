import { ArrowLeft, Network } from 'lucide-react';
import { useState } from 'react';
import { BODY_SYSTEM_IDS, SYSTEM_CONNECTIONS, SYSTEM_MAP } from '../data/systems';
import type { BodySystemId } from '../types/atlas';

interface ConnectionsViewProps {
  onJumpToSystem: (sys: BodySystemId) => void;
  onExit: () => void;
}

export function ConnectionsView({ onJumpToSystem, onExit }: ConnectionsViewProps) {
  const [selected, setSelected] = useState<BodySystemId>('circulatory');
  const cx = 320;
  const cy = 240;
  const radius = 178;

  const positions = Object.fromEntries(
    BODY_SYSTEM_IDS.map((id, idx) => {
      const angle = (idx / BODY_SYSTEM_IDS.length) * Math.PI * 2 - Math.PI / 2;
      return [id, { x: cx + Math.cos(angle) * radius, y: cy + Math.sin(angle) * radius }];
    }),
  ) as Record<BodySystemId, { x: number; y: number }>;

  const activeEdges = SYSTEM_CONNECTIONS.filter(
    (e) => e.from === selected || e.to === selected,
  );
  const sysMeta = SYSTEM_MAP[selected];

  return (
    <div className="flex h-full flex-col overflow-hidden lg:flex-row">
      <div className="atlas-viewport-bg relative flex flex-1 flex-col items-center justify-center p-4">
        <div className="absolute top-4 left-4 flex items-center gap-3">
          <button
            type="button"
            onClick={onExit}
            className="atlas-glass-subtle inline-flex items-center gap-1.5 rounded-xl px-3 py-1.5 text-xs text-[#c7d7d6] transition hover:border-[#2dd4bf]/50 hover:text-[#eef5f4]"
          >
            <ArrowLeft className="h-3.5 w-3.5" />
            Back to 3D Body
          </button>
          <span className="hidden items-center gap-1.5 font-mono-sci text-[10px] tracking-[0.16em] text-[#2dd4bf] uppercase sm:inline-flex">
            <Network className="h-3.5 w-3.5" />
            Inter-System Coupling Matrix
          </span>
        </div>

        <svg viewBox="0 0 640 480" className="h-full max-h-[540px] w-full max-w-[680px]">
          <circle cx={cx} cy={cy} r={radius} fill="none" stroke="rgba(45,212,191,0.14)" strokeDasharray="4 6" />
          <circle cx={cx} cy={cy} r={62} fill="rgba(8,22,26,0.9)" stroke="rgba(45,212,191,0.35)" />
          <text x={cx} y={cy - 4} textAnchor="middle" fill="#eef5f4" fontSize="13" fontWeight="600" fontFamily="Space Grotesk">
            HUMAN
          </text>
          <text x={cx} y={cy + 13} textAnchor="middle" fill="#2dd4bf" fontSize="9.5" fontFamily="JetBrains Mono" letterSpacing="1.6">
            HOMEOSTASIS
          </text>

          {/* Connections */}
          {SYSTEM_CONNECTIONS.map((edge) => {
            const p1 = positions[edge.from];
            const p2 = positions[edge.to];
            const isActive = edge.from === selected || edge.to === selected;
            return (
              <line
                key={`${edge.from}-${edge.to}`}
                x1={p1.x}
                y1={p1.y}
                x2={p2.x}
                y2={p2.y}
                stroke={isActive ? '#2dd4bf' : 'rgba(148,184,186,0.16)'}
                strokeWidth={isActive ? 2.2 : 1}
              />
            );
          })}

          {/* System Nodes */}
          {BODY_SYSTEM_IDS.map((id) => {
            const p = positions[id];
            const meta = SYSTEM_MAP[id];
            const isSel = id === selected;
            const isLinked = activeEdges.some((e) => e.from === id || e.to === id);
            return (
              <g
                key={id}
                transform={`translate(${p.x}, ${p.y})`}
                onClick={() => setSelected(id)}
                style={{ cursor: 'pointer' }}
              >
                <circle
                  r={isSel ? 30 : isLinked ? 24 : 20}
                  fill={isSel ? '#0f2f33' : '#071418'}
                  stroke={isSel ? '#67e8f9' : isLinked ? meta.accentHex : 'rgba(148,184,186,0.28)'}
                  strokeWidth={isSel ? 2.2 : 1.2}
                />
                <circle r={4.5} fill={meta.accentHex} />
                <text
                  y={isSel ? 44 : 36}
                  textAnchor="middle"
                  fill={isSel ? '#eef5f4' : '#9bb3b4'}
                  fontSize={isSel ? 11.5 : 10}
                  fontWeight={isSel ? '600' : '500'}
                  fontFamily="Instrument Sans"
                >
                  {meta.shortName}
                </text>
              </g>
            );
          })}
        </svg>
      </div>

      {/* Right Pathway Details */}
      <aside className="atlas-glass atlas-scroll w-full shrink-0 overflow-y-auto border-t border-[#5eead4]/12 p-5 lg:w-96 lg:border-t-0 lg:border-l">
        <div className="font-mono-sci text-[9.5px] tracking-[0.16em] text-[#2dd4bf] uppercase">
          {sysMeta.code} · {activeEdges.length} Physiological Links
        </div>
        <h2 className="mt-1 font-display text-2xl font-semibold text-[#eef5f4]">
          {sysMeta.name}
        </h2>
        <p className="mt-2 text-xs leading-relaxed text-[#a8c0c1]">{sysMeta.summary}</p>

        <button
          type="button"
          onClick={() => onJumpToSystem(selected)}
          className="mt-4 w-full rounded-xl bg-[#14b8a6] px-4 py-2 text-xs font-semibold text-[#04080a] transition hover:bg-[#2dd4bf]"
        >
          Focus {sysMeta.shortName} in 3D Explorer
        </button>

        <div className="mt-5 space-y-3">
          {activeEdges.map((edge) => {
            const partnerId = edge.from === selected ? edge.to : edge.from;
            const partner = SYSTEM_MAP[partnerId];
            return (
              <div
                key={`${edge.from}-${edge.to}`}
                onClick={() => setSelected(partnerId)}
                className="cursor-pointer rounded-xl border border-[#5eead4]/15 bg-[#071216]/85 p-3.5 transition hover:border-[#2dd4bf]/50"
              >
                <div className="flex items-center justify-between gap-2">
                  <span className="font-mono-sci text-[9.5px] text-[#67e8f9] uppercase">
                    ↔ {partner.shortName}
                  </span>
                  <span
                    className="h-2 w-2 rounded-full"
                    style={{ backgroundColor: partner.accentHex }}
                  />
                </div>
                <div className="mt-1 font-display text-sm font-semibold text-[#eef5f4]">
                  {edge.relationship}
                </div>
                <p className="mt-1 text-xs leading-relaxed text-[#8ca3a5]">{edge.pathway}</p>
              </div>
            );
          })}
        </div>
      </aside>
    </div>
  );
}
