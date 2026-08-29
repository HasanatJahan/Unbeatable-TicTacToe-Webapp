import React from 'react';

export default function Header() {
  return (
    <header className="header">
      <h1 className="header__title">
        Unbeatable <span className="header__accent">Tic-Tac-Toe</span>
      </h1>
      <p className="header__subtitle">
        You are <strong>X</strong> and you move first. Good luck with that.
      </p>
    </header>
  );
}
