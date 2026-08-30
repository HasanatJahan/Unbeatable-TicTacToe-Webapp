import React from 'react';

import { HUMAN, ROBOT } from '../game/rules';

const OPTIONS = [
  { mark: HUMAN, label: 'You first' },
  { mark: ROBOT, label: 'Robot first' },
];

/**
 * Picks who opens the next game. Selecting an option starts that game straight
 * away, so this doubles as a restart.
 */
export default function StarterToggle({ firstPlayer, onChange, disabled }) {
  return (
    <div className="starter" role="group" aria-label="Who moves first">
      {OPTIONS.map(({ mark, label }) => {
        const selected = firstPlayer === mark;

        return (
          <button
            key={mark}
            type="button"
            className={`starter__option${selected ? ' starter__option--selected' : ''}`}
            onClick={() => onChange(mark)}
            disabled={disabled}
            aria-pressed={selected}
          >
            {label}
          </button>
        );
      })}
    </div>
  );
}
