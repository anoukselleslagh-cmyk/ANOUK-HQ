import { useState, useEffect } from 'react';
import { api } from '../api.js';

function fmt(n) {
  return new Intl.NumberFormat('en-EU', { style: 'currency', currency: 'EUR' }).format(n);
}

function timeLabel(dateStr) {
  return new Date(dateStr).toLocaleDateString('en-GB', { day: 'numeric', month: 'short' });
}

export default function Money() {
  const [data, setData] = useState({ transactions: [], balance: 0, totalIncome: 0, totalExpenses: 0 });
  const [form, setForm] = useState({ description: '', amount: '', type: 'income', category: 'general' });

  const load = () => api.getMoney().then(setData).catch(() => {});
  useEffect(() => { load(); }, []);

  const addTx = async (e) => {
    e.preventDefault();
    if (!form.description || !form.amount) return;
    await api.addTransaction(form);
    setForm(f => ({ ...f, description: '', amount: '' }));
    load();
  };

  const deleteTx = async (id) => {
    await api.deleteTransaction(id);
    load();
  };

  return (
    <div className="page-content">
      <h2 className="page-title">Money 💰</h2>

      <div className="stat-cards">
        <div className="stat-card">
          <div className="stat-value" style={{ color: data.balance >= 0 ? 'var(--mint)' : 'var(--pink)', fontSize: '1.5rem' }}>
            {fmt(data.balance)}
          </div>
          <div className="stat-label">Running balance</div>
        </div>
        <div className="stat-card">
          <div className="stat-value" style={{ color: 'var(--mint)', fontSize: '1.5rem' }}>{fmt(data.totalIncome)}</div>
          <div className="stat-label">Total income</div>
        </div>
        <div className="stat-card">
          <div className="stat-value" style={{ color: 'var(--pink)', fontSize: '1.5rem' }}>{fmt(data.totalExpenses)}</div>
          <div className="stat-label">Total expenses</div>
        </div>
      </div>

      {/* Add form */}
      <div className="card mb-16">
        <div className="section-title" style={{ marginBottom: 14 }}>Log a transaction</div>
        <form onSubmit={addTx}>
          <div className="form-row">
            <div className="form-group" style={{ flex: 2 }}>
              <label>Description</label>
              <input className="input" placeholder="e.g. Freelance payment" value={form.description}
                onChange={e => setForm(f => ({ ...f, description: e.target.value }))} />
            </div>
            <div className="form-group" style={{ maxWidth: 130 }}>
              <label>Amount (€)</label>
              <input className="input" type="number" min="0" step="0.01" placeholder="0.00" value={form.amount}
                onChange={e => setForm(f => ({ ...f, amount: e.target.value }))} />
            </div>
            <div className="form-group">
              <label>Type</label>
              <select className="input" value={form.type}
                onChange={e => setForm(f => ({ ...f, type: e.target.value }))}>
                <option value="income">Income</option>
                <option value="expense">Expense</option>
              </select>
            </div>
            <div className="form-group">
              <label>Category</label>
              <select className="input" value={form.category}
                onChange={e => setForm(f => ({ ...f, category: e.target.value }))}>
                <option value="general">General</option>
                <option value="freelance">Freelance</option>
                <option value="salary">Salary</option>
                <option value="food">Food</option>
                <option value="transport">Transport</option>
                <option value="rent">Rent</option>
                <option value="subscriptions">Subscriptions</option>
                <option value="other">Other</option>
              </select>
            </div>
            <button className="btn btn-primary btn-sm" type="submit">+ Add</button>
          </div>
        </form>
      </div>

      {/* Transactions */}
      <div className="card">
        <div className="section-title" style={{ marginBottom: 14 }}>Transactions</div>
        {data.transactions.length === 0
          ? <div className="empty-state">No transactions yet — log your first!</div>
          : (
            <div className="stack">
              {data.transactions.map(tx => (
                <div key={tx.id} style={{ display: 'flex', alignItems: 'center', gap: 12, padding: '10px 0', borderBottom: '1px solid var(--border)' }}>
                  <div style={{ fontSize: '1.2rem' }}>{tx.type === 'income' ? '⬆️' : '⬇️'}</div>
                  <div style={{ flex: 1 }}>
                    <div style={{ fontWeight: 700 }}>{tx.description}</div>
                    <div className="text-muted text-sm">{tx.category} · {timeLabel(tx.logged_at)}</div>
                  </div>
                  <div style={{ fontWeight: 800, color: tx.type === 'income' ? 'var(--mint)' : 'var(--pink)', fontSize: '1rem' }}>
                    {tx.type === 'income' ? '+' : '-'}{fmt(tx.amount)}
                  </div>
                  <button className="btn-icon" onClick={() => deleteTx(tx.id)}>🗑</button>
                </div>
              ))}
            </div>
          )
        }
      </div>
    </div>
  );
}
