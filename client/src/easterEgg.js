import memeUrl from './assets/man-of-culture.webp';
import { MINIMAX_VIDEO_URL } from './config';

/**
 * A greeting for anyone who opens DevTools.
 *
 * There is no reliable way to detect the inspector actually opening. Every
 * known technique (timing a `debugger` statement, watching window size deltas)
 * either misfires or punishes people with slow machines, so this simply logs on
 * load and waits to be found.
 *
 * A CSS background on a styled log line is the only way to get pixels into a
 * console. Chromium honours it; Firefox and Safari drop the image and show the
 * text, which still reads fine on its own.
 */
export function greetTheCurious() {
  // Absolute, because console CSS does not resolve relative URLs the way the
  // page does.
  const meme = new URL(memeUrl, window.location.origin).href;

  // The image is 640x360, and the padding draws it at half that.
  console.log(
    '%c ',
    [
      `background: url("${meme}") no-repeat center / contain`,
      'font-size: 1px',
      'line-height: 0',
      'padding: 90px 160px',
    ].join(';')
  );

  console.log(
    '%cAh, a person of culture.',
    'font: 600 16px ui-monospace, SFMono-Regular, Menlo, monospace; color: #4ecdc4'
  );

  console.log(
    [
      'You came to read the source, which is the correct response to losing repeatedly.',
      '',
      'The robot is not cheating. It runs minimax over every reachable board and',
      'picks the move whose worst case is best, so a draw is the ceiling.',
      '',
      '  the engine        client/src/game/minimax.js',
      '  the proof         client/src/game/minimax.test.js',
      '                    (it plays out every line you could choose, from both',
      '                     starting positions, and asserts you never win)',
      `  why it works      ${MINIMAX_VIDEO_URL}`,
    ].join('\n'),
    'color: #9a9ab8; line-height: 1.6'
  );
}
