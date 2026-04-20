// Charts.js — Recharts-powered Pie chart (expenses by category) + Bar chart (monthly expenses)
import React, { useMemo } from 'react';
import {
  PieChart, Pie, Cell, Tooltip, ResponsiveContainer, Legend,
  BarChart, Bar, XAxis, YAxis, CartesianGrid,
  LineChart, Line,
} from 'recharts';

// Chart color palette — vibrant and distinct
const CHART_COLORS = [
  '#6366f1', '#10b981', '#f59e0b', '#ef4444',
  '#06b6d4', '#8b5cf6', '#ec4899', '#14b8a6', '#f97316', '#84cc16',
];

const formatCurrency = (v) =>
  new Intl.NumberFormat('en-IN', { style: 'currency', currency: 'INR', maximumFractionDigits: 0 }).format(v);

// ── Custom tooltip for all charts ──
const CustomTooltip = ({ active, payload, label }) => {
  if (!active || !payload?.length) return null;
  return (
    <div className="custom-tooltip">
      {label && <p className="ct-label">{label}</p>}
      {payload.map((p, i) => (
        <p key={i} className="ct-value" style={{ color: p.color || 'var(--text-primary)' }}>
          {p.name}: {formatCurrency(p.value)}
        </p>
      ))}
    </div>
  );
};

// ── Custom Pie label renderer ──
const PieLabel = ({ cx, cy, midAngle, outerRadius, percent }) => {
  if (percent < 0.05) return null; // hide tiny slices
  const R = outerRadius + 18;
  const rad = (midAngle * Math.PI) / 180;
  const x = cx + R * Math.cos(-rad);
  const y = cy + R * Math.sin(-rad);
  return (
    <text x={x} y={y} textAnchor="middle" dominantBaseline="central"
      fill="var(--text-secondary)" fontSize={11}>
      {`${(percent * 100).toFixed(0)}%`}
    </text>
  );
};

export default function Charts({ transactions, expanded = false }) {
  // ── Aggregate expenses by category for the pie chart
  const expenseByCategory = useMemo(() => {
    const map = {};
    transactions
      .filter((tx) => tx.type === 'expense')
      .forEach((tx) => {
        map[tx.category] = (map[tx.category] || 0) + tx.amount;
      });
    return Object.entries(map)
      .map(([name, value]) => ({ name, value: Math.round(value) }))
      .sort((a, b) => b.value - a.value);
  }, [transactions]);

  const totalExpenses = expenseByCategory.reduce((s, d) => s + d.value, 0);

  // ── Aggregate monthly expenses (last 6 months) for the bar chart
  const monthlyExpenses = useMemo(() => {
    const map = {};
    transactions
      .filter((tx) => tx.type === 'expense')
      .forEach((tx) => {
        const d = new Date(tx.date);
        const key = `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}`;
        map[key] = (map[key] || 0) + tx.amount;
      });

    // Build last 6 months in order
    const months = [];
    for (let i = 5; i >= 0; i--) {
      const d = new Date();
      d.setMonth(d.getMonth() - i);
      const key = `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}`;
      const label = d.toLocaleDateString('en-IN', { month: 'short', year: '2-digit' });
      months.push({ month: label, expenses: Math.round(map[key] || 0) });
    }
    return months;
  }, [transactions]);

  // ── Monthly income vs expense for line chart (expanded mode)
  const monthlyComparison = useMemo(() => {
    if (!expanded) return [];
    const map = {};
    transactions.forEach((tx) => {
      const d = new Date(tx.date);
      const key = `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}`;
      if (!map[key]) map[key] = { income: 0, expense: 0 };
      map[key][tx.type] += tx.amount;
    });

    const months = [];
    for (let i = 5; i >= 0; i--) {
      const d = new Date();
      d.setMonth(d.getMonth() - i);
      const key = `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}`;
      const label = d.toLocaleDateString('en-IN', { month: 'short', year: '2-digit' });
      months.push({
        month: label,
        Income:  Math.round(map[key]?.income  || 0),
        Expense: Math.round(map[key]?.expense || 0),
      });
    }
    return months;
  }, [transactions, expanded]);

  const hasExpenses = expenseByCategory.length > 0;
  const hasMonthly  = monthlyExpenses.some((m) => m.expenses > 0);

  return (
    <>
      <div className="charts-grid">
        {/* ── Pie Chart: Expenses by Category ── */}
        <div className="card chart-card">
          <div className="chart-header">
            <div>
              <p className="chart-title">🥧 Expenses by Category</p>
              <p className="chart-subtitle">Where your money goes</p>
            </div>
          </div>

          {hasExpenses ? (
            <>
              <ResponsiveContainer width="100%" height={220}>
                <PieChart>
                  <Pie
                    data={expenseByCategory}
                    cx="50%" cy="50%"
                    innerRadius={55}
                    outerRadius={90}
                    paddingAngle={3}
                    dataKey="value"
                    labelLine={false}
                    label={PieLabel}
                  >
                    {expenseByCategory.map((_, idx) => (
                      <Cell key={idx} fill={CHART_COLORS[idx % CHART_COLORS.length]} />
                    ))}
                  </Pie>
                  <Tooltip content={<CustomTooltip />} />
                </PieChart>
              </ResponsiveContainer>

              {/* Legend */}
              <div className="category-legend">
                {expenseByCategory.map((cat, idx) => (
                  <div key={cat.name} className="legend-item">
                    <span className="legend-dot" style={{ background: CHART_COLORS[idx % CHART_COLORS.length] }} />
                    <span className="legend-name">{cat.name}</span>
                    <span className="legend-amount">{formatCurrency(cat.value)}</span>
                    <span className="legend-pct">{totalExpenses > 0 ? `${Math.round((cat.value / totalExpenses) * 100)}%` : ''}</span>
                  </div>
                ))}
              </div>
            </>
          ) : (
            <div className="empty-state">
              <div className="empty-icon">📊</div>
              <p>No expense data yet.</p>
            </div>
          )}
        </div>

        {/* ── Bar Chart: Monthly Expenses ── */}
        <div className="card chart-card">
          <div className="chart-header">
            <div>
              <p className="chart-title">📊 Monthly Expenses</p>
              <p className="chart-subtitle">Last 6 months trend</p>
            </div>
          </div>

          {hasMonthly ? (
            <ResponsiveContainer width="100%" height={300}>
              <BarChart data={monthlyExpenses} margin={{ top: 10, right: 10, left: 10, bottom: 0 }}>
                <CartesianGrid strokeDasharray="3 3" stroke="rgba(255,255,255,0.05)" />
                <XAxis dataKey="month" tick={{ fill: 'var(--text-muted)', fontSize: 11 }} axisLine={false} tickLine={false} />
                <YAxis tick={{ fill: 'var(--text-muted)', fontSize: 11 }} axisLine={false} tickLine={false}
                  tickFormatter={(v) => `₹${(v / 1000).toFixed(0)}k`} />
                <Tooltip content={<CustomTooltip />} cursor={{ fill: 'rgba(99,102,241,0.08)' }} />
                <Bar dataKey="expenses" name="Expenses" fill="url(#barGrad)" radius={[6, 6, 0, 0]} />
                <defs>
                  <linearGradient id="barGrad" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="0%" stopColor="#6366f1" stopOpacity={0.9} />
                    <stop offset="100%" stopColor="#4f46e5" stopOpacity={0.6} />
                  </linearGradient>
                </defs>
              </BarChart>
            </ResponsiveContainer>
          ) : (
            <div className="empty-state">
              <div className="empty-icon">📊</div>
              <p>No data for the last 6 months.</p>
            </div>
          )}
        </div>
      </div>

      {/* ── Expanded: Income vs Expense Line Chart ── */}
      {expanded && (
        <div className="card chart-card" style={{ marginBottom: 28 }}>
          <div className="chart-header">
            <div>
              <p className="chart-title">📈 Income vs Expenses — 6 Month Trend</p>
              <p className="chart-subtitle">Compare your earnings and spending over time</p>
            </div>
          </div>

          <ResponsiveContainer width="100%" height={280}>
            <LineChart data={monthlyComparison} margin={{ top: 10, right: 20, left: 10, bottom: 0 }}>
              <CartesianGrid strokeDasharray="3 3" stroke="rgba(255,255,255,0.05)" />
              <XAxis dataKey="month" tick={{ fill: 'var(--text-muted)', fontSize: 11 }} axisLine={false} tickLine={false} />
              <YAxis tick={{ fill: 'var(--text-muted)', fontSize: 11 }} axisLine={false} tickLine={false}
                tickFormatter={(v) => `₹${(v / 1000).toFixed(0)}k`} />
              <Tooltip content={<CustomTooltip />} />
              <Legend wrapperStyle={{ color: 'var(--text-muted)', fontSize: 12 }} />
              <Line type="monotone" dataKey="Income"  stroke="#10b981" strokeWidth={2.5} dot={{ fill: '#10b981', r: 4 }} activeDot={{ r: 6 }} />
              <Line type="monotone" dataKey="Expense" stroke="#ef4444" strokeWidth={2.5} dot={{ fill: '#ef4444', r: 4 }} activeDot={{ r: 6 }} />
            </LineChart>
          </ResponsiveContainer>
        </div>
      )}
    </>
  );
}
