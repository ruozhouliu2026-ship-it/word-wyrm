// Keyboard and pointer input. Arrow keys or WASD steer; one-shot presses (start, restart,
// pause) are queued as bit flags and taken once by the loop, so a press between two frames
// is never lost and never counted twice. Clicking on the board steers the wyrm toward the
// click, so the game plays with the mouse too; clicking above the board confirms.
import { GRID } from './config.js';

export const ACTION_CONFIRM = 1;
export const ACTION_PAUSE = 2;

const UP = new Set(['ArrowUp', 'KeyW']);
const DOWN = new Set(['ArrowDown', 'KeyS']);
const LEFT = new Set(['ArrowLeft', 'KeyA']);
const RIGHT = new Set(['ArrowRight', 'KeyD']);
const CONFIRM = new Set(['Space', 'Enter']);
const PAUSE = new Set(['KeyP', 'Escape']);

export function createInput(canvas) {
  let queued = null;
  let actions = 0;

  function steer(x, y) {
    if (x === 0 && y === 0) return;
    if (Math.abs(x) > Math.abs(y)) queued = { x: Math.sign(x), y: 0 };
    else queued = { x: 0, y: Math.sign(y) };
  }

  window.addEventListener('keydown', (event) => {
    if (UP.has(event.code)) steer(0, -1);
    else if (DOWN.has(event.code)) steer(0, 1);
    else if (LEFT.has(event.code)) steer(-1, 0);
    else if (RIGHT.has(event.code)) steer(1, 0);
    else if (CONFIRM.has(event.code)) {
      if (!event.repeat) actions |= ACTION_CONFIRM;
    } else if (PAUSE.has(event.code)) {
      if (!event.repeat) actions |= ACTION_PAUSE;
    } else return;
    event.preventDefault();
  });
  window.addEventListener('blur', () => {
    queued = null;
  });
  canvas.addEventListener('pointerdown', (event) => {
    const rect = canvas.getBoundingClientRect();
    const px = (event.clientX - rect.left) * (1280 / rect.width);
    const py = (event.clientY - rect.top) * (800 / rect.height);
    const head = window.__wyrmHead;
    if (py < GRID.y || !head) {
      actions |= ACTION_CONFIRM;
      return;
    }
    const hx = GRID.x + (head.x + 0.5) * GRID.cell;
    const hy = GRID.y + (head.y + 0.5) * GRID.cell;
    steer(px - hx, py - hy);
    actions |= ACTION_CONFIRM;
  });

  return {
    /** The latest steered direction since the last call, or null. */
    takeDirection() {
      const taken = queued;
      queued = null;
      return taken;
    },
    /** The one-shot presses since the last call, as ACTION_* flags. */
    takeActions() {
      const taken = actions;
      actions = 0;
      return taken;
    },
  };
}
