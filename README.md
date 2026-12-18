# sūji-galore 数字 galore

A gallery-first playground for visual representations of numbers. Its initial viewport gives the available space to the glyphs; navigation, motion, surfaces, and transition presets remain compact or disclosed on demand.

Run `npm start` in this directory, then open http://localhost:8137 . The preview serves the current project with caching disabled. No framework or runtime package dependencies. Optional Google Fonts have system fallbacks. Run `npm run build` to refresh `dist`, the directory used by the configured static host, before previewing or publishing that copy.

## Included

Seventeen systems: Cistercian, Kaktovik, Maya, seven-segment, Kado, Quarter-Circle B16, Square-Segment B16, Rhombus-Segment B16, Cube-Vertex B16, Hypercube-Vertex B16, Cube-Edge B16, Hypercube-Edge B16, Sphere-Segment B16, Whole-Sphere B16, gate tally, 正 tally, and binary. Shared decimal/hex/binary input, three surfaces, step/count controls, keyed transitions, expanded explain views, and read/choice/build study modes with device-local statistics. Study opens on Cistercian; Quarter-Circle B16 and its beveled, concentric Square-Segment B16 and Rhombus-Segment B16 variants also support all three modes across their 0–15 digit sets. Cube-Vertex B16 and Hypercube-Vertex B16 take the same quadrant weights into depth: every vertex of a transparent cube, or of a cube within a cube, is one bit and every face is one base-16 digit, covering 0–255 and 0–65,535 in all three modes. Cube-Edge B16 and Hypercube-Edge B16 light the edges of the same solids instead: each edge is one bit and each set of four parallel edges is one base-16 digit, so a cube holds 0–4,095 and a tesseract thirty-two bits, of which the playground range reaches the first twenty. Sphere-Segment B16 pulls a transparent sphere apart into two hemispheres and each hemisphere into four quarters: eight translucent segments, one bit each, upper hemisphere = ones, lower = sixteens, 0–255 per sphere. Whole-Sphere B16 joins the same segments into one plain sphere: no cuts are drawn, a lit segment glows solid where it faces the viewer and shows as stripes through the far side, and in Build each segment is toggled by a ring at its centre. A Tutorial toggle (Tools, the Compare bar, the expanded view, and Study; also `?tutorial=1`) overlays what each part is worth, in thin, half-transparent type, on every system: bit weights (1, 2, 4, 8 … written as powers of two above 32,768) on every vertex, edge, segment, corner, ring, and binary position; place multipliers (×1, ×10, ×20 …) on each digit of Cistercian, seven-segment, Kaktovik, and Maya; and running counts under each tally group. It is remembered on the device and also works in Study's Read, Choice, and Build modes, which have their own Tutorial button. Choice distractors are ranked by structural similarity within the selected notation. Only seven-segment accepts negatives. The prototype caps input at ±999999, Cistercian at 9999, and tally systems at 200.

The landing page has Gallery and Compare tabs. Compare opens a dedicated viewport with four independently selectable systems in a 2×2 grid, remembers the choices on this device, and has a compact HUD for the shared number, surface, and playback. A Gallery button returns to the landing page. Its visible transport supports starting from zero, resuming upward, counting down to zero, pausing, stepping ±1, resetting, and changing speed. Count-up stops at the existing 999999 limit. Open `?view=compare` to start in Compare.

The two vertex solids are projected 3D and 4D geometry drawn as SVG. In Gallery, Compare, and the expanded view they sway a few degrees to show depth, hold still under the pointer, turn when dragged, and ease back to their reading pose on release; hold Shift while dragging to turn the hypercube through its fourth axis. Reduced-motion settings remove the sway, and Study shows the still pose.

Hover an active segment in Gallery, Compare, or the expanded view to see its meaning, place-value calculation, and relationship to the total. The temporary panel highlights the segment and closes on pointer exit or Escape. Compare and expanded-view segments also support keyboard focus. Explanations distinguish additive marks from strokes that encode a digit together, and stay disabled in Study.

## DEVLOG

The public findings section is sourced from `js/notebook.js` (`devlog`). Add dated entries there as experiments develop. Distinguish encoded facts, observations, and untested hypotheses.

## ROADMAP

The public feature list is sourced from `js/notebook.js` (`roadmap`). Update its Built / Next / Later groups when work lands. The original build brief remains the long-term reference; this proof of concept does not claim completion of its six phases.

## Validation

`npm test` runs deterministic layout, range, unique part identity, encoding uniqueness, round-trip, boundary, and carry checks. The same suite can run at `/tests/index.html` in a browser. Desktop Safari interaction and accessibility-tree paths have been exercised. The gallery-first shell is also checked in Chromium at 1440 × 900 and 390 × 844 for first-viewport fit, Tools disclosure, number updates, and the detail dialog; sustained phone performance measurement remains on the roadmap. The vertex solids were exercised in headless Chromium on 2026-12-18: idle sway, stillness under the pointer, drag and Shift-drag with return to the reading pose, a drag on a gallery card not opening its dialog, touch swipes, reduced motion, hover explanations, all three skins, and Read, Choice, and Build. The edge solids were checked the same day for sway, hover explanations, skins, and Read, Choice, and Build with mouse and touch input. The sphere was checked the same day for sway, drag and return, reduced motion, hover explanations, the Tutorial overlay, and Build with mouse and touch input. At 1440 × 900 all seventeen cards sit in the first viewport; at 390 × 844 the gallery scrolls. Depth legibility for human readers and behavior on a physical phone are queued in `docs/verify.md`.

## References

Interaction and glow reference: https://github.com/kai-denrei/dexipurei-galore

Cistercian geometry reference: https://github.com/kai-denrei/CistercianWeave

No reference implementation was copied or vendored. The local Kaktovik image is preserved for continuing visual review; its cumulative five-stroke ladder is also checked against the Unicode specification and encoding proposal in `docs/systems/kaktovik.md`.
