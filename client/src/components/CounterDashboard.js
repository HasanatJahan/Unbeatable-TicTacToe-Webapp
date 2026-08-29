import React from 'react';

import '../styles/CounterDashboard.css';

const ENTRIES = [
  { key: 'humanWins', label: 'humans-won', modifier: 'human' },
  { key: 'robotWins', label: 'robot-won', modifier: 'robot' },
  { key: 'draws', label: 'draw', modifier: 'draw' },
];

/**
 * The running global tally. `offline` means we couldn't reach the scoreboard
 * API, so the numbers shown are this browser's session only.
 */
export default function CounterDashboard({ stats, offline }) {
  return (
    <section className="counters" aria-label="Global scoreboard">
      <ul className="counters__list">
        {ENTRIES.map(({ key, label, modifier }) => (
          <li key={key} className={`counter counter--${modifier}`}>
            <span className="counter__label">{label}</span>
            <span className="counter__value">{stats[key]}</span>
          </li>
        ))}
      </ul>

      {offline && (
        <p className="counters__notice" role="status">
          Scoreboard offline — showing this session only.
        </p>
      )}
    </section>
  );
}
