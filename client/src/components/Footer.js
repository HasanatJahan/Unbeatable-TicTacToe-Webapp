import React from 'react';

import { CONSOLATION_MESSAGE, MINIMAX_VIDEO_URL } from '../config';

export default function Footer() {
  return (
    <footer className="footer">
      <p className="footer__message">
        {CONSOLATION_MESSAGE}{' '}
        <a
          className="footer__link"
          href={MINIMAX_VIDEO_URL}
          target="_blank"
          rel="noopener noreferrer"
        >
          Learn how here
        </a>
        .
      </p>
    </footer>
  );
}
