import { create } from 'zustand';
import type { TenantConfig, AppTheme, FeatureFlags, AppSettings, BrandingConfig } from '../types';
import { getTheme } from '../themes';
import { baseTheme } from '../themes/base';

interface TenantState {
  config: TenantConfig | null;
  theme: AppTheme;
  isLoading: boolean;
  error: string | null;
  lastFetched: number | null;

  // Actions
  setConfig: (config: TenantConfig) => void;
  setLoading: (loading: boolean) => void;
  setError: (error: string | null) => void;
  clearConfig: () => void;

  // Selectors
  getFeatures: () => FeatureFlags;
  getSettings: () => AppSettings;
  getBranding: () => BrandingConfig;
}

const defaultFeatures: FeatureFlags = {
  enableWishlist: true,
  enableReviews: true,
  enableGuestCheckout: true,
  enableSearch: true,
  enableCategories: true,
};

const defaultSettings: AppSettings = {
  currency: 'USD',
  currencySymbol: '$',
  taxRate: 0.08,
  freeShippingThreshold: 100,
  maxCartItems: 20,
};

const defaultBranding: BrandingConfig = {
  logoUrl: '',
  splashUrl: '',
  faviconUrl: '',
  appName: 'Appnetic Store',
  tagline: 'Shop with us',
};

export const useTenantStore = create<TenantState>((set, get) => ({
  config: null,
  theme: baseTheme,
  isLoading: true,
  error: null,
  lastFetched: null,

  setConfig: (config: TenantConfig) => {
    const theme = getTheme(config.theme, config.customizations);
    set({
      config,
      theme,
      isLoading: false,
      error: null,
      lastFetched: Date.now(),
    });
  },

  setLoading: (loading: boolean) => set({ isLoading: loading }),

  setError: (error: string | null) => set({
    error,
    isLoading: false,
    theme: get().theme || baseTheme,
  }),

  clearConfig: () => set({
    config: null,
    theme: baseTheme,
    lastFetched: null,
  }),

  getFeatures: () => get().config?.features ?? defaultFeatures,
  getSettings: () => get().config?.settings ?? defaultSettings,
  getBranding: () => get().config?.branding ?? defaultBranding,
}));
