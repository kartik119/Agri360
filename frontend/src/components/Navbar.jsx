import React, { useState } from 'react';
import { Link, useNavigate, useLocation } from 'react-router-dom';
import { removeToken, removeUser, getUser } from '../utils/auth';
import { useSiteConfig } from '../context/SiteConfigContext';

const Navbar = () => {
  const navigate = useNavigate();
  const location = useLocation();
  const user = getUser();
  const { config } = useSiteConfig();
  const [menuOpen, setMenuOpen] = useState(false);

  const branding = config.branding || {};
  const enabledFeatures = (config.features || []).filter((f) => f.enabled !== false);

  const handleLogout = () => {
    removeToken();
    removeUser();
    navigate('/login');
  };

  const navItems = [
    { path: '/dashboard', label: 'Dashboard' },
    ...enabledFeatures.map((f) => ({ path: f.path, label: f.navLabel || f.title }))
  ];

  if (user?.role === 'admin') {
    navItems.push({ path: '/admin', label: 'Admin' });
  }

  const userInitial = user?.name ? user.name.charAt(0).toUpperCase() : 'F';

  return (
    <nav className="navbar">
      <div className="navbar-content">
        <Link to="/dashboard" className="navbar-brand" onClick={() => setMenuOpen(false)}>
          <div className="navbar-logo-wrap">
            <img
              src={branding.logoUrl || '/agri360-logo.jpg'}
              alt={`${branding.siteName || 'Agri 360'} Logo`}
              className="navbar-logo-img"
            />
          </div>
          <div className="navbar-brand-text">
            <span className="navbar-title">{branding.siteName || 'Agri 360'}</span>
            <span className="navbar-tagline">{branding.tagline || 'Smart Farming'}</span>
          </div>
        </Link>

        <button
          type="button"
          className="navbar-toggle"
          onClick={() => setMenuOpen(!menuOpen)}
          aria-label="Toggle navigation menu"
          aria-expanded={menuOpen}
        >
          {menuOpen ? '✕' : '☰'}
        </button>

        <div className={`navbar-right ${menuOpen ? 'open' : ''}`}>
          <ul className="navbar-menu">
            {navItems.map((item) => {
              const isActive = location.pathname === item.path;
              return (
                <li key={item.path}>
                  <Link
                    to={item.path}
                    className={isActive ? 'nav-link active' : 'nav-link'}
                    onClick={() => setMenuOpen(false)}
                  >
                    {item.label}
                  </Link>
                </li>
              );
            })}
          </ul>

          <div className="navbar-actions">
            <div className="navbar-user-pill" title={user?.email || 'Farmer Account'}>
              <span className="user-avatar">{userInitial}</span>
              <span className="user-name">{user?.name || 'Farmer'}</span>
            </div>
            <button type="button" onClick={handleLogout} className="logout-btn">
              Logout
            </button>
          </div>
        </div>
      </div>
    </nav>
  );
};

export default Navbar;
