import React from 'react';

import CounterDashboard from './components/CounterDashboard';
import Footer from './components/Footer';
import GameBoard from './components/GameBoard';
import Header from './components/Header';
import { RESULT } from './game/rules';
import { TURN, useGame } from './hooks/useGame';
import { useStats } from './hooks/useStats';
import './styles/App.css';

const OUTCOME_MESSAGE = {
  [RESULT.HUMAN]: 'You won. That should be impossible — please open an issue.',
  [RESULT.ROBOT]: 'The robot wins.',
  [RESULT.DRAW]: "A draw — and a draw is the ceiling. That's as good as it gets.",
};

function statusFor({ outcome, turn }) {
  if (outcome) return OUTCOME_MESSAGE[outcome];
  return turn === TURN.ROBOT ? 'The robot is thinking…' : 'Your move.';
}

export default function App() {
  const { stats, offline, record } = useStats();
  const game = useGame({ onGameOver: record });

  return (
    <div className="app">
      <Header />

      <CounterDashboard stats={stats} offline={offline} />

      <main className="app__game">
        {/* Keyed on the text so each new status fades in rather than swapping. */}
        <p className="app__status" role="status" key={statusFor(game)}>
          {statusFor(game)}
        </p>

        <GameBoard
          board={game.board}
          winningLine={game.winningLine}
          disabled={game.turn !== TURN.HUMAN}
          onCellSelect={game.playHumanMove}
        />

        <button
          type="button"
          className="app__reset"
          onClick={game.reset}
          disabled={game.turn === TURN.ROBOT}
        >
          {game.outcome ? 'Play again' : 'Restart'}
        </button>
      </main>

      <Footer />
    </div>
  );
}
