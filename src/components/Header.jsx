// Header.js — Sticky navigation bar with logo + tab switcher
import React from 'react';

const TABS = [
  { id: 'dashboard',    label: '📊 Dashboard'    },
  { id: 'transactions', label: '💳 Transactions'  },
  { id: 'analytics',   label: '📈 Analytics'     },
];

export default function Header({ activeTab, setActiveTab }) {
  // Format today's date nicely
  const today = new Date().toLocaleDateString('en-US', {
    weekday: 'short', month: 'short', day: 'numeric', year: 'numeric',
  });

  return (
    <header className="header">
      <div className="header-inner">
        {/* Logo */}
        <div className="header-logo">
          <div className="logo-icon">💰</div>
          <div>
            <h1>FinanceIQ</h1>
            <span className="tagline">Personal Finance Analytics</span>
          </div>
        </div>

        {/* Navigation tabs */}
        <nav className="nav-tabs" role="navigation" aria-label="Main navigation">
          {TABS.map((tab) => (
            <button
              key={tab.id}
              id={`nav-tab-${tab.id}`}
              className={`nav-tab${activeTab === tab.id ? ' active' : ''}`}
              onClick={() => setActiveTab(tab.id)}
              aria-current={activeTab === tab.id ? 'page' : undefined}
            >
              {tab.label}
            </button>
          ))}
        </nav>

        {/* Today's date badge */}
        <span className="header-date" aria-label="Today's date">{today}</span>
      </div>
    </header>
  );
}
