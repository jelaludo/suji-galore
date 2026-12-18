# Sphere-Segment B16 · 球

A transparent sphere pulled apart into an upper and a lower hemisphere, with empty space between them, each hemisphere cut into four quarters. The eight segments are lamps: one bit each, lit segments added, two base-16 digits per sphere (0–255).

The upper hemisphere counts ones and the lower hemisphere counts sixteens. Seen from above, each hemisphere uses the family quadrant weights: back left = 1, back right = 2, front left = 4, front right = 8. So 42 = 0x2A lights the back-right and front-right quarters of the upper hemisphere (2 + 8 = 10) and the back-right quarter of the lower one (2 × 16).

A segment index is its own address, one bit per axis: right = +1, front = +2, lower = +4. Segment *k* weighs 2 to the power *k*. The eight segments of a sphere correspond one to one to the eight vertices of Cube-Vertex B16 (each octant of the sphere holds one corner of the cube), but the axes are assigned differently: the cube splits its digits into front and back faces, the sphere into upper and lower hemispheres, because the gap between the hemispheres is the clearest division in the drawing.

Zero is a sphere with no lit segment; the wire outline keeps every empty place visible. Values above 255 add spheres to the left.

## Drawing

Each segment is real geometry: a quarter of a hemisphere, moved away from the centre (hemispheres by half a radius, quarters by 0.38 of a radius), turned, and projected in perspective. A segment is convex, so its projected outline is the convex hull of its projected surface. Lit segments fill that outline at 38% opacity so the far segments show through the near ones. The wire outline of every segment (three quarter arcs and three radii, tapered with depth) is one structural part per sphere. Segments are drawn far to near, in an order fixed by the reading pose, so the nearest segment takes a tap where two overlap.

The reading pose (yaw 0.4 rad, pitch 0.38 rad) and the explosion were chosen by a search that maximised the uncovered area of the most hidden segment. In that pose every segment keeps at least 46% of its outline uncovered by nearer ones; in the first trial pose the back-left upper quarter kept 5%.

Turning, sway, reduced motion, and the Tutorial overlay (weights written on the segments) work as for the cube systems. All three Study modes cover 0–255. This is an original experimental notation.
