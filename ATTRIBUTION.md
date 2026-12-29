# A.T.L.A.S. — Scientific Scope & Open-License Attribution

**A.T.L.A.S. (Anatomical Technology & Lifeform Analysis System)** is an educational, non-commercial 3D human anatomy exploration platform. It is **not** a clinical diagnostic tool and must not be used for medical diagnosis, treatment, or surgical planning.

## 3D Anatomical Assets

The bundled Draco-compressed GLB files in `public/models/` (`skeletal.glb`, `muscular.glb`, `nervous.glb`, `cardiovascular.glb`, `visceral.glb`, `joints.glb`, `lymphatic.glb`) were obtained via [`nqwrc/3d-anatomy`](https://github.com/nqwrc/3d-anatomy) and originate from the following open-source anatomy projects:

- **BodyParts3D** — The Database Center for Life Science (DBCLS) — **CC-BY-SA 2.1 Japan**
- **Z-Anatomy** — The open source atlas of anatomy — **CC-BY-SA 4.0**
- **Brainder & White Matter** — University of Washington reference adaptations
- **Cranial Nerves and Foramina** — University of Dundee, CAHID — **CC-BY 4.0**
- **Anatomy of the Inner Ear** — University of Dundee School of Medicine — **CC-BY-NC-SA 4.0**
- **Kidney** — lissiecowley — **CC-BY-NC 4.0**

Because of the **CC-BY-NC / CC-BY-NC-SA** sub-assets listed above, derivatives including these models must remain **non-commercial** and retain full attribution and share-alike terms.

## Reference Literature & Text Definitions

- *OpenStax Anatomy & Physiology 2e*
- *Gray's Anatomy (42nd edition)*
- *Terminologia Anatomica (TA2)*
- Anatomical definitions adapted in Z-Anatomy partially originate from Wikipedia (**CC-BY-SA 3.0** / **GFDL**).

## Dataset Limitations & Disclosures

1. **Adult Male Reference Model:** The bundled Z-Anatomy / BodyParts3D geometry models a single adult male anatomy. Female reproductive anatomy and individual anatomical variations are not included.
2. **Microscopic Explorer:** The 3D cellular, tissue, and organelle views in the Microscopic Explorer are explicitly labeled as **simplified 3D educational schematics**, not raw electron or confocal microscopy captures.
3. **Curated vs. System-Level Notes:** Major organs display curated textbook annotations; individual sub-meshes without dedicated entries transparently display validated system-level functional context rather than fabricated descriptions.

## Verbatim Upstream License Notice (`public/models/License.txt`)

```text
The content of this file is a derivative of the model from 'BodyParts3D' made by 'Z-Anatomy' in a modified version of 'Blender'

Please be sure attribute any content copied or derived from the content of this file as follows:

-"BodyParts3D - The Database Center for Life Science - CC-BY-SA 2.1 Japan"

-"Z-Anatomy - The open source atlas of anatomy - CC-BY-SA 4.0"

With regard to this content, you are licensed to:

    freely access part or whole of this database, and acquire data;
    freely redistribute part or whole of the data from this database; and
    freely create and distribute database and other derivative works based on part or whole of the data from this database,

under the license, as long as you comply with the following conditions:

    You must attribute this database in the manner specified by the author or licensor when distributing part or whole of this database or any derivative work.
    You must distribute any derivative work based on part or whole of this database under the same license.

Other models have been included and adapted:

"Brainder" and "White matter" from the University of Washington
"Cranial Nerves and Foramina - by University of Dundee, CAHID - CC-BY 4.0"
"Anatomy of the Inner Ear - by University of Dundee School of Medicine - CC-BY-NC-SA 4.0"
"Kidney - by lissiecowley - CC-BY-NC 4.0"

The license of 'Blender' is included inside 'Anatomy Blender'

The definitions of the anatomical structures come mainly from Wikipedia with very few modifications.
Its license is 'CC-BY-SA 3.0' and 'GFDL'; see this page for more information: https://en.wikipedia.org/wiki/Wikipedia:Copyrights
```
