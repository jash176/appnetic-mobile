import React, { createContext, useContext } from 'react';
import type { AppTheme } from '../types';
import { baseTheme } from './base';

const ThemeContext = createContext<AppTheme>(baseTheme);

interface ThemeProviderProps {
  theme: AppTheme;
  children: React.ReactNode;
}

export function AppThemeProvider({ theme, children }: ThemeProviderProps) {
  return (
    <ThemeContext.Provider value={theme}>
      {children}
    </ThemeContext.Provider>
  );
}

/**
 * Hook to access the current theme from any component
 * Usage: const theme = useAppTheme();
 */
export function useAppTheme(): AppTheme {
  const theme = useContext(ThemeContext);
  if (!theme) {
    throw new Error('useAppTheme must be used within an AppThemeProvider');
  }
  return theme;
}
