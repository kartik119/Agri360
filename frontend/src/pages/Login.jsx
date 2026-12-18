import React, { useState } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { authAPI } from '../utils/api';
import { setToken, setUser } from '../utils/auth';
import { useSiteConfig } from '../context/SiteConfigContext';

const Login = () => {
  const { config } = useSiteConfig();
  const branding = config.branding || {};
  const [formData, setFormData] = useState({ email: '', password: '' });
  const [error, setError] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [loading, setLoading] = useState(false);
  const navigate = useNavigate();

  const handleChange = (e) => {
    setFormData({ ...formData, [e.target.name]: e.target.value });
    if (error) setError('');
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    setError('');
    try {
      const response = await authAPI.login(formData);
      setToken(response.data.token);
      setUser(response.data.user);
      navigate('/dashboard');
    } catch (err) {
      setError(err.response?.data?.msg || 'Login failed. Please check your credentials.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="auth-page">
      <div className="auth-backdrop">
        <div className="auth-orb auth-orb-1" />
        <div className="auth-orb auth-orb-2" />
        <div className="auth-orb auth-orb-3" />
      </div>

      <div className="auth-shell">
        {/* Left Brand Panel */}
        <div className="auth-brand-panel">
          <div className="auth-brand-top">
            <div className="auth-logo-frame">
              <img
                src={branding.logoUrl || '/agri360-logo.jpg'}
                alt={`${branding.siteName || 'Agri 360'} Logo`}
                className="auth-logo-img"
              />
            </div>
            <span className="auth-pill">{branding.tagline || 'Smart Farming • Better Tomorrow'}</span>
            <h1 className="auth-brand-heading">{branding.siteName || 'Agri 360'}</h1>
            <p className="auth-brand-copy">
              Precision weather insights, AI leaf diagnostics, live mandi prices, and direct farm supply ordering in one unified workspace.
            </p>
          </div>

          <div className="auth-highlights">
            <div className="auth-highlight-card">
              <span className="highlight-badge sky">🌤️</span>
              <div>
                <strong>Live Weather</strong>
                <span>Regional forecasts</span>
              </div>
            </div>
            <div className="auth-highlight-card">
              <span className="highlight-badge emerald">🌱</span>
              <div>
                <strong>Crop Advisor</strong>
                <span>Soil &amp; season match</span>
              </div>
            </div>
            <div className="auth-highlight-card">
              <span className="highlight-badge amber">📊</span>
              <div>
                <strong>Mandi Prices</strong>
                <span>Daily market rates</span>
              </div>
            </div>
            <div className="auth-highlight-card">
              <span className="highlight-badge teal">🔬</span>
              <div>
                <strong>Leaf Scan AI</strong>
                <span>Instant diagnosis</span>
              </div>
            </div>
          </div>
        </div>

        {/* Right Form Panel */}
        <div className="auth-form-panel">
          <div className="auth-form-inner">
            <div className="auth-mobile-brand">
              <img src={branding.logoUrl || '/agri360-logo.jpg'} alt={branding.siteName || 'Agri 360'} />
              <div>
                <strong>{branding.siteName || 'Agri 360'}</strong>
                <span>{branding.tagline || 'Smart Farming Platform'}</span>
              </div>
            </div>

            <div className="auth-form-header">
              <h2>Welcome back</h2>
              <p>Sign in to manage your farm insights and orders</p>
            </div>

            {error && (
              <div className="auth-alert" role="alert">
                <svg viewBox="0 0 20 20" fill="currentColor" aria-hidden="true">
                  <path
                    fillRule="evenodd"
                    d="M10 18a8 8 0 100-16 8 8 0 000 16zM8.707 7.293a1 1 0 00-1.414 1.414L8.586 10l-1.293 1.293a1 1 0 101.414 1.414L10 11.414l1.293 1.293a1 1 0 001.414-1.414L11.414 10l1.293-1.293a1 1 0 00-1.414-1.414L10 8.586 8.707 7.293z"
                    clipRule="evenodd"
                  />
                </svg>
                <span>{error}</span>
              </div>
            )}

            <form onSubmit={handleSubmit} className="auth-form">
              <div className="field-block">
                <label htmlFor="login-email">Email Address</label>
                <div className="field-control">
                  <span className="field-svg" aria-hidden="true">
                    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8">
                      <path strokeLinecap="round" strokeLinejoin="round" d="M3 8l7.89 5.26a2 2 0 002.22 0L21 8M5 19h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v10a2 2 0 002 2z" />
                    </svg>
                  </span>
                  <input
                    id="login-email"
                    type="email"
                    name="email"
                    value={formData.email}
                    onChange={handleChange}
                    placeholder="you@example.com"
                    required
                    autoComplete="email"
                  />
                </div>
              </div>

              <div className="field-block">
                <label htmlFor="login-password">Password</label>
                <div className="field-control">
                  <span className="field-svg" aria-hidden="true">
                    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8">
                      <path strokeLinecap="round" strokeLinejoin="round" d="M12 15v2m-6 4h12a2 2 0 002-2v-6a2 2 0 00-2-2H6a2 2 0 00-2 2v6a2 2 0 002 2zm10-10V7a4 4 0 00-8 0v4h8z" />
                    </svg>
                  </span>
                  <input
                    id="login-password"
                    type={showPassword ? 'text' : 'password'}
                    name="password"
                    value={formData.password}
                    onChange={handleChange}
                    placeholder="Enter your password"
                    required
                    autoComplete="current-password"
                  />
                  <button
                    type="button"
                    className="field-eye-btn"
                    onClick={() => setShowPassword(!showPassword)}
                    aria-label={showPassword ? 'Hide password' : 'Show password'}
                  >
                    {showPassword ? (
                      <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8">
                        <path strokeLinecap="round" strokeLinejoin="round" d="M13.875 18.825A10.05 10.05 0 0112 19c-4.478 0-8.268-2.943-9.543-7a9.97 9.97 0 011.563-3.029m5.858.908a3 3 0 114.243 4.243M9.878 9.878l4.242 4.242M9.88 9.88l-3.29-3.29m7.532 7.532l3.29 3.29M3 3l3.59 3.59m0 0A9.953 9.953 0 0112 5c4.478 0 8.268 2.943 9.543 7a10.025 10.025 0 01-4.132 5.411m0 0L21 21" />
                      </svg>
                    ) : (
                      <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8">
                        <path strokeLinecap="round" strokeLinejoin="round" d="M15 12a3 3 0 11-6 0 3 3 0 016 0z" />
                        <path strokeLinecap="round" strokeLinejoin="round" d="M2.458 12C3.732 7.943 7.523 5 12 5c4.478 0 8.268 2.943 9.542 7-1.274 4.057-5.064 7-9.542 7-4.477 0-8.268-2.943-9.542-7z" />
                      </svg>
                    )}
                  </button>
                </div>
              </div>

              <button type="submit" className="auth-submit-btn" disabled={loading}>
                {loading ? (
                  <>
                    <span className="spinner" />
                    <span>Signing in...</span>
                  </>
                ) : (
                  <>
                    <span>Sign In to Agri 360</span>
                    <svg viewBox="0 0 20 20" fill="currentColor" aria-hidden="true">
                      <path
                        fillRule="evenodd"
                        d="M10.293 3.293a1 1 0 011.414 0l6 6a1 1 0 010 1.414l-6 6a1 1 0 01-1.414-1.414L14.586 11H3a1 1 0 110-2h11.586l-4.293-4.293a1 1 0 010-1.414z"
                        clipRule="evenodd"
                      />
                    </svg>
                  </>
                )}
              </button>
            </form>

            <div className="auth-switch">
              <span>New to Agri 360?</span>
              <Link to="/register">Create a free account</Link>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default Login;
