import type { TenantConfig } from '../types';

export const mockTenantConfig: TenantConfig = {
  tenantKey: 'demo-jewelry',
  name: 'Luxe Jewels',
  theme: 'jewelry',
  customizations: {
    colors: {
      primary: '#1a1a2e',
      primaryLight: '#16213e',
      primaryDark: '#0f0f1a',
      secondary: '#c9a96e',
      accent: '#d4af37',
    },
    typography: {
      fontFamily: 'System',
      fontFamilyBold: 'System',
    },
  },
  features: {
    enableWishlist: true,
    enableReviews: true,
    enableGuestCheckout: true,
    enableSearch: true,
    enableCategories: true,
  },
  settings: {
    currency: 'USD',
    currencySymbol: '$',
    taxRate: 0.08,
    freeShippingThreshold: 150,
    maxCartItems: 20,
  },
  branding: {
    logoUrl: '',
    splashUrl: '',
    faviconUrl: '',
    appName: 'Luxe Jewels',
    tagline: 'Timeless Elegance, Modern Design',
  },
};
