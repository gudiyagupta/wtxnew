# Buyer / Seller / PPD folder structure (WTX)

This document **only** explains the code structure of these three folders:

- `wtx/apps/buyer`
- `wtx/apps/seller`
- `wtx/apps/ppd`

All three are **Next.js apps inside an Nx monorepo**, and they follow the same high-level shape: **routing in `app/`**, **UI in `components/`**, **data operations in `graphql/`**, and **shared helpers in `utils/`, `hooks/`, `constants/`, `validations/`**.

---

## `wtx/apps/buyer/` (Buyer web app)

### What it is
The Buyer-facing Next.js application. It wires up:

- **AWS Amplify** configuration for auth
- **Apollo Client** (HTTP + WebSocket subscriptions; multiple endpoints via link splitting)
- **Redux + redux-persist** for app state
- **Mixpanel** tracking
- **Help system UI** (modal + draggable button)
- **Route protection** via `middleware.ts` (auth + onboarding + “module password” gate)

### Key folders/files

- **`app/`**: Next.js App Router routes.
  - `app/layout.tsx`: global client layout; sets up providers (Apollo/Redux/Amplify/etc.), global styles, and common UI (header/footer/help).
  - `app/page.tsx` and nested routes under `app/app/...`: “in-app” authenticated screens (dashboard, rfq flows, messages, orders, etc.).
  - `app/(store)/store`: redux store is organized as a route group (so it can be imported cleanly from the app router).

- **`middleware.ts`**: request-time routing rules:
  - Redirects unauthenticated users to `/login`
  - Forces onboarding users to `/onboarding`
  - Redirects logged-in+onboarded users away from guest pages to `/app/dashboard`
  - Enforces a **platform lock** using cookie `wtxRedirectToDashboard` (redirects to `/` until unlocked)

- **`graphql/`**: GraphQL operations used by the buyer app.
  - `graphql/queries/*`: read operations grouped by domain (orders, shipment, listing, rfq, disputes, etc.).
  - `graphql/mutation/*`: write operations (auth, rfq raise/cancel/accept, chat/message mutations, payments, etc.).
  - `graphql/subscription/*`: subscription documents.
  - These files typically export `gql` documents that components/hooks call through Apollo.

- **`components/`**: reusable UI and feature components (hundreds of files).
  - Examples include search, tooltips, tabs, RFQ widgets, voice navigation, etc.

- **`utils/`**: shared helper code.
  - Common patterns here: `axiosClient`, socket helpers, mixpanel helpers, voice navigation route mapping/handlers, formatting utilities, etc.

- **`hooks/`**: reusable React hooks.
  - Examples include social auth, FCM token handling, CMS data fetch, timers, currency context, etc.

- **`constants/`**: environment + constants.
  - Examples: `env.js`, error message constants (`error_constants.js`), regex/constants for validation, mixpanel constants, socket constants.

- **`validations/`**: form validation schemas.
  - Uses **Yup** schemas (e.g., login/register/onboarding flows), typically referencing messages from `constants/error_constants.js`.

---

## `wtx/apps/seller/` (Seller web app)

### What it is
The Seller-facing Next.js application. Like Buyer, it centralizes global wiring in `app/layout.tsx`:

- **AWS Amplify** configuration for auth
- **Apollo Client** with:
  - HTTP queries/mutations
  - WebSocket subscriptions
  - **endpoint switching** via `operation.getContext().clientName` (examples include `payx`, `plaid`, `gdpr`, and a dedicated **storefront** endpoint)
  - file upload support via `apollo-upload-client`
- **Mixpanel** tracking + logout tracking
- **Help system UI** (modal + draggable button)
- **Route protection** via `middleware.ts` (auth + onboarding + platform lock)

### Key folders/files

- **`app/`**: Next.js App Router routes.
  - `app/layout.tsx`: sets up Apollo client, Help provider, global styles, shared header, and global scripts/styles.
  - `app/app/...`: authenticated “dashboard” area (RFQs, orders, profile, chat/messages, training, disputes, etc.).
  - `app/seller-storefront/...`: Seller storefront route(s) (public-facing store pages).

- **`middleware.ts`**: request-time routing rules:
  - Redirects unauthenticated users to `/login`
  - Forces onboarding users to `/onboarding`
  - Redirects logged-in+onboarded users away from guest pages to `/app/dashboard`
  - Enforces the **platform lock** using `wtxRedirectToDashboard` cookie

- **`graphql/`**: GraphQL operations used by Seller.
  - `graphql/queries/*`, `graphql/mutation/*`, `graphql/subscription/*` split by domain (rfq, product, profile, payment, notifications, disputes, etc.).
  - `graphql/index.ts` re-exports a subset (notably product-related operations), while other operations are imported directly from their domain files.

- **`components/`**: shared UI/feature components (tables, pagination, RFQ widgets, storefront UI, voice navigation, etc.).

- **`utils/`**: shared helpers (axios client, socket utilities, mixpanel helpers, voice navigation routing/handlers, constants helpers, etc.).

- **`hooks/`**: reusable hooks (social auth, FCM token handling, debounce/CMS helpers, carousel helpers, etc.).

- **`constants/`**: environment + constants (e.g., `env.js`, `error_constants.js`, regex, mixpanel constants, etc.).

- **`validations/`**: Yup validation schemas for auth/onboarding/forms (register, onboarding steps, reply/quote forms, etc.).

---

## `wtx/apps/ppd/` (PPD web app)

### What it is
The PPD (logistics/provider) Next.js application. Structurally it matches Buyer/Seller, with extra emphasis on:

- **PPD-specific routes** under `app/app/...` (drivers, vehicles, tracking, quotes, purchase orders, etc.)
- **Firebase messaging** files for push notifications
- **Storefront mode** under `/storefront`, where the layout conditionally injects different CSS (Bootstrap vs Tailwind bundle)
- **Apollo Client** with endpoint switching (e.g., `plaid`, `payx`, `gdpr`, and `storefront`)

### Key folders/files

- **`app/`**: Next.js App Router routes.
  - `app/layout.tsx`: global wiring (Apollo + Redux + Amplify + Mixpanel + Help UI).
    - It conditionally switches injected styles/scripts depending on whether the route is a **storefront** route (`/storefront...`).
  - `app/app/...`: authenticated app area (RFQ flows, send quote, tracking, vehicles/drivers management, messages, transactions, reviews, etc.).
  - `app/(static)/storefront/...`: static storefront assets/config (e.g. Tailwind/postcss configs for the storefront bundle).
  - `app/(store)/store.js`: redux store lives as a route group for clean imports from the app router.

- **`middleware.ts`**: request-time routing rules (same pattern as Buyer/Seller):
  - Unauthenticated → `/login`
  - Token but not onboarded → `/onboarding`
  - Guest routes blocked once onboarded → `/app/dashboard`
  - Platform lock using `wtxRedirectToDashboard` cookie

- **`graphql/`**: GraphQL operations used by PPD.
  - `graphql/queries/*`: read operations grouped by domain (rfq, tracker, profile, disputes, etc.).
  - `graphql/mutation/*`: write operations; one of the larger mutation collections is under `graphql/mutation/query/index.js`.

- **`components/`**: UI components (including PPD-specific UI like QR code modal, firebase foreground handler, active orders, profile widgets, etc.).

- **`hooks/`**: reusable hooks (social auth, FCM token, debounce, CMS data, carousel, etc.).

- **`utils/`**: shared helpers (axios client, mixpanel helpers, voice navigation routes/handlers, RFQ mappings, interfaces, etc.).

- **`constants/`**: env + app constants (error messages, regex, socket constants, mixpanel constants, etc.).

- **`validations/`**: Yup validation schemas, including onboarding step validation under `validations/onboarding/*`.

- **Firebase / push notifications**
  - `firebase.js`: Firebase client setup
  - `public/firebase-messaging-sw.js`: service worker for web push notifications
