# Repository Guidelines

## Project Structure & Module Organization

- `docs/SIJA-NetLab-3D.md` defines the game, learning modules, simulation rules, and MVP acceptance criteria. Use it when changing level behavior or implementation plans.
- `docs/SIJA-NetLab-3D-Models/` contains the model pack README, `preview.png`, and 12 self-contained GLB assets under `models/`.
- This checkout contains design documents and assets. The design proposes TypeScript, React, React Three Fiber, and IndexedDB for the future browser prototype.

## Local Development and Asset Conventions

- Review the asset README before editing a model. In Blender, choose **File → Import → glTF 2.0** and open the relevant `.glb`. Use `preview.png` as a placement reference.
- Match existing lowercase, hyphenated filenames such as `switch-8p.glb`. Preserve meter scale, Y-up orientation, +Z-facing device fronts, and scene origins.
- Keep integration names stable, including `PORT_eth0`, `SLOT_rack_1`, and the `Idle`, `Walk`, and `Work` clips. Update the asset README when changing dimensions, attachment points, or animation behavior.
- Use the equipment and level terminology in the Indonesian design documents. Build, lint, format, and test commands have yet to be established.

## Testing Guidelines

- For asset changes, reimport the exported GLB and inspect scale, orientation, attachment points, port metadata, and any affected animations.
- For simulation work, follow the design's acceptance checks. Include a working topology and one with a known fault. For Level 2, verify same-VLAN connectivity and broadcast isolation across VLANs.
- Automated test tooling, test naming conventions, and coverage targets have yet to be established.

## Commit & Pull Request Guidelines

Git history is unavailable in this checkout. Use short, action-oriented commit subjects such as `Document switch port metadata`. In pull requests, identify the affected module or model, describe how you verified the change, link the related issue if one exists, and include a preview for visible asset changes.
