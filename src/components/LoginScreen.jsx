import React, { useState } from 'react';

export default function LoginScreen({ onLogin, showToast }) {
  const [pds, setPds] = useState('https://pds.quack.space');
  const [handle, setHandle] = useState('');
  const [password, setPassword] = useState('');
  const [loading, setLoading] = useState(false);

  async function handleSubmit(e) {
    e.preventDefault();
    setLoading(true);
    try {
      await onLogin(pds.replace(/\/+$/, ''), handle, password);
    } catch (err) {
      showToast(`Login failed: ${err.message}`);
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="login-screen">
      <div className="login-card">
        <h1 className="logo-text">RLYDEV.SOCIAL</h1>
        <p className="login-subtitle">AT Protocol client for rly.fun</p>
        <form onSubmit={handleSubmit}>
          <label>
            PDS Host
            <input
              type="url"
              value={pds}
              onChange={(e) => setPds(e.target.value)}
              placeholder="https://pds.quack.space"
            />
            <span className="hint">Use https://bsky.social for Bluesky accounts</span>
          </label>
          <label>
            Handle
            <input
              type="text"
              value={handle}
              onChange={(e) => setHandle(e.target.value)}
              placeholder="you.rlydev.social"
              required
            />
          </label>
          <label>
            App Password
            <input
              type="password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              placeholder="xxxx-xxxx-xxxx-xxxx"
              required
            />
          </label>
          <button type="submit" className="btn-primary" disabled={loading}>
            {loading ? 'Signing in…' : 'Sign In'}
          </button>
        </form>
      </div>
    </div>
  );
}
