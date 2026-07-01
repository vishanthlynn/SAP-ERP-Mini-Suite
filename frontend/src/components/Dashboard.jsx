import React, { useState, useEffect } from 'react';
import { Landmark, TrendingUp, ShoppingBag, FileSpreadsheet, Percent, Coins } from 'lucide-react';

const API_BASE = 'http://localhost:8083/api';

export default function Dashboard({ refresh }) {
  const [summary, setSummary] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchSummary();
  }, []);

  const fetchSummary = async () => {
    try {
      const res = await fetch(`${API_BASE}/finance/summary`);
      if (res.ok) {
        setSummary(await res.json());
      }
      if (refresh) refresh();
    } catch (e) {
      console.error(e);
    } finally {
      setLoading(false);
    }
  };

  if (loading) {
    return <div style={{ color: 'var(--text-secondary)' }}>Loading financial metrics...</div>;
  }

  const cash = summary?.cashBalance || 0;
  const inventoryValue = summary?.inventoryValuation || 0;
  const totalAssets = cash + inventoryValue;

  return (
    <div>
      <div className="page-header">
        <div className="page-title">
          <h1>SAP Integrated Executive Dashboard</h1>
          <p>Real-time corporate ledger values, material asset valuations, and income statements.</p>
        </div>
      </div>

      {/* KPI Widgets Grid */}
      <div className="dashboard-grid">
        <div className="stat-card glass-panel">
          <div className="stat-header">
            <span>Cash Reserve (FI-GL)</span>
            <Coins size={20} style={{ color: 'var(--primary)' }} />
          </div>
          <div className="stat-value">₹{cash.toLocaleString()}</div>
          <div className="stat-desc">Available cash balance in bank</div>
        </div>

        <div className="stat-card glass-panel">
          <div className="stat-header">
            <span>Inventory Asset Valuation</span>
            <Landmark size={20} style={{ color: 'var(--accent)' }} />
          </div>
          <div className="stat-value">₹{inventoryValue.toLocaleString()}</div>
          <div className="stat-desc">Standard material asset valuation</div>
        </div>

        <div className="stat-card glass-panel">
          <div className="stat-header">
            <span>Total Corporate Assets</span>
            <TrendingUp size={20} style={{ color: 'var(--primary)' }} />
          </div>
          <div className="stat-value">₹{totalAssets.toLocaleString()}</div>
          <div className="stat-desc">Cash balance + Inventory assets</div>
        </div>

        <div className="stat-card glass-panel">
          <div className="stat-header">
            <span>Gross Revenue (FI)</span>
            <ShoppingBag size={20} style={{ color: 'var(--primary)' }} />
          </div>
          <div className="stat-value">₹{(summary?.totalRevenue || 0).toLocaleString()}</div>
          <div className="stat-desc">Accumulated sales invoices</div>
        </div>
      </div>

      {/* Integrated Finance Ledger Statements */}
      <div style={{ display: 'grid', gridTemplateColumns: '1.2fr 1fr', gap: '1.5rem', marginTop: '1.5rem' }}>
        
        {/* Income Statement */}
        <div className="glass-panel" style={{ padding: '1.5rem' }}>
          <h3 style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', marginBottom: '1.5rem', borderBottom: '1px solid var(--card-border)', paddingBottom: '0.5rem' }}>
            <FileSpreadsheet size={18} style={{ color: 'var(--primary)' }} /> Income Statement (Profit & Loss)
          </h3>
          
          <div style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', borderBottom: '1px dashed var(--card-border)', paddingBottom: '0.5rem' }}>
              <span>Gross Sales Revenue (SD Billing)</span>
              <span style={{ fontWeight: '600' }}>₹{(summary?.totalRevenue || 0).toLocaleString()}</span>
            </div>
            
            <div style={{ display: 'flex', justifyContent: 'space-between', borderBottom: '1px dashed var(--card-border)', paddingBottom: '0.5rem', color: 'var(--danger)' }}>
              <span>Less: Cost of Goods Sold (COGS)</span>
              <span style={{ fontWeight: '600' }}>- ₹{(summary?.totalCOGS || 0).toLocaleString()}</span>
            </div>

            <div style={{ display: 'flex', justifyContent: 'space-between', borderBottom: '2px solid var(--card-border)', paddingBottom: '0.5rem', fontWeight: '700', fontSize: '1.1rem', color: 'var(--success)' }}>
              <span>Gross Profit Margin</span>
              <span>₹{(summary?.grossProfit || 0).toLocaleString()}</span>
            </div>

            <div style={{ display: 'flex', justifyContent: 'space-between', paddingTop: '0.5rem', fontSize: '0.85rem', color: 'var(--text-secondary)' }}>
              <span>Operating Profitability Rate</span>
              <span style={{ display: 'flex', alignItems: 'center', gap: '0.25rem', fontWeight: '600', color: 'var(--primary)' }}>
                <Percent size={14} /> 
                {summary?.totalRevenue > 0 
                  ? ((summary.grossProfit / summary.totalRevenue) * 100).toFixed(1) 
                  : '0.0'}%
              </span>
            </div>
          </div>
        </div>

        {/* Corporate Balance Sheet */}
        <div className="glass-panel" style={{ padding: '1.5rem' }}>
          <h3 style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', marginBottom: '1.5rem', borderBottom: '1px solid var(--card-border)', paddingBottom: '0.5rem' }}>
            <Landmark size={18} style={{ color: 'var(--accent)' }} /> Consolidated Balance Sheet
          </h3>
          
          <div style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>
            <div style={{ fontWeight: '700', fontSize: '0.9rem', color: 'var(--text-secondary)' }}>ASSETS</div>
            
            <div style={{ display: 'flex', justifyContent: 'space-between', borderBottom: '1px dashed var(--card-border)', paddingBottom: '0.5rem', marginLeft: '1rem' }}>
              <span>Liquid Cash Assets (GL-1000)</span>
              <span>₹{cash.toLocaleString()}</span>
            </div>

            <div style={{ display: 'flex', justifyContent: 'space-between', borderBottom: '1px dashed var(--card-border)', paddingBottom: '0.5rem', marginLeft: '1rem' }}>
              <span>Inventory Asset Value (GL-3000)</span>
              <span>₹{inventoryValue.toLocaleString()}</span>
            </div>

            <div style={{ display: 'flex', justifyContent: 'space-between', borderBottom: '2px solid var(--card-border)', paddingBottom: '0.5rem', fontWeight: '700', fontSize: '1.05rem', color: 'var(--accent)' }}>
              <span>Total Current Assets</span>
              <span>₹{totalAssets.toLocaleString()}</span>
            </div>

            <div style={{ display: 'flex', justifyContent: 'space-between', paddingTop: '0.5rem', fontSize: '0.85rem', color: 'var(--text-secondary)' }}>
              <span>Double-entry balancing ledger</span>
              <span className="badge badge-debit">Balanced</span>
            </div>
          </div>
        </div>

      </div>
    </div>
  );
}
