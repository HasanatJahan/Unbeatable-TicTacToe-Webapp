import React from 'react';

import { EMPTY } from '../game/rules';
import '../styles/GameBoard.css';

/**
 * The 3x3 grid. Purely presentational: it renders the board it is handed and
 * reports which cell was chosen.
 */
export default function GameBoard({ board, winningLine, disabled, onCellSelect }) {
  const isWinning = (index) => winningLine?.includes(index) ?? false;

  return (
    <div className="board" role="grid" aria-label="Tic-tac-toe board">
      {board.map((cell, index) => (
        <button
          key={index}
          type="button"
          role="gridcell"
          className={[
            'board__cell',
            cell ? `board__cell--${cell === 'X' ? 'human' : 'robot'}` : '',
            isWinning(index) ? 'board__cell--winning' : '',
          ]
            .filter(Boolean)
            .join(' ')}
          onClick={() => onCellSelect(index)}
          disabled={disabled || cell !== EMPTY}
          aria-label={`Square ${index + 1}${cell ? `, ${cell}` : ', empty'}`}
        >
          {cell}
        </button>
      ))}
    </div>
  );
}
