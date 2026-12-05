// Drawing: the board, the wyrm, the letter tiles, the HUD and the screens. Everything is
// flat canvas shapes and text, so the game looks the same in any desktop Chrome.
import { FIELD, FONT, GRID, PALETTE, SERIF } from './config.js';

export const SCREEN_TITLE = 0;
export const SCREEN_PLAY = 1;
export const SCREEN_PAUSED = 2;
export const SCREEN_OVER = 3;
export const SCREEN_WIN = 4;

function cellX(col) {
  return GRID.x + col * GRID.cell;
}

function cellY(row) {
  return GRID.y + row * GRID.cell;
}

function roundRect(ctx, x, y, w, h, r) {
  ctx.beginPath();
  ctx.moveTo(x + r, y);
  ctx.arcTo(x + w, y, x + w, y + h, r);
  ctx.arcTo(x + w, y + h, x, y + h, r);
  ctx.arcTo(x, y + h, x, y, r);
  ctx.arcTo(x, y, x + w, y, r);
  ctx.closePath();
}

export function createRenderer(canvas) {
  const ctx = canvas.getContext('2d');

  function fit() {
    const scale = Math.min(window.innerWidth / FIELD.width, window.innerHeight / FIELD.height);
    canvas.width = Math.round(FIELD.width * scale);
    canvas.height = Math.round(FIELD.height * scale);
    ctx.setTransform(scale, 0, 0, scale, 0, 0);
  }
  fit();
  window.addEventListener('resize', fit);

  function drawBoard(state) {
    ctx.fillStyle = PALETTE.panel;
    roundRect(ctx, GRID.x - 10, GRID.y - 10, GRID.cols * GRID.cell + 20, GRID.rows * GRID.cell + 20, 14);
    ctx.fill();
    ctx.strokeStyle = PALETTE.panelEdge;
    ctx.lineWidth = 2;
    ctx.stroke();
    ctx.fillStyle = PALETTE.grid;
    ctx.fillRect(GRID.x, GRID.y, GRID.cols * GRID.cell, GRID.rows * GRID.cell);
    ctx.strokeStyle = PALETTE.gridLine;
    ctx.lineWidth = 1;
    ctx.beginPath();
    for (let c = 1; c < GRID.cols; c += 1) {
      ctx.moveTo(cellX(c), GRID.y);
      ctx.lineTo(cellX(c), GRID.y + GRID.rows * GRID.cell);
    }
    for (let r = 1; r < GRID.rows; r += 1) {
      ctx.moveTo(GRID.x, cellY(r));
      ctx.lineTo(GRID.x + GRID.cols * GRID.cell, cellY(r));
    }
    ctx.stroke();

    for (const rock of state.rocks) {
      const x = cellX(rock.x);
      const y = cellY(rock.y);
      ctx.fillStyle = PALETTE.rock;
      roundRect(ctx, x + 6, y + 6, GRID.cell - 12, GRID.cell - 12, 10);
      ctx.fill();
      ctx.fillStyle = '#79818d';
      ctx.beginPath();
      ctx.arc(x + GRID.cell / 2 - 8, y + GRID.cell / 2 - 8, 6, 0, Math.PI * 2);
      ctx.fill();
    }

    for (const tile of state.tiles) {
      const x = cellX(tile.x);
      const y = cellY(tile.y);
      const isNext = tile.kind === 'next';
      const isStar = tile.kind === 'star';
      if (isNext) {
        ctx.save();
        ctx.shadowColor = PALETTE.nextEdge;
        ctx.shadowBlur = 18;
        ctx.fillStyle = PALETTE.nextTile;
        roundRect(ctx, x + 4, y + 4, GRID.cell - 8, GRID.cell - 8, 10);
        ctx.fill();
        ctx.restore();
      } else {
        ctx.fillStyle = isStar ? PALETTE.starTile : PALETTE.decoyTile;
        roundRect(ctx, x + 4, y + 4, GRID.cell - 8, GRID.cell - 8, 10);
        ctx.fill();
      }
      ctx.fillStyle = isStar ? '#fff' : PALETTE.tileText;
      ctx.font = `900 ${isStar ? 30 : 32}px ${FONT}`;
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.fillText(tile.letter, x + GRID.cell / 2, y + GRID.cell / 2 + 1);
      if (isNext) {
        ctx.fillStyle = PALETTE.nextEdge;
        ctx.font = `700 11px ${FONT}`;
        ctx.fillText('NEXT', x + GRID.cell / 2, y + GRID.cell - 2);
      }
    }

    state.snake.forEach((part, i) => {
      const x = cellX(part.x);
      const y = cellY(part.y);
      const cx = x + GRID.cell / 2;
      const cy = y + GRID.cell / 2;
      if (i === 0) {
        ctx.fillStyle = PALETTE.wyrmHead;
        ctx.beginPath();
        ctx.arc(cx, cy, GRID.cell / 2 - 4, 0, Math.PI * 2);
        ctx.fill();
        ctx.fillStyle = '#12210f';
        const ex = state.dir.x;
        const ey = state.dir.y;
        const px = -ey;
        const py = ex;
        ctx.beginPath();
        ctx.arc(cx + ex * 10 + px * 9, cy + ey * 10 + py * 9, 4.5, 0, Math.PI * 2);
        ctx.arc(cx + ex * 10 - px * 9, cy + ey * 10 - py * 9, 4.5, 0, Math.PI * 2);
        ctx.fill();
        ctx.fillStyle = '#fff';
        ctx.beginPath();
        ctx.arc(cx + ex * 10 + px * 9 + 1.5, cy + ey * 10 + py * 9 - 1.5, 1.6, 0, Math.PI * 2);
        ctx.arc(cx + ex * 10 - px * 9 + 1.5, cy + ey * 10 - py * 9 - 1.5, 1.6, 0, Math.PI * 2);
        ctx.fill();
      } else {
        const shrink = Math.max(0.55, 1 - (i / state.snake.length) * 0.45);
        ctx.fillStyle = i % 2 === 0 ? PALETTE.wyrmBody : PALETTE.wyrmBelly;
        ctx.beginPath();
        ctx.arc(cx, cy, (GRID.cell / 2 - 6) * shrink, 0, Math.PI * 2);
        ctx.fill();
      }
    });

    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    for (const float of state.floats) {
      const px = cellX(float.x) + GRID.cell / 2;
      const py = cellY(float.y) - (1 - float.life) * 34;
      ctx.globalAlpha = Math.min(1, float.life * 1.4);
      ctx.font = `900 26px ${FONT}`;
      ctx.fillStyle = float.color;
      ctx.fillText(float.text, px, py);
      ctx.globalAlpha = 1;
    }
  }

  function drawHud(state) {
    ctx.textAlign = 'left';
    ctx.textBaseline = 'alphabetic';
    ctx.fillStyle = PALETTE.wyrmHead;
    ctx.font = `900 40px ${SERIF}`;
    ctx.fillText('WORD WYRM', 40, 58);
    ctx.fillStyle = PALETTE.muted;
    ctx.font = `400 16px ${FONT}`;
    ctx.fillText('a snake that spells', 40, 84);

    const word = state.words[state.wordIndex] ?? '';
    const clue = state.clues ? state.clues[state.wordIndex] ?? '' : '';
    const slot = 52;
    const gap = 8;
    const total = word.length * slot + (word.length - 1) * gap;
    let x = (FIELD.width - total) / 2;
    const y = 34;
    if (clue) {
      ctx.textAlign = 'center';
      ctx.fillStyle = PALETTE.gold;
      ctx.font = `700 15px ${FONT}`;
      ctx.fillText(`CLUE: ${clue}`, FIELD.width / 2, y - 8);
    }
    for (let i = 0; i < word.length; i += 1) {
      const done = i < state.letterIndex;
      const current = i === state.letterIndex;
      ctx.fillStyle = done ? PALETTE.wyrmBody : PALETTE.panel;
      roundRect(ctx, x, y, slot, slot, 8);
      ctx.fill();
      ctx.lineWidth = current ? 3 : 2;
      ctx.strokeStyle = current ? PALETTE.nextTile : PALETTE.panelEdge;
      ctx.stroke();
      if (done || current) {
        ctx.fillStyle = done ? '#0e1a13' : PALETTE.nextTile;
        ctx.font = `900 34px ${FONT}`;
        ctx.textAlign = 'center';
        ctx.textBaseline = 'middle';
        ctx.fillText(word[i], x + slot / 2, y + slot / 2 + 1);
      }
      x += slot + gap;
    }
    ctx.textAlign = 'center';
    ctx.fillStyle = PALETTE.muted;
    ctx.font = `700 14px ${FONT}`;
    ctx.fillText(`WORD ${Math.min(state.wordIndex + 1, state.words.length)} OF ${state.words.length}`, FIELD.width / 2, y + slot + 22);

    // The chain so far, under the title: CAT → TIGER → RIVER. A long chain is
    // shortened in the middle so it never runs into the WORD n OF 6 label.
    const chainWords = state.words.slice(0, state.wordIndex + 1);
    const chain = chainWords.length <= 3
      ? chainWords.join(' → ')
      : `${chainWords[0]} → … → ${chainWords.slice(-2).join(' → ')}`;
    if (chain) {
      ctx.textAlign = 'left';
      ctx.fillStyle = PALETTE.gold;
      ctx.font = `700 18px ${FONT}`;
      ctx.fillText(`CHAIN  ${chain}`, 40, 122);
    }

    ctx.textAlign = 'right';
    ctx.fillStyle = PALETTE.text;
    ctx.font = `900 30px ${FONT}`;
    ctx.fillText(`SCORE ${state.score}`, FIELD.width - 40, 56);
    if (state.streak >= 2) {
      const mult = state.streak >= 10 ? 3 : state.streak >= 5 ? 2 : 1;
      ctx.fillStyle = PALETTE.gold;
      ctx.font = `900 20px ${FONT}`;
      ctx.fillText(`STREAK ${state.streak}  ×${mult}`, FIELD.width - 40, 140);
    }
    ctx.font = `400 20px ${FONT}`;
    ctx.fillStyle = PALETTE.danger;
    ctx.fillText('♥'.repeat(state.lives) + '♡'.repeat(Math.max(0, 3 - state.lives)), FIELD.width - 40, 86);
    const timeWidth = 150;
    const timeX = FIELD.width - 40 - timeWidth;
    ctx.fillStyle = PALETTE.panel;
    roundRect(ctx, timeX, 96, timeWidth, 12, 6);
    ctx.fill();
    ctx.fillStyle = state.timeLeft < 20 ? PALETTE.danger : PALETTE.gold;
    roundRect(ctx, timeX, 96, timeWidth * Math.max(0, state.timeLeft / 150), 12, 6);
    ctx.fill();
    ctx.fillStyle = PALETTE.muted;
    ctx.font = `700 13px ${FONT}`;
    ctx.fillText(`${Math.ceil(state.timeLeft)}s`, timeX - 8, 108);
  }

  function panel(x, y, w, h) {
    ctx.fillStyle = 'rgba(10, 18, 12, 0.88)';
    roundRect(ctx, x, y, w, h, 18);
    ctx.fill();
    ctx.strokeStyle = PALETTE.panelEdge;
    ctx.lineWidth = 2;
    ctx.stroke();
  }

  function drawBanner(state) {
    const banner = state.banner;
    if (!banner) return;
    ctx.save();
    ctx.globalAlpha = Math.min(1, banner.life * 1.6);
    ctx.fillStyle = 'rgba(10, 18, 12, 0.88)';
    roundRect(ctx, FIELD.width / 2 - 330, 330, 660, 110, 16);
    ctx.fill();
    ctx.strokeStyle = PALETTE.gold;
    ctx.lineWidth = 3;
    ctx.stroke();
    ctx.textAlign = 'center';
    ctx.fillStyle = PALETTE.gold;
    ctx.font = `900 44px ${SERIF}`;
    ctx.fillText(`${banner.word}!`, FIELD.width / 2, 382);
    ctx.fillStyle = PALETTE.text;
    ctx.font = `700 20px ${FONT}`;
    ctx.fillText(banner.sub, FIELD.width / 2, 416);
    ctx.restore();
  }

  function drawTitle(state, best) {
    panel(240, 130, 800, 540);
    ctx.textAlign = 'center';
    ctx.fillStyle = PALETTE.wyrmHead;
    ctx.font = `900 84px ${SERIF}`;
    ctx.fillText('WORD WYRM', FIELD.width / 2, 230);
    ctx.fillStyle = PALETTE.gold;
    ctx.font = `400 26px ${FONT}`;
    ctx.fillText('Chain the words! Each word starts with the last letter of the last.', FIELD.width / 2, 272);
    ctx.fillStyle = PALETTE.text;
    ctx.font = `400 21px ${FONT}`;
    const lines = [
      'Steer the wyrm with ARROW KEYS or WASD — or click ahead of it to turn.',
      'Eat the GOLD letter next: it spells your word, one letter at a time.',
      'The CLUE above the word tells you what kind of word it is: ANIMAL, FRUIT …',
      'Correct letters in a row build a STREAK: ×2 from 5, ×3 from 10.',
      'A grey letter is WRONG: it breaks the streak and costs a heart and 15 points.',
      'Pink ★ spells a letter free. Rocks appear from word 3 — don’t bite them.',
      'Spell all 6 chained words before the clock runs out. 3 hearts.',
    ];
    lines.forEach((line, i) => ctx.fillText(line, FIELD.width / 2, 322 + i * 32));
    ctx.fillStyle = PALETTE.muted;
    ctx.font = `700 18px ${FONT}`;
    ctx.fillText('SPACE or CLICK to play  •  P to pause', FIELD.width / 2, 566);
    if (best > 0) {
      ctx.fillStyle = PALETTE.gold;
      ctx.fillText(`BEST SCORE ${best}`, FIELD.width / 2, 600);
    }
    void state;
  }

  function drawPaused() {
    ctx.fillStyle = 'rgba(10, 18, 12, 0.72)';
    ctx.fillRect(0, 0, FIELD.width, FIELD.height);
    ctx.textAlign = 'center';
    ctx.fillStyle = PALETTE.text;
    ctx.font = `900 64px ${SERIF}`;
    ctx.fillText('PAUSED', FIELD.width / 2, 380);
    ctx.font = `400 24px ${FONT}`;
    ctx.fillText('Press P or SPACE to keep spelling', FIELD.width / 2, 430);
  }

  function drawEnd(state, best, won, reason) {
    panel(290, 170, 700, 460);
    ctx.textAlign = 'center';
    ctx.fillStyle = won ? PALETTE.gold : PALETTE.danger;
    ctx.font = `900 56px ${SERIF}`;
    ctx.fillText(won ? 'YOU SPELLED THEM ALL!' : reason === 'time' ? 'TIME’S UP!' : 'OUT OF HEARTS!', FIELD.width / 2, 260);
    ctx.fillStyle = PALETTE.text;
    ctx.font = `400 26px ${FONT}`;
    const spelled = state.words.slice(0, state.wordsDone).join(' → ');
    ctx.fillText(won ? 'Every word, letter by letter:' : `You spelled ${state.wordsDone} of ${state.words.length} words:`, FIELD.width / 2, 320);
    ctx.font = `900 30px ${FONT}`;
    ctx.fillStyle = PALETTE.wyrmHead;
    ctx.fillText(spelled || '—', FIELD.width / 2, 366, 620);
    ctx.fillStyle = PALETTE.text;
    ctx.font = `900 40px ${FONT}`;
    ctx.fillText(`SCORE ${state.score}`, FIELD.width / 2, 440);
    ctx.fillStyle = PALETTE.muted;
    ctx.font = `400 22px ${FONT}`;
    ctx.fillText(`Best ${Math.max(best, state.score)}`, FIELD.width / 2, 480);
    ctx.fillStyle = PALETTE.gold;
    ctx.font = `700 20px ${FONT}`;
    ctx.fillText('SPACE or CLICK to play again', FIELD.width / 2, 540);
  }

  function draw(state, screen, best, reason) {
    ctx.fillStyle = PALETTE.backdrop;
    ctx.fillRect(0, 0, FIELD.width, FIELD.height);
    drawBoard(state);
    drawHud(state);
    drawBanner(state);
    if (state.flash > 0) {
      ctx.fillStyle = `rgba(255, 60, 40, ${state.flash * 0.22})`;
      ctx.fillRect(0, 0, FIELD.width, FIELD.height);
    }
    if (screen === SCREEN_TITLE) drawTitle(state, best);
    else if (screen === SCREEN_PAUSED) drawPaused();
    else if (screen === SCREEN_OVER) drawEnd(state, best, false, reason);
    else if (screen === SCREEN_WIN) drawEnd(state, best, true, reason);
  }

  return { draw };
}
