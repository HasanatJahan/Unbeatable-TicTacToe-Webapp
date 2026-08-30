import React from 'react';

import '../styles/CounterDashboard.css';

const ENTRIES = [
  { field: 'humanWins', label: 'humans-won', modifier: 'human' },
  { field: 'robotWins', label: 'robot-won', modifier: 'robot' },
  { field: 'draws', label: 'draw', modifier: 'draw' },
];

/**
 * The running global tally. `offline` means we couldn't reach the scoreboard
 * API, so the numbers shown are this browser's session only.
 */
export default function CounterDashboard({ stats, offline }) {
  return (
    <section className="counters" aria-label="Global scoreboard">
      <ul className="counters__list">
        {ENTRIES.map(({ field, label, modifier }) => (
          <li key={field} className={`counter counter--${modifier}`}>
            <span className="counter__label">{label}</span>
            {/*
              Keying on the value remounts this node whenever the number
              changes, which replays its entry animation. Cheap, and it needs no
              previous-value bookkeeping.
            */}
            <span className="counter__value" key={stats[field]}>
              {stats[field]}
            </span>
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
