import { useCallback, useEffect, useRef, useState } from 'react';

import { ROBOT_THINKING_MS } from '../config';
import { bestMove } from '../game/minimax';
import { EMPTY, HUMAN, ROBOT, emptyBoard, play, result, winningLine } from '../game/rules';

/** Whose turn it is, or that the game has finished. */
export const TURN = {
  HUMAN: 'human',
  ROBOT: 'robot',
  OVER: 'over',
};

/**
 * Drives one game of tic-tac-toe. The human is X and always moves first.
 *
 * `onGameOver(result)` fires exactly once per finished game. It is called from
 * the move that ends the game rather than from an effect, which keeps it immune
 * to React's double-invoked effects in StrictMode.
 */
export function useGame({ onGameOver }) {
  const [board, setBoard] = useState(emptyBoard);
  const [turn, setTurn] = useState(TURN.HUMAN);

  // Held in a ref so an unstable callback from the caller can't restart the
  // robot's think timer mid-turn.
  const onGameOverRef = useRef(onGameOver);
  useEffect(() => {
    onGameOverRef.current = onGameOver;
  }, [onGameOver]);

  const applyMove = useCallback((current, index, mark) => {
    const next = play(current, index, mark);
    const outcome = result(next);

    setBoard(next);

    if (outcome) {
      setTurn(TURN.OVER);
      onGameOverRef.current?.(outcome);
    } else {
      setTurn(mark === HUMAN ? TURN.ROBOT : TURN.HUMAN);
    }
  }, []);

  const playHumanMove = useCallback(
    (index) => {
      if (turn !== TURN.HUMAN || board[index] !== EMPTY) return;
      applyMove(board, index, HUMAN);
    },
    [applyMove, board, turn]
  );

  // The robot's reply, delayed a beat so it reads as deliberation.
  useEffect(() => {
    if (turn !== TURN.ROBOT) return undefined;

    const timer = setTimeout(() => {
      const move = bestMove(board);
      if (move !== null) applyMove(board, move, ROBOT);
    }, ROBOT_THINKING_MS);

    return () => clearTimeout(timer);
  }, [applyMove, board, turn]);

  const reset = useCallback(() => {
    setBoard(emptyBoard());
    setTurn(TURN.HUMAN);
  }, []);

  return {
    board,
    turn,
    outcome: result(board),
    winningLine: winningLine(board),
    isThinking: turn === TURN.ROBOT,
    playHumanMove,
    reset,
  };
}
