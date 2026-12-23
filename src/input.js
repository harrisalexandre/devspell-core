/** Canvas input manager for mouse, touch, and keyboard. */
export function createInputManager(canvas, getScale = () => 1) {
  if (!canvas?.addEventListener) throw new TypeError('A canvas-like event target is required');
  const state = {
    x: 0, y: 0, left: false, right: false,
    leftPressed: false, rightPressed: false,
    keys: new Set(), justPressed: new Set(),
    pointerInside: false, isTouch: false, usedKeyboard: false,
  };
  const position = (clientX, clientY) => {
    const rect = canvas.getBoundingClientRect();
    const scale = getScale() || 1;
    state.x = (clientX - rect.left) / scale;
    state.y = (clientY - rect.top) / scale;
  };
  const normalize = (event) => {
    const aliases = { ' ': 'space', Escape: 'escape', Enter: 'enter', Tab: 'tab', ArrowUp: 'up', ArrowDown: 'down', ArrowLeft: 'left', ArrowRight: 'right', Shift: 'shift' };
    return aliases[event.key] || (event.key.length === 1 ? event.key.toLowerCase() : event.key);
  };
  const onMove = e => { position(e.clientX, e.clientY); state.pointerInside = true; };
  const onLeave = () => { state.pointerInside = false; };
  const onDown = e => {
    position(e.clientX, e.clientY); state.isTouch = e.pointerType === 'touch';
    if (e.button === 0) { state.left = true; state.leftPressed = true; }
    if (e.button === 2) { state.right = true; state.rightPressed = true; }
  };
  const onUp = e => {
    if (e.button === 0) state.left = false;
    if (e.button === 2) state.right = false;
  };
  const onContext = e => e.preventDefault();
  const onKeyDown = e => {
    if (['INPUT', 'TEXTAREA', 'SELECT'].includes(e.target?.tagName)) return;
    const key = normalize(e);
    if (!state.keys.has(key)) state.justPressed.add(key);
    state.keys.add(key); state.usedKeyboard = true;
    if (['space','tab','up','down','left','right'].includes(key)) e.preventDefault();
  };
  const onKeyUp = e => state.keys.delete(normalize(e));
  const onBlur = () => { state.keys.clear(); state.left = false; state.right = false; };

  canvas.addEventListener('pointermove', onMove);
  canvas.addEventListener('pointerleave', onLeave);
  canvas.addEventListener('pointerdown', onDown);
  canvas.addEventListener('contextmenu', onContext);
  window.addEventListener('pointerup', onUp);
  window.addEventListener('keydown', onKeyDown);
  window.addEventListener('keyup', onKeyUp);
  window.addEventListener('blur', onBlur);
  canvas.style.touchAction = 'none';

  return {
    state,
    pressed: key => state.justPressed.has(key),
    holding: key => state.keys.has(key),
    clearFrame: () => { state.leftPressed = false; state.rightPressed = false; state.justPressed.clear(); },
    consumePointerPress: () => { state.leftPressed = false; state.rightPressed = false; },
    destroy() {
      canvas.removeEventListener('pointermove', onMove);
      canvas.removeEventListener('pointerleave', onLeave);
      canvas.removeEventListener('pointerdown', onDown);
      canvas.removeEventListener('contextmenu', onContext);
      window.removeEventListener('pointerup', onUp);
      window.removeEventListener('keydown', onKeyDown);
      window.removeEventListener('keyup', onKeyUp);
      window.removeEventListener('blur', onBlur);
    },
  };
}
