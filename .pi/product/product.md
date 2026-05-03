# Choplink Manager Product Context

_Last updated: 2026-05-02_

> Update: the current codebase now implements live admin flows for restaurants, menu management, location CRUD, restaurant delivery overrides, referral code management, and reporting surfaces for ambassador sales and order feeds. Some live backend endpoints may still return runtime errors or 404s despite being present in the OpenAPI spec.

## 1. Product domain

This product is the **admin-side web client for Chop Bot / Choplinks Bot**.

Its role is to operate against the bot's **admin endpoints** secured by the `abidoshaker` header and enable operational tasks such as:

- managing restaurants
- managing menu items per restaurant
- managing predefined delivery locations
- managing restaurant-to-location delivery price overrides
- managing referral/ambassador codes
- viewing referral sales and order reports

Today, the codebase only implements a **small slice** of that domain:

- restaurant listing + create + edit
- restaurant menu listing
- menu item create + edit + delete + availability toggle

So the current product is effectively a **restaurant/menu admin MVP**, not yet a full Chop Bot admin console.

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

- `src/App.tsx` — app shell + routes
- `src/pages/restaurants.tsx` — restaurant list page
- `src/pages/restaurant-menu.tsx` — per-restaurant menu page
- `src/services/api.ts` — admin API client wrapper, plus legacy/mock fallback logic
- `src/lib/queryClient.ts` — fetch wrapper and admin header injection
- `src/hooks/use-restaurants.ts` — restaurant queries/mutations
- `src/hooks/use-menu-items.ts` — menu queries/mutations
- `shared/schema.ts` — local TS models and zod/drizzle shapes
- `.pi/spec/openapi.yaml` — source API contract

## Route map

- `/` → Restaurants page
- `/restaurants/:id/menu` → Restaurant menu page

No other real product routes exist yet.

---

## 3. Current product capabilities

## Implemented

### Restaurants
- list restaurants from `GET /restaurant/`
- create restaurant via `POST /restaurant/`
- update restaurant via `PATCH /restaurant/{id}`
- open a restaurant's menu page

### Menu
- list menu items for a restaurant via `GET /restaurant/{id}/menu`
- create menu item via `POST /menu/{restaurantId}`
- update menu item via `PATCH /menu/{id}`
- delete menu item via `DELETE /menu/{id}`
- quick toggle availability by patching `status`
- local menu filtering by search, dish type, and status

## Not implemented

### Restaurant domain
- delete restaurant UI
- image management
- restaurant detail page grounded in real API contract

### Location domain
- admin locations list/create/update/delete
- restaurant delivery override list/upsert/delete

### Referral domain
- referral code list/create
- ambassador sales report
- all orders report

### Product/platform
- auth/admin key management UX
- environment-based configuration
- error boundary / robust empty + invalid-state handling
- dashboard/reporting pages behind current placeholder nav links

---

## 4. API spec compliance assessment

Reference: `.pi/spec/openapi.yaml`

## High-level verdict

**Partial compliance.**

The app uses the correct admin base endpoints for the implemented restaurant/menu flows, but its local models, some assumptions, and several helper functions do **not fully align** with the OpenAPI contract.

## Endpoint compliance matrix

| Area | Spec | Current implementation | Compliance |
|---|---|---|---|
| List restaurants | `GET /restaurant/` | Implemented with live API | Good |
| Create restaurant | `POST /restaurant/` | Implemented with live API | Partial |
| Update restaurant | `PATCH /restaurant/{id}` | Implemented with live API | Partial |
| Delete restaurant | `DELETE /restaurant/{id}` | Not implemented | Missing |
| Restaurant menu list | `GET /restaurant/{id}/menu` | Implemented with live API | Good |
| Create menu item | `POST /menu/{id}` where path id = restaurant id | Implemented as `POST /menu/${restaurantId}` | Good |
| Update menu item | `PATCH /menu/{id}` | Implemented | Good |
| Delete menu item | `DELETE /menu/{id}` | Implemented | Good |
| Referral admin | `/referral/*` | Not implemented | Missing |
| Location admin | `/location/*`, `/location-prices/*` | Not implemented | Missing |
| Reports/orders | `/referral/orders/all`, `/referral/ambassadors/sales` | Not implemented | Missing |

## Contract mismatches and implementation issues

### 4.1 `useRestaurant()` is not backed by a real admin endpoint

The admin spec defines:

- `GET /restaurant/`
- `PATCH /restaurant/{id}`
- `DELETE /restaurant/{id}`
- `GET /restaurant/{id}/menu`

It does **not** define `GET /restaurant/{id}`.

Current code:

- `src/services/api.ts` → `getRestaurant(id)` reads from local `mockRestaurants`
- `src/hooks/use-restaurants.ts` uses that for the restaurant menu page header

Impact:

- direct navigation to `/restaurants/:id/menu` can fail for real restaurant IDs not present in the initial hardcoded mock set
- the page header depends on mock state instead of a contract-backed fetch path

Severity: **high**

### 4.2 Local restaurant model does not match the admin spec

Spec `Restaurant` shape includes fields such as:

- `id`
- `name`
- `image_url?`
- `plate_price?`
- `delivery_fee?`
- `total_menu_items?`

Current local `Restaurant` interface in `shared/schema.ts` is:

- `id`
- `name`
- `plate_price`
- `delivery_fee`
- `description`

Problems:

- `description` exists locally but is not part of the admin spec `Restaurant` schema
- `image_url` is missing locally
- `total_menu_items` is missing locally
- local fields are treated as always present even though API responses may omit/null some fields

Severity: **medium-high**

### 4.3 Restaurant create/update request typing is inaccurate

`InsertRestaurant` in `shared/schema.ts` only declares:

- `name`
- `description?`

But the forms submit:

- `name`
- `plate_price`
- `delivery_fee`
- `description`

That works only because TypeScript allows structural assignment in the current usage, but the type contract is misleading.

Severity: **medium**

### 4.4 Menu item model is not aligned with spec

Spec `MenuItem` supports:

- `id`
- `name`
- `image_url?`
- `price`
- `max_portion`
- `dish_type` enum: `main | side | drink | chicken`
- `status` enum: `available | unavailable`

Current app assumes additional fields / states:

- `description`
- `dessert` dish type

Problems:

- `dessert` is not in the admin spec enum
- menu UI groups and filters for `dessert`
- description is displayed and edited locally although not present in the admin spec `MenuItem`

This may reflect backend reality drift, but against the current OpenAPI file it is a mismatch.

Severity: **medium-high**

### 4.5 Mutation response typing is too optimistic

Spec returns `GenericSuccessResponse` for:

- create restaurant
- update restaurant
- delete restaurant
- create menu item
- update menu item
- delete menu item

Current client types some of those as:

- `RestaurantResponse`
- `MenuItemResponse`

Impact:

- the code assumes richer typed responses than the spec guarantees
- future UI code may break if it starts depending on returned `result`

Severity: **medium**

### 4.6 Hardcoded admin secret and base URL

`src/lib/queryClient.ts` sends:

- `abidoshaker: secret`

`src/services/api.ts` hardcodes:

- `https://choplinks-bot.fly.dev`

Impact:

- insecure for real deployments
- no environment separation for local/staging/prod
- difficult to rotate admin credentials

Severity: **high**

### 4.7 Invalid request header usage

`src/lib/queryClient.ts` includes request header:

- `Access-Control-Allow-Origin: *`

This is a **response header**, not a client request header.

Severity: **low**, but should be removed.

### 4.8 Navigation advertises features that do not exist

Sidebar/mobile nav includes placeholders for:

- Menu Items
- Reports
- Settings

Only restaurants/menu flows actually exist.

Severity: **low-medium**

### 4.9 Missing chicken option in menu filters

Spec supports `chicken`, but `src/components/menu/menu-filters.tsx` does not expose that filter option.

Severity: **low**

---

## 5. Product state by domain

## Restaurants

**State:** usable MVP

What works:
- browse restaurants
- create restaurants
- edit restaurants
- move into menu management

What is weak:
- restaurant detail is not contract-backed
- no delete flow
- no images
- no surface for `total_menu_items`
- schema drift between form data and contract

## Menu management

**State:** strongest area in product

What works:
- list per restaurant
- create/edit/delete
- availability toggle
- local filtering

What is weak:
- contract drift around `description` and `dessert`
- no image support
- filter omits `chicken`
- no bulk actions
- no category model beyond `dish_type`

## Locations / delivery pricing

**State:** absent

This is a meaningful missing area because location pricing is part of the bot's operational model and directly affects cart pricing.

## Referrals / reports / orders

**State:** absent

This is also a large product gap because the API spec exposes operational reporting capability that the admin client currently does not surface.

---

## 6. Key risks

1. **Deep-link breakage on menu page** due to mock-backed `getRestaurant()`.
2. **Contract drift** between code and `.pi/spec/openapi.yaml`.
3. **Security/configuration risk** from hardcoded admin header and base URL.
4. **Feature mismatch** between nav/UI expectations and actual available pages.
5. **Incomplete admin product coverage** versus available bot admin endpoints.

---

## 7. Recommended implementation plan

## Phase 1 — Stabilize the existing MVP

Goal: make current restaurant/menu flows contract-safe and production-safe.

### 1.1 Remove mock-backed restaurant detail dependency
- replace `api.getRestaurant()` usage with one of:
  - derive restaurant from cached `GET /restaurant/` data, or
  - fetch list when menu page loads and select by ID
- ensure `/restaurants/:id/menu` works on direct load for any valid ID
- show proper not-found state when restaurant ID is invalid

### 1.2 Align local types with OpenAPI
- split local DB-ish types from API DTOs
- create explicit API types for:
  - `AdminRestaurant`
  - `AdminMenuItem`
  - `GenericSuccessResponse`
- stop using `shared/schema.ts` as the primary API contract source

### 1.3 Fix request/response typing
- update create/update restaurant mutations to expect `GenericSuccessResponse`
- update create menu mutation to expect `GenericSuccessResponse` unless backend truly returns entity payload
- keep cache invalidation-driven refresh as the source of truth

### 1.4 Move config to env
- add `VITE_API_BASE_URL`
- add `VITE_ADMIN_HEADER_VALUE` only for local/dev if unavoidable
- ideally proxy admin auth through a safer backend/BFF later
- remove `Access-Control-Allow-Origin` request header

### 1.5 Clean small UX inconsistencies
- add `chicken` to filter options
- hide placeholder nav items or mark them clearly as coming soon
- surface restaurant loading/error/invalid states more clearly

**Deliverable:** a stable, spec-aligned restaurant/menu admin MVP.

---

## Phase 2 — Complete restaurant/menu administration

Goal: finish the currently implied core admin workflows.

### 2.1 Restaurant delete
- add delete action to restaurant card
- wire to `DELETE /restaurant/{id}`
- add confirmation dialog and optimistic refresh

### 2.2 Image support
- if backend supports direct `image_url`, add image URL fields for restaurants/menu items
- if uploads are planned, define upload strategy first

### 2.3 Stronger restaurant overview
- show:
  - plate price
  - delivery fee
  - total menu items
- support searching/filtering restaurants if list grows

### 2.4 Better menu operations
- expose menu counts by dish type
- add quick chips/tabs for `main`, `side`, `drink`, `chicken`
- consider bulk availability actions

**Deliverable:** a complete core catalog management experience.

---

## Phase 3 — Implement location and delivery-price administration

Goal: cover the delivery operations domain defined in the spec.

### 3.1 Locations CRUD
Build pages/components for:
- `GET /location/`
- `POST /location/`
- `PATCH /location/{id}`
- `DELETE /location/{id}`

### 3.2 Restaurant location-price overrides
Build flows for:
- `GET /location-prices/restaurant/{id}`
- `PUT /location-prices/`
- `DELETE /location-prices/restaurant/{restaurant_id}/location/{location_id}`

### 3.3 UX shape recommendation
Add a **Delivery Pricing** section inside each restaurant page:
- left: restaurant default delivery fee
- right: per-location override table
- actions: add/update/remove override

**Why this matters:** this is directly tied to cart pricing and customer checkout behavior.

**Deliverable:** operational delivery management coverage.

---

## Phase 4 — Implement referrals, reports, and order visibility

Goal: expose the rest of the admin API surface.

### 4.1 Referral code management
- `GET /referral/`
- `POST /referral/`

UI ideas:
- list ambassadors/codes
- create code dialog
- copy/share action

### 4.2 Ambassador sales reporting
- `GET /referral/ambassadors/sales?start_date=&end_date=`
- add date range picker
- table/chart of ambassador performance

### 4.3 Order visibility
- `GET /referral/orders/all`
- searchable orders table
- filters by date / restaurant / referral code if useful

### 4.4 Promote placeholder nav into real sections
- Reports
- Referrals
- Orders

**Deliverable:** an actual admin operations dashboard instead of only a catalog editor.

---

## Phase 5 — Hardening and productization

Goal: make the admin client safe and maintainable.

### 5.1 Auth/security hardening
- remove hardcoded admin secret from committed frontend code
- consider server-side token exchange or BFF pattern
- support per-environment secrets/config

### 5.2 API-client normalization
- centralize endpoint typings
- normalize error shapes from `ErrorResponse` and `AbidoShakerErrorResponse`
- add request logging/dev diagnostics

### 5.3 Testing
- unit test API helpers
- component tests for forms/dialogs
- smoke tests for core flows:
  - create restaurant
  - edit restaurant
  - add menu item
  - toggle availability
  - delete menu item

### 5.4 Documentation hygiene
- keep this file updated as product scope evolves
- add a short `README` section describing supported admin domains and known gaps

**Deliverable:** a maintainable admin console with lower operational risk.

---

## 8. Suggested immediate next actions

If we want the fastest path to value, the next sequence should be:

1. fix `getRestaurant()` / remove mock dependency
2. align API DTO types with the OpenAPI spec
3. move base URL + secret to env
4. add restaurant delete
5. implement locations + delivery override management
6. implement referrals + reports

That order first removes correctness risk, then fills the biggest product gaps.

---

## 9. Bottom line

The current codebase is a **working admin MVP for catalog management**, but it is **not yet a full Chop Bot admin product**.

It currently covers only the **restaurant/menu** slice of the admin API and has a few important contract and architecture issues:

- one key page still relies on mock data behavior
- local types drift from the OpenAPI spec
- security/config is hardcoded
- major admin domains in the spec are still unimplemented

The best path forward is:

- first stabilize and align the current catalog flows,
- then implement **locations/delivery pricing**,
- then implement **referrals/reports/orders**.
