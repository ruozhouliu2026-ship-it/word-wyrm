// The screenshot scenes behind ?shot=start|play|end. Each one plays the real rules forward
// from a fresh world, steered by a small autopilot: a breadth-first search to the next gold
// letter that treats rocks and the wyrm's own body as walls and wrong letters as costly
// ground, so the frame is what a short game really looks like and the same seed always
// gives the same frame.
import { GRID } from './config.js';
import { EVENT_OVER, EVENT_WIN } from './world.js';
import { SCREEN_OVER, SCREEN_PLAY, SCREEN_TITLE, SCREEN_WIN } from './render.js';

const PLAY_SECONDS = 30;
const END_LIMIT_SECONDS = 600;
const STEP = 1 / 60;

const DIRS = [
  { x: 1, y: 0 },
  { x: -1, y: 0 },
  { x: 0, y: 1 },
  { x: 0, y: -1 },
];

function inBounds(x, y) {
  return x >= 0 && x < GRID.cols && y >= 0 && y < GRID.rows;
}

/** Distance, in cells, from `from` to the next gold letter, avoiding walls. */
function distanceToTarget(state, from, avoidWrong) {
  const target = state.tiles.find((tile) => tile.kind === 'next');
  if (!target) return Infinity;
  const blocked = new Set(state.rocks.map((rock) => `${rock.x},${rock.y}`));
  for (let i = 0; i < state.snake.length - 1; i += 1) blocked.add(`${state.snake[i].x},${state.snake[i].y}`);
  const wrong = new Set(
    state.tiles.filter((tile) => tile.kind === 'decoy').map((tile) => `${tile.x},${tile.y}`),
  );
  const seen = new Map([[`${from.x},${from.y}`, 0]]);
  const queue = [from];
  while (queue.length > 0) {
    const cell = queue.shift();
    const dist = seen.get(`${cell.x},${cell.y}`);
    if (cell.x === target.x && cell.y === target.y) return dist;
    for (const dir of DIRS) {
      const next = { x: cell.x + dir.x, y: cell.y + dir.y };
      const key = `${next.x},${next.y}`;
      if (!inBounds(next.x, next.y) || blocked.has(key) || seen.has(key)) continue;
      seen.set(key, dist + 1 + (avoidWrong && wrong.has(key) ? 8 : 0));
      queue.push(next);
    }
  }
  return Infinity;
}

/** How much open floor the wyrm could still reach from `from` (a trap check). */
function openSpace(state, from) {
  const blocked = new Set(state.rocks.map((rock) => `${rock.x},${rock.y}`));
  for (let i = 0; i < state.snake.length - 1; i += 1) blocked.add(`${state.snake[i].x},${state.snake[i].y}`);
  const seen = new Set([`${from.x},${from.y}`]);
  const queue = [from];
  while (queue.length > 0) {
    const cell = queue.shift();
    for (const dir of DIRS) {
      const next = { x: cell.x + dir.x, y: cell.y + dir.y };
      const key = `${next.x},${next.y}`;
      if (!inBounds(next.x, next.y) || blocked.has(key) || seen.has(key)) continue;
      seen.add(key);
      queue.push(next);
    }
  }
  return seen.size;
}

function autopilot(state) {
  const head = state.snake[0];
  const dir = state.dir;
  let best = null;
  let bestScore = -Infinity;
  for (const step of DIRS) {
    if (step.x === -dir.x && step.y === -dir.y) continue;
    const next = { x: head.x + step.x, y: head.y + step.y };
    if (!inBounds(next.x, next.y)) continue;
    if (state.rocks.some((rock) => rock.x === next.x && rock.y === next.y)) continue;
    if (state.snake.slice(0, -1).some((part) => part.x === next.x && part.y === next.y)) continue;
    const dist = distanceToTarget(state, next, true);
    const space = openSpace(state, next);
    const score = (dist === Infinity ? -1000 : -dist * 10) + Math.min(space, 30);
    if (score > bestScore) {
      bestScore = score;
      best = step;
    }
  }
  return best ?? dir;
}

/**
 * Set `world` to the named scene (start, play or end; any other name is start) and return
 * the screen to draw over it, the best score to show and why the round ended.
 */
export function stageShot(name, world) {
  world.reset();
  if (name !== 'play' && name !== 'end') {
    // The title screen shows the board fresh: word 1, score 0, full clock.
    return { screen: SCREEN_TITLE, best: 0, reason: null };
  }
  const limit = name === 'end' ? END_LIMIT_SECONDS : PLAY_SECONDS;
  let events = 0;
  for (let index = 0; index < limit / STEP; index += 1) {
    events |= world.step(STEP, autopilot(world.state));
    if (events & (EVENT_WIN | EVENT_OVER)) break;
  }
  const state = world.state;
  if (events & EVENT_WIN || state.won) return { screen: SCREEN_WIN, best: state.score, reason: null };
  if (state.over) {
    return { screen: SCREEN_OVER, best: state.score, reason: state.lives <= 0 ? 'hearts' : 'time' };
  }
  return { screen: SCREEN_PLAY, best: state.score, reason: null };
}
