import React, { createContext, useContext, useState, useEffect, useCallback } from 'react';
import { configAPI } from '../utils/api';

const FALLBACK_CONFIG = {
  branding: {
    siteName: 'Agri 360',
    tagline: 'Smart Farming • Better Tomorrow',
    logoUrl: '/agri360-logo.jpg',
    heroTitle: 'Welcome back',
    heroSubtitle:
      'Monitor weather, discover profitable crops, scan plant health, and manage your farm orders from one place.',
    primaryColor: '#15803d',
    primaryDark: '#0f3d22'
  },
  features: [
    {
      id: 1,
      key: 'weather',
      title: 'Live Weather',
      navLabel: 'Weather',
      tag: 'Forecasts',
      description: 'Check real-time temperature, humidity, and wind conditions for your region.',
      icon: '🌤️',
      path: '/weather',
      tone: 'sky',
      enabled: true
    },
    {
      id: 2,
      key: 'crops',
      title: 'Crop Recommendations',
      navLabel: 'Crops',
      tag: 'Soil & Season',
      description: 'Get tailored crop suggestions matched to your soil type and growing season.',
      icon: '🌱',
      path: '/crops',
      tone: 'emerald',
      enabled: true
    },
    {
      id: 3,
      key: 'prices',
      title: 'Market Prices',
      navLabel: 'Market Prices',
      tag: 'Mandi Rates',
      description: 'Track live agricultural commodity prices across local mandis and markets.',
      icon: '📊',
      path: '/prices',
      tone: 'amber',
      enabled: true
    },
    {
      id: 4,
      key: 'disease',
      title: 'AI Disease Detection',
      navLabel: 'Disease AI',
      tag: 'Leaf Scanner',
      description: 'Upload a crop leaf photo for instant AI diagnosis and treatment guidance.',
      icon: '🔬',
      path: '/disease',
      tone: 'rose',
      enabled: true
    },
    {
      id: 5,
      key: 'order',
      title: 'Order Farm Inputs',
      navLabel: 'Order',
      tag: 'Supplies',
      description: 'Order verified fertilizers, pesticides, seeds, and equipment directly.',
      icon: '🛒',
      path: '/order',
      tone: 'teal',
      enabled: true
    },
    {
      id: 6,
      key: 'my-orders',
      title: 'My Orders',
      navLabel: 'My Orders',
      tag: 'Order Tracking',
      description: 'View order history, delivery status, and manage your active supply orders.',
      icon: '📦',
      path: '/my-orders',
      tone: 'indigo',
      enabled: true
    }
  ],
  cropRules: {},
  marketConfig: { mode: 'merge', items: [] },
  diseases: {}
};

const SiteConfigContext = createContext({
  config: FALLBACK_CONFIG,
  loading: false,
  refreshConfig: async () => {},
  applyConfig: () => {}
});

function applyBrandingToDocument(branding) {
  if (!branding) return;
  const root = document.documentElement;
  if (branding.primaryColor) {
    root.style.setProperty('--primary', branding.primaryColor);
  }
  if (branding.primaryDark) {
    root.style.setProperty('--primary-dark', branding.primaryDark);
  }
  if (branding.siteName) {
    document.title = branding.tagline
      ? `${branding.siteName} — ${branding.tagline}`
      : branding.siteName;
  }
}

export const SiteConfigProvider = ({ children }) => {
  const [config, setConfig] = useState(FALLBACK_CONFIG);
  const [loading, setLoading] = useState(true);

  const applyConfig = useCallback((nextConfig) => {
    if (!nextConfig) return;
    setConfig((prev) => {
      const merged = {
        ...prev,
        ...nextConfig,
        branding: { ...prev.branding, ...(nextConfig.branding || {}) }
      };
      applyBrandingToDocument(merged.branding);
      return merged;
    });
  }, []);

  const refreshConfig = useCallback(async () => {
    try {
      const response = await configAPI.getPublicConfig();
      if (response.data?.config) {
        applyConfig(response.data.config);
      }
    } catch (err) {
      console.error('Could not load site configuration:', err.message);
    } finally {
      setLoading(false);
    }
  }, [applyConfig]);

  useEffect(() => {
    refreshConfig();
  }, [refreshConfig]);

  return (
    <SiteConfigContext.Provider value={{ config, loading, refreshConfig, applyConfig }}>
      {children}
    </SiteConfigContext.Provider>
  );
};

export const useSiteConfig = () => useContext(SiteConfigContext);
