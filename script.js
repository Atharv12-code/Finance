/**
 * script.js
 * ===========================================================
 * This file is available for any plain JS logic needed outside
 * the React component tree.
 *
 * In this project, all main logic lives in React (src/), but
 * this file can be used for:
 *   - Global utility functions
 *   - Analytics tracking
 *   - Service worker registration
 *
 * Currently used for: localStorage helpers (exposed globally
 * for debugging convenience in the browser console).
 * ===========================================================
 */

// ── Expose a debug helper on window (dev only) ──
if (typeof window !== 'undefined') {
  window.__financeiq__ = {
    /** Clear all FinanceIQ localStorage data */
    clearAll() {
      localStorage.removeItem('financeiq_transactions');
      localStorage.removeItem('financeiq_budget');
      console.log('[FinanceIQ] localStorage cleared. Refresh the page.');
    },
    /** View raw stored data */
    inspect() {
      const transactions = JSON.parse(localStorage.getItem('financeiq_transactions') || '[]');
      const budget = localStorage.getItem('financeiq_budget');
      console.table(transactions);
      console.log('Budget:', budget);
    },
  };
}
