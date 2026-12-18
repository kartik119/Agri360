import React from 'react';

const OverviewModule = ({ overview, loading, onSelectModule }) => {
  const modules = [
    {
      id: 'branding',
      icon: '🎨',
      title: 'Branding, Logo & Theme',
      desc: 'Change website logo, site name, tagline, hero text, and theme colors.',
      stat: 'Live Sync'
    },
    {
      id: 'features',
      icon: '🧩',
      title: 'Website Sections & Nav',
      desc: 'Show/hide modules or rename Dashboard cards and Navbar links.',
      stat: `${overview?.activeFeaturesCount ?? 6} Active`
    },
    {
      id: 'crops',
      icon: '🌾',
      title: 'Crop Rules Manager',
      desc: 'Add or edit soil & season crop recommendation pairs.',
      stat: `${overview?.cropRulesCount ?? 0} Rules`
    },
    {
      id: 'prices',
      icon: '💰',
      title: 'Market Prices Manager',
      desc: 'Manage custom mandi prices and Govt API merge mode.',
      stat: `${overview?.marketItemsCount ?? 0} Crops`
    },
    {
      id: 'orders',
      icon: '📦',
      title: 'Orders Management',
      desc: 'Review incoming farmer orders, update status, or remove orders.',
      stat: `${overview?.orderStats?.total ?? 0} Orders`
    },
    {
      id: 'users',
      icon: '👥',
      title: 'Users & Roles',
      desc: 'Manage user accounts, assign admin/expert/farmer roles, reset passwords.',
      stat: `${overview?.usersCount ?? 0} Users`
    },
    {
      id: 'diseases',
      icon: '🔬',
      title: 'Disease Knowledge Base',
      desc: 'Edit AI leaf disease profiles, pesticides, organic tips, and prevention.',
      stat: `${overview?.diseasesCount ?? 0} Profiles`
    }
  ];

  return (
    <div className="admin-module">
      <div className="admin-module-header">
        <div>
          <h3>Platform Overview</h3>
          <p>Control every part of the Agri 360 frontend and data from dedicated modules.</p>
        </div>
      </div>

      {loading ? (
        <div className="loading">Loading overview metrics...</div>
      ) : (
        <>
          <div className="admin-kpi-grid">
            <div className="admin-kpi-card">
              <span className="kpi-icon">👥</span>
              <div>
                <span className="kpi-value">{overview?.usersCount ?? 0}</span>
                <span className="kpi-label">Registered Users</span>
              </div>
            </div>
            <div className="admin-kpi-card">
              <span className="kpi-icon">📦</span>
              <div>
                <span className="kpi-value">{overview?.orderStats?.total ?? 0}</span>
                <span className="kpi-label">Total Orders</span>
              </div>
            </div>
            <div className="admin-kpi-card">
              <span className="kpi-icon">⏳</span>
              <div>
                <span className="kpi-value">{overview?.orderStats?.pending ?? 0}</span>
                <span className="kpi-label">Pending Orders</span>
              </div>
            </div>
            <div className="admin-kpi-card">
              <span className="kpi-icon">✅</span>
              <div>
                <span className="kpi-value">{overview?.orderStats?.delivered ?? 0}</span>
                <span className="kpi-label">Delivered Orders</span>
              </div>
            </div>
          </div>

          <h4 className="admin-subheading">Admin Modules</h4>
          <div className="admin-launcher-grid">
            {modules.map((mod) => (
              <button
                key={mod.id}
                type="button"
                className="admin-launcher-card"
                onClick={() => onSelectModule(mod.id)}
              >
                <div className="launcher-top">
                  <span className="launcher-icon">{mod.icon}</span>
                  <span className="launcher-badge">{mod.stat}</span>
                </div>
                <h4>{mod.title}</h4>
                <p>{mod.desc}</p>
                <span className="launcher-link">Open Module →</span>
              </button>
            ))}
          </div>
        </>
      )}
    </div>
  );
};

export default OverviewModule;
