import React, { useState, useEffect } from 'react';
import { BookOpen, Search } from 'lucide-react';

const API_BASE = 'http://localhost:8083/api';

export default function FinanceLedger() {
  const [transactions, setTransactions] = useState([]);
  const [filterAccount, setFilterAccount] = useState('');
  const [search, setSearch] = useState('');
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchTransactions();
  }, []);

  const fetchTransactions = async () => {
    try {
      const res = await fetch(`${API_BASE}/finance/transactions`);
      if (res.ok) {
        setTransactions(await res.json());
      }
    } catch (e) {
      console.error(e);
    } finally {
      setLoading(false);
    }
  };

  const filteredTransactions = transactions.filter(tx => {
    const matchesAccount = filterAccount === '' || tx.accountName === filterAccount;
    const matchesSearch = search === '' || 
      tx.journalCode.toLowerCase().includes(search.toLowerCase()) || 
      tx.description.toLowerCase().includes(search.toLowerCase());
    return matchesAccount && matchesSearch;
  });

  return (
    <div>
      <div className="page-header">
        <div className="page-title">
          <h1>General Ledger (SAP FI-GL)</h1>
          <p>Audit double-entry bookkeeping journal entries posted automatically by Sales and Procurement workflows.</p>
        </div>
      </div>

      {/* Filter Toolbar */}
      <div className="glass-panel" style={{ padding: '1rem', display: 'flex', gap: '1rem', alignItems: 'center', marginBottom: '1.5rem' }}>
        <div style={{ display: 'flex', alignItems: 'center', background: 'var(--bg-secondary)', border: '1px solid var(--card-border)', borderRadius: '10px', padding: '0.25rem 0.75rem', flex: 1 }}>
          <Search size={18} style={{ color: 'var(--text-secondary)' }} />
          <input 
            type="text" 
            value={search} 
            onChange={e => setSearch(e.target.value)} 
            placeholder="Search by journal code or reference description..."
            style={{ border: 'none', background: 'transparent', boxShadow: 'none' }}
          />
        </div>
        
        <div style={{ width: '220px' }}>
          <select value={filterAccount} onChange={e => setFilterAccount(e.target.value)} style={{ padding: '0.6rem 1rem' }}>
            <option value="">All Accounts</option>
            <option value="CASH">GL-1000: CASH</option>
            <option value="INVENTORY">GL-3000: INVENTORY</option>
            <option value="REVENUE">GL-4000: REVENUE</option>
            <option value="COGS">GL-5000: COGS</option>
          </select>
        </div>
      </div>

      {/* Transactions Table */}
      {loading ? (
        <div style={{ color: 'var(--text-secondary)' }}>Loading ledger records...</div>
      ) : (
        <div className="glass-panel" style={{ padding: '1rem' }}>
          {filteredTransactions.length === 0 ? (
            <div style={{ padding: '2rem', textAlign: 'center', color: 'var(--text-secondary)' }}>
              No ledger transactions found matching filters.
            </div>
          ) : (
            <div className="table-container">
              <table>
                <thead>
                  <tr>
                    <th>JV Reference</th>
                    <th>Post Date</th>
                    <th>Account Code</th>
                    <th>Account Name</th>
                    <th>Entry Type</th>
                    <th>Amount Value</th>
                    <th>Transaction Description</th>
                  </tr>
                </thead>
                <tbody>
                  {filteredTransactions.map(tx => (
                    <tr key={tx.id}>
                      <td style={{ fontWeight: '700', color: 'var(--accent)' }}>{tx.journalCode}</td>
                      <td>{new Date(tx.transactionDate).toLocaleString()}</td>
                      <td style={{ fontWeight: '600' }}>
                        {tx.accountName === 'CASH' && 'GL-1000'}
                        {tx.accountName === 'REVENUE' && 'GL-4000'}
                        {tx.accountName === 'INVENTORY' && 'GL-3000'}
                        {tx.accountName === 'COGS' && 'GL-5000'}
                      </td>
                      <td>{tx.accountName}</td>
                      <td>
                        {tx.type === 'DEBIT' ? (
                          <span className="badge badge-debit">Debit (Dr)</span>
                        ) : (
                          <span className="badge badge-credit">Credit (Cr)</span>
                        )}
                      </td>
                      <td style={{ fontWeight: '700', color: tx.type === 'DEBIT' ? 'var(--success)' : 'var(--accent)' }}>
                        ₹{tx.amount.toLocaleString()}
                      </td>
                      <td style={{ color: 'var(--text-secondary)', fontSize: '0.9rem' }}>{tx.description}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </div>
      )}
    </div>
  );
}
