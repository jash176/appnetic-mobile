import type { AppTheme } from '../types';

/**
 * Jewelry industry theme — elegant, luxurious, sophisticated
 * Darker palette with gold accents to evoke luxury
 */
export const jewelryTheme: Partial<AppTheme> = {
  colors: {
    primary: '#1a1a2e',
    primaryLight: '#16213e',
    primaryDark: '#0f0f1a',
    secondary: '#c9a96e',
    secondaryLight: '#d4b896',
    accent: '#d4af37',
    background: '#fafaf8',
    surface: '#ffffff',
    surfaceVariant: '#f5f3ef',
    text: '#1a1a2e',
    textSecondary: '#4a4a5a',
    textLight: '#8a8a9a',
    textOnPrimary: '#ffffff',
    border: '#e8e5de',
    borderLight: '#f2f0eb',
    error: '#c62828',
    success: '#2e7d32',
    warning: '#f9a825',
    info: '#1565c0',
    overlay: 'rgba(26, 26, 46, 0.6)',
    skeleton: '#e8e5de',
  },
  typography: {
    fontFamily: 'System',
    fontFamilyBold: 'System',
    heading1: 34,
    heading2: 26,
    heading3: 20,
    body: 16,
    bodySmall: 14,
    caption: 12,
    button: 15,
  },
  borderRadius: {
    sm: 2,
    md: 6,
    lg: 10,
    xl: 14,
    full: 9999,
  },
};
