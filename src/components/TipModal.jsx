import React, { useState } from 'react';

const PRESETS = [50, 100, 250, 500];

export default function TipModal({ post, onConfirm, onClose }) {
  const [amount, setAmount] = useState(100);
  const [custom, setCustom] = useState('');

  function handleConfirm() {
    const val = custom ? parseInt(custom, 10) : amount;
    if (!val || val <= 0) return;
    onConfirm(post, val);
  }

  return (
    <div className="modal-overlay" onClick={onClose}>
      <div className="tip-modal" onClick={(e) => e.stopPropagation()}>
        <h3>⚡ Tip @{post.author.handle}</h3>
        <div className="tip-presets">
          {PRESETS.map((p) => (
            <button
              key={p}
              className={`btn-preset ${amount === p && !custom ? 'selected' : ''}`}
              onClick={() => { setAmount(p); setCustom(''); }}
            >
              {p} XRD
            </button>
          ))}
        </div>
        <input
          type="number"
          className="tip-custom"
          placeholder="Custom amount (XRD)"
          value={custom}
          onChange={(e) => setCustom(e.target.value)}
        />
        <div className="tip-actions">
          <button className="btn-secondary" onClick={onClose}>Cancel</button>
          <button className="btn-primary" onClick={handleConfirm}>Add to Queue</button>
        </div>
      </div>
    </div>
  );
}
