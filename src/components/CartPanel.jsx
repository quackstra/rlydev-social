import React from 'react';

export default function CartPanel({ tipQueue, onRemove, onClose }) {
  const total = tipQueue.reduce((sum, t) => sum + t.amount, 0);

  return (
    <div className="modal-overlay" onClick={onClose}>
      <div className="cart-panel" onClick={(e) => e.stopPropagation()}>
        <div className="cart-header">
          <h3>🛒 Tip Queue</h3>
          <button className="btn-icon" onClick={onClose}>✕</button>
        </div>
        {tipQueue.length === 0 ? (
          <p className="cart-empty">No tips queued yet.</p>
        ) : (
          <>
            <ul className="cart-list">
              {tipQueue.map((tip, i) => (
                <li key={i} className="cart-item">
                  <span>@{tip.handle}</span>
                  <span>{tip.amount} XRD</span>
                  <button className="btn-remove" onClick={() => onRemove(i)}>✕</button>
                </li>
              ))}
            </ul>
            <div className="cart-total">
              <strong>Total: {total} XRD</strong>
            </div>
            <a
              className="btn-primary btn-checkout"
              href="https://quack.space/checkout"
              target="_blank"
              rel="noopener noreferrer"
            >
              Checkout on Quack.Space →
            </a>
          </>
        )}
      </div>
    </div>
  );
}
