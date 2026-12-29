import { OrbitControls } from '@react-three/drei';
import { Canvas, useFrame } from '@react-three/fiber';
import { ArrowLeft, Info, Microscope } from 'lucide-react';
import { useMemo, useRef, useState } from 'react';
import * as THREE from 'three';
import { MICRO_SPECIMENS } from '../../data/microSpecimens';
import { SYSTEM_MAP } from '../../data/systems';
import type { MicroSpecimen } from '../../types/atlas';

function SpecimenMesh({ id, accent }: { id: string; accent: string }) {
  const groupRef = useRef<THREE.Group | null>(null);

  useFrame((_, dt) => {
    if (groupRef.current) {
      groupRef.current.rotation.y += dt * 0.18;
    }
  });

  const dendrites = useMemo(() => {
    const dirs: Array<[number, number, number]> = [
      [0, 1, 0],
      [0.82, 0.56, 0.1],
      [-0.84, 0.5, 0.18],
      [0.62, 0.42, 0.66],
      [-0.58, 0.35, -0.73],
      [0.68, 0.25, -0.68],
      [-0.72, 0.28, 0.62],
    ];
    const up = new THREE.Vector3(0, 1, 0);
    return dirs.map((raw, i) => {
      const dir = new THREE.Vector3(...raw).normalize();
      const quat = new THREE.Quaternion().setFromUnitVectors(up, dir);
      const len = i === 0 ? 1.15 : 0.95 + (i % 3) * 0.12;
      const twigDirA = dir.clone().add(new THREE.Vector3(0.38, 0.22, -0.25)).normalize();
      const twigQuatA = new THREE.Quaternion().setFromUnitVectors(up, twigDirA);
      const twigBase = dir.clone().multiplyScalar(0.55 + len * 0.62);
      return { quat, len, dir, twigQuatA, twigBase };
    });
  }, []);

  if (id === 'neuron') {
    return (
      <group ref={groupRef} position={[0, 0.48, 0]}>
        {/* Cell body (soma) */}
        <mesh>
          <sphereGeometry args={[0.64, 32, 32]} />
          <meshStandardMaterial color={accent} roughness={0.34} metalness={0.12} transparent opacity={0.9} />
        </mesh>
        {/* Nucleus */}
        <mesh>
          <sphereGeometry args={[0.26, 24, 24]} />
          <meshStandardMaterial color="#fef9c3" emissive={accent} emissiveIntensity={0.48} />
        </mesh>
        {/* Radially anchored dendritic arbor */}
        {dendrites.map((d, i) => (
          <group key={i}>
            <group quaternion={d.quat}>
              <mesh position={[0, 0.5 + d.len / 2, 0]}>
                <cylinderGeometry args={[0.025, 0.11, d.len, 10]} />
                <meshStandardMaterial color={accent} roughness={0.4} />
              </mesh>
            </group>
            <group position={d.twigBase.toArray()} quaternion={d.twigQuatA}>
              <mesh position={[0, 0.28, 0]}>
                <cylinderGeometry args={[0.014, 0.042, 0.56, 8]} />
                <meshStandardMaterial color={accent} roughness={0.42} />
              </mesh>
            </group>
          </group>
        ))}
        {/* Axon hillock */}
        <mesh position={[0, -0.68, 0]}>
          <cylinderGeometry args={[0.16, 0.07, 0.34, 16]} />
          <meshStandardMaterial color={accent} roughness={0.38} />
        </mesh>
        {/* Inner axon core */}
        <mesh position={[0, -1.68, 0]}>
          <cylinderGeometry args={[0.055, 0.055, 1.9, 12]} />
          <meshStandardMaterial color="#fde047" emissive="#eab308" emissiveIntensity={0.35} />
        </mesh>
        {/* Myelinated Schwann segments with Nodes of Ranvier */}
        {[0, 1, 2].map((k) => (
          <mesh key={k} position={[0, -1.06 - k * 0.52, 0]}>
            <cylinderGeometry args={[0.145, 0.145, 0.42, 20]} />
            <meshStandardMaterial color="#67e8f9" roughness={0.26} transparent opacity={0.78} />
          </mesh>
        ))}
        {/* Synaptic terminal branches & boutons */}
        {[
          { end: [-0.36, -2.76, -0.14] as [number, number, number] },
          { end: [0, -2.82, 0.22] as [number, number, number] },
          { end: [0.36, -2.76, -0.14] as [number, number, number] },
        ].map((t, i) => {
          const start = new THREE.Vector3(0, -2.42, 0);
          const end = new THREE.Vector3(...t.end);
          const delta = end.clone().sub(start);
          const len = delta.length();
          const mid = start.clone().add(delta.clone().multiplyScalar(0.5));
          const quat = new THREE.Quaternion().setFromUnitVectors(
            new THREE.Vector3(0, 1, 0),
            delta.clone().normalize(),
          );
          return (
            <group key={i}>
              <group position={mid.toArray()} quaternion={quat}>
                <mesh>
                  <cylinderGeometry args={[0.022, 0.036, len, 8]} />
                  <meshStandardMaterial color="#fde047" emissive="#eab308" emissiveIntensity={0.32} />
                </mesh>
              </group>
              <mesh position={t.end}>
                <sphereGeometry args={[0.09, 14, 14]} />
                <meshStandardMaterial color="#fef08a" emissive={accent} emissiveIntensity={0.5} />
              </mesh>
            </group>
          );
        })}
      </group>
    );
  }

  if (id === 'alveolus') {
    const sacs: Array<[number, number, number]> = [
      [0, 0, 0],
      [0.85, 0.25, 0.3],
      [-0.85, 0.18, 0.32],
      [0.35, -0.72, 0.45],
      [-0.4, -0.68, -0.35],
      [0.4, 0.68, -0.45],
      [-0.45, 0.65, 0.28],
    ];
    return (
      <group ref={groupRef}>
        {sacs.map((pos, i) => (
          <mesh key={i} position={pos}>
            <sphereGeometry args={[0.56, 24, 24]} />
            <meshStandardMaterial color={accent} roughness={0.32} transparent opacity={0.55} />
          </mesh>
        ))}
        <mesh position={[0, 1.25, 0]}>
          <cylinderGeometry args={[0.22, 0.3, 1.2, 20]} />
          <meshStandardMaterial color="#cbd5e1" roughness={0.5} />
        </mesh>
        <mesh rotation={[0.45, 0.2, 0]}>
          <torusGeometry args={[1.38, 0.05, 12, 48]} />
          <meshStandardMaterial color="#f87171" emissive="#7f1d1d" emissiveIntensity={0.45} />
        </mesh>
        <mesh rotation={[-0.5, 0.8, 0.3]}>
          <torusGeometry args={[1.32, 0.045, 12, 48]} />
          <meshStandardMaterial color="#38bdf8" emissive="#075985" emissiveIntensity={0.45} />
        </mesh>
      </group>
    );
  }

  if (id === 'osteon' || id === 'hepatic-lobule') {
    const sides = id === 'hepatic-lobule' ? 6 : 32;
    return (
      <group ref={groupRef} rotation={[0.25, 0, 0]}>
        {[1.35, 1.0, 0.66, 0.34].map((r, i) => (
          <mesh key={r} position={[0, i * 0.05 - 0.08, 0]}>
            <cylinderGeometry args={[r, r, 1.5 - i * 0.14, sides, 1, true]} />
            <meshStandardMaterial
              color={i === 3 ? '#f87171' : accent}
              side={THREE.DoubleSide}
              transparent
              opacity={0.32 + i * 0.14}
              roughness={0.42}
            />
          </mesh>
        ))}
        <mesh>
          <cylinderGeometry args={[0.14, 0.14, 2.0, 16]} />
          <meshStandardMaterial color="#f87171" emissive="#991b1b" emissiveIntensity={0.4} />
        </mesh>
      </group>
    );
  }

  if (id === 'sarcomere') {
    return (
      <group ref={groupRef}>
        {[-1.55, 1.55].map((x) => (
          <mesh key={x} position={[x, 0, 0]}>
            <boxGeometry args={[0.14, 2.0, 1.6]} />
            <meshStandardMaterial color="#e2e8f0" roughness={0.4} />
          </mesh>
        ))}
        {[-0.65, -0.22, 0.22, 0.65].map((y) => (
          <group key={y}>
            <mesh position={[0, y, 0]} rotation={[0, 0, Math.PI / 2]}>
              <cylinderGeometry args={[0.075, 0.075, 1.8, 12]} />
              <meshStandardMaterial color={accent} emissive="#7f1d1d" emissiveIntensity={0.35} />
            </mesh>
            {[-0.95, 0.95].map((sx) => (
              <mesh key={sx} position={[sx, y + 0.14, 0]} rotation={[0, 0, Math.PI / 2]}>
                <cylinderGeometry args={[0.025, 0.025, 1.15, 8]} />
                <meshStandardMaterial color="#67e8f9" />
              </mesh>
            ))}
          </group>
        ))}
      </group>
    );
  }

  // Organelle / corpuscle cutaway (cardiac myocyte, nephron, mitochondrion)
  return (
    <group ref={groupRef} rotation={[0.3, 0.2, 0.15]}>
      <mesh scale={[1.45, 0.78, 0.85]}>
        <sphereGeometry args={[0.92, 32, 32]} />
        <meshStandardMaterial color={accent} transparent opacity={0.42} roughness={0.3} />
      </mesh>
      {[0, 1, 2, 3].map((k) => (
        <mesh key={k} position={[-0.68 + k * 0.45, 0, 0]} rotation={[0, Math.PI / 2, 0]}>
          <torusGeometry args={[0.45 - Math.abs(k - 1.5) * 0.08, 0.055, 12, 32]} />
          <meshStandardMaterial color="#67e8f9" emissive={accent} emissiveIntensity={0.45} />
        </mesh>
      ))}
    </group>
  );
}

interface MicroExplorerProps {
  initialSpecimenId?: string | null;
  onExit: () => void;
}

export function MicroExplorerView({ initialSpecimenId, onExit }: MicroExplorerProps) {
  const [selectedId, setSelectedId] = useState<string>(
    initialSpecimenId && MICRO_SPECIMENS.some((s) => s.id === initialSpecimenId)
      ? initialSpecimenId
      : MICRO_SPECIMENS[0].id,
  );
  const specimen: MicroSpecimen =
    MICRO_SPECIMENS.find((s) => s.id === selectedId) ?? MICRO_SPECIMENS[0];
  const sysMeta = SYSTEM_MAP[specimen.system];

  return (
    <div className="flex h-full flex-col overflow-hidden lg:flex-row">
      {/* Left Specimen Selector */}
      <aside className="atlas-glass flex w-full shrink-0 flex-col border-b border-[#5eead4]/12 lg:w-72 lg:border-r lg:border-b-0">
        <div className="flex items-center justify-between border-b border-[#5eead4]/12 px-4 py-3.5">
          <div className="flex items-center gap-2">
            <Microscope className="h-4 w-4 text-[#2dd4bf]" />
            <span className="font-mono-sci text-[10.5px] font-semibold tracking-[0.16em] text-[#eef5f4] uppercase">
              Micro Explorer
            </span>
          </div>
          <button
            type="button"
            onClick={onExit}
            className="inline-flex items-center gap-1 rounded-lg border border-[#5eead4]/20 px-2.5 py-1 text-[10.5px] text-[#8ca3a5] transition hover:border-[#2dd4bf]/50 hover:text-[#eef5f4]"
          >
            <ArrowLeft className="h-3 w-3" />
            Macro
          </button>
        </div>

        <div className="atlas-scroll flex gap-2 overflow-x-auto p-3 lg:flex-1 lg:flex-col lg:overflow-y-auto">
          {MICRO_SPECIMENS.map((item) => {
            const active = item.id === specimen.id;
            return (
              <button
                key={item.id}
                type="button"
                onClick={() => setSelectedId(item.id)}
                className={`shrink-0 rounded-xl border p-3 text-left transition lg:w-full ${
                  active
                    ? 'border-[#2dd4bf]/55 bg-[#0d282c]/85 text-[#eef5f4]'
                    : 'border-[#5eead4]/10 bg-[#071114]/65 text-[#8ca3a5] hover:border-[#2dd4bf]/30 hover:text-[#eef5f4]'
                }`}
              >
                <div className="flex items-center justify-between gap-2">
                  <span className="font-mono-sci text-[9px] text-[#2dd4bf]">
                    {item.code} · {item.category}
                  </span>
                  <span
                    className="h-2 w-2 rounded-full"
                    style={{ backgroundColor: item.accentHex }}
                  />
                </div>
                <div className="mt-1 font-display text-xs font-semibold text-[#eef5f4]">
                  {item.name}
                </div>
                <div className="mt-0.5 font-mono-sci text-[9px] text-[#8ca3a5]">
                  {item.scaleLabel}
                </div>
              </button>
            );
          })}
        </div>
      </aside>

      {/* Center 3D Cellular Schematic Viewport */}
      <div className="atlas-viewport-bg relative flex-1 min-h-[260px]">
        <div className="pointer-events-none absolute top-4 left-4 z-10 flex flex-wrap items-center gap-2">
          <span className="rounded-full border border-[#2dd4bf]/35 bg-[#041013]/85 px-3 py-1 font-mono-sci text-[10px] tracking-[0.06em] text-[#67e8f9] backdrop-blur-md">
            {specimen.scaleLabel}
          </span>
          <span className="rounded-full border border-amber-400/35 bg-[#041013]/85 px-3 py-1 font-mono-sci text-[9px] tracking-[0.1em] text-amber-200/90 backdrop-blur-md">
            Simplified Educational Schematic
          </span>
        </div>

        <Canvas camera={{ position: [0, 0.15, 6.4], fov: 40 }} dpr={[1, 1.5]}>
          <color attach="background" args={['#04080a']} />
          <hemisphereLight args={['#e0f2fe', '#05151a', 1.0]} />
          <directionalLight position={[4, 5, 4]} intensity={2.0} color="#f1f5f9" />
          <directionalLight position={[-4, -2, -3]} intensity={1.1} color="#2dd4bf" />
          <SpecimenMesh id={specimen.id} accent={specimen.accentHex} />
          <OrbitControls enableDamping dampingFactor={0.08} minDistance={2.2} maxDistance={10} />
        </Canvas>
      </div>

      {/* Right Scientific Inspector */}
      <aside className="atlas-glass atlas-scroll w-full shrink-0 overflow-y-auto border-t border-[#5eead4]/12 p-5 lg:w-80 lg:border-t-0 lg:border-l">
        <div className="font-mono-sci text-[9.5px] tracking-[0.16em] text-[#2dd4bf] uppercase">
          {specimen.code} · {sysMeta.name}
        </div>
        <h2 className="mt-1 font-display text-xl font-semibold text-[#eef5f4]">
          {specimen.name}
        </h2>
        <p className="mt-2.5 text-xs leading-relaxed text-[#b2c5c5]">
          {specimen.summary}
        </p>

        <div className="mt-4 rounded-xl border border-[#5eead4]/14 bg-[#071216]/80 p-3.5">
          <div className="font-mono-sci text-[9px] tracking-[0.14em] text-[#67e8f9] uppercase">
            Key Substructures
          </div>
          <ul className="mt-2.5 space-y-2.5">
            {specimen.keyComponents.map((c) => (
              <li key={c.name} className="border-l-2 border-[#2dd4bf]/45 pl-2.5">
                <div className="text-xs font-medium text-[#eef5f4]">{c.name}</div>
                <div className="text-[11px] leading-snug text-[#8ca3a5]">{c.role}</div>
              </li>
            ))}
          </ul>
        </div>

        <div className="mt-4 rounded-xl border border-[#5eead4]/12 bg-[#071216]/65 p-3.5 text-[11px] leading-relaxed text-[#8ca3a5]">
          <div className="mb-1 flex items-center gap-1.5 font-mono-sci text-[9px] text-[#2dd4bf] uppercase">
            <Info className="h-3 w-3" />
            Structure &amp; Scope
          </div>
          <p>{specimen.structureNotes}</p>
          <p className="mt-2 text-amber-200/80">{specimen.representationNote}</p>
          <p className="mt-2 font-mono-sci text-[9.5px] text-[#67e8f9]/85">
            Ref: {specimen.reference}
          </p>
        </div>
      </aside>
    </div>
  );
}
