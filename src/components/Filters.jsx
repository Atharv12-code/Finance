// Filters.js — Search + category/type/date filters for the transaction list
import React from 'react';
import { CATEGORIES } from './TransactionForm';

export default function Filters({
  searchQuery, setSearchQuery,
  filterCategory, setFilterCategory,
  filterType, setFilterType,
  filterDateFrom, setFilterDateFrom,
  filterDateTo, setFilterDateTo,
  clearFilters,
}) {
  const hasActiveFilter =
    searchQuery || filterCategory !== 'All' || filterType !== 'All' || filterDateFrom || filterDateTo;

  return (
    <section className="card filters-card" aria-label="Transaction filters">
      <p className="section-title"><span className="emoji">🔍</span> Filters</p>

      <div className="filters-grid">
        {/* Search by description */}
        <div className="field-group">
          <label htmlFor="search-input">Search</label>
          <input
            id="search-input"
            type="text"
            placeholder="Search description..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            aria-label="Search transactions"
          />
        </div>

        {/* Filter by category */}
        <div className="field-group">
          <label htmlFor="filter-category">Category</label>
          <select
            id="filter-category"
            value={filterCategory}
            onChange={(e) => setFilterCategory(e.target.value)}
          >
            <option value="All">All Categories</option>
            {CATEGORIES.map((cat) => (
              <option key={cat.value} value={cat.value}>
                {cat.emoji} {cat.value}
              </option>
            ))}
          </select>
        </div>

        {/* Filter by type */}
        <div className="field-group">
          <label htmlFor="filter-type">Type</label>
          <select
            id="filter-type"
            value={filterType}
            onChange={(e) => setFilterType(e.target.value)}
          >
            <option value="All">All Types</option>
            <option value="income">📈 Income</option>
            <option value="expense">📉 Expense</option>
          </select>
        </div>

        {/* Filter by date from */}
        <div className="field-group">
          <label htmlFor="filter-date-from">From Date</label>
          <input
            id="filter-date-from"
            type="date"
            value={filterDateFrom}
            onChange={(e) => setFilterDateFrom(e.target.value)}
          />
        </div>

        {/* Filter by date to */}
        <div className="field-group">
          <label htmlFor="filter-date-to">To Date</label>
          <input
            id="filter-date-to"
            type="date"
            value={filterDateTo}
            onChange={(e) => setFilterDateTo(e.target.value)}
          />
        </div>

        {/* Clear filters button — only visible when a filter is active */}
        {hasActiveFilter && (
          <div className="field-group" style={{ justifyContent: 'flex-end' }}>
            <label style={{ opacity: 0 }}>_</label>
            <button
              id="clear-filters-btn"
              className="btn btn-ghost"
              onClick={clearFilters}
              type="button"
              aria-label="Clear all filters"
            >
              ✕ Clear
            </button>
          </div>
        )}
      </div>
    </section>
  );
}
