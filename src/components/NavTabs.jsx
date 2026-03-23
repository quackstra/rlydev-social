import React from 'react';

const TABS = [
  { id: 'timeline', label: 'Timeline' },
  { id: 'myposts', label: 'My Posts' },
  { id: 'notifications', label: 'Notifications' },
];

export default function NavTabs({ active, onChange, hasUnread }) {
  return (
    <nav className="nav-tabs">
      {TABS.map((tab) => (
        <button
          key={tab.id}
          className={`nav-tab ${active === tab.id ? 'active' : ''}`}
          onClick={() => onChange(tab.id)}
        >
          {tab.label}
          {tab.id === 'notifications' && hasUnread && <span className="unread-dot" />}
        </button>
      ))}
    </nav>
  );
}
