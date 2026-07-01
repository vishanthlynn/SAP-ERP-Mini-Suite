import React, { useState, useEffect } from 'react';
import { 
  LayoutDashboard, ShoppingCart, Truck, Package, 
  BookOpen, Landmark 
} from 'lucide-react';

import Dashboard from './components/Dashboard';
import SalesModule from './components/SalesModule';
import ProcurementModule from './components/ProcurementModule';
import InventoryLedger from './components/InventoryLedger';
import FinanceLedger from './components/FinanceLedger';

const API_BASE = 'http://localhost:8083/api';

export default function App() {
  const [activeView, setActiveView] = useState('dashboard');
  const [inventory, setInventory] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchInventory();
  }, []);

  const fetchInventory = async () => {
    try {
      const res = await fetch(`${API_BASE}/inventory`);
      if (res.ok) {
        setInventory(await res.json());
      }
    } catch (e) {
      console.error(e);
    } finally {
      setLoading(false);
    }
  };

  const renderView = () => {
    switch (activeView) {
      case 'dashboard':
        return <Dashboard refresh={fetchInventory} />;
      case 'sales':
        return <SalesModule inventory={inventory} refresh={fetchInventory} />;
      case 'procurement':
        return <ProcurementModule inventory={inventory} refresh={fetchInventory} />;
      case 'inventory':
        return <InventoryLedger inventory={inventory} refresh={fetchInventory} />;
      case 'finance':
        return <FinanceLedger />;
      default:
        return <Dashboard refresh={fetchInventory} />;
    }
  };

  return (
    <div className="app-container">
      {/* Sidebar */}
      <aside className="sidebar">
        <div className="sidebar-logo">
          <div className="avatar" style={{ width: '32px', height: '32px', fontSize: '0.9rem', background: 'linear-gradient(135deg, var(--primary), var(--accent))', color: 'white' }}>S</div>
          <span>Mini<b>SAP</b></span>
        </div>

        <nav className="menu-list">
          <li 
            className={`menu-item ${activeView === 'dashboard' ? 'active' : ''}`}
            onClick={() => setActiveView('dashboard')}
          >
            <LayoutDashboard size={20} /> SAP Dashboard
          </li>
          <li 
            className={`menu-item ${activeView === 'sales' ? 'active' : ''}`}
            onClick={() => setActiveView('sales')}
          >
            <ShoppingCart size={20} /> SD: Sales & Billing
          </li>
          <li 
            className={`menu-item ${activeView === 'procurement' ? 'active' : ''}`}
            onClick={() => setActiveView('procurement')}
          >
            <Truck size={20} /> MM: Procurement
          </li>
          <li 
            className={`menu-item ${activeView === 'inventory' ? 'active' : ''}`}
            onClick={() => setActiveView('inventory')}
          >
            <Package size={20} /> IM: Inventory
          </li>
          <li 
            className={`menu-item ${activeView === 'finance' ? 'active' : ''}`}
            onClick={() => setActiveView('finance')}
          >
            <BookOpen size={20} /> FI: Finance GL
          </li>
        </nav>

        <div className="user-profile" style={{ marginTop: 'auto' }}>
          <div className="avatar" style={{ background: 'linear-gradient(135deg, var(--primary), var(--accent))', color: 'white' }}>FI</div>
          <div className="user-info">
            <span className="username">SAP Consultant</span>
            <span className="role-badge">SuperUser</span>
          </div>
        </div>
      </aside>

      {/* Main Content */}
      <main className="main-content">
        {loading ? (
          <div style={{ color: 'var(--text-secondary)' }}>Initializing SAP Modules...</div>
        ) : (
          renderView()
        )}
      </main>
    </div>
  );
}
