# Prototype decisions · 2026-09-15

- Keep authored static source at the repository root, following the supplied brief. Hosting packages a mechanical copy in `dist/`; local use requires no build step.
- Keep the enlarged view as a native dialog for this milestone. Separate view URLs, exports, full skin simulation, PWA, and component API are deferred.
- Cistercian is single-glyph 0–9999 for this prototype. A bare stem means zero. Multi-glyph extension remains future work.
- Part identity and geometry are separate fields; the renderer reconciles IDs and updates path geometry. Added line parts draw in, removed parts retract or leave a nixie afterglow, and adjacent positional carries stagger outward from the units place. Moving-part interpolation remains deferred.
- Kado frames remain visible for every cell. Quarter-Circle B16 retains the internal id `ko`; it has a top radial tick for an empty positional ring and a centre dot for the value zero. These are experimental reading aids.
- Public DEVLOG and ROADMAP use `js/notebook.js` as the source of truth. There is no in-browser content editor or backend.
- No quantitative claims about perceptual legibility or mobile performance are made. Structural encoding tests are not human research.
- Kaktovik uses an original straight-stroke interpretation of the supplied reference sheet and the Unicode chart. Stable part identities take priority over imitating the exact outline of a particular font.
- Study includes typed reading, structure-matched multiple choice, and exact composition. Statistics are local to a browser and split by system and mode. Adaptive difficulty and aggregate research remain deferred.
- Optional WebMCP registration is feature-detected. No supported WebMCP validation context was available in this session; its contract remains unverified in a real supporting browser.

## Vertex solids · 2026-12-18

- The cube and the cube within a cube encode one bit per vertex and one base-16 digit per face. This answers "binary or base 16" with both: the figure is the same either way, and the family quadrant weights are kept on every face.
- The low byte of the hypercube is the outer cube, matching the units-outermost rule of the nested rings. Part ids stay `<hex place>:bit<0–3>` so decoding, carry stagger, and explanations are shared with Kado.
- The solids are projected geometry in SVG, not canvas or WebGL. `layout(n, turn)` stays pure; the optional `turn` holds angle offsets from the reading pose, and `layout(n)` is the reading pose.
- A turned solid cannot be read, so every interaction returns to one reading pose: idle sway of a few degrees, stillness under the pointer, drag to turn, ease back on release. Shift-drag turns the tesseract through the fourth axis. Reduced motion removes the sway and the easing. Study renders the still pose because its difference overlays assume it. The sway repaints about twenty times a second and stops while a solid is off screen; drags and their return repaint every frame.
- Both solids share one reading pose so that the hypercube's outer cube is identical to the cube. The angle is the best found for keeping all sixteen tesseract lamps apart; the cube alone would allow a more conventional three-quarter view.
- Each cube has one frame part. Unlit vertices are small sockets inside that frame rather than separate parts, so they stay visible in multi-cube numbers where the faint template layer is not drawn.
- The gallery grid follows the card count instead of a fixed row number: five columns from 1200 px, four from 701 px, three on phones. The two tally cards span two columns, which fills five and three columns exactly with thirteen cards. (Superseded the same day by the fifteen-card grid below.) Compare now opens on Square-Segment, Rhombus-Segment, Cube-Vertex, and Hypercube-Vertex unless a device has saved its own choice.

## Edge solids · 2026-12-18

- Cube-Edge B16 and Hypercube-Edge B16 were added beside the vertex solids, which are unchanged. Each edge is one bit and lit edges add. A digit is the four parallel edges of one cube in one direction (horizontal, vertical, depth), because direction is easy to pick out and the rule is the vertex address rule applied to edges. Grouping by face (front ring, back ring, depth) was the alternative and would mirror the vertex faces more closely; it was not built.
- Both kinds of solid come from one helper and share one frame, so an edge solid and a vertex solid of the same number differ only in their lamps.
- The edge tesseract is a thirty-two-bit notation, but the playground range (999,999) reaches twenty bits. The place order keeps the outer cube identical to Cube-Edge B16 and continues inward, so the inner depth edges and the eight connecting edges never light in this app. The template and Build mode offer only the twenty reachable edges. Raising the app-wide limit was out of scope.
- Fifteen cards: six columns from 1200 px (gate tally spans three, 正 tally two), four from 701 px (gate tally spans two), three on phones (gate tally takes a full row, 正 tally two). Each fills its grid exactly.

## Cube tutorial overlay · 2026-12-18

- A Tutorial toggle labels every lamp of the four cube systems with its weight, lit or not. Labels are SVG text in their own layer above the glyph, in JetBrains Mono 200 at 50% opacity, and ignore the pointer. The setting is global, saved with the surface choice, and available as `?tutorial=1`. Other systems ignore it.
- Labels show the absolute bit weight (1, 2, 4 … 32768), not the 1-2-4-8 digit weight, because the request was for the doubling sequence. Above 32,768 they are written as powers (2¹⁶) to stay short.
- Each label's direction (vertex) or side and position along the edge (edge) is chosen once in the reading pose by the most free room, then kept in every pose. Choosing per frame would make labels jump while the solid sways.
- Study originally hid the overlay so it would not give answers away. Since 2026-12-18 it shows in Read, Choice, and Build when Tutorial is on: the labels give the weights, not the sum, so the learner still adds them up. Toggling it during a question adds or removes the labels in place, keeping the feedback or the half-built answer.
- Labels keep a minimum on-screen size of 9 px, measured from the drawing's actual scale, and grow at most 1.6× so crowded solids do not pile up in small cards. A drawing that is not laid out yet (a dialog before it opens) is measured on its next frame.

## Exploded sphere · 2026-12-18

- Sphere-Segment B16: the sphere splits into upper and lower hemispheres (the gap between them is the most visible division, so it separates the two digits), and each hemisphere into four quarters read like Kado from above. Upper = ones keeps the "top first" reading of the other notations.
- Segments are drawn as translucent convex hulls of their projected surface rather than shaded meshes. A convex piece projects to a convex outline, so the hull is exact, small, and cheap to recompute during sway.
- The reading pose and explosion were set by search: the first pose, chosen by eye, hid 95% of the back-left upper quarter behind the front-right one, which made it nearly impossible to tap in Build.
- The Tutorial overlay now covers all five 3D systems, and its label reads "3D tutorial". Sixteen cards: six columns from 1200 px with both tallies spanning two, four columns from 701 px with both spanning three, three columns on phones with both spanning two; dense packing covers the two-column fallback.

## Whole sphere · 2026-12-18

- Whole-Sphere B16 reuses the exploded sphere's segments, weights, and part ids, so the two differ only in drawing. Its frame is only the silhouette; the cuts show only through lit areas, as asked.
- Near and far surfaces of a lit segment are told apart by fill: solid where the surface faces the viewer, stripes where it is seen through the sphere. One part per segment is kept (no separate front and back parts), so decoding, Choice distances, and Build are unchanged.
- Build gets tap rings at the segment centres because on a see-through sphere every screen point belongs to two segments. This is a generic `targets()` hook in Study; only this system uses it. The same targets give lit segments invisible hover spots in the live views, so a far segment behind a near one can still be explained.
- Seventeen cards: six columns with the gate tally spanning two and the 正 tally one; four columns with spans of two and three; on phones both tallies take a full row and dense packing fills the gaps.

## Tutorial labels on every system · 2026-12-18

- The flat systems take their labels from one shared module (`js/core/tutorial.js`) that reads each system's own part ids and paths, so a label sits wherever the part is drawn.
- What a label says depends on what a single part means. Where a part is one bit (Kado, Quarter-Circle, Square-Segment, Rhombus-Segment, binary), it shows the bit weight, lit or not, as on the 3D systems. Where only the whole digit carries value (Cistercian quadrants, seven-segment digits) or the digit is built from ones and fives (Kaktovik, Maya), each digit, level, or quadrant shows its place multiplier, such as ×20. Tallies show the running count under each group of five.
- On the concentric ring systems, each ring's label takes a slightly different angle within its quadrant; otherwise all rings put their labels on one diagonal. Binary labels alternate between two rows.
- Labels have a thin halo in the stage colour, so they stay readable on lit filled parts such as Kado's corners.
