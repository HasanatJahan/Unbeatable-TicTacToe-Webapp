import React from 'react';

import { AUTHOR, CONSOLATION_MESSAGE, MINIMAX_VIDEO_URL } from '../config';

function ExternalLink({ href, children }) {
  return (
    <a
      className="footer__link"
      href={href}
      target="_blank"
      rel="noopener noreferrer"
    >
      {children}
    </a>
  );
}

export default function Footer() {
  // Read at render rather than baked in at build time, so a long-lived tab and
  // a stale deploy both still show the right year.
  const year = new Date().getFullYear();

  return (
    <footer className="footer">
      <p className="footer__message">{CONSOLATION_MESSAGE}</p>

      {/* Its own element rather than a <br>, so the spacing is the stylesheet's
          decision and the link reads as a standalone call to action. */}
      <p className="footer__cta">
        <ExternalLink href={MINIMAX_VIDEO_URL}>Learn how here</ExternalLink>
      </p>

      <p className="footer__byline">
        <span>
          &copy; {year} {AUTHOR.name}
        </span>

        {AUTHOR.links.map(({ label, url }) => (
          <React.Fragment key={url}>
            <span className="footer__separator" aria-hidden="true">
              &middot;
            </span>
            <ExternalLink href={url}>{label}</ExternalLink>
          </React.Fragment>
        ))}
      </p>
    </footer>
  );
}
