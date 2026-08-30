import React, { useCallback, useState } from 'react';

import CounterDashboard from './components/CounterDashboard';
import Footer from './components/Footer';
import GameBoard from './components/GameBoard';
import Header from './components/Header';
import StarterToggle from './components/StarterToggle';
import { OUTCOME_MESSAGES } from './config';
import { HUMAN } from './game/rules';
import { TURN, useGame } from './hooks/useGame';
import { useStats } from './hooks/useStats';
import './styles/App.css';

const randomFrom = (list) => list[Math.floor(Math.random() * list.length)];

export default function App() {
  const { stats, offline, record } = useStats();
  const [firstPlayer, setFirstPlayer] = useState(HUMAN);

  // The line shown when a game ends. Chosen once, when the game ends, so it
  // stays put instead of reshuffling on every unrelated re-render.
  const [outcomeMessage, setOutcomeMessage] = useState(null);

  const handleGameOver = useCallback(
    (outcome) => {
      record(outcome);
      setOutcomeMessage(randomFrom(OUTCOME_MESSAGES[outcome]));
    },
    [record]
  );

  const game = useGame({ onGameOver: handleGameOver, firstPlayer });

  // Omitting the starter keeps whoever opened last.
  const startGame = (starter) => {
    setOutcomeMessage(null);
    game.reset(starter);
  };

  const chooseFirstPlayer = (mark) => {
    setFirstPlayer(mark);
    startGame(mark);
  };

  let status;
  if (game.outcome) {
    status = outcomeMessage;
  } else if (game.turn === TURN.ROBOT) {
    status = 'The robot is thinking...';
  } else {
    status = 'Your move.';
  }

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
            onClick={() => startGame()}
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
