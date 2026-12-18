# Cube-Edge B16 · 立方

The edge-lit sibling of Cube-Vertex B16. The same transparent wire-frame cube is read by its twelve edges instead of its eight vertices. Each edge is one bit, lit edges are added, and one cube holds three base-16 digits: 0–4,095.

The four parallel edges in each direction form one digit:

| Edges | Place | 1 | 2 | 4 | 8 |
| --- | --- | --- | --- | --- | --- |
| Horizontal | ones | top front | bottom front | top back | bottom back |
| Vertical | sixteens | left front | right front | left back | right back |
| Depth | 256s | upper left | upper right | lower left | lower right |

So 42 = 0x2A lights the bottom front and bottom back horizontals (2 + 8 = 10) and the right front vertical (2 × 16). The rule behind the table is the vertex address rule: an edge runs along one axis, and its position on the other two axes gives its two bits, nearer pair first.

Zero is an unlit cube. Values above 4,095 add cubes to the left, each worth 4,096 times the one beside it.

## Drawing

The frame is the frame of Cube-Vertex B16, path for path. A lit edge is a beveled bar laid over its rod, inset from both vertices like the bars of the flat segment variants, and tapered with depth. Unlit edges remain as the thin wire, so no separate template is needed to see where an edge could light. Part ids are `<hex place>:bit<0–3>` plus one `:frame` per cube.

In the reading pose two pairs of edges cross on screen (the right front vertical passes in front of the bottom back horizontal, and the left back vertical behind the top front horizontal). Every edge keeps at least 25 px of uncovered length at phone size in Study.

Turning, sway, and reduced motion behave as in Cube-Vertex B16. All three Study modes cover 0–4,095. This is an original experimental notation.
