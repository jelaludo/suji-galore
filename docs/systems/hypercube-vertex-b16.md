# Hypercube-Vertex B16 · 超立方

A cube within a cube, drawn as a tesseract. Sixteen vertices carry sixteen lamps: sixteen bits, four base-16 digits, 0–65,535 in one figure.

Every face uses the family weights: upper left = 1, upper right = 2, lower left = 4, lower right = 8.

| Face | Place |
|---|---|
| Outer cube, front | 1 |
| Outer cube, back | 16 |
| Inner cube, front | 256 |
| Inner cube, back | 4,096 |

The low byte sits on the outer cube, following the family rule that units are outermost. The outer cube is drawn exactly like Cube-Vertex B16, so a value below 256 lights the same vertices in the same positions in both systems.

A vertex index is its own address, one bit per axis: right = +1, down = +2, back = +4, inward = +8. Each step along an axis therefore multiplies a weight by 2, 4, 16, or 256.

Zero is an unlit frame. Values above 65,535 add a tesseract to the left.

## Drawing

The sixteen points at ±1 in four dimensions are projected along the fourth axis first, which shrinks the far cell toward the centre and produces the inner cube, and then turned and projected like the cube. The eight connecting rods are the edges that run along the fourth axis. The inner cube is drawn at 0.55 of the outer cube's size (`distance4` 3.4).

The reading pose is shared with the cube. It was chosen numerically: at a more conventional three-quarter angle two tesseract vertices nearly coincide, while at yaw 0.49 rad and pitch 0.24 rad all sixteen lamps stay apart. The closest pair, the lower-left back vertices of the two cubes, are 12.3 box units apart centre to centre with 4.4 units of clear space between them.

## Turning

As with the cube, the figure sways slightly when idle, holds still under the pointer, turns when dragged, and returns to the reading pose on release. The idle sway includes a small turn through the fourth axis, which shifts the inner cube against the outer one. Holding Shift while dragging turns the tesseract through that axis directly; halfway round, the two cubes exchange places. Study always shows the still reading pose.

All three Study modes cover 0–65,535. Reading sixteen lamps as a decimal number is deliberately demanding; Choice needs only the lowest bits because its distractors differ by one vertex. This is an original experimental notation.
