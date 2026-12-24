// Keyboard + mouse: WASD/arrows move, 1/2/3 travel mode, M map,
// E deliver/interact, Space stake a tide-post, click a village to route to it.
export function attachInput(state, actions) {
  const keys = state.keys;
  window.addEventListener('keydown', (e) => {
    const k = e.key.toLowerCase();
    keys.add(k);
    if (k === '1') actions.setMode('foot');
    if (k === '2') actions.setMode('cart');
    if (k === '3') actions.setMode('skiff');
    if (k === 'm') actions.toggleMap();
    if (k === 'e') actions.interact();
    if (k === ' ') { e.preventDefault(); actions.stakePost(); }
  });
  window.addEventListener('keyup', (e) => keys.delete(e.key.toLowerCase()));
  state.canvas.addEventListener('click', (e) => {
    const rect = state.canvas.getBoundingClientRect();
    const px = (e.clientX - rect.left) * (state.canvas.width / rect.width);
    const py = (e.clientY - rect.top) * (state.canvas.height / rect.height);
    actions.clickAt(px, py);
  });
}
export function moveVector(keys) {
  let dx = 0, dy = 0;
  if (keys.has('a') || keys.has('arrowleft')) dx -= 1;
  if (keys.has('d') || keys.has('arrowright')) dx += 1;
  if (keys.has('w') || keys.has('arrowup')) dy -= 1;
  if (keys.has('s') || keys.has('arrowdown')) dy += 1;
  const len = Math.hypot(dx, dy) || 1;
  return { dx: dx / len, dy: dy / len, moving: dx !== 0 || dy !== 0 };
}
