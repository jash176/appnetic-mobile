import type { AppTheme } from '../types';

/**
 * Fashion industry theme — bold, contemporary, trendy
 * High contrast with vibrant accents
 */
export const fashionTheme: Partial<AppTheme> = {
  colors: {
    primary: '#000000',
    primaryLight: '#212121',
    primaryDark: '#000000',
    secondary: '#e91e63',
    secondaryLight: '#f06292',
    accent: '#ff4081',
    background: '#ffffff',
    surface: '#ffffff',
    surfaceVariant: '#fafafa',
    text: '#000000',
    textSecondary: '#424242',
    textLight: '#9e9e9e',
    textOnPrimary: '#ffffff',
    border: '#eeeeee',
    borderLight: '#f5f5f5',
    error: '#f44336',
    success: '#4caf50',
    warning: '#ff9800',
    info: '#2196f3',
    overlay: 'rgba(0, 0, 0, 0.6)',
    skeleton: '#eeeeee',
  },
  borderRadius: {
    sm: 0,
    md: 4,
    lg: 8,
    xl: 12,
    full: 9999,
  },
};
