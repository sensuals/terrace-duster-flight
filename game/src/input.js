// Keyboard and mouse input, gathered into one plain state object.

export function createInput(canvas) {
  const input = {
    left: false, right: false, up: false, down: false,
    throttleUp: false, throttleDown: false, spray: false,
    mouseBank: 0, mousePitch: 0, restart: false, pause: false, anyKey: false,
  };
  const keys = {
    ArrowLeft: 'left', KeyA: 'left', ArrowRight: 'right', KeyD: 'right',
    ArrowUp: 'up', KeyW: 'up', ArrowDown: 'down', KeyS: 'down',
    ShiftLeft: 'throttleUp', ShiftRight: 'throttleUp',
    ControlLeft: 'throttleDown', ControlRight: 'throttleDown',
    Space: 'spray',
  };
  window.addEventListener('keydown', (event) => {
    input.anyKey = true;
    if (keys[event.code]) { input[keys[event.code]] = true; event.preventDefault(); }
    if (event.code === 'KeyR') input.restart = true;
    if (event.code === 'KeyP') input.pause = true;
  });
  window.addEventListener('keyup', (event) => {
    if (keys[event.code]) input[keys[event.code]] = false;
  });
  canvas.addEventListener('pointermove', (event) => {
    const rect = canvas.getBoundingClientRect();
    input.mouseBank = ((event.clientX - rect.left) / rect.width - 0.5) * 1.1;
    input.mousePitch = (0.5 - (event.clientY - rect.top) / rect.height) * 0.8;
  });
  canvas.addEventListener('pointerdown', () => { input.spray = true; input.anyKey = true; });
  window.addEventListener('pointerup', () => { input.spray = false; });
  return input;
}
