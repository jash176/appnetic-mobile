# Pending API Integrations — Appnetic Mobile

## TL;DR

The Appnetic mobile app has a complete UI shell and a functional product-browsing experience, but several critical commerce flows — cart sync, checkout, address management, wishlist persistence, profile editing, and order history — are either local-only or not yet wired to the backend. This PRD defines all pending integrations so they can be implemented end-to-end.

---

## Background

The app is built with **Expo Router (React Native)**, uses **Zustand** for state, and communicates with the backend via an **Axios API client** that already handles JWT auth, token refresh, and the `x-tenant-key` multi-tenant header.

**Already fully integrated:**
- Auth (login, register, JWT refresh, token storage)
- Tenant config + theming (cached 24h)
- Home layout (dynamic CMS sections)
- Product browsing (list, detail, categories, search)
- Order detail screen (read-only)

**Pending:** everything below.

---

## Problem & Target Users

**Users:** Shoppers on any tenant storefront (authenticated and guest).

**Pain points today:**
- Adding items to cart works visually but is lost on app restart (local Zustand state only, no server sync)
- There is no checkout flow — the "Proceed to Checkout" button does nothing
- Wishlist is also local-only and has no dedicated screen
- Profile has no edit functionality and "Addresses" / "My Orders" menu items are dead stubs
- Guest users can tap "Continue as Guest" but the guest session is never created on the server

---

## Goals & Success Metrics

- A user can complete a full purchase: browse → add to cart → checkout → pay → see confirmation
- Cart persists across sessions and devices (server-synced)
- Wishlist persists across sessions (server-synced)
- Users can manage shipping addresses and view order history from the profile tab
- Guest users can check out without registering
- All feature-flagged flows respect the `tenant.features` flags from the config API

---

## Solution Overview

Wire each pending flow to its already-available backend endpoint. No new backend work is needed for core flows (cart, wishlist, profile, orders, addresses). Checkout requires a new screen; address management and order list require new screens too.

The backend base URL, tenant key, and auth headers are already configured in `src/services/apiClient.ts`. New service files (or additions to existing ones) follow the same pattern as `src/services/auth.ts` and `src/services/orders.ts`.

---

## User Experience

### 1. Guest Session
- On "Continue as Guest" tap in `(auth)/login.tsx`, call `POST /api/auth/guest-session` with a client-generated UUID as `session_token`.
- Store the returned `guest_user_id` in `useAuthStore` (already has the field).
- Send `x-session-token: <uuid>` header on cart/checkout requests so the backend can merge the guest cart on login.

**API:**
```
POST /api/auth/guest-session
Headers: x-tenant-key
Body: { session_token: "<uuid>" }
Response: { guest_user_id: "<uuid>" }
```

---

### 2. Cart — Server Sync

Replace the local-only Zustand cart with a server-backed cart. The store remains as the in-memory view; sync happens on mount and on every mutation.

**Flows:**
- On app launch / auth change → `GET /api/cart` → hydrate store
- Add to cart → `POST /api/cart/items` → update store from response
- Change quantity → `PUT /api/cart/items/:itemId` → update store
- Remove item → `DELETE /api/cart/items/:itemId` → update store
- Clear cart → `DELETE /api/cart` → clear store
- On guest login/register with `session_token` → backend auto-merges guest cart

**APIs:**
```
GET    /api/cart
POST   /api/cart/items          Body: { product_id, variant_id?, quantity }
PUT    /api/cart/items/:itemId  Body: { quantity }
DELETE /api/cart/items/:itemId
DELETE /api/cart
Headers on all: x-tenant-key, Authorization (or x-session-token for guest)
```

**Response shape (GET /api/cart):**
```json
{
  "id": "uuid",
  "items": [
    {
      "id": "cart-item-uuid",
      "product_id": "uuid",
      "product_name": "T-Shirt",
      "product_image": "https://...",
      "variant_id": "uuid|null",
      "variant_name": "Red - M",
      "quantity": 2,
      "price": 29.99,
      "total": 59.98
    }
  ],
  "subtotal": 59.98,
  "tax": 0,
  "shipping": 0,
  "total": 59.98,
  "currency": "USD",
  "items_count": 2
}
```

---

### 3. Wishlist — Server Sync

Same pattern as cart. Currently `useWishlistStore` is local-only.

**Flows:**
- On auth → `GET /api/wishlist` → hydrate store
- Toggle wishlist on product detail → `POST /api/wishlist/items` or `DELETE /api/wishlist/items/:itemId`
- Wishlist is auth-only — guests see the heart but it is disabled (no server call)

**APIs:**
```
GET    /api/wishlist
POST   /api/wishlist/items           Body: { product_id, variant_id? }
DELETE /api/wishlist/items/:itemId
```

**Response shape (GET /api/wishlist):**
```json
{
  "wishlist": { "id": "uuid", "user_id": "uuid" },
  "items": [
    {
      "id": "wishlist-item-uuid",
      "product_id": "uuid",
      "variant_id": "uuid|null",
      "product_name": "T-Shirt",
      "product_image": "https://...",
      "price": 29.99
    }
  ]
}
```

A dedicated **Wishlist screen** should also be built, accessible from the profile tab or a heart icon in the tab bar (gated by `tenant.features.enableWishlist`).

---

### 4. Checkout Flow (New Screen)

Create `app/checkout.tsx`. The flow:

1. **Address step** — user selects a saved shipping address or enters a new one inline (or, for guests, enters address + email inline).
2. **Review step** — shows items, totals, selected address.
3. **Place order** — calls `POST /api/orders`.
4. **Payment confirmation** — calls `POST /api/orders/:id/confirm-payment` after payment (payment gateway TBD; for now, auto-confirm with `status: "paid"`).
5. **Order confirmation screen** — shows order number, summary.

**Authenticated user — create order:**
```
POST /api/orders
Body: {
  shipping_address_id: "uuid",
  billing_address_id?: "uuid",       // optional, defaults to shipping
  customer_notes?: "string"
}
Response: {
  order: { id, order_number, status, total, currency, ... },
  payment_intent: { client_secret, amount, currency }
}
```

**Guest user — create order:**
```
POST /api/orders
Body: {
  guest_email: "user@example.com",
  shipping_address: {
    first_name, last_name, phone,
    address_line1, address_line2?,
    city, state, postal_code, country
  }
}
```

**Confirm payment:**
```
POST /api/orders/:id/confirm-payment
Body: { payment_id: "stripe-pi-id", status: "paid" }
```

After success: clear the cart, navigate to order confirmation.

---

### 5. Address Management (New Screens)

Wire the "Addresses" menu item in `(tabs)/profile.tsx` (currently a stub) to a new screen `app/addresses.tsx` and `app/address-form.tsx`.

**Flows:**
- List addresses: `GET /api/addresses?type=shipping`
- Add address: `POST /api/addresses`
- Edit address: `PUT /api/addresses/:id`
- Delete address: `DELETE /api/addresses/:id`
- Set default: `PUT /api/addresses/:id/set-default`

**Address object shape:**
```json
{
  "id": "uuid",
  "type": "shipping|billing",
  "label": "Home",
  "first_name": "John",
  "last_name": "Doe",
  "phone": "+1234567890",
  "address_line1": "123 Main St",
  "address_line2": "Apt 4B",
  "city": "New York",
  "state": "NY",
  "postal_code": "10001",
  "country": "USA",
  "is_default": true
}
```

**POST /api/addresses body:**
```json
{
  "first_name", "last_name", "phone",
  "address_line1", "address_line2"?,
  "city", "state", "postal_code", "country",
  "type": "shipping|billing",
  "label"?: "Home"
}
```

---

### 6. My Orders List (New Screen)

Wire the "My Orders" menu item in `(tabs)/profile.tsx` to a new screen `app/orders.tsx` that lists all past orders. Tapping an order navigates to the existing `app/order/[id].tsx`.

**API:**
```
GET /api/orders?page=1&limit=20
Response: {
  orders: [
    {
      id, order_number, status, payment_status,
      fulfillment_status, total, currency, created_at
    }
  ],
  pagination: { page, limit, total, total_pages }
}
```

Order status values: `pending`, `processing`, `shipped`, `delivered`, `cancelled`
Payment status values: `pending`, `paid`, `failed`, `refunded`

---

### 7. Profile Edit

Wire the profile section in `(tabs)/profile.tsx` to allow editing. Either add an edit button on the profile card or create `app/edit-profile.tsx`.

**APIs:**
```
GET /api/profile
Response: { id, email, first_name, last_name, phone, avatar_url,
            date_of_birth, gender, preferences }

PUT /api/profile
Body: { first_name?, last_name?, phone?, date_of_birth?, gender?, preferences? }

POST /api/profile/avatar     (multipart/form-data, field: "file", max 5MB, jpg/png)
DELETE /api/profile/avatar

PUT /api/profile/password
Body: { current_password, new_password }
```

---

### 8. Password Reset Flow

The login screen should have a "Forgot password?" link that triggers:

```
POST /api/auth/password-reset-request
Body: { email: "user@example.com" }

POST /api/auth/password-reset-confirm
Body: { reset_token: "token-from-email", new_password: "newpass" }
```

> **Note:** Email sending is not yet implemented on the backend — reset tokens are generated but not delivered. Build the UI screens but this flow will only work once email is wired on the backend.

---

### 9. Notifications (Optional / V2)

These endpoints exist and can be integrated later:
```
GET  /api/notifications?page=1&limit=20&is_read=false
PUT  /api/notifications/:id/read
PUT  /api/notifications/read-all
GET  /api/notifications/preferences
PUT  /api/notifications/preferences
```

---

### 10. Product Reviews (Optional / V2)

Gated by `tenant.features.enableReviews`:
```
GET  /api/products/:id/reviews?page=1&limit=20
POST /api/products/:id/reviews   (auth required)
Body: { rating: 1-5, title?, comment?, images?: [] }
```

Reviews start in `pending` status awaiting admin approval.

---

## Requirements

### Auth & Session
- [ ] "Continue as Guest" creates a real guest session via `POST /api/auth/guest-session`
- [ ] `x-session-token` header is sent on guest cart/checkout requests
- [ ] Guest cart merges into user cart on login/register (handled server-side automatically when `session_token` is included in login/register body)
- [ ] Logout clears tokens from secure storage and resets all stores

### Cart
- [ ] Cart is loaded from server on app launch (if authenticated) or on first cart interaction (guest)
- [ ] Every mutation (add/update/remove/clear) syncs to server and updates store from response
- [ ] Cart badge on tab bar reflects server item count
- [ ] Free shipping progress banner uses `tenant.settings.freeShippingThreshold`

### Wishlist
- [ ] Wishlist loads from server after login
- [ ] Add/remove wishlist items sync to server
- [ ] Wishlist heart on product detail reflects server state
- [ ] Dedicated wishlist screen exists (gated by `enableWishlist` feature flag)

### Checkout
- [ ] "Proceed to Checkout" navigates to checkout screen
- [ ] Authenticated users: select or create shipping address
- [ ] Guest users: enter email + inline shipping address
- [ ] Review screen shows items + totals before confirming
- [ ] `POST /api/orders` is called to create the order
- [ ] After order creation, cart is cleared
- [ ] Order confirmation screen shows order number and summary

### Addresses
- [ ] Address list screen accessible from profile "Addresses" menu item
- [ ] Add / edit / delete address forms
- [ ] Set default shipping address
- [ ] Address list pre-populated in checkout address selector

### Profile
- [ ] Edit profile form (name, phone, DOB, gender)
- [ ] Avatar upload (camera/gallery picker, 5MB limit, jpg/png only)
- [ ] Change password form

### Orders
- [ ] "My Orders" navigates to order list screen
- [ ] Order list shows order number, status, total, date
- [ ] Tap to navigate to existing order detail screen

---

## Out of Scope

- Payment gateway integration (Stripe or other) — payment confirmation will auto-confirm with `status: "paid"` until a gateway is chosen
- Push notification delivery — notification preferences UI can be built but push tokens are not yet registered
- Product reviews submission UI — display only for now
- Admin or portal flows
- Social login (Google/Apple)

---

## Open Questions

1. **Payment:** Which payment gateway will be integrated? This determines whether the `payment_intent.client_secret` from `POST /api/orders` is used with Stripe SDK or a different flow.
2. **Wishlist tab placement:** Should wishlist get its own bottom tab, or live under profile? Currently there are 4 tabs (Home, Shop, Cart, Profile).
3. **Guest cart persistence:** Should a guest's local cart be preserved if they close and reopen the app before logging in? (Requires persisting the `session_token` to secure storage.)
4. **Order cancellation:** Should the mobile app show a "Cancel Order" button on order detail? Backend supports `PUT /api/orders/:id/cancel` when `fulfillment_status = unfulfilled`.
5. **Address types:** Should billing addresses be surfaced in the UI or only shipping?

---

## Assumptions

| Assumption | Confidence |
|------------|-----------|
| Cart endpoints already exist on backend (GET/POST/PUT/DELETE /api/cart) | High — confirmed in codebase |
| No new backend endpoints are needed for any of these flows | High — all endpoints verified in backend routes |
| Payment will be auto-confirmed (no real gateway) for MVP | Medium — no payment gateway mentioned in codebase |
| Wishlist screen will be a new tab or accessible from profile | Medium — no design spec seen |
| Guest session token is not persisted across app restarts | Medium — current store is in-memory only |
| Password reset email will be wired up separately on backend | High — TODO comment found in backend code |
