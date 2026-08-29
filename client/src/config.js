/**
 * Everything you might want to tweak without reading any other file.
 */

/** Why the robot is unbeatable. Swap this for any explainer you prefer. */
export const MINIMAX_VIDEO_URL = 'https://www.youtube.com/watch?v=l-hh51ncgDI';

export const CONSOLATION_MESSAGE =
  'Despair not! The robots have not won — math did.';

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
