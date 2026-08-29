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

  /**
   * The headline claim: the human cannot win. We exhaustively play out *every*
   * line the human could choose (the robot's own ties are equally optimal, so
   * sampling one is sound) and assert no line ever ends in a human win.
   */
  it('never loses, against every possible human strategy', () => {
    let games = 0;

    const explore = (current, humanToMove) => {
      if (isGameOver(current)) {
        games += 1;
        expect(winner(current)).not.toBe(HUMAN);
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

    explore(emptyBoard(), true); // Human moves first.

    expect(games).toBeGreaterThan(0);
  });
});
