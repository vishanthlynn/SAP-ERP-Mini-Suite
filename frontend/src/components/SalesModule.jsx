import React, { useState, useEffect } from 'react';
import { ShoppingCart, Plus, X, Receipt } from 'lucide-react';

const API_BASE = 'http://localhost:8083/api';

export default function SalesModule({ inventory, refresh }) {
  const [sales, setSales] = useState([]);
  const [showAddModal, setShowAddModal] = useState(false);
  const [customerName, setCustomerName] = useState('');
  const [itemId, setItemId] = useState('');
  const [quantity, setQuantity] = useState('');
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchSales();
    if (inventory.length > 0) setItemId(inventory[0].id);
  }, [inventory]);

  const fetchSales = async () => {
    try {
      const res = await fetch(`${API_BASE}/sales`);
      if (res.ok) {
        setSales(await res.json());
      }
    } catch (e) {
      console.error(e);
    } finally {
      setLoading(false);
    }
  };

  const handleCreateSales = async (e) => {
    e.preventDefault();
    try {
      const res = await fetch(`${API_BASE}/sales`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          itemId: parseInt(itemId),
          quantity: parseFloat(quantity),
          customerName
        })
      });
      if (res.ok) {
        setShowAddModal(false);
        setCustomerName('');
        setQuantity('');
        fetchSales();
        if (refresh) refresh();
      } else {
        const err = await res.json();
        alert(err.error || 'Sales order processing failed');
      }
    } catch (e) {
      console.error(e);
    }
  };

  return (
    <div>
      <div className="page-header">
        <div className="page-title">
          <h1>Sales & Distribution (SAP SD)</h1>
          <p>Process client purchase agreements, generate billing invoices, and track revenue flows.</p>
        </div>
        {inventory.length > 0 && (
          <button onClick={() => setShowAddModal(true)} className="btn btn-primary">
            <Plus size={18} /> Create Sales Order
          </button>
        )}
      </div>

      {loading ? (
        <div style={{ color: 'var(--text-secondary)' }}>Loading sales ledgers...</div>
      ) : (
        <div className="glass-panel" style={{ padding: '1rem' }}>
          {sales.length === 0 ? (
            <div style={{ padding: '2rem', textAlign: 'center', color: 'var(--text-secondary)' }}>
              No sales orders processed. Place an order to record sales revenue!
            </div>
          ) : (
            <div className="table-container">
              <table>
                <thead>
                  <tr>
                    <th>Order Code</th>
                    <th>Customer Name</th>
                    <th>Material Code</th>
                    <th>Material Name</th>
                    <th>Quantity Sold</th>
                    <th>Unit Price</th>
                    <th>Billing Total</th>
                    <th>Sales Date</th>
                    <th>Status</th>
                  </tr>
                </thead>
                <tbody>
                  {sales.map(order => (
                    <tr key={order.id}>
                      <td style={{ fontWeight: '700', color: 'var(--primary)' }}>{order.orderNumber}</td>
                      <td style={{ fontWeight: '600' }}>{order.customerName}</td>
                      <td>{order.inventoryItem.itemCode}</td>
                      <td>{order.inventoryItem.itemName}</td>
                      <td>{order.quantity} units</td>
                      <td>₹{order.unitPrice.toLocaleString()}</td>
                      <td style={{ color: 'var(--primary)', fontWeight: '700' }}>₹{order.totalAmount.toLocaleString()}</td>
                      <td>{new Date(order.orderDate).toLocaleDateString()}</td>
                      <td><span className="badge badge-completed" style={{ background: 'rgba(16, 185, 129, 0.1)', color: 'var(--success)' }}>Billed & Shipped</span></td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </div>
      )}

      {/* Sales Order Modal */}
      {showAddModal && (
        <div className="modal-overlay">
          <div className="modal-content glass-panel">
            <div className="modal-header">
              <h3>Create Sales Order</h3>
              <button onClick={() => setShowAddModal(false)} className="btn btn-secondary" style={{ padding: '0.25rem', borderRadius: '50%' }}>
                <X size={18} />
              </button>
            </div>
            
            <form onSubmit={handleCreateSales}>
              <div className="form-group">
                <label>Customer Name / client</label>
                <input 
                  type="text" 
                  value={customerName} 
                  onChange={e => setCustomerName(e.target.value)} 
                  required 
                  placeholder="e.g. Reliance Retail Corp"
                />
              </div>

              <div className="form-group">
                <label>Select Item from Inventory</label>
                <select value={itemId} onChange={e => setItemId(e.target.value)}>
                  {inventory.map(m => (
                    <option key={m.id} value={m.id}>
                      {m.itemCode} - {m.itemName} (Stock: {m.stockBalance} | price: ₹{m.unitPrice})
                    </option>
                  ))}
                </select>
              </div>

              <div className="form-group">
                <label>Quantity to Purchase</label>
                <input 
                  type="number" 
                  value={quantity} 
                  onChange={e => setQuantity(e.target.value)} 
                  required 
                  min="1" 
                  placeholder="e.g. 5"
                />
              </div>

              <div style={{ display: 'flex', gap: '1rem', justifyContent: 'flex-end', marginTop: '1.5rem' }}>
                <button type="button" onClick={() => setShowAddModal(false)} className="btn btn-secondary">
                  Cancel
                </button>
                <button type="submit" className="btn btn-primary">
                  Post Sales Order
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
