/**
 * Everything you might want to tweak without reading any other file.
 */

import { RESULT } from './game/rules';

/** Why the robot is unbeatable. Swap this for any explainer you prefer. */
export const MINIMAX_VIDEO_URL = 'https://www.youtube.com/watch?v=l-hh51ncgDI';

export const CONSOLATION_MESSAGE =
  'Despair not! The robots have not won, math did.';

/**
 * Who built this, and where to find them. The footer renders the links in the
 * order listed, so adding a profile is a one-line change here.
 */
export const AUTHOR = {
  name: 'Hasanat Jahan',
  links: [
    { label: 'LinkedIn', url: 'https://www.linkedin.com/in/hasanat-jahan/' },
    { label: 'GitHub', url: 'https://github.com/HasanatJahan' },
  ],
};

/**
 * End-of-game lines, picked at random so the same outcome does not read the
 * same way twice. Add as many as you like. Keep them to one or two short
 * sentences: they sit on a single line above the board.
 */
export const OUTCOME_MESSAGES = {
  [RESULT.DRAW]: [
    'A draw. That is the ceiling. Congratulations on peak human performance.',
    'Nobody wins. Which, mathematically, means you did.',
    'Draw. You tied a machine that cannot lose. Go ahead and frame it.',
    'Stalemate. The robot counts this as a loss, if that helps.',
    'A draw! The highest score available to your species.',
    'Tied. You played it perfectly and it still felt bad, did it not?',
    'Draw. Somewhere a game theorist is quietly nodding at you.',
  ],
  [RESULT.ROBOT]: [
    'The robot wins. It was never really in doubt.',
    'You lost to a function. A fairly short one.',
    'Defeat. The robot has already forgotten this game.',
    'Robot wins. In its defence, it is incapable of doing anything else.',
    'It searched every possible future and picked the one where you lose.',
    'Beaten by recursion. Try for a draw next time. A draw is winning.',
    'The robot wins. It would like you to know it feels nothing about this.',
    'Loss. No hard feelings, mostly because the robot has none.',
  ],
  [RESULT.HUMAN]: [
    'You won. That is mathematically impossible. Please open an issue.',
    'Victory?! Something has gone deeply wrong. Screenshot this.',
    'You beat an unbeatable robot, which means you have found a bug. Nice.',
  ],
};

/**
 * Where the scoreboard API lives.
 *
 * Empty means "same origin", which is what you want in development (the CRA dev
 * server proxies /api to the Express server) and in production if both are
 * served together. Set REACT_APP_API_BASE in client/.env to point elsewhere.
 */
export const API_BASE = process.env.REACT_APP_API_BASE || '';

/** A beat of fake "thinking" so the robot's reply doesn't feel instantaneous. */
export const ROBOT_THINKING_MS = 400;
