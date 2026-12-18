import React, { useState, useEffect, useCallback } from 'react';
import { adminAPI } from '../utils/api';
import { getUser } from '../utils/auth';
import OverviewModule from '../components/admin/OverviewModule';
import BrandingModule from '../components/admin/BrandingModule';
import FeaturesModule from '../components/admin/FeaturesModule';
import CropsModule from '../components/admin/CropsModule';
import PricesModule from '../components/admin/PricesModule';
import OrdersModule from '../components/admin/OrdersModule';
import UsersModule from '../components/admin/UsersModule';
import DiseasesModule from '../components/admin/DiseasesModule';

const NAV_MODULES = [
  { id: 'overview', label: 'Overview', icon: '📊' },
  { id: 'branding', label: 'Branding & Logo', icon: '🎨' },
  { id: 'features', label: 'Website Sections', icon: '🧩' },
  { id: 'crops', label: 'Crop Rules', icon: '🌾' },
  { id: 'prices', label: 'Market Prices', icon: '💰' },
  { id: 'orders', label: 'Orders', icon: '📦' },
  { id: 'users', label: 'Users & Roles', icon: '👥' },
  { id: 'diseases', label: 'Disease AI DB', icon: '🔬' }
];

const AdminDashboard = () => {
  const user = getUser();
  const [activeModule, setActiveModule] = useState('overview');
  const [overview, setOverview] = useState(null);
  const [loadingOverview, setLoadingOverview] = useState(true);
  const [notice, setNotice] = useState(null);

  const loadOverview = useCallback(async () => {
    setLoadingOverview(true);
    try {
      const res = await adminAPI.getOverview();
      setOverview(res.data.stats);
    } catch (err) {
      console.error('Overview error:', err.message);
    } finally {
      setLoadingOverview(false);
    }
  }, []);

  useEffect(() => {
    if (user?.role === 'admin') {
      loadOverview();
    }
  }, [user?.role, loadOverview]);

  const notify = (type, text) => {
    setNotice({ type, text });
    setTimeout(() => {
      setNotice((prev) => (prev?.text === text ? null : prev));
    }, 5000);
  };

  if (user?.role !== 'admin') {
    return (
      <div className="container page-shell">
        <div className="card" style={{ textAlign: 'center', padding: '48px 24px' }}>
          <h2>Admin Access Required</h2>
          <p style={{ color: '#6b8074', marginTop: '8px' }}>
            Only accounts with the <strong>admin</strong> role can access the modular Admin Panel.
          </p>
        </div>
      </div>
    );
  }

  return (
    <div className="container page-shell">
      <div className="page-header">
        <h2>🛡️ Agri 360 Admin Control Center</h2>
        <p>Modular admin workspace to customize branding, sections, crops, prices, orders, users, and AI disease profiles.</p>
      </div>

      {notice && (
        <div className={notice.type === 'error' ? 'error-message' : 'success-message'}>
          {notice.text}
        </div>
      )}

      <div className="admin-layout">
        <aside className="admin-sidebar">
          <div className="admin-sidebar-label">Admin Modules</div>
          <nav className="admin-nav-list">
            {NAV_MODULES.map((mod) => (
              <button
                key={mod.id}
                type="button"
                className={`admin-nav-btn ${activeModule === mod.id ? 'active' : ''}`}
                onClick={() => setActiveModule(mod.id)}
              >
                <span className="admin-nav-icon">{mod.icon}</span>
                <span>{mod.label}</span>
              </button>
            ))}
          </nav>
        </aside>

        <main className="admin-content">
          {activeModule === 'overview' && (
            <OverviewModule
              overview={overview}
              loading={loadingOverview}
              onSelectModule={setActiveModule}
            />
          )}
          {activeModule === 'branding' && <BrandingModule onNotify={notify} />}
          {activeModule === 'features' && <FeaturesModule onNotify={notify} />}
          {activeModule === 'crops' && <CropsModule onNotify={notify} />}
          {activeModule === 'prices' && <PricesModule onNotify={notify} />}
          {activeModule === 'orders' && (
            <OrdersModule onNotify={notify} onDataChanged={loadOverview} />
          )}
          {activeModule === 'users' && (
            <UsersModule onNotify={notify} onDataChanged={loadOverview} />
          )}
          {activeModule === 'diseases' && <DiseasesModule onNotify={notify} />}
        </main>
      </div>
    </div>
  );
};

export default AdminDashboard;
