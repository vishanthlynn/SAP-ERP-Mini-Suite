import React, { useState, useEffect } from 'react';
import { Truck, Plus, X } from 'lucide-react';

const API_BASE = 'http://localhost:8083/api';

export default function ProcurementModule({ inventory, refresh }) {
  const [purchases, setPurchases] = useState([]);
  const [showAddModal, setShowAddModal] = useState(false);
  const [vendorName, setVendorName] = useState('');
  const [itemId, setItemId] = useState('');
  const [quantity, setQuantity] = useState('');
  const [unitPrice, setUnitPrice] = useState('');
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchPurchases();
    if (inventory.length > 0) setItemId(inventory[0].id);
  }, [inventory]);

  const fetchPurchases = async () => {
    try {
      const res = await fetch(`${API_BASE}/procurement`);
      if (res.ok) {
        setPurchases(await res.json());
      }
    } catch (e) {
      console.error(e);
    } finally {
      setLoading(false);
    }
  };

  const handleCreatePurchase = async (e) => {
    e.preventDefault();
    try {
      const res = await fetch(`${API_BASE}/procurement`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          itemId: parseInt(itemId),
          quantity: parseFloat(quantity),
          unitPrice: parseFloat(unitPrice),
          vendorName
        })
      });
      if (res.ok) {
        setShowAddModal(false);
        setVendorName('');
        setQuantity('');
        setUnitPrice('');
        fetchPurchases();
        if (refresh) refresh();
      } else {
        const err = await res.json();
        alert(err.error || 'Procurement posting failed');
      }
    } catch (e) {
      console.error(e);
    }
  };

  return (
    <div>
      <div className="page-header">
        <div className="page-title">
          <h1>Material Management (SAP MM)</h1>
          <p>Register incoming vendor receipts, log supplier costs, and track cash outflows.</p>
        </div>
        {inventory.length > 0 && (
          <button onClick={() => setShowAddModal(true)} className="btn btn-primary">
            <Plus size={18} /> Log Purchase Order
          </button>
        )}
      </div>

      {loading ? (
        <div style={{ color: 'var(--text-secondary)' }}>Loading procurement data...</div>
      ) : (
        <div className="glass-panel" style={{ padding: '1rem' }}>
          {purchases.length === 0 ? (
            <div style={{ padding: '2rem', textAlign: 'center', color: 'var(--text-secondary)' }}>
              No procurement transactions logged yet. Purchase materials to replenish stocks.
            </div>
          ) : (
            <div className="table-container">
              <table>
                <thead>
                  <tr>
                    <th>Purchase Code</th>
                    <th>Supplier / Vendor</th>
                    <th>Material Code</th>
                    <th>Material Name</th>
                    <th>Quantity Bought</th>
                    <th>Unit Cost</th>
                    <th>Acquisition Value</th>
                    <th>Receipt Date</th>
                    <th>Status</th>
                  </tr>
                </thead>
                <tbody>
                  {purchases.map(log => (
                    <tr key={log.id}>
                      <td style={{ fontWeight: '700', color: 'var(--primary)' }}>{log.purchaseNumber}</td>
                      <td style={{ fontWeight: '600' }}>{log.vendorName}</td>
                      <td>{log.inventoryItem.itemCode}</td>
                      <td>{log.inventoryItem.itemName}</td>
                      <td>{log.quantity} units</td>
                      <td>₹{log.unitPrice.toLocaleString()}</td>
                      <td style={{ color: 'var(--danger)', fontWeight: '700' }}>₹{log.totalAmount.toLocaleString()}</td>
                      <td>{new Date(log.purchaseDate).toLocaleDateString()}</td>
                      <td><span className="badge badge-completed" style={{ background: 'rgba(59, 130, 246, 0.1)', color: 'var(--accent)' }}>Receipt Posted</span></td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </div>
      )}

      {/* Add Purchase Modal */}
      {showAddModal && (
        <div className="modal-overlay">
          <div className="modal-content glass-panel">
            <div className="modal-header">
              <h3>Create Procurement Log</h3>
              <button onClick={() => setShowAddModal(false)} className="btn btn-secondary" style={{ padding: '0.25rem', borderRadius: '50%' }}>
                <X size={18} />
              </button>
            </div>
            
            <form onSubmit={handleCreatePurchase}>
              <div className="form-group">
                <label>Supplier / Vendor Name</label>
                <input 
                  type="text" 
                  value={vendorName} 
                  onChange={e => setVendorName(e.target.value)} 
                  required 
                  placeholder="e.g. Cisco Equipment Supplier"
                />
              </div>

              <div className="form-group">
                <label>Select Item to Replenish</label>
                <select value={itemId} onChange={e => setItemId(e.target.value)}>
                  {inventory.map(m => (
                    <option key={m.id} value={m.id}>
                      {m.itemCode} - {m.itemName} (Stock: {m.stockBalance})
                    </option>
                  ))}
                </select>
              </div>

              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '1rem' }}>
                <div className="form-group">
                  <label>Quantity to Purchase</label>
                  <input 
                    type="number" 
                    value={quantity} 
                    onChange={e => setQuantity(e.target.value)} 
                    required 
                    min="1" 
                    placeholder="e.g. 10"
                  />
                </div>
                <div className="form-group">
                  <label>Supplier Unit Price (INR)</label>
                  <input 
                    type="number" 
                    value={unitPrice} 
                    onChange={e => setUnitPrice(e.target.value)} 
                    required 
                    min="1" 
                    placeholder="e.g. 52000"
                  />
                </div>
              </div>

              <div style={{ display: 'flex', gap: '1rem', justifyContent: 'flex-end', marginTop: '1.5rem' }}>
                <button type="button" onClick={() => setShowAddModal(false)} className="btn btn-secondary">
                  Cancel
                </button>
                <button type="submit" className="btn btn-primary">
                  Post Receipt
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
