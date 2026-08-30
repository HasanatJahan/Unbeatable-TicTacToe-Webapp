import React, { useState } from 'react';

import CounterDashboard from './components/CounterDashboard';
import Footer from './components/Footer';
import GameBoard from './components/GameBoard';
import Header from './components/Header';
import StarterToggle from './components/StarterToggle';
import { HUMAN, RESULT } from './game/rules';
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
  const [firstPlayer, setFirstPlayer] = useState(HUMAN);
  const game = useGame({ onGameOver: record, firstPlayer });

  const status = statusFor(game);

  // Choosing a starter begins a fresh game immediately. The starter is passed
  // to reset() rather than read back from state, so there is no render to wait
  // on between the two.
  const chooseFirstPlayer = (mark) => {
    setFirstPlayer(mark);
    game.reset(mark);
  };

  return (
    <div className="app">
      <Header />

      <CounterDashboard stats={stats} offline={offline} />

      <main className="app__game">
        {/* Keyed on the text so each new status fades in rather than swapping. */}
        <p className="app__status" role="status" key={status}>
          {status}
        </p>

        <GameBoard
          board={game.board}
          winningLine={game.winningLine}
          disabled={game.turn !== TURN.HUMAN}
          onCellSelect={game.playHumanMove}
        />

        <div className="app__controls">
          <StarterToggle
            firstPlayer={firstPlayer}
            onChange={chooseFirstPlayer}
            disabled={game.isThinking}
          />

          <button
            type="button"
            className="app__reset"
            onClick={() => game.reset()}
            disabled={game.isThinking}
          >
            {game.outcome ? 'Play again' : 'Restart'}
          </button>
        </div>
      </main>

      <Footer />
    </div>
  );
}
