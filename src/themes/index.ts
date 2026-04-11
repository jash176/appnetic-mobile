import type { AppTheme, ThemeName, ThemeCustomizations } from '../types';
import { baseTheme } from './base';
import { jewelryTheme } from './jewelry';
import { furnitureTheme } from './furniture';
import { fashionTheme } from './fashion';

/**
 * Theme registry — maps theme names to their partial overrides
 */
const themeRegistry: Record<string, Partial<AppTheme>> = {
  base: {},
  jewelry: jewelryTheme,
  furniture: furnitureTheme,
  fashion: fashionTheme,
};

/**
 * Deep merge two objects — brand customizations override industry theme
 */
function deepMerge<T extends Record<string, any>>(base: T, override: Partial<T>): T {
  const result = { ...base };

  for (const key in override) {
    if (
      override[key] !== undefined &&
      typeof override[key] === 'object' &&
      !Array.isArray(override[key]) &&
      override[key] !== null
    ) {
      result[key] = deepMerge(
        (base[key] || {}) as any,
        override[key] as any
      );
    } else if (override[key] !== undefined) {
      result[key] = override[key] as any;
    }
  }

  return result;
}

/**
 * Build a complete theme by layering:
 * 1. Base theme (defaults)
 * 2. Industry theme (jewelry/furniture/fashion overrides)
 * 3. Brand customizations (tenant-specific colors/fonts)
 */
export function getTheme(
  themeName: ThemeName = 'base',
  customizations: ThemeCustomizations = {}
): AppTheme {
  // Layer 1: Start with base theme
  let theme = { ...baseTheme };

  // Layer 2: Apply industry theme overrides
  const industryOverrides = themeRegistry[themeName] || {};
  theme = deepMerge(theme, industryOverrides);

  // Layer 3: Apply brand customizations
  if (customizations.colors) {
    theme.colors = { ...theme.colors, ...customizations.colors };
  }
  if (customizations.typography) {
    theme.typography = { ...theme.typography, ...customizations.typography };
  }
  if (customizations.borderRadius !== undefined) {
    theme.borderRadius = {
      ...theme.borderRadius,
      md: customizations.borderRadius,
    };
  }

  // Layer 4: Apply component-level border radius overrides
  if (customizations.components?.button?.borderRadius !== undefined) {
    theme.borderRadius = {
      ...theme.borderRadius,
      md: customizations.components.button.borderRadius,
    };
  }
  if (customizations.components?.productCard?.borderRadius !== undefined) {
    theme.borderRadius = {
      ...theme.borderRadius,
      lg: customizations.components.productCard.borderRadius,
    };
  }

  return theme;
}

export { baseTheme, jewelryTheme, furnitureTheme, fashionTheme };
