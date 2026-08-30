import { bestMove, bestMoves } from './minimax';
import {
  EMPTY,
  HUMAN,
  ROBOT,
  availableMoves,
  emptyBoard,
  isGameOver,
  play,
  winner,
} from './rules';

/** Build a board from a compact string, e.g. 'XX.' + 'OO.' + '...'. */
const board = (cells) =>
  cells.split('').map((c) => (c === 'X' ? HUMAN : c === 'O' ? ROBOT : EMPTY));

/**
 * Play out every line the human could choose and hand each finished board to
 * `check`. The robot's own ties are all equally optimal, so following one is
 * sound; the human's choices are explored exhaustively.
 */
function everyHumanLine(humanOpens, check) {
  let games = 0;

  const explore = (current, humanToMove) => {
    if (isGameOver(current)) {
      games += 1;
      check(current);
      return;
    }

    if (humanToMove) {
      for (const move of availableMoves(current)) {
        explore(play(current, move, HUMAN), false);
      }
    } else {
      explore(play(current, bestMove(current), ROBOT), true);
    }
  };

  explore(emptyBoard(), humanOpens);
  return games;
}

describe('minimax', () => {
  it('takes an immediate win', () => {
    // Robot has two in the top row and the third cell is free.
    expect(bestMove(board('OO.' + 'XX.' + '...'))).toBe(2);
  });

  it('blocks an immediate loss', () => {
    // Robot cannot win this turn, so it must stop X completing the top row.
    expect(bestMove(board('XX.' + 'O..' + '..O'))).toBe(2);
  });

  it('prefers winning now over winning later', () => {
    // Cell 2 wins outright; the depth bias should rule out any slower win.
    expect(bestMoves(board('OO.' + '.X.' + 'X..'))).toEqual([2]);
  });

  it('returns null when the board is full', () => {
    expect(bestMove(board('XOX' + 'XOO' + 'OXX'))).toBeNull();
  });

  it('treats every opening move as a draw on an empty board', () => {
    // Perfect play from either side draws, so nothing distinguishes the nine
    // openings. This is what lets the robot vary its first move.
    expect(bestMoves(emptyBoard())).toHaveLength(9);
  });

  // The headline claim, checked from both starting positions since either
  // player may open.
  it.each([
    ['the human opens', true],
    ['the robot opens', false],
  ])('never loses when %s', (_label, humanOpens) => {
    const games = everyHumanLine(humanOpens, (finished) => {
      expect(winner(finished)).not.toBe(HUMAN);
    });

    expect(games).toBeGreaterThan(0);
  });
});
