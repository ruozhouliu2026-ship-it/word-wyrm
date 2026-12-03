// The game's rules and state, with no drawing and no browser in it: the wyrm, the letter
// tiles, the rocks, the round clock, the score and the hearts. step() advances real time
// and moves the wyrm one cell per tick, returning what happened as bit flags, so the caller
// can react without the world knowing about screens or sound.
import { CLOCK, DECOYS, GRID, LIVES, ROUND_WORDS, SCORE, STAR_EVERY_SECONDS, WYRM } from './config.js';
import { decoyLetter, pickRoundWords } from './words.js';

export const EVENT_LETTER = 1;
export const EVENT_WRONG = 2;
export const EVENT_WORD = 4;
export const EVENT_STAR = 8;
export const EVENT_HIT = 16;
export const EVENT_WIN = 32;
export const EVENT_OVER = 64;

const KIND_NEXT = 'next';
const KIND_DECOY = 'decoy';
const KIND_STAR = 'star';

function same(a, b) {
  return a.x === b.x && a.y === b.y;
}

export function createWorld(random) {
  const state = {
    snake: [],
    dir: { x: 1, y: 0 },
    pendingDir: null,
    tiles: [],
    rocks: [],
    words: [],
    wordIndex: 0,
    letterIndex: 0,
    score: 0,
    lives: LIVES,
    timeLeft: CLOCK.start,
    wordsDone: 0,
    tick: 0,
    tickInterval: WYRM.tickStart,
    starTimer: STAR_EVERY_SECONDS,
    flash: 0,
    floats: [],
    won: false,
    over: false,
  };

  function currentWord() {
    return state.words[state.wordIndex] ?? '';
  }

  function nextLetter() {
    return currentWord()[state.letterIndex] ?? '';
  }

  function occupied(x, y) {
    for (const part of state.snake) if (part.x === x && part.y === y) return true;
    for (const tile of state.tiles) if (tile.x === x && tile.y === y) return true;
    for (const rock of state.rocks) if (rock.x === x && rock.y === y) return true;
    return false;
  }

  function freeCell() {
    for (let tries = 0; tries < 200; tries += 1) {
      const cell = { x: Math.floor(random() * GRID.cols), y: Math.floor(random() * GRID.rows) };
      if (!occupied(cell.x, cell.y)) return cell;
    }
    for (let y = 0; y < GRID.rows; y += 1) {
      for (let x = 0; x < GRID.cols; x += 1) if (!occupied(x, y)) return { x, y };
    }
    return null;
  }

  function placeTile(letter, kind) {
    const cell = freeCell();
    if (cell === null) return;
    state.tiles.push({ x: cell.x, y: cell.y, letter, kind });
  }

  function placeWordTiles() {
    state.tiles = state.tiles.filter((tile) => tile.kind === KIND_STAR);
    placeTile(nextLetter(), KIND_NEXT);
    for (let i = 0; i < DECOYS; i += 1) placeTile(decoyLetter(random, nextLetter()), KIND_DECOY);
  }

  function placeRocks(count) {
    for (let i = 0; i < count; i += 1) {
      const cell = freeCell();
      if (cell === null) return;
      state.rocks.push(cell);
    }
  }

  function reset() {
    state.snake = [
      { x: 5, y: 5 },
      { x: 4, y: 5 },
      { x: 3, y: 5 },
    ];
    state.dir = { x: 1, y: 0 };
    state.pendingDir = null;
    state.tiles = [];
    state.rocks = [];
    state.words = pickRoundWords(random, ROUND_WORDS);
    state.wordIndex = 0;
    state.letterIndex = 0;
    state.score = 0;
    state.lives = LIVES;
    state.timeLeft = CLOCK.start;
    state.wordsDone = 0;
    state.tick = 0;
    state.tickInterval = WYRM.tickStart;
    state.starTimer = STAR_EVERY_SECONDS;
    state.flash = 0;
    state.floats = [];
    state.won = false;
    state.over = false;
    placeWordTiles();
  }

  function loseHeart(events) {
    state.lives -= 1;
    state.flash = 1;
    if (state.lives <= 0) {
      state.over = true;
      return events | EVENT_OVER;
    }
    return events;
  }

  function resetSnake() {
    const head = { x: 5, y: 5 };
    state.snake = [head, { x: 4, y: 5 }, { x: 3, y: 5 }];
    state.dir = { x: 1, y: 0 };
    state.pendingDir = null;
  }

  /** The word is fully spelled: bonus, time back, next word (or the win). */
  function finishWord(events, cell) {
    const word = currentWord();
    const bonus = SCORE.wordBase + SCORE.wordPerLetter * word.length;
    state.score += bonus;
    state.timeLeft = Math.min(CLOCK.start, state.timeLeft + CLOCK.wordBonus);
    state.wordsDone += 1;
    state.floats.push({ x: cell.x, y: cell.y - 1, text: `${word}! +${bonus}`, life: 1.4, color: '#ffd94d' });
    events |= EVENT_WORD;
    state.wordIndex += 1;
    state.letterIndex = 0;
    state.tickInterval = Math.max(WYRM.tickMin, WYRM.tickStart - WYRM.tickPerWord * state.wordsDone);
    if (state.wordIndex >= state.words.length) {
      state.won = true;
      state.score += Math.round(state.timeLeft) * 2;
      return events | EVENT_WIN;
    }
    if (state.wordIndex === 2) placeRocks(2);
    if (state.wordIndex === 4) placeRocks(3);
    placeWordTiles();
    return events;
  }

  function eatNextLetter(events, cell) {
    state.score += SCORE.letter;
    state.floats.push({ x: cell.x, y: cell.y, text: `+${SCORE.letter}`, life: 1, color: '#8be04e' });
    state.letterIndex += 1;
    events |= EVENT_LETTER;
    if (state.letterIndex >= currentWord().length) return finishWord(events, cell);
    state.tiles = state.tiles.filter((tile) => tile.kind !== KIND_NEXT);
    placeTile(nextLetter(), KIND_NEXT);
    return events;
  }

  /** One move of the wyrm, one cell. Returns what happened as EVENT_* flags. */
  function move() {
    if (state.pendingDir) {
      const p = state.pendingDir;
      if (!(p.x === -state.dir.x && p.y === -state.dir.y)) state.dir = p;
      state.pendingDir = null;
    }
    const head = state.snake[0];
    const next = { x: head.x + state.dir.x, y: head.y + state.dir.y };
    let events = 0;

    const outOfBounds = next.x < 0 || next.x >= GRID.cols || next.y < 0 || next.y >= GRID.rows;
    const hitsRock = state.rocks.some((rock) => same(rock, next));
    const tail = state.snake[state.snake.length - 1];
    const eating = state.tiles.some((tile) => same(tile, next));
    const selfHit = state.snake.some((part, i) => {
      if (!same(part, next)) return false;
      // The tail cell frees up this tick unless the wyrm is about to grow.
      return eating || i < state.snake.length - 1;
    });
    void tail;

    if (outOfBounds || hitsRock || selfHit) {
      events = loseHeart(events);
      if (!(events & EVENT_OVER)) {
        resetSnake();
        events |= EVENT_HIT;
      } else {
        events |= EVENT_HIT;
      }
      return events;
    }

    state.snake.unshift(next);
    const tileIndex = state.tiles.findIndex((tile) => same(tile, next));
    if (tileIndex === -1) {
      state.snake.pop();
      return events;
    }
    const tile = state.tiles[tileIndex];
    state.tiles.splice(tileIndex, 1);
    if (tile.kind === KIND_NEXT) return eatNextLetter(events, next);
    if (tile.kind === KIND_STAR) {
      state.score += SCORE.star;
      state.floats.push({ x: next.x, y: next.y, text: `★ +${SCORE.star}`, life: 1, color: '#ff7ad9' });
      events |= EVENT_STAR;
      state.letterIndex += 1;
      if (state.letterIndex >= currentWord().length) return finishWord(events, next);
      state.tiles = state.tiles.filter((t) => t.kind !== KIND_NEXT);
      placeTile(nextLetter(), KIND_NEXT);
      return events;
    }
    // A decoy: the wrong letter costs a heart and a little score, and the wyrm shrinks.
    state.score = Math.max(0, state.score - SCORE.wrongPenalty);
    state.floats.push({ x: next.x, y: next.y, text: `−${SCORE.wrongPenalty}`, life: 1, color: '#ff5d4d' });
    if (state.snake.length > WYRM.startLength) state.snake.pop();
    state.snake.pop();
    placeTile(decoyLetter(random, nextLetter()), KIND_DECOY);
    events = loseHeart(events);
    return events | EVENT_WRONG;
  }

  /**
   * One fixed step. `direction` is a {x, y} steer (or null to keep going). The clock runs
   * down in real time; the wyrm moves a cell each tick. Returns EVENT_* flags.
   */
  function step(dt, direction) {
    let events = 0;
    if (state.over || state.won) return events;
    if (direction && (direction.x !== 0 || direction.y !== 0)) state.pendingDir = direction;
    state.timeLeft -= dt;
    if (state.timeLeft <= 0) {
      state.timeLeft = 0;
      state.over = true;
      return EVENT_OVER;
    }
    if (state.flash > 0) state.flash = Math.max(0, state.flash - dt * 2);
    for (const float of state.floats) float.life -= dt;
    state.floats = state.floats.filter((float) => float.life > 0);

    state.starTimer -= dt;
    if (state.starTimer <= 0) {
      state.starTimer = STAR_EVERY_SECONDS;
      if (!state.tiles.some((tile) => tile.kind === KIND_STAR)) placeTile('★', KIND_STAR);
    }

    state.tick += dt;
    while (state.tick >= state.tickInterval && !state.over && !state.won) {
      state.tick -= state.tickInterval;
      events |= move();
    }
    return events;
  }

  reset();
  return { state, reset, step, currentWord, nextLetter };
}
