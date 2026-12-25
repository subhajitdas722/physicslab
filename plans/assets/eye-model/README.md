# Candidate 3D Eye Model for the Geometrical Optics Instrument Laboratory

## Selected asset

- **Local file:** `eye-anatomy-hra.glb`
- **Source project:** Ocularium by huahbo
- **Source page:** https://github.com/huahbo/ocularium
- **Source model:** https://github.com/huahbo/ocularium/blob/main/public/models/eye-anatomy.glb
- **Downloaded:** 24 October 2026
- **File size:** 2,541,788 bytes
- **SHA-256:** `ffdc582242104239cfdc17ec6fe328dad6e3290c634047ce765f92ba1b047df0`

## Technical audit

- Valid binary glTF 2.0 (`.glb`)
- 1 scene
- 24 nodes
- 23 independently addressable anatomical meshes
- 23 materials
- Draco-compressed geometry using `KHR_draco_mesh_compression`
- No built-in animation clips

Named structures include the cornea, iris, pupil, lens, ciliary body and muscle, suspensory ligaments, aqueous humour, vitreous humour, retina, macula, fovea, optic disc, choroid, sclera, conjunctiva, trabecular meshwork and Schlemm’s canal.

## Licence and attribution

The Ocularium project states that this fine anatomical eye model is derived from the **Human Reference Atlas (HRA) 3D Reference Object Library**, built from the US National Library of Medicine Visible Human Project dataset and licensed under **Creative Commons Attribution 4.0 (CC BY 4.0)**.

Required source attribution:

> Human Reference Atlas 3D Reference Object Library, Cyberinfrastructure for Network Science Center, Indiana University, funded by the National Institutes of Health (HuBMAP), licensed under CC BY 4.0. Source: https://humanatlas.io/3d-reference-library

Derivative/source-project acknowledgement recommended:

> Eye model obtained from the Ocularium project by huahbo: https://github.com/huahbo/ocularium

Licence: https://creativecommons.org/licenses/by/4.0/

## Integration notes

- This is a **candidate planning asset only** and is not connected to the active website.
- The existing Three.js `GLTFLoader` must be paired with `DRACOLoader` and local Draco decoder files before this model can render.
- Accommodation, pupil response and refractive behavior must be implemented separately; the downloaded GLB contains anatomy but no animations.
- Preserve a scientifically precise Canvas/SVG 2D ray-diagram fallback. WebGL must remain optional.
- Verify anatomical labels and optical assumptions before classroom release. Describe it as an educational model, not a clinical or diagnostic tool.
