/**
 * The unbeatable opponent: minimax with alpha-beta pruning.
 *
 * Minimax assumes both players play perfectly. The robot scores every reachable
 * end state, then picks the move whose worst case is best -- so the human's best
 * possible outcome is a draw. That is the whole trick, and it is why the app
 * insists that math won, not the robot.
 *
 * Alpha-beta pruning skips branches that provably cannot change the answer. It
 * finds the same move as plain minimax, just ~20x faster, which keeps the first
 * move (the expensive one) imperceptible.
 */

import {
  HUMAN,
  ROBOT,
  availableMoves,
  isFull,
  play,
  winner,
} from './rules';

/** Big enough to dominate any depth adjustment. */
const WIN_SCORE = 10;

/**
 * Score a finished board from the robot's point of view, biased by how long it
 * took to get there. Without the depth term the robot treats "win now" and "win
 * in three moves" as equal and looks like it is toying with you; with it, the
 * robot closes games out and delays losses as long as possible.
 */
function scoreTerminal(board, depth) {
  const won = winner(board);
  if (won === ROBOT) return WIN_SCORE - depth;
  if (won === HUMAN) return depth - WIN_SCORE;
  return 0;
}

function minimax(board, depth, isRobotTurn, alpha, beta) {
  if (winner(board) || isFull(board)) return scoreTerminal(board, depth);

  const moves = availableMoves(board);

  if (isRobotTurn) {
    let best = -Infinity;
    let a = alpha;
    for (const move of moves) {
      const value = minimax(play(board, move, ROBOT), depth + 1, false, a, beta);
      best = Math.max(best, value);
      a = Math.max(a, best);
      if (a >= beta) break; // The human would never let us reach this branch.
    }
    return best;
  }

  let best = Infinity;
  let b = beta;
  for (const move of moves) {
    const value = minimax(play(board, move, HUMAN), depth + 1, true, alpha, b);
    best = Math.min(best, value);
    b = Math.min(b, best);
    if (alpha >= b) break; // The robot would never let us reach this branch.
  }
  return best;
}

/**
 * Every move that ties for the best achievable score.
 *
 * Each candidate is searched with a full alpha-beta window rather than sharing
 * one across siblings: pruning is allowed to under-report a move that merely
 * ties the current best, which would hide genuine alternatives from us here.
 */
export function bestMoves(board) {
  let best = -Infinity;
  let tied = [];

  for (const move of availableMoves(board)) {
    const value = minimax(play(board, move, ROBOT), 1, false, -Infinity, Infinity);
    if (value > best) {
      best = value;
      tied = [move];
    } else if (value === best) {
      tied.push(move);
    }
  }

  return tied;
}

/**
 * The robot's move. Ties are broken at random so that repeat games differ --
 * every tied move is equally optimal, so this costs nothing in strength.
 */
export function bestMove(board) {
  const moves = bestMoves(board);
  if (moves.length === 0) return null;
  return moves[Math.floor(Math.random() * moves.length)];
}
