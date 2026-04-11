// ===== API Response Types (raw backend shape) =====

export interface TenantConfigResponse {
  tenant_key: string;
  name: string;
  theme: string;
  customizations: {
    colors?: Record<string, string>;
    components?: Record<string, Record<string, any>>;
    typography?: {
      fonts?: {
        regular?: string;
        medium?: string;
        bold?: string;
        accent?: string;
      };
      fontSizes?: Record<string, string>;
      letterSpacing?: Record<string, string>;
    };
  } | null;
  features: {
    enable_wishlist?: boolean;
    enable_reviews?: boolean;
    enable_guest_checkout?: boolean;
    enable_search?: boolean;
    enable_categories?: boolean;
  } | null;
  settings: {
    currency?: string;
    currency_symbol?: string;
    tax_rate?: number;
    free_shipping_threshold?: number;
    max_cart_items?: number;
  } | null;
  branding: {
    logo_url?: string | null;
    favicon_url?: string | null;
    splash_screen_url?: string | null;
    tagline?: string | null;
  } | null;
}

// ===== Tenant & Theme Types (app internal) =====

export interface TenantConfig {
  tenantKey: string;
  name: string;
  theme: ThemeName;
  customizations: ThemeCustomizations;
  features: FeatureFlags;
  settings: AppSettings;
  branding: BrandingConfig;
}

export type ThemeName = 'base' | 'jewelry' | 'furniture' | 'fashion';

export interface ThemeCustomizations {
  colors?: Partial<ThemeColors>;
  typography?: Partial<ThemeTypography>;
  components?: ComponentCustomizations;
  borderRadius?: number;
}

export interface ComponentCustomizations {
  button?: {
    uppercase?: boolean;
    borderRadius?: number;
  };
  productCard?: {
    showBadge?: boolean;
    borderRadius?: number;
    imageAspectRatio?: string;
  };
  [key: string]: Record<string, any> | undefined;
}

export interface FeatureFlags {
  enableWishlist: boolean;
  enableReviews: boolean;
  enableGuestCheckout: boolean;
  enableSearch: boolean;
  enableCategories: boolean;
}

export interface AppSettings {
  currency: string;
  currencySymbol: string;
  taxRate: number;
  freeShippingThreshold: number;
  maxCartItems: number;
}

export interface BrandingConfig {
  logoUrl: string;
  splashUrl: string;
  faviconUrl: string;
  appName: string;
  tagline: string;
}

// ===== Theme Types =====

export interface ThemeColors {
  primary: string;
  primaryLight: string;
  primaryDark: string;
  secondary: string;
  secondaryLight: string;
  accent: string;
  background: string;
  surface: string;
  surfaceVariant: string;
  text: string;
  textSecondary: string;
  textLight: string;
  textOnPrimary: string;
  border: string;
  borderLight: string;
  error: string;
  success: string;
  warning: string;
  info: string;
  overlay: string;
  skeleton: string;
}

export interface ThemeTypography {
  fontFamily: string;
  fontFamilyBold: string;
  heading1: number;
  heading2: number;
  heading3: number;
  body: number;
  bodySmall: number;
  caption: number;
  button: number;
}

export interface ThemeSpacing {
  xs: number;
  sm: number;
  md: number;
  lg: number;
  xl: number;
  xxl: number;
}

export interface ThemeShadows {
  small: {
    shadowColor: string;
    shadowOffset: { width: number; height: number };
    shadowOpacity: number;
    shadowRadius: number;
    elevation: number;
  };
  medium: {
    shadowColor: string;
    shadowOffset: { width: number; height: number };
    shadowOpacity: number;
    shadowRadius: number;
    elevation: number;
  };
}

export interface AppTheme {
  colors: ThemeColors;
  typography: ThemeTypography;
  spacing: ThemeSpacing;
  shadows: ThemeShadows;
  borderRadius: {
    sm: number;
    md: number;
    lg: number;
    xl: number;
    full: number;
  };
}

// ===== Product Enums =====

export enum ProductSortField {
  CreatedAt = 'created_at',
  UpdatedAt = 'updated_at',
  Name = 'name',
  Price = 'price',
  StockQuantity = 'stock_quantity',
  Sku = 'sku',
  IsActive = 'is_active',
  IsFeatured = 'is_featured',
}

// ===== Product Types =====

export interface ProductImage {
  url: string;
  alt: string;
  position: number;
  media_file_id: string;
}

export interface ApiProduct {
  id: string;
  tenant_id: string;
  category_id: string | null;
  name: string;
  slug: string;
  sku: string;
  description: string;
  short_description: string;
  price: number;
  compare_at_price: number | null;
  cost_price: number | null;
  track_inventory: boolean;
  stock_quantity: number;
  low_stock_threshold: number;
  allow_backorder: boolean;
  weight: number | null;
  weight_unit: string;
  dimensions: unknown | null;
  images: ProductImage[];
  video_url: string | null;
  enable_360_view: boolean;
  attributes: unknown | null;
  meta_title: string | null;
  meta_description: string | null;
  meta_keywords: string | null;
  is_active: boolean;
  is_featured: boolean;
  is_new: boolean;
  is_bestseller: boolean;
  published_at: string | null;
  view_count: number;
  order_count: number;
  rating_average: number;
  rating_count: number;
  created_at: string;
  updated_at: string;
}

export interface ApiPagination {
  page: number;
  limit: number;
  total: number;
  total_pages: number;
}

export interface ApiProductsResponse {
  products: ApiProduct[];
  pagination: ApiPagination;
}

export interface Product {
  id: string;
  name: string;
  slug: string;
  description: string;
  price: number;
  compareAtPrice?: number;
  images: string[];
  categoryId: string;
  categoryName: string;
  inStock: boolean;
  stockCount: number;
  rating: number;
  reviewCount: number;
  tags: string[];
  variants?: ProductVariant[];
  createdAt: string;
}

export interface ProductVariant {
  id: string;
  name: string;
  value: string;
  priceModifier: number;
  inStock: boolean;
}

export interface Category {
  id: string;
  name: string;
  slug: string;
  description: string;
  imageUrl: string;
  productCount: number;
  parentId?: string;
}

// ===== Cart Types =====

export interface CartItem {
  id: string;
  productId: string;
  name: string;
  price: number;
  quantity: number;
  imageUrl: string;
  variantId?: string;
  variantName?: string;
}

export interface Cart {
  items: CartItem[];
  subtotal: number;
  tax: number;
  shipping: number;
  total: number;
}

// ===== Order Types =====

export interface Order {
  id: string;
  orderNumber: string;
  status: OrderStatus;
  items: OrderItem[];
  subtotal: number;
  tax: number;
  shipping: number;
  total: number;
  shippingAddress: Address;
  createdAt: string;
  updatedAt: string;
}

export type OrderStatus = 'pending' | 'confirmed' | 'processing' | 'shipped' | 'delivered' | 'cancelled';

export interface OrderItem {
  id: string;
  productId: string;
  name: string;
  price: number;
  quantity: number;
  imageUrl: string;
}

export interface Address {
  name: string;
  line1: string;
  line2?: string;
  city: string;
  state: string;
  postalCode: string;
  country: string;
  phone: string;
}

// ===== Auth Types =====

export interface User {
  id: string;
  email: string;
  name: string;
  phone?: string;
  avatar?: string;
  addresses: Address[];
}

export interface AuthResponse {
  token: string;
  refreshToken: string;
  user: User;
}

// ===== Home Layout Types =====

export interface MediaRef {
  media_id: string;
  url: string;
  alt?: string;
}

export interface AnnouncementSection {
  id: string;
  type: 'announcement';
  visible: boolean;
  data: { texts: string[] };
}

export interface BannerSlide {
  image: MediaRef;
  title?: string;
  cta_text?: string;
  action_url?: string;
}

export interface BannerSection {
  id: string;
  type: 'banner';
  visible: boolean;
  data: { slides: BannerSlide[] };
}

export interface CategorySection {
  id: string;
  type: 'category';
  visible: boolean;
  data: { title?: string };
}

export interface CollectionSection {
  id: string;
  type: 'collection';
  visible: boolean;
  data: { collection_id: string; title?: string };
}

export interface FeaturedProductsSection {
  id: string;
  type: 'featured_products';
  visible: boolean;
  data: { title?: string; limit?: number };
}

export type HomeSection =
  | AnnouncementSection
  | BannerSection
  | CategorySection
  | CollectionSection
  | FeaturedProductsSection;

export interface HomeLayoutData {
  sections: HomeSection[];
}

// ===== API Types =====

export interface PaginatedResponse<T> {
  data: T[];
  page: number;
  pageSize: number;
  total: number;
  hasMore: boolean;
}

export interface ApiError {
  message: string;
  code: string;
  status: number;
}
