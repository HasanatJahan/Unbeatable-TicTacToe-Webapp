import React from 'react';

import { EMPTY } from '../game/rules';
import '../styles/GameBoard.css';

/**
 * The 3x3 grid. Purely presentational: it renders the board it is handed and
 * reports which cell was chosen.
 *
 * Marks are wrapped in their own element so that placing one mounts a fresh
 * node and its entry animation plays exactly once, with no timers and no replay
 * on unrelated re-renders.
 */
export default function GameBoard({ board, winningLine, disabled, onCellSelect }) {
  return (
    <div className="board" role="grid" aria-label="Tic-tac-toe board">
      {board.map((cell, index) => {
        // Position within the winning line, used to stagger the celebration.
        const winOrder = winningLine ? winningLine.indexOf(index) : -1;

        return (
          <button
            key={index}
            type="button"
            role="gridcell"
            className={[
              'board__cell',
              cell ? `board__cell--${cell === 'X' ? 'human' : 'robot'}` : '',
              winOrder >= 0 ? 'board__cell--winning' : '',
            ]
              .filter(Boolean)
              .join(' ')}
            style={winOrder >= 0 ? { '--win-order': winOrder } : undefined}
            onClick={() => onCellSelect(index)}
            disabled={disabled || cell !== EMPTY}
            aria-label={`Square ${index + 1}${cell ? `, ${cell}` : ', empty'}`}
          >
            {cell && <span className="board__mark">{cell}</span>}
          </button>
        );
      })}
    </div>
  );
}
