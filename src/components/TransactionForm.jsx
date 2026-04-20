// TransactionForm.js — Form to add income/expense transactions
// Features: amount, type toggle, category dropdown, date, description + validation
import React, { useState } from 'react';

export const CATEGORIES = [
  { value: 'Food',          emoji: '🍔' },
  { value: 'Transport',     emoji: '🚌' },
  { value: 'Shopping',      emoji: '🛍️' },
  { value: 'Bills',         emoji: '📋' },
  { value: 'Entertainment', emoji: '🎬' },
  { value: 'Health',        emoji: '💊' },
  { value: 'Education',     emoji: '📚' },
  { value: 'Salary',        emoji: '💼' },
  { value: 'Investment',    emoji: '📈' },
  { value: 'Other',         emoji: '💡' },
];

const INITIAL_FORM = {
  amount:      '',
  type:        'expense',
  category:    'Food',
  date:        new Date().toISOString().split('T')[0], // today in YYYY-MM-DD
  description: '',
};

export default function TransactionForm({ addTransaction }) {
  const [form, setForm]     = useState(INITIAL_FORM);
  const [errors, setErrors] = useState({});
  const [submitted, setSubmitted] = useState(false); // flash success state

  /** Generic change handler for inputs/selects */
  const handleChange = (field) => (e) => {
    setForm((prev) => ({ ...prev, [field]: e.target.value }));
    // Clear the error for this field on change
    if (errors[field]) setErrors((prev) => ({ ...prev, [field]: '' }));
  };

  /** Validate form fields; return error map (empty = valid) */
  const validate = () => {
    const errs = {};
    const amt = parseFloat(form.amount);
    if (!form.amount || isNaN(amt) || amt <= 0) errs.amount = 'Enter a valid positive amount.';
    if (!form.date) errs.date = 'Date is required.';
    if (!form.description.trim()) errs.description = 'Description is required.';
    return errs;
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    const errs = validate();
    if (Object.keys(errs).length > 0) { setErrors(errs); return; }

    addTransaction({
      amount:      parseFloat(parseFloat(form.amount).toFixed(2)),
      type:        form.type,
      category:    form.category,
      date:        form.date,
      description: form.description.trim(),
    });

    // Reset form but keep today's date
    setForm({ ...INITIAL_FORM, date: new Date().toISOString().split('T')[0] });
    setErrors({});

    // Brief success feedback
    setSubmitted(true);
    setTimeout(() => setSubmitted(false), 1800);
  };

  const handleReset = () => { setForm(INITIAL_FORM); setErrors({}); };

  return (
    <section className="card form-card" aria-labelledby="form-heading">
      <p className="section-title" id="form-heading">
        <span className="emoji">➕</span> Add Transaction
      </p>

      <form onSubmit={handleSubmit} noValidate>
        <div className="form-grid">

          {/* Income / Expense Toggle */}
          <div className="field-group">
            <label>Type</label>
            <div className="type-toggle" role="group" aria-label="Transaction type">
              {['expense', 'income'].map((t) => (
                <button
                  key={t}
                  type="button"
                  id={`type-${t}`}
                  className={form.type === t ? `active-${t}` : ''}
                  onClick={() => setForm((prev) => ({ ...prev, type: t }))}
                >
                  {t === 'income' ? '📈 Income' : '📉 Expense'}
                </button>
              ))}
            </div>
          </div>

          {/* Amount */}
          <div className="field-group">
            <label htmlFor="amount-input">Amount (₹)</label>
            <input
              id="amount-input"
              type="number"
              min="0.01"
              step="0.01"
              placeholder="e.g. 1500"
              value={form.amount}
              onChange={handleChange('amount')}
              aria-invalid={!!errors.amount}
              aria-describedby={errors.amount ? 'amount-error' : undefined}
            />
            {errors.amount && <span className="error-msg" id="amount-error">⚠ {errors.amount}</span>}
          </div>

          {/* Category */}
          <div className="field-group">
            <label htmlFor="category-select">Category</label>
            <select id="category-select" value={form.category} onChange={handleChange('category')}>
              {CATEGORIES.filter((c) =>
                form.type === 'income'
                  ? ['Salary', 'Investment', 'Other'].includes(c.value)
                  : !['Salary', 'Investment'].includes(c.value)
              ).map((cat) => (
                <option key={cat.value} value={cat.value}>
                  {cat.emoji} {cat.value}
                </option>
              ))}
            </select>
          </div>

          {/* Date */}
          <div className="field-group">
            <label htmlFor="date-input">Date</label>
            <input
              id="date-input"
              type="date"
              value={form.date}
              onChange={handleChange('date')}
              max={new Date().toISOString().split('T')[0]}
              aria-invalid={!!errors.date}
            />
            {errors.date && <span className="error-msg">⚠ {errors.date}</span>}
          </div>

          {/* Description */}
          <div className="field-group full-width">
            <label htmlFor="desc-input">Description</label>
            <input
              id="desc-input"
              type="text"
              placeholder="e.g. Lunch at restaurant, Metro card recharge..."
              value={form.description}
              onChange={handleChange('description')}
              maxLength={120}
              aria-invalid={!!errors.description}
              aria-describedby={errors.description ? 'desc-error' : undefined}
            />
            {errors.description && <span className="error-msg" id="desc-error">⚠ {errors.description}</span>}
          </div>
        </div>

        {/* Actions */}
        <div className="form-actions">
          <button type="button" className="btn btn-ghost" onClick={handleReset}>Reset</button>
          <button
            type="submit"
            id="submit-transaction-btn"
            className="btn btn-primary"
            style={submitted ? { background: 'linear-gradient(135deg, var(--accent-green), #059669)' } : {}}
          >
            {submitted ? '✅ Added!' : `+ Add ${form.type === 'income' ? 'Income' : 'Expense'}`}
          </button>
        </div>
      </form>
    </section>
  );
}
