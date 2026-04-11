# CLAUDE.md

This file provides guidance to Claude Code (claude.ai/code) when working with code in this repository.

## Commands

```bash
# Start dev server (choose platform)
npx expo start
npx expo start --ios
npx expo start --android
npx expo start --web

# Lint
npm run lint

# Reset project to blank slate
npm run reset-project
```

No test suite is configured yet.

## Testing Requirements

Write test cases for every feature implemented and after every code change. Tests must be written or updated before a feature is considered complete.

## Environment Setup

Copy `.env.example` to `.env` and set your tenant key before running:

```bash
EXPO_PUBLIC_TENANT_KEY=demo-jewelry
EXPO_PUBLIC_API_BASE_URL=https://api.appnetic.com
EXPO_PUBLIC_APP_ENV=development
```

All runtime env vars must be prefixed `EXPO_PUBLIC_` to be accessible client-side. The `APP_VERSION`, `APP_BUILD_NUMBER`, and `EAS_PROJECT_ID` vars are CI-only (no `EXPO_PUBLIC_` prefix).

## Architecture Overview

This is a **multi-tenant white-label e-commerce app** built with Expo Router. A single codebase powers multiple storefronts — the active tenant is selected via `EXPO_PUBLIC_TENANT_KEY`. On launch, the app fetches the tenant's config from the backend, which controls theme, feature flags, branding, and settings for that storefront.

### Tenant & Theme System

The tenant/theme pipeline runs at startup:

1. `app/_layout.tsx` calls `fetchTenantConfig()` which hits `/api/app/tenants/{tenantKey}/config`
2. The raw API response (`TenantConfigResponse` with snake_case) is transformed by `src/services/tenantTransformer.ts` into the app's internal `TenantConfig` (camelCase)
3. `useTenantStore` (Zustand) holds the config and resolves the active `AppTheme` via `getTheme()` in `src/themes/index.ts`
4. `AppThemeProvider` wraps the entire app; components access the theme via `useAppTheme()`

**Theme layering** (`src/themes/index.ts`):
- Layer 1: `baseTheme` (defaults)
- Layer 2: Industry theme (`jewelry` | `furniture` | `fashion`) — partial overrides
- Layer 3: Tenant brand customizations (colors, typography, borderRadius from the API)

Tenant config is cached in AsyncStorage for 24h in production; cache is skipped in development.

### Zustand Stores (`src/stores/`)

| Store | Purpose |
|---|---|
| `useTenantStore` | Tenant config, resolved theme, feature flags, settings |
| `useAuthStore` | User session, JWT tokens (stored in `expo-secure-store`) |
| `useCartStore` | Cart items, totals |
| `useWishlistStore` | Wishlist items |

Auth tokens are stored in `expo-secure-store` and keyed per-tenant (`tenant-{tenantKey}-token`).

### API Client (`src/services/apiClient.ts`)

Singleton Axios instance that:
- Automatically attaches `Authorization: Bearer <token>` and `x-tenant-key` headers
- Unwraps the `{ success, message, data }` API envelope so callers receive `data` directly
- Handles 401s with automatic token refresh and request queuing

### Routing (Expo Router file-based)

```
app/
  _layout.tsx          # Root: loads tenant config, wraps in AppThemeProvider
  (tabs)/              # Main tab navigator (Home, Shop, Cart, Profile)
  (auth)/              # Auth stack (Login, Register)
  product/[id].tsx     # Product detail
  category/[slug].tsx  # Category listing
  order/[id].tsx       # Order detail
```

### Home Screen Layout

The home screen (`app/(tabs)/index.tsx`) renders sections dynamically from `src/services/homeLayout.ts`. Section types: `announcement`, `banner`, `category`, `collection`, `featured_products`. Each type maps to a component in `src/components/home/`.

### Styling

NativeWind (Tailwind CSS for React Native) is used alongside `StyleSheet`. Theme-aware components call `useAppTheme()` to access `theme.colors`, `theme.typography`, `theme.spacing`, etc. rather than hardcoding colors. Tailwind config is in `tailwind.config.js`.

### Path Aliases

`@/` maps to the project root (configured in `tsconfig.json`). Use `@/src/...` for source files and `@/components/...` for shared components.

### Multi-Tenant Assets

Tenant-specific assets live in `assets/tenants/{tenantKey}/` (icon, splash, favicon, etc.). `app.config.js` automatically falls back to `assets/images/` if a tenant asset is missing.
