import React, { useState } from 'react';
import { Package, Plus, X } from 'lucide-react';

const API_BASE = 'http://localhost:8083/api';

export default function InventoryLedger({ inventory, refresh }) {
  const [showAddModal, setShowAddModal] = useState(false);
  const [itemName, setItemName] = useState('');
  const [unitPrice, setUnitPrice] = useState('');
  const [stockBalance, setStockBalance] = useState('');

  const handleCreateItem = async (e) => {
    e.preventDefault();
    try {
      const res = await fetch(`${API_BASE}/inventory`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          itemName,
          unitPrice: parseFloat(unitPrice),
          stockBalance: parseFloat(stockBalance)
        })
      });
      if (res.ok) {
        setShowAddModal(false);
        setItemName('');
        setUnitPrice('');
        setStockBalance('');
        if (refresh) refresh();
      }
    } catch (e) {
      console.error(e);
    }
  };

  return (
    <div>
      <div className="page-header">
        <div className="page-title">
          <h1>Inventory Management (SAP IM)</h1>
          <p>Verify warehouse stock counts, monitor standard price listings, and audit asset valuations.</p>
        </div>
        <button onClick={() => setShowAddModal(true)} className="btn btn-primary">
          <Plus size={18} /> Register New SKU
        </button>
      </div>

      <div className="glass-panel" style={{ padding: '1rem' }}>
        <div className="table-container">
          <table>
            <thead>
              <tr>
                <th>Item Code</th>
                <th>Material Description</th>
                <th>On-Hand Stock</th>
                <th>Selling price (INR)</th>
                <th>Stock Valuation</th>
                <th>Warehouse Status</th>
              </tr>
            </thead>
            <tbody>
              {inventory.map(m => {
                const totalVal = m.stockBalance * m.unitPrice;
                const isLow = m.stockBalance < 10;
                return (
                  <tr key={m.id}>
                    <td style={{ fontWeight: '700', color: 'var(--primary)' }}>{m.itemCode}</td>
                    <td style={{ fontWeight: '600' }}>{m.itemName}</td>
                    <td>{m.stockBalance} units</td>
                    <td>₹{m.unitPrice.toLocaleString()}</td>
                    <td style={{ color: 'var(--success)', fontWeight: '700' }}>₹{totalVal.toLocaleString()}</td>
                    <td>
                      {isLow ? (
                        <span className="badge badge-danger">Low Stock Warning</span>
                      ) : (
                        <span className="badge badge-success">Available</span>
                      )}
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </div>

      {/* Add SKU Modal */}
      {showAddModal && (
        <div className="modal-overlay">
          <div className="modal-content glass-panel">
            <div className="modal-header">
              <h3>Register New Inventory SKU</h3>
              <button onClick={() => setShowAddModal(false)} className="btn btn-secondary" style={{ padding: '0.25rem', borderRadius: '50%' }}>
                <X size={18} />
              </button>
            </div>
            
            <form onSubmit={handleCreateItem}>
              <div className="form-group">
                <label>Item Name</label>
                <input 
                  type="text" 
                  value={itemName} 
                  onChange={e => setItemName(e.target.value)} 
                  required 
                  placeholder="e.g. Cisco Gigabit Switch"
                />
              </div>

              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '1rem' }}>
                <div className="form-group">
                  <label>Opening Stock Balance</label>
                  <input 
                    type="number" 
                    value={stockBalance} 
                    onChange={e => setStockBalance(e.target.value)} 
                    required 
                    min="0"
                    placeholder="e.g. 50"
                  />
                </div>
                <div className="form-group">
                  <label>Standard Unit Price (INR)</label>
                  <input 
                    type="number" 
                    value={unitPrice} 
                    onChange={e => setUnitPrice(e.target.value)} 
                    required 
                    min="1"
                    placeholder="e.g. 45000"
                  />
                </div>
              </div>

              <div style={{ display: 'flex', gap: '1rem', justifyContent: 'flex-end', marginTop: '1.5rem' }}>
                <button type="button" onClick={() => setShowAddModal(false)} className="btn btn-secondary">
                  Cancel
                </button>
                <button type="submit" className="btn btn-primary">
                  Save SKU
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
