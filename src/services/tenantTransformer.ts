import type {
  TenantConfigResponse,
  TenantConfig,
  ThemeName,
  ThemeCustomizations,
  FeatureFlags,
  AppSettings,
  BrandingConfig,
  ThemeColors,
  ThemeTypography,
  ComponentCustomizations,
} from '../types';

const VALID_THEMES: ThemeName[] = ['base', 'jewelry', 'furniture', 'fashion'];

const DEFAULT_FEATURES: FeatureFlags = {
  enableWishlist: true,
  enableReviews: true,
  enableGuestCheckout: true,
  enableSearch: true,
  enableCategories: true,
};

const DEFAULT_SETTINGS: AppSettings = {
  currency: 'USD',
  currencySymbol: '$',
  taxRate: 0.08,
  freeShippingThreshold: 100,
  maxCartItems: 20,
};

/**
 * Parse CSS font size string (e.g. "18px", "1.5rem") to a number.
 * Falls back to undefined if unparseable.
 */
function parseFontSize(value: string | undefined): number | undefined {
  if (!value) return undefined;
  const num = parseFloat(value);
  return isNaN(num) ? undefined : num;
}

/**
 * Map API font size keys to app typography keys
 */
const FONT_SIZE_MAP: Record<string, keyof ThemeTypography> = {
  xxl: 'heading1',
  xl: 'heading2',
  lg: 'heading3',
  base: 'body',
  sm: 'bodySmall',
  xs: 'caption',
};

function transformTypography(
  apiTypography: NonNullable<TenantConfigResponse['customizations']>['typography'] | undefined
): Partial<ThemeTypography> | undefined {
  if (!apiTypography) return undefined;

  const result: Partial<ThemeTypography> = {};

  // Map font families
  if (apiTypography.fonts) {
    if (apiTypography.fonts.regular) {
      result.fontFamily = apiTypography.fonts.regular;
    }
    if (apiTypography.fonts.bold) {
      result.fontFamilyBold = apiTypography.fonts.bold;
    }
  }

  // Map font sizes (CSS strings → numbers)
  if (apiTypography.fontSizes) {
    for (const [key, value] of Object.entries(apiTypography.fontSizes)) {
      const themeKey = FONT_SIZE_MAP[key];
      if (themeKey && typeof themeKey === 'string') {
        const size = parseFontSize(value);
        if (size !== undefined) {
          (result as any)[themeKey] = size;
        }
      }
    }
  }

  return Object.keys(result).length > 0 ? result : undefined;
}

function transformComponents(
  apiComponents: Record<string, Record<string, any>> | undefined
): ComponentCustomizations | undefined {
  if (!apiComponents) return undefined;

  const result: ComponentCustomizations = {};

  if (apiComponents.Button) {
    result.button = {
      uppercase: apiComponents.Button.uppercase,
      borderRadius: apiComponents.Button.borderRadius,
    };
  }

  if (apiComponents.ProductCard) {
    result.productCard = {
      showBadge: apiComponents.ProductCard.showBadge,
      borderRadius: apiComponents.ProductCard.borderRadius,
      imageAspectRatio: apiComponents.ProductCard.imageAspectRatio,
    };
  }

  return Object.keys(result).length > 0 ? result : undefined;
}

function transformCustomizations(
  apiCustomizations: TenantConfigResponse['customizations']
): ThemeCustomizations {
  if (!apiCustomizations) return {};

  return {
    colors: apiCustomizations.colors as Partial<ThemeColors> | undefined,
    typography: transformTypography(apiCustomizations.typography),
    components: transformComponents(apiCustomizations.components),
  };
}

function transformFeatures(
  apiFeatures: TenantConfigResponse['features']
): FeatureFlags {
  if (!apiFeatures) return DEFAULT_FEATURES;

  return {
    enableWishlist: apiFeatures.enable_wishlist ?? DEFAULT_FEATURES.enableWishlist,
    enableReviews: apiFeatures.enable_reviews ?? DEFAULT_FEATURES.enableReviews,
    enableGuestCheckout: apiFeatures.enable_guest_checkout ?? DEFAULT_FEATURES.enableGuestCheckout,
    enableSearch: apiFeatures.enable_search ?? DEFAULT_FEATURES.enableSearch,
    enableCategories: apiFeatures.enable_categories ?? DEFAULT_FEATURES.enableCategories,
  };
}

function transformSettings(
  apiSettings: TenantConfigResponse['settings']
): AppSettings {
  if (!apiSettings) return DEFAULT_SETTINGS;

  return {
    currency: apiSettings.currency ?? DEFAULT_SETTINGS.currency,
    currencySymbol: apiSettings.currency_symbol ?? DEFAULT_SETTINGS.currencySymbol,
    taxRate: apiSettings.tax_rate ?? DEFAULT_SETTINGS.taxRate,
    freeShippingThreshold: apiSettings.free_shipping_threshold ?? DEFAULT_SETTINGS.freeShippingThreshold,
    maxCartItems: apiSettings.max_cart_items ?? DEFAULT_SETTINGS.maxCartItems,
  };
}

function transformBranding(
  apiBranding: TenantConfigResponse['branding'],
  tenantName: string
): BrandingConfig {
  return {
    logoUrl: apiBranding?.logo_url ?? '',
    splashUrl: apiBranding?.splash_screen_url ?? '',
    faviconUrl: apiBranding?.favicon_url ?? '',
    appName: tenantName,
    tagline: apiBranding?.tagline ?? '',
  };
}

/**
 * Transform raw API response into the app's internal TenantConfig format.
 */
export function transformTenantConfig(response: TenantConfigResponse): TenantConfig {
  const themeName = VALID_THEMES.includes(response.theme as ThemeName)
    ? (response.theme as ThemeName)
    : 'base';

  return {
    tenantKey: response.tenant_key,
    name: response.name,
    theme: themeName,
    customizations: transformCustomizations(response.customizations),
    features: transformFeatures(response.features),
    settings: transformSettings(response.settings),
    branding: transformBranding(response.branding, response.name),
  };
}
