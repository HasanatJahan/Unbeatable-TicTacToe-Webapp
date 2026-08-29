/**
 * The rules of tic-tac-toe, as pure functions.
 *
 * No React, no network, no AI. A board is a flat array of 9 cells, indexed
 * left-to-right, top-to-bottom:
 *
 *     0 | 1 | 2
 *     --+---+--
 *     3 | 4 | 5
 *     --+---+--
 *     6 | 7 | 8
 *
 * Nothing here ever mutates a board, so React state updates stay safe and the
 * AI can explore hypothetical futures without corrupting the real game.
 */

export const HUMAN = 'X';
export const ROBOT = 'O';
export const EMPTY = null;

export const BOARD_SIZE = 9;

/** The eight ways to win: three rows, three columns, two diagonals. */
const LINES = [
  [0, 1, 2],
  [3, 4, 5],
  [6, 7, 8],
  [0, 3, 6],
  [1, 4, 7],
  [2, 5, 8],
  [0, 4, 8],
  [2, 4, 6],
];

/** Outcomes, as the API and scoreboard name them. */
export const RESULT = {
  HUMAN: 'human',
  ROBOT: 'robot',
  DRAW: 'draw',
};

export const emptyBoard = () => Array(BOARD_SIZE).fill(EMPTY);

/** The three indices that form a completed line, or null if nobody has won. */
export function winningLine(board) {
  const line = LINES.find(
    ([a, b, c]) =>
      board[a] !== EMPTY && board[a] === board[b] && board[a] === board[c]
  );
  return line || null;
}

/** HUMAN, ROBOT, or null. */
export function winner(board) {
  const line = winningLine(board);
  return line ? board[line[0]] : null;
}

export function availableMoves(board) {
  const moves = [];
  for (let i = 0; i < board.length; i += 1) {
    if (board[i] === EMPTY) moves.push(i);
  }
  return moves;
}

export const isFull = (board) => board.every((cell) => cell !== EMPTY);

export const isGameOver = (board) => winner(board) !== null || isFull(board);

/** A copy of `board` with `mark` placed at `index`. Never mutates the input. */
export function play(board, index, mark) {
  const next = board.slice();
  next[index] = mark;
  return next;
}

/** The RESULT of a finished board, or null while the game is still live. */
export function result(board) {
  const won = winner(board);
  if (won === HUMAN) return RESULT.HUMAN;
  if (won === ROBOT) return RESULT.ROBOT;
  return isFull(board) ? RESULT.DRAW : null;
}
