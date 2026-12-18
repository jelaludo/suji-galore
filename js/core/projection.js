// Perspective views for spatial glyphs. Pure math: no DOM, no state.
// A point is [x, y, z] or [x, y, z, w]: x runs right, y runs down, z runs away
// from the viewer, and w runs inward through the fourth dimension. Angles are radians.

// Returns point => [screenX, screenY, scale]. A 4D point first turns in the xw and
// yw planes and is projected along w, so the cell at w = -1 keeps its size and the
// cell at w = +1 shrinks toward the centre. The resulting 3D point then turns by
// yaw and pitch and is projected along z.
export function viewer({yaw = 0, pitch = 0, xw = 0, yw = 0} = {}, {distance, distance4 = 3}) {
  const cosYaw = Math.cos(yaw), sinYaw = Math.sin(yaw), cosPitch = Math.cos(pitch), sinPitch = Math.sin(pitch);
  const cosXw = Math.cos(xw), sinXw = Math.sin(xw), cosYw = Math.cos(yw), sinYw = Math.sin(yw);
  return ([x, y, z, w]) => {
    let inward = 1;
    if (w !== undefined) {
      const x1 = x * cosXw - w * sinXw, w1 = x * sinXw + w * cosXw;
      const y1 = y * cosYw - w1 * sinYw, w2 = y * sinYw + w1 * cosYw;
      inward = (distance4 - 1) / (distance4 + w2);
      x = x1 * inward; y = y1 * inward; z *= inward;
    }
    const x2 = x * cosYaw + z * sinYaw, z2 = z * cosYaw - x * sinYaw;
    const y3 = y * cosPitch - z2 * sinPitch, z3 = y * sinPitch + z2 * cosPitch;
    const away = distance / (distance + z3);
    return [x2 * away, y3 * away, inward * away];
  };
}

// Vertices and edges of the n-cube with corners at ±1. Bit j of a vertex index
// selects the positive side of axis j, so the index itself is the vertex address.
export function hypercube(dimensions) {
  const vertices = Array.from({length: 2 ** dimensions}, (_, index) => Array.from({length: dimensions}, (_, axis) => index >> axis & 1 ? 1 : -1));
  const edges = [];
  for (let index = 0; index < vertices.length; index++) for (let axis = 0; axis < dimensions; axis++) if (!(index >> axis & 1)) edges.push([index, index | 1 << axis]);
  return {vertices, edges};
}
