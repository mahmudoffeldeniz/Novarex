
import React from 'react';

export default function Header({ user, onLoginClick, onLogout }) {
  return (
    <header className="novarex-header">
      <div className="novarex-brand">
        <div className="novarex-logo">N</div>

        <div className="novarex-brand-text">
          <h2>NOVAREX</h2>
          <span>AUTOMOTIVE MANAGEMENT</span>
        </div>
      </div>

      <div className="novarex-header-right">
        {user ? (
          <>
            <span className="novarex-user">{user.email}</span>
            <button className="novarex-logout" onClick={onLogout}>
              Çıxış
            </button>
          </>
        ) : (
          <button className="novarex-login" onClick={onLoginClick}>
            Daxil ol
          </button>
        )}
      </div>
    </header>
  );
}
