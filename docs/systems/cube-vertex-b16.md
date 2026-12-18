# Cube-Vertex B16 · 立方

A spatial variant of the quadrant-bit family. A transparent wire-frame cube carries a lamp at each of its eight vertices. Each lamp is one bit and each face is one base-16 digit, so one cube holds two digits: one byte, 0–255.

Both faces use the family weights: upper left = 1, upper right = 2, lower left = 4, lower right = 8. The front face counts ones and the back face counts sixteens. The lit vertices are added, so 42 = 0x2A lights upper right and lower right on the front (10) and upper right on the back (2 × 16).

A vertex index is its own address, one bit per axis: right = +1, down = +2, back = +4. Vertex *k* weighs 2 to the power *k*, which is why the same figure reads as binary and as base 16.

Zero is an unlit cube; the frame keeps every empty place visible, so no separate zero marker is needed. Values above 255 add cubes to the left, each worth 256 times the one beside it.

## Drawing

The cube is real geometry, not a fixed drawing: eight points at ±1 are turned and projected in perspective by `js/core/projection.js`, then written as ordinary SVG paths. Each rod is a thin quad that tapers toward its far end, and lamp radius follows depth, so the front face is the larger one and its lamps are the larger lamps. The frame is a single structural part; each vertex is a part named `<hex place>:bit<0–3>`, the same identity scheme as Kado.

The reading pose is yaw 0.49 rad and pitch 0.24 rad (about 28° and 14°): the front face turned slightly left and seen from slightly above, so the back face sits up and to the right. In that pose the closest two lamps are 39 box units apart centre to centre.

## Turning

A turned cube is no longer a numeral, because vertex positions carry the meaning. In Gallery, Compare, and the expanded view the cube sways a few degrees so depth is visible, holds still while the pointer is over it, turns when dragged, and eases back to the reading pose on release. With reduced motion preferred it does not sway and snaps back. Study always shows the still reading pose.

All three Study modes cover 0–255. This is an original experimental notation.
