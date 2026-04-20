// TransactionList.js — Renders the filtered transaction list with delete + empty state
import React from 'react';
import { CATEGORIES } from './TransactionForm';

const formatCurrency = (amount) =>
  new Intl.NumberFormat('en-IN', { style: 'currency', currency: 'INR', maximumFractionDigits: 0 }).format(amount);

const formatDate = (dateStr) =>
  new Date(dateStr + 'T00:00:00').toLocaleDateString('en-IN', {
    day: 'numeric', month: 'short', year: 'numeric',
  });

/** Find the emoji for a category name */
const getCategoryEmoji = (categoryName) => {
  const found = CATEGORIES.find((c) => c.value === categoryName);
  return found ? found.emoji : '💡';
};

export default function TransactionList({ transactions, deleteTransaction }) {
  return (
    <section className="transaction-list-wrapper" aria-label="Transaction list">
      <div className="transactions-header">
        <p className="section-title"><span className="emoji">📋</span> Transactions</p>
        <span className="transactions-count">
          {transactions.length} result{transactions.length !== 1 ? 's' : ''}
        </span>
      </div>

      {transactions.length === 0 ? (
        /* Empty state placeholder */
        <div className="empty-state" role="status">
          <div className="empty-icon">🪹</div>
          <p>No transactions found.</p>
          <p className="text-muted mt-4">Try adjusting your filters or add a new transaction.</p>
        </div>
      ) : (
        <ul style={{ listStyle: 'none', padding: 0 }}>
          {transactions.map((tx) => (
            <li key={tx.id}>
              <div className="transaction-item">
                {/* Category icon */}
                <div className={`transaction-icon ${tx.type}`} aria-hidden="true">
                  {getCategoryEmoji(tx.category)}
                </div>

                {/* Description + metadata */}
                <div className="transaction-info">
                  <div className="transaction-desc" title={tx.description}>
                    {tx.description}
                  </div>
                  <div className="transaction-meta">
                    <span className="category-badge">
                      {getCategoryEmoji(tx.category)} {tx.category}
                    </span>
                    <span>📅 {formatDate(tx.date)}</span>
                  </div>
                </div>

                {/* Amount */}
                <span className={`transaction-amount ${tx.type}`} aria-label={`${tx.type}: ${formatCurrency(tx.amount)}`}>
                  {tx.type === 'income' ? '+' : '−'}{formatCurrency(tx.amount)}
                </span>

                {/* Delete button */}
                <div className="transaction-actions">
                  <button
                    className="btn btn-danger btn-sm"
                    onClick={() => deleteTransaction(tx.id)}
                    aria-label={`Delete transaction: ${tx.description}`}
                    title="Delete"
                  >
                    🗑
                  </button>
                </div>
              </div>
            </li>
          ))}
        </ul>
      )}
    </section>
  );
}
