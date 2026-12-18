# Whole-Sphere B16 · 球

The eight segments of Sphere-Segment B16 joined back into one transparent sphere. No cuts are drawn. At rest the sphere is a faint outline; a segment, and with it the cut between hemispheres and quarters, appears only when it lights up.

Encoding and part ids are those of Sphere-Segment B16: upper hemisphere = ones, lower hemisphere = sixteens, and seen from above back left = 1, back right = 2, front left = 4, front right = 8. The same number lights the same segments in both systems.

## Drawing

Each segment's outer surface (one eighth of the sphere) is divided into small triangles. Triangles facing the viewer are filled solid; triangles on the far side, seen through the sphere, become horizontal stripes. A lit segment therefore glows where it faces you and shows as stripes where it is behind, which keeps near and far segments apart on a see-through sphere. The outline is the true perspective silhouette (the circle of points at view depth −1/d), so it is the same from every side.

The reading pose (yaw 0.44 rad, pitch 0.48 rad) was chosen by search to keep the centres of the eight segments as far apart on screen as possible: at least 43 box units.

## Build

On a transparent sphere every point of the disc belongs to a near and a far segment, so tapping the surface cannot say which one is meant. In Build, each segment has a small ring at its centre (where its Tutorial label sits), and the ring toggles it. The segments themselves do not take taps. Keyboard focus still moves through the segments.

Hover explanations have the same problem: a lit far segment can sit entirely behind a lit near one. Each lit segment therefore also gets an invisible hover spot at its centre, which follows the sphere as it sways.

Turning, sway, reduced motion, and the Tutorial overlay work as for the other 3D systems. All three Study modes cover 0–255. This is an original experimental notation.
