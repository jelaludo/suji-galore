# Hypercube-Edge B16 · 超立方

The edge-lit sibling of Hypercube-Vertex B16: a cube within a cube whose thirty-two edges are lamps. Thirty-two bits, eight base-16 digits, lit edges added.

| Place | Edges |
| --- | --- |
| 1 | outer horizontal |
| 16 | outer vertical |
| 256 | outer depth |
| 4,096 | inner horizontal |
| 65,536 | inner vertical |
| 1,048,576 | inner depth |
| 16,777,216 | front connecting |
| 268,435,456 | back connecting |

Within each digit the weights follow Cube-Edge B16, and the outer cube is drawn and read exactly like that cube. Connecting edges read by corner: upper left 1, upper right 2, lower left 4, lower right 8.

## Range

The playground accepts values up to 999,999, which is less than 16⁵. Only the first five places can light there: the outer cube and the inner horizontal and vertical edges. The inner depth edges and the eight connecting edges are part of the notation but stay dark in this app, and the faint template and Build mode offer only the twenty reachable edges. Study covers 0–65,535.

## Drawing

Geometry, pose, turning, and Shift-drag through the fourth axis are those of Hypercube-Vertex B16. Inner bars are thinner because bar width follows depth. In Study on a phone the most crowded reachable edge (inner bottom back horizontal) keeps about 11 px of uncovered length, which needs a hands-on check.

This is an original experimental notation.
