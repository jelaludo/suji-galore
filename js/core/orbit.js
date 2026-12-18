// Live viewing pose for spatial glyphs. A slow idle sway reveals depth, a drag turns
// the solid, and release eases it back to the reading pose so that vertex positions
// keep their meaning. Every angle is an offset from the system's own resting view.
const AXES = ['yaw', 'pitch', 'xw', 'yw'];
const GAIN = .009;                                      // radians per dragged pixel
const SWAY = {yaw: .1, pitch: .045, xw: .1, yw: .06};  // idle amplitudes in radians
const IDLE_FRAME = 45;                                  // ms between repaints of the slow idle sway
const states = new WeakMap(), active = new Set();
const calm = globalThis.matchMedia?.('(prefers-reduced-motion: reduce)');
const watcher = 'IntersectionObserver' in globalThis ? new IntersectionObserver(entries => {
  for (const entry of entries) { const state = states.get(entry.target); if (!state) continue; state.visible = entry.isIntersecting; if (!state.visible) state.hover = false; }
  schedule();
}) : null;
const wrap = angle => Math.atan2(Math.sin(angle), Math.cos(angle));
let frame = 0, previous = 0, seeds = 0;

function turnOf(state, now) {
  const t = now / 1000 + state.seed, e = state.energy;
  return {
    yaw: state.yaw + e * SWAY.yaw * Math.sin(t * .52),
    pitch: state.pitch + e * SWAY.pitch * Math.sin(t * .37 + 1.3),
    xw: state.xw + e * SWAY.xw * Math.sin(t * .29 + .6),
    yw: state.yw + e * SWAY.yw * Math.sin(t * .23 + 2.2)
  };
}
// The sway rests while someone points at, drags, or prefers a still glyph.
const idle = state => calm?.matches || state.hover || state.dragging ? 0 : 1;
const moving = state => state.visible && (state.dirty || state.dragging || state.energy > 0 || idle(state) > 0 || AXES.some(axis => state[axis]));

function tick(now) {
  frame = 0;
  const dt = Math.min(.05, Math.max(0, (now - previous) / 1000)); previous = now;
  for (const state of active) {
    if (!moving(state)) continue;
    const target = idle(state);
    // A drag and its return repaint every frame; the sway is slow enough to repaint less often.
    let lively = state.dirty || state.dragging || AXES.some(axis => state[axis]);
    state.energy += (target - state.energy) * (1 - Math.exp(-dt * 3));
    if (!target && state.energy && state.energy < .002) { state.energy = 0; lively = true; }
    if (!state.dragging) for (const axis of AXES) { state[axis] *= Math.exp(-dt * 7); if (Math.abs(state[axis]) < .0005) state[axis] = 0; }
    if (!lively && now - state.painted < IDLE_FRAME) continue;
    state.dirty = false; state.painted = now;
    state.repaint(turnOf(state, now));
  }
  schedule();
}
function schedule() { if (!frame && globalThis.requestAnimationFrame && [...active].some(moving)) frame = requestAnimationFrame(tick); }
calm?.addEventListener?.('change', () => { for (const state of active) state.dirty = true; schedule(); });

function listen(stage, state) {
  stage.addEventListener('pointerenter', () => { state.hover = true; schedule(); });
  stage.addEventListener('pointerleave', () => { state.hover = false; schedule(); });
  stage.addEventListener('pointerdown', event => { if (state.on && event.isPrimary && event.button === 0) state.press = {id: event.pointerId, x: event.clientX, y: event.clientY, moved: false}; });
  const end = event => {
    const press = state.press; if (!press || event.pointerId !== press.id) return;
    state.press = null; if (!press.moved) return;
    state.dragging = false; state.dirty = true; state.released = performance.now(); stage.classList.remove('turning');
    for (const axis of AXES) state[axis] = calm?.matches ? 0 : wrap(state[axis]);
    schedule();
  };
  stage.addEventListener('pointermove', event => {
    const press = state.press; if (!press || event.pointerId !== press.id) return;
    // A mouse button released where no pointerup reached this stage ends the press.
    if (event.pointerType === 'mouse' && !(event.buttons & 1)) { end(event); return; }
    const dx = event.clientX - press.x, dy = event.clientY - press.y;
    if (!press.moved) {
      if (Math.hypot(dx, dy) < 4) return;
      press.moved = state.dragging = true; stage.classList.add('turning');
      try { stage.setPointerCapture(press.id); } catch {}
    }
    press.x = event.clientX; press.y = event.clientY;
    // Dragging pulls the near side along with the pointer; Shift reaches the fourth axis.
    if (event.shiftKey && state.deep) { state.xw += dx * GAIN; state.yw += dy * GAIN; }
    else { state.yaw -= dx * GAIN; state.pitch += dy * GAIN; }
    schedule();
  });
  for (const type of ['pointerup', 'pointercancel', 'lostpointercapture']) stage.addEventListener(type, end);
  // A drag that ends on the glyph must not also open the card it sits in.
  stage.addEventListener('click', event => { if (performance.now() - state.released < 350) { event.preventDefault(); event.stopPropagation(); } }, true);
}

// Starts or continues live viewing for a stage and returns its current turn.
// repaint(turn) is called whenever the view moves; deep enables the fourth axis.
export function follow(stage, repaint, deep = false) {
  let state = states.get(stage);
  if (!state) {
    state = {seed: seeds++ * 1.7, yaw: 0, pitch: 0, xw: 0, yw: 0, energy: 0, hover: false, dragging: false, dirty: false, visible: true, on: false, press: null, released: -1e9, painted: -1e9};
    states.set(stage, state); listen(stage, state); watcher?.observe(stage);
  }
  state.repaint = repaint; state.deep = deep;
  if (!state.on) { state.on = true; active.add(state); stage.dataset.orbit = ''; }
  schedule();
  return turnOf(state, globalThis.performance?.now() ?? 0);
}

// Returns a stage to the still reading pose, for flat systems and static contexts.
export function release(stage) {
  const state = states.get(stage);
  if (!state?.on) return;
  state.on = state.dragging = state.dirty = false; state.press = null; state.energy = 0;
  for (const axis of AXES) state[axis] = 0;
  active.delete(state); stage.classList.remove('turning'); delete stage.dataset.orbit;
}
