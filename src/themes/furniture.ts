import type { AppTheme } from '../types';

/**
 * Furniture industry theme — warm, earthy, modern
 * Natural tones with warm accents
 */
export const furnitureTheme: Partial<AppTheme> = {
  colors: {
    primary: '#5c4033',
    primaryLight: '#795548',
    primaryDark: '#3e2723',
    secondary: '#8d6e63',
    secondaryLight: '#a1887f',
    accent: '#ff8f00',
    background: '#fefcfa',
    surface: '#ffffff',
    surfaceVariant: '#f5f0eb',
    text: '#3e2723',
    textSecondary: '#5d4037',
    textLight: '#8d6e63',
    textOnPrimary: '#ffffff',
    border: '#e0d5cc',
    borderLight: '#f0ebe5',
    error: '#d32f2f',
    success: '#388e3c',
    warning: '#ffa000',
    info: '#1976d2',
    overlay: 'rgba(62, 39, 35, 0.5)',
    skeleton: '#e0d5cc',
  },
  borderRadius: {
    sm: 4,
    md: 8,
    lg: 16,
    xl: 20,
    full: 9999,
  },
};
