import React, { useState } from 'react';

export default function Header({ session, tipQueue, onRefresh, onSignOut, onOpenCart }) {
  const [showProfile, setShowProfile] = useState(false);

  return (
    <header className="header">
      <div className="header-inner">
        <span className="logo-text logo-small">RLYDEV.SOCIAL</span>
        <div className="header-actions">
          <button className="btn-icon" onClick={onRefresh} title="Refresh">🔄</button>
          <button className="btn-icon btn-cart" onClick={onOpenCart} title="Tip Cart">
            🛒
            {tipQueue.length > 0 && (
              <span className="cart-badge">{tipQueue.length}</span>
            )}
          </button>
          <div className="profile-wrapper">
            <button className="btn-icon" onClick={() => setShowProfile(!showProfile)} title="Profile">
              👤
            </button>
            {showProfile && (
              <div className="profile-dropdown">
                <p className="profile-handle">@{session.handle}</p>
                <p className="profile-did">{session.did}</p>
                <p className="profile-pds">{session.pds}</p>
                <button className="btn-danger" onClick={onSignOut}>Sign Out</button>
              </div>
            )}
          </div>
        </div>
      </div>
    </header>
  );
}
