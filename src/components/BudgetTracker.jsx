// BudgetTracker.js — Monthly budget input, progress bar, and overage warning
import React, { useState } from 'react';

const formatCurrency = (amount) =>
  new Intl.NumberFormat('en-IN', { style: 'currency', currency: 'INR', maximumFractionDigits: 0 }).format(amount);

export default function BudgetTracker({ monthlyBudget, setMonthlyBudget, currentMonthExpenses }) {
  // Local draft value while user is typing
  const [draftBudget, setDraftBudget] = useState(monthlyBudget > 0 ? monthlyBudget : '');
  const [editing, setEditing] = useState(monthlyBudget === 0);

  const isBudgetSet = monthlyBudget > 0;

  // Calculate what percentage of budget has been spent
  const pct = isBudgetSet ? Math.min((currentMonthExpenses / monthlyBudget) * 100, 100) : 0;
  const isOver = currentMonthExpenses > monthlyBudget && isBudgetSet;
  const isWarn = pct >= 80 && !isOver;

  const barClass = isOver ? 'progress-over' : isWarn ? 'progress-warn' : 'progress-safe';

  const handleSave = (e) => {
    e.preventDefault();
    const val = parseFloat(draftBudget);
    if (!isNaN(val) && val > 0) {
      setMonthlyBudget(val);
      setEditing(false);
    }
  };

  return (
    <div className="card budget-tracker">
      <div className="budget-header">
        <div>
          <p className="section-title"><span className="emoji">🎯</span> Monthly Budget</p>
          {isBudgetSet && !editing && (
            <p className="text-muted">Budget set to {formatCurrency(monthlyBudget)}</p>
          )}
        </div>

        {/* Edit / Set budget form */}
        {editing ? (
          <form className="budget-set-form" onSubmit={handleSave} aria-label="Set monthly budget">
            <input
              id="budget-input"
              type="number"
              className="budget-input-small"
              placeholder="Enter budget..."
              value={draftBudget}
              onChange={(e) => setDraftBudget(e.target.value)}
              min="1"
              step="100"
              autoFocus
            />
            <button type="submit" className="btn btn-primary btn-sm">Save</button>
            {isBudgetSet && (
              <button type="button" className="btn btn-ghost btn-sm" onClick={() => setEditing(false)}>
                Cancel
              </button>
            )}
          </form>
        ) : (
          <button className="btn btn-ghost btn-sm" onClick={() => setEditing(true)}>
            ✏️ Edit Budget
          </button>
        )}
      </div>

      {/* Progress bar — only shown when budget is set */}
      {isBudgetSet && (
        <>
          <div className="progress-bar-wrapper" role="progressbar" aria-valuenow={pct} aria-valuemin={0} aria-valuemax={100}>
            <div className={`progress-bar-fill ${barClass}`} style={{ width: `${pct}%` }} />
          </div>

          {/* Budget stats row */}
          <div className="budget-stats">
            <span>Spent: <strong>{formatCurrency(currentMonthExpenses)}</strong></span>
            <span>Budget: <strong>{formatCurrency(monthlyBudget)}</strong></span>
            <span>Remaining: <strong style={{ color: isOver ? 'var(--accent-red)' : 'var(--accent-green)' }}>
              {isOver
                ? `−${formatCurrency(currentMonthExpenses - monthlyBudget)} over`
                : formatCurrency(monthlyBudget - currentMonthExpenses)}
            </strong></span>
            <span>{pct.toFixed(1)}% used this month</span>
          </div>

          {/* Warning banner when over budget */}
          {isOver && (
            <div className="budget-warning" role="alert">
              🚨 <strong>Budget Exceeded!</strong> You've overspent by {formatCurrency(currentMonthExpenses - monthlyBudget)} this month.
            </div>
          )}

          {/* Soft warning at 80% */}
          {isWarn && (
            <div className="budget-warning" role="alert" style={{
              background: 'rgba(245,158,11,0.1)',
              borderColor: 'rgba(245,158,11,0.3)',
              color: '#fcd34d',
              animation: 'none',
            }}>
              ⚠️ <strong>Heads up!</strong> You've used {pct.toFixed(0)}% of your monthly budget.
            </div>
          )}
        </>
      )}

      {/* Prompt user to set budget if not set */}
      {!isBudgetSet && !editing && (
        <p className="text-muted mt-8">No budget set yet. Set a monthly budget to track your spending.</p>
      )}
    </div>
  );
}
