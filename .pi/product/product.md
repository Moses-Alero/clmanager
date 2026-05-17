# Choplink Manager Product Context

_Last updated: 2026-05-17_

> This file reflects the current admin application and the current admin-facing OpenAPI contract only.

## 1. Product domain

This product is the **admin-side web client for Chop Bot / Choplinks Bot**.

Its role is to operate against the bot's **admin endpoints** secured by the `abidoshaker` header and enable operational tasks such as:

- managing restaurants
- managing restaurant menu items
- managing predefined delivery locations
- managing restaurant-to-location delivery price overrides
- managing referral / ambassador codes
- enabling and disabling restaurants
- enabling and disabling ambassador codes
- viewing ambassador sales reports
- viewing paginated admin order feeds

This is no longer just a restaurant/menu MVP. It is now a **multi-domain admin console** with catalog, delivery, referral, and reporting surfaces.

---

## 2. Codebase discovery summary

## Frontend stack

- **React 18**
- **Vite 5**
- **TypeScript**
- **Wouter** for routing
- **TanStack Query** for server state
- **React Hook Form + Zod** for forms
- **shadcn/ui + Radix** for UI primitives

## Important files

- `src/App.tsx` — app shell + route map
- `src/pages/restaurants.tsx` — restaurants overview and filtering
- `src/pages/restaurant-menu.tsx` — per-restaurant menu management + delivery overrides
- `src/pages/locations.tsx` — predefined location CRUD + override assignment
- `src/pages/referrals.tsx` — referral code list/create/status management
- `src/pages/reports.tsx` — ambassador sales + paginated orders feed
- `src/services/api.ts` — admin API client methods
- `src/lib/queryClient.ts` — request wrapper and admin header injection
- `src/lib/types.ts` — current frontend API DTO source of truth
- `.pi/spec/openapi.yaml` — source API contract

## Route map

- `/` → Restaurants page
- `/restaurants/:id/menu` → Restaurant menu page
- `/locations` → Locations and override management
- `/referrals` → Referral and ambassador management
- `/reports` → Sales and orders reporting

---

## 3. Current product capabilities

## Implemented

### Restaurants
- list restaurants from `GET /restaurant/`
- create restaurant via `POST /restaurant/`
- update restaurant via `PATCH /restaurant/{id}`
- delete restaurant via `DELETE /restaurant/{id}`
- enable / disable restaurant visibility via `PATCH /restaurant/{id}/status`
- set restaurant `supports_fractional_quantity`
- open a restaurant's menu page
- filter restaurants by active / inactive state

### Menu
- list menu items for a restaurant via `GET /restaurant/{id}/menu`
- create menu item via `POST /menu/{restaurantId}`
- update menu item via `PATCH /menu/{id}`
- delete menu item via `DELETE /menu/{id}`
- quick toggle availability by patching `status`
- local filtering by search, dish type, and status
- dish grouping for `main`, `side`, `chicken`, and `drink`

### Locations
- list predefined locations via `GET /location/`
- create location via `POST /location/`
- update location via `PATCH /location/{id}`
- delete location via `DELETE /location/{id}`

### Delivery overrides
- list one restaurant's delivery overrides via `GET /location-prices/restaurant/{id}`
- create or update override via `PUT /location-prices/`
- delete override via `DELETE /location-prices/restaurant/{restaurant_id}/location/{location_id}`
- manage overrides from the locations page and from each restaurant menu page

### Referrals / ambassadors
- list ambassador codes via `GET /referral/`
- create ambassador code via `POST /referral/`
- enable / disable ambassador code via `PATCH /referral/{code}/status`
- filter ambassadors by enabled / disabled state

### Reports / orders
- ambassador sales report via `GET /referral/ambassadors/sales`
- paginated admin orders feed via `GET /referral/orders/all?page=&page_size=`
- expandable order detail view with:
  - customer information
  - location
  - payment status
  - payment reference
  - referral code
  - child restaurant groups
  - line items

## Not implemented

### Admin platform / security
- environment-based API base URL and admin header config
- admin auth / session UX beyond sending the raw admin header
- safer server-side secret handling / BFF pattern

### Reporting enrichment
- search/filter on the admin orders feed
- export / download actions
- chart-based reporting beyond basic tables

### Quality / hardening
- dedicated error boundaries
- broader automated tests
- stronger loading / retry / empty-state instrumentation across all domains

---

## 4. Admin API spec compliance assessment

Reference: `.pi/spec/openapi.yaml`

## High-level verdict

**Good coverage for current admin endpoints, with remaining hardening gaps.**

The app now covers the major admin domains defined in the spec:
- restaurants
- menu
- locations
- restaurant delivery overrides
- referrals
- ambassador sales
- paginated admin orders

The main remaining concerns are:
- hardcoded admin secret and base URL
- some stale local files that are no longer the contract source of truth
- limited reporting ergonomics beyond table/detail views

## Endpoint compliance matrix

| Area | Spec | Current implementation | Compliance |
|---|---|---|---|
| List restaurants | `GET /restaurant/` | Implemented | Good |
| Create restaurant | `POST /restaurant/` | Implemented | Good |
| Update restaurant | `PATCH /restaurant/{id}` | Implemented | Good |
| Delete restaurant | `DELETE /restaurant/{id}` | Implemented | Good |
| Toggle restaurant visibility | `PATCH /restaurant/{id}/status` | Implemented | Good |
| Restaurant menu list | `GET /restaurant/{id}/menu` | Implemented | Good |
| Create menu item | `POST /menu/{id}` | Implemented | Good |
| Update menu item | `PATCH /menu/{id}` | Implemented | Good |
| Delete menu item | `DELETE /menu/{id}` | Implemented | Good |
| Locations CRUD | `/location/*` | Implemented | Good |
| Restaurant location price overrides | `/location-prices/*` | Implemented | Good |
| List referrals | `GET /referral/` | Implemented | Good |
| Create referral | `POST /referral/` | Implemented | Good |
| Toggle ambassador status | `PATCH /referral/{code}/status` | Implemented | Good |
| Ambassador sales report | `GET /referral/ambassadors/sales` | Implemented | Good |
| Paginated admin orders | `GET /referral/orders/all` | Implemented | Good |

---

## 5. Current product state by domain

## Restaurants

**State:** strong CRUD + status management

What works:
- browse restaurants
- create / edit / delete restaurants
- toggle active / inactive visibility
- manage fractional quantity support flag
- navigate into menu and delivery overrides

What is still weak:
- no search on the restaurants page
- config/security is still frontend-hardcoded

## Menu management

**State:** strongest catalog workflow in the app

What works:
- list per restaurant
- create / edit / delete
- availability toggle
- grouped presentation by dish type
- filter by search, type, and status

What is still weak:
- no bulk actions
- image management is URL-based only

## Locations / delivery pricing

**State:** operationally usable

What works:
- location CRUD
- restaurant-specific override CRUD
- override management in both global and restaurant-local contexts

What is still weak:
- no bulk matrix-style management across all restaurants and locations

## Referrals / reports / orders

**State:** live and useful

What works:
- ambassador code creation
- enabled / disabled status control
- ambassador sales reporting
- paginated admin orders feed with nested details

What is still weak:
- no order search/filter/export
- no richer charts or dashboard summaries

---

## 6. Key risks

1. **Security/configuration risk** from hardcoded admin header and base URL.
2. **Documentation drift risk** if this file and DTOs are not kept in sync with `.pi/spec/openapi.yaml`.
3. **Legacy file confusion** from stale local-schema artifacts such as `shared/schema.ts`.
4. **Reporting UX limitations** because the orders feed is functional but still relatively raw.

---

## 7. Recommended next implementation plan

## Phase 1 — Security and configuration hardening

- move base URL to `VITE_API_BASE_URL`
- move admin header value out of committed frontend code
- consider a safer backend/BFF pattern for production admin access
- keep current admin error normalization for both `message` and `error` response shapes

## Phase 2 — Reporting ergonomics

- add search/filter controls to orders feed
- add date / referral / restaurant filtering where useful
- add export or download actions
- consider summary cards and charts on reports page

## Phase 3 — Codebase cleanup

- de-emphasize or remove stale local schema files as contract sources
- keep `src/lib/types.ts` aligned with the OpenAPI admin schemas
- remove unused legacy layout components if they are no longer part of the active app shell

## Phase 4 — Testing and resilience

- unit test API helpers and hooks
- component test dialogs and status toggles
- smoke test core workflows:
  - create restaurant
  - toggle restaurant status
  - add menu item
  - toggle menu availability
  - create ambassador
  - toggle ambassador status
  - page through admin orders

---

## 8. Suggested immediate next actions

If we want the fastest path to value, the next sequence should be:

1. move admin config to environment variables
2. add search/filter to the paginated orders feed
3. add lightweight dashboard summaries to reports
4. clean up stale schema / legacy layout files
5. add tests around status toggles and reporting flows

---

## 9. Bottom line

The current codebase is now a **working multi-domain admin console** for Choplinks Bot, not just a restaurant/menu MVP.

It currently delivers:
- restaurant CRUD + visibility management
- menu CRUD + availability controls
- location CRUD
- delivery override management
- referral code management + enable/disable state
- ambassador sales reporting
- paginated admin order visibility

The biggest remaining work is not missing domain coverage anymore. It is now mostly:
- **security/config hardening**
- **reporting UX refinement**
- **cleanup and maintainability**
