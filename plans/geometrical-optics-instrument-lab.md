# Planned Simulation 13: Geometrical Optics Instrument Laboratory

**Status:** Stage 1 implemented — Human Eye Optics Laboratory  
**Active simulation:** `simulations/geometrical_optics_instruments.html`  
**Target classes:** X and XII

## Implemented in Stage 1

- Realistic animated cross-sectional eye as the single central teaching visual; the misleading 3D/WebGL view and standalone external-eye view were removed
- Book Theory and Explore-the-Real-Eye learning modes
- Staged animation from object light through cornea, pupil and crystalline lens to the retina, followed by photoreceptor conversion and electrical signalling through the optic nerve
- Textbook principal-ray comparison for normal vision, myopia, hypermetropia and presbyopia
- Automatic or manual accommodation
- Object-distance and pupil controls
- Positive and negative corrective lenses
- Live optical power, image distance, retinal position, focus error and blur estimate
- Play, pause, replay, speed, labels and seven-stage timeline controls
- Condition-specific cause, correction and result explanations plus the unchanged uploaded myopia reference
- Collapsible desktop controls and analysis panels
- Source attribution and educational-use notice

The remaining microscope, telescope, prism, total-internal-reflection, optical-fibre and lens-combination modules remain future stages.

## Purpose

Create an experiment-first laboratory for optical instruments and vision. This will complement the existing **Ray Optics** and **Optical Bench** simulations; it must not replace or overwrite them.

## Proposed experiments

1. **Human eye and accommodation**
   - Near point, far point and changing focal length
   - Object-distance and image-formation visualization

2. **Defects of vision**
   - Myopia
   - Hypermetropia
   - Presbyopia
   - Interactive correction using appropriate lenses

3. **Compound microscope**
   - Normal adjustment and near-point viewing
   - Objective and eyepiece ray diagrams
   - Magnifying power and tube-length controls

4. **Astronomical telescope**
   - Normal adjustment
   - Objective and eyepiece focal lengths
   - Angular magnification and final-image behavior

5. **Prism and minimum deviation**
   - Incidence, refraction, emergence and deviation angles
   - Refractive-index and prism-angle controls
   - Deviation-versus-incidence graph

6. **Total internal reflection**
   - Critical-angle measurement
   - Material and refractive-index comparison
   - Clear transition from refraction to total internal reflection

7. **Optical fibre**
   - Core and cladding indices
   - Acceptance angle and numerical aperture
   - Multiple internal reflections along the fibre

8. **Lens combinations and power**
   - Two thin lenses with adjustable separation
   - Equivalent focal length and power
   - Converging and diverging combinations

## Interface principles

- Desktop laboratory layout for the initial version
- Large central ray-diagram and apparatus area
- Collapsible control and analysis sidebars
- Clean, concise, student-friendly controls
- Textbook-accurate principal axes, rays, focal points and labels
- Reliable 2D rendering as the primary implementation
- Optional 3D only where educationally useful; WebGL must not be mandatory
- Live measurements, formulas and synchronized graphs
- Reduced-motion support and accessible controls
- No promotional or payment-related interface

## Suggested staged implementation

1. Human eye and accommodation
2. Myopia and hypermetropia correction
3. Prism and minimum deviation
4. Total internal reflection and optical fibre
5. Compound microscope
6. Astronomical telescope
7. Lens combinations and power
8. Final curriculum, accessibility and performance testing

## Selected candidate 3D eye model

A realistic layered eye model has been researched and saved for future evaluation:

- Model: `plans/assets/eye-model/eye-anatomy-hra.glb`
- Documentation and attribution: `plans/assets/eye-model/README.md`
- Source: Ocularium / Human Reference Atlas
- Licence: CC BY 4.0
- Size: 2,541,788 bytes
- Anatomy: 23 independently addressable meshes, including the cornea, iris, pupil, lens, ciliary structures, humours, retina, macula, fovea, optic disc, choroid and sclera

The model is Draco-compressed and will require a local `DRACOLoader` and decoder when development begins. It has no built-in accommodation or pupil animations; those behaviors must be implemented separately and synchronized with the 2D optical model.

## Development constraint

Develop and test this simulation independently, one experiment stage at a time. Preserve all existing simulations, readers, account behavior, class restrictions and laboratory catalogue entries until this planned laboratory is ready for staged integration.
