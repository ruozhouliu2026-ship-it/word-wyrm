// Word Wyrm: a snake that spells. Every tuning number and colour in one place. The
// playfield is a fixed 1280x800 logical area; the renderer scales it to the window, so no
// rule below depends on the screen size.

export const FIELD = { width: 1280, height: 800 };

/** Grid the wyrm slithers on: 18 columns by 11 rows of 56 px cells. */
export const GRID = { cols: 18, rows: 11, cell: 56, x: 136, y: 158 };

/** The simulation's fixed step, in seconds: the wyrm moves one cell per tick. */
export const STEP = 1 / 60;

export const WYRM = {
  startLength: 3,
  /** Seconds between moves at the first word; it quickens as words are spelled. */
  tickStart: 0.2,
  tickMin: 0.11,
  tickPerWord: 0.012,
};

export const LIVES = 3;

/** A round is this many words, of these lengths, in this order. */
export const ROUND_WORDS = [3, 4, 5, 5, 6, 7];

/** Seconds on the round clock; spelling a word adds a little time back. */
export const CLOCK = { start: 150, wordBonus: 12 };

export const SCORE = {
  letter: 10,
  /** Bonus for finishing a word: base plus this per letter of the word. */
  wordBase: 40,
  wordPerLetter: 10,
  star: 25,
  /** Wrong letter: the points lost, on top of the heart. */
  wrongPenalty: 15,
};

/** Streak scoring: consecutive correct letters multiply the letter points. */
export const STREAK = {
  /** Streak length at which letter points double, then triple. */
  doubleAt: 5,
  tripleAt: 10,
};

/** How many decoy letters sit on the grid beside the next needed one. */
export const DECOYS = 3;

/** A star tile (eating it spells the next letter free) appears about this often. */
export const STAR_EVERY_SECONDS = 24;

export const PALETTE = {
  backdrop: '#0e1a13',
  panel: '#182619',
  panelEdge: '#2c4429',
  grid: '#1a2d1e',
  gridLine: '#223626',
  wyrmHead: '#8be04e',
  wyrmBody: '#3fae5a',
  wyrmBelly: '#2b7a45',
  tile: '#f4ead2',
  tileText: '#1d2418',
  nextTile: '#ffd94d',
  nextEdge: '#ff9d2e',
  decoyTile: '#c9d4c2',
  starTile: '#ff7ad9',
  rock: '#5b6470',
  text: '#f2f5e9',
  muted: '#9db39a',
  danger: '#ff5d4d',
  gold: '#ffd94d',
};

export const FONT = 'system-ui, -apple-system, "Segoe UI", sans-serif';
export const SERIF = 'Georgia, "Times New Roman", serif';

/** Where the best score is kept between visits (this browser only). */
export const BEST_KEY = 'word-wyrm.best';
