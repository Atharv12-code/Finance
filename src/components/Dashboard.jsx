// Dashboard.js — Shows 4 summary stat cards: Balance, Income, Expenses, Transactions
import React from 'react';

/** Format a number as currency (INR by default) */
const formatCurrency = (amount) =>
  new Intl.NumberFormat('en-IN', { style: 'currency', currency: 'INR', maximumFractionDigits: 0 }).format(amount);

export default function Dashboard({ balance, totalIncome, totalExpenses, transactionCount }) {
  const stats = [
    {
      key: 'balance',
      icon: '💎',
      label: 'Net Balance',
      value: formatCurrency(balance),
      sub: balance >= 0 ? 'You\'re in the green!' : 'Spending exceeds income',
    },
    {
      key: 'income',
      icon: '📈',
      label: 'Total Income',
      value: formatCurrency(totalIncome),
      sub: `${transactionCount} transaction${transactionCount !== 1 ? 's' : ''} total`,
    },
    {
      key: 'expense',
      icon: '📉',
      label: 'Total Expenses',
      value: formatCurrency(totalExpenses),
      sub: totalIncome > 0
        ? `${Math.round((totalExpenses / totalIncome) * 100)}% of income spent`
        : 'No income recorded yet',
    },
    {
      key: 'budget',
      icon: '🎯',
      label: 'Savings Rate',
      value: totalIncome > 0
        ? `${Math.max(0, Math.round(((totalIncome - totalExpenses) / totalIncome) * 100))}%`
        : '—',
      sub: 'Income saved after expenses',
    },
  ];

  return (
    <div className="dashboard-grid">
      {stats.map((stat) => (
        <div key={stat.key} className={`stat-card ${stat.key}`}>
          {/* Decorative glow blob */}
          <div className="stat-glow" aria-hidden="true" />

          <div className="stat-icon">{stat.icon}</div>
          <div className="stat-label">{stat.label}</div>
          <div className="stat-value">{stat.value}</div>
          <div className="stat-sub">{stat.sub}</div>
        </div>
      ))}
    </div>
  );
}
