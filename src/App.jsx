// ============================================================
// App.js — Root component. Manages global state and routing.
// All transaction data and budget are stored in localStorage.
// ============================================================
import React, { useState, useEffect } from 'react';
import Header from './components/Header';
import Dashboard from './components/Dashboard';
import TransactionForm from './components/TransactionForm';
import TransactionList from './components/TransactionList';
import Filters from './components/Filters';
import Charts from './components/Charts';
import BudgetTracker from './components/BudgetTracker';

// ── Constants ──────────────────────────────────────────────
const LOCAL_STORAGE_TRANSACTIONS_KEY = 'financeiq_transactions';
const LOCAL_STORAGE_BUDGET_KEY = 'financeiq_budget';

/** Load transactions from localStorage (or return empty array) */
const loadTransactions = () => {
  try {
    const raw = localStorage.getItem(LOCAL_STORAGE_TRANSACTIONS_KEY);
    return raw ? JSON.parse(raw) : [];
  } catch {
    return [];
  }
};

/** Load monthly budget from localStorage */
const loadBudget = () => {
  try {
    const raw = localStorage.getItem(LOCAL_STORAGE_BUDGET_KEY);
    return raw ? parseFloat(raw) : 0;
  } catch {
    return 0;
  }
};

// ── App Component ─────────────────────────────────────────
export default function App() {
  const [transactions, setTransactions] = useState(loadTransactions);
  const [monthlyBudget, setMonthlyBudget] = useState(loadBudget);

  // Filter state (managed here so Dashboard and List share it)
  const [searchQuery, setSearchQuery]   = useState('');
  const [filterCategory, setFilterCategory] = useState('All');
  const [filterType, setFilterType]     = useState('All');
  const [filterDateFrom, setFilterDateFrom] = useState('');
  const [filterDateTo, setFilterDateTo]     = useState('');

  // Active navigation tab
  const [activeTab, setActiveTab] = useState('dashboard');

  // ── Persist transactions to localStorage whenever they change
  useEffect(() => {
    localStorage.setItem(LOCAL_STORAGE_TRANSACTIONS_KEY, JSON.stringify(transactions));
  }, [transactions]);

  // ── Persist budget to localStorage
  useEffect(() => {
    localStorage.setItem(LOCAL_STORAGE_BUDGET_KEY, monthlyBudget.toString());
  }, [monthlyBudget]);

  // ── Add a new transaction
  const addTransaction = (transaction) => {
    const newTx = {
      ...transaction,
      id: `tx_${Date.now()}_${Math.random().toString(36).slice(2, 7)}`,
      createdAt: new Date().toISOString(),
    };
    setTransactions((prev) => [newTx, ...prev]);
  };

  // ── Delete a transaction by id
  const deleteTransaction = (id) => {
    setTransactions((prev) => prev.filter((tx) => tx.id !== id));
  };

  // ── Derived aggregates (memoised inline)
  const totalIncome = transactions
    .filter((tx) => tx.type === 'income')
    .reduce((sum, tx) => sum + tx.amount, 0);

  const totalExpenses = transactions
    .filter((tx) => tx.type === 'expense')
    .reduce((sum, tx) => sum + tx.amount, 0);

  const balance = totalIncome - totalExpenses;

  // ── Current month's expenses for budget comparison
  const now = new Date();
  const currentMonthExpenses = transactions
    .filter((tx) => {
      if (tx.type !== 'expense') return false;
      const d = new Date(tx.date);
      return d.getFullYear() === now.getFullYear() && d.getMonth() === now.getMonth();
    })
    .reduce((sum, tx) => sum + tx.amount, 0);

  // ── Apply filters to the transaction list
  const filteredTransactions = transactions.filter((tx) => {
    const matchesSearch = tx.description.toLowerCase().includes(searchQuery.toLowerCase());
    const matchesCategory = filterCategory === 'All' || tx.category === filterCategory;
    const matchesType = filterType === 'All' || tx.type === filterType;
    const matchesDateFrom = !filterDateFrom || tx.date >= filterDateFrom;
    const matchesDateTo   = !filterDateTo   || tx.date <= filterDateTo;
    return matchesSearch && matchesCategory && matchesType && matchesDateFrom && matchesDateTo;
  });

  // ── Clear all filters
  const clearFilters = () => {
    setSearchQuery('');
    setFilterCategory('All');
    setFilterType('All');
    setFilterDateFrom('');
    setFilterDateTo('');
  };

  // ── Shared props object for convenience
  const filterProps = {
    searchQuery, setSearchQuery,
    filterCategory, setFilterCategory,
    filterType, setFilterType,
    filterDateFrom, setFilterDateFrom,
    filterDateTo, setFilterDateTo,
    clearFilters,
  };

  return (
    <div>
      {/* Sticky header with logo + nav tabs */}
      <Header activeTab={activeTab} setActiveTab={setActiveTab} />

      <div className="app-wrapper">
        {/* ── DASHBOARD TAB ── */}
        {activeTab === 'dashboard' && (
          <div className="page">
            <h2 className="page-heading">Dashboard</h2>
            <p className="page-subheading">Your financial overview at a glance</p>

            {/* Summary cards */}
            <Dashboard
              balance={balance}
              totalIncome={totalIncome}
              totalExpenses={totalExpenses}
              transactionCount={transactions.length}
            />

            {/* Budget tracker with progress bar */}
            <BudgetTracker
              monthlyBudget={monthlyBudget}
              setMonthlyBudget={setMonthlyBudget}
              currentMonthExpenses={currentMonthExpenses}
            />

            {/* Charts */}
            <Charts transactions={transactions} />
          </div>
        )}

        {/* ── TRANSACTIONS TAB ── */}
        {activeTab === 'transactions' && (
          <div className="page">
            <h2 className="page-heading">Transactions</h2>
            <p className="page-subheading">Add, search, and manage your transactions</p>

            <div className="content-layout">
              {/* Left: add form */}
              <div>
                <TransactionForm addTransaction={addTransaction} />
              </div>

              {/* Right: filters + list */}
              <div>
                <Filters {...filterProps} />
                <TransactionList
                  transactions={filteredTransactions}
                  deleteTransaction={deleteTransaction}
                />
              </div>
            </div>
          </div>
        )}

        {/* ── ANALYTICS TAB ── */}
        {activeTab === 'analytics' && (
          <div className="page">
            <h2 className="page-heading">Analytics</h2>
            <p className="page-subheading">Visual breakdown of your spending patterns</p>
            <Charts transactions={transactions} expanded />
          </div>
        )}
      </div>
    </div>
  );
}
