import { ShieldCheck, X } from 'lucide-react';

export function AttributionModal({ open, onClose }: { open: boolean; onClose: () => void }) {
  if (!open) return null;

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-label="Scientific Scope and Open-License Attribution"
      className="fixed inset-0 z-50 flex items-center justify-center bg-[#020506]/80 p-4 backdrop-blur-md"
      onClick={onClose}
    >
      <div
        className="atlas-glass max-h-[85vh] w-full max-w-xl overflow-y-auto rounded-2xl p-6"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-center justify-between border-b border-[#5eead4]/14 pb-3">
          <div className="flex items-center gap-2">
            <ShieldCheck className="h-4 w-4 text-[#2dd4bf]" />
            <span className="font-mono-sci text-[11px] font-semibold tracking-[0.16em] text-[#eef5f4] uppercase">
              Scientific Scope &amp; Attribution
            </span>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close attribution modal"
            className="rounded-lg border border-[#5eead4]/18 p-1 text-[#8ca3a5] hover:text-[#eef5f4]"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        <div className="mt-4 space-y-4 text-xs leading-relaxed text-[#b2c5c5]">
          <div className="rounded-xl border border-amber-400/30 bg-amber-500/8 p-3.5 text-amber-100/90">
            <strong>Educational Platform — Not for Clinical Diagnosis:</strong> A.T.L.A.S. is a
            non-commercial biomedical education and 3D anatomical visualization interface. Do not
            use it for medical diagnosis, surgical planning, or patient care decisions.
          </div>

          <div>
            <h3 className="font-display text-sm font-semibold text-[#eef5f4]">
              3D Anatomical Model Sources
            </h3>
            <ul className="mt-2 list-disc space-y-1.5 pl-4 text-[#8ca3a5]">
              <li>
                <strong className="text-[#eef5f4]">Z-Anatomy</strong> — The open-source atlas of
                anatomy (CC-BY-SA 4.0). Exported GLB system files via{' '}
                <code className="font-mono-sci text-[#67e8f9]">nqwrc/3d-anatomy</code>.
              </li>
              <li>
                <strong className="text-[#eef5f4]">BodyParts3D</strong> — The Database Center for
                Life Science (CC-BY-SA 2.1 Japan).
              </li>
              <li>
                <strong className="text-[#eef5f4]">Brainder / White Matter</strong> — University of
                Washington reference adaptations.
              </li>
              <li>
                <strong className="text-[#eef5f4]">Cranial Nerves &amp; Foramina</strong> —
                University of Dundee, CAHID (CC-BY 4.0).
              </li>
              <li>
                <strong className="text-[#eef5f4]">Inner Ear</strong> — University of Dundee School
                of Medicine (CC-BY-NC-SA 4.0).
              </li>
              <li>
                <strong className="text-[#eef5f4]">Kidney</strong> — lissiecowley (CC-BY-NC 4.0).
              </li>
            </ul>
          </div>

          <div>
            <h3 className="font-display text-sm font-semibold text-[#eef5f4]">
              Reference Literature &amp; Dataset Limitations
            </h3>
            <p className="mt-1.5 text-[#8ca3a5]">
              Anatomical descriptions reference <em>OpenStax Anatomy &amp; Physiology 2e</em>,{' '}
              <em>Gray&apos;s Anatomy (42nd ed.)</em>, and <em>Terminologia Anatomica (TA2)</em>.
              The bundled 3D dataset represents a single <strong className="text-[#eef5f4]">adult male reference anatomy</strong> and does not encompass female reproductive anatomy or individual human anatomical variations.
            </p>
            <p className="mt-1.5 text-[#8ca3a5]">
              Microscopic Explorer views are explicitly labeled as{' '}
              <strong className="text-[#eef5f4]">simplified 3D educational schematics</strong>, not
              raw electron or confocal microscopy captures.
            </p>
          </div>
        </div>
      </div>
    </div>
  );
}
