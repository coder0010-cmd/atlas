# PROJECT A.T.L.A.S.

**Anatomical Technology & Lifeform Analysis System** — an interactive, non-commercial 3D human anatomy exploration and biomedical education platform built with React, TypeScript, Three.js, React Three Fiber, Drei, and real Draco-compressed open-source **Z-Anatomy / BodyParts3D** anatomical assets.

> **Educational Disclaimer:** A.T.L.A.S. is an educational visualization platform, **not** a clinical diagnostic or surgical planning tool. The bundled dataset models an adult male reference anatomy only.

## Key Capabilities

- **Real 3D Human Anatomy Explorer** — 2,094 base loaded meshes across `skeletal.glb`, `cardiovascular.glb`, `nervous.glb`, and `visceral.glb`, plus lazy-loaded `muscular.glb`, `joints.glb`, and `lymphatic.glb` (`public/draco/` local Draco decoding).
- **10 Anatomical Systems** — Overview, Skeletal, Muscular, Nervous, Circulatory, Respiratory, Digestive, Urinary, Endocrine, and Reproductive with independent visibility toggles, opacity sliders, and camera focus transitions.
- **Advanced Inspection Modes** — X-Ray Mode (`X`), Isolate Structure, floating 3D callout labels (`L`), and live Cross-Section Clipping Planes (`Sagittal`, `Coronal`, `Axial` with slice offset slider).
- **Global Search (`⌘K` / `/`)** — Instant search across every indexed real 3D mesh, system view, and microscopic specimen.
- **System Connections Matrix** — Interactive SVG inter-system physiological coupling graph (12 pathways).
- **Microscopic Explorer** — Dedicated 3D educational schematics (`Tissue → Cell → Organelle`), clearly labeled as simplified schematics rather than microscopy captures.
- **Responsive Obsidian Medical UI** — Desktop 3-pane command center and dedicated mobile slide-over drawers with touch orbit/pan/pinch controls.

## Attribution & Licenses

All open-license credits and dataset disclosures are documented in [`ATTRIBUTION.md`](./ATTRIBUTION.md) and accessible in-app via the **Scientific Scope & Attribution** button (`Info` icon). Because upstream sub-assets include `CC-BY-NC` / `CC-BY-NC-SA` components, derivative distributions must remain **non-commercial** with full attribution.

## Local Development

```bash
npm install
npm run dev
npm run build
```
